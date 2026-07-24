import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicLayout } from "@/components/WardenLayout";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useParams } from "react-router";
import { Shield, CheckCircle2, AlertTriangle, ExternalLink, Clock, XCircle } from "lucide-react";
import { useEffect } from "react";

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
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <Clock className="mx-auto h-6 w-6 animate-pulse text-muted-foreground/40" />
            <p className="mt-3 text-sm text-muted-foreground">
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
        <div className="flex items-center justify-center py-24">
          <div className="max-w-md text-center">
            <XCircle className="mx-auto h-8 w-8 text-muted-foreground/40" />
            <h1 className="mt-4 text-lg font-medium text-foreground">
              Certificate not found
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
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
  const scoreColor =
    certificate.overallScore >= 80
      ? "text-green-700"
      : certificate.overallScore >= 60
        ? "text-amber-700"
        : "text-red-700";

  return (
    <PublicLayout>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
        {/* Verification seal */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-sm border border-border/60 px-3 py-1">
            <Shield className="h-3 w-3 text-foreground" />
            <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
              Warden Trust Certificate
            </span>
          </div>
          <h1 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
            {certificate.projectName}
          </h1>
          {certificate.project.liveUrl && (
            <a
              href={certificate.project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {certificate.project.liveUrl}
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {/* Score card */}
        <Card className="border-border/40 shadow-none">
          <CardContent className="p-8 sm:p-10">
            <div className="text-center">
              {/* Large score */}
              <div className={`text-7xl font-light tracking-tight ${scoreColor}`}>
                {certificate.overallScore}
              </div>
              <div className="mt-2 text-xs font-medium uppercase tracking-[0.15em] text-muted-foreground">
                Warden Trust Score
              </div>

              {/* Verification badge */}
              <div className="mt-6 inline-flex items-center gap-2 rounded-sm border border-green-200 bg-green-50 px-3 py-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-700" />
                <span className="text-[11px] font-medium text-green-700">
                  Verified
                </span>
              </div>

              <p className="mt-3 text-xs text-muted-foreground">
                Last verified: {formatDate(certificate.lastVerifiedAt)}
              </p>
              <p className="text-xs text-muted-foreground">
                Expires: {formatDate(certificate.expiresAt)}
                {isExpired && (
                  <span className="ml-1 text-red-500">(Expired)</span>
                )}
              </p>
            </div>

            {/* Divider */}
            <div className="my-8 border-t border-border/40" />

            {/* Category breakdown */}
            <div className="space-y-4">
              <h3 className="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
                Score Breakdown
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: "Auth & Identity", score: certificate.categories.auth },
                  { label: "Data Exposure", score: certificate.categories.data_exposure },
                  { label: "Dependencies", score: certificate.categories.dependency_risk },
                  { label: "Configuration", score: certificate.categories.configuration },
                  { label: "AI Attack Surface", score: certificate.categories.agentic_ai },
                  { label: "Architecture — HLD", score: certificate.categories.hld_architecture },
                  { label: "Architecture — LLD", score: certificate.categories.lld_design },
                ].map((cat) => (
                  <div
                    key={cat.label}
                    className="flex items-center justify-between border border-border/40 p-3"
                  >
                    <span className="text-[11px] text-muted-foreground">
                      {cat.label}
                    </span>
                    <span className="text-sm font-medium tabular-nums text-foreground">
                      {cat.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="my-8 border-t border-border/40" />

            {/* Findings summary */}
            <div className="space-y-4">
              <h3 className="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
                Findings Summary
              </h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="border border-border/40 p-3">
                  <div className="text-lg font-light text-foreground">
                    {certificate.findingsSummary.total}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Total</div>
                </div>
                <div className="border border-border/40 p-3">
                  <div className="text-lg font-light text-red-600">
                    {certificate.findingsSummary.critical + certificate.findingsSummary.high}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    Critical / High
                  </div>
                </div>
                <div className="border border-border/40 p-3">
                  <div className="text-lg font-light text-green-700">
                    {certificate.findingsSummary.verifiedFixes}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    Verified Fixes
                  </div>
                </div>
              </div>
            </div>

            {/* Issuance info */}
            <div className="mt-8 border-t border-border/40 pt-6 text-center">
              <p className="text-[10px] text-muted-foreground">
                Certificate ID: {certificate.publicSlug}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                Issued: {formatDate(certificate.issuedAt)}
              </p>
              <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">
                This certificate confirms that Warden performed an independent
                security review of {certificate.projectName}. The score reflects
                the security posture across seven categories including code
                analysis, runtime testing, and architecture threat modeling.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Methodology link */}
        <div className="mt-6 text-center">
          <p className="text-[10px] text-muted-foreground">
            <a
              href="#"
              className="underline underline-offset-2 hover:text-foreground transition-colors"
            >
              How Warden calculates trust scores
            </a>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
