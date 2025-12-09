export type UserRole = 'student' | 'admin' | 'staff';
export type StaffRole = 'electrician' | 'plumber' | 'housekeeping' | 'carpenter' | 'security';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  staffRole?: StaffRole;
  createdAt: Date;
  updatedAt: Date;
}

export type IssueType = 'equipment' | 'wastage' | 'leak' | 'hygiene' | 'furniture' | 'security';
export type IssueSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IssueStatus = 'submitted' | 'assigned' | 'in_progress' | 'fixed';

export interface Issue {
  id: string;
  title: string;
  location: string;
  issueType: IssueType;
  severity: IssueSeverity;
  description: string;
  photoUrl?: string;
  status: IssueStatus;
  reporterId?: string;
  isAnonymous: boolean;
  assignedRole?: StaffRole;
  assignedStaffId?: string;
  estimatedPowerSaved?: number;
  estimatedMoneySaved?: number;
  createdAt: Date;
  updatedAt: Date;
}

export const issueTypeConfig: Record<IssueType, { label: string; icon: string; color: string }> = {
  equipment: { label: 'Equipment', icon: 'Wrench', color: 'text-blue-600' },
  wastage: { label: 'Lights/Fans/AC', icon: 'Lightbulb', color: 'text-yellow-500' },
  leak: { label: 'Water Leak', icon: 'Droplet', color: 'text-cyan-500' },
  hygiene: { label: 'Hygiene', icon: 'Sparkles', color: 'text-purple-500' },
  furniture: { label: 'Furniture', icon: 'Armchair', color: 'text-amber-600' },
  security: { label: 'Security', icon: 'Shield', color: 'text-red-500' },
};

export const severityConfig: Record<IssueSeverity, { label: string; color: string; bgColor: string }> = {
  low: { label: 'Low', color: 'text-green-700', bgColor: 'bg-green-100' },
  medium: { label: 'Medium', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
  high: { label: 'High', color: 'text-orange-700', bgColor: 'bg-orange-100' },
  critical: { label: 'Critical', color: 'text-red-700', bgColor: 'bg-red-100' },
};

export const statusConfig: Record<IssueStatus, { label: string; color: string; bgColor: string }> = {
  submitted: { label: 'Submitted', color: 'text-blue-700', bgColor: 'bg-blue-100' },
  assigned: { label: 'Assigned', color: 'text-purple-700', bgColor: 'bg-purple-100' },
  in_progress: { label: 'In Progress', color: 'text-amber-700', bgColor: 'bg-amber-100' },
  fixed: { label: 'Fixed', color: 'text-green-700', bgColor: 'bg-green-100' },
};
