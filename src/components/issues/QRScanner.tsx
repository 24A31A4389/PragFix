import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    
    if (open) {
      // Delay to ensure the DOM element is ready
      const timer = setTimeout(() => {
        if (mounted && document.getElementById('qr-reader')) {
          startScanner();
        }
      }, 300);
      
      return () => {
        mounted = false;
        clearTimeout(timer);
        stopScanner();
      };
    }
    
    return () => {
      mounted = false;
      stopScanner();
    };
  }, [open]);

  const startScanner = async () => {
    if (!containerRef.current) return;

    setError(null);
    setIsScanning(true);

    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        () => {
          // QR code not found - this is normal during scanning
        }
      );
    } catch (err) {
      console.error('QR Scanner error:', err);
      setError('Unable to access camera. Please ensure camera permissions are granted.');
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
    }
    setIsScanning(false);
  };

  const handleScanSuccess = (decodedText: string) => {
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
  };

  const handleClose = () => {
    stopScanner();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" />
            Scan Location QR Code
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {error ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="rounded-full bg-destructive/10 p-4">
                <AlertCircle className="h-8 w-8 text-destructive" />
              </div>
              <p className="text-center text-sm text-muted-foreground">{error}</p>
              <Button variant="outline" onClick={startScanner}>
                Try Again
              </Button>
            </div>
          ) : (
            <>
              <div
                id="qr-reader"
                ref={containerRef}
                className={cn(
                  'relative overflow-hidden rounded-xl bg-muted',
                  isScanning ? 'min-h-[300px]' : 'h-[300px] flex items-center justify-center'
                )}
              >
                {!isScanning && (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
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
