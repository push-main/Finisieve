export type CognitiveTemperature = "calm" | "focused" | "scattered" | "overloaded";

export type RiskLevel = "low" | "moderate" | "high" | "critical";

export type OperatingMode =
  | "daily"
  | "focus"
  | "sprint"
  | "triage"
  | "recovery";

export type TaskCategory = "deep" | "shallow" | "meeting" | "recovery";

export interface MindState {
  temperature: CognitiveTemperature;
  capacity: number;
  stress: number;
  deadlinePressure: number;
  recoveryNeed: number;
  momentum: number;
  confidence: number;
  rationale: string;
}

export interface RiskItem {
  task: string;
  deadline: string | null;
  completionProbability: number;
  risk: RiskLevel;
}

export interface PlanBlock {
  timeBlock: string;
  task: string;
  reason: string;
  category: TaskCategory;
}

export interface PreparedAction {
  type:
    | "outline"
    | "checklist"
    | "email_draft"
    | "calendar_proposal"
    | "task_proposal";
  title: string;
  content: string;
  requiresConfirmation: boolean;
}

export interface PlanSnapshot {
  mindState: MindState;
  mode: OperatingMode;
  riskDashboard: RiskItem[];
  todaysPlan: PlanBlock[];
  preparedActions: PreparedAction[];
  decisions: string[];
  nextRecommendation: string;
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  planSnapshot?: PlanSnapshot;
}
