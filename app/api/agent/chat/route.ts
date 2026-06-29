import { auth } from "@/auth";
import { generatePlanFromMessage } from "@/lib/agent/orchestrator";
import { savePlan } from "@/lib/db/plans";
import { saveMessage, getMessages } from "@/lib/db/messages";
import { getUserProfile } from "@/lib/db/users";
import { fetchCalendarEvents, type CalendarEvent } from "@/lib/google/calendar";
import { fetchGoogleTasks } from "@/lib/google/tasks";
import { getTasks, syncGoogleTask, type DBTask } from "@/lib/db/tasks";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const messages = await getMessages(session.user.id);
    return NextResponse.json({ success: true, messages });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Chat history GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to load chat history." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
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
      if (profile?.timezone) timezone = profile.timezone;
    } catch (err) {
      console.error("[Finisieve] Failed to fetch timezone:", err);
    }

    // Load history for context
    const history = await getMessages(uid, 20);

    let calendarEvents: CalendarEvent[] = [];
    let tasks: DBTask[] = [];

    if (accessToken) {
      try {
        calendarEvents = await fetchCalendarEvents(accessToken, timezone);
      } catch (err) {
        console.error("[Finisieve] Calendar fetch error:", err);
      }

      try {
        const googleTasks = await fetchGoogleTasks(accessToken);
        await Promise.all(
          googleTasks.map((t) =>
            syncGoogleTask(uid, t).catch((e) =>
              console.error(`[Finisieve] Task sync error ${t.id}:`, e)
            )
          )
        );
      } catch (err) {
        console.error("[Finisieve] Google Tasks fetch error:", err);
      }
    }

    try {
      tasks = await getTasks(uid);
    } catch (err) {
      console.error("[Finisieve] DB tasks fetch error:", err);
    }

    const plan = await generatePlanFromMessage(
      message,
      calendarEvents,
      tasks,
      timezone,
      history
    );

    const now = new Date().toISOString();

    // Persist user message
    const userMsg = { role: "user" as const, content: message, timestamp: now };
    const userMsgId = await saveMessage(uid, userMsg).catch(() => "local");

    // Build assistant message text summary from plan
    const temp = plan.mindState.temperature.charAt(0).toUpperCase() + plan.mindState.temperature.slice(1);
    const assistantContent = `🧠 **Cognitive Temperature: ${temp}**\n${plan.mindState.rationale}\n\n${plan.decisions.length > 0 ? plan.decisions.join("\n") : ""}\n\n💬 ${plan.nextRecommendation}`.trim();
    const assistantTimestamp = new Date(Date.now() + 1).toISOString();

    const assistantMsg = {
      role: "assistant" as const,
      content: assistantContent,
      timestamp: assistantTimestamp,
      planSnapshot: plan,
    };
    const assistantMsgId = await saveMessage(uid, assistantMsg).catch(() => "local");

    // Save plan to DB
    try {
      await savePlan(uid, plan);
    } catch (err) {
      console.error("[Finisieve] Plan save error:", err);
    }

    return NextResponse.json({
      success: true,
      plan,
      userMessage: { ...userMsg, id: userMsgId },
      assistantMessage: { ...assistantMsg, id: assistantMsgId },
    });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Chat POST error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate plan." },
      { status: 500 }
    );
  }
}
