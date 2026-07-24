import { Shield, BadgeCheck } from "lucide-react";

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
    <div className="glass-card inline-flex flex-col items-center gap-5 rounded-xl p-7 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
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
      <div className="flex items-center gap-2 text-xs text-muted-foreground border-t border-border/20 pt-4 w-full justify-center">
        <BadgeCheck className="h-3.5 w-3.5 text-green-600" />
        Verified {date}
      </div>
      <a
        href={`/verify/${publicSlug}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-foreground underline underline-offset-4 hover:text-muted-foreground transition-colors duration-200 hover:no-underline"
      >
        Verify this badge &rarr;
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
      <pre className="overflow-x-auto rounded-lg border border-border/30 bg-secondary/70 p-4 text-xs leading-relaxed text-foreground font-mono shadow-sm">
        {embedHtml}
      </pre>
    </div>
  );
}
