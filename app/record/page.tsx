"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function RecordInterviewPage() {
  const router = useRouter();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [chunks, setChunks] = useState<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const startRecording = async () => {
    setMessage(null);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;
    setChunks([]);

    mediaRecorder.ondataavailable = (e) => {
      setChunks((prev) => [...prev, e.data]);
    };

    mediaRecorder.onstop = async () => {
      const blob = new Blob(chunks, { type: "audio/webm" });
      const file = new File([blob], "recording.webm");

      const formData = new FormData();
      formData.append("file", file);

      setMessage("Uploading…");

      const res = await fetch("http://127.0.0.1:8001/upload", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!result?.id) {
        setMessage("Upload failed — no clone ID returned");
        return;
      }

      setMessage("Uploaded! Redirecting…");

      router.push(`/clone/${result.id}`);
    };

    mediaRecorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white gap-6">

      <h1 className="text-3xl font-bold">🎤 Record Interview</h1>

      {message && (
        <p className="text-sm opacity-80">{message}</p>
      )}

      {!recording && (
        <button
          onClick={startRecording}
          className="bg-blue-600 px-6 py-3 rounded-lg shadow hover:bg-blue-500"
        >
          ▶️ Start Recording
        </button>
      )}

      {recording && (
        <button
          onClick={stopRecording}
          className="bg-red-600 px-6 py-3 rounded-lg shadow hover:bg-red-500"
        >
          ⏹️ Stop Recording
        </button>
      )}

    </main>
  );
}
