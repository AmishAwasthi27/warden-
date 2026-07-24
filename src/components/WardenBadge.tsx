import { Shield } from "lucide-react";

interface WardenBadgeProps {
  score: number;
  verifiedAt: number;
  publicSlug: string;
  projectName: string;
}

export function WardenBadge({
  score,
  verifiedAt,
  publicSlug,
  projectName,
}: WardenBadgeProps) {
  const date = new Date(verifiedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="glass-card inline-flex flex-col items-center gap-4 rounded-xl p-6">
      <div className="flex items-center gap-2.5">
        <Shield className="h-5 w-5 text-foreground" />
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Warden Verified
        </span>
      </div>
      <div className="text-center">
        <div className="text-4xl font-light tracking-tight text-foreground">
          {score}
        </div>
        <div className="text-sm text-muted-foreground mt-1">Trust Score</div>
      </div>
      <div className="text-center text-xs leading-relaxed text-muted-foreground">
        Verified {date}
      </div>
      <a
        href={`/verify/${publicSlug}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-foreground underline underline-offset-4 hover:text-muted-foreground transition-colors"
      >
        Verify this badge →
      </a>
    </div>
  );
}

// Embeddable HTML snippet for the badge (shown in the dashboard for copying)
export function BadgeEmbedCode({
  publicSlug,
  origin,
}: {
  publicSlug: string;
  origin: string;
}) {
  const embedHtml = `<a href="${origin}/verify/${publicSlug}" target="_blank" rel="noopener noreferrer">
  <img src="${origin}/api/badge/${publicSlug}" alt="Warden Trust Score" width="180" height="200" />
</a>`;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Add this to your landing page to display your Warden Trust Badge:
      </p>
      <pre className="overflow-x-auto rounded-lg border border-border/40 bg-secondary/80 p-4 text-xs leading-relaxed text-foreground font-mono">
        {embedHtml}
      </pre>
    </div>
  );
}
