import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface ScorePoint {
  date: number;
  score: number;
  scanId: string;
  findingsCount?: number;
}

interface RiskTimelineProps {
  history: ScorePoint[];
  compact?: boolean;
}

export function RiskTimeline({ history, compact = false }: RiskTimelineProps) {
  if (history.length === 0) {
    return (
      <div className="glass-card rounded-xl border p-8 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/60 mx-auto">
          <TrendingUp className="h-6 w-6 text-muted-foreground/50" />
        </div>
        <p className="text-sm text-muted-foreground">
          No score history yet. Run a scan to start tracking.
        </p>
      </div>
    );
  }

  const sorted = [...history].sort((a, b) => a.date - b.date);
  const minScore = Math.min(...sorted.map((s) => s.score));
  const maxScore = Math.max(...sorted.map((s) => s.score));
  const range = Math.max(maxScore - minScore, 10);
  const padding = range * 0.15;

  const chartMin = Math.max(0, minScore - padding);
  const chartMax = Math.min(100, maxScore + padding);
  const chartRange = chartMax - chartMin;

  const width = compact ? 400 : 600;
  const height = compact ? 140 : 200;
  const paddingX = 20;
  const paddingY = 16;
  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  const points = sorted.map((s, i) => ({
    x: paddingX + (i / Math.max(sorted.length - 1, 1)) * chartW,
    y: paddingY + (1 - (s.score - chartMin) / chartRange) * chartH,
    ...s,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${paddingY + chartH} L ${points[0].x} ${paddingY + chartH} Z`;

  const firstScore = sorted[0].score;
  const lastScore = sorted[sorted.length - 1].score;
  const scoreDiff = lastScore - firstScore;
  const TrendIcon = scoreDiff > 0 ? TrendingUp : scoreDiff < 0 ? TrendingDown : Minus;
  const trendColor = scoreDiff > 0 ? "text-green-600" : scoreDiff < 0 ? "text-red-600" : "text-muted-foreground";

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  const formatFullDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getScoreColor = (s: number) => {
    if (s >= 80) return "oklch(0.45 0.12 155)";
    if (s >= 60) return "oklch(0.6 0.1 100)";
    if (s >= 40) return "oklch(0.65 0.12 80)";
    return "oklch(0.577 0.185 27.325)";
  };

  return (
    <div className="space-y-5">
      {/* Summary header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="text-3xl font-light tracking-tight tabular-nums text-foreground">
            {lastScore}
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-muted-foreground">Current Score</span>
            <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              <TrendIcon className="h-4 w-4" />
              {scoreDiff > 0 ? "+" : ""}
              {scoreDiff}
              <span className="text-xs text-muted-foreground font-normal">
                from {sorted.length} scan{sorted.length !== 1 ? "s" : ""}
              </span>
            </span>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{sorted.length}</span> data points
        </div>
      </div>

      {/* Chart */}
      <div className="glass-card rounded-xl border p-5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = paddingY + ratio * chartH;
            const label = Math.round(chartMax - ratio * chartRange);
            return (
              <g key={ratio}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={paddingX + chartW}
                  y2={y}
                  stroke="oklch(0.9 0.005 274.56)"
                  strokeWidth="1"
                />
                <text
                  x={paddingX - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="text-[10px] fill-muted-foreground/60 font-mono"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          <motion.path
            d={areaPath}
            fill={getScoreColor(lastScore) + "10"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          />

          {/* Line */}
          <motion.path
            d={linePath}
            fill="none"
            stroke={getScoreColor(lastScore)}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />

          {/* Data points */}
          {points.map((p, i) => (
            <motion.g
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.08, duration: 0.3 }}
            >
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="white"
                stroke={getScoreColor(p.score)}
                strokeWidth="2"
                className="drop-shadow-sm"
              />
              <title>{`${p.score} — ${formatFullDate(p.date)}${p.findingsCount ? `, ${p.findingsCount} findings` : ""}`}</title>
            </motion.g>
          ))}

          {/* X-axis labels (first, middle, last) */}
          {[0, Math.floor(sorted.length / 2), sorted.length - 1].map((idx, i) => {
            if (idx < 0 || idx >= sorted.length) return null;
            const p = points[idx];
            return (
              <text
                key={i}
                x={p.x}
                y={paddingY + chartH + 14}
                textAnchor="middle"
                className="text-[10px] fill-muted-foreground/60 font-mono"
              >
                {formatDate(sorted[idx].date)}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Score history list (compact view only shows latest few) */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-foreground">Score History</h4>
        <div className="space-y-1.5">
          {[...sorted].reverse().slice(0, compact ? 5 : sorted.length).map((s, i) => (
            <motion.div
              key={s.scanId}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03, duration: 0.2 }}
              className="flex items-center justify-between rounded-lg px-3 py-2 transition-colors duration-200 hover:bg-secondary/40"
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: getScoreColor(s.score) }}
                />
                <span className="text-sm text-muted-foreground">
                  {formatFullDate(s.date)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {s.findingsCount !== undefined && (
                  <span className="text-xs text-muted-foreground">
                    {s.findingsCount} findings
                  </span>
                )}
                <span className="text-sm font-medium tabular-nums text-foreground">
                  {s.score}
                </span>
                {i > 0 && (
                  <span
                    className={`text-xs font-medium ${
                      s.score > sorted[sorted.length - i]?.score
                        ? "text-green-600"
                        : s.score < sorted[sorted.length - i]?.score
                          ? "text-red-600"
                          : "text-muted-foreground"
                    }`}
                  >
                    {s.score - (sorted[sorted.length - i]?.score ?? s.score) > 0
                      ? "+"
                      : ""}
                    {s.score - (sorted[sorted.length - i]?.score ?? 0)}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
