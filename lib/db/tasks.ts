import { getDb } from "@/lib/db/firestore";
import { FieldValue, type Timestamp } from "firebase-admin/firestore";
import type { GoogleTaskItem } from "@/lib/google/tasks";

export interface DBTask {
  id?: string;
  title: string;
  dueDate: string | null;
  status: "active" | "completed";
  effortMinutes?: number;
  risk?: "low" | "moderate" | "high" | "critical";
  googleTaskId?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export async function getTasks(uid: string): Promise<DBTask[]> {
  const db = getDb();
  if (!db) {
    console.warn("[Finisieve] Firestore not configured — returning empty tasks.");
    return [];
  }

  const snap = await db
    .collection("users")
    .doc(uid)
    .collection("tasks")
    .orderBy("createdAt", "desc")
    .get();

  return snap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      title: data.title,
      dueDate: data.dueDate || null,
      status: data.status || "active",
      effortMinutes: data.effortMinutes,
      risk: data.risk,
      googleTaskId: data.googleTaskId,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  });
}

export async function syncGoogleTask(uid: string, googleTask: GoogleTaskItem): Promise<void> {
  const db = getDb();
  if (!db) return;

  const tasksRef = db.collection("users").doc(uid).collection("tasks");

  // Query for an existing task with this googleTaskId
  const existingQuery = await tasksRef
    .where("googleTaskId", "==", googleTask.id)
    .limit(1)
    .get();

  const mappedStatus = googleTask.status === "completed" ? "completed" : "active";

  if (!existingQuery.empty) {
    // Update existing task if title or dueDate or status changed
    const doc = existingQuery.docs[0]!;
    await doc.ref.update({
      title: googleTask.title,
      dueDate: googleTask.due || null,
      status: mappedStatus,
      updatedAt: FieldValue.serverTimestamp(),
    });
  } else {
    // Create a new local task mirrored from Google Tasks
    await tasksRef.add({
      title: googleTask.title,
      dueDate: googleTask.due || null,
      status: mappedStatus,
      googleTaskId: googleTask.id,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
}

export async function createTask(
  uid: string,
  task: Pick<DBTask, "title" | "dueDate">
): Promise<string> {
  const db = getDb();
  if (!db) throw new Error("Firestore not configured.");

  const ref = await db
    .collection("users")
    .doc(uid)
    .collection("tasks")
    .add({
      title: task.title,
      dueDate: task.dueDate || null,
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

  return ref.id;
}

export async function updateTaskStatus(
  uid: string,
  taskId: string,
  status: "active" | "completed"
): Promise<void> {
  const db = getDb();
  if (!db) throw new Error("Firestore not configured.");

  await db
    .collection("users")
    .doc(uid)
    .collection("tasks")
    .doc(taskId)
    .update({ status, updatedAt: FieldValue.serverTimestamp() });
}

export async function deleteTask(uid: string, taskId: string): Promise<void> {
  const db = getDb();
  if (!db) throw new Error("Firestore not configured.");

  await db
    .collection("users")
    .doc(uid)
    .collection("tasks")
    .doc(taskId)
    .delete();
}
