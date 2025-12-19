import { QrCode, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';

type LocationSource = 'qr' | 'manual';

interface LocationBadgeProps {
  source: LocationSource;
  className?: string;
}

export function LocationBadge({ source, className }: LocationBadgeProps) {
  const isQR = source === 'qr';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        isQR
          ? 'bg-success/10 text-success'
          : 'bg-warning/10 text-warning',
        className
      )}
    >
      {isQR ? (
        <>
          <QrCode className="h-3 w-3" />
          <span>QR-verified</span>
        </>
      ) : (
        <>
          <PenLine className="h-3 w-3" />
          <span>Manual</span>
        </>
      )}
    </span>
  );
}
