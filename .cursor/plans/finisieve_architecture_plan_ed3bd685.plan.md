---
name: Finisieve Architecture Plan
overview: "Build Finisieve from scratch as a Next.js SaaS on Google Cloud: a text-first AI productivity copilot powered by Gemini, with Google OAuth, Calendar/Tasks integration, and a structured dashboard that reflects FlowPilot philosophy without mirroring the prompt document as code."
todos:
  - id: m1-foundation
    content: "M1: Scaffold Next.js 15 + shadcn/ui, Google OAuth, landing page, dashboard shell, Firestore user docs"
    status: completed
  - id: m2-agent
    content: "M2: Gemini orchestrator with structured JSON schema, brain dump chat, live dashboard components"
    status: pending
  - id: m3-google-read
    content: "M3: Google Calendar + Tasks read integration; inject real schedule into agent context"
    status: pending
  - id: m4-actions
    content: "M4: Prepared actions UI, confirmation flow, Google Tasks write, micro check-ins + replan trigger"
    status: pending
  - id: m5-deploy
    content: "M5: Replan diff UX, error states, Dockerfile, Cloud Run deploy with Secret Manager"
    status: pending
isProject: false
---

# Finisieve — Technical Architecture & 48h Milestones

## Product synthesis (from FlowPilot doc)

Finisieve is **not** a todo app or reminder bot. It is an AI copilot that:

- Converts brain dumps into **realistic, completion-focused plans**
- Estimates **cognitive state** (MindState: temperature, capacity, stress, deadline pressure)
- Surfaces **risk** before deadlines fail and activates **Triage Mode** when workload is impossible
- **Prepares work** (outlines, checklists, draft emails) before asking the user to act
- Uses **Google Calendar/Tasks** as ground truth for time and persistent actionable work
- Requires **explicit confirmation** before any external write (calendar blocks, task creation, sending email)

**Branding for the app:** Finisieve (product) with agent persona **Finisieve AI** — calm, direct, honest. Avoid motivational clichés in copy and system prompts.

**Out of scope for 48h:** Gemini Live voice, Gmail send, automatic calendar writes, full Memory Engine learning loops, Future Self Protection simulations. These become post-hackathon extensions.

---

## Recommended stack

| Layer | Choice | Why (48h + GCP + Google) |
|-------|--------|---------------------------|
| Frontend | **Next.js 15 (App Router) + TypeScript** | Fast full-stack, SSR, API routes, great SaaS patterns |
| UI | **Tailwind CSS + shadcn/ui** | Polished modern SaaS look in hours, not days |
| AI | **Gemini 2.0 Flash** via `@google/generative-ai` | Low latency, structured JSON output, hackathon-friendly |
| Auth | **NextAuth.js v5 + Google OAuth** | One sign-in flow; same OAuth client for Workspace APIs |
| Data | **Firestore** (Firebase Admin SDK) | Zero schema migration, real-time friendly, GCP-native |
| Google APIs | **`googleapis` npm package** | Calendar (read + draft writes), Tasks (CRUD) |
| Secrets | **Google Secret Manager** | API keys + OAuth client secret in production |
| Deploy | **Cloud Run** (containerized Next.js) | Single service, scales to zero, fits hackathon demos |
| CI (optional) | **Cloud Build** trigger on push | One-command deploy after M6 |

**Why not separate microservices for MindState / Decision / Execution engines?**  
The FlowPilot doc describes *reasoning behavior*, not deployable services. For 48h, implement **one orchestrated agent pipeline** with a **structured output schema** that mirrors those engine outputs. This gives the same UX contract without 3+ LLM round-trips.

```mermaid
flowchart TB
  subgraph client [Browser]
    Landing[LandingPage]
    Dashboard[Dashboard]
    Chat[BrainDumpChat]
  end

  subgraph nextjs [Next.js on CloudRun]
    Auth[NextAuth GoogleOAuth]
    API[API Routes]
    Orchestrator[AgentOrchestrator]
    GWS[GoogleWorkspaceService]
  end

  subgraph external [Google Cloud and APIs]
    Gemini[Gemini API]
    Firestore[(Firestore)]
    Calendar[Google Calendar]
    Tasks[Google Tasks]
  end

  Landing --> Auth
  Dashboard --> API
  Chat --> API
  API --> Orchestrator
  Orchestrator --> Gemini
  Orchestrator --> Firestore
  API --> GWS
  GWS --> Calendar
  GWS --> Tasks
  Auth --> GWS
```

