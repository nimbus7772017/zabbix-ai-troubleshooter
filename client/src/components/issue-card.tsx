import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertCircle, Info, ChevronRight } from "lucide-react";
import type { Issue, IssueSeverity } from "@shared/schema";
import { cn } from "@/lib/utils";

interface IssueCardProps {
  issue: Issue;
  onClick: () => void;
}

const severityConfig: Record<
  IssueSeverity,
  { icon: typeof AlertTriangle; color: string; bgColor: string; label: string }
> = {
  critical: {
    icon: AlertTriangle,
    color: "text-error",
    bgColor: "bg-error/10 border-l-4 border-l-error",
    label: "Critical",
  },
  warning: {
    icon: AlertCircle,
    color: "text-warning",
    bgColor: "bg-warning/10 border-l-4 border-l-warning",
    label: "Warning",
  },
  info: {
    icon: Info,
    color: "text-primary",
    bgColor: "bg-primary/10 border-l-4 border-l-primary",
    label: "Info",
  },
};

export function IssueCard({ issue, onClick }: IssueCardProps) {
  const config = severityConfig[issue.severity];
  const Icon = config.icon;

  return (
    <Card
      className={cn(
        "hover-elevate cursor-pointer transition-all",
        config.bgColor
      )}
      onClick={onClick}
      data-testid={`card-issue-${issue.id}`}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={cn("mt-0.5", config.color)}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Badge
                variant="outline"
                className={cn("font-medium", config.color)}
                data-testid={`badge-severity-${issue.severity}`}
              >
                {config.label}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {issue.category}
              </Badge>
            </div>
            <h3 className="font-semibold text-base leading-tight" data-testid="text-issue-title">
              {issue.title}
            </h3>
          </div>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="shrink-0"
          data-testid="button-view-issue"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {issue.description}
        </p>
        {issue.affectedItems && issue.affectedItems.length > 0 && (
          <div className="text-xs text-muted-foreground">
            Affects: {issue.affectedItems.slice(0, 3).join(", ")}
            {issue.affectedItems.length > 3 && ` +${issue.affectedItems.length - 3} more`}
          </div>
        )}
        {issue.suggestedFixes && issue.suggestedFixes.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-primary">
            <span className="font-medium">{issue.suggestedFixes.length} fix{issue.suggestedFixes.length > 1 ? 'es' : ''} available</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
