import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsOverviewProps {
  critical: number;
  warning: number;
  info: number;
}

export function StatsOverview({ critical, warning, info }: StatsOverviewProps) {
  const stats = [
    {
      label: "Critical",
      value: critical,
      icon: AlertTriangle,
      color: "text-error",
      bgColor: "bg-error/10",
    },
    {
      label: "Warning",
      value: warning,
      icon: AlertCircle,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      label: "Info",
      value: info,
      icon: Info,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold mt-1" data-testid={`stat-${stat.label.toLowerCase()}`}>
                  {stat.value}
                </p>
              </div>
              <div className={cn("p-3 rounded-lg", stat.bgColor)}>
                <stat.icon className={cn("h-6 w-6", stat.color)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
