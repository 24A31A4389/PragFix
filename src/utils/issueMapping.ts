import { IssueType, StaffRole } from '@/types';

/**
 * Maps issue types to the appropriate staff role/department
 * This enables automatic routing of issues to the correct department
 */
export const issueTypeToStaffRole: Record<IssueType, StaffRole> = {
  equipment: 'electrician',    // General equipment issues
  wastage: 'electrician',      // Lights, fans, AC
  leak: 'plumber',             // Water leaks, pipe issues
  hygiene: 'housekeeping',     // Cleaning, sanitation
  furniture: 'carpenter',      // Furniture repairs
  security: 'security',        // Security concerns
};

/**
 * Get the staff role that should handle a specific issue type
 */
export function getAssignedRoleForIssueType(issueType: IssueType): StaffRole {
  return issueTypeToStaffRole[issueType];
}

/**
 * Staff role display configuration
 */
export const staffRoleConfig: Record<StaffRole, { label: string; department: string }> = {
  electrician: { label: 'Electrician', department: 'Electrical' },
  plumber: { label: 'Plumber', department: 'Plumbing' },
  housekeeping: { label: 'Housekeeping', department: 'Housekeeping' },
  carpenter: { label: 'Carpenter', department: 'Furniture' },
  security: { label: 'Security', department: 'Security' },
};

/**
 * Get department display name from staff role
 */
export function getDepartmentName(staffRole: StaffRole): string {
  return staffRoleConfig[staffRole]?.department || 'General';
}
