import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

import { auth, db } from "@/lib/firebase";
import type { Department } from "@/types";

type AppRole = "student" | "admin" | "staff";
type StaffRole =
  | "electrician"
  | "plumber"
  | "housekeeping"
  | "carpenter"
  | "security";

interface Profile {
  id: string;
  name: string;
  email: string;
  staff_role?: StaffRole | null;
  department?: Department | null;
}

interface AuthContextType {
  user: FirebaseUser | null;
  session: null;
  profile: Profile | null;
  roles: AppRole[];
  isLoading: boolean;
  isRolesLoading: boolean;
  isSuperAdmin: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error: Error | null }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Profile helper
async function fetchProfile(userId: string): Promise<Profile | null> {
  const ref = doc(db, "profiles", userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as any;
  return {
    id: userId,
    name: data.name,
    email: data.email,
    staff_role: data.staff_role as StaffRole | null,
    department: data.department as Department | null,
  };
}

// Roles helper: single doc id = uid, field `role`
async function fetchRoles(userId: string): Promise<AppRole[]> {
  const roleDoc = await getDoc(doc(db, "user_roles", userId));
  if (!roleDoc.exists()) {
    return ["student"];
  }
  const data = roleDoc.data() as any;
  const role = (data.role as AppRole) ?? "student";
  return [role];
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRolesLoading, setIsRolesLoading] = useState(false);

  const isSuperAdmin = roles.includes("admin") && !profile?.department;

  const loadUserData = async (userId: string, email: string | null) => {
    setIsRolesLoading(true);
    try {
      // Profile
      let p = await fetchProfile(userId);
      if (!p && email) {
        const ref = doc(db, "profiles", userId);
        await setDoc(ref, {
          name: email.split("@")[0],
          email,
          createdAt: serverTimestamp(),
        });
        p = await fetchProfile(userId);
      }
      setProfile(p);

      // Roles
      const r = await fetchRoles(userId);
      setRoles(r.length ? r : ["student"]);
    } finally {
      setIsRolesLoading(false);
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        loadUserData(firebaseUser.uid, firebaseUser.email ?? null);
      } else {
        setProfile(null);
        setRoles([]);
      }
      setIsLoading(false);
    });

    return () => unsub();
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<{ error: Error | null }> => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ error: Error | null }> => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const user = cred.user;

      // Initial profile
      const ref = doc(db, "profiles", user.uid);
      await setDoc(ref, {
        name,
        email,
        createdAt: serverTimestamp(),
      });

      // Initial role (auto create user_roles/{uid})
      const roleRef = doc(db, "user_roles", user.uid);
      await setDoc(roleRef, {
        role: "student",
        createdAt: serverTimestamp(),
      });

      // Send verification email with redirect back to /login
      const actionCodeSettings = {
        url: window.location.origin + "/login",
        handleCodeInApp: false,
      };
      await sendEmailVerification(user, actionCodeSettings);

      return { error: null };
    } catch (err: any) {
      console.error("Register error", err);
      return { error: err };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setRoles([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session: null,
        profile,
        roles,
        isLoading,
        isRolesLoading,
        isSuperAdmin,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
