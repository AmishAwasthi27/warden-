import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicLayout } from "@/components/WardenLayout";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useParams } from "react-router";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Clock,
  XCircle,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";

export default function VerifyCertificate() {
  const { slug } = useParams<{ slug: string }>();
  const certificate = useQuery(
    api.certificates.getByPublicSlug,
    slug ? { slug } : "skip"
  );

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  if (certificate === undefined) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/60 mx-auto">
              <Clock className="h-7 w-7 animate-pulse text-muted-foreground/50" />
            </div>
            <p className="text-base text-muted-foreground">
              Loading verification...
            </p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!certificate) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center py-24 px-4">
          <div className="max-w-md text-center">
            <XCircle className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <h1 className="mt-6 text-2xl font-medium text-foreground">
              Certificate not found
            </h1>
            <p className="mt-3 text-base text-muted-foreground leading-relaxed">
              This verification link is invalid or the certificate has been
              revoked. If you expected to find a valid certificate here, please
              contact the project owner.
            </p>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const isExpired = Date.now() > certificate.expiresAt;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-20">
        {/* Verification seal */}
        <div className="mb-10 text-center">
          <div className="glass mb-6 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5">
            <Shield className="h-4 w-4 text-foreground" />
            <span className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Warden Trust Certificate
            </span>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            {certificate.projectName}
          </h1>
          {certificate.project.liveUrl && (
            <a
              href={certificate.project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-base text-muted-foreground hover:text-foreground transition-colors"
            >
              {certificate.project.liveUrl}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>

        {/* Glass certificate card */}
        <Card className="glass-certificate rounded-2xl border">
          <CardContent className="p-10 sm:p-14">
            {/* Score */}
            <div className="text-center">
              {/* Large score with subtle circle indicator */}
              <div className="relative inline-flex items-center justify-center mb-4">
                <svg className="absolute" width="160" height="160" viewBox="0 0 160 160">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke="oklch(0.91 0.005 274.56)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke={
                      certificate.overallScore >= 80
                        ? "oklch(0.45 0.12 155)"
                        : certificate.overallScore >= 60
                          ? "oklch(0.6 0.1 100)"
                          : certificate.overallScore >= 40
                            ? "oklch(0.65 0.12 80)"
                            : "oklch(0.577 0.185 27.325)"
                    }
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${(certificate.overallScore / 100) * 439.8} 439.8`}
                    className="-rotate-90 origin-center"
                    style={{ transformOrigin: "80px 80px" }}
                  />
                </svg>
                <span
                  className={`text-6xl sm:text-7xl font-light tracking-tight tabular-nums ${
                    certificate.overallScore >= 80
                      ? "text-green-700"
                      : certificate.overallScore >= 60
                        ? "text-amber-700"
                        : "text-red-700"
                  }`}
                >
                  {certificate.overallScore}
                </span>
              </div>

              <div className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground mt-1">
                Warden Trust Score
              </div>

              {/* Verification badge */}
              <div className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-green-200 bg-green-50/80 backdrop-blur-sm px-4 py-2">
                <BadgeCheck className="h-5 w-5 text-green-700" />
                <span className="text-sm font-semibold text-green-700">
                  Verified &mdash; Authentic Certificate
                </span>
              </div>

              <div className="mt-6 space-y-1.5">
                <p className="text-base text-muted-foreground">
                  Last verified:{" "}
                  <span className="font-medium text-foreground">{formatDate(certificate.lastVerifiedAt)}</span>
                </p>
                <p className="text-base text-muted-foreground">
                  Expires:{" "}
                  <span className={isExpired ? "font-medium text-red-500" : "font-medium text-foreground"}>
                    {formatDate(certificate.expiresAt)}
                    {isExpired && " (Expired)"}
                  </span>
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="my-10 border-t border-border/30" />

            {/* Category breakdown */}
            <div className="space-y-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Score Breakdown
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Auth & Identity", score: certificate.categories.auth },
                  { label: "Data Exposure", score: certificate.categories.data_exposure },
                  { label: "Dependencies", score: certificate.categories.dependency_risk },
                  { label: "Configuration", score: certificate.categories.configuration },
                  { label: "AI Attack Surface", score: certificate.categories.agentic_ai },
                  { label: "Architecture \u2014 HLD", score: certificate.categories.hld_architecture },
                  { label: "Architecture \u2014 LLD", score: certificate.categories.lld_design },
                ].map((cat) => (
                  <div
                    key={cat.label}
                    className="flex items-center justify-between rounded-xl border border-border/30 bg-background/40 backdrop-blur-sm p-4"
                  >
                    <span className="text-sm text-muted-foreground">
                      {cat.label}
                    </span>
                    <span className="text-lg font-medium tabular-nums text-foreground">
                      {cat.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="my-10 border-t border-border/30" />

            {/* Findings summary */}
            <div className="space-y-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Findings Summary
              </h3>
              <div className="grid grid-cols-3 gap-5">
                <div className="rounded-xl border border-border/30 bg-background/40 backdrop-blur-sm p-5 text-center">
                  <div className="text-3xl font-light text-foreground tabular-nums">
                    {certificate.findingsSummary.total}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">Total</div>
                </div>
                <div className="rounded-xl border border-border/30 bg-background/40 backdrop-blur-sm p-5 text-center">
                  <div className="text-3xl font-light text-red-600 tabular-nums">
                    {certificate.findingsSummary.critical + certificate.findingsSummary.high}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Critical / High
                  </div>
                </div>
                <div className="rounded-xl border border-border/30 bg-background/40 backdrop-blur-sm p-5 text-center">
                  <div className="text-3xl font-light text-green-700 tabular-nums">
                    {certificate.findingsSummary.verifiedFixes}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Verified Fixes
                  </div>
                </div>
              </div>
            </div>

            {/* Issuance info */}
            <div className="mt-10 border-t border-border/30 pt-8 text-center space-y-2">
              <p className="text-sm text-muted-foreground font-mono">
                Certificate ID:{" "}
                <span className="text-foreground tracking-wide">{certificate.publicSlug}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Issued:{" "}
                <span className="text-foreground font-medium">{formatDate(certificate.issuedAt)}</span>
              </p>
              <p className="mt-6 text-sm leading-relaxed text-muted-foreground max-w-lg mx-auto">
                This certificate confirms that Warden performed an independent
                security review of {certificate.projectName}. The score reflects
                the security posture across seven categories including code
                analysis, runtime testing, and architecture threat modeling.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Methodology link */}
        <div className="mt-8 text-center">
          <a
            href="#"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
          >
            How Warden calculates trust scores
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </PublicLayout>
  );
}
