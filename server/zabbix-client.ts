import type { ZabbixConnection } from "@shared/schema";

interface ZabbixRpcRequest {
  jsonrpc: string;
  method: string;
  params: any;
  id: number;
  auth?: string;
}

interface ZabbixRpcResponse {
  jsonrpc: string;
  result?: any;
  error?: {
    code: number;
    message: string;
    data: string;
  };
  id: number;
}

export class ZabbixClient {
  private connection: ZabbixConnection;
  private authToken: string | null = null;

  constructor(connection: ZabbixConnection) {
    this.connection = connection;
  }

  private async makeRequest(
    method: string,
    params: any = {},
    needsAuth: boolean = false
  ): Promise<any> {
    const request: ZabbixRpcRequest = {
      jsonrpc: "2.0",
      method,
      params,
      id: Date.now(),
    };

    if (needsAuth && this.authToken) {
      request.auth = this.authToken;
    }

    try {
      const response = await fetch(this.connection.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json-rpc",
        },
        body: JSON.stringify(request),
      });

      const data: ZabbixRpcResponse = await response.json();

      if (data.error) {
        throw new Error(`Zabbix API Error: ${data.error.message} - ${data.error.data}`);
      }

      return data.result;
    } catch (error) {
      console.error("Zabbix API request failed:", error);
      throw error;
    }
  }

  async authenticate(): Promise<string> {
    const result = await this.makeRequest("user.login", {
      username: this.connection.username,
      password: this.connection.password,
    });
    this.authToken = result;
    return result;
  }

  async getApiVersion(): Promise<string> {
    return await this.makeRequest("apiinfo.version");
  }

  async getHosts(limit: number = 100): Promise<any[]> {
    return await this.makeRequest(
      "host.get",
      {
        output: ["hostid", "host", "name", "status"],
        limit,
      },
      true
    );
  }

  async getItems(hostIds?: string[], limit: number = 500): Promise<any[]> {
    const params: any = {
      output: ["itemid", "name", "key_", "hostid", "status", "type", "value_type"],
      limit,
    };

    if (hostIds && hostIds.length > 0) {
      params.hostids = hostIds;
    }

    return await this.makeRequest("item.get", params, true);
  }

  async getTriggers(hostIds?: string[], limit: number = 500): Promise<any[]> {
    const params: any = {
      output: ["triggerid", "description", "expression", "priority", "status"],
      selectHosts: ["hostid", "host", "name"],
      limit,
    };

    if (hostIds && hostIds.length > 0) {
      params.hostids = hostIds;
    }

    return await this.makeRequest("trigger.get", params, true);
  }

  async getTemplates(limit: number = 100): Promise<any[]> {
    return await this.makeRequest(
      "template.get",
      {
        output: ["templateid", "host", "name"],
        limit,
      },
      true
    );
  }

  async getHostGroups(limit: number = 100): Promise<any[]> {
    return await this.makeRequest(
      "hostgroup.get",
      {
        output: ["groupid", "name"],
        limit,
      },
      true
    );
  }

  async getProblems(limit: number = 100): Promise<any[]> {
    return await this.makeRequest(
      "problem.get",
      {
        output: ["eventid", "objectid", "name", "severity"],
        selectAcknowledges: "extend",
        recent: true,
        sortfield: "eventid",
        sortorder: "DESC",
        limit,
      },
      true
    );
  }
}
