import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, AlertCircle, Info, Lightbulb, CheckCircle2, ChevronLeft } from "lucide-react";
import type { Issue, IssueSeverity } from "@shared/schema";
import { cn } from "@/lib/utils";

interface IssueDetailProps {
  issue: Issue;
  onBack: () => void;
}

const severityConfig: Record<
  IssueSeverity,
  { icon: typeof AlertTriangle; color: string; bgColor: string; label: string }
> = {
  critical: {
    icon: AlertTriangle,
    color: "text-error",
    bgColor: "bg-error/10",
    label: "Critical",
  },
  warning: {
    icon: AlertCircle,
    color: "text-warning",
    bgColor: "bg-warning/10",
    label: "Warning",
  },
  info: {
    icon: Info,
    color: "text-primary",
    bgColor: "bg-primary/10",
    label: "Info",
  },
};

export function IssueDetail({ issue, onBack }: IssueDetailProps) {
  const config = severityConfig[issue.severity];
  const Icon = config.icon;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          data-testid="button-back"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge
              variant="outline"
              className={cn("font-medium", config.color)}
            >
              {config.label}
            </Badge>
            <Badge variant="secondary">{issue.category}</Badge>
          </div>
          <h2 className="text-2xl font-semibold" data-testid="text-issue-detail-title">
            {issue.title}
          </h2>
        </div>
      </div>

      <Card className="border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Icon className={cn("h-5 w-5", config.color)} />
            Issue Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="text-sm font-medium mb-2">Description</h4>
            <p className="text-sm text-muted-foreground">{issue.description}</p>
          </div>

          {issue.affectedItems && issue.affectedItems.length > 0 && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-medium mb-2">Affected Items</h4>
                <div className="space-y-1">
                  {issue.affectedItems.map((item, index) => (
                    <div key={index} className="text-sm font-mono text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-md">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {issue.aiAnalysis && (
            <>
              <Separator />
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-accent" />
                  AI Analysis
                </h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {issue.aiAnalysis}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {issue.suggestedFixes && issue.suggestedFixes.length > 0 && (
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              Suggested Fixes ({issue.suggestedFixes.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {issue.suggestedFixes.map((fix, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg space-y-3 hover-elevate"
                data-testid={`fix-suggestion-${index}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="font-medium mb-1">{fix.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {fix.description}
                    </p>
                  </div>
                  <Badge
                    variant={fix.confidence >= 80 ? "default" : "secondary"}
                    className="shrink-0"
                  >
                    {fix.confidence}% confidence
                  </Badge>
                </div>
                
                {fix.steps && fix.steps.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium mb-2">Steps:</h5>
                    <ol className="space-y-2">
                      {fix.steps.map((step, stepIndex) => (
                        <li key={stepIndex} className="text-sm text-muted-foreground flex gap-2">
                          <span className="font-medium text-foreground shrink-0">
                            {stepIndex + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