---

## Core architecture decisions

### 1. Agent pipeline (single Gemini call + optional tool fetch)

Each planning cycle:

1. **Gather context** (server-side): user message, Firestore tasks/plan, Google Calendar events (next 7 days), Google Tasks, last MindState snapshot
2. **Call Gemini** with system prompt encoding FlowPilot philosophy + response contract
3. **Parse structured JSON** (Gemini `responseSchema` / JSON mode):

```typescript
// types/agent.ts — canonical plan output
interface AgentPlanResponse {
  mindState: {
    temperature: "calm" | "focused" | "scattered" | "overloaded";
    capacity: number;        // 0-100
    stress: number;
    deadlinePressure: number;
    recoveryNeed: number;
    momentum: number;
    confidence: number;
    rationale: string;       // one sentence
  };
  mode: "daily" | "focus" | "sprint" | "triage" | "recovery";
  riskDashboard: Array<{
    task: string;
    deadline: string | null;
    completionProbability: number;
    risk: "low" | "moderate" | "high" | "critical";
  }>;
  todaysPlan: Array<{
    timeBlock: string;       // e.g. "09:00–11:00" or "Next"
    task: string;
    reason: string;
    category: "deep" | "shallow" | "meeting" | "recovery";
  }>;
  preparedActions: Array<{
    type: "outline" | "checklist" | "email_draft" | "calendar_proposal" | "task_proposal";
    title: string;
    content: string;
    requiresConfirmation: boolean;
  }>;
  decisions: string[];       // max 3 bullets
  nextRecommendation: string;
  extractedTasks?: Array<{ title: string; dueDate?: string; effortMinutes?: number }>;
}
```

4. **Persist** plan + extracted tasks to Firestore
5. **Return** to client for dashboard render

**Replanning:** POST `/api/agent/replan` with trigger (`task_completed`, `calendar_changed`, `user_message`). Same pipeline; include `previousPlan` in context. No "Would you like me to replan?" — UI shows updated plan with a "What changed" banner.

### 2. Autonomy levels (implementation mapping)

| Level | Behavior | 48h implementation |
|-------|----------|-------------------|
| Observe | Read calendar, tasks, chat | Automatic on login + before each plan |
| Analyze | MindState + Decision plan | Gemini structured output |
| Prepare | Outlines, checklists, drafts | Render in **Prepared Actions** panel; store in Firestore |
| External | Calendar blocks, Tasks create | **Confirmation modal** → `/api/workspace/execute` |

Never auto-write to Google APIs.

### 3. Google Workspace integration (minimal viable)

**OAuth scopes (request incrementally):**
- `openid email profile`
- `https://www.googleapis.com/auth/calendar.readonly` (M3)
- `https://www.googleapis.com/auth/tasks` (M3)
- Defer: `calendar.events`, `gmail.compose`, `documents` until post-hackathon

**Calendar service** ([`lib/google/calendar.ts`](lib/google/calendar.ts)):
- Fetch events for planning window
- Detect free blocks, meeting density, conflicts
- Propose focus blocks as `preparedActions` with diff preview (current vs suggested)

**Tasks service** ([`lib/google/tasks.ts`](lib/google/tasks.ts)):
- Read existing tasks (dedupe on sync)
- On user confirm: create/update/complete tasks from `extractedTasks`

### 4. Data model (Firestore)

```
users/{uid}
  profile: { email, name, timezone, createdAt }
  preferences: { productiveHours?, workStyle? }   // light memory for 48h

users/{uid}/plans/{planId}
  createdAt, mode, mindState, riskDashboard, todaysPlan,
  preparedActions, decisions, nextRecommendation, rawUserMessage

users/{uid}/tasks/{taskId}                          // local mirror + Google taskId
  title, dueDate, status, effortMinutes, risk, googleTaskId?

users/{uid}/sessions/{sessionId}                    // chat history
  messages: [{ role, content, timestamp }]

users/{uid}/pendingActions/{actionId}             // awaiting confirmation
  type, payload, status: pending|approved|rejected
```

