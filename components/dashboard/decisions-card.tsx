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
          <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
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
          {decisions.map((decision) => (
            <li
              key={decision}
              className="flex gap-2 text-sm leading-relaxed text-muted-foreground"
            >
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
              <span>{decision}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
