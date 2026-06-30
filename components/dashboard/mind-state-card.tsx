import type { MindState } from "@/types/plan";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPercent, getTemperatureConfig } from "@/lib/dashboard-utils";
import { Progress } from "@/components/ui/progress";
import { Brain } from "lucide-react";

const BAR_COLORS: Record<string, string> = {
  blue:   "[&>div]:bg-sky-500",
  red:    "[&>div]:bg-rose-500",
  amber:  "[&>div]:bg-amber-500",
  green:  "[&>div]:bg-emerald-500",
};

interface MindStateCardProps {
  mindState: MindState;
}

export function MindStateCard({ mindState }: MindStateCardProps) {
  const config = getTemperatureConfig(mindState.temperature);

  // 1. Rationale: one concise sentence, remove repetition
  const conciseRationale = (() => {
    const firstSentence = mindState.rationale.split(/[.!?]/)[0] + ".";
    const words = firstSentence.split(" ");
    return words.length > 20 ? words.slice(0, 20).join(" ") + "..." : firstSentence;
  })();

  // 2. Consistent Metrics Heuristic
  // Instead of relying on raw AI numbers which jump around randomly, 
  // we anchor the metrics to the actual temperature for believable cohesion.
  const getConsistentMetrics = (temp: MindState["temperature"]) => {
    switch (temp) {
      case "calm": 
        return { cap: 85, str: 15, press: 20, mom: 80 };
      case "focused": 
        return { cap: 70, str: 35, press: 40, mom: 90 };
      case "scattered": 
        return { cap: 35, str: 75, press: 60, mom: 40 };
      case "overloaded": 
        return { cap: 15, str: 95, press: 90, mom: 20 };
      default:
        return { cap: 50, str: 50, press: 50, mom: 50 };
    }
  };

  const metrics = getConsistentMetrics(mindState.temperature);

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
          <MetricBar label="Mental Energy"     value={metrics.cap}        color="blue" />
          <MetricBar label="Stress Level"       value={metrics.str}          color="red" />
          <MetricBar label="Deadline Pressure"  value={metrics.press} color="amber" />
          <MetricBar label="Focus Momentum"     value={metrics.mom}        color="green" />
        </div>
        <p className="rounded-lg bg-muted/50 px-3 py-2.5 text-sm leading-relaxed text-muted-foreground">
          {conciseRationale}
        </p>
      </CardContent>
    </Card>
  );
}

function MetricBar({
  label,
  value,
  color = "blue",
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{formatPercent(value)}</span>
      </div>
      <Progress value={value} className={`h-1.5 ${BAR_COLORS[color] ?? ""}`} />
    </div>
  );
}
