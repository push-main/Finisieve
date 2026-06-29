import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

interface NextRecommendationProps {
  recommendation: string;
}

export function NextRecommendation({ recommendation }: NextRecommendationProps) {
  return (
    <Card className="border-primary/20 bg-primary/5 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Next recommendation</CardTitle>
        <CardDescription>One meaningful action to take now</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-3">
          <ArrowRight className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-sm leading-relaxed">{recommendation}</p>
        </div>
      </CardContent>
    </Card>
  );
}
