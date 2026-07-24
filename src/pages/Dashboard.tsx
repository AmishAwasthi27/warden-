import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WardenLayout } from "@/components/WardenLayout";
import { ScoreGauge } from "@/components/ScoreGauge";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import {
  ArrowRight,
  Plus,
  RefreshCw,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
} from "lucide-react";
import { useNavigate } from "react-router";
import { useState } from "react";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const projects = useQuery(api.projects.list);
  const createProject = useMutation(api.projects.create);
  const [showNewProject, setShowNewProject] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const id = await createProject({
      name: newName.trim(),
      liveUrl: newUrl.trim() || undefined,
    });
    setShowNewProject(false);
    setNewName("");
    setNewUrl("");
    navigate(`/project/${id}`);
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHrs < 1) return "Just now";
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-700";
    if (score >= 60) return "text-yellow-700";
    if (score >= 40) return "text-orange-700";
    return "text-red-700";
  };

  return (
    <WardenLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-medium text-foreground">
              Projects
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {projects === undefined
                ? "Loading..."
                : `${projects.length} project${projects.length !== 1 ? "s" : ""} monitored`}
            </p>
          </div>
          <Button
            onClick={() => setShowNewProject(true)}
            size="sm"
            className="h-8 gap-1.5 rounded-sm text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </Button>
        </div>

        {/* New Project Form */}
        {showNewProject && (
          <Card className="border-border/60 shadow-none">
            <CardContent className="p-5">
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground">
                    Project name
                  </label>
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., My SaaS App"
                    className="mt-1 block w-full rounded-sm border border-border/60 bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-foreground/30 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreate();
                    }}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">
                    Live URL (optional)
                  </label>
                  <input
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://yourapp.com"
                    className="mt-1 block w-full rounded-sm border border-border/60 bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-foreground/30 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreate();
                    }}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleCreate}
                    size="sm"
                    className="h-8 rounded-sm text-xs"
                    disabled={!newName.trim()}
                  >
                    Create Project
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowNewProject(false)}
                    className="h-8 rounded-sm text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {projects !== undefined && projects.length === 0 && !showNewProject && (
          <Card className="border-border/40 shadow-none">
            <CardContent className="flex flex-col items-center py-16">
              <Shield className="mb-4 h-8 w-8 text-muted-foreground/40" />
              <h3 className="text-sm font-medium text-foreground">
                No projects yet
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your first project to start scanning for security issues.
              </p>
              <Button
                onClick={() => setShowNewProject(true)}
                size="sm"
                className="mt-6 h-8 gap-1.5 rounded-sm text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add your first project
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Project Grid */}
        {projects && projects.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <button
                key={project._id}
                onClick={() => navigate(`/project/${project._id}`)}
                className="group block text-left"
              >
                <Card className="border-border/40 shadow-none transition-all hover:border-border/80">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-medium text-foreground">
                          {project.name}
                        </h3>
                        {project.liveUrl && (
                          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                            {project.liveUrl}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="ml-2 mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/0 transition-all group-hover:text-muted-foreground" />
                    </div>

                    {/* Score */}
                    {project.latestScore && (
                      <div className="mt-4 flex items-center gap-3">
                        <span
                          className={`text-2xl font-light tracking-tight ${getScoreColor(project.latestScore.overall)}`}
                        >
                          {project.latestScore.overall}
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[10px] text-muted-foreground">
                            Trust Score
                          </span>
                          {project.latestScan?.completedAt && (
                            <span className="text-[9px] text-muted-foreground/60">
                              Last scan {formatDate(project.latestScan.completedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Findings summary */}
                    {project.latestScan?.summary && (
                      <div className="mt-3 flex items-center gap-3 border-t border-border/40 pt-3">
                        {project.latestScan.summary.critical > 0 && (
                          <span className="flex items-center gap-1 text-[10px] text-red-600">
                            <AlertTriangle className="h-3 w-3" />
                            {project.latestScan.summary.critical} critical
                          </span>
                        )}
                        {project.latestScan.summary.high > 0 && (
                          <span className="flex items-center gap-1 text-[10px] text-orange-600">
                            <AlertTriangle className="h-3 w-3" />
                            {project.latestScan.summary.high} high
                          </span>
                        )}
                        {project.latestScan.summary.verifiedFixes > 0 && (
                          <span className="flex items-center gap-1 text-[10px] text-green-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {project.latestScan.summary.verifiedFixes} fixed
                          </span>
                        )}
                        {project.latestScan.summary.critical === 0 &&
                          project.latestScan.summary.high === 0 &&
                          project.latestScan.summary.verifiedFixes === 0 && (
                            <span className="text-[10px] text-muted-foreground">
                              {project.openFindingsCount} open findings
                            </span>
                          )}
                      </div>
                    )}

                    {!project.latestScan && (
                      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        Scan pending...
                      </div>
                    )}
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        )}
      </div>
    </WardenLayout>
  );
}
