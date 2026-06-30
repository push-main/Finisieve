import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GitBranch } from "lucide-react";

interface DecisionsCardProps {
  decisions: string[];
}

export function DecisionsCard({ decisions }: DecisionsCardProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <GitBranch className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base">Decisions made</CardTitle>
            <CardDescription>What changed and why</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {decisions.map((decision) => {
            const parts = decision.split(" — ");
            return (
              <li
                key={decision}
                className="flex items-start gap-3 rounded-lg border border-border/60 bg-muted/20 p-3 text-sm"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                <span className="leading-relaxed">
                  {parts.length > 1 ? (
                    <>
                      <strong className="font-semibold text-foreground">{parts[0]}</strong>
                      <span className="text-muted-foreground"> — {parts.slice(1).join(" — ")}</span>
                    </>
                  ) : (
                    decision
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
