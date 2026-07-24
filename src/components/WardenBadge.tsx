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
    <div className="inline-flex flex-col items-center gap-3 rounded-sm border border-border/60 bg-white p-4">
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-foreground" />
        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Warden Verified
        </span>
      </div>
      <div className="text-center">
        <div className="text-3xl font-light tracking-tight text-foreground">
          {score}
        </div>
        <div className="text-[10px] text-muted-foreground">Trust Score</div>
      </div>
      <div className="text-center text-[9px] leading-relaxed text-muted-foreground">
        Verified {date}
      </div>
      <a
        href={`/verify/${publicSlug}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[9px] text-foreground underline underline-offset-2 hover:text-muted-foreground transition-colors"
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
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        Add this to your landing page to display your Warden Trust Badge:
      </p>
      <pre className="overflow-x-auto rounded-sm border border-border/60 bg-secondary p-3 text-[10px] leading-relaxed text-foreground">
        {embedHtml}
      </pre>
    </div>
  );
}
