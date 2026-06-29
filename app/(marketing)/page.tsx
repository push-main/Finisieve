import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { auth } from "@/auth";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Brain,
    title: "MindState-aware planning",
    description:
      "Estimates your cognitive capacity and builds realistic schedules — not impossible ones.",
  },
  {
    icon: CheckCircle2,
    title: "Completion over busyness",
    description:
      "Prioritizes work most likely to finish before deadlines, with honest risk assessment.",
  },
  {
    icon: Sparkles,
    title: "Prepared before you start",
    description:
      "Outlines, checklists, and drafts reduce activation energy before you touch the work.",
  },
  {
    icon: Calendar,
    title: "Google Workspace native",
    description:
      "Reads your calendar and tasks, proposes changes only with your confirmation.",
  },
];

export default async function LandingPage() {
  const session = await auth();

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <Logo />
          <div className="flex items-center gap-3">
            {session?.user ? (
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ variant: "default" }))}
              >
                Open dashboard
              </Link>
            ) : (
              <GoogleSignInButton
                className="hidden sm:inline-flex"
                label="Sign in"
              />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.14_185_/_0.12),transparent_55%)]" />
          <div className="relative mx-auto max-w-6xl px-4 py-20 md:px-6 md:py-28">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-4 text-sm font-medium tracking-wide text-primary uppercase">
                AI-first productivity
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.1]">
                Finish meaningful work before deadlines slip
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-muted-foreground text-pretty md:text-xl">
                Finisieve is an intelligent copilot that observes, plans, prepares,
                and helps you execute — reducing cognitive load while maximizing
                completion.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                {session?.user ? (
                  <Link
                    href="/dashboard"
                    className={cn(buttonVariants({ size: "lg" }), "gap-2")}
                  >
                    Go to dashboard
                    <ArrowRight className="size-4" />
                  </Link>
                ) : (
                  <GoogleSignInButton className="min-w-[220px]" />
                )}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Not a reminder app. Not a motivational chatbot. Built for
                completion.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 bg-muted/20 py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Planning that respects reality
              </h2>
              <p className="mt-3 text-muted-foreground">
                Every recommendation explains why — with risk levels, focus blocks,
                and prepared first steps.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-border/60 bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="font-medium">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
            <h2 className="text-2xl font-semibold tracking-tight">
              Dump everything. Get a plan.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Start with a brain dump — Finisieve structures tasks, estimates risk,
              and tells you what to do next.
            </p>
            {!session?.user && (
              <div className="mt-8 flex justify-center">
                <GoogleSignInButton />
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-muted-foreground md:flex-row md:px-6">
          <Logo />
          <p>Built for the hackathon. Powered by Gemini & Google Cloud.</p>
        </div>
      </footer>
    </div>
  );
}
