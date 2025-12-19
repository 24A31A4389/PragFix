import { useState, useRef } from 'react';
import { Wrench, Lightbulb, Droplet, Sparkles, Armchair, Shield, QrCode, X, Upload, Lock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { useIssues } from '@/contexts/IssuesContext';
import { IssueType, IssueSeverity, LocationSource, Department, issueTypeConfig, severityConfig } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { uploadIssuePhoto } from '@/utils/storage';
import { QRScanner } from './QRScanner';
import { LocationBadge } from '@/components/ui/location-badge';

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
  const [locationSource, setLocationSource] = useState<LocationSource>('manual');
  const [isLocationLocked, setIsLocationLocked] = useState(false);
  const [scannedDepartment, setScannedDepartment] = useState<Department | undefined>();
  const [issueType, setIssueType] = useState<IssueType | null>(null);
  const [severity, setSeverity] = useState<IssueSeverity>('medium');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleQRScan = (scannedLocation: string, department?: Department) => {
    setLocation(scannedLocation);
    setLocationSource('qr');
    setIsLocationLocked(true);
    setScannedDepartment(department);
    toast.success(`Location verified: ${scannedLocation}${department ? ` (${department.toUpperCase()})` : ''}`);
  };

  const handleManualLocationChange = (value: string) => {
    if (!isLocationLocked) {
      setLocation(value);
      setLocationSource('manual');
    }
  };

  const resetLocation = () => {
    setLocation('');
    setLocationSource('manual');
    setIsLocationLocked(false);
    setScannedDepartment(undefined);
  };

  const handleSubmit = async () => {
    if (!location || !issueType || !description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      let photoUrl: string | undefined;

      // Upload photo if selected
      if (photoFile) {
        setIsUploading(true);
        photoUrl = await uploadIssuePhoto(photoFile);
        setIsUploading(false);
      }

      await addIssue({
        location,
        locationSource,
        issueType,
        severity,
        description,
        isAnonymous,
        reporterId: isAnonymous ? undefined : user?.id,
        photoUrl,
        department: scannedDepartment,
      });

      toast.success('Issue reported successfully! 🎉');
      onOpenChange(false);
      
      // Reset form
      setLocation('');
      setLocationSource('manual');
      setIsLocationLocked(false);
      setScannedDepartment(undefined);
      setIssueType(null);
      setSeverity('medium');
      setDescription('');
      setIsAnonymous(false);
      setPhotoFile(null);
      setPhotoPreview(null);
    } catch (error) {
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  return (
    <>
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
              <div className="flex items-center justify-between">
                <Label htmlFor="location">Location *</Label>
                {location && <LocationBadge source={locationSource} />}
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    id="location"
                    value={location}
                    onChange={e => handleManualLocationChange(e.target.value)}
                    placeholder="Scan QR code or enter manually"
                    className={cn(
                      "flex-1",
                      isLocationLocked && "pr-10 bg-muted cursor-not-allowed"
                    )}
                    readOnly={isLocationLocked}
                  />
                  {isLocationLocked && (
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => setIsQRScannerOpen(true)} 
                  className="flex items-center gap-2"
                >
                  <QrCode className="h-4 w-4" />
                  <span className="hidden sm:inline">Scan QR</span>
                </Button>
                {isLocationLocked && (
                  <Button variant="ghost" size="icon" onClick={resetLocation}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {!isLocationLocked && location && locationSource === 'manual' && (
                <p className="text-xs text-muted-foreground">
                  💡 Tip: Scan the QR code at the location for verified reporting
                </p>
              )}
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
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              {photoPreview ? (
                <div className="relative">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  <button
                    onClick={removePhoto}
                    className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={cn(
                    'w-full flex items-center justify-center rounded-xl border-2 border-dashed p-6 transition-all cursor-pointer',
                    isDragging
                      ? 'border-accent bg-accent/10 scale-[1.02]'
                      : 'border-border hover:border-accent/50 hover:bg-muted/50'
                  )}
                >
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Upload className={cn('h-8 w-8 transition-transform', isDragging && 'scale-110 text-accent')} />
                    <span className="text-sm">{isDragging ? 'Drop image here' : 'Click or drag & drop to upload'}</span>
                    <span className="text-xs">Max 5MB</span>
                  </div>
                </button>
              )}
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
              <Button variant="accent" onClick={handleSubmit} className="px-8" disabled={isSubmitting || isUploading}>
                {isUploading ? 'Uploading...' : isSubmitting ? 'Submitting...' : 'Submit Report'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <QRScanner
        open={isQRScannerOpen}
        onOpenChange={setIsQRScannerOpen}
        onScan={handleQRScan}
      />
    </>
  );
}
