import {
  FieldValue,
  type Timestamp,
} from "firebase-admin/firestore";

import { getDb } from "@/lib/db/firestore";

export interface UserProfile {
  uid: string;
  email: string;
  name: string | null;
  image: string | null;
  timezone?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export async function upsertUserProfile(profile: UserProfile): Promise<void> {
  const db = getDb();
  if (!db) {
    console.warn(
      "[Finisieve] Firestore not configured — skipping user profile sync.",
    );
    return;
  }

  const ref = db.collection("users").doc(profile.uid);
  const existing = await ref.get();

  await ref.set(
    {
      email: profile.email,
      name: profile.name,
      image: profile.image,
      timezone:
        profile.timezone ??
        Intl.DateTimeFormat().resolvedOptions().timeZone,
      updatedAt: FieldValue.serverTimestamp(),
      ...(existing.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true },
  );
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const db = getDb();
  if (!db) return null;

  const snap = await db.collection("users").doc(uid).get();
  if (!snap.exists) return null;

  const data = snap.data();
  return {
    uid,
    email: data?.email ?? "",
    name: data?.name ?? null,
    image: data?.image ?? null,
    timezone: data?.timezone,
    createdAt: data?.createdAt,
    updatedAt: data?.updatedAt,
  };
}
