import { auth } from "@/auth";
import { fetchCalendarEvents } from "@/lib/google/calendar";
import { getUserProfile } from "@/lib/db/users";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uid = session.user.id;
    const accessToken = session.accessToken;

    if (!accessToken) {
      return NextResponse.json({ success: true, events: [] });
    }

    let timezone = "UTC";
    try {
      const profile = await getUserProfile(uid);
      if (profile?.timezone) {
        timezone = profile.timezone;
      }
    } catch (profileError) {
      console.error("[Finisieve] Failed to fetch timezone for calendar API:", profileError);
    }

    const events = await fetchCalendarEvents(accessToken, timezone);
    return NextResponse.json({ success: true, events });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Calendar events API route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to load calendar events." },
      { status: 500 }
    );
  }
}

