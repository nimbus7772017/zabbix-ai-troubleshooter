import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { ZabbixClient } from "./zabbix-client";
import { AIAnalyzer } from "./ai-analyzer";
import {
  zabbixConnectionSchema,
  analysisRequestSchema,
  type ZabbixConnection,
  type ConnectionTestResult,
  type ZabbixSystemInfo,
  type AnalysisResult,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Test Zabbix connection
  app.post("/api/zabbix/test", async (req, res) => {
    try {
      const connection = zabbixConnectionSchema.parse(req.body);
      const client = new ZabbixClient(connection);

      // Try to authenticate
      await client.authenticate();

      // Get version info
      const version = await client.getApiVersion();
      const hosts = await client.getHosts(10);
      const items = await client.getItems(undefined, 50);
      const triggers = await client.getTriggers(undefined, 50);

      // Save the connection for future use
      await storage.saveConnection(connection);

      const result: ConnectionTestResult = {
        success: true,
        message: `Successfully connected to Zabbix ${version}`,
        systemInfo: {
          version,
          connected: true,
          hostsCount: hosts.length,
          itemsCount: items.length,
          triggersCount: triggers.length,
        },
      };

      res.json(result);
    } catch (error: any) {
      console.error("Connection test failed:", error);
      const result: ConnectionTestResult = {
        success: false,
        message: error.message || "Failed to connect to Zabbix",
      };
      res.json(result);
    }
  });

  // Get Zabbix system info (uses stored connection)
  app.get("/api/zabbix/info", async (req, res) => {
    try {
      const connection = await storage.getConnection();
      
      if (!connection) {
        return res.status(400).json({
          error: "No Zabbix connection configured. Please connect first.",
        });
      }

      const client = new ZabbixClient(connection);
      await client.authenticate();

      const version = await client.getApiVersion();
      const hosts = await client.getHosts(10);

      const systemInfo: ZabbixSystemInfo = {
        version,
        connected: true,
        hostsCount: hosts.length,
      };

      res.json(systemInfo);
    } catch (error: any) {
      console.error("Failed to get system info:", error);
      res.status(500).json({
        error: error.message || "Failed to get system info",
      });
    }
  });

  // Start analysis
  app.post("/api/analysis/start", async (req, res) => {
    try {
      const request = analysisRequestSchema.parse(req.body);
      const client = new ZabbixClient(request.connection);

      // Save the connection for future use
      await storage.saveConnection(request.connection);

      // Authenticate
      await client.authenticate();

      // Gather Zabbix data
      console.log("Fetching Zabbix data...");
      const [hosts, items, triggers, templates, problems] = await Promise.all([
        client.getHosts(100),
        client.getItems(undefined, 500),
        client.getTriggers(undefined, 500),
        client.getTemplates(100),
        client.getProblems(100),
      ]);

      console.log("Data fetched, starting AI analysis...");

      // Analyze with AI
      const analyzer = new AIAnalyzer();
      const issues = await analyzer.analyzeZabbixData({
        hosts,
        items,
        triggers,
        templates,
        problems,
      });

      console.log(`Analysis complete. Found ${issues.length} issues.`);

      // Save analysis result
      const analysisResult: AnalysisResult = {
        id: `analysis-${Date.now()}`,
        timestamp: new Date().toISOString(),
        status: "completed",
        issuesFound: issues.length,
        issues,
        summary: `Analysis completed. Found ${issues.length} issue(s).`,
        scanType: request.scanType,
      };

      await storage.saveAnalysisResult(analysisResult);

      res.json(analysisResult);
    } catch (error: any) {
      console.error("Analysis failed:", error);
      res.status(500).json({
        error: error.message || "Analysis failed",
      });
    }
  });

  // Get latest analysis result
  app.get("/api/analysis/latest", async (req, res) => {
    try {
      const result = await storage.getLatestAnalysisResult();
      if (!result) {
        return res.json({
          id: "no-analysis",
          timestamp: new Date().toISOString(),
          status: "completed",
          issuesFound: 0,
          issues: [],
          scanType: "none",
        });
      }
      res.json(result);
    } catch (error: any) {
      console.error("Failed to get latest analysis:", error);
      res.status(500).json({
        error: error.message || "Failed to get analysis",
      });
    }
  });

  // Get all analysis results
  app.get("/api/analysis/all", async (req, res) => {
    try {
      const results = await storage.getAllAnalysisResults();
      res.json(results);
    } catch (error: any) {
      console.error("Failed to get all analyses:", error);
      res.status(500).json({
        error: error.message || "Failed to get analyses",
      });
    }
  });

  // Mock Zabbix API endpoint for testing
  app.post("/mock-zabbix/api_jsonrpc.php", async (req, res) => {
    try {
      const { method, params, id } = req.body;
      let result: any = null;

      // Mock authentication token
      const mockAuthToken = "mock-auth-token-12345";

      switch (method) {
        case "apiinfo.version":
          result = "7.0.0";
          break;

        case "user.login":
          // Accept any username/password for demo
          result = mockAuthToken;
          break;

        case "host.get":
          result = [
            {
              hostid: "10001",
              host: "web-server-01",
              name: "Web Server 01",
              status: "0",
              available: "1",
            },
            {
              hostid: "10002",
              host: "db-server-01",
              name: "Database Server 01",
              status: "0",
              available: "2",
            },
            {
              hostid: "10003",
              host: "app-server-01",
              name: "Application Server 01",
              status: "1",
              available: "1",
            },
          ];
          break;

        case "item.get":
          result = [
            {
              itemid: "20001",
              hostid: "10001",
              name: "CPU utilization",
              key_: "system.cpu.util",
              delay: "1m",
              history: "7d",
              status: "0",
              value_type: "0",
            },
            {
              itemid: "20002",
              hostid: "10001",
              name: "Memory utilization",
              key_: "vm.memory.util",
              delay: "1m",
              history: "7d",
              status: "0",
              value_type: "0",
            },
            {
              itemid: "20003",
              hostid: "10002",
              name: "MySQL is running",
              key_: "net.tcp.service[mysql]",
              delay: "30s",
              history: "90d",
              status: "0",
              value_type: "3",
            },
          ];
          break;

        case "trigger.get":
          result = [
            {
              triggerid: "30001",
              description: "High CPU usage on {HOST.NAME}",
              expression: "{web-server-01:system.cpu.util.avg(5m)}>90",
              priority: "4",
              status: "0",
              value: "0",
              hosts: [
                {
                  hostid: "10001",
                  host: "web-server-01",
                  name: "Web Server 01",
                },
              ],
            },
            {
              triggerid: "30002",
              description: "MySQL is down on {HOST.NAME}",
              expression: "{db-server-01:net.tcp.service[mysql].last()}=0",
              priority: "5",
              status: "0",
              value: "1",
              hosts: [
                {
                  hostid: "10002",
                  host: "db-server-01",
                  name: "Database Server 01",
                },
              ],
            },
            {
              triggerid: "30003",
              description: "Disk space is low on {HOST.NAME}",
              expression: "{app-server-01:vfs.fs.size[/,pfree].last()}<10",
              priority: "3",
              status: "1",
              value: "0",
              hosts: [
                {
                  hostid: "10003",
                  host: "app-server-01",
                  name: "Application Server 01",
                },
              ],
            },
          ];
          break;

        case "template.get":
          result = [
            {
              templateid: "40001",
              host: "Template OS Linux",
              name: "Template OS Linux by Zabbix agent",
              description: "Official template for Linux OS monitoring",
            },
            {
              templateid: "40002",
              host: "Template DB MySQL",
              name: "Template DB MySQL by Zabbix agent",
              description: "Official template for MySQL monitoring",
            },
          ];
          break;

        case "problem.get":
          result = [
            {
              eventid: "50001",
              objectid: "30002",
              name: "MySQL is down on Database Server 01",
              severity: "5",
              clock: String(Math.floor(Date.now() / 1000) - 3600),
              acknowledged: "0",
              hosts: [
                {
                  hostid: "10002",
                  host: "db-server-01",
                  name: "Database Server 01",
                },
              ],
              acknowledges: [],
            },
          ];
          break;

        case "hostgroup.get":
          result = [
            {
              groupid: "60001",
              name: "Linux servers",
            },
            {
              groupid: "60002",
              name: "Web servers",
            },
            {
              groupid: "60003",
              name: "Database servers",
            },
          ];
          break;

        default:
          return res.json({
            jsonrpc: "2.0",
            error: {
              code: -32601,
              message: "Method not found",
              data: `The method '${method}' does not exist/is not available`,
            },
            id,
          });
      }

      // Return JSON-RPC response
      res.json({
        jsonrpc: "2.0",
        result,
        id,
      });
    } catch (error: any) {
      console.error("Mock Zabbix API error:", error);
      res.json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal error",
          data: error.message,
        },
        id: req.body.id,
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
