"use client";

type Props = {
  score: {
    confidence: number;
    clarity: number;
    content: number;
  };
};

export default function MindsetRadar({ score }: Props) {
  const traits = [
    { label: "Confidence", value: score.confidence },
    { label: "Clarity", value: score.clarity },
    { label: "Content", value: score.content },
    { label: "Communication", value: score.confidence },
    { label: "Structure", value: (score.confidence + score.clarity) / 2 },
  ];

  const center = 150;
  const radius = 100;

  const points = traits.map((t, i) => {
    const angle = (Math.PI * 2 * i) / traits.length - Math.PI / 2;
    const r = (t.value / 100) * radius;

    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
      labelX: center + (radius + 18) * Math.cos(angle),
      labelY: center + (radius + 18) * Math.sin(angle),
      label: t.label,
    };
  });

  const polygonPoints = points.map(p => `${p.x},${p.y}`).join(" ");

  return (
    <div className="mt-8">
      <h2 className="text-lg font-semibold mb-4">Mindset Radar</h2>

      <svg width={300} height={300}>
        {points.map((p, i) => (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={p.labelX}
            y2={p.labelY}
            stroke="#e5e7eb"
          />
        ))}

        <polygon
          points={polygonPoints}
          fill="rgba(37, 99, 235, 0.25)"
          stroke="#2563eb"
          strokeWidth="2"
        />

        {points.map((p, i) => (
          <text
            key={i}
            x={p.labelX}
            y={p.labelY}
            fontSize="10"
            textAnchor="middle"
            fill="#374151"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
