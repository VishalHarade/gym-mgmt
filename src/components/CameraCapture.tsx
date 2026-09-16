"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, Check, AlertCircle, User } from "lucide-react";

interface CameraCaptureProps {
  /** Called with a compressed JPEG data URL whenever a photo is captured or cleared (null). */
  onCapture: (dataUrl: string | null) => void;
  /** An existing photo to seed the preview with (e.g. when editing). */
  value?: string | null;
}

// Target size for the stored profile photo. Keeps the base64 payload small
// (~15-40KB) so it fits comfortably in a JSON request body and the DB.
const OUTPUT_SIZE = 360;
const JPEG_QUALITY = 0.75;

export default function CameraCapture({ onCapture, value }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isLive, setIsLive] = useState(false);
  const [photo, setPhoto] = useState<string | null>(value ?? null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsLive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setErrorMsg(null);
    setStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setPhoto(null);
      onCapture(null);
      // Mount the <video> first; the effect below attaches the stream once it exists.
      setIsLive(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.name === "NotAllowedError"
            ? "Camera permission denied. Please allow camera access and try again."
            : err.name === "NotFoundError"
            ? "No camera was found on this device."
            : err.message
          : "Unable to access the camera.";
      setErrorMsg(message);
      setIsLive(false);
    } finally {
      setStarting(false);
    }
  }, [onCapture]);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Center-crop the video frame to a square, then scale down to OUTPUT_SIZE.
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return;
    const side = Math.min(vw, vh);
    const sx = (vw - side) / 2;
    const sy = (vh - side) / 2;

    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    setPhoto(dataUrl);
    onCapture(dataUrl);
    stopStream();
  }, [onCapture, stopStream]);

  const retake = useCallback(() => {
    setPhoto(null);
    onCapture(null);
    startCamera();
  }, [onCapture, startCamera]);

  // Attach the media stream once the <video> element is actually mounted.
  // (The <video> only renders after isLive flips to true, so we can't set
  // srcObject inside startCamera — the ref would still be null there.)
  useEffect(() => {
    if (isLive && videoRef.current && streamRef.current) {
      const video = videoRef.current;
      video.srcObject = streamRef.current;
      video.play().catch(() => {
        /* autoplay can reject if interrupted; the muted/playsInline video still shows */
      });
    }
  }, [isLive]);

  // Stop the camera when the component unmounts.
  useEffect(() => {
    return () => stopStream();
  }, [stopStream]);

  return (
    <div className="w-full">
      <div className="relative w-full aspect-square max-w-[280px] mx-auto bg-zinc-950 rounded-2xl border-2 border-zinc-800 overflow-hidden flex items-center justify-center shadow-inner">
        {/* Captured photo preview */}
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Captured member portrait" className="w-full h-full object-cover" />
        ) : isLive ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover [transform:scaleX(-1)]"
            />
            {/* Face guide ring */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-[62%] h-[62%] rounded-full border-2 border-dashed border-blue-500/70 shadow-[0_0_20px_rgba(59,130,246,0.25)]" />
            </div>
          </>
        ) : errorMsg ? (
          <div className="flex flex-col items-center justify-center text-center p-5 text-zinc-400">
            <AlertCircle className="w-10 h-10 mb-3 text-red-500" />
            <p className="text-xs text-red-400 leading-relaxed">{errorMsg}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-5 text-zinc-500">
            <User className="w-14 h-14 mb-3 text-zinc-700" />
            <p className="text-xs font-semibold text-zinc-400">No photo captured</p>
            <p className="text-[11px] text-zinc-600 mt-1">
              Start the camera and capture the member&apos;s portrait
            </p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="mt-4 flex justify-center gap-2">
        {photo ? (
          <button
            type="button"
            onClick={retake}
            className="flex items-center gap-2 py-2.5 px-5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-semibold transition-all cursor-pointer hover:scale-[1.02]"
          >
            <RefreshCw className="w-4 h-4" />
            Retake
          </button>
        ) : isLive ? (
          <button
            type="button"
            onClick={capture}
            className="flex items-center gap-2 py-2.5 px-6 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-bold transition-all cursor-pointer hover:scale-[1.02] shadow-md shadow-green-600/20"
          >
            <Check className="w-4 h-4" />
            Capture Photo
          </button>
        ) : (
          <button
            type="button"
            onClick={startCamera}
            disabled={starting}
            className="flex items-center gap-2 py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-all cursor-pointer hover:scale-[1.02] shadow-md shadow-blue-600/20 disabled:opacity-50"
          >
            {starting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Camera className="w-4 h-4" />
            )}
            {errorMsg ? "Retry Camera" : "Start Camera"}
          </button>
        )}
      </div>
    </div>
  );
}
