import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function saveFcmToken(userId: string, token: string) {
  const ref = doc(db, "user_tokens", userId);

  await setDoc(
    ref,
    {
      fcm_token: token,
      updated_at: new Date().toISOString(),
    },
    { merge: true }
  );
}
