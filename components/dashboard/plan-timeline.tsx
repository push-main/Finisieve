import type { PlanBlock } from "@/types/plan";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

interface PlanTimelineProps {
  blocks: PlanBlock[];
}

const CATEGORY_LABELS: Record<PlanBlock["category"], string> = {
  deep: "Deep work",
  shallow: "Shallow",
  meeting: "Meeting",
  recovery: "Recovery",
};

const CATEGORY_STYLES: Record<PlanBlock["category"], string> = {
  deep: "bg-primary/10 text-primary border-primary/20",
  shallow: "bg-muted text-muted-foreground border-border",
  meeting: "bg-violet-500/10 text-violet-700 border-violet-500/20",
  recovery: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
};

const CATEGORY_DOT: Record<PlanBlock["category"], string> = {
  deep: "bg-primary",
  shallow: "bg-muted-foreground",
  meeting: "bg-violet-500",
  recovery: "bg-emerald-500",
};

export function PlanTimeline({ blocks }: PlanTimelineProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CalendarDays className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base">Today&apos;s plan</CardTitle>
            <CardDescription>{blocks.length} block{blocks.length !== 1 ? "s" : ""} scheduled</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ol className="relative space-y-0 border-l border-border/80 pl-6">
          {blocks.map((block, index) => {
            const isOvernightRecovery =
              block.category === "recovery" &&
              ((block.timeBlock.includes("PM") && block.timeBlock.includes("AM")) ||
                block.timeBlock.toLowerCase().includes("night") ||
                block.timeBlock.toLowerCase().includes("sleep"));
            
            const displayTime = isOvernightRecovery ? "Tonight • Recovery" : block.timeBlock;

            return (
              <li key={`${block.timeBlock}-${index}`} className="relative pb-6 last:pb-0">
                <span className={`absolute -left-[calc(0.5rem+1px)] top-1.5 size-2.5 rounded-full border-2 border-background ${CATEGORY_DOT[block.category]}`} />
                <div className="space-y-2 rounded-lg p-3 -ml-3 transition-colors hover:bg-muted/30">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums text-muted-foreground">
                      {displayTime}
                    </span>
                    <Badge
                      variant="outline"
                      className={CATEGORY_STYLES[block.category]}
                    >
                      {CATEGORY_LABELS[block.category]}
                    </Badge>
                  </div>
                  <p className="font-medium leading-snug">{block.task}</p>
                  <p className="text-sm text-muted-foreground">{block.reason}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
