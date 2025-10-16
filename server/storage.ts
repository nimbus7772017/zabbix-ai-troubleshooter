import { randomUUID } from "crypto";
import type { AnalysisResult, ZabbixConnection } from "@shared/schema";

export interface IStorage {
  saveAnalysisResult(result: AnalysisResult): Promise<AnalysisResult>;
  getLatestAnalysisResult(): Promise<AnalysisResult | undefined>;
  getAllAnalysisResults(): Promise<AnalysisResult[]>;
  saveConnection(connection: ZabbixConnection): Promise<void>;
  getConnection(): Promise<ZabbixConnection | undefined>;
}

export class MemStorage implements IStorage {
  private analysisResults: Map<string, AnalysisResult>;
  private connection: ZabbixConnection | undefined;

  constructor() {
    this.analysisResults = new Map();
    this.connection = undefined;
  }

  async saveAnalysisResult(result: AnalysisResult): Promise<AnalysisResult> {
    const id = result.id || randomUUID();
    const analysisResult: AnalysisResult = { ...result, id };
    this.analysisResults.set(id, analysisResult);
    return analysisResult;
  }

  async getLatestAnalysisResult(): Promise<AnalysisResult | undefined> {
    const results = Array.from(this.analysisResults.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return results[0];
  }

  async getAllAnalysisResults(): Promise<AnalysisResult[]> {
    return Array.from(this.analysisResults.values())
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async saveConnection(connection: ZabbixConnection): Promise<void> {
    this.connection = connection;
  }

  async getConnection(): Promise<ZabbixConnection | undefined> {
    return this.connection;
  }
}

export const storage = new MemStorage();
