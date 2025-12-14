import { useState } from 'react';
import { Wrench, Lightbulb, Droplet, Sparkles, Armchair, Shield, QrCode, X, Camera } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { useIssues } from '@/contexts/IssuesContext';
import { IssueType, IssueSeverity, issueTypeConfig, severityConfig } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const iconMap = {
  Wrench,
  Lightbulb,
  Droplet,
  Sparkles,
  Armchair,
  Shield,
};

interface NewIssueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewIssueModal({ open, onOpenChange }: NewIssueModalProps) {
  const { user } = useAuth();
  const { addIssue } = useIssues();
  
  const [location, setLocation] = useState('');
  const [issueType, setIssueType] = useState<IssueType | null>(null);
  const [severity, setSeverity] = useState<IssueSeverity>('medium');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleScanQR = () => {
    // Demo: simulate QR scan
    setLocation('Classroom C-203');
    toast.success('QR Code scanned! Location set to Classroom C-203');
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!location || !issueType || !description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await addIssue({
        location,
        issueType,
        severity,
        description,
        isAnonymous,
        reporterId: isAnonymous ? undefined : user?.id,
      });

      toast.success('Issue reported successfully! 🎉');
      onOpenChange(false);
      
      // Reset form
      setLocation('');
      setIssueType(null);
      setSeverity('medium');
      setDescription('');
      setIsAnonymous(false);
    } catch (error) {
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="flex items-center gap-0.5">
              <Wrench className="h-5 w-5 text-primary" />
              <Lightbulb className="h-5 w-5 text-warning" />
              <Droplet className="h-5 w-5 text-accent" />
            </div>
            Report a Campus Issue
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <div className="flex gap-2">
              <Input
                id="location"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g., Building A, Room 101"
                className="flex-1"
              />
              <Button variant="outline" onClick={handleScanQR} className="flex items-center gap-2">
                <QrCode className="h-4 w-4" />
                <span className="hidden sm:inline">Scan QR</span>
              </Button>
            </div>
          </div>

          {/* Issue Type */}
          <div className="space-y-2">
            <Label>Issue Type *</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(Object.entries(issueTypeConfig) as [IssueType, typeof issueTypeConfig.equipment][]).map(
                ([type, config]) => {
                  const IconComponent = iconMap[config.icon as keyof typeof iconMap];
                  return (
                    <button
                      key={type}
                      onClick={() => setIssueType(type)}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200',
                        issueType === type
                          ? 'border-accent bg-accent/10 shadow-md'
                          : 'border-border hover:border-accent/50 hover:bg-muted'
                      )}
                    >
                      <IconComponent className={cn('h-8 w-8', config.color)} />
                      <span className="text-sm font-medium">{config.label}</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Severity */}
          <div className="space-y-2">
            <Label>Severity *</Label>
            <div className="flex flex-wrap gap-2">
              {(Object.entries(severityConfig) as [IssueSeverity, typeof severityConfig.low][]).map(
                ([sev, config]) => (
                  <button
                    key={sev}
                    onClick={() => setSeverity(sev)}
                    className={cn(
                      'rounded-full px-4 py-2 text-sm font-medium transition-all duration-200',
                      severity === sev
                        ? cn(config.bgColor, config.color, 'ring-2 ring-offset-2 ring-accent')
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {config.label}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the issue in detail..."
              rows={4}
            />
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <Label>Photo (optional)</Label>
            <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-border p-6 transition-colors hover:border-accent/50 hover:bg-muted/50">
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Camera className="h-8 w-8" />
                <span className="text-sm">Click to upload or drag and drop</span>
              </div>
            </div>
          </div>

          {/* Anonymous Toggle */}
          <div className="flex items-center justify-between rounded-xl bg-muted p-4">
            <div>
              <p className="font-medium">Report Anonymously</p>
              <p className="text-sm text-muted-foreground">Your name won't be visible to anyone</p>
            </div>
            <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button variant="accent" onClick={handleSubmit} className="px-8" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
              Submit Report
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
