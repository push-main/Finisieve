import { auth } from "@/auth";
import { generatePlanFromMessage } from "@/lib/agent/orchestrator";
import { savePlan } from "@/lib/db/plans";
import { getUserProfile } from "@/lib/db/users";
import { fetchCalendarEvents, type CalendarEvent } from "@/lib/google/calendar";
import { fetchGoogleTasks } from "@/lib/google/tasks";
import { getTasks, syncGoogleTask, type DBTask } from "@/lib/db/tasks";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { message } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required and must be a string." },
        { status: 400 }
      );
    }

    const uid = session.user.id;
    const accessToken = session.accessToken;

    let timezone = "UTC";
    try {
      const profile = await getUserProfile(uid);
      if (profile?.timezone) {
        timezone = profile.timezone;
      }
    } catch (profileError) {
      console.error("[Finisieve] Failed to fetch user profile/timezone:", profileError);
    }

    let calendarEvents: CalendarEvent[] = [];
    let tasks: DBTask[] = [];

    if (accessToken) {
      // Fetch calendar events
      try {
        calendarEvents = await fetchCalendarEvents(accessToken, timezone);
      } catch (calError) {
        console.error("[Finisieve] Failed to fetch Google Calendar events:", calError);
      }

      // Fetch and sync Google Tasks
      try {
        const googleTasks = await fetchGoogleTasks(accessToken);
        await Promise.all(
          googleTasks.map((gTask) => syncGoogleTask(uid, gTask).catch((err) => {
            console.error(`[Finisieve] Failed to sync task ${gTask.id}:`, err);
          }))
        );
      } catch (tasksError) {
        console.error("[Finisieve] Failed to fetch Google Tasks:", tasksError);
      }
    }

    // Load consolidated tasks from Firestore (local + synced)
    try {
      tasks = await getTasks(uid);
    } catch (dbTasksError) {
      console.error("[Finisieve] Failed to load consolidated tasks from DB:", dbTasksError);
    }

    const plan = await generatePlanFromMessage(message, calendarEvents, tasks, timezone);

    try {
      await savePlan(uid, plan);
    } catch (dbError) {
      console.error("[Finisieve] Failed to save plan in database:", dbError);
      // Proceed returning the plan anyway so the user doesn't lose it
    }

    return NextResponse.json({ success: true, plan });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Plan generation API route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate plan." },
      { status: 500 }
    );
  }
}

