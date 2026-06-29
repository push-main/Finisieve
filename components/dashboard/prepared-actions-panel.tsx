import type { PreparedAction } from "@/types/plan";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, Sparkles } from "lucide-react";

interface PreparedActionsPanelProps {
  actions: PreparedAction[];
}

const TYPE_LABELS: Record<PreparedAction["type"], string> = {
  outline: "Outline",
  checklist: "Checklist",
  email_draft: "Email draft",
  calendar_proposal: "Calendar",
  task_proposal: "Task",
};

export function PreparedActionsPanel({ actions }: PreparedActionsPanelProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-700">
            <Sparkles className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base">Prepared actions</CardTitle>
            <CardDescription>Work ready before you start</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No prepared actions yet. Share your workload to get started.
          </p>
        ) : (
          actions.map((action) => (
            <div
              key={action.title}
              className="rounded-lg border border-border/60 bg-muted/20 p-3"
            >
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <CheckCircle2 className="size-4 text-teal-600" />
                <span className="text-sm font-medium">{action.title}</span>
                <Badge variant="outline" className="text-xs">
                  {TYPE_LABELS[action.type]}
                </Badge>
              </div>
              <ScrollArea className="max-h-32">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">
                  {action.content}
                </pre>
              </ScrollArea>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