### 5. Dashboard UX (SaaS layout)

Primary layout inspired by modern productivity SaaS (Linear / Notion AI / Sunsama):

```
┌─────────────────────────────────────────────────────────────┐
│  Finisieve logo    Today · Mar 28    [Google avatar] Sign out│
├──────────────┬──────────────────────────────────────────────┤
│  Sidebar     │  Main column                                  │
│  · Today     │  ┌ MindState Card ─────────────────────────┐ │
│  · Plan      │  │ Temperature badge · capacity bar · reason│ │
│  · Risks     │  └──────────────────────────────────────────┘ │
│  · Actions   │  ┌ Risk Dashboard (compact table) ──────────┐ │
│              │  └──────────────────────────────────────────┘ │
│              │  ┌ Today's Plan (timeline) ─────────────────┐ │
│              │  └──────────────────────────────────────────┘ │
├──────────────┤  ┌ Brain Dump Chat (sticky bottom or right) ┐ │
│              │  │ Input: "Tell me everything on your plate" │ │
│              │  └──────────────────────────────────────────┘ │
└──────────────┴──────────────────────────────────────────────┘
     Right drawer: Prepared Actions (expandable outline/draft)
```

**Design tokens:** neutral slate/zinc base, single accent (teal or indigo), temperature colors (green/blue/amber/red), generous whitespace, subtle borders, Inter or Geist font.

