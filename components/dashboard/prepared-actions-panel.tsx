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
import { CheckCircle2, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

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
            <PreparedActionItem key={action.title} action={action} />
          ))
        )}
      </CardContent>
    </Card>
  );
}

function PreparedActionItem({ action }: { action: PreparedAction }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isEmail = action.type === "email_draft";
  const isOutline = action.type === "outline" || action.type === "checklist";

  // Render lists properly instead of raw text
  const renderContent = () => {
    if (isOutline) {
      const lines = action.content.split("\n").filter(Boolean);
      return (
        <ul className="space-y-1.5 list-none pl-1">
          {lines.map((line, i) => {
            const cleanLine = line.replace(/^[-*]\s*/, "");
            return (
              <li key={i} className="relative pl-4 text-sm text-muted-foreground leading-relaxed">
                <span className="absolute left-0 top-2 size-1 rounded-full bg-primary/50" />
                {cleanLine}
              </li>
            );
          })}
        </ul>
      );
    }
    
    // For emails, truncate if not expanded
    if (isEmail && !isExpanded) {
      return (
        <p className="whitespace-pre-wrap text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {action.content}
        </p>
      );
    }

    return (
      <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">
        {action.content}
      </div>
    );
  };

  return (
    <div className="rounded-lg border border-border/60 bg-muted/20 p-3 flex flex-col">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4 text-teal-600" />
          <span className="text-sm font-medium">{action.title}</span>
          <Badge variant="outline" className="text-xs">
            {TYPE_LABELS[action.type]}
          </Badge>
        </div>
        {isEmail && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            {isExpanded ? (
              <>Hide <ChevronUp className="size-3" /></>
            ) : (
              <>View Draft <ChevronDown className="size-3" /></>
            )}
          </button>
        )}
      </div>
      
      <ScrollArea className={`${isExpanded || !isEmail ? "max-h-40" : ""} pr-3`}>
        {renderContent()}
      </ScrollArea>
    </div>
  );
}
