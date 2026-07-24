interface ScoreGaugeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  label?: string;
}

export function ScoreGauge({
  score,
  size = "md",
  showLabel = true,
  label,
}: ScoreGaugeProps) {
  const dimensions = {
    sm: { width: 56, strokeWidth: 4, fontSize: 14, labelSize: 10 },
    md: { width: 80, strokeWidth: 5, fontSize: 18, labelSize: 11 },
    lg: { width: 110, strokeWidth: 6, fontSize: 24, labelSize: 12 },
  }[size];

  const { width, strokeWidth, fontSize, labelSize } = dimensions;
  const radius = (width - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 80) return "oklch(0.45 0.12 155)";
    if (s >= 60) return "oklch(0.6 0.1 100)";
    if (s >= 40) return "oklch(0.65 0.12 80)";
    return "oklch(0.577 0.185 27.325)";
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg
        width={width}
        height={width}
        viewBox={`0 0 ${width} ${width}`}
        className="-rotate-90 drop-shadow-sm"
      >
        {/* Background circle */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke="oklch(0.91 0.005 274.56)"
          strokeWidth={strokeWidth}
        />
        {/* Score circle - animated with CSS transition */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke={getColor(score)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.7s ease-out, stroke 0.3s ease" }}
        />
      </svg>
      {showLabel && (
        <span
          className="font-medium tracking-tight tabular-nums transition-all duration-300"
          style={{ fontSize, lineHeight: 1 }}
        >
          {score}
        </span>
      )}
      {label && (
        <span
          className="text-muted-foreground transition-all duration-300"
          style={{ fontSize: labelSize, lineHeight: 1.2 }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

interface CategoryScoreProps {
  label: string;
  score: number;
}

export function CategoryRow({ label, score }: CategoryScoreProps) {
  const categoryLabels: Record<string, string> = {
    auth: "Auth & Identity",
    data_exposure: "Data Exposure",
    dependency_risk: "Dependencies",
    configuration: "Configuration",
    agentic_ai: "AI Attack Surface",
    hld_architecture: "Architecture — HLD",
    lld_design: "Architecture — LLD",
  };

  const displayLabel = categoryLabels[label] || label;

  const getBarColor = (s: number) => {
    if (s >= 80) return "bg-green-600/80";
    if (s >= 60) return "bg-amber-500/80";
    if (s >= 40) return "bg-orange-500/80";
    return "bg-red-500/80";
  };

  return (
    <div className="flex items-center justify-between gap-4 group">
      <span className="text-sm text-muted-foreground min-w-[140px] group-hover:text-foreground/80 transition-colors duration-200">
        {displayLabel}
      </span>
      <div className="flex items-center gap-3 flex-1">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-border/60">
          <div
            className={`h-full rounded-full ${getBarColor(score)} transition-all duration-700 ease-out`}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="w-8 text-right text-sm font-medium tabular-nums text-foreground">
          {score}
        </span>
      </div>
    </div>
  );
}
