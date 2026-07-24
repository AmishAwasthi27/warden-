import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { WardenLayout } from "@/components/WardenLayout";
import { ScoreGauge, CategoryRow } from "@/components/ScoreGauge";
import { api } from "@/convex/_generated/api";
import { useQuery, useMutation, useAction } from "convex/react";
import { useParams, useNavigate } from "react-router";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  RefreshCw,
  ScanLine,
  Shield,
  XCircle,
  Bug,
} from "lucide-react";
import { useState } from "react";

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const project = useQuery(
    api.projects.getById,
    projectId ? { projectId: projectId as any } : "skip"
  );
  const runScan = useAction(api.scanRunner.runScan);
  const verifyFinding = useMutation(api.scans.verifyFinding);
  const issueCertificate = useMutation(api.certificates.issue);
  const [activeTab, setActiveTab] = useState("findings");
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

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

  const severityConfig: Record<
    string,
    { label: string; class: string; icon: any }
  > = {
    critical: {
      label: "Critical",
      class: "text-red-700 bg-red-50 border-red-200",
      icon: XCircle,
    },
    high: {
      label: "High",
      class: "text-orange-700 bg-orange-50 border-orange-200",
      icon: AlertTriangle,
    },
    medium: {
      label: "Medium",
      class: "text-yellow-700 bg-yellow-50 border-yellow-200",
      icon: AlertTriangle,
    },
    low: {
      label: "Low",
      class: "text-slate-700 bg-slate-50 border-slate-200",
      icon: AlertTriangle,
    },
    info: {
      label: "Info",
      class: "text-blue-700 bg-blue-50 border-blue-200",
      icon: AlertTriangle,
    },
  };

  const handleScan = async () => {
    if (!projectId || scanning) return;
    setScanning(true);
    setScanResult(null);
    try {
      const result = await runScan({
        projectId: projectId as any,
        liveUrl: undefined,
      });
      if (result) {
        setScanResult(`Scan complete! Score: ${result.overall}/100 | ${result.summary.total} findings (${result.summary.critical} critical, ${result.summary.high} high)`);
      }
      window.location.reload();
    } catch (err: any) {
      setScanResult(`Scan failed: ${err.message}`);
    } finally {
      setScanning(false);
    }
  };

  const handleVerify = async (findingId: string, isFixed: boolean) => {
    await verifyFinding({ findingId: findingId as any, isFixed });
  };

  const handleIssueCert = async () => {
    if (!projectId) return;
    const result = await issueCertificate({ projectId: projectId as any });
    alert(
      `Certificate issued! Public verification slug: ${result?.publicSlug}`
    );
  };

  if (!project) {
    return (
      <WardenLayout>
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/60 mx-auto">
              <Clock className="h-7 w-7 animate-pulse text-muted-foreground/50" />
            </div>
            <p className="text-base text-muted-foreground">
              Loading project...
            </p>
          </div>
        </div>
      </WardenLayout>
    );
  }

  const findingsBySeverity = (project.findings || []).filter(
    (f) => f.status === "open" || f.status === "fix_sent" || f.status === "fix_applied"
  );
  const verifiedFindings = (project.findings || []).filter(
    (f) => f.status === "verified_fixed"
  );

  return (
    <WardenLayout>
      <div className="space-y-8">
        {/* Back link */}
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to projects
        </button>

        {/* Project header */}
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h1 className="text-2xl font-medium text-foreground">
              {project.name}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:text-foreground transition-colors"
                >
                  {project.liveUrl}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {project.stackDetected && (
                <Badge variant="outline" className="rounded-lg border-border/40 px-2.5 py-0.5 text-xs font-normal">
                  {project.stackDetected}
                </Badge>
              )}
              {project.plan && (
                <span className="text-xs text-muted-foreground">
                  Plan: <span className="capitalize font-medium text-foreground/80">{project.plan}</span>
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
              className="h-10 gap-2 rounded-lg px-4 text-sm font-medium"
            >
              <ScanLine className="h-4 w-4" />
              {scanning ? "Scanning..." : "Run scan"}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleIssueCert}
              className="h-10 gap-2 rounded-lg px-4 text-sm font-medium shadow-lg shadow-foreground/5"
            >
              <FileText className="h-4 w-4" />
              Issue Certificate
            </Button>
          </div>
        </div>

        {/* Stats overview */}
        {project.latestScore && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="glass-card rounded-xl border">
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

            <Card className="glass-card rounded-xl border">
              <CardContent className="p-6">
                <div className="text-sm text-muted-foreground font-medium">Open Findings</div>
                <div className="mt-2 text-3xl font-light tracking-tight tabular-nums text-foreground">
                  {findingsBySeverity.length}
                </div>
                <div className="mt-2 flex items-center gap-3 flex-wrap">
                  {(() => {
                    const c = findingsBySeverity.filter(f => f.severity === "critical").length;
                    const h = findingsBySeverity.filter(f => f.severity === "high").length;
                    return (
                      <>
                        {c > 0 && <span className="flex items-center gap-1 text-xs font-medium text-red-600"><XCircle className="h-3.5 w-3.5" />{c} critical</span>}
                        {h > 0 && <span className="flex items-center gap-1 text-xs font-medium text-orange-600"><AlertTriangle className="h-3.5 w-3.5" />{h} high</span>}
                        {c === 0 && h === 0 && <span className="text-xs text-green-700 font-medium">No critical or high issues</span>}
                      </>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card rounded-xl border">
              <CardContent className="p-6">
                <div className="text-sm text-muted-foreground font-medium">Verified Fixes</div>
                <div className="mt-2 text-3xl font-light tracking-tight tabular-nums text-foreground">
                  {verifiedFindings.length}
                </div>
                <div className="mt-2 text-sm text-muted-foreground/80">
                  {project.scans?.length || 0} scans completed
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card rounded-xl border">
              <CardContent className="p-6">
                <div className="text-sm text-muted-foreground font-medium">Certificate</div>
                <div className="mt-2 text-3xl font-light tracking-tight tabular-nums text-foreground">
                  {project.certificate ? "Active" : "\u2014"}
                </div>
                {project.certificate && (
                  <div className="mt-2 text-sm text-muted-foreground/80">
                    Issued {formatDate(project.certificate.issuedAt)}
                  </div>
                )}
                {!project.certificate && (
                  <div className="mt-2 text-xs text-muted-foreground/60">
                    Run a scan to issue
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="border-b border-border/30 bg-transparent gap-6">
            <TabsTrigger
              value="findings"
              className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all"
            >
              Findings
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all"
            >
              Score Breakdown
            </TabsTrigger>
            <TabsTrigger
              value="scans"
              className="rounded-none border-b-2 border-transparent px-1 py-3 text-sm data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground transition-all"
            >
              Scan History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="findings" className="mt-6 space-y-4">
            {findingsBySeverity.length === 0 && verifiedFindings.length === 0 && (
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
            )}

            {/* Verified findings section */}
            {verifiedFindings.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-green-700">
                  Verified Fixed ({verifiedFindings.length})
                </h3>
                {verifiedFindings.map((f) => (
                  <Card
                    key={f._id}
                    className="glass-card rounded-xl border opacity-60"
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
              </div>
            )}

            {/* Open findings */}
            {findingsBySeverity.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">
                  Open ({findingsBySeverity.length})
                </h3>
                {findingsBySeverity.map((f) => {
                  const sev = severityConfig[f.severity] || severityConfig.info;
                  const SevIcon = sev.icon;
                  return (
                    <Card
                      key={f._id}
                      className="glass-card rounded-xl border shadow-sm transition-all hover:shadow-md"
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start gap-4">
                          <SevIcon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                          <div className="min-w-0 flex-1 space-y-3">
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-base font-medium text-foreground">
                                {f.title}
                              </span>
                              <Badge
                                variant="outline"
                                className={`rounded-lg border px-2.5 py-0.5 text-xs font-medium ${sev.class}`}
                              >
                                {sev.label}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="rounded-lg border-border/40 px-2.5 py-0.5 text-xs font-normal text-muted-foreground"
                              >
                                {f.category.replace(/_/g, " ")}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {f.plainEnglishExplanation}
                            </p>
                            {f.technicalRootCause && (
                              <details className="group">
                                <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors list-none flex items-center gap-1.5">
                                  <RefreshCw className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                                  Technical root cause
                                </summary>
                                <p className="mt-2 text-sm leading-relaxed text-muted-foreground/80 bg-secondary/40 rounded-lg p-3 border border-border/20">
                                  {f.technicalRootCause}
                                </p>
                              </details>
                            )}
                            {f.fixSnippet && (
                              <div>
                                <pre className="overflow-x-auto rounded-lg border border-border/30 bg-secondary/60 p-4 text-sm leading-relaxed font-mono">
                                  {f.fixSnippet}
                                </pre>
                              </div>
                            )}
                            <div className="flex items-center gap-3 pt-1">
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() =>
                                  handleVerify(f._id, true)
                                }
                                className="h-9 gap-2 rounded-lg px-4 text-sm shadow-sm"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                                Verify Fixed
                              </Button>
                              {f.fixPromptCursor && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    navigator.clipboard.writeText(
                                      f.fixPromptCursor!
                                    );
                                  }}
                                  className="h-9 gap-2 rounded-lg px-4 text-sm"
                                >
                                  <Copy className="h-4 w-4" />
                                  Copy Prompt
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="categories" className="mt-6">
            {project.latestScore && (
              <Card className="glass-card rounded-xl border">
                <CardContent className="p-6">
                  <div className="space-y-5">
                    {([
                      ["auth", "Auth & Identity"],
                      ["data_exposure", "Data Exposure"],
                      ["dependency_risk", "Dependencies"],
                      ["configuration", "Configuration"],
                      ["agentic_ai", "AI Attack Surface"],
                      ["hld_architecture", "Architecture — HLD"],
                      ["lld_design", "Architecture — LLD"],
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
            )}
            {!project.latestScore && (
              <Card className="glass-card rounded-xl border">
                <CardContent className="py-12 text-center text-base text-muted-foreground">
                  No score data yet. Run a scan to see your score breakdown.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="scans" className="mt-6 space-y-3">
            {(!project.scans || project.scans.length === 0) && (
              <Card className="glass-card rounded-xl border">
                <CardContent className="py-12 text-center text-base text-muted-foreground">
                  No scans yet. Run your first scan.
                </CardContent>
              </Card>
            )}
            {project.scans?.map((scan) => (
              <Card
                key={scan._id}
                className="glass-card rounded-xl border shadow-sm"
              >
                <CardContent className="flex items-center justify-between p-5">
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-3 w-3 rounded-full ${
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
                          {scan.status}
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
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </WardenLayout>
  );
}
