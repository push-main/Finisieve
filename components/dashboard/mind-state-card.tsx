import type { MindState } from "@/types/plan";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatPercent, getTemperatureConfig } from "@/lib/dashboard-utils";
import { Brain } from "lucide-react";

interface MindStateCardProps {
  mindState: MindState;
}

export function MindStateCard({ mindState }: MindStateCardProps) {
  const config = getTemperatureConfig(mindState.temperature);

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Brain className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base">MindState</CardTitle>
              <CardDescription>Cognitive execution readiness</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className={config.badgeClass}>
            <span
              className={`mr-1.5 inline-block size-2 rounded-full ${config.dotClass}`}
            />
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <MetricBar label="Capacity" value={mindState.capacity} />
          <MetricBar label="Stress" value={mindState.stress} inverted />
          <MetricBar label="Deadline pressure" value={mindState.deadlinePressure} />
          <MetricBar label="Momentum" value={mindState.momentum} />
        </div>
        <p className="rounded-lg bg-muted/50 px-3 py-2.5 text-sm leading-relaxed text-muted-foreground">
          {mindState.rationale}
        </p>
        <p className="text-xs text-muted-foreground">
          Inference confidence: {formatPercent(mindState.confidence)}
        </p>
      </CardContent>
    </Card>
  );
}

function MetricBar({
  label,
  value,
  inverted = false,
}: {
  label: string;
  value: number;
  inverted?: boolean;
}) {
  const displayValue = inverted ? 100 - value : value;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{formatPercent(value)}</span>
      </div>
      <Progress value={displayValue} className="h-1.5" />
    </div>
  );
}
