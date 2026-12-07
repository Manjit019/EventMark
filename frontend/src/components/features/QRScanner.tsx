import { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Icon } from "@iconify/react";

interface QRScannerProps {
  onScan: (token: string) => void;
  active: boolean;
}

export function QRScanner({ onScan, active }: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = "qr-scanner-container";

  useEffect(() => {
    if (!active) return;

    const scanner = new Html5Qrcode(containerId);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          try {
            const parsed = JSON.parse(decoded);
            if (parsed.token) onScan(parsed.token);
          } catch {
            onScan(decoded);
          }
        },
        () => {}
      )
      .catch(() => {});

    return () => {
      if(scanner.isScanning){
        scanner.stop().catch((e) => {
          console.error("Failed to stop scanner", e);
        });
      }
    };
  }, [active, onScan]);

  return (
    <div className="relative">
      <div id={containerId} className="w-full overflow-hidden rounded-xl" />
      {!active && (
        <div className="flex h-64 w-full items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50">
          <div className="text-center">
            <Icon
              icon="solar:camera-bold"
              className="mx-auto h-10 w-10 text-gray-300"
            />
            <p className="mt-2 text-sm text-gray-400">Camera is off</p>
          </div>
        </div>
      )}
    </div>
  );
}