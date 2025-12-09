import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Issue, IssueType, IssueSeverity, IssueStatus, StaffRole } from '@/types';

interface IssuesContextType {
  issues: Issue[];
  addIssue: (issue: Omit<Issue, 'id' | 'createdAt' | 'updatedAt' | 'title' | 'status'>) => void;
  updateIssue: (id: string, updates: Partial<Issue>) => void;
  getIssuesByReporter: (reporterId: string) => Issue[];
  getIssuesByStaff: (staffId: string, staffRole: StaffRole) => Issue[];
  getAnalytics: () => IssueAnalytics;
}

interface IssueAnalytics {
  totalOpen: number;
  byStatus: Record<IssueStatus, number>;
  bySeverity: Record<IssueSeverity, number>;
  byIssueType: Record<IssueType, number>;
  estimatedTotalSavings: number;
}

const IssuesContext = createContext<IssuesContextType | undefined>(undefined);

// Demo data
const generateDemoIssues = (): Issue[] => {
  const issues: Issue[] = [
    {
      id: '1',
      title: 'Projector not working – C-203',
      location: 'Classroom C-203',
      issueType: 'equipment',
      severity: 'high',
      description: 'The projector in the main lecture hall is not displaying any image. Students cannot see presentations.',
      status: 'assigned',
      reporterId: '1',
      isAnonymous: false,
      assignedRole: 'electrician',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
    },
    {
      id: '2',
      title: 'Water leak – Library 2nd Floor',
      location: 'Library 2nd Floor',
      issueType: 'leak',
      severity: 'critical',
      description: 'There is water dripping from the ceiling near the study area. Books are getting damaged.',
      status: 'in_progress',
      reporterId: '1',
      isAnonymous: false,
      assignedRole: 'plumber',
      assignedStaffId: '4',
      estimatedMoneySaved: 500,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
    },
    {
      id: '3',
      title: 'AC running in empty room – B-105',
      location: 'Building B, Room 105',
      issueType: 'wastage',
      severity: 'medium',
      description: 'The AC has been running for 3 days in an unused conference room.',
      status: 'fixed',
      reporterId: '1',
      isAnonymous: false,
      assignedRole: 'electrician',
      estimatedPowerSaved: 45,
      estimatedMoneySaved: 120,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      id: '4',
      title: 'Broken desk – Lab A-301',
      location: 'Computer Lab A-301',
      issueType: 'furniture',
      severity: 'low',
      description: 'One of the desks has a broken leg and is unstable.',
      status: 'submitted',
      isAnonymous: true,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      updatedAt: new Date(),
    },
    {
      id: '5',
      title: 'Restroom needs cleaning – Main Building',
      location: 'Main Building, Ground Floor',
      issueType: 'hygiene',
      severity: 'high',
      description: 'The restroom on the ground floor has not been cleaned today and is in poor condition.',
      status: 'assigned',
      reporterId: '1',
      isAnonymous: false,
      assignedRole: 'housekeeping',
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
      updatedAt: new Date(),
    },
    {
      id: '6',
      title: 'Emergency exit blocked – D Wing',
      location: 'D Wing, 3rd Floor',
      issueType: 'security',
      severity: 'critical',
      description: 'Storage boxes are blocking the emergency exit. This is a fire hazard.',
      status: 'in_progress',
      reporterId: '1',
      isAnonymous: false,
      assignedRole: 'security',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      updatedAt: new Date(),
    },
  ];
  return issues;
};

export function IssuesProvider({ children }: { children: ReactNode }) {
  const [issues, setIssues] = useState<Issue[]>(generateDemoIssues);

  const addIssue = (issueData: Omit<Issue, 'id' | 'createdAt' | 'updatedAt' | 'title' | 'status'>) => {
    const title = `${issueData.issueType.charAt(0).toUpperCase() + issueData.issueType.slice(1)} issue – ${issueData.location}`;
    const newIssue: Issue = {
      ...issueData,
      id: crypto.randomUUID(),
      title,
      status: 'submitted',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setIssues(prev => [newIssue, ...prev]);
  };

  const updateIssue = (id: string, updates: Partial<Issue>) => {
    setIssues(prev =>
      prev.map(issue =>
        issue.id === id ? { ...issue, ...updates, updatedAt: new Date() } : issue
      )
    );
  };

  const getIssuesByReporter = (reporterId: string) => {
    return issues.filter(issue => issue.reporterId === reporterId);
  };

  const getIssuesByStaff = (staffId: string, staffRole: StaffRole) => {
    return issues.filter(
      issue => issue.assignedStaffId === staffId || issue.assignedRole === staffRole
    );
  };

  const getAnalytics = (): IssueAnalytics => {
    const openStatuses: IssueStatus[] = ['submitted', 'assigned', 'in_progress'];
    const totalOpen = issues.filter(i => openStatuses.includes(i.status)).length;

    const byStatus = issues.reduce((acc, issue) => {
      acc[issue.status] = (acc[issue.status] || 0) + 1;
      return acc;
    }, {} as Record<IssueStatus, number>);

    const bySeverity = issues.reduce((acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    }, {} as Record<IssueSeverity, number>);

    const byIssueType = issues.reduce((acc, issue) => {
      acc[issue.issueType] = (acc[issue.issueType] || 0) + 1;
      return acc;
    }, {} as Record<IssueType, number>);

    const estimatedTotalSavings = issues
      .filter(i => i.status === 'fixed')
      .reduce((sum, i) => sum + (i.estimatedMoneySaved || 0), 0);

    return { totalOpen, byStatus, bySeverity, byIssueType, estimatedTotalSavings };
  };

  return (
    <IssuesContext.Provider value={{ issues, addIssue, updateIssue, getIssuesByReporter, getIssuesByStaff, getAnalytics }}>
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
