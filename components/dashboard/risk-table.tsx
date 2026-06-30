import type { RiskItem } from "@/types/plan";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
            <CardTitle className="text-base">Risk Analysis</CardTitle>
            <CardDescription>Tasks most likely to miss their deadlines</CardDescription>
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
                <th className="pb-2 pr-4 font-medium">Progress</th>
                <th className="pb-2 font-medium">Priority</th>
                <th className="pb-2 font-medium">Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const risk = getRiskConfig(item.risk);
                const isCritical = item.risk === "critical";
                const isHigh = item.risk === "high";
                return (
                  <tr
                    key={item.task}
                    className={`border-b border-border/50 last:border-0 transition-colors hover:bg-muted/50 cursor-default ${
                      idx % 2 === 0 ? "bg-muted/10" : ""
                    } ${
                      isCritical ? "border-l-2 border-l-rose-500" : isHigh ? "border-l-2 border-l-orange-500" : ""
                    }`}
                  >
                    <td className="py-3 pr-4 font-medium pl-2">{item.task}</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      {item.deadline
                        ? new Date(item.deadline).toLocaleString([], {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={item.completionProbability}
                          className="h-1.5 w-16"
                        />
                        <span className="tabular-nums text-xs text-muted-foreground">
                          {formatPercent(item.completionProbability)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline" className={risk.className}>
                        {risk.label}
                      </Badge>
                    </td>
                    <td className="py-3 text-sm text-muted-foreground">
                      {item.risk === "critical"
                        ? "Start now"
                        : item.risk === "high"
                        ? "Prioritize today"
                        : "Can wait"}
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
