import { z } from "zod";

// Zabbix Connection Configuration
export const zabbixConnectionSchema = z.object({
  apiUrl: z.string().url("Must be a valid URL"),
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type ZabbixConnection = z.infer<typeof zabbixConnectionSchema>;

// Issue Severity Levels
export type IssueSeverity = "critical" | "warning" | "info";

// Issue detected by the system
export const issueSchema = z.object({
  id: z.string(),
  severity: z.enum(["critical", "warning", "info"]),
  category: z.string(),
  title: z.string(),
  description: z.string(),
  detectedAt: z.string(),
  affectedItems: z.array(z.string()),
  aiAnalysis: z.string().optional(),
  suggestedFixes: z.array(z.object({
    title: z.string(),
    description: z.string(),
    steps: z.array(z.string()),
    confidence: z.number().min(0).max(100),
  })).optional(),
});

export type Issue = z.infer<typeof issueSchema>;

// Analysis Request
export const analysisRequestSchema = z.object({
  connection: zabbixConnectionSchema,
  scanType: z.enum(["full", "configuration", "installation", "performance"]).default("full"),
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;

// Analysis Result
export const analysisResultSchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  status: z.enum(["analyzing", "completed", "failed"]),
  issuesFound: z.number(),
  issues: z.array(issueSchema),
  summary: z.string().optional(),
  scanType: z.string(),
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;

// Zabbix System Info
export const zabbixSystemInfoSchema = z.object({
  version: z.string(),
  connected: z.boolean(),
  hostsCount: z.number().optional(),
  itemsCount: z.number().optional(),
  triggersCount: z.number().optional(),
});

export type ZabbixSystemInfo = z.infer<typeof zabbixSystemInfoSchema>;

// Connection Test Result
export const connectionTestResultSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  systemInfo: zabbixSystemInfoSchema.optional(),
});

export type ConnectionTestResult = z.infer<typeof connectionTestResultSchema>;
