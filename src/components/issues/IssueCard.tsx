import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Wrench, Lightbulb, Droplet, Sparkles, Armchair, Shield, MapPin, Clock, CalendarClock } from 'lucide-react';
import { Issue, issueTypeConfig, severityConfig, statusConfig } from '@/types';
import { cn } from '@/lib/utils';
import { getSignedPhotoUrl } from '@/utils/storage';
import { LocationBadge } from '@/components/ui/location-badge';

const iconMap = {
  Wrench,
  Lightbulb,
  Droplet,
  Sparkles,
  Armchair,
  Shield,
};

interface IssueCardProps {
  issue: Issue;
  onClick?: () => void;
  showReporter?: boolean;
  showETA?: boolean;
}

export function IssueCard({ issue, onClick, showReporter = false, showETA = false }: IssueCardProps) {
  const [signedPhotoUrl, setSignedPhotoUrl] = useState<string | undefined>(undefined);
  const hasETA = issue.estimatedCompletionTime && issue.status !== 'fixed';
  const isOverdue = hasETA && new Date(issue.estimatedCompletionTime!) < new Date();
  const typeConfig = issueTypeConfig[issue.issueType];
  const sevConfig = severityConfig[issue.severity];
  const statConfig = statusConfig[issue.status];
  const IconComponent = iconMap[typeConfig.icon as keyof typeof iconMap];

  useEffect(() => {
    if (issue.photoUrl) {
      getSignedPhotoUrl(issue.photoUrl).then(setSignedPhotoUrl);
    }
  }, [issue.photoUrl]);

  return (
    <div
      onClick={onClick}
      className={cn(
        'group cursor-pointer rounded-xl border border-border bg-card shadow-card transition-all duration-200 overflow-hidden',
        'hover:shadow-card-hover hover:border-accent/30 hover:-translate-y-0.5',
        'animate-fade-in',
        isOverdue && 'border-destructive/50'
      )}
    >
      {/* Photo */}
      {signedPhotoUrl && (
        <div className="relative h-40 w-full overflow-hidden">
          <img
            src={signedPhotoUrl}
            alt={issue.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={cn('rounded-lg bg-muted p-2.5', typeConfig.color)}>
              <IconComponent className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-accent transition-colors">
                {issue.title}
              </h3>
              <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                <span className="line-clamp-1">{issue.location}</span>
                <LocationBadge source={issue.locationSource} />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', sevConfig.bgColor, sevConfig.color)}>
              {sevConfig.label}
            </span>
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', statConfig.bgColor, statConfig.color)}>
              {statConfig.label}
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{issue.description}</p>

        {/* ETA Display */}
        {showETA && hasETA && (
          <div className={cn(
            "mt-3 flex items-center gap-2 rounded-lg p-2 text-sm",
            isOverdue ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
          )}>
            <CalendarClock className="h-4 w-4" />
            <span>
              {isOverdue ? 'Overdue: ' : 'ETA: '}
              {formatDistanceToNow(new Date(issue.estimatedCompletionTime!), { addSuffix: true })}
            </span>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatDistanceToNow(issue.createdAt, { addSuffix: true })}</span>
          </div>

          {(issue.estimatedMoneySaved || issue.estimatedPowerSaved) && (
            <div className="flex items-center gap-2">
              {issue.estimatedPowerSaved && (
                <span className="flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                  <Lightbulb className="h-3 w-3" />
                  {issue.estimatedPowerSaved} kWh
                </span>
              )}
              {issue.estimatedMoneySaved && (
                <span className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                  ${issue.estimatedMoneySaved}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
