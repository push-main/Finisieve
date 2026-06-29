import type { RiskItem } from "@/types/plan";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPercent, getRiskConfig } from "@/lib/dashboard-utils";
import { AlertTriangle } from "lucide-react";

interface RiskTableProps {
  items: RiskItem[];
}

export function RiskTable({ items }: RiskTableProps) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700">
            <AlertTriangle className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base">Risk dashboard</CardTitle>
            <CardDescription>Completion probability by priority</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="pb-2 pr-4 font-medium">Task</th>
                <th className="pb-2 pr-4 font-medium">Deadline</th>
                <th className="pb-2 pr-4 font-medium">Completion</th>
                <th className="pb-2 font-medium">Risk</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const risk = getRiskConfig(item.risk);
                return (
                  <tr
                    key={item.task}
                    className="border-b border-border/50 last:border-0"
                  >
                    <td className="py-3 pr-4 font-medium">{item.task}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {item.deadline ?? "—"}
                    </td>
                    <td className="py-3 pr-4 tabular-nums">
                      {formatPercent(item.completionProbability)}
                    </td>
                    <td className="py-3">
                      <Badge variant="outline" className={risk.className}>
                        {risk.label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
