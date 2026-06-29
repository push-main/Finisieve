import { FieldValue, type Timestamp } from "firebase-admin/firestore";
import { getDb } from "@/lib/db/firestore";
import type { ChatMessage } from "@/types/plan";

interface DBMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  planSnapshot?: object;
  createdAt: Timestamp;
}

export async function saveMessage(
  uid: string,
  message: Omit<ChatMessage, "id">
): Promise<string> {
  const db = getDb();
  if (!db) {
    console.warn("[Finisieve] Firestore not configured — message not saved.");
    return "local-only";
  }

  const ref = db.collection("users").doc(uid).collection("messages").doc();
  const payload: Partial<DBMessage> = {
    role: message.role,
    content: message.content,
    timestamp: message.timestamp,
    createdAt: FieldValue.serverTimestamp() as unknown as Timestamp,
  };
  if (message.planSnapshot) {
    payload.planSnapshot = message.planSnapshot as object;
  }

  await ref.set(payload);
  return ref.id;
}

export async function getMessages(
  uid: string,
  limit = 50
): Promise<ChatMessage[]> {
  const db = getDb();
  if (!db) return [];

  const snap = await db
    .collection("users")
    .doc(uid)
    .collection("messages")
    .orderBy("timestamp", "asc")
    .limitToLast(limit)
    .get();

  return snap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      role: data.role as "user" | "assistant",
      content: data.content as string,
      timestamp: data.timestamp as string,
      ...(data.planSnapshot ? { planSnapshot: data.planSnapshot } : {}),
    } as ChatMessage;
  });
}
