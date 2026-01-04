// src/hooks/useFcmSetup.ts
import { useEffect } from "react";
import { getFcmToken, listenForegroundMessages } from "@/lib/fcm";
import { saveFcmToken } from "@/lib/userTokens";
import { useAuth } from "@/contexts/AuthContext";

export function useFcmSetup(
  enabled: boolean,
  onMessage?: (payload: any) => void
) {
  const { user } = useAuth();

  useEffect(() => {
    if (!enabled || !user) return;

    getFcmToken().then((token) => {
      if (!token) return;
      saveFcmToken(user.uid, token).catch(console.error);
    });

    if (onMessage) {
      listenForegroundMessages(onMessage);
    }
  }, [enabled, user, onMessage]);
}
