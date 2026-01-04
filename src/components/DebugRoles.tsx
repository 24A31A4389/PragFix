import { useAuth } from "@/contexts/AuthContext";

export function DebugRoles() {
  const { user, roles } = useAuth();
  console.log("AUTH DEBUG", { uid: user?.uid, roles });
  return null;
}
