import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Target, TriangleAlert, ArrowRight } from "lucide-react";
import { getRiskConfig } from "@/lib/dashboard-utils";
import type { PlanSnapshot } from "@/types/plan";

interface Props {
  plan: PlanSnapshot;
}

export function ExecutionSummary({ plan }: Props) {
  const topRisk = plan.riskDashboard?.[0];

  const objective =
    topRisk?.task ??
    plan.todaysPlan?.[0]?.task ??
    "Complete today's highest priority work";
  const readiness =
    plan.mindState.capacity < 20
      ? "Very Low"
      : plan.mindState.capacity < 40
        ? "Low"
        : plan.mindState.capacity < 70
          ? "Moderate"
          : "High";

  return (
    <Card className="border-primary/20 shadow-sm">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Target className="size-5 text-primary" />
          <div>
            <CardTitle>Today's Objective</CardTitle>
            <CardDescription>
              Execution snapshot generated from your schedule, deadlines and workload.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <h3 className="text-2xl font-bold tracking-tight leading-snug">
            {objective}
          </h3>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Execution state
            </p>
            <p className="mt-1 text-xl font-bold">{readiness}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {readiness === "Very Low"
                ? "Focus on one critical task."
                : readiness === "Low"
                  ? "Avoid multitasking today."
                  : readiness === "Moderate"
                    ? "You can sustain focused work."
                    : "Good capacity for deep work."}
            </p>
          </div>

          <div className="rounded-xl border p-4">
            <div className="flex items-center gap-1.5">
              <TriangleAlert className="size-3.5 text-amber-500" />
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Biggest Risk
              </p>
            </div>
            {topRisk ? (
              <>
                <p className="mt-1 font-bold text-base">{topRisk.task}</p>
                <p className={`mt-1 text-xs font-medium ${getRiskConfig(topRisk.risk).className
                  } inline-flex rounded-full border px-2 py-0.5`}>
                  {getRiskConfig(topRisk.risk).label} risk
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No critical risks</p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center gap-1.5 relative z-10">
              <ArrowRight className="size-3.5 text-muted-foreground" />
              <p className="text-xs uppercase tracking-wide text-foreground/80">
                Next Action
              </p>
            </div>
            <div className="mt-2 relative z-10">
              <p className="font-bold leading-snug text-sm line-clamp-3">
                {plan.nextRecommendation.split(/[.!?]/)[0] + "."}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}