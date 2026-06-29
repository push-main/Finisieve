import { auth } from "@/auth";
import { getLatestPlan } from "@/lib/db/plans";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();
  if (!session || !session.user?.id) {
    redirect("/");
  }

  const initialPlan = await getLatestPlan(session.user.id);

  return <DashboardLayout initialPlan={initialPlan} />;
}

