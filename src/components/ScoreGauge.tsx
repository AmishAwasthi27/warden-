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
    sm: { width: 48, strokeWidth: 3, fontSize: 11 },
    md: { width: 72, strokeWidth: 4, fontSize: 14 },
    lg: { width: 96, strokeWidth: 5, fontSize: 18 },
  }[size];

  const { width, strokeWidth, fontSize } = dimensions;
  const radius = (width - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  // Score color - monochrome palette, subtle grading
  const getColor = (s: number) => {
    if (s >= 80) return "oklch(0.45 0.12 155)"; // restrained green
    if (s >= 60) return "oklch(0.6 0.1 100)"; // restrained yellow-green
    if (s >= 40) return "oklch(0.65 0.12 80)"; // restrained amber
    return "oklch(0.577 0.185 27.325)"; // restrained red
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <svg
        width={width}
        height={width}
        viewBox={`0 0 ${width} ${width}`}
        className="-rotate-90"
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
        {/* Score circle */}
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
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {showLabel && (
        <span
          className="font-medium tracking-tight"
          style={{ fontSize, lineHeight: 1 }}
        >
          {score}
        </span>
      )}
      {label && (
        <span className="text-[10px] leading-tight text-muted-foreground">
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

  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-muted-foreground">{displayLabel}</span>
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-foreground/60 transition-all duration-500"
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="w-6 text-right text-xs font-medium tabular-nums text-foreground">
          {score}
        </span>
      </div>
    </div>
  );
}
