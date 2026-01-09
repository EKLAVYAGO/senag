"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ClonePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [clone, setClone] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadClone() {
      if (!id) return;

      const res = await fetch(`http://127.0.0.1:8001/clone/${id}`);
      const data = await res.json();

      setClone(data);
      setLoading(false);
    }

    loadClone();
  }, [id]);

  if (!id) {
    return (
      <main className="p-10">
        <p>❌ No clone ID found in route.</p>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="p-10">
        <p>Loading clone profile…</p>
      </main>
    );
  }

  if (!clone || clone.error) {
    return (
      <main className="p-10">
        <p>❌ Clone not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-10 space-y-6">
      <h1 className="text-2xl font-bold">🧬 Clone Profile</h1>

      <p className="text-gray-600">
        Clone ID: <b>{id}</b>
      </p>

      <div className="bg-white p-5 rounded shadow">
        <h2 className="font-semibold mb-2">Transcript</h2>
        <p className="text-sm text-gray-700 whitespace-pre-line">
          {clone.transcript || "No transcript available"}
        </p>
      </div>

      <div className="bg-white p-5 rounded shadow">
        <h2 className="font-semibold mb-2">Scores</h2>
        <pre className="text-sm">{JSON.stringify(clone.score, null, 2)}</pre>
      </div>

      <button
        onClick={() => router.push(`/clone/${id}/chat`)}
        className="px-5 py-2 bg-blue-600 text-white rounded"
      >
        💬 Open AI Clone Q&A
      </button>
    </main>
  );
}