**Key components to build:**
- `MindStateCard` — temperature + readiness meters
- `RiskTable` — max 5–7 high-value tasks
- `PlanTimeline` — time blocks with rationale tooltips
- `PreparedActionsPanel` — markdown preview + Approve/Reject for external actions
- `BrainDumpChat` — streaming optional; structured plan appears above on completion
- `TriageBanner` — when `mode === "triage"`, show Must/Cancel/Defer columns
- `EmptyState` — first-run prompts brain dump (matches doc's first interaction policy)

### 6. System prompt strategy

Store in [`lib/agent/system-prompt.ts`](lib/agent/system-prompt.ts) — ** distill** FlowPilot rules, do not paste the 3500-line doc:

- Completion over busyness
- Reality over optimism (impossible workload → triage)
- Reduce activation energy (always include first action)
- One clarifying question max when confidence low
- Explain trade-offs in plain language
- Output must match JSON schema exactly

Version the prompt in code; tune after first integration tests.

### 7. GCP deployment

**Dockerfile** (multi-stage Next.js standalone output):

```dockerfile
# Build → node:20-alpine runner, PORT=8080
```

**Cloud Run config:**
- Service: `finisieve-web`
- Min instances: 0 (demo) or 1 (live demo stability)
- Env: `GEMINI_API_KEY`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FIREBASE_PROJECT_ID`
- Map custom domain optional

**Local dev:** `.env.local` with Google Cloud Console OAuth credentials (Web application type, redirect `http://localhost:3000/api/auth/callback/google`).

---

## 48-hour milestone plan

### Milestone 1 — Foundation & design system (~8h)

**Goal:** Sign in with Google, land on a beautiful empty dashboard.

- Initialize Next.js 15 + Tailwind + shadcn/ui in [`c:\Users\harsh\Desktop\Finisieve`](c:\Users\harsh\Desktop\Finisieve)
- Marketing landing page: hero, value props (finish work / reduce overload / honest planning), CTA
- NextAuth Google provider + protected `/dashboard` route
- App shell: sidebar, header, responsive layout
- Firestore setup + user document on first login
- Placeholder dashboard cards (static mock data for design review)

**Demo checkpoint:** User signs in, sees polished dashboard skeleton.

---

### Milestone 2 — Gemini agent + brain dump chat (~10h)

**Goal:** User dumps workload in chat; AI returns structured plan rendered on dashboard.

- `AgentOrchestrator` + Gemini client with JSON schema
- System prompt (distilled FlowPilot behavior)
- `POST /api/agent/plan` — accepts user message, returns `AgentPlanResponse`
- Persist plan to Firestore; load latest on dashboard mount
- `BrainDumpChat` component wired to API
- Render MindState, Risk, Today's Plan, Prepared Actions, Next Recommendation from live data
- Triage mode UI when overloaded

**Demo checkpoint:** End-to-end brain dump → structured plan without Google data.

---

### Milestone 3 — Google Calendar + Tasks read (~8h)

**Goal:** Plans use real schedule and existing tasks.

- Extend OAuth scopes; token refresh via NextAuth session
- Calendar fetch (7-day window); pass events into agent context
- Tasks fetch; dedupe logic; show synced tasks in sidebar
- Agent prompt updated to reference calendar density, free blocks, conflicts
- Conflict detection surfaced in UI (banner when overlaps detected)

**Demo checkpoint:** Plan reflects user's actual calendar and tasks.

---

### Milestone 4 — Prepared actions + confirmed writes (~8h)

**Goal:** Finisieve prepares work and executes on approval.

- In-app markdown viewer for outlines/checklists/email drafts
- Confirmation flow for `task_proposal` and `calendar_proposal` (calendar write scope added here if time permits; otherwise show copy-paste instructions as fallback)
- `POST /api/workspace/execute` — approved actions only
- Google Tasks create/update on confirm
- Quick check-in buttons: energy (High/Medium/Low), task progress (Yes/Partial/No) → triggers lightweight replan

**Demo checkpoint:** User approves creating a Google Task from a prepared action.

---

### Milestone 5 — Replanning, polish, deploy (~14h)

**Goal:** Production-ready demo on Cloud Run.

- Replan on: chat message, task completion, check-in response
- "What changed" diff banner on replan
- Loading skeletons, error states, tool-failure graceful degradation ("Couldn't reach Calendar — plan uses your message only")
- Onboarding empty state + sample prompt chips
- Dockerfile + Cloud Run deploy + Secret Manager wiring
- Smoke test: sign in → brain dump → see plan → confirm task → replan

**Demo checkpoint:** Public URL, stable 5-minute demo script.

---

## File structure (target)

```
Finisieve/
├── app/
│   ├── (marketing)/page.tsx
│   ├── (app)/dashboard/page.tsx
│   ├── api/auth/[...nextauth]/route.ts
│   ├── api/agent/plan/route.ts
│   ├── api/agent/replan/route.ts
│   └── api/workspace/execute/route.ts
├── components/
│   ├── dashboard/          # MindStateCard, RiskTable, PlanTimeline, ...
│   ├── chat/BrainDumpChat.tsx
│   └── ui/                 # shadcn
├── lib/
│   ├── agent/              # orchestrator, system-prompt, schema
│   ├── google/             # calendar, tasks, auth helpers
│   └── db/                 # firestore client
├── types/agent.ts
├── Dockerfile
└── .env.example
```

---

## Demo script (5 minutes)

1. Land on marketing page → "Get started" → Google sign-in
2. Empty dashboard prompts: *"Tell me everything on your plate…"*
3. Paste realistic student/professional brain dump with deadlines
4. Dashboard populates: MindState (Scattered), risk table, today's timeline
5. Open prepared outline in drawer
6. Approve Google Task creation
7. Click "Finished outline" check-in → watch plan replan with change explanation

---

## Post-hackathon extensions (ordered)

1. Calendar write (focus blocks) with confirmation preview
2. Gmail draft + Google Docs creation
3. Memory engine (duration learning, productive hours)
4. Future risk forecast panel (7-day horizon)
5. Gemini Live voice brain dump
6. Vertex AI migration if enterprise GCP billing required

---

## Risks and mitigations

| Risk | Mitigation |
|------|------------|
| OAuth scope approval delays | Start with readonly calendar; add write scopes in M4 only |
| Gemini JSON parse failures | Strict schema + retry with repair prompt; Zod validation |
| 48h time overrun | Cut calendar *write*; keep task create + in-app drafts |
| Firestore cold start | Acceptable for demo; min-instances=1 if needed |
| Over-engineering engines | One orchestrator + schema; no separate microservices |

---

## What we explicitly will NOT build

- Section-by-section port of the 3500-line FlowPilot markdown
- Separate deployable "MindState Engine" / "Decision Engine" services
- Automatic Gmail send or silent calendar modifications
- Voice input in the first 48h pass
