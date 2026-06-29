import { Badge } from "@/components/ui/badge";
import { MessageSquareText } from "lucide-react";

export function DashboardPreviewBanner() {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-primary/30 bg-primary/5 px-4 py-3">
      <Badge variant="outline" className="border-primary/30 text-primary">
        Preview
      </Badge>
      <p className="text-sm text-muted-foreground">
        Static sample plan for design review. Live AI planning arrives in
        Milestone 2.
      </p>
    </div>
  );
}

export function DashboardEmptyChatPlaceholder() {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <MessageSquareText className="size-4 text-primary" />
        <h3 className="text-sm font-medium">Brain dump</h3>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Tell me everything currently on your plate — tasks, deadlines, meetings,
        commitments, and anything stressing you. Don&apos;t organize it. Just
        dump everything and I&apos;ll structure it.
      </p>
      <div className="mt-4 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
        Chat input coming in Milestone 2
      </div>
    </div>
  );
}
