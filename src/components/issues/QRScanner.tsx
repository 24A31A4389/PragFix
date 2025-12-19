import { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QRScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScan: (location: string) => void;
}

interface QRLocationData {
  location: string;
  building?: string;
  floor?: string;
  room?: string;
}

export function QRScanner({ open, onOpenChange, onScan }: QRScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'qr-reader-container';

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === 2) { // SCANNING state
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch (err) {
        console.error('Error stopping scanner:', err);
      } finally {
        scannerRef.current = null;
      }
    }
    setIsScanning(false);
  }, []);

  const handleScanSuccess = useCallback((decodedText: string) => {
    try {
      // Try to parse as JSON (for structured QR codes)
      const data: QRLocationData = JSON.parse(decodedText);
      const location = data.location || `${data.building || ''} ${data.floor || ''} ${data.room || ''}`.trim();
      
      if (location) {
        stopScanner();
        onScan(location);
        onOpenChange(false);
      }
    } catch {
      // If not JSON, treat as plain text location
      if (decodedText.trim()) {
        stopScanner();
        onScan(decodedText.trim());
        onOpenChange(false);
      }
    }
  }, [onScan, onOpenChange, stopScanner]);

  const startScanner = useCallback(async () => {
    const container = document.getElementById(scannerContainerId);
    if (!container) return;

    setError(null);

    try {
      // If a previous scanner instance exists, make sure it's fully cleaned up first.
      await stopScanner();
      setIsScanning(true);

      const scanner = new Html5Qrcode(scannerContainerId);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        handleScanSuccess,
        () => {
          // QR code not found - this is normal during scanning
        }
      );
    } catch (err) {
      console.error('QR Scanner error:', err);
      setError('Unable to access camera. Please ensure camera permissions are granted.');
      setIsScanning(false);
    }
  }, [handleScanSuccess, stopScanner]);

  useEffect(() => {
    if (open) {
      // Delay to ensure the DOM element is ready
      const timer = setTimeout(() => {
        if (document.getElementById(scannerContainerId)) {
          startScanner();
        }
      }, 500);
      
      return () => {
        clearTimeout(timer);
        stopScanner();
      };
    } else {
      stopScanner();
    }
  }, [open, startScanner, stopScanner]);

  const handleClose = () => {
    stopScanner();
    onOpenChange(false);
  };

  const handleRetry = () => {
    setError(null);
    startScanner();
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => (nextOpen ? onOpenChange(true) : handleClose())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" />
            Scan Location QR Code
          </DialogTitle>
          <DialogDescription>
            Point your camera at the QR code to auto-fill the location
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="rounded-full bg-destructive/10 p-4">
                <AlertCircle className="h-8 w-8 text-destructive" />
              </div>
              <p className="text-center text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" onClick={handleRetry}>
                Try Again
              </Button>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  'relative overflow-hidden rounded-xl bg-muted min-h-[300px]'
                )}
              >
                <div id={scannerContainerId} className="h-[300px] w-full" />

                {!isScanning && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <Camera className="h-12 w-12 animate-pulse" />
                    <span className="text-sm">Initializing camera...</span>
                  </div>
                )}
              </div>

              <p className="text-center text-sm text-muted-foreground">
                Point your camera at the QR code placed at the location
              </p>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={handleClose}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
