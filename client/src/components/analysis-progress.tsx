import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Brain } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface AnalysisProgressProps {
  status?: string;
  progress?: number;
}

export function AnalysisProgress({ status = "Analyzing...", progress }: AnalysisProgressProps) {
  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Brain className="h-5 w-5 text-accent animate-pulse" />
          AI Analysis in Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 text-accent animate-spin" />
          <p className="text-sm text-muted-foreground">{status}</p>
        </div>
        {progress !== undefined && (
          <Progress value={progress} className="h-2" />
        )}
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>• Connecting to Zabbix API</p>
          <p>• Scanning configuration and setup</p>
          <p>• Analyzing issues with AI</p>
          <p>• Generating fix suggestions</p>
        </div>
      </CardContent>
    </Card>
  );
}
