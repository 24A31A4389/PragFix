import { useState, useEffect } from 'react';
import { Wrench, Lightbulb, Droplet, Sparkles, Armchair, Shield, CheckCircle, Play, Clock, CalendarClock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useIssues } from '@/contexts/IssuesContext';
import { issueTypeConfig, severityConfig, statusConfig, Issue } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { LocationBadge } from '@/components/ui/location-badge';
import { staffRoleConfig } from '@/utils/issueMapping';
import { getSignedPhotoUrl } from '@/utils/storage';

const iconMap = {
  Wrench,
  Lightbulb,
  Droplet,
  Sparkles,
  Armchair,
  Shield,
};

function TaskCard({ issue, onUpdateStatus }: { issue: Issue; onUpdateStatus: (id: string, status: Issue['status']) => void }) {
  const [signedPhotoUrl, setSignedPhotoUrl] = useState<string | undefined>(undefined);
  const typeConfig = issueTypeConfig[issue.issueType];
  const sevConfig = severityConfig[issue.severity];
  const statConfig = statusConfig[issue.status];
  const IconComponent = iconMap[typeConfig.icon as keyof typeof iconMap];

  const getNextStatus = (): Issue['status'] | null => {
    switch (issue.status) {
      case 'submitted': return 'in_progress';
      case 'assigned': return 'in_progress';
      case 'in_progress': return 'fixed';
      default: return null;
    }
  };

  const nextStatus = getNextStatus();

  const isOverdue = issue.estimatedCompletionTime && new Date(issue.estimatedCompletionTime) < new Date() && issue.status !== 'fixed';

  useEffect(() => {
    if (issue.photoUrl) {
      getSignedPhotoUrl(issue.photoUrl).then(setSignedPhotoUrl);
    }
  }, [issue.photoUrl]);

  return (
    <Card className={cn("transition-all hover:shadow-lg overflow-hidden", isOverdue && "border-destructive")}>
      {/* Photo */}
      {signedPhotoUrl && (
        <div className="relative h-40 w-full overflow-hidden">
          <img
            src={signedPhotoUrl}
            alt={issue.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={cn('rounded-lg bg-muted p-2.5', typeConfig.color)}>
              <IconComponent className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-base">{issue.title}</CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                <span>{issue.location}</span>
                <LocationBadge source={issue.locationSource} />
              </div>
            </div>
          </div>
          <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', sevConfig.bgColor, sevConfig.color)}>
            {sevConfig.label}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{issue.description}</p>
        
        {/* Estimated Completion Time */}
        {issue.estimatedCompletionTime && (
          <div className={cn(
            "flex items-center gap-2 rounded-lg p-2 text-sm",
            isOverdue ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
          )}>
            <CalendarClock className="h-4 w-4" />
            <span>
              {isOverdue ? 'Overdue: ' : 'ETA: '}
              {formatDistanceToNow(new Date(issue.estimatedCompletionTime), { addSuffix: true })}
            </span>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn('rounded-full px-3 py-1 text-xs font-medium', statConfig.bgColor, statConfig.color)}>
              {statConfig.label}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(issue.createdAt, { addSuffix: true })}
            </span>
          </div>
          
          {nextStatus && (
            <Button
              size="sm"
              variant={nextStatus === 'fixed' ? 'accent' : 'default'}
              onClick={() => onUpdateStatus(issue.id, nextStatus)}
              className="gap-2"
            >
              {nextStatus === 'in_progress' ? (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Start Work
                </>
              ) : (
                <>
                  <CheckCircle className="h-3.5 w-3.5" />
                  Mark Fixed
                </>
              )}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function StaffPortal() {
  const { user, profile } = useAuth();
  const { issues, updateIssue, getIssuesByStaff } = useIssues();

  const staffRole = profile?.staff_role;
  const myTasks = staffRole && user
    ? getIssuesByStaff(user.id, staffRole)
    : [];

  const pendingTasks = myTasks.filter(i => i.status === 'assigned');
  const inProgressTasks = myTasks.filter(i => i.status === 'in_progress');
  const completedTasks = myTasks.filter(i => i.status === 'fixed');
  
  // Count overdue tasks
  const overdueTasks = myTasks.filter(
    i => i.estimatedCompletionTime && 
    new Date(i.estimatedCompletionTime) < new Date() && 
    i.status !== 'fixed'
  );

  const handleUpdateStatus = (id: string, status: Issue['status']) => {
    updateIssue(id, { status });
    const statusLabels = {
      in_progress: 'started',
      fixed: 'completed',
    };
    toast.success(`Task ${statusLabels[status] || 'updated'}! 🎉`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <Wrench className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {staffRole ? `${staffRoleConfig[staffRole]?.department || 'My'} Department` : 'My Tasks'}
              </h1>
              <p className="text-muted-foreground capitalize">
                {staffRole ? `${staffRoleConfig[staffRole]?.label || staffRole} · ${profile?.name || 'Staff'}` : 'Staff Portal'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-blue-100 p-3">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-3xl font-bold">{pendingTasks.length}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-amber-100 p-3">
                <Play className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-3xl font-bold">{inProgressTasks.length}</p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-500">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="rounded-lg bg-green-100 p-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-3xl font-bold">{completedTasks.length}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </CardContent>
          </Card>
          {overdueTasks.length > 0 && (
            <Card className="border-l-4 border-l-red-500">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="rounded-lg bg-red-100 p-3">
                  <CalendarClock className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{overdueTasks.length}</p>
                  <p className="text-sm text-muted-foreground">Overdue</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Task Sections */}
        <div className="space-y-8">
          {/* In Progress */}
          {inProgressTasks.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <Play className="h-5 w-5 text-amber-500" />
                In Progress ({inProgressTasks.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {inProgressTasks.map(task => (
                  <TaskCard key={task.id} issue={task} onUpdateStatus={handleUpdateStatus} />
                ))}
              </div>
            </section>
          )}

          {/* Pending */}
          {pendingTasks.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <Clock className="h-5 w-5 text-blue-500" />
                Pending ({pendingTasks.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pendingTasks.map(task => (
                  <TaskCard key={task.id} issue={task} onUpdateStatus={handleUpdateStatus} />
                ))}
              </div>
            </section>
          )}

          {/* Completed */}
          {completedTasks.length > 0 && (
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Completed ({completedTasks.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {completedTasks.map(task => (
                  <TaskCard key={task.id} issue={task} onUpdateStatus={handleUpdateStatus} />
                ))}
              </div>
            </section>
          )}

          {myTasks.length === 0 && (
            <div className="rounded-xl border-2 border-dashed border-border bg-muted/50 p-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <CheckCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">No tasks assigned</h3>
              <p className="mt-1 text-muted-foreground">
                You're all caught up! New tasks will appear here when assigned.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
