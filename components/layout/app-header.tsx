import { UserNav } from "@/components/auth/user-nav";
import { Logo } from "@/components/brand/logo";

interface AppHeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

function formatToday() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(new Date());
}

export function AppHeader({ user }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/60 bg-background/80 px-4 backdrop-blur-md md:px-6">
      <div className="flex items-center gap-3 md:hidden">
        <Logo showWordmark={false} />
        <span className="text-sm font-medium text-muted-foreground">
          {formatToday()}
        </span>
      </div>
      <div className="hidden md:block">
        <p className="text-sm font-medium">{formatToday()}</p>
        <p className="text-xs text-muted-foreground">Your execution dashboard</p>
      </div>
      <UserNav name={user.name} email={user.email} image={user.image} />
    </header>
  );
}
