import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { WardenLayout } from "@/components/WardenLayout";
import { ScoreGauge, CategoryRow } from "@/components/ScoreGauge";
import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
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
  Scan,
  Shield,
  XCircle,
} from "lucide-react";
import { useState } from "react";

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const project = useQuery(
    api.projects.getById,
    projectId ? { projectId: projectId as any } : "skip"
  );
  const triggerScan = useMutation(api.scans.triggerScan);
  const verifyFinding = useMutation(api.scans.verifyFinding);
  const issueCertificate = useMutation(api.certificates.issue);
  const [activeTab, setActiveTab] = useState("findings");
  const [scanning, setScanning] = useState(false);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const severityConfig: Record<
    string,
    { label: string; class: string; icon: any }
  > = {
    critical: {
      label: "Critical",
      class: "text-red-600 bg-red-50 border-red-200",
      icon: XCircle,
    },
    high: {
      label: "High",
      class: "text-orange-600 bg-orange-50 border-orange-200",
      icon: AlertTriangle,
    },
    medium: {
      label: "Medium",
      class: "text-yellow-600 bg-yellow-50 border-yellow-200",
      icon: AlertTriangle,
    },
    low: {
      label: "Low",
      class: "text-slate-600 bg-slate-50 border-slate-200",
      icon: AlertTriangle,
    },
    info: {
      label: "Info",
      class: "text-blue-600 bg-blue-50 border-blue-200",
      icon: AlertTriangle,
    },
  };

  const handleScan = async () => {
    if (!projectId || scanning) return;
    setScanning(true);
    try {
      await triggerScan({ projectId: projectId as any });
      // Simulate scan completion with demo data
      alert(
        "Scan triggered! In production, this would run actual security checks against your repo/live URL."
      );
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
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <Clock className="mx-auto h-6 w-6 animate-pulse text-muted-foreground/40" />
            <p className="mt-3 text-sm text-muted-foreground">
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
      <div className="space-y-6">
        {/* Back link */}
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-3 w-3" />
          Back to projects
        </button>

        {/* Project header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-medium text-foreground">
              {project.name}
            </h1>
            <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  {project.liveUrl}
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {project.stackDetected && (
                <span className="rounded-sm border border-border/60 px-1.5 py-0.5 text-[10px]">
                  {project.stackDetected}
                </span>
              )}
              {project.latestScore && (
                <span className="text-[10px]">
                  Plan: <span className="capitalize">{project.plan}</span>
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleScan}
              disabled={scanning}
              className="h-8 gap-1.5 rounded-sm text-xs"
            >
              <Scan className="h-3.5 w-3.5" />
              {scanning ? "Scanning..." : "Run scan"}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleIssueCert}
              className="h-8 gap-1.5 rounded-sm text-xs"
            >
              <FileText className="h-3.5 w-3.5" />
              Issue Certificate
            </Button>
          </div>
        </div>

        {/* Score overview */}
        {project.latestScore && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-border/40 shadow-none">
              <CardContent className="flex items-center gap-4 p-5">
                <ScoreGauge
                  score={project.latestScore.overall}
                  size="md"
                  showLabel={false}
                />
                <div>
                  <div className="text-2xl font-light tracking-tight text-foreground">
                    {project.latestScore.overall}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    Trust Score
                  </div>
                  {project.scans?.[0]?.completedAt && (
                    <div className="mt-1 text-[9px] text-muted-foreground/60">
                      Last verified {formatDate(project.scans[0].completedAt)}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-none">
              <CardContent className="p-5">
                <div className="text-[10px] text-muted-foreground">Open Findings</div>
                <div className="mt-1 text-2xl font-light tracking-tight text-foreground">
                  {findingsBySeverity.length}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  {(() => {
                    const c = findingsBySeverity.filter(f => f.severity === "critical").length;
                    const h = findingsBySeverity.filter(f => f.severity === "high").length;
                    return (
                      <>
                        {c > 0 && <span className="text-[10px] text-red-600">{c} critical</span>}
                        {h > 0 && <span className="text-[10px] text-orange-600">{h} high</span>}
                        {c === 0 && h === 0 && <span className="text-[10px] text-green-700">No critical or high issues</span>}
                      </>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-none">
              <CardContent className="p-5">
                <div className="text-[10px] text-muted-foreground">Verified Fixes</div>
                <div className="mt-1 text-2xl font-light tracking-tight text-foreground">
                  {verifiedFindings.length}
                </div>
                <div className="mt-1 text-[10px] text-muted-foreground">
                  {project.scans?.length || 0} scans completed
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-none">
              <CardContent className="p-5">
                <div className="text-[10px] text-muted-foreground">Certificate</div>
                <div className="mt-1 text-2xl font-light tracking-tight text-foreground">
                  {project.certificate ? "Active" : "—"}
                </div>
                {project.certificate && (
                  <div className="mt-1 text-[10px] text-muted-foreground">
                    Issued {formatDate(project.certificate.issuedAt)}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="border-b border-border/40 bg-transparent">
            <TabsTrigger
              value="findings"
              className="rounded-none border-b-2 border-transparent px-4 py-2 text-xs data-[state=active]:border-foreground data-[state=active]:text-foreground"
            >
              Findings
            </TabsTrigger>
            <TabsTrigger
              value="categories"
              className="rounded-none border-b-2 border-transparent px-4 py-2 text-xs data-[state=active]:border-foreground data-[state=active]:text-foreground"
            >
              Score Breakdown
            </TabsTrigger>
            <TabsTrigger
              value="scans"
              className="rounded-none border-b-2 border-transparent px-4 py-2 text-xs data-[state=active]:border-foreground data-[state=active]:text-foreground"
            >
              Scan History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="findings" className="mt-4 space-y-3">
            {findingsBySeverity.length === 0 && verifiedFindings.length === 0 && (
              <Card className="border-border/40 shadow-none">
                <CardContent className="flex flex-col items-center py-12">
                  <Shield className="mb-3 h-6 w-6 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">
                    No findings yet. Run your first scan.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Verified findings section */}
            {verifiedFindings.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-medium text-green-700">
                  Verified Fixed ({verifiedFindings.length})
                </h3>
                {verifiedFindings.map((f) => (
                  <Card
                    key={f._id}
                    className="border-border/40 shadow-none opacity-60"
                  >
                    <CardContent className="flex items-start gap-3 p-4">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground line-through">
                            {f.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {f.plainEnglishExplanation}
                        </p>
                        {f.verifiedAt && (
                          <p className="mt-1 text-[10px] text-green-700">
                            Verified fixed {formatDate(f.verifiedAt)}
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
              <div className="space-y-2">
                <h3 className="text-xs font-medium text-foreground">
                  Open ({findingsBySeverity.length})
                </h3>
                {findingsBySeverity.map((f) => {
                  const sev = severityConfig[f.severity] || severityConfig.info;
                  const SevIcon = sev.icon;
                  return (
                    <Card
                      key={f._id}
                      className="border-border/40 shadow-none"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <SevIcon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-foreground">
                                {f.title}
                              </span>
                              <Badge
                                variant="outline"
                                className={`rounded-sm border px-1.5 py-0 text-[9px] font-normal ${sev.class}`}
                              >
                                {sev.label}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="rounded-sm border border-border/60 px-1.5 py-0 text-[9px] font-normal text-muted-foreground"
                              >
                                {f.category.replace("_", " ")}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {f.plainEnglishExplanation}
                            </p>
                            {f.technicalRootCause && (
                              <details className="mt-2">
                                <summary className="cursor-pointer text-[10px] text-muted-foreground hover:text-foreground">
                                  Technical root cause
                                </summary>
                                <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground/80">
                                  {f.technicalRootCause}
                                </p>
                              </details>
                            )}
                            {f.fixSnippet && (
                              <div className="mt-2">
                                <pre className="overflow-x-auto rounded-sm border border-border/60 bg-secondary p-2 text-[10px] leading-relaxed">
                                  {f.fixSnippet}
                                </pre>
                              </div>
                            )}
                            <div className="mt-3 flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleVerify(f._id, true)
                                }
                                className="h-7 gap-1 rounded-sm text-[10px]"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Verify Fixed
                              </Button>
                              {f.fixPromptCursor && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    navigator.clipboard.writeText(
                                      f.fixPromptCursor!
                                    );
                                  }}
                                  className="h-7 gap-1 rounded-sm text-[10px]"
                                >
                                  <Copy className="h-3 w-3" />
                                  Copy Cursor Prompt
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

          <TabsContent value="categories" className="mt-4">
            {project.latestScore && (
              <Card className="border-border/40 shadow-none">
                <CardContent className="p-5">
                  <div className="space-y-4">
                    <CategoryRow
                      label="auth"
                      score={project.latestScore.categories.auth}
                    />
                    <CategoryRow
                      label="data_exposure"
                      score={project.latestScore.categories.data_exposure}
                    />
                    <CategoryRow
                      label="dependency_risk"
                      score={project.latestScore.categories.dependency_risk}
                    />
                    <CategoryRow
                      label="configuration"
                      score={project.latestScore.categories.configuration}
                    />
                    <CategoryRow
                      label="agentic_ai"
                      score={project.latestScore.categories.agentic_ai}
                    />
                    <CategoryRow
                      label="hld_architecture"
                      score={project.latestScore.categories.hld_architecture}
                    />
                    <CategoryRow
                      label="lld_design"
                      score={project.latestScore.categories.lld_design}
                    />
                  </div>
                </CardContent>
              </Card>
            )}
            {!project.latestScore && (
              <Card className="border-border/40 shadow-none">
                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                  No score data yet. Run a scan to see your score breakdown.
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="scans" className="mt-4 space-y-2">
            {(!project.scans || project.scans.length === 0) && (
              <Card className="border-border/40 shadow-none">
                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                  No scans yet. Run your first scan.
                </CardContent>
              </Card>
            )}
            {project.scans?.map((scan) => (
              <Card
                key={scan._id}
                className="border-border/40 shadow-none"
              >
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        scan.status === "completed"
                          ? "bg-green-600"
                          : scan.status === "running" || scan.status === "pending"
                            ? "bg-amber-500"
                            : "bg-red-500"
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium capitalize text-foreground">
                          {scan.trigger} scan
                        </span>
                        <span
                          className={`text-[10px] capitalize ${
                            scan.status === "completed"
                              ? "text-green-700"
                              : scan.status === "running"
                                ? "text-amber-600"
                                : "text-muted-foreground"
                          }`}
                        >
                          {scan.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDate(scan.startedAt)}
                        {scan.completedAt &&
                          ` · ${Math.round(
                            (scan.completedAt - scan.startedAt) / 1000
                          )}s`}
                      </p>
                    </div>
                  </div>
                  {scan.summary && (
                    <div className="flex items-center gap-3 text-[10px]">
                      {scan.summary.critical > 0 && (
                        <span className="text-red-600">
                          {scan.summary.critical} critical
                        </span>
                      )}
                      {scan.summary.high > 0 && (
                        <span className="text-orange-600">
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
