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
  DollarSign,
  TrendingUp,
  Users,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IssueCard } from '@/components/issues/IssueCard';
import { useIssues } from '@/contexts/IssuesContext';
import { issueTypeConfig, severityConfig, statusConfig, IssueStatus, IssueSeverity, IssueType } from '@/types';
import { cn } from '@/lib/utils';

const iconMap = {
  Wrench,
  Lightbulb,
  Droplet,
  Sparkles,
  Armchair,
  Shield,
};

export default function AdminDashboard() {
  const { issues, getAnalytics } = useIssues();
  const analytics = getAnalytics();
  
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<IssueSeverity | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<IssueType | 'all'>('all');

  const filteredIssues = issues.filter(issue => {
    if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
    if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
    if (typeFilter !== 'all' && issue.issueType !== typeFilter) return false;
    return true;
  });

  const criticalCount = issues.filter(i => i.severity === 'critical' && i.status !== 'fixed').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Admin Dashboard</h1>
              <p className="text-muted-foreground">Monitor and manage campus issues</p>
            </div>
            {criticalCount > 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                <span className="font-medium">{criticalCount} Critical Issues</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-accent">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Open Issues</CardTitle>
              <Clock className="h-5 w-5 text-accent" />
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
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-warning">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Est. Savings</CardTitle>
              <DollarSign className="h-5 w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${analytics.estimatedTotalSavings}</div>
              <p className="text-xs text-muted-foreground">From fixed issues</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-primary">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Reports</CardTitle>
              <BarChart3 className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{issues.length}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>
        </div>

        {/* Issue Type Breakdown */}
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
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
                        className="flex items-center gap-3 rounded-lg bg-muted p-4"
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
                  const percentage = issues.length > 0 ? Math.round((count / issues.length) * 100) : 0;
                  return (
                    <div key={status} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={cn('text-sm font-medium', config.color)}>{config.label}</span>
                        <span className="text-sm text-muted-foreground">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted">
                        <div
                          className={cn('h-full rounded-full transition-all', config.bgColor.replace('bg-', 'bg-').replace('100', '500'))}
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
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredIssues.map(issue => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>

          {filteredIssues.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-border bg-muted/50 p-12 text-center">
              <p className="text-muted-foreground">No issues match your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
