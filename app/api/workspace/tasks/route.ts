import { auth } from "@/auth";
import { fetchGoogleTasks } from "@/lib/google/tasks";
import { getTasks, syncGoogleTask, createTask, updateTaskStatus, deleteTask } from "@/lib/db/tasks";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uid = session.user.id;
    const accessToken = session.accessToken;

    if (accessToken) {
      try {
        const googleTasks = await fetchGoogleTasks(accessToken);
        await Promise.all(googleTasks.map((task) => syncGoogleTask(uid, task)));
      } catch (err) {
        console.error("[Finisieve] Failed to sync Google Tasks in API route:", err);
      }
    }

    const tasks = await getTasks(uid);
    return NextResponse.json({ success: true, tasks });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Tasks GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to load tasks." },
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
    const { title, dueDate } = body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }

    const id = await createTask(session.user.id, {
      title: title.trim(),
      dueDate: dueDate || null,
    });

    return NextResponse.json({ success: true, id });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Tasks POST error:", err);
    return NextResponse.json({ error: err.message || "Failed to create task." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, status } = body;

    if (!id || !status || !["active", "completed"].includes(status)) {
      return NextResponse.json({ error: "id and status ('active'|'completed') are required." }, { status: 400 });
    }

    await updateTaskStatus(session.user.id, id, status);
    return NextResponse.json({ success: true });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Tasks PATCH error:", err);
    return NextResponse.json({ error: err.message || "Failed to update task." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: "id is required." }, { status: 400 });
    }

    await deleteTask(session.user.id, id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const err = error as Error;
    console.error("[Finisieve] Tasks DELETE error:", err);
    return NextResponse.json({ error: err.message || "Failed to delete task." }, { status: 500 });
  }
}
