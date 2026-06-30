import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function LandingPage() {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col bg-background relative overflow-hidden">
      {/* Sleek Dark Glow Effect */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,oklch(0.55_0.14_185_/_0.15),transparent_60%)]" />

      <header className="absolute top-0 w-full z-50">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Logo />
          {session?.user && (
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-muted-foreground hover:text-foreground")}
            >
              Dashboard
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-6">
        <div className="max-w-3xl text-center flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-1000">


          <h1 className="text-5xl font-semibold tracking-tight text-foreground md:text-7xl lg:text-[5rem] lg:leading-[1.1] mb-6">
            Plan your day. <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/50">Execute with clarity.</span>
          </h1>

          <p className="max-w-xl text-lg text-muted-foreground mb-10 leading-relaxed md:text-xl">
            Dump your tasks, meetings, and stressors. Finisieve analyzes your cognitive capacity and builds an actionable plan.
          </p>

          <div className="flex flex-col items-center w-full max-w-sm gap-4">
            {session?.user ? (
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ size: "lg", variant: "default" }), "w-full text-base h-12 shadow-lg shadow-primary/20")}
              >
                Continue to Dashboard
                <ArrowRight className="ml-2 size-4" />
              </Link>
            ) : (
              <GoogleSignInButton className="w-full h-12 text-base shadow-lg shadow-white/5" label="Continue with Google" />
            )}
            <p className="text-xs text-muted-foreground/60 mt-2">
              Secure login via Google Workspace
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
