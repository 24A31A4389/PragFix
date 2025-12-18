import * as XLSX from 'xlsx';
import { Issue, issueTypeConfig, severityConfig, statusConfig, departmentConfig } from '@/types';
import { format } from 'date-fns';

export function exportIssuesToExcel(issues: Issue[], filename: string = 'issues_report') {
  // Prepare data for Excel
  const data = issues.map(issue => ({
    'Issue ID': issue.id,
    'Title': issue.title,
    'Location': issue.location,
    'Department': issue.department ? departmentConfig[issue.department]?.label || issue.department : 'General',
    'Issue Type': issueTypeConfig[issue.issueType]?.label || issue.issueType,
    'Severity': severityConfig[issue.severity]?.label || issue.severity,
    'Status': statusConfig[issue.status]?.label || issue.status,
    'Description': issue.description,
    'Anonymous': issue.isAnonymous ? 'Yes' : 'No',
    'Reporter ID': issue.reporterId || 'Anonymous',
    'Assigned Role': issue.assignedRole || 'Not Assigned',
    'Assigned Staff ID': issue.assignedStaffId || 'Not Assigned',
    'Estimated Completion': issue.estimatedCompletionTime 
      ? format(new Date(issue.estimatedCompletionTime), 'PPpp')
      : 'Not Set',
    'Green Points': issue.estimatedMoneySaved || 0,
    'Power Saved': issue.estimatedPowerSaved || 0,
    'Created At': format(issue.createdAt, 'PPpp'),
    'Updated At': format(issue.updatedAt, 'PPpp'),
  }));

  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 36 }, // Issue ID
    { wch: 40 }, // Title
    { wch: 25 }, // Location
    { wch: 15 }, // Department
    { wch: 15 }, // Issue Type
    { wch: 10 }, // Severity
    { wch: 12 }, // Status
    { wch: 50 }, // Description
    { wch: 10 }, // Anonymous
    { wch: 36 }, // Reporter ID
    { wch: 15 }, // Assigned Role
    { wch: 36 }, // Assigned Staff ID
    { wch: 20 }, // Estimated Completion
    { wch: 12 }, // Green Points
    { wch: 12 }, // Power Saved
    { wch: 20 }, // Created At
    { wch: 20 }, // Updated At
  ];

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Issues');

  // Create summary sheet
  const summaryData = createSummaryData(issues);
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  summarySheet['!cols'] = [
    { wch: 25 },
    { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // Generate filename with date
  const dateStr = format(new Date(), 'yyyy-MM-dd_HH-mm');
  const fullFilename = `${filename}_${dateStr}.xlsx`;

  // Download file
  XLSX.writeFile(workbook, fullFilename);
}

function createSummaryData(issues: Issue[]) {
  const summary = [
    { 'Metric': 'Total Issues', 'Value': issues.length },
    { 'Metric': '---', 'Value': '---' },
    { 'Metric': 'BY STATUS', 'Value': '' },
    { 'Metric': 'Submitted', 'Value': issues.filter(i => i.status === 'submitted').length },
    { 'Metric': 'Assigned', 'Value': issues.filter(i => i.status === 'assigned').length },
    { 'Metric': 'In Progress', 'Value': issues.filter(i => i.status === 'in_progress').length },
    { 'Metric': 'Fixed', 'Value': issues.filter(i => i.status === 'fixed').length },
    { 'Metric': '---', 'Value': '---' },
    { 'Metric': 'BY SEVERITY', 'Value': '' },
    { 'Metric': 'Critical', 'Value': issues.filter(i => i.severity === 'critical').length },
    { 'Metric': 'High', 'Value': issues.filter(i => i.severity === 'high').length },
    { 'Metric': 'Medium', 'Value': issues.filter(i => i.severity === 'medium').length },
    { 'Metric': 'Low', 'Value': issues.filter(i => i.severity === 'low').length },
    { 'Metric': '---', 'Value': '---' },
    { 'Metric': 'BY DEPARTMENT', 'Value': '' },
  ];

  // Add department counts
  const departments = ['cse', 'cse_ai', 'cse_aiml', 'cse_ds', 'cse_cs', 'ece', 'eee', 'mech', 'civil', 'general'] as const;
  departments.forEach(dept => {
    const config = departmentConfig[dept];
    const count = issues.filter(i => i.department === dept).length;
    if (count > 0) {
      summary.push({ 'Metric': config.label, 'Value': count });
    }
  });

  summary.push({ 'Metric': '---', 'Value': '---' });
  summary.push({ 'Metric': 'Total Green Points', 'Value': issues.filter(i => i.status === 'fixed').reduce((sum, i) => sum + (i.estimatedMoneySaved || 0), 0) });

  return summary;
}
