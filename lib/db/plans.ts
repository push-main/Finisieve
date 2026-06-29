import { FieldValue, type Timestamp } from "firebase-admin/firestore";
import { getDb } from "@/lib/db/firestore";
import type { PlanSnapshot } from "@/types/plan";

export interface DBPlan {
  id?: string;
  uid: string;
  plan: PlanSnapshot;
  createdAt: Timestamp;
}

export async function savePlan(uid: string, plan: PlanSnapshot): Promise<string> {
  const db = getDb();
  if (!db) {
    console.warn("[Finisieve] Firestore not configured — plan not saved to DB.");
    return "local-only-id";
  }

  const ref = db.collection("users").doc(uid).collection("plans").doc();
  await ref.set({
    plan,
    createdAt: FieldValue.serverTimestamp(),
  });

  return ref.id;
}

export async function getLatestPlan(uid: string): Promise<PlanSnapshot | null> {
  const db = getDb();
  if (!db) return null;

  const snap = await db
    .collection("users")
    .doc(uid)
    .collection("plans")
    .orderBy("createdAt", "desc")
    .limit(1)
    .get();

  if (snap.empty) return null;

  const doc = snap.docs[0];
  const data = doc?.data();
  return data?.plan as PlanSnapshot;
}
