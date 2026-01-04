// src/lib/userProfile.ts
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User } from "firebase/auth";

export async function createUserProfile(user: User) {
  const ref = doc(db, "users", user.uid);

  await setDoc(
    ref,
    {
      id: user.uid,
      email: user.email,
      name: user.displayName ?? "",
      roles: ["student"], // default role
      staff_role: null,
      created_at: new Date().toISOString(),
    },
    { merge: true }
  );
}
