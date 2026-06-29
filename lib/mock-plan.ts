import type { PlanSnapshot } from "@/types/plan";

/** Static preview data for Milestone 1 dashboard design review */
export const MOCK_PLAN: PlanSnapshot = {
  mode: "daily",
  mindState: {
    temperature: "scattered",
    capacity: 58,
    stress: 72,
    deadlinePressure: 68,
    recoveryNeed: 45,
    momentum: 42,
    confidence: 78,
    rationale:
      "Low sleep combined with five competing deadlines reduces today's effective capacity.",
  },
  riskDashboard: [
    {
      task: "Quiz preparation",
      deadline: "Tomorrow",
      completionProbability: 62,
      risk: "high",
    },
    {
      task: "Lab report",
      deadline: "Friday",
      completionProbability: 38,
      risk: "critical",
    },
    {
      task: "Presentation",
      deadline: "Thursday",
      completionProbability: 71,
      risk: "moderate",
    },
    {
      task: "Assignment B",
      deadline: "Next week",
      completionProbability: 85,
      risk: "low",
    },
  ],
  todaysPlan: [
    {
      timeBlock: "09:00–10:30",
      task: "Quiz preparation — active recall",
      reason: "Highest-impact deadline; protects tomorrow's quiz.",
      category: "deep",
    },
    {
      timeBlock: "10:45–12:00",
      task: "Lab report outline",
      reason: "Reduces activation energy before Friday deadline.",
      category: "deep",
    },
    {
      timeBlock: "14:00–14:30",
      task: "Easier assignment",
      reason: "Quick win to rebuild momentum after meetings.",
      category: "shallow",
    },
    {
      timeBlock: "16:00–16:15",
      task: "Recovery break",
      reason: "Sleep debt increases recovery need — short reset now.",
      category: "recovery",
    },
  ],
  preparedActions: [
    {
      type: "outline",
      title: "Lab report outline",
      content:
        "1. Introduction — hypothesis and background\n2. Methods — equipment and procedure\n3. Results — data tables and observations\n4. Discussion — error analysis\n5. Conclusion — one paragraph summary",
      requiresConfirmation: false,
    },
    {
      type: "checklist",
      title: "Quiz preparation checklist",
      content:
        "- Review lecture slides 4–6\n- Complete practice problems 1–8\n- Summarize key formulas on one page\n- 20-minute timed practice set",
      requiresConfirmation: false,
    },
  ],
  decisions: [
    "Presentation prep moved to tomorrow — today's workload is near capacity.",
    "Lab report starts with outline only; full draft scheduled for Wednesday.",
    "Grouped writing tasks together to reduce context switching.",
  ],
  nextRecommendation:
    "Spend the next 30 minutes on quiz active recall — the checklist is ready in Prepared Actions.",
};
