// src/lib/fcm.ts
import { messagingPromise, FCM_VAPID_KEY } from "@/lib/firebase";
import { getToken, onMessage, Messaging } from "firebase/messaging";

export async function getFcmToken(): Promise<string | null> {
  const messaging = await messagingPromise;
  if (!messaging) {
    console.warn("FCM is not supported in this browser");
    return null;
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    console.warn("Notification permission not granted");
    return null;
  }

  try {
    const token = await getToken(messaging as Messaging, {
      vapidKey: FCM_VAPID_KEY,
    });
    if (!token) {
      console.warn("No FCM token returned");
      return null;
    }
    // TODO: send this token to your backend / Firestore
    console.log("FCM token:", token);
    return token;
  } catch (err) {
    console.error("Error getting FCM token", err);
    return null;
  }
}

export function listenForegroundMessages(
  handler: (payload: any) => void
): void {
  messagingPromise.then((messaging) => {
    if (!messaging) return;
    onMessage(messaging as Messaging, (payload) => {
      console.log("Foreground message:", payload);
      handler(payload);
    });
  });
}
