"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Download, Printer, X } from "lucide-react";

interface QRViewerProps {
  memberId: string;
  memberName: string;
  memberPhone: string;
  memberPhoto?: string | null;
  onClose?: () => void;
}

export default function QRViewer({
  memberId,
  memberName,
  memberPhone,
  memberPhoto,
  onClose,
}: QRViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const qrValue = `gym_mgmt_member:${memberId}:${memberPhone}`;

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        qrValue,
        {
          width: 250,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        },
        (error) => {
          if (error) console.error("QR Code generation error:", error);
        }
      );
    }
  }, [qrValue]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `QR_${memberName.replace(/\s+/g, "_")}.png`;
    link.href = url;
    link.click();
  };

  const handlePrint = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    const windowContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Print QR Code - ${memberName}</title>
        <style>
          body {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            font-family: sans-serif;
            margin: 0;
            background-color: #fff;
          }
          .card {
            border: 2px solid #ccc;
            border-radius: 12px;
            padding: 24px;
            text-align: center;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          }
          h1 { margin: 0 0 8px 0; font-size: 24px; color: #111; }
          p { margin: 4px 0; color: #555; font-size: 16px; }
          .qr { margin-top: 16px; width: 250px; height: 250px; }
          .avatar { width: 90px; height: 90px; border-radius: 50%; object-fit: cover; border: 2px solid #ccc; margin-bottom: 12px; }
        </style>
      </head>
      <body>
        <div class="card">
          ${memberPhoto ? `<img class="avatar" src="${memberPhoto}" />` : ""}
          <h1>${memberName}</h1>
          <p>Phone: ${memberPhone}</p>
          <p>Gym Membership Card</p>
          <img class="qr" src="${url}" />
        </div>
        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() {
              window.close();
            }
          }
        </script>
      </body>
      </html>
    `;
    const printWindow = window.open("", "", "width=600,height=600");
    if (printWindow) {
      printWindow.document.write(windowContent);
      printWindow.document.close();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl max-w-sm w-full mx-auto relative">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {memberPhoto && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={memberPhoto}
          alt={memberName}
          className="w-20 h-20 rounded-full object-cover border-2 border-zinc-200 dark:border-zinc-700 shadow-md mb-3"
        />
      )}

      <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 text-center mb-1">
        {memberName}
      </h3>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">{memberPhone}</p>

      <div className="bg-white p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 shadow-inner flex items-center justify-center mb-6">
        <canvas ref={canvasRef} />
      </div>

      <div className="flex gap-3 w-full">
        <button
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-sm font-semibold transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
        >
          <Download className="w-4 h-4" />
          Download
        </button>
        <button
          onClick={handlePrint}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
        >
          <Printer className="w-4 h-4" />
          Print Code
        </button>
      </div>
      <Link
        href={`/upgrade?memberId=${encodeURIComponent(memberId)}&phone=${encodeURIComponent(memberPhone)}`}
        className="mt-4 text-center text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
      >
        Upgrade or renew membership
      </Link>
    </div>
  );
}
