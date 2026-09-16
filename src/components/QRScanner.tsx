"use client";

import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, AlertCircle } from "lucide-react";

interface QRScannerProps {
  onScan: (data: string) => void;
  isScanning: boolean;
}

// Ignore repeated detections of the same QR code within this window (ms).
// html5-qrcode fires the success callback on every decoded frame (~10/sec),
// so without this a single scan would toggle a member in/out many times.
const SCAN_COOLDOWN_MS = 6000;
// After an accepted scan, freeze the camera briefly so a card held in front of
// the lens can't be re-read. The frozen frame also gives the operator clear
// "scanned" feedback.
const SCAN_PAUSE_MS = 2500;

// html5-qrcode scanner states (from Html5QrcodeScannerState enum).
const STATE_PAUSED = 3;

export default function QRScanner({ onScan, isScanning }: QRScannerProps) {
  const [hasCamera, setHasCamera] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(false);
  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const lastScanRef = useRef<{ text: string; time: number }>({ text: "", time: 0 });

  const startScanner = async () => {
    try {
      setErrorMsg(null);
      // Wait for element to be mounted in DOM
      const element = document.getElementById("scanner-video-container");
      if (!element) {
        setTimeout(startScanner, 100);
        return;
      }

      const devices = await Html5Qrcode.getCameras();
      if (devices && devices.length > 0) {
        setHasCamera(true);
        const html5Qrcode = new Html5Qrcode("scanner-video-container");
        html5QrcodeRef.current = html5Qrcode;

        await html5Qrcode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: (width, height) => {
              const size = Math.min(width, height) * 0.7;
              return { width: size, height: size };
            },
          },
          (decodedText) => {
            // Debounce repeated detections of the same code so one scan = one action.
            const now = Date.now();
            const last = lastScanRef.current;
            if (decodedText === last.text && now - last.time < SCAN_COOLDOWN_MS) {
              return;
            }
            lastScanRef.current = { text: decodedText, time: now };
            onScan(decodedText);

            // Freeze the scanner momentarily so a held card can't re-trigger.
            const scanner = html5QrcodeRef.current;
            if (scanner) {
              try {
                scanner.pause(true);
                setTimeout(() => {
                  const s = html5QrcodeRef.current;
                  try {
                    if (s && typeof s.getState === "function" && s.getState() === STATE_PAUSED) {
                      s.resume();
                    }
                  } catch {
                    // scanner may have been stopped in the meantime; ignore
                  }
                }, SCAN_PAUSE_MS);
              } catch {
                // pause is only valid while scanning; ignore otherwise
              }
            }
          },
          () => {
            // silent fail for individual frame analysis failures
          }
        );
        setIsActive(true);
      } else {
        setHasCamera(false);
        setErrorMsg("No cameras found on this device.");
      }
    } catch (err: any) {
      console.error("Error starting scanner:", err);
      setErrorMsg(err.message || "Failed to access camera. Please grant permissions.");
      setHasCamera(false);
      setIsActive(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrcodeRef.current) {
      try {
        if (html5QrcodeRef.current.isScanning) {
          await html5QrcodeRef.current.stop();
        }
      } catch (err) {
        console.error("Error stopping scanner:", err);
      } finally {
        html5QrcodeRef.current = null;
      }
    }
    setIsActive(false);
  };

  useEffect(() => {
    if (isScanning && !isActive) {
      startScanner();
    } else if (!isScanning && isActive) {
      stopScanner();
    }

    return () => {
      if (html5QrcodeRef.current) {
        const scanner = html5QrcodeRef.current;
        if (scanner.isScanning) {
          scanner.stop().catch((e) => console.log("Cleanup scanner error", e));
        }
      }
    };
  }, [isScanning]);

  return (
    <div className="w-full flex flex-col items-center">
      <style>{`
        @keyframes scan-laser {
          0%, 100% { top: 0%; opacity: 0.8; }
          50% { top: 100%; opacity: 0.8; }
        }
        .laser-line {
          animation: scan-laser 2s linear infinite;
        }
      `}</style>

      <div className="relative w-full max-w-sm aspect-square bg-zinc-950 dark:bg-black rounded-2xl border-2 border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-inner flex items-center justify-center">
        {/* Scanner container for video element */}
        <div id="scanner-video-container" className="w-full h-full object-cover" />

        {/* Scanning Overlay */}
        {isActive && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-10">
            {/* Glowing borders */}
            <div className="w-[70%] h-[70%] border-2 border-dashed border-blue-500 rounded-xl relative shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              {/* Scan laser animation */}
              <div className="absolute left-0 right-0 h-[2px] bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)] laser-line" />
            </div>
            <p className="absolute bottom-6 text-xs text-white bg-zinc-900/80 px-3 py-1 rounded-full backdrop-blur-sm tracking-wide">
              Scanning for QR Code...
            </p>
          </div>
        )}

        {/* State messages */}
        {!isActive && !errorMsg && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 p-6 text-center z-20 bg-zinc-950/80">
            <Camera className="w-12 h-12 mb-3 text-zinc-500 animate-pulse" />
            <p className="text-sm font-semibold mb-1 text-zinc-300">Camera is ready</p>
            <p className="text-xs text-zinc-500">Click start scan to activate the reader</p>
          </div>
        )}

        {errorMsg && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 p-6 text-center bg-zinc-900/90 z-20">
            <AlertCircle className="w-12 h-12 mb-3 text-red-500" />
            <p className="text-sm font-semibold mb-1 text-zinc-100">Camera Error</p>
            <p className="text-xs text-red-400 leading-relaxed">{errorMsg}</p>
          </div>
        )}
      </div>

      <div className="mt-4 w-full max-w-sm flex justify-center">
        {isActive ? (
          <button
            onClick={stopScanner}
            className="flex items-center gap-2 py-2.5 px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition-all cursor-pointer hover:scale-[1.02] shadow-md"
          >
            <CameraOff className="w-4 h-4" />
            Stop Camera
          </button>
        ) : (
          <button
            onClick={startScanner}
            className="flex items-center gap-2 py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all cursor-pointer hover:scale-[1.02] shadow-md"
          >
            <Camera className="w-4 h-4" />
            Start Scanner
          </button>
        )}
      </div>
    </div>
  );
}
