"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

export default function CloneChatPage() {
  const params = useParams();
  const id = params?.id as string | undefined;

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function askClone() {
    if (!id) {
      setError("Clone ID not available.");
      return;
    }
    if (!question.trim()) {
      setError("Please type a question first.");
      return;
    }

    setLoading(true);
    setAnswer(null);
    setError(null);

    try {
      const res = await fetch(`http://127.0.0.1:8001/clone/${id}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`API error ${res.status}: ${txt}`);
      }

      const data = await res.json();
      setAnswer(data.answer ?? "No answer returned");
    } catch (err: any) {
      console.error("askClone error:", err);
      setError(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 p-10">
      <h1 className="text-2xl font-bold mb-3">🧠 Ask the AI Clone</h1>

      {!id && (
        <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded">
          Clone ID not found in the route. Open a clone page like{" "}
          <code>/clone/&lt;id&gt;/chat</code>.
        </div>
      )}

      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask a question…"
        className="w-full p-3 border rounded mb-4"
        rows={4}
      />

      <div className="flex gap-3 items-center">
        <button
          onClick={askClone}
          disabled={loading || !id}
          className="px-5 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          Ask
        </button>

        {loading && <div className="text-sm text-gray-600">Thinking…</div>}
      </div>

      {error && (
        <div className="mt-4 text-red-700 bg-red-100 p-3 rounded">{error}</div>
      )}

      {answer && (
        <div className="mt-6 p-4 bg-white rounded shadow">
          <h2 className="font-semibold mb-2">Clone Response:</h2>
          <p>{answer}</p>
        </div>
      )}
    </main>
  );
}
