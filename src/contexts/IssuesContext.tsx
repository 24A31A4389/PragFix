import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  Issue,
  IssueType,
  IssueSeverity,
  IssueStatus,
  StaffRole,
  Department,
  LocationSource,
  getDepartmentFromLocation,
} from "@/types";
import { useAuth } from "./AuthContext";
import { getAssignedRoleForIssueType } from "@/utils/issueMapping";

import {
  collection,
  query,
  orderBy,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// Gemini helper
import { predictIssue } from "@/lib/predictIssue";

interface IssuesContextType {
  issues: Issue[];
  isLoading: boolean;
  addIssue: (
    issue: Omit<Issue, "id" | "createdAt" | "updatedAt" | "title" | "status">
  ) => Promise<void>;
  updateIssue: (id: string, updates: Partial<Issue>) => Promise<void>;
  getIssuesByReporter: (reporterId: string) => Issue[];
  getIssuesByStaff: (staffId: string, staffRole: StaffRole) => Issue[];
  getIssuesByDepartment: (department: Department) => Issue[];
  getAnalytics: (department?: Department) => IssueAnalytics;
  refetch: () => Promise<void>;
}

interface IssueAnalytics {
  totalOpen: number;
  byStatus: Record<IssueStatus, number>;
  bySeverity: Record<IssueSeverity, number>;
  byIssueType: Record<IssueType, number>;
  byLocation: { location: string; count: number }[];
  byDepartment: Record<Department, number>;
  estimatedTotalSavings: number;
  averageResolutionTime: number;
}

const IssuesContext = createContext<IssuesContextType | undefined>(undefined);

const issuesCollection = collection(db, "issues");

export function IssuesProvider({ children }: { children: ReactNode }) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const mapDocToIssue = (id: string, data: any): Issue => ({
    id,
    title: data.title,
    location: data.location,
    locationSource: (data.locationSource as LocationSource) ?? "manual",
    issueType: data.issueType as IssueType,
    severity: data.severity as IssueSeverity,
    description: data.description ?? "",
    photoUrl: data.photoUrl ?? undefined,
    status: data.status as IssueStatus,
    // reporterId may be null in Firestore; treat missing/null as undefined in the app
    reporterId: data.reporterId ?? undefined,
    isAnonymous: data.isAnonymous ?? false,
    assignedRole: data.assignedRole as StaffRole | undefined,
    assignedStaffId: data.assignedStaffId ?? undefined,
    estimatedPowerSaved: data.estimatedPowerSaved ?? undefined,
    estimatedMoneySaved: data.estimatedMoneySaved ?? undefined,
    department:
      (data.department as Department) ?? getDepartmentFromLocation(data.location),
    estimatedCompletionTime: data.estimatedCompletionTime
      ? new Date(data.estimatedCompletionTime)
      : undefined,
    createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
    updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),

    // AI fields mapped from Firestore (optional on Issue)
    aiSeverity: data.aiSeverity,
    aiCategory: data.aiCategory,
    aiType: data.aiType,
    aiExplanation: data.aiExplanation,
  });

  const fetchIssues = async () => {
    setIsLoading(true);
    try {
      const q = query(issuesCollection, orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const mapped: Issue[] = snap.docs.map((d) =>
        mapDocToIssue(d.id, d.data())
      );
      setIssues(mapped);
    } catch (error) {
      console.error("Error fetching issues:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setIssues([]);
      setIsLoading(false);
      return;
    }

    const q = query(issuesCollection, orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const mapped: Issue[] = snapshot.docs.map((d) =>
          mapDocToIssue(d.id, d.data())
        );
        setIssues(mapped);
        setIsLoading(false);
      },
      (error) => {
        console.error("Error subscribing to issues:", error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const addIssue = async (
    issueData: Omit<Issue, "id" | "createdAt" | "updatedAt" | "title" | "status">
  ) => {
    const title = `${
      issueData.issueType.charAt(0).toUpperCase() + issueData.issueType.slice(1)
    } issue – ${issueData.location}`;
    const department =
      issueData.department || getDepartmentFromLocation(issueData.location);

    const assignedRole = getAssignedRoleForIssueType(issueData.issueType);

    try {
      // Use description (or a safe fallback) for Gemini
      const safeDescription =
        issueData.description?.trim() || "No description provided by the user.";

      // 1) Ask Gemini to predict severity / category / type
      const prediction = await predictIssue(title, safeDescription);

      // 2) Write to Firestore including AI fields
      await addDoc(issuesCollection, {
        title,
        location: issueData.location,
        locationSource: issueData.locationSource,
        issueType: issueData.issueType,

        // PURE AI severity (no user severity)
        severity: prediction.severity,

        description: safeDescription,
        photoUrl: issueData.photoUrl ?? null,
        isAnonymous: issueData.isAnonymous,
        // Never send undefined to Firestore: use null when anonymous or missing. [web:258][web:268]
        reporterId:
          issueData.isAnonymous || !issueData.reporterId
            ? null
            : issueData.reporterId,
        status: "submitted",
        department,
        assignedRole,
        assignedStaffId: null,
        estimatedPowerSaved: issueData.estimatedPowerSaved ?? null,
        estimatedMoneySaved: issueData.estimatedMoneySaved ?? null,
        estimatedCompletionTime: issueData.estimatedCompletionTime
          ? issueData.estimatedCompletionTime.toISOString()
          : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),

        // AI metadata
        aiSeverity: prediction.severity,
        aiCategory: prediction.category,
        aiType: prediction.type,
        aiExplanation: prediction.explanation,
      });
    } catch (error) {
      console.error("Error adding issue:", error);
      throw error;
    }
  };

  const updateIssue = async (id: string, updates: Partial<Issue>) => {
    const dbUpdates: Record<string, unknown> = {};

    if (updates.status) dbUpdates.status = updates.status;
    if (updates.severity) dbUpdates.severity = updates.severity;
    if (updates.assignedRole) dbUpdates.assignedRole = updates.assignedRole;
    if (updates.assignedStaffId)
      dbUpdates.assignedStaffId = updates.assignedStaffId;
    if (updates.estimatedPowerSaved !== undefined)
      dbUpdates.estimatedPowerSaved = updates.estimatedPowerSaved;
    if (updates.estimatedMoneySaved !== undefined)
      dbUpdates.estimatedMoneySaved = updates.estimatedMoneySaved;
    if (updates.department) dbUpdates.department = updates.department;
    if (updates.estimatedCompletionTime !== undefined) {
      dbUpdates.estimatedCompletionTime = updates.estimatedCompletionTime
        ? updates.estimatedCompletionTime.toISOString()
        : null;
    }

    dbUpdates.updatedAt = new Date().toISOString();

    try {
      const ref = doc(issuesCollection, id);
      await updateDoc(ref, dbUpdates);
    } catch (error) {
      console.error("Error updating issue:", error);
      throw error;
    }
  };

  const getIssuesByReporter = (reporterId: string) =>
    issues.filter((issue) => issue.reporterId === reporterId);

  const getIssuesByStaff = (staffId: string, staffRole: StaffRole) =>
    issues.filter(
      (issue) =>
        issue.assignedStaffId === staffId || issue.assignedRole === staffRole
    );

  const getIssuesByDepartment = (department: Department) =>
    issues.filter((issue) => issue.department === department);

  const getAnalytics = (department?: Department): IssueAnalytics => {
    const filteredIssues = department
      ? issues.filter((i) => i.department === department)
      : issues;

    const openStatuses: IssueStatus[] = ["submitted", "assigned", "in_progress"];
    const totalOpen = filteredIssues.filter((i) =>
      openStatuses.includes(i.status)
    ).length;

    const byStatus = filteredIssues.reduce((acc, issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
      return acc;
    }, {} as Record<IssueStatus, number>);

    const bySeverity = filteredIssues.reduce((acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    }, {} as Record<IssueSeverity, number>);

    const byIssueType = filteredIssues.reduce((acc, issue) => {
      acc[issue.issueType] = (acc[issue.issueType] || 0) + 1;
      return acc;
    }, {} as Record<IssueType, number>);

    const locationCounts = filteredIssues.reduce((acc, issue) => {
      acc[issue.location] = (acc[issue.location] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byLocation = Object.entries(locationCounts)
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const byDepartment = issues.reduce((acc, issue) => {
      const dept = (issue.department as Department) || ("general" as Department);
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {} as Record<Department, number>);

    const estimatedTotalSavings = filteredIssues
      .filter((i) => i.status === "fixed")
      .reduce((sum, i) => sum + (i.estimatedMoneySaved || 0), 0);

    const fixedIssues = filteredIssues.filter((i) => i.status === "fixed");
    const averageResolutionTime =
      fixedIssues.length > 0
        ? fixedIssues.reduce((sum, i) => {
            const resolutionTime =
              i.updatedAt.getTime() - i.createdAt.getTime();
            return sum + resolutionTime;
          }, 0) /
          fixedIssues.length /
          (1000 * 60 * 60 * 24)
        : 0;

    return {
      totalOpen,
      byStatus,
      bySeverity,
      byIssueType,
      byLocation,
      byDepartment,
      estimatedTotalSavings,
      averageResolutionTime,
    };
  };

  return (
    <IssuesContext.Provider
      value={{
        issues,
        isLoading,
        addIssue,
        updateIssue,
        getIssuesByReporter,
        getIssuesByStaff,
        getIssuesByDepartment,
        getAnalytics,
        refetch: fetchIssues,
      }}
    >
      {children}
    </IssuesContext.Provider>
  );
}

export function useIssues() {
  const context = useContext(IssuesContext);
  if (context === undefined) {
    throw new Error("useIssues must be used within an IssuesProvider");
  }
  return context;
}
