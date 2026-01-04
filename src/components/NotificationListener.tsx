// src/components/NotificationListener.tsx
import { useToast } from "@/hooks/use-toast";
import { useFcmSetup } from "@/hooks/useFcmSetup";

export function NotificationListener() {
  const { toast } = useToast();

  useFcmSetup(true, (payload) => {
    toast({
      title: payload.notification?.title ?? "New notification",
      description: payload.notification?.body ?? "",
    });
  });

  return null;
}
