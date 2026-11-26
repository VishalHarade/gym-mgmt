"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, CheckCircle2, LoaderCircle, ScanFace } from "lucide-react";

interface FaceMember {
  id: string;
  name: string;
  photo: string;
}

interface FaceProfile extends FaceMember {
  descriptor: Float32Array;
}

interface FaceIdentificationProps {
  onIdentified: (memberId: string) => Promise<void> | void;
}

export default function FaceIdentification({ onIdentified }: FaceIdentificationProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const profilesRef = useRef<FaceProfile[]>([]);
  const scanInProgressRef = useRef(false);
  const completedRef = useRef(false);
  const noFaceSinceRef = useRef<number | null>(null);
  const onIdentifiedRef = useRef(onIdentified);
  const [cameraReady, setCameraReady] = useState(false);
  const [profileCount, setProfileCount] = useState(0);
  const [preparing, setPreparing] = useState(true);
  const [matching, setMatching] = useState(false);
  const [complete, setComplete] = useState(false);
  const [status, setStatus] = useState("Loading consented face profiles...");
  const [error, setError] = useState("");

  useEffect(() => {
    onIdentifiedRef.current = onIdentified;
  }, [onIdentified]);

  useEffect(() => {
    let active = true;
    const faceApiPromise = import("@vladmandic/face-api");

    fetch("/api/attendance/face-members", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (response.status === 401) {
          throw new Error("Admin sign-in is required for Face Check-in. QR Check-in is still available.");
        }
        if (!response.ok) throw new Error(result.error || "Unable to load face profiles.");
        return result.members as FaceMember[];
      })
      .then(async (members) => {
        const faceapi = await faceApiPromise;
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
          faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
        ]);
        if (!active) return;

        if (members.length === 0) {
          setPreparing(false);
          setStatus("No members have opted in to face check-in yet. Use QR Check-in instead.");
          return;
        }

        const detectorOptions = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
        const profiles: FaceProfile[] = [];
        for (const [index, member] of members.entries()) {
          if (!active) return;
          setStatus(`Preparing face profiles ${index + 1} of ${members.length}...`);
          try {
            const image = new Image();
            image.src = member.photo;
            await image.decode();
            const faces = await faceapi.detectAllFaces(image, detectorOptions).withFaceLandmarks().withFaceDescriptors();
            if (faces.length === 1) {
              profiles.push({ ...member, descriptor: faces[0].descriptor });
            }
          } catch {
            // Skip unreadable or unsuitable registration photos.
          }
        }
        if (!active) return;
        profilesRef.current = profiles;
        setProfileCount(profiles.length);
        setPreparing(false);

        if (profiles.length === 0) {
          setStatus("No clear face photos are available. Ask staff to update a member photo or use QR Check-in.");
          return;
        }

        setStatus(`Ready to identify among ${profiles.length} enrolled members.`);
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
        if (active) setCameraReady(true);
      })
      .catch((cause) => {
        if (!active) return;
        setPreparing(false);
        setError(cause instanceof Error ? cause.message : "Face check-in is unavailable.");
      });

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      profilesRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!cameraReady || profileCount === 0) return;
    let active = true;

    const scanFrame = async () => {
      const video = videoRef.current;
      if (!active || !video || video.readyState < 2 || scanInProgressRef.current) return;
      scanInProgressRef.current = true;

      try {
        const faceapi = await import("@vladmandic/face-api");
        const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
        const liveFaces = await faceapi.detectAllFaces(video, options).withFaceLandmarks().withFaceDescriptors();
        if (!active) return;

        if (completedRef.current) {
          if (liveFaces.length > 0) {
            noFaceSinceRef.current = null;
          } else if (noFaceSinceRef.current === null) {
            noFaceSinceRef.current = Date.now();
          } else if (Date.now() - noFaceSinceRef.current >= 4000) {
            completedRef.current = false;
            noFaceSinceRef.current = null;
            setComplete(false);
            setStatus("Face check is active. Center your face in the frame.");
          }
          return;
        }

        if (liveFaces.length === 0) {
          setMatching(false);
          setStatus("Face check is active. Center your face in the frame.");
          return;
        }
        if (liveFaces.length !== 1) {
          setStatus("Only one person should be in the camera frame.");
          return;
        }

        setMatching(true);
        setError("");
        setStatus("Face detected. Matching...");
        let bestProfile: FaceProfile | null = null;
        let bestDistance = Number.POSITIVE_INFINITY;
        let secondDistance = Number.POSITIVE_INFINITY;
        for (const profile of profilesRef.current) {
          const distance = faceapi.euclideanDistance(profile.descriptor, liveFaces[0].descriptor);
          if (distance < bestDistance) {
            secondDistance = bestDistance;
            bestDistance = distance;
            bestProfile = profile;
          } else if (distance < secondDistance) {
            secondDistance = distance;
          }
        }

        if (!bestProfile || bestDistance > 0.5 || secondDistance - bestDistance < 0.04) {
          setStatus(bestProfile && bestDistance <= 0.5
            ? "Face match is uncertain. Use QR Check-in or ask staff for help."
            : "No face match found. Use QR Check-in or ask staff for help.");
          return;
        }

        completedRef.current = true;
        noFaceSinceRef.current = null;
        setComplete(true);
        setStatus(`Face matched: ${bestProfile.name}. Recording attendance...`);
        await onIdentifiedRef.current(bestProfile.id);
        if (active) setStatus(`Face matched: ${bestProfile.name}. Move out of frame for the next check-in.`);
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Face matching failed. Please try again.");
          setStatus("");
        }
      } finally {
        scanInProgressRef.current = false;
        if (active) setMatching(false);
      }
    };

    const interval = window.setInterval(() => void scanFrame(), 1200);
    void scanFrame();
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [cameraReady, profileCount]);

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="relative aspect-[4/3] overflow-hidden border border-zinc-700 bg-black">
        <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover [transform:scaleX(-1)]" />
        {cameraReady && <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><div className="h-[68%] aspect-[3/4] rounded-[48%] border-2 border-emerald-300/80" /></div>}
        {(preparing || (profileCount > 0 && !cameraReady)) && !error && <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/85 p-6 text-center"><div><LoaderCircle className="mx-auto mb-3 h-6 w-6 animate-spin text-emerald-400" /><p className="text-sm text-zinc-200">{status}</p></div></div>}
        {!preparing && profileCount === 0 && !error && <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 p-6 text-center"><ScanFace className="mb-3 h-8 w-8 text-zinc-500" /><p className="text-sm text-zinc-300">{status}</p></div>}
        {cameraReady && <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 bg-black/70 px-2 py-1 text-xs text-zinc-200"><Camera className="h-3.5 w-3.5" /> Live camera</span>}
      </div>

      {error ? <p role="alert" className="flex items-start gap-2 text-sm text-rose-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p> : <p role="status" className="flex items-start gap-2 text-sm text-zinc-300">{matching ? <LoaderCircle className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-emerald-400" /> : complete ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <ScanFace className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />}{status}</p>}
      <p className="text-center text-[11px] leading-5 text-zinc-500">Only members who opted in are checked. Matching runs on this device; live frames and face templates are not saved.</p>
    </div>
  );
}