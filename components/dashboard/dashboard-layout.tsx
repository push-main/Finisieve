"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { DecisionsCard } from "@/components/dashboard/decisions-card";
import { MindStateCard } from "@/components/dashboard/mind-state-card";
import { NextRecommendation } from "@/components/dashboard/next-recommendation";
import { PlanTimeline } from "@/components/dashboard/plan-timeline";
import { PreparedActionsPanel } from "@/components/dashboard/prepared-actions-panel";
import { RiskTable } from "@/components/dashboard/risk-table";
import { BrainDumpChat } from "@/components/chat/brain-dump-chat";
import { getTemperatureConfig } from "@/lib/dashboard-utils";
import type { PlanSnapshot } from "@/types/plan";
import { Brain, TriangleAlert } from "lucide-react";
import { detectConflicts, type ConflictAlert } from "@/lib/conflict-detector";
import { ExecutionSummary } from "@/components/dashboard/execution-summary";

interface DashboardLayoutProps {
  initialPlan: PlanSnapshot | null;
}

export function DashboardLayout({ initialPlan }: DashboardLayoutProps) {
  const [plan, setPlan] = useState<PlanSnapshot | null>(initialPlan);
  const [isLoading, setIsLoading] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictAlert[]>([]);

  const handlePlanGenerated = (newPlan: PlanSnapshot) => {
    setPlan(newPlan);
  };

  useEffect(() => {
    if (!plan || !plan.todaysPlan || plan.todaysPlan.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConflicts([]);
      return;
    }

    const todaysPlan = plan.todaysPlan;

    async function checkConflicts() {
      try {
        const res = await fetch("/api/workspace/calendar");
        const data = await res.json();
        if (data.success && data.events) {
          const detected = detectConflicts(todaysPlan, data.events);
          setConflicts(detected);
        }
      } catch (err) {
        console.error("[Finisieve] Failed to check calendar conflicts:", err);
      }
    }

    checkConflicts();
  }, [plan]);

  const temperature = plan ? getTemperatureConfig(plan.mindState.temperature) : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
          <p className="text-sm text-muted-foreground">
            Your execution strategy at a glance
          </p>
        </div>
        {plan && temperature && (
          <Badge variant="outline" className={temperature.badgeClass}>
            <span
              className={`mr-1.5 inline-block size-2 rounded-full ${temperature.dotClass}`}
            />
            {plan.mode.charAt(0).toUpperCase() + plan.mode.slice(1)} mode
          </Badge>
        )}
      </div>

      {/* Main Grid Layout */}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {isLoading ? (
            /* Loading Skeleton State */
            <div className="space-y-6 animate-pulse">
              <div className="h-[220px] rounded-xl bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/10" />
              <div className="h-[180px] rounded-xl bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/10" />
              <div className="h-[260px] rounded-xl bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/10" />
              <div className="h-[140px] rounded-xl bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border border-primary/10" />
            </div>
          ) : !plan ? (
            /* Empty/Onboarding State */
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/50 p-12 text-center shadow-sm backdrop-blur-sm">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-6 animate-bounce">
                <Brain className="size-8" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">Welcome to Finisieve AI</h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground leading-relaxed">
                I help you convert unstructured brain dumps into a clear, realistic execution strategy. Dump your schedule, deadlines, tasks, and energy levels in the box on the right.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground border border-border/40">
                  ⚡ Adaptive Planning
                </span>
                <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground border border-border/40">
                  🎯 Completion-focused
                </span>
                <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground border border-border/40">
                  🧠 Mind State Aware
                </span>
              </div>
            </div>
          ) : (
            /* Main Dashboard Widgets */
            <div className="space-y-6">
              {conflicts.length > 0 && (
                <div className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-destructive-foreground/90 shadow-sm backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-300">
                  <TriangleAlert className="size-5 shrink-0 text-destructive mt-0.5" />
                  <div className="space-y-1 text-sm">
                    <span className="font-semibold text-destructive">Schedule Conflict Alert:</span>
                    <ul className="list-disc pl-4 space-y-1 mt-1 text-muted-foreground">
                      {conflicts.map((conflict, i) => (
                        <li key={i}>
                          Today&apos;s block <span className="font-medium text-foreground">{conflict.timeBlock}</span> ({conflict.task}) overlaps with calendar event <span className="font-medium text-foreground">&quot;{conflict.eventSummary}&quot;</span>.
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              <ExecutionSummary plan={plan} />
              <section id="mindstate">

                <MindStateCard mindState={plan.mindState} />
              </section>

              {plan.riskDashboard && plan.riskDashboard.length > 0 && (
                <section id="risks">
                  <RiskTable items={plan.riskDashboard} />
                </section>
              )}

              {plan.todaysPlan && plan.todaysPlan.length > 0 && (
                <section id="plan">
                  <PlanTimeline blocks={plan.todaysPlan} />
                </section>
              )}

              {plan.decisions && plan.decisions.length > 0 && (
                <section id="decisions">
                  <DecisionsCard decisions={plan.decisions} />
                </section>
              )}

              {plan.nextRecommendation && (
                <NextRecommendation recommendation={plan.nextRecommendation} />
              )}
            </div>
          )}
        </div>

        {/* Sidebar Panel */}
        <aside className="space-y-6 xl:sticky xl:top-20 xl:self-start">
          {plan && plan.preparedActions && plan.preparedActions.length > 0 && !isLoading && (
            <section id="actions">
              <PreparedActionsPanel actions={plan.preparedActions} />
            </section>
          )}

          <section id="chat">
            <BrainDumpChat
              onPlanGenerated={handlePlanGenerated}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </section>
        </aside>
      </div>
    </div>
  );
}
