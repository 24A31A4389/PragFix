// src/lib/adminRoles.ts
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { AppRole } from "@/contexts/AuthContext";

export async function setUserRole(userId: string, role: AppRole) {
  const rolesRef = collection(db, "user_roles");

  // Remove existing roles for this user
  const q = query(rolesRef, where("user_id", "==", userId));
  const snap = await getDocs(q);
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));

  // Add the new role
  await setDoc(doc(rolesRef), {
    user_id: userId,
    role,
    createdAt: new Date().toISOString(),
  });
}
