import { z } from "zod";

export const CognitiveTemperatureSchema = z.enum(["calm", "focused", "scattered", "overloaded"]);
export const RiskLevelSchema = z.enum(["low", "moderate", "high", "critical"]);
export const OperatingModeSchema = z.enum(["daily", "focus", "sprint", "triage", "recovery"]);
export const TaskCategorySchema = z.enum(["deep", "shallow", "meeting", "recovery"]);

export const MindStateSchema = z.object({
  temperature: CognitiveTemperatureSchema,
  capacity: z.number().min(0).max(100),
  stress: z.number().min(0).max(100),
  deadlinePressure: z.number().min(0).max(100),
  recoveryNeed: z.number().min(0).max(100),
  momentum: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  rationale: z.string(),
});

export const RiskItemSchema = z.object({
  task: z.string(),
  deadline: z.string().nullable(),
  completionProbability: z.number().min(0).max(100),
  risk: RiskLevelSchema,
});

export const PlanBlockSchema = z.object({
  timeBlock: z.string(),
  task: z.string(),
  reason: z.string(),
  category: TaskCategorySchema,
});

export const PreparedActionSchema = z.object({
  type: z.enum(["outline", "checklist", "email_draft", "calendar_proposal", "task_proposal"]),
  title: z.string(),
  content: z.string(),
  requiresConfirmation: z.boolean(),
});

export const PlanSnapshotSchema = z.object({
  mindState: MindStateSchema,
  mode: OperatingModeSchema,
  riskDashboard: z.array(RiskItemSchema),
  todaysPlan: z.array(PlanBlockSchema),
  preparedActions: z.array(PreparedActionSchema),
  decisions: z.array(z.string()),
  nextRecommendation: z.string(),
});

export type ValidatedPlanSnapshot = z.infer<typeof PlanSnapshotSchema>;

// JSON schema representation for Gemini's responseSchema if we want to use it
export const GEMINI_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    mindState: {
      type: "object",
      properties: {
        temperature: { type: "string", enum: ["calm", "focused", "scattered", "overloaded"] },
        capacity: { type: "integer" },
        stress: { type: "integer" },
        deadlinePressure: { type: "integer" },
        recoveryNeed: { type: "integer" },
        momentum: { type: "integer" },
        confidence: { type: "integer" },
        rationale: { type: "string" },
      },
      required: ["temperature", "capacity", "stress", "deadlinePressure", "recoveryNeed", "momentum", "confidence", "rationale"],
    },
    mode: { type: "string", enum: ["daily", "focus", "sprint", "triage", "recovery"] },
    riskDashboard: {
      type: "array",
      items: {
        type: "object",
        properties: {
          task: { type: "string" },
          deadline: { type: "string", nullable: true },
          completionProbability: { type: "integer" },
          risk: { type: "string", enum: ["low", "moderate", "high", "critical"] },
        },
        required: ["task", "deadline", "completionProbability", "risk"],
      },
    },
    todaysPlan: {
      type: "array",
      items: {
        type: "object",
        properties: {
          timeBlock: { type: "string" },
          task: { type: "string" },
          reason: { type: "string" },
          category: { type: "string", enum: ["deep", "shallow", "meeting", "recovery"] },
        },
        required: ["timeBlock", "task", "reason", "category"],
      },
    },
    preparedActions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["outline", "checklist", "email_draft", "calendar_proposal", "task_proposal"] },
          title: { type: "string" },
          content: { type: "string" },
          requiresConfirmation: { type: "boolean" },
        },
        required: ["type", "title", "content", "requiresConfirmation"],
      },
    },
    decisions: {
      type: "array",
      items: { type: "string" },
    },
    nextRecommendation: { type: "string" },
  },
  required: ["mindState", "mode", "riskDashboard", "todaysPlan", "preparedActions", "decisions", "nextRecommendation"],
};
