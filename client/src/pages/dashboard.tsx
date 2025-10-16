import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ConnectionForm } from "@/components/connection-form";
import { IssueCard } from "@/components/issue-card";
import { IssueDetail } from "@/components/issue-detail";
import { AnalysisProgress } from "@/components/analysis-progress";
import { EmptyState } from "@/components/empty-state";
import { StatsOverview } from "@/components/stats-overview";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Server, Activity } from "lucide-react";
import type { ZabbixConnection, Issue, AnalysisResult, ZabbixSystemInfo } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function Dashboard() {
  const [connection, setConnection] = useState<ZabbixConnection | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const { toast } = useToast();

  // Query for system info (when connected)
  const { data: systemInfo } = useQuery<ZabbixSystemInfo>({
    queryKey: ["/api/zabbix/info"],
    enabled: !!connection,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Query for analysis results
  const { data: analysisResult, isLoading: isAnalyzing } = useQuery<AnalysisResult>({
    queryKey: ["/api/analysis/latest"],
    enabled: !!connection,
  });

  // Mutation for testing connection
  const testConnectionMutation = useMutation({
    mutationFn: async (data: ZabbixConnection) => {
      const response = await apiRequest("POST", "/api/zabbix/test", data);
      return await response.json();
    },
    onSuccess: (result) => {
      if (result.success) {
        toast({
          title: "Connected Successfully",
          description: result.message,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/zabbix/info"] });
      } else {
        toast({
          title: "Connection Failed",
          description: result.message,
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Connection Error",
        description: "Failed to connect to Zabbix server",
        variant: "destructive",
      });
    },
  });

  // Mutation for starting analysis
  const analyzeMutation = useMutation({
    mutationFn: async (data: ZabbixConnection) => {
      const response = await apiRequest("POST", "/api/analysis/start", {
        connection: data,
        scanType: "full",
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analysis/latest"] });
      toast({
        title: "Analysis Started",
        description: "AI is analyzing your Zabbix configuration...",
      });
    },
    onError: () => {
      toast({
        title: "Analysis Failed",
        description: "Failed to start analysis",
        variant: "destructive",
      });
    },
  });

  const handleConnect = async (data: ZabbixConnection) => {
    setConnection(data);
    await testConnectionMutation.mutateAsync(data);
    analyzeMutation.mutate(data);
  };

  const handleReanalyze = () => {
    if (connection) {
      analyzeMutation.mutate(connection);
    }
  };

  const issues = analysisResult?.issues || [];
  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const infoCount = issues.filter((i) => i.severity === "info").length;

  if (!connection) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-6 py-12">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">Zabbix AI Troubleshooter</h1>
            <p className="text-muted-foreground">
              Automated configuration analysis and AI-powered fix suggestions
            </p>
          </div>
          <ConnectionForm
            onSubmit={handleConnect}
            isLoading={testConnectionMutation.isPending || analyzeMutation.isPending}
          />
        </div>
      </div>
    );
  }

  if (selectedIssue) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-5xl mx-auto px-6 py-8">
          <IssueDetail issue={selectedIssue} onBack={() => setSelectedIssue(null)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Server className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Zabbix AI Troubleshooter</h1>
                {systemInfo && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Activity className="h-3 w-3" />
                    <span>Version {systemInfo.version}</span>
                    {systemInfo.connected && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                          Connected
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleReanalyze}
                disabled={analyzeMutation.isPending || isAnalyzing}
                data-testid="button-reanalyze"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${analyzeMutation.isPending || isAnalyzing ? 'animate-spin' : ''}`} />
                {analyzeMutation.isPending || isAnalyzing ? 'Analyzing...' : 'Reanalyze'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setConnection(null);
                  setSelectedIssue(null);
                }}
                data-testid="button-disconnect"
              >
                Disconnect
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {isAnalyzing || analyzeMutation.isPending ? (
            <AnalysisProgress />
          ) : (
            <>
              {issues.length > 0 && (
                <StatsOverview
                  critical={criticalCount}
                  warning={warningCount}
                  info={infoCount}
                />
              )}

              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold">
                    {issues.length === 0 ? 'Analysis Complete' : `Issues Found (${issues.length})`}
                  </h2>
                </div>

                {issues.length === 0 ? (
                  <EmptyState type="no-issues" />
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {issues.map((issue) => (
                      <IssueCard
                        key={issue.id}
                        issue={issue}
                        onClick={() => setSelectedIssue(issue)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
