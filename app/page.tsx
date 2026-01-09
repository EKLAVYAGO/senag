"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function RecordInterviewPage() {
  const router = useRouter();

  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = e => chunksRef.current.push(e.data);

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        uploadAudio(blob);
      };

      recorder.start();
      setRecording(true);
      setStatus("Recording… Speak normally.");
    } catch (err) {
      console.error(err);
      setStatus("Microphone access denied");
    }
  }

  function stopRecording() {
    if (!mediaRecorderRef.current) return;
    mediaRecorderRef.current.stop();
    setRecording(false);
    setStatus("Processing audio…");
  }

  async function uploadAudio(blob: Blob) {
    try {
      setLoading(true);

      // 🔹 IMPORTANT — backend expects field name = "file"
      const formData = new FormData();
      const file = new File([blob], "recording.webm", { type: "audio/webm" });
      formData.append("file", file);

      const res = await fetch("http://127.0.0.1:8001/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("Upload response:", data);

      if (!data?.id) {
        setStatus("Upload failed — no clone ID returned");
        setLoading(false);
        return;
      }

      setStatus("Interview saved — opening clone profile…");
      router.push(`/clone/${data.id}`);

    } catch (err) {
      console.error(err);
      setStatus("Upload failed. Check backend & retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex justify-center items-center bg-slate-100">
      <div className="bg-white shadow-xl rounded-xl p-8 max-w-lg w-full">

        <h1 className="text-2xl font-semibold mb-2">
          🎤 Record Interview Clone
        </h1>

        <p className="text-gray-600 mb-6">
          Speak for 20–40 seconds. Your AI-Clone profile will be generated.
        </p>

        <div className="border rounded-lg p-6 mb-6 bg-slate-50 text-center">

          {!recording && (
            <button
              onClick={startRecording}
              className="px-6 py-3 rounded-lg bg-blue-600 text-white font-medium"
            >
              Start Recording
            </button>
          )}

          {recording && (
            <button
              onClick={stopRecording}
              className="px-6 py-3 rounded-lg bg-red-600 text-white font-medium"
            >
              Stop Recording
            </button>
          )}

          <p className="mt-4 text-sm text-gray-700">{status}</p>

          {recording && (
            <div className="mt-4 animate-pulse text-blue-600 font-semibold">
              ● Recording…
            </div>
          )}
        </div>

        {audioUrl && (
          <div className="mb-6">
            <h2 className="text-sm mb-1 text-gray-500">Preview</h2>
            <audio controls src={audioUrl} className="w-full" />
          </div>
        )}

        {loading && (
          <div className="text-center text-blue-600 font-medium">
            Uploading & Generating Clone…
          </div>
        )}
      </div>
    </main>
  );
}
