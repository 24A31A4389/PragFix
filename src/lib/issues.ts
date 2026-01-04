// src/lib/issues.ts
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  orderBy,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const issuesRef = collection(db, "issues");

export type Issue = {
  id?: string;
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved";
  category?: string;
  createdByUid: string;
  createdAt?: any;
};

export async function createIssue(data: {
  title: string;
  description: string;
  createdByUid: string;
  category?: string;
}) {
  return addDoc(issuesRef, {
    ...data,
    status: "open",
    createdAt: serverTimestamp(),
  });
}

export async function listIssuesForUser(uid: string): Promise<Issue[]> {
  const q = query(
    issuesRef,
    where("createdByUid", "==", uid),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Issue) }));
}

export async function getIssue(id: string): Promise<Issue | null> {
  const ref = doc(issuesRef, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Issue) };
}

export async function updateIssueStatus(id: string, status: Issue["status"]) {
  const ref = doc(issuesRef, id);
  await updateDoc(ref, { status });
}
