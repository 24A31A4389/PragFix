import { initializeApp, getApps } from "firebase/app";
import {
  getAnalytics,
  isSupported as analyticsSupported,
} from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import {
  getMessaging,
  isSupported as messagingSupported,
} from "firebase/messaging";
import { getStorage } from "firebase/storage";

// Firebase config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Single app instance
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// Export app so other modules (Storage, etc.) can use it
export { app };

// Core services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Helper to detect browser (avoids running analytics/messaging on server)
const isBrowser = typeof window !== "undefined";

// Optional: analytics (only in browser)
export const analyticsPromise = isBrowser
  ? analyticsSupported().then((ok) => (ok ? getAnalytics(app) : null))
  : Promise.resolve(null);

// FCM + VAPID (only in browser)
export const messagingPromise = isBrowser
  ? messagingSupported().then((ok) => (ok ? getMessaging(app) : null))
  : Promise.resolve(null);

export const FCM_VAPID_KEY = import.meta.env.VITE_FCM_VAPID_KEY;
