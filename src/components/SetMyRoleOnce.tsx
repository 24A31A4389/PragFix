import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { setUserRole } from "@/lib/adminRoles";

export function SetMyRoleOnce() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // CHANGE "admin" to "staff" or "student" as needed
    setUserRole(user.uid, "admin").then(() => {
      console.log("Role updated to admin for", user.uid);
    });
  }, [user]);

  return null;
}
