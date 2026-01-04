export type UserRole = 'student' | 'admin' | 'staff';
export type StaffRole = 'electrician' | 'plumber' | 'housekeeping' | 'carpenter' | 'security';
export type Department = 'cse' | 'cse_ai' | 'cse_aiml' | 'cse_ds' | 'cse_cs' | 'ece' | 'eee' | 'mech' | 'civil' | 'general';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  staffRole?: StaffRole;
  department?: Department;
  createdAt: Date;
  updatedAt: Date;
}

export type IssueType = 'equipment' | 'wastage' | 'leak' | 'hygiene' | 'furniture' | 'security';
export type IssueSeverity = 'low' | 'medium' | 'high' | 'critical';
export type IssueStatus = 'submitted' | 'assigned' | 'in_progress' | 'fixed';
export type LocationSource = 'qr' | 'manual';

export interface Issue {
  id: string;
  title: string;
  location: string;
  locationSource: LocationSource;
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
  department?: Department;
  estimatedCompletionTime?: Date;
  createdAt: Date;
  updatedAt: Date;

  // NEW AI fields from Gemini
  aiSeverity?: IssueSeverity;   // AI-predicted severity
  aiCategory?: string;          // AI-predicted category (electrical/plumbing/...)
  aiType?: string;              // AI-predicted issue type (breakdown/leak/...)
  aiExplanation?: string;       // AI explanation text
}

// Department QR codes mapping (code -> department enum)
export const departmentCodeMap: Record<string, Department> = {
  'CS': 'cse',
  'AI': 'cse_ai',
  'ML': 'cse_aiml',
  'DS': 'cse_ds',
  'CY': 'cse_cs',
  'EC': 'ece',
  'EE': 'eee',
  'ME': 'mech',
  'CV': 'civil',
};

export const departmentConfig: Record<Department, { label: string; code: string; buildings: string[] }> = {
  cse: { label: 'CSE', code: 'CS', buildings: ['CSE Block', 'CSE Building', 'Computer Science'] },
  cse_ai: { label: 'CSE (AI)', code: 'AI', buildings: ['AI Block', 'AI Building'] },
  cse_aiml: { label: 'CSE (AIML)', code: 'ML', buildings: ['AIML Block', 'AIML Building'] },
  cse_ds: { label: 'CSE (DS)', code: 'DS', buildings: ['DS Block', 'Data Science Building'] },
  cse_cs: { label: 'CSE (CS)', code: 'CY', buildings: ['CS Block', 'Cyber Security Building'] },
  ece: { label: 'ECE', code: 'EC', buildings: ['ECE Block', 'ECE Building', 'Electronics'] },
  eee: { label: 'EEE', code: 'EE', buildings: ['EEE Block', 'EEE Building', 'Electrical'] },
  mech: { label: 'MECH', code: 'ME', buildings: ['Mech Block', 'Mechanical Building', 'Mechanical'] },
  civil: { label: 'CIVIL', code: 'CV', buildings: ['Civil Block', 'Civil Building', 'Civil Engineering'] },
  general: { label: 'General', code: 'GEN', buildings: [] },
};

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

/**
 * Parse QR code text to extract department and room number
 * Expected format: "CODE-ROOM" e.g., "CS-101", "AI-205", "ME-301"
 */
export function parseQRLocation(qrText: string): { department: Department; location: string; room: string } | null {
  const trimmed = qrText.trim().toUpperCase();
  
  // Match pattern: DEPARTMENT_CODE-ROOM_NUMBER (e.g., CS-101, AI-205)
  const match = trimmed.match(/^([A-Z]{2})-(.+)$/);
  
  if (match) {
    const [, code, room] = match;
    const department = departmentCodeMap[code];
    
    if (department) {
      const deptLabel = departmentConfig[department].label;
      return {
        department,
        location: `${deptLabel} Block - Room ${room}`,
        room,
      };
    }
  }
  
  return null;
}

// Helper function to determine department from location string
export function getDepartmentFromLocation(location: string): Department {
  const locationLower = location.toLowerCase();
  
  for (const [dept, config] of Object.entries(departmentConfig)) {
    for (const building of config.buildings) {
      if (locationLower.includes(building.toLowerCase())) {
        return dept as Department;
      }
    }
  }
  
  // Check for common patterns
  if (locationLower.includes('cse') && locationLower.includes('ai') && !locationLower.includes('aiml')) {
    return 'cse_ai';
  }
  if (locationLower.includes('aiml')) return 'cse_aiml';
  if (locationLower.includes('data science') || (locationLower.includes('cse') && locationLower.includes('ds'))) return 'cse_ds';
  if (locationLower.includes('cyber') || (locationLower.includes('cse') && locationLower.includes('cs'))) return 'cse_cs';
  if (locationLower.includes('cse') || locationLower.includes('computer')) return 'cse';
  if (locationLower.includes('ece') || locationLower.includes('electronic')) return 'ece';
  if (locationLower.includes('eee') || locationLower.includes('electrical')) return 'eee';
  if (locationLower.includes('mech') || locationLower.includes('mechanical')) return 'mech';
  if (locationLower.includes('civil')) return 'civil';
  
  return 'general';
}
