import type { CognitiveTemperature, RiskLevel } from "@/types/plan";

const TEMPERATURE_CONFIG: Record<
  CognitiveTemperature,
  { label: string; dotClass: string; badgeClass: string }
> = {
  calm: {
    label: "Calm",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  },
  focused: {
    label: "Focused",
    dotClass: "bg-sky-500",
    badgeClass: "bg-sky-500/10 text-sky-700 border-sky-500/20",
  },
  scattered: {
    label: "Scattered",
    dotClass: "bg-amber-500",
    badgeClass: "bg-amber-500/10 text-amber-800 border-amber-500/20",
  },
  overloaded: {
    label: "Overloaded",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  },
};

const RISK_CONFIG: Record<
  RiskLevel,
  { label: string; className: string }
> = {
  low: {
    label: "Low",
    className: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  },
  moderate: {
    label: "Moderate",
    className: "bg-amber-500/10 text-amber-800 border-amber-500/20",
  },
  high: {
    label: "High",
    className: "bg-orange-500/10 text-orange-700 border-orange-500/20",
  },
  critical: {
    label: "Critical",
    className: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  },
};

export function getTemperatureConfig(temperature: CognitiveTemperature) {
  return TEMPERATURE_CONFIG[temperature];
}

export function getRiskConfig(risk: RiskLevel) {
  return RISK_CONFIG[risk];
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}
