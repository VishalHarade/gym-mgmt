"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, CheckCircle2, LoaderCircle, ScanFace } from "lucide-react";

interface FaceVerificationProps {
  memberName: string;
  photo: string;
  onVerified: () => Promise<void> | void;
  onCancel: () => void;
}

export default function FaceVerification({ memberName, photo, onVerified, onCancel }: FaceVerificationProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanInProgressRef = useRef(false);
  const matchedRef = useRef(false);
  const referenceDescriptorRef = useRef<Float32Array | null>(null);
  const onVerifiedRef = useRef(onVerified);
  const [cameraReady, setCameraReady] = useState(false);
  const [status, setStatus] = useState("Loading face verification models...");
  const [error, setError] = useState("");
  const [matchFound, setMatchFound] = useState(false);

  useEffect(() => {
    onVerifiedRef.current = onVerified;
  }, [onVerified]);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const faceapi = await import("@vladmandic/face-api");
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
          faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
        ]);
        if (!active) return;

        const referenceImage = new Image();
        referenceImage.src = photo;
        await referenceImage.decode();
        const referenceFaces = await faceapi.detectAllFaces(
          referenceImage,
          new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })
        ).withFaceLandmarks().withFaceDescriptors();
        if (referenceFaces.length !== 1) {
          throw new Error("The registration photo must show one clear face. Ask staff to update the photo.");
        }
        referenceDescriptorRef.current = referenceFaces[0].descriptor;

        setStatus("Allow camera access to verify the member.");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 640 } },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) throw new Error("Camera preview could not be started.");
        video.srcObject = stream;
        await video.play();
        if (active) {
          setCameraReady(true);
          setStatus("Center your face in the frame, then verify.");
        }
      } catch (cause) {
        if (!active) return;
        const cameraError = cause instanceof Error ? cause : new Error("Unable to start face verification.");
        setError(cameraError.name === "NotAllowedError"
          ? "Camera permission is required for face verification."
          : cameraError.message);
      }
    };

    initialize();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [photo]);

  useEffect(() => {
    if (!cameraReady || matchFound) return;
    let active = true;

    const verifyFrame = async () => {
      const video = videoRef.current;
      const referenceDescriptor = referenceDescriptorRef.current;
      if (!active || !video || !referenceDescriptor || video.readyState < 2 || scanInProgressRef.current || matchedRef.current) return;
      scanInProgressRef.current = true;

      try {
        const faceapi = await import("@vladmandic/face-api");
        const liveFaces = await faceapi.detectAllFaces(
          video,
          new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })
        ).withFaceLandmarks().withFaceDescriptors();
        if (!active) return;

        if (liveFaces.length === 0) {
          setStatus("Waiting for the member to face the camera...");
          return;
        }
        if (liveFaces.length !== 1) {
          setStatus("Only one person should be in the camera frame.");
          return;
        }

        setError("");
        setStatus("Face detected. Matching...");
        const distance = faceapi.euclideanDistance(referenceDescriptor, liveFaces[0].descriptor);
        if (distance > 0.5) {
          setStatus("Face does not match. Adjust your position or ask staff for help.");
          return;
        }

        matchedRef.current = true;
        setMatchFound(true);
        setStatus("Face matched. Recording attendance...");
        await onVerifiedRef.current();
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Face verification failed. Please try again.");
          setStatus("");
        }
      } finally {
        scanInProgressRef.current = false;
      }
    };

    const initialCheck = window.setTimeout(() => void verifyFrame(), 250);
    const interval = window.setInterval(() => void verifyFrame(), 1200);
    return () => {
      active = false;
      window.clearTimeout(initialCheck);
      window.clearInterval(interval);
    };
  }, [cameraReady, matchFound, photo]);

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden border border-zinc-700 bg-black">
        <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover [transform:scaleX(-1)]" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className={`h-[68%] aspect-[3/4] rounded-[48%] border-2 ${matchFound ? "border-emerald-400" : "border-white/60"}`} />
        </div>
        {!cameraReady && !error && <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/80"><LoaderCircle className="h-6 w-6 animate-spin text-emerald-400" /></div>}
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-black/70 px-2 py-1 text-xs text-zinc-200"><Camera className="h-3.5 w-3.5" /> Live camera</span>
      </div>

      <p className="text-xs font-medium text-zinc-300">Verifying {memberName}</p>

      {error ? (
        <p role="alert" className="flex items-start gap-2 text-sm text-rose-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>
      ) : (
        <p role="status" className={`flex items-start gap-2 text-sm ${matchFound ? "text-emerald-300" : "text-zinc-400"}`}>
          {matchFound ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <ScanFace className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />}
          {status}
        </p>
      )}

      <button onClick={onCancel} className="w-full rounded-md border border-zinc-700 px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800">Cancel</button>
      <p className="text-center text-[11px] leading-5 text-zinc-500">Face comparison runs on this device. The live camera frame and face template are not uploaded or stored.</p>
    </div>
  );
}