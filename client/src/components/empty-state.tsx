import { Server, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface EmptyStateProps {
  type: "no-connection" | "no-issues";
}

export function EmptyState({ type }: EmptyStateProps) {
  if (type === "no-connection") {
    return (
      <Card className="border shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <Server className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Connect to Zabbix</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Enter your Zabbix server credentials to start automated troubleshooting
            and receive AI-powered fix suggestions.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border shadow-sm">
      <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="rounded-full bg-success/10 p-4 mb-4">
          <CheckCircle className="h-8 w-8 text-success" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No Issues Found</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Your Zabbix installation appears to be configured correctly. No critical
          issues or misconfigurations were detected.
        </p>
      </CardContent>
    </Card>
  );
}
