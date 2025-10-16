import OpenAI from "openai";
import type { Issue } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export class AIAnalyzer {
  async analyzeZabbixData(data: {
    hosts: any[];
    items: any[];
    triggers: any[];
    templates: any[];
    problems: any[];
  }): Promise<Issue[]> {
    const prompt = this.buildAnalysisPrompt(data);

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert Zabbix administrator and troubleshooter. Analyze the provided Zabbix configuration and identify issues related to:
1. Configuration problems (incorrect settings, misconfigurations)
2. Installation/setup problems (missing dependencies, permission issues)
3. Best practices violations
4. Performance concerns
5. Template mismatches or errors

For each issue found, provide:
- A severity level (critical, warning, or info)
- A clear category (e.g., "Configuration", "Installation", "Performance", "Templates")
- A descriptive title
- A detailed description
- Affected items (host names, item keys, etc.)
- AI analysis explaining the root cause
- Suggested fixes with step-by-step instructions and confidence scores

Return your response as a JSON array of issues.`,
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const response = completion.choices[0]?.message?.content;
      if (!response) {
        throw new Error("No response from AI");
      }

      const parsed = JSON.parse(response);
      const issues = parsed.issues || [];

      return issues.map((issue: any, index: number) => ({
        id: `issue-${Date.now()}-${index}`,
        severity: issue.severity || "info",
        category: issue.category || "General",
        title: issue.title || "Unnamed Issue",
        description: issue.description || "",
        detectedAt: new Date().toISOString(),
        affectedItems: issue.affectedItems || [],
        aiAnalysis: issue.aiAnalysis || issue.analysis || "",
        suggestedFixes: (issue.suggestedFixes || issue.fixes || []).map((fix: any) => ({
          title: fix.title || "Fix",
          description: fix.description || "",
          steps: fix.steps || [],
          confidence: fix.confidence || 50,
        })),
      }));
    } catch (error) {
      console.error("AI analysis failed:", error);
      throw error;
    }
  }

  private buildAnalysisPrompt(data: {
    hosts: any[];
    items: any[];
    triggers: any[];
    templates: any[];
    problems: any[];
  }): string {
    const summary = {
      totalHosts: data.hosts.length,
      totalItems: data.items.length,
      totalTriggers: data.triggers.length,
      totalTemplates: data.templates.length,
      activeProblems: data.problems.length,
    };

    const disabledHosts = data.hosts.filter((h) => h.status === "1");
    const disabledItems = data.items.filter((i) => i.status === "1");
    const disabledTriggers = data.triggers.filter((t) => t.status === "1");

    const itemsByHost = data.items.reduce((acc: any, item: any) => {
      if (!acc[item.hostid]) acc[item.hostid] = [];
      acc[item.hostid].push(item);
      return acc;
    }, {});

    const triggersByHost = data.triggers.reduce((acc: any, trigger: any) => {
      const hostId = trigger.hosts?.[0]?.hostid;
      if (hostId) {
        if (!acc[hostId]) acc[hostId] = [];
        acc[hostId].push(trigger);
      }
      return acc;
    }, {});

    return `Please analyze this Zabbix installation and identify configuration and setup issues:

**Summary:**
- Total Hosts: ${summary.totalHosts}
- Total Items: ${summary.totalItems}
- Total Triggers: ${summary.totalTriggers}
- Total Templates: ${summary.totalTemplates}
- Active Problems: ${summary.activeProblems}

**Potential Issues Detected:**
- Disabled Hosts: ${disabledHosts.length}
- Disabled Items: ${disabledItems.length}
- Disabled Triggers: ${disabledTriggers.length}

**Hosts Sample (first 10):**
${JSON.stringify(data.hosts.slice(0, 10), null, 2)}

**Items Sample (first 20):**
${JSON.stringify(data.items.slice(0, 20), null, 2)}

**Triggers Sample (first 20):**
${JSON.stringify(data.triggers.slice(0, 20), null, 2)}

**Templates:**
${JSON.stringify(data.templates, null, 2)}

**Recent Problems:**
${JSON.stringify(data.problems.slice(0, 10), null, 2)}

Please analyze this data and return a JSON object with this structure:
{
  "issues": [
    {
      "severity": "critical" | "warning" | "info",
      "category": "Configuration" | "Installation" | "Performance" | "Templates" | "Best Practices",
      "title": "Brief issue title",
      "description": "Detailed description of the issue",
      "affectedItems": ["item1", "item2"],
      "aiAnalysis": "Your expert analysis of why this is an issue and what's causing it",
      "suggestedFixes": [
        {
          "title": "Fix title",
          "description": "What this fix does",
          "steps": ["Step 1", "Step 2", "Step 3"],
          "confidence": 85
        }
      ]
    }
  ]
}

Focus on:
1. Configuration errors and misconfigurations
2. Installation and setup problems
3. Performance bottlenecks
4. Disabled items that should be enabled
5. Missing or incorrect trigger expressions
6. Template issues
7. Best practices violations`;
  }
}
