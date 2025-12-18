import { useState } from 'react';
import {
  BarChart3,
  Wrench,
  Lightbulb,
  Droplet,
  Sparkles,
  Armchair,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Leaf,
  TrendingUp,
  Users,
  Filter,
  MapPin,
  Timer,
  UserCheck,
  ClipboardList,
  Download,
  Building2,
  CalendarClock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useIssues } from '@/contexts/IssuesContext';
import { useAuth } from '@/contexts/AuthContext';
import { UserManagement } from '@/components/admin/UserManagement';
import { AnalyticsCharts } from '@/components/admin/AnalyticsCharts';
import { issueTypeConfig, severityConfig, statusConfig, departmentConfig, IssueStatus, IssueSeverity, IssueType, Issue, StaffRole, Department } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { exportIssuesToExcel } from '@/utils/excelExport';
import { format, formatDistanceToNow } from 'date-fns';

const iconMap = {
  Wrench,
  Lightbulb,
  Droplet,
  Sparkles,
  Armchair,
  Shield,
};

const staffRoleConfig: Record<StaffRole, { label: string; issueTypes: IssueType[] }> = {
  electrician: { label: 'Electrician', issueTypes: ['equipment', 'wastage'] },
  plumber: { label: 'Plumber', issueTypes: ['leak'] },
  housekeeping: { label: 'Housekeeping', issueTypes: ['hygiene'] },
  carpenter: { label: 'Carpenter', issueTypes: ['furniture'] },
  security: { label: 'Security', issueTypes: ['security'] },
};

