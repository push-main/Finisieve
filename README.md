# Finisieve

**Finish meaningful work before deadlines slip.**

Finisieve is an AI-first productivity copilot that converts unstructured brain dumps into clear, realistic execution plans. Powered by Google Gemini and a research-backed **Cognitive Temperature model**, it reads your mental state, adapts its planning strategy, and integrates with your Google Workspace to build a day plan you can actually follow.

> _"Dump your tasks, meetings, and stressors. Finisieve analyzes your cognitive capacity and builds an actionable plan."_

## How It Works

1. **Brain Dump** — Tell Finisieve everything on your plate: tasks, deadlines, energy levels, stressors.
2. **Cognitive Temperature** — The AI infers your mental state (🟢 Calm → 🔵 Focused → 🟡 Scattered → 🔴 Overloaded) and adapts how many tasks it assigns and its response tone.
3. **Execution Plan** — Receive a structured, time-blocked day plan with risk assessments, scheduling decisions, and prepared actions (outlines, checklists, draft emails).
4. **Conflict Detection** — Google Calendar events are cross-checked against your plan to surface overlaps in real time.
5. **Mid-Day Replan** — Come back when things change. Finisieve adjusts without re-asking what happened.

## Features

- **MindState Dashboard** — Real-time cognitive metrics: capacity, stress, deadline pressure, momentum, and confidence displayed as visual gauges.
- **Risk Table** — Every task is assessed for completion probability and risk level (low / moderate / high / critical).
- **Plan Timeline** — Time-blocked schedule categorised as deep work, shallow work, meetings, or recovery.
- **Prepared Actions** — AI-generated outlines, checklists, email drafts, and calendar/task proposals ready to use.
- **Scheduling Conflict Alerts** — Automatic detection of overlaps between your plan blocks and Google Calendar events.
- **Triage Mode** — When you're overloaded, Finisieve switches to triage: one non-negotiable task, what to drop, and draft messages for deadline extensions.
- **Conversational Replanning** — Multi-turn chat with full conversation history. Update your plan by telling the AI what changed.
- **Google Workspace Integration** — Pulls upcoming events from Google Calendar and active tasks from Google Tasks to make plans realistic.
- **Firestore Persistence** — Plans, tasks, and chat messages are stored in Firebase Firestore per user.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router, React 19) |
| AI | [Google Gemini 2.5 Flash](https://ai.google.dev/) via `@google/generative-ai` |
| Auth | [NextAuth.js v5](https://authjs.dev/) (Google OAuth with offline token refresh) |
| Database | [Firebase Admin / Firestore](https://firebase.google.com/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) |
| Validation | [Zod v4](https://zod.dev/) (structured JSON schema for Gemini responses) |
| Icons | [Lucide React](https://lucide.dev/) |
| Fonts | Geist Sans & Geist Mono (Google Fonts) |

## Getting Started

### Prerequisites

- **Node.js** v18 or later
- **npm** (or yarn / pnpm)
- A **Google Cloud** project with OAuth 2.0 credentials and the Calendar & Tasks APIs enabled
- _(Optional)_ A **Firebase** project with Firestore enabled
- _(Optional)_ A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/push-main/Finisieve.git
cd Finisieve

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
```

### Environment Variables

Edit `.env.local` with your credentials:

```env
# NextAuth (required)
AUTH_SECRET=<generate with `npx auth secret`>

# Google OAuth (required) — https://console.cloud.google.com/apis/credentials
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# App URL (required in production)
AUTH_URL=http://localhost:3000

# Firebase / Firestore (optional — UI works without it, but plans won't persist)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Gemini API Key (required for AI planning)
GEMINI_API_KEY=your-gemini-api-key
```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — sign in with Google and start dumping your brain.

## Project Structure

```
Finisieve/
├── app/
│   ├── (marketing)/        # Landing page
│   ├── actions/             # Server actions (auth)
│   ├── api/
│   │   ├── agent/
│   │   │   ├── chat/        # POST — send brain dump, receive plan
│   │   │   └── plan/        # GET/POST — persist & retrieve plans
│   │   ├── auth/            # NextAuth route handlers
│   │   └── workspace/
│   │       ├── calendar/    # GET — proxy to Google Calendar API
│   │       └── tasks/       # GET — proxy to Google Tasks API
│   ├── dashboard/           # Protected dashboard page + layout
│   ├── globals.css          # Tailwind base styles & design tokens
│   └── layout.tsx           # Root layout (dark mode, fonts, metadata)
│
├── components/
│   ├── auth/                # GoogleSignInButton
│   ├── brand/               # Logo
│   ├── chat/                # BrainDumpChat (multi-turn conversation panel)
│   ├── dashboard/           # Dashboard widgets
│   │   ├── dashboard-layout.tsx      # Main grid layout & state orchestration
│   │   ├── execution-summary.tsx     # Today's objective, readiness, top risk
│   │   ├── mind-state-card.tsx       # Cognitive temperature gauges
│   │   ├── risk-table.tsx            # Task risk assessment table
│   │   ├── plan-timeline.tsx         # Time-blocked schedule
│   │   ├── decisions-card.tsx        # AI scheduling decisions
│   │   ├── next-recommendation.tsx   # Immediate next action
│   │   └── prepared-actions-panel.tsx # Outlines, checklists, drafts
│   ├── layout/              # Shared layout components
│   └── ui/                  # shadcn/ui primitives (Button, Card, Badge, etc.)
│
├── lib/
│   ├── agent/
│   │   ├── orchestrator.ts  # Gemini API call, prompt assembly, response validation
│   │   ├── schema.ts        # Zod schemas + JSON schema for structured output
│   │   └── system-prompt.ts # FlowPilot system prompt (cognitive temperature model)
│   ├── db/
│   │   ├── firestore.ts     # Firebase Admin initialisation
│   │   ├── messages.ts      # Chat message persistence
│   │   ├── plans.ts         # Plan snapshot persistence
│   │   ├── tasks.ts         # Task CRUD (local + Google Tasks sync)
│   │   └── users.ts         # User profile management
│   ├── google/
│   │   ├── calendar.ts      # Google Calendar API client
│   │   └── tasks.ts         # Google Tasks API client
│   ├── conflict-detector.ts # Plan ↔ Calendar overlap detection
│   ├── dashboard-utils.ts   # Temperature & risk display config
│   ├── mock-plan.ts         # Sample plan data for development
│   └── utils.ts             # General utilities (cn, etc.)
│
├── types/
│   ├── plan.ts              # PlanSnapshot, MindState, ChatMessage types
│   └── next-auth.d.ts       # NextAuth session type augmentation
│
├── auth.ts                  # NextAuth config (Google provider, token refresh)
├── proxy.ts                 # Dev proxy helper
├── next.config.ts           # Next.js configuration
├── package.json
└── tsconfig.json
```

## Architecture Overview

```
User Brain Dump
      │
      ▼
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  BrainDump  │────▶│  /api/agent/chat  │────▶│  Gemini 2.5     │
│  Chat UI    │     │  (orchestrator)   │     │  Flash API      │
└─────────────┘     └──────────────────┘     └─────────────────┘
                           │                         │
                    ┌──────┴──────┐            Structured JSON
                    │  Context    │            (PlanSnapshot)
                    │  Assembly   │                  │
                    ├─────────────┤                  ▼
                    │ • Calendar  │         ┌─────────────────┐
                    │ • Tasks     │         │  Zod Validation │
                    │ • History   │         └────────┬────────┘
                    │ • Timezone  │                  │
                    └─────────────┘                  ▼
                                            ┌─────────────────┐
                                            │   Dashboard UI  │
                                            │  (React Client) │
                                            └─────────────────┘
```

## License

This project is private. All rights reserved.
