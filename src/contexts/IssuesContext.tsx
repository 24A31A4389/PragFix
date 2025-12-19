import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Issue, IssueType, IssueSeverity, IssueStatus, StaffRole, Department, LocationSource, getDepartmentFromLocation } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';
import { getAssignedRoleForIssueType } from '@/utils/issueMapping';

interface IssuesContextType {
  issues: Issue[];
  isLoading: boolean;
  addIssue: (issue: Omit<Issue, 'id' | 'createdAt' | 'updatedAt' | 'title' | 'status'>) => Promise<void>;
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

export function IssuesProvider({ children }: { children: ReactNode }) {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const fetchIssues = async () => {
    try {
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching issues:', error);
        return;
      }

      const mappedIssues: Issue[] = (data || []).map(row => ({
        id: row.id,
        title: row.title,
        location: row.location,
        locationSource: (row.location_source as LocationSource) || 'manual',
        issueType: row.issue_type as IssueType,
        severity: row.severity as IssueSeverity,
        description: row.description || '',
        photoUrl: row.photo_url || undefined,
        status: row.status as IssueStatus,
        reporterId: row.reporter_id || undefined,
        isAnonymous: row.is_anonymous,
        assignedRole: row.assigned_role as StaffRole | undefined,
        assignedStaffId: row.assigned_staff_id || undefined,
        estimatedPowerSaved: row.estimated_power_saved || undefined,
        estimatedMoneySaved: row.estimated_money_saved || undefined,
        department: (row.department as Department) || getDepartmentFromLocation(row.location),
        estimatedCompletionTime: row.estimated_completion_time ? new Date(row.estimated_completion_time) : undefined,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));

      setIssues(mappedIssues);
    } catch (error) {
      console.error('Error fetching issues:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchIssues();

      // Set up realtime subscription
      const channel = supabase
        .channel('issues-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'issues'
          },
          () => {
            fetchIssues();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } else {
      setIssues([]);
      setIsLoading(false);
    }
  }, [user]);

  const addIssue = async (issueData: Omit<Issue, 'id' | 'createdAt' | 'updatedAt' | 'title' | 'status'>) => {
    const title = `${issueData.issueType.charAt(0).toUpperCase() + issueData.issueType.slice(1)} issue – ${issueData.location}`;
    const department = issueData.department || getDepartmentFromLocation(issueData.location);
    
    // Auto-assign to the correct staff role based on issue type
    const assignedRole = getAssignedRoleForIssueType(issueData.issueType);
    
    const { error } = await supabase
      .from('issues')
      .insert({
        title,
        location: issueData.location,
        location_source: issueData.locationSource,
        issue_type: issueData.issueType,
        severity: issueData.severity,
        description: issueData.description,
        photo_url: issueData.photoUrl,
        is_anonymous: issueData.isAnonymous,
        reporter_id: issueData.isAnonymous ? null : issueData.reporterId,
        status: 'submitted',
        department,
        assigned_role: assignedRole,
      });

    if (error) {
      console.error('Error adding issue:', error);
      throw error;
    }

    await fetchIssues();
  };

  const updateIssue = async (id: string, updates: Partial<Issue>) => {
    const dbUpdates: Record<string, unknown> = {};
    
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.severity) dbUpdates.severity = updates.severity;
    if (updates.assignedRole) dbUpdates.assigned_role = updates.assignedRole;
    if (updates.assignedStaffId) dbUpdates.assigned_staff_id = updates.assignedStaffId;
    if (updates.estimatedPowerSaved !== undefined) dbUpdates.estimated_power_saved = updates.estimatedPowerSaved;
    if (updates.estimatedMoneySaved !== undefined) dbUpdates.estimated_money_saved = updates.estimatedMoneySaved;
    if (updates.department) dbUpdates.department = updates.department;
    if (updates.estimatedCompletionTime !== undefined) {
      dbUpdates.estimated_completion_time = updates.estimatedCompletionTime 
        ? updates.estimatedCompletionTime.toISOString() 
        : null;
    }

    const { error } = await supabase
      .from('issues')
      .update(dbUpdates)
      .eq('id', id);

    if (error) {
      console.error('Error updating issue:', error);
      throw error;
    }

    await fetchIssues();
  };

  const getIssuesByReporter = (reporterId: string) => {
    return issues.filter(issue => issue.reporterId === reporterId);
  };

  const getIssuesByStaff = (staffId: string, staffRole: StaffRole) => {
    // Staff can see issues:
    // 1. Directly assigned to them
    // 2. Assigned to their role (department-based auto-routing)
    return issues.filter(
      issue => issue.assignedStaffId === staffId || issue.assignedRole === staffRole
    );
  };

  const getIssuesByDepartment = (department: Department) => {
    return issues.filter(issue => issue.department === department);
  };

  const getAnalytics = (department?: Department): IssueAnalytics => {
    const filteredIssues = department 
      ? issues.filter(i => i.department === department)
      : issues;

    const openStatuses: IssueStatus[] = ['submitted', 'assigned', 'in_progress'];
    const totalOpen = filteredIssues.filter(i => openStatuses.includes(i.status)).length;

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

    // Top problem locations
    const locationCounts = filteredIssues.reduce((acc, issue) => {
      acc[issue.location] = (acc[issue.location] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const byLocation = Object.entries(locationCounts)
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // By department (for super admin)
    const byDepartment = issues.reduce((acc, issue) => {
      const dept = issue.department || 'general';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {} as Record<Department, number>);

    const estimatedTotalSavings = filteredIssues
      .filter(i => i.status === 'fixed')
      .reduce((sum, i) => sum + (i.estimatedMoneySaved || 0), 0);

    // Calculate average resolution time for fixed issues
    const fixedIssues = filteredIssues.filter(i => i.status === 'fixed');
    const averageResolutionTime = fixedIssues.length > 0
      ? fixedIssues.reduce((sum, i) => {
          const resolutionTime = i.updatedAt.getTime() - i.createdAt.getTime();
          return sum + resolutionTime;
        }, 0) / fixedIssues.length / (1000 * 60 * 60 * 24) // Convert to days
      : 0;

    return { totalOpen, byStatus, bySeverity, byIssueType, byLocation, byDepartment, estimatedTotalSavings, averageResolutionTime };
  };

  return (
    <IssuesContext.Provider value={{ 
      issues, 
      isLoading, 
      addIssue, 
      updateIssue, 
      getIssuesByReporter, 
      getIssuesByStaff,
      getIssuesByDepartment,
      getAnalytics,
      refetch: fetchIssues 
    }}>
      {children}
    </IssuesContext.Provider>
  );
}

export function useIssues() {
  const context = useContext(IssuesContext);
  if (context === undefined) {
    throw new Error('useIssues must be used within an IssuesProvider');
  }
  return context;
}
