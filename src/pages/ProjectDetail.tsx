import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { WardenLayout } from "@/components/WardenLayout";
import { ScoreGauge, CategoryRow } from "@/components/ScoreGauge";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { RiskTimeline } from "@/components/RiskTimeline";
import { normalizeUrl } from "@/lib/utils";

import { WardenBadge, BadgeEmbedCode } from "@/components/WardenBadge";
import { api } from "@/convex/_generated/api";
import { useQuery, useMutation, useAction } from "convex/react";
import { useParams, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  LayoutDashboard,
  RefreshCw,
  ScanLine,
  Settings,
  TrendingUp,
  XCircle,
  Bug,
  Check,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect } from "react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] } },
};

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const project = useQuery(
    api.projects.getById,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    projectId ? { projectId: projectId as any } : "skip"
  ) as any;
  const runScan = useAction(api.scanRunner.runScan);
  const verifyFinding = useMutation(api.scans.verifyFinding);
  const issueCertificate = useMutation(api.certificates.issue);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scoreHistory = useQuery(
    api.projects.getScoreHistory,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    projectId ? { projectId: projectId as any } : "skip"
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const architectureDiagram = useQuery(
    api.projects.getArchitectureDiagram,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    projectId ? { projectId: projectId as any } : "skip"
  ) as any;
  const updateProject = useMutation(api.projects.update);
  const [activeTab, setActiveTab] = useState("findings");
  const [scanning, setScanning] = useState(false);
  const [verifying, setVerifying] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [badgeEnabled, setBadgeEnabled] = useState(false);
  const [directoryOptIn, setDirectoryOptIn] = useState(false);
  const [scheduledScan, setScheduledScan] = useState(false);
  const [webhookSecret, setWebhookSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const [secretCopied, setSecretCopied] = useState(false);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatFullDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const severityConfig: Record<
    string,
    { label: string; class: string; icon: any; color: string }
  > = {
    critical: {
      label: "Critical",
      class: "text-red-700 bg-red-50/80 border-red-200/60",
      icon: XCircle,
      color: "text-red-600",
    },
    high: {
      label: "High",
      class: "text-orange-700 bg-orange-50/80 border-orange-200/60",
      icon: AlertTriangle,
      color: "text-orange-600",
    },
    medium: {
      label: "Medium",
      class: "text-yellow-700 bg-yellow-50/80 border-yellow-200/60",
      icon: AlertTriangle,
      color: "text-yellow-600",
    },
    low: {
      label: "Low",
      class: "text-slate-700 bg-slate-50/80 border-slate-200/60",
      icon: AlertTriangle,
      color: "text-slate-500",
    },
    info: {
      label: "Info",
      class: "text-blue-700 bg-blue-50/80 border-blue-200/60",
      icon: AlertTriangle,
      color: "text-blue-600",
    },
  };

  const handleScan = async () => {
    if (!projectId || scanning) return;
    setScanning(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await runScan({ projectId: projectId as any, liveUrl: undefined });
      if (result) {
        setTimeout(() => window.location.reload(), 500);
      }
    } catch (err) {
      console.error("Scan failed:", err);
    } finally {
      setScanning(false);
    }
  };

  const handleVerify = async (findingId: string, isFixed: boolean) => {
    setVerifying((prev) => ({ ...prev, [findingId]: true }));
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await verifyFinding({ findingId: findingId as any, isFixed });
    } finally {
      setVerifying((prev) => ({ ...prev, [findingId]: false }));
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleIssueCert = async () => {
    if (!projectId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await issueCertificate({ projectId: projectId as any });
    if (result?.publicSlug) {
      alert(`Certificate issued! Public verification slug: ${result.publicSlug}`);
    }
  };

  const handleDownloadReport = async () => {
    if (!project || !project.certificate || !project.latestScore) return;
    const { generateTrustReport: gtr } = await import("@/lib/trustReport");
    gtr({
      projectName: project.name,
      projectUrl: project.liveUrl || undefined,
      overallScore: project.latestScore.overall,
      categories: project.latestScore.categories,
      findingsSummary: {
        total: project.findings?.length || 0,
        critical: project.findings?.filter((f: any) => f.severity === "critical").length || 0,
        high: project.findings?.filter((f: any) => f.severity === "high").length || 0,
        medium: project.findings?.filter((f: any) => f.severity === "medium").length || 0,
        low: project.findings?.filter((f: any) => f.severity === "low").length || 0,
        verifiedFixes: project.findings?.filter((f: any) => f.status === "verified_fixed").length || 0,
      },
      lastVerifiedAt: project.certificate.lastVerifiedAt,
      issuedAt: project.certificate.issuedAt,
      expiresAt: project.certificate.expiresAt,
      certificateId: project.certificate.publicSlug,
    });
  };

  // Sync project settings into local state
  useEffect(() => {
    if (project) {
      setBadgeEnabled(project.badgeEnabled ?? false);
      setDirectoryOptIn(project.publicDirectoryOptIn ?? false);
      setScheduledScan(project.scheduledScanEnabled ?? false);
      setWebhookSecret(project.webhookSecret ?? "");
    }
  }, [project]);

  const handleSaveSettings = async () => {
    if (!projectId) return;
    setSaving(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await updateProject({
        projectId: projectId as any,
        badgeEnabled,
        publicDirectoryOptIn: directoryOptIn,
        scheduledScanEnabled: scheduledScan,
        webhookSecret: webhookSecret || undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const generateWebhookSecret = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setWebhookSecret(result);
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "https://warden.dev";

  if (!project) {
    return (
      <WardenLayout>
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
            <p className="text-base text-muted-foreground">Loading project...</p>
          </motion.div>
        </div>
      </WardenLayout>
    );
  }

  const findingsBySeverity = ((project.findings || []) as any[]).filter(
    (f: any) => f.status === "open" || f.status === "fix_sent" || f.status === "fix_applied"
  );
  const verifiedFindings = ((project.findings || []) as any[]).filter(
    (f: any) => f.status === "verified_fixed"
  );

  return (
    <WardenLayout>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="space-y-8"
      >
        {/* Back link */}
        <motion.div variants={itemVariants}>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to projects
          </button>
        </motion.div>

        {/* Project header */}
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-start justify-between gap-5"
        >
          <div>
            <h1 className="text-2xl font-medium text-foreground">
              {project.name}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
              {project.liveUrl && (
                <a
                  href={normalizeUrl(project.liveUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-foreground transition-colors duration-200"
                >
                  {project.liveUrl}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {project.stackDetected && (
                <Badge
                  variant="outline"
                  className="rounded-lg border-border/40 px-2.5 py-0.5 text-xs font-normal bg-background/50 backdrop-blur-sm"
                >
                  {project.stackDetected}
                </Badge>
              )}
              {project.plan && (
                <span className="text-xs text-muted-foreground">
                  Plan:{" "}
                  <span className="capitalize font-medium text-foreground/80">
                    {project.plan}
                  </span>
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleScan}
              disabled={scanning}
              className="h-10 gap-2 rounded-lg px-4 text-sm font-medium transition-all duration-200"
            >
              {scanning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <ScanLine className="h-4 w-4" />
                  Run scan
                </>
              )}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleIssueCert}
              className="h-10 gap-2 rounded-lg px-4 text-sm font-medium shadow-lg shadow-foreground/5 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5"
            >
              <FileText className="h-4 w-4" />
              Issue Certificate
            </Button>
          </div>
        </motion.div>

        {/* Stats overview */}
        {project.latestScore && (
          <motion.div
            variants={itemVariants}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <Card className="glass-card rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md">
              <CardContent className="flex items-center gap-5 p-6">
                <ScoreGauge
                  score={project.latestScore.overall}
                  size="md"
                  showLabel={false}
                />
                <div>
                  <div className="text-3xl font-light tracking-tight tabular-nums text-foreground">
                    {project.latestScore.overall}
                  </div>
                  <div className="text-sm text-muted-foreground mt-0.5">
                    Trust Score
                  </div>
                  {project.scans?.[0]?.completedAt && (
                    <div className="mt-1 text-xs text-muted-foreground/60">
                      Last verified {formatDate(project.scans[0].completedAt)}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md">
              <CardContent className="p-6">
                <div className="text-sm text-muted-foreground font-medium">
                  Open Findings
                </div>
                <div className="mt-2 text-3xl font-light tracking-tight tabular-nums text-foreground">
                  {findingsBySeverity.length}
                </div>
                <div className="mt-2 flex items-center gap-3 flex-wrap">
                  {(() => {
                    const c = findingsBySeverity.filter((f) => f.severity === "critical").length;
                    const h = findingsBySeverity.filter((f) => f.severity === "high").length;
                    return (
                      <>
                        {c > 0 && (
                          <span className="flex items-center gap-1 text-xs font-medium text-red-600">
                            <XCircle className="h-3.5 w-3.5" />
                            {c} critical
                          </span>
                        )}
                        {h > 0 && (
                          <span className="flex items-center gap-1 text-xs font-medium text-orange-600">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {h} high
                          </span>
                        )}
                        {c === 0 && h === 0 && (
                          <span className="text-xs text-green-700 font-medium">
                            No critical or high issues
                          </span>
                        )}
                      </>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md">
              <CardContent className="p-6">
                <div className="text-sm text-muted-foreground font-medium">
                  Verified Fixes
                </div>
                <div className="mt-2 text-3xl font-light tracking-tight tabular-nums text-foreground">
                  {verifiedFindings.length}
                </div>
                <div className="mt-2 text-sm text-muted-foreground/80">
                  {project.scans?.length || 0} scans completed
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md">
              <CardContent className="p-6">
                <div className="text-sm text-muted-foreground font-medium">
                  Certificate
                </div>
                <div className="mt-2 text-3xl font-light tracking-tight tabular-nums text-foreground">
                  {project.certificate ? "Active" : "\u2014"}
                </div>
                {project.certificate && (
                  <>
                    <div className="mt-2 text-sm text-muted-foreground/80">
                      Issued {formatDate(project.certificate.issuedAt)}
                    </div>
                    <button
                      onClick={handleDownloadReport}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-muted-foreground transition-colors duration-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PDF Report
                    </button>
                  </>
                )}
                {!project.certificate && (
                  <div className="mt-2 text-xs text-muted-foreground/60">
                    Run a scan to issue
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Tabs */}
        <motion.div variants={itemVariants}>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="border-b border-border/20 bg-transparent gap-6">
              <TabsTrigger
                value="findings"
                className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all duration-200"
              >
                Findings
                {findingsBySeverity.length > 0 && (
                  <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground/10 px-1.5 text-[11px] font-medium text-muted-foreground">
                    {findingsBySeverity.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="categories"
                className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all duration-200"
              >
                Score Breakdown
              </TabsTrigger>
              <TabsTrigger
                value="scans"
                className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all duration-200"
              >
                Scan History
              </TabsTrigger>
              <TabsTrigger
                value="architecture"
                className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all duration-200"
              >
                <LayoutDashboard className="mr-1.5 h-4 w-4" />
                Architecture
              </TabsTrigger>
              <TabsTrigger
                value="timeline"
                className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all duration-200"
              >
                <TrendingUp className="mr-1.5 h-4 w-4" />
                Timeline
              </TabsTrigger>
              <TabsTrigger
                value="settings"
                className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all duration-200"
              >
                <Settings className="mr-1.5 h-4 w-4" />
                Settings
              </TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              <TabsContent key={activeTab} value="findings" className="mt-6 space-y-4">
                {findingsBySeverity.length === 0 && verifiedFindings.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="glass-card rounded-xl border">
                      <CardContent className="flex flex-col items-center py-16">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/60">
                          <Bug className="h-7 w-7 text-muted-foreground/50" />
                        </div>
                        <p className="text-base text-muted-foreground">
                          No findings yet. Run your first scan.
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}

                {/* Verified findings */}
                {verifiedFindings.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3"
                  >
                    <h3 className="text-sm font-medium text-green-700 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Verified Fixed ({verifiedFindings.length})
                    </h3>
                    {verifiedFindings.map((f) => (
                      <Card
                        key={f._id}
                        className="glass-card rounded-xl border opacity-60 hover:opacity-80 transition-opacity duration-200"
                      >
                        <CardContent className="flex items-start gap-4 p-5">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-base text-muted-foreground line-through">
                                {f.title}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm text-muted-foreground">
                              {f.plainEnglishExplanation}
                            </p>
                            {f.verifiedAt && (
                              <p className="mt-2 text-sm font-medium text-green-700">
                                Verified fixed {formatFullDate(f.verifiedAt)}
                              </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </motion.div>
                )}

                {/* Open findings */}
                {findingsBySeverity.length > 0 && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    className="space-y-3"
                  >
                    <h3 className="text-sm font-medium text-foreground">
                      Open ({findingsBySeverity.length})
                    </h3>
                    {findingsBySeverity.map((f, i) => {
                      const sev = severityConfig[f.severity] || severityConfig.info;
                      const SevIcon = sev.icon;
                      return (
                        <motion.div
                          key={f._id}
                          variants={itemVariants}
                          custom={i}
                        >
                          <Card className="glass-card rounded-xl border shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
                            <CardContent className="p-5">
                              <div className="flex items-start gap-4">
                                <SevIcon
                                  className={`mt-0.5 h-5 w-5 shrink-0 ${sev.color}`}
                                />
                                <div className="min-w-0 flex-1 space-y-3">
                                  <div className="flex items-center gap-3 flex-wrap">
                                    <span className="text-base font-medium text-foreground">
                                      {f.title}
                                    </span>
                                    <Badge
                                      variant="outline"
                                      className={`rounded-lg border px-2.5 py-0.5 text-xs font-medium animate-scale-in ${sev.class}`}
                                    >
                                      <SevIcon className="mr-1 h-3 w-3" />
                                      {sev.label}
                                    </Badge>
                                    <Badge
                                      variant="outline"
                                      className="rounded-lg border-border/40 px-2.5 py-0.5 text-xs font-normal text-muted-foreground bg-background/40"
                                    >
                                      {f.category.replace(/_/g, " ")}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground leading-relaxed">
                                    {f.plainEnglishExplanation}
                                  </p>
                                  {f.technicalRootCause && (
                                    <details className="group">
                                      <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors list-none flex items-center gap-1.5 select-none">
                                        <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-open:rotate-180" />
                                        Technical root cause
                                      </summary>
                                      <motion.p
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        transition={{ duration: 0.2 }}
                                        className="mt-2 text-sm leading-relaxed text-muted-foreground/80 bg-secondary/40 rounded-lg p-3 border border-border/20"
                                      >
                                        {f.technicalRootCause}
                                      </motion.p>
                                    </details>
                                  )}
                                  {f.fixSnippet && (
                                    <div>
                                      <pre className="overflow-x-auto rounded-lg border border-border/30 bg-secondary/60 p-4 text-sm leading-relaxed font-mono">
                                        <code>{f.fixSnippet}</code>
                                      </pre>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-3 pt-1">
                                    <Button
                                      variant="default"
                                      size="sm"
                                      onClick={() => handleVerify(f._id, true)}
                                      disabled={verifying[f._id]}
                                      className="h-9 gap-2 rounded-lg px-4 text-sm shadow-sm transition-all duration-200 hover:shadow-md"
                                    >
                                      {verifying[f._id] ? (
                                        <RefreshCw className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <CheckCircle2 className="h-4 w-4" />
                                      )}
                                      Verify Fixed
                                    </Button>
                                    {f.fixPromptCursor && (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          handleCopy(f.fixPromptCursor!, f._id)
                                        }
                                        className="h-9 gap-2 rounded-lg px-4 text-sm transition-all duration-200"
                                      >
                                        {copiedId === f._id ? (
                                          <>
                                            <Check className="h-4 w-4 text-green-600" />
                                            Copied
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="h-4 w-4" />
                                            Copy Prompt
                                          </>
                                        )}
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </TabsContent>
            </AnimatePresence>

            <TabsContent value="categories" className="mt-6">
              {project.latestScore ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="glass-card rounded-xl border shadow-sm">
                    <CardContent className="p-6">
                      <div className="space-y-5">
                        {([
                          ["auth", "Auth & Identity"],
                          ["data_exposure", "Data Exposure"],
                          ["dependency_risk", "Dependencies"],
                          ["configuration", "Configuration"],
                          ["agentic_ai", "AI Attack Surface"],
                          ["hld_architecture", "Architecture \u2014 HLD"],
                          ["lld_design", "Architecture \u2014 LLD"],
                        ] as const).map(([key, label]) => (
                          <CategoryRow
                            key={key}
                            label={label}
                            score={project.latestScore!.categories[key]}
                          />
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <Card className="glass-card rounded-xl border">
                  <CardContent className="py-12 text-center text-base text-muted-foreground">
                    No score data yet. Run a scan to see your score breakdown.
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="scans" className="mt-6">
              {(!project.scans || project.scans.length === 0) ? (
                <Card className="glass-card rounded-xl border">
                  <CardContent className="py-12 text-center text-base text-muted-foreground">
                    No scans yet. Run your first scan.
                  </CardContent>
                </Card>
              ) : (
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={containerVariants}
                  className="space-y-3"
                >
                  {(project.scans as any[]).map((scan: any) => (
                    <motion.div key={scan._id} variants={itemVariants}>
                      <Card className="glass-card rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md">
                        <CardContent className="flex items-center justify-between p-5">
                          <div className="flex items-center gap-4">
                            <div
                              className={`h-3 w-3 rounded-full transition-colors ${
                                scan.status === "completed"
                                  ? "bg-green-500"
                                  : scan.status === "running" || scan.status === "pending"
                                    ? "bg-amber-500"
                                    : "bg-red-500"
                              }`}
                            />
                            <div>
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-medium capitalize text-foreground">
                                  {scan.trigger} scan
                                </span>
                                <span
                                  className={`text-xs font-medium capitalize ${
                                    scan.status === "completed"
                                      ? "text-green-600"
                                      : scan.status === "running"
                                        ? "text-amber-600"
                                        : "text-muted-foreground"
                                  }`}
                                >
                                  {scan.status.replace(/_/g, " ")}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mt-0.5">
                                {formatFullDate(scan.startedAt)}
                                {scan.completedAt &&
                                  ` \u00b7 ${Math.round(
                                    (scan.completedAt - scan.startedAt) / 1000
                                  )}s`}
                              </p>
                            </div>
                          </div>
                          {scan.summary && (
                            <div className="flex items-center gap-4 text-sm">
                              {scan.summary.critical > 0 && (
                                <span className="text-red-600 font-medium">
                                  {scan.summary.critical} critical
                                </span>
                              )}
                              {scan.summary.high > 0 && (
                                <span className="text-orange-600 font-medium">
                                  {scan.summary.high} high
                                </span>
                              )}
                              <span className="text-muted-foreground">
                                {scan.summary.total} total
                              </span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </TabsContent>

            <TabsContent value="architecture" className="mt-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ArchitectureDiagram
                  infra={project.detectedInfra || {
                    cdn: project.liveUrl?.includes("vercel") ? "Vercel" : undefined,
                    hosting: project.liveUrl?.includes("vercel")
                      ? "Vercel"
                      : project.liveUrl?.includes("netlify")
                        ? "Netlify"
                        : undefined,
                  }}
                  hldFindings={(project.findings || [])
                    .filter(
                      (f: any) =>
                        f.category === "hld_architecture" ||
                        f.category === "lld_design"
                    )
                    .map((f: any) => ({
                      title: f.title,
                      description: f.plainEnglishExplanation,
                      severity: f.severity,
                      category: f.category,
                    }))}
                />
                {architectureDiagram && (
                  <div className="mt-4 text-sm text-muted-foreground">
                    <p>Architecture diagram from last scan.</p>
                  </div>
                )}
              </motion.div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <RiskTimeline history={(scoreHistory || []).map((s) => ({
                date: s.date,
                score: s.score,
                scanId: s.scanId,
                findingsCount: s.findingsCount,
              }))} />
            </TabsContent>

            <TabsContent value="settings" className="mt-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* Badge & Directory Settings */}
                <Card className="glass-card rounded-xl border shadow-sm">
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="text-base font-medium text-foreground">
                        Trust Badge
                      </h3>
                      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                        Display a Warden Trust Badge on your landing page so
                        visitors, investors, and buyers can verify your
                        security status with one click.
                      </p>
                    </div>

                    {/* Badge toggle */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-foreground">
                          Enable trust badge
                        </span>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Shows a clickable Warden badge on your site
                        </p>
                      </div>
                      <button
                        onClick={() => setBadgeEnabled(!badgeEnabled)}
                        className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${
                          badgeEnabled
                            ? "bg-green-600"
                            : "bg-border/60"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            badgeEnabled ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Directory opt-in toggle */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-foreground">
                          Public directory listing
                        </span>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Appear in the verified companies directory at{" "}
                          <span className="font-mono text-xs">/directory</span>
                        </p>
                      </div>
                      <button
                        onClick={() => setDirectoryOptIn(!directoryOptIn)}
                        className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${
                          directoryOptIn
                            ? "bg-green-600"
                            : "bg-border/60"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            directoryOptIn ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="border-t border-border/20 pt-5">
                      <Button
                        onClick={handleSaveSettings}
                        disabled={saving}
                        className="h-10 rounded-lg px-5 text-sm font-medium"
                      >
                        {saving ? "Saving..." : "Save Settings"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Badge Preview */}
                {badgeEnabled && project.certificate && (
                  <Card className="glass-card rounded-xl border shadow-sm">
                    <CardContent className="p-6 space-y-6">
                      <div>
                        <h3 className="text-base font-medium text-foreground">
                          Badge Preview
                        </h3>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          This is what visitors will see on your site.
                        </p>
                      </div>

                      <div className="flex justify-center">
                        <WardenBadge
                          score={project.certificate.overallScore}
                          verifiedAt={project.certificate.lastVerifiedAt}
                          publicSlug={project.certificate.publicSlug}
                        />
                      </div>

                      <div className="border-t border-border/20 pt-5">
                        <BadgeEmbedCode
                          publicSlug={project.certificate.publicSlug}
                          origin={origin}
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(
                              `<a href="${origin}/verify/${project.certificate!.publicSlug}" target="_blank" rel="noopener noreferrer"><img src="${origin}/api/badge/${project.certificate!.publicSlug}" alt="Warden Trust Score" width="180" height="200" /></a>`
                            );
                            setEmbedCopied(true);
                            setTimeout(() => setEmbedCopied(false), 2000);
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-muted-foreground transition-colors duration-200"
                        >
                          {embedCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-green-600" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy HTML
                            </>
                          )}
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Verification URL */}
                {project.certificate && (
                  <Card className="glass-card rounded-xl border shadow-sm">
                    <CardContent className="p-6">
                      <h3 className="text-base font-medium text-foreground">
                        Public Verification Page
                      </h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        Share this link so anyone can verify your trust
                        certificate without logging in.
                      </p>
                      <div className="mt-4 flex items-center gap-3">
                        <code className="flex-1 rounded-lg border border-border/30 bg-secondary/60 px-4 py-2.5 text-sm font-mono text-foreground truncate">
                          {origin}/verify/{project.certificate.publicSlug}
                        </code>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(
                              `${origin}/verify/${project.certificate!.publicSlug}`
                            );
                            setCopiedId("verify-url");
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="h-10 gap-2 rounded-lg px-4 text-sm shrink-0"
                        >
                          {copiedId === "verify-url" ? (
                            <>
                              <Check className="h-4 w-4 text-green-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Continuous Scanning Settings */}
                <Card className="glass-card rounded-xl border shadow-sm">
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="text-base font-medium text-foreground">
                        Continuous Protection
                      </h3>
                      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                        Automatically re-scan your project on a weekly
                        schedule and via deploy webhooks so your trust
                        certificate stays current.
                      </p>
                    </div>

                    {/* Scheduled scanning toggle */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-medium text-foreground">
                          Weekly auto-scans
                        </span>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Re-scan every 7 days automatically
                        </p>
                      </div>
                      <button
                        onClick={() => setScheduledScan(!scheduledScan)}
                        className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${
                          scheduledScan
                            ? "bg-green-600"
                            : "bg-border/60"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                            scheduledScan ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Webhook secret */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium text-foreground">
                            Deploy webhook
                          </span>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            Trigger a scan whenever you deploy
                          </p>
                        </div>
                      </div>

                      {!webhookSecret ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={generateWebhookSecret}
                          className="h-9 gap-2 rounded-lg px-4 text-sm"
                        >
                          Generate webhook secret
                        </Button>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <code className="flex-1 rounded-lg border border-border/30 bg-secondary/60 px-4 py-2.5 text-xs font-mono text-foreground truncate">
                              {webhookSecret}
                            </code>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(webhookSecret);
                                setSecretCopied(true);
                                setTimeout(() => setSecretCopied(false), 2000);
                              }}
                              className="h-9 w-9 rounded-lg p-0"
                            >
                              {secretCopied ? (
                                <Check className="h-4 w-4 text-green-600" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                          <div className="rounded-lg border border-border/20 bg-secondary/40 p-4">
                            <p className="text-xs text-muted-foreground mb-2">
                              Add this to your deploy pipeline:
                            </p>
                            <pre className="text-xs font-mono text-foreground leading-relaxed whitespace-pre-wrap">
{`curl -X POST ${origin}/webhook/scan?slug=${project.slug} \\
  -H "Authorization: Bearer ${webhookSecret.slice(0, 8)}..."`}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-border/20 pt-5">
                      <Button
                        onClick={handleSaveSettings}
                        disabled={saving}
                        className="h-10 rounded-lg px-5 text-sm font-medium"
                      >
                        {saving ? "Saving..." : "Save Settings"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </WardenLayout>
  );
}
