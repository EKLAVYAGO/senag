"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/* =======================
   TYPES
======================= */

type Interview = {
  id: string;
  transcript: string;
  audio_file: string;
  score: {
    total: number;
    confidence: number;
    clarity: number;
    content: number;
  };
};

type Sentence = {
  text: string;
  start: number;
};

type Role = "frontend" | "backend" | "sales";

/* =======================
   ROLE BENCHMARKS
======================= */

const ROLE_PROFILES: Record<Role, number[]> = {
  frontend: [70, 85, 65, 75],
  backend: [60, 70, 90, 85],
  sales: [90, 80, 60, 75],
};

/* =======================
   PII MASKING
======================= */

function maskPII(text: string) {
  return text
    // emails
    .replace(
      /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
      "••••••"
    )
    // phone numbers
    .replace(/\b\d{10}\b/g, "••••••");
}

/* =======================
   PAGE
======================= */

export default function AdminPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<Role>("frontend");
  const [showPII, setShowPII] = useState(false);

  useEffect(() => {
    fetch("http://127.0.0.1:8001/admin")
      .then((res) => res.json())
      .then((data) => {
        setInterviews(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="p-10">Loading interviews…</p>;

  return (
    <main className="min-h-screen bg-slate-100 p-10 space-y-8">
      <h1 className="text-3xl font-bold">
        Interview Admin Dashboard
      </h1>

      {/* ROLE + PRIVACY */}
      <div className="flex gap-6 items-center">
        <div className="flex gap-3 items-center">
          <span className="font-semibold">Target Role:</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="border px-3 py-1 rounded"
          >
            <option value="frontend">Frontend Developer</option>
            <option value="backend">Backend Developer</option>
            <option value="sales">Sales / Business</option>
          </select>
        </div>

        <button
          onClick={() => {
            setShowPII(true);
            alert("Admin access logged. PII revealed.");
          }}
          className="text-sm bg-gray-800 text-white px-3 py-1 rounded"
        >
          🔒 View Private Data
        </button>
      </div>

      <div className="space-y-6">
        {interviews.map((interview) => (
          <InterviewCard
            key={interview.id}
            interview={interview}
            role={role}
            showPII={showPII}
          />
        ))}
      </div>
    </main>
  );
}

/* =======================
   CARD
======================= */

function InterviewCard({
  interview,
  role,
  showPII,
}: {
  interview: Interview;
  role: Role;
  showPII: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [sentences, setSentences] = useState<Sentence[]>([]);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const source = showPII
      ? interview.transcript
      : maskPII(interview.transcript);

    const parts = source
      .split(".")
      .map((s) => s.trim())
      .filter(Boolean);

    setSentences(
      parts.map((text, i) => ({
        text,
        start: i * 3,
      }))
    );
  }, [interview.transcript, showPII]);

  const onTimeUpdate = () => {
    if (!audioRef.current) return;
    const t = audioRef.current.currentTime;

    const index = sentences.findIndex(
      (s, i) =>
        t >= s.start &&
        (i === sentences.length - 1 || t < sentences[i + 1].start)
    );

    setActive(index);
  };

  const jump = (start: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, start - 2);
    audioRef.current.play();
  };

  const candidateValues = [
    interview.score.confidence,
    interview.score.clarity,
    interview.score.content,
    (interview.score.confidence + interview.score.clarity) / 2,
  ];

  return (
    <div className="bg-white rounded-xl shadow p-6 space-y-4">
      <div className="flex justify-between">
        <h2 className="font-semibold">
          Clone ID: {interview.id.slice(0, 8)}…
        </h2>
        <span className="font-bold text-blue-600">
          {interview.score.total} / 100
        </span>
      </div>

      <Radar
        candidate={candidateValues}
        benchmark={ROLE_PROFILES[role]}
      />

      <audio
        ref={audioRef}
        controls
        src={`http://127.0.0.1:8001/${interview.audio_file}`}
        onTimeUpdate={onTimeUpdate}
        className="w-full"
      />

      <div className="space-y-1 text-sm">
        {sentences.map((s, i) => (
          <p
            key={i}
            onClick={() => jump(s.start)}
            className={`cursor-pointer ${
              active === i
                ? "text-blue-600 font-semibold"
                : "text-gray-500"
            }`}
          >
            {s.text}.
          </p>
        ))}
      </div>

      <Link
        href={`/clone/${interview.id}`}
        className="text-sm text-blue-600 underline"
      >
        Open Full Clone →
      </Link>
    </div>
  );
}

/* =======================
   RADAR WITH LABELS
======================= */

function Radar({
  candidate,
  benchmark,
}: {
  candidate: number[];
  benchmark: number[];
}) {
  const labels = [
    "Confidence",
    "Communication",
    "Knowledge",
    "Personality",
  ];

  const size = 300;
  const center = size / 2;
  const radius = 90;

  const build = (values: number[]) =>
    values.map((v, i) => {
      const angle = (Math.PI * 2 * i) / values.length - Math.PI / 2;
      const r = (v / 100) * radius;
      return {
        x: center + r * Math.cos(angle),
        y: center + r * Math.sin(angle),
      };
    });

  const candidatePoints = build(candidate);
  const benchmarkPoints = build(benchmark);

  return (
    <svg width={size} height={size}>
      {labels.map((label, i) => {
        const angle = (Math.PI * 2 * i) / labels.length - Math.PI / 2;

        const x = center + radius * Math.cos(angle);
        const y = center + radius * Math.sin(angle);

        const lx = center + (radius + 28) * Math.cos(angle);
        const ly = center + (radius + 28) * Math.sin(angle);

        return (
          <g key={i}>
            <line
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#e5e7eb"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="12"
              fill="#374151"
              fontWeight="500"
            >
              {label}
            </text>
          </g>
        );
      })}

      {/* Ghost Benchmark */}
      <polygon
        points={benchmarkPoints.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="rgba(156,163,175,0.25)"
        stroke="#9ca3af"
        strokeWidth="2"
      />

      {/* Candidate */}
      <polygon
        points={candidatePoints.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="rgba(37,99,235,0.35)"
        stroke="#2563eb"
        strokeWidth="2"
      />
    </svg>
  );
}