export default function AdminDashboard() {
  const { issues, isLoading, getAnalytics, updateIssue, getIssuesByDepartment } = useIssues();
  const { profile, isSuperAdmin } = useAuth();
  
  // Department filter - super admin can see all, department admin sees only their department
  const [selectedDepartment, setSelectedDepartment] = useState<Department | 'all'>(
    isSuperAdmin ? 'all' : (profile?.department || 'general')
  );
  
  // Get issues based on department selection
  const departmentIssues = selectedDepartment === 'all' 
    ? issues 
    : getIssuesByDepartment(selectedDepartment);
  
  const analytics = getAnalytics(selectedDepartment === 'all' ? undefined : selectedDepartment);
  
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<IssueSeverity | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<IssueType | 'all'>('all');
  
  // Assignment dialog state
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [assignRole, setAssignRole] = useState<StaffRole | ''>('');
  const [greenPoints, setGreenPoints] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  const filteredIssues = departmentIssues.filter(issue => {
    if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
    if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
    if (typeFilter !== 'all' && issue.issueType !== typeFilter) return false;
    return true;
  });

  const criticalCount = departmentIssues.filter(i => i.severity === 'critical' && i.status !== 'fixed').length;

  const handleAssign = async () => {
    if (!selectedIssue || !assignRole) return;
    
    setIsAssigning(true);
    try {
      const updates: Partial<Issue> = {
        assignedRole: assignRole,
        status: 'assigned',
        estimatedMoneySaved: greenPoints ? parseInt(greenPoints) : undefined,
      };
      
      if (estimatedTime) {
        updates.estimatedCompletionTime = new Date(estimatedTime);
      }
      
      await updateIssue(selectedIssue.id, updates);
      toast.success('Issue assigned successfully!');
      setSelectedIssue(null);
      setAssignRole('');
      setGreenPoints('');
      setEstimatedTime('');
    } catch (error) {
      toast.error('Failed to assign issue');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleStatusChange = async (issueId: string, newStatus: IssueStatus) => {
    try {
      await updateIssue(issueId, { status: newStatus });
      toast.success(`Issue marked as ${statusConfig[newStatus].label}`);
    } catch (error) {
      toast.error('Failed to update issue status');
    }
  };

  const handleExportExcel = () => {
    const exportIssues = selectedDepartment === 'all' ? issues : departmentIssues;
    const filename = selectedDepartment === 'all' 
      ? 'all_issues_report' 
      : `${departmentConfig[selectedDepartment].label}_issues_report`;
    exportIssuesToExcel(exportIssues, filename);
    toast.success('Excel file downloaded successfully!');
  };

  // Get suggested role based on issue type
  const getSuggestedRole = (issueType: IssueType): StaffRole | undefined => {
    for (const [role, config] of Object.entries(staffRoleConfig)) {
      if (config.issueTypes.includes(issueType)) {
        return role as StaffRole;
      }
    }
    return undefined;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  const departmentLabel = selectedDepartment === 'all' 
    ? 'All Departments' 
    : departmentConfig[selectedDepartment]?.label || selectedDepartment;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Admin Dashboard</h1>
                {!isSuperAdmin && profile?.department && (
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                    {departmentConfig[profile.department]?.label}
                  </span>
                )}
              </div>
              <p className="text-muted-foreground">Monitor and manage campus issues</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {/* Department Selector - only for super admin */}
              {isSuperAdmin && (
                <Select value={selectedDepartment} onValueChange={(v) => setSelectedDepartment(v as Department | 'all')}>
                  <SelectTrigger className="w-44">
                    <Building2 className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {Object.entries(departmentConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>{config.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              
              {/* Export Button */}
              <Button variant="outline" onClick={handleExportExcel} className="gap-2">
                <Download className="h-4 w-4" />
                Export Excel
              </Button>
              
              {criticalCount > 0 && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2 text-destructive">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="font-medium">{criticalCount} Critical Issues</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="issues" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="issues" className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              Issues
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
          </TabsList>

          <TabsContent value="issues" className="space-y-8">
            {/* Stats Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Card className="border-l-4 border-l-warning">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Open Issues</CardTitle>
                  <Clock className="h-5 w-5 text-warning" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{analytics.totalOpen}</div>
                  <p className="text-xs text-muted-foreground">Requires attention</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-success">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
                  <CheckCircle className="h-5 w-5 text-success" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{analytics.byStatus.fixed || 0}</div>
                  <p className="text-xs text-muted-foreground">Total fixed</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-accent">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Green Points</CardTitle>
                  <Leaf className="h-5 w-5 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{analytics.estimatedTotalSavings}</div>
                  <p className="text-xs text-muted-foreground">Total earned</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-primary">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Resolution</CardTitle>
                  <Timer className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{analytics.averageResolutionTime.toFixed(1)}</div>
                  <p className="text-xs text-muted-foreground">Days</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-muted-foreground">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Reports</CardTitle>
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{departmentIssues.length}</div>
                  <p className="text-xs text-muted-foreground">{departmentLabel}</p>
                </CardContent>
              </Card>
            </div>

            {/* Charts Section */}
            <AnalyticsCharts 
              byStatus={analytics.byStatus}
              bySeverity={analytics.bySeverity}
              byIssueType={analytics.byIssueType}
              byLocation={analytics.byLocation}
            />

            {/* Analytics Grid */}
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {/* Issues by Type */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    Issues by Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {(Object.entries(issueTypeConfig) as [IssueType, typeof issueTypeConfig.equipment][]).map(
                      ([type, config]) => {
                        const IconComponent = iconMap[config.icon as keyof typeof iconMap];
                        const count = analytics.byIssueType[type] || 0;
                        return (
                          <div
                            key={type}
                            className="flex items-center gap-3 rounded-lg bg-muted p-4 cursor-pointer hover:bg-muted/80 transition-colors"
                            onClick={() => setTypeFilter(type)}
                          >
                            <div className={cn('rounded-lg bg-card p-2', config.color)}>
                              <IconComponent className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold">{count}</p>
                              <p className="text-sm text-muted-foreground">{config.label}</p>
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* By Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-accent" />
                    By Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(Object.entries(statusConfig) as [IssueStatus, typeof statusConfig.submitted][]).map(
                    ([status, config]) => {
                      const count = analytics.byStatus[status] || 0;
                      const percentage = departmentIssues.length > 0 ? Math.round((count / departmentIssues.length) * 100) : 0;
                      return (
                        <div key={status} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className={cn('text-sm font-medium', config.color)}>{config.label}</span>
                            <span className="text-sm text-muted-foreground">{count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted">
                            <div
                              className={cn('h-full rounded-full transition-all', config.bgColor.replace('100', '500'))}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Top Problem Areas & Severity */}
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              {/* Top Problem Areas */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-destructive" />
                    Top Problem Areas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {analytics.byLocation.length > 0 ? (
                    <div className="space-y-3">
                      {analytics.byLocation.map((loc, index) => (
                        <div key={loc.location} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className={cn(
                              'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
                              index === 0 ? 'bg-destructive text-destructive-foreground' :
                              index === 1 ? 'bg-warning text-warning-foreground' :
                              'bg-muted text-muted-foreground'
                            )}>
                              {index + 1}
                            </span>
                            <span className="text-sm font-medium">{loc.location}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">{loc.count} issues</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No location data available</p>
                  )}
                </CardContent>
              </Card>

              {/* By Severity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-warning" />
                    By Severity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {(Object.entries(severityConfig) as [IssueSeverity, typeof severityConfig.low][]).map(
                      ([severity, config]) => {
                        const count = analytics.bySeverity[severity] || 0;
                        return (
                          <div
                            key={severity}
                            className={cn('rounded-lg p-4 cursor-pointer transition-colors', config.bgColor, 'hover:opacity-80')}
                            onClick={() => setSeverityFilter(severity)}
                          >
                            <p className={cn('text-2xl font-bold', config.color)}>{count}</p>
                            <p className={cn('text-sm', config.color)}>{config.label}</p>
                          </div>
                        );
                      }
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Issues List */}
            <div className="mt-8">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-xl font-bold text-foreground">All Issues</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as IssueStatus | 'all')}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      {Object.entries(statusConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v as IssueSeverity | 'all')}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severity</SelectItem>
                      {Object.entries(severityConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as IssueType | 'all')}>
                    <SelectTrigger className="w-36">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {Object.entries(issueTypeConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>{config.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {(statusFilter !== 'all' || severityFilter !== 'all' || typeFilter !== 'all') && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setStatusFilter('all');
                        setSeverityFilter('all');
                        setTypeFilter('all');
                      }}
                    >
                      Clear filters
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredIssues.map(issue => (
                  <Card key={issue.id} className="overflow-hidden">
                    {issue.photoUrl && (
                      <div className="relative h-40 w-full overflow-hidden bg-muted">
                        <img 
                          src={issue.photoUrl} 
                          alt={issue.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base font-semibold line-clamp-2">{issue.title}</CardTitle>
                        <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-medium', severityConfig[issue.severity].bgColor, severityConfig[issue.severity].color)}>
                          {severityConfig[issue.severity].label}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{issue.location}</span>
                      </div>
                      
                      {issue.department && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Building2 className="h-4 w-4" />
                          <span>{departmentConfig[issue.department]?.label || issue.department}</span>
                        </div>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', statusConfig[issue.status].bgColor, statusConfig[issue.status].color)}>
                          {statusConfig[issue.status].label}
                        </span>
                        {issue.assignedRole && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                            {staffRoleConfig[issue.assignedRole]?.label}
                          </span>
                        )}
                      </div>

                      {/* Estimated Completion Time */}
                      {issue.estimatedCompletionTime && (
                        <div className="flex items-center gap-2 text-sm">
                          <CalendarClock className="h-4 w-4 text-primary" />
                          <span className="text-muted-foreground">
                            ETA: {formatDistanceToNow(issue.estimatedCompletionTime, { addSuffix: true })}
                          </span>
                        </div>
                      )}

                      {issue.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">{issue.description}</p>
                      )}

                      <div className="flex gap-2 pt-2">
                        {issue.status === 'submitted' && (
                          <Button 
                            size="sm" 
                            variant="accent"
                            onClick={() => {
                              setSelectedIssue(issue);
                              const suggestedRole = getSuggestedRole(issue.issueType);
                              if (suggestedRole) setAssignRole(suggestedRole);
                            }}
                          >
                            <UserCheck className="mr-1 h-4 w-4" />
                            Assign
                          </Button>
                        )}
                        {issue.status === 'assigned' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleStatusChange(issue.id, 'in_progress')}
                          >
                            Start Progress
                          </Button>
                        )}
                        {issue.status === 'in_progress' && (
                          <Button 
                            size="sm" 
                            variant="accent"
                            onClick={() => handleStatusChange(issue.id, 'fixed')}
                          >
                            <CheckCircle className="mr-1 h-4 w-4" />
                            Mark Fixed
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredIssues.length === 0 && (
                <div className="rounded-xl border-2 border-dashed border-border bg-muted/50 p-12 text-center">
                  <p className="text-muted-foreground">
                    {departmentIssues.length === 0 ? 'No issues reported yet' : 'No issues match your filters'}
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="users">
            <UserManagement />
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Assignment Dialog */}
      <Dialog open={!!selectedIssue} onOpenChange={(open) => !open && setSelectedIssue(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Issue</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Issue</Label>
              <p className="text-sm text-muted-foreground">{selectedIssue?.title}</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="assignRole">Assign to Staff Role</Label>
              <Select value={assignRole} onValueChange={(v) => setAssignRole(v as StaffRole)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select staff role" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(staffRoleConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>{config.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimatedTime">Estimated Completion Time</Label>
              <Input
                id="estimatedTime"
                type="datetime-local"
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(e.target.value)}
                min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
              />
              <p className="text-xs text-muted-foreground">When do you expect this issue to be resolved?</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="greenPoints">Estimated Green Points (optional)</Label>
              <Input
                id="greenPoints"
                type="number"
                placeholder="e.g. 50"
                value={greenPoints}
                onChange={(e) => setGreenPoints(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Points awarded when the issue is fixed</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedIssue(null)}>Cancel</Button>
            <Button variant="accent" onClick={handleAssign} disabled={!assignRole || isAssigning}>
              {isAssigning ? 'Assigning...' : 'Assign Issue'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
