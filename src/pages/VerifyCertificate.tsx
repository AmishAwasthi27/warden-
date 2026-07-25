import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicLayout } from "@/components/WardenLayout";
import { normalizeUrl } from "@/lib/utils";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useParams } from "react-router";
import { motion } from "framer-motion";
import {
  Shield,
  Clock,
  XCircle,
  BadgeCheck,
  ArrowUpRight,
  Download,
} from "lucide-react";

function ScoreRing({ score }: { score: number }) {
  const size = 160;
  const strokeWidth = 4;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 80) return "oklch(0.45 0.12 155)";
    if (s >= 60) return "oklch(0.6 0.1 100)";
    if (s >= 40) return "oklch(0.65 0.12 80)";
    return "oklch(0.577 0.185 27.325)";
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="oklch(0.91 0.005 274.56)"
        strokeWidth={strokeWidth}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={getColor(score)}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
        className="-rotate-90 origin-center"
        style={{ transformOrigin: `${size / 2}px ${size / 2}px` }}
      />
    </svg>
  );
}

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
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="text-center"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/60 mx-auto">
              <Clock className="h-7 w-7 animate-pulse text-muted-foreground/50" />
            </div>
            <p className="text-base text-muted-foreground">
              Loading verification...
            </p>
          </motion.div>
        </div>
      </PublicLayout>
    );
  }

  if (!certificate) {
    return (
      <PublicLayout>
        <div className="flex items-center justify-center py-24 px-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-md text-center"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <XCircle className="mx-auto h-12 w-12 text-muted-foreground/30" />
            </motion.div>
            <h1 className="mt-6 text-2xl font-medium text-foreground">
              Certificate not found
            </h1>
            <p className="mt-3 text-base text-muted-foreground leading-relaxed">
              This verification link is invalid or the certificate has been
              revoked. If you expected to find a valid certificate here, please
              contact the project owner.
            </p>
          </motion.div>
        </div>
      </PublicLayout>
    );
  }

  // eslint-disable-next-line react-hooks/purity -- checking certificate expiry is acceptable during render
  const isExpired = Date.now() > certificate.expiresAt;

  const handleDownloadReport = async () => {
    const { generateTrustReport: gtr } = await import("@/lib/trustReport");
    gtr({
      projectName: certificate.projectName,
      projectUrl: certificate.project.liveUrl || undefined,
      overallScore: certificate.overallScore,
      categories: certificate.categories,
      findingsSummary: certificate.findingsSummary,
      lastVerifiedAt: certificate.lastVerifiedAt,
      issuedAt: certificate.issuedAt,
      expiresAt: certificate.expiresAt,
      certificateId: certificate.publicSlug,
    });
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-20">
        {/* Verification seal */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mb-10 text-center"
        >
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
              href={normalizeUrl(certificate.project.liveUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-base text-muted-foreground hover:text-foreground transition-colors duration-200"
            >
              {certificate.project.liveUrl}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </motion.div>

        {/* Certificate card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <Card className="glass-certificate rounded-2xl border shadow-xl">
            <CardContent className="p-10 sm:p-14">
              {/* Score */}
              <div className="text-center">
                <div className="relative inline-flex items-center justify-center mb-4">
                  <ScoreRing score={certificate.overallScore} />
                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6, duration: 0.4, ease: "easeOut" }}
                    className={`absolute text-6xl sm:text-7xl font-light tracking-tight tabular-nums ${
                      certificate.overallScore >= 80
                        ? "text-green-700"
                        : certificate.overallScore >= 60
                          ? "text-amber-700"
                          : "text-red-700"
                    }`}
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {certificate.overallScore}
                  </motion.span>
                </div>

                <div className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground mt-1">
                  Warden Trust Score
                </div>

                {/* Verification badge */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.3 }}
                  className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-green-200 bg-green-50/80 backdrop-blur-sm px-5 py-2.5"
                >
                  <BadgeCheck className="h-5 w-5 text-green-700" />
                  <span className="text-sm font-semibold text-green-700">
                    Verified &mdash; Authentic Certificate
                  </span>
                </motion.div>

                <div className="mt-6 space-y-1.5">
                  <p className="text-base text-muted-foreground">
                    Last verified:{" "}
                    <span className="font-medium text-foreground">
                      {formatDate(certificate.lastVerifiedAt)}
                    </span>
                  </p>
                  <p className="text-base text-muted-foreground">
                    Expires:{" "}
                    <span
                      className={
                        isExpired
                          ? "font-medium text-red-500"
                          : "font-medium text-foreground"
                      }
                    >
                      {formatDate(certificate.expiresAt)}
                      {isExpired && " (Expired)"}
                    </span>
                  </p>
                </div>
              </div>

              <div className="my-10 border-t border-border/20" />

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
                  ].map((cat, i) => (
                    <motion.div
                      key={cat.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.04, duration: 0.3 }}
                      className="flex items-center justify-between rounded-xl border border-border/20 bg-background/40 backdrop-blur-sm p-4 transition-all duration-200 hover:bg-background/60 hover:border-border/40"
                    >
                      <span className="text-sm text-muted-foreground">
                        {cat.label}
                      </span>
                      <span className="text-lg font-medium tabular-nums text-foreground">
                        {cat.score}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="my-10 border-t border-border/20" />

              {/* Findings summary */}
              <div className="space-y-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Findings Summary
                </h3>
                <div className="grid grid-cols-3 gap-5">
                  {[
                    {
                      value: certificate.findingsSummary.total,
                      label: "Total",
                      color: "text-foreground",
                    },
                    {
                      value:
                        certificate.findingsSummary.critical +
                        certificate.findingsSummary.high,
                      label: "Critical / High",
                      color: "text-red-600",
                    },
                    {
                      value: certificate.findingsSummary.verifiedFixes,
                      label: "Verified Fixes",
                      color: "text-green-700",
                    },
                  ].map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.06, duration: 0.3 }}
                      className="rounded-xl border border-border/20 bg-background/40 backdrop-blur-sm p-5 text-center transition-all duration-200 hover:bg-background/60"
                    >
                      <div
                        className={`text-3xl font-light tabular-nums ${stat.color}`}
                      >
                        {stat.value}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {stat.label}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Issuance info */}
              <div className="mt-10 border-t border-border/20 pt-8 text-center space-y-2">
                <p className="text-sm text-muted-foreground font-mono">
                  Certificate ID:{" "}
                  <span className="text-foreground tracking-wide">
                    {certificate.publicSlug}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Issued:{" "}
                  <span className="text-foreground font-medium">
                    {formatDate(certificate.issuedAt)}
                  </span>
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
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
        >
          <Button
            onClick={handleDownloadReport}
            className="h-11 gap-2.5 rounded-xl px-6 text-sm font-medium shadow-lg shadow-foreground/5 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5"
          >
            <Download className="h-4 w-4" />
            Download PDF Report
          </Button>
          <a
            href="#"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors duration-200"
          >
            How Warden calculates trust scores
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      </div>
    </PublicLayout>
  );
}
