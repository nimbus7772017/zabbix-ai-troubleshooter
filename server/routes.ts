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

  const httpServer = createServer(app);
  return httpServer;
}
