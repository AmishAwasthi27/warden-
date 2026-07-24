import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WardenLayout } from "@/components/WardenLayout";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/convex/_generated/api";
import { useQuery, useMutation } from "convex/react";
import {
  ArrowRight,
  Plus,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderOpen,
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
            <h1 className="text-2xl font-medium text-foreground">
              Projects
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {projects === undefined
                ? "Loading..."
                : `${projects.length} project${projects.length !== 1 ? "s" : ""} monitored`}
            </p>
          </div>
          <Button
            onClick={() => setShowNewProject(true)}
            className="h-10 gap-2 rounded-lg px-4 text-sm font-medium shadow-lg shadow-foreground/5"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>

        {/* New Project Form */}
        {showNewProject && (
          <Card className="glass-card-strong rounded-xl border shadow-lg">
            <CardContent className="p-6">
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Project name
                  </label>
                  <input
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., My SaaS App"
                    className="mt-1.5 block w-full rounded-lg border border-border/40 bg-background/60 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-foreground/30 focus:outline-none focus:ring-1 focus:ring-foreground/10 transition-all"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreate();
                    }}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Live URL (optional)
                  </label>
                  <input
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://yourapp.com"
                    className="mt-1.5 block w-full rounded-lg border border-border/40 bg-background/60 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-foreground/30 focus:outline-none focus:ring-1 focus:ring-foreground/10 transition-all"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreate();
                    }}
                  />
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <Button
                    onClick={handleCreate}
                    className="h-10 rounded-lg px-5 text-sm font-medium"
                    disabled={!newName.trim()}
                  >
                    Create Project
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowNewProject(false)}
                    className="h-10 rounded-lg px-4 text-sm"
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
          <Card className="glass-card rounded-xl border shadow-sm">
            <CardContent className="flex flex-col items-center py-20">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/80">
                <FolderOpen className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <h3 className="text-lg font-medium text-foreground">
                No projects yet
              </h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-sm text-center">
                Add your first project to start scanning for security issues and
                generate a verifiable trust certificate.
              </p>
              <Button
                onClick={() => setShowNewProject(true)}
                className="mt-8 h-10 gap-2 rounded-lg px-5 text-sm font-medium shadow-lg shadow-foreground/5"
              >
                <Plus className="h-4 w-4" />
                Add your first project
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Project Grid */}
        {projects && projects.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <button
                key={project._id}
                onClick={() => navigate(`/project/${project._id}`)}
                className="group block text-left"
              >
                <Card className="glass-card rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md hover:border-border/50">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-medium text-foreground">
                          {project.name}
                        </h3>
                        {project.liveUrl && (
                          <p className="mt-1 flex items-center gap-1 truncate text-sm text-muted-foreground">
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            {project.liveUrl}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="ml-3 mt-1.5 h-4 w-4 shrink-0 text-muted-foreground/0 transition-all group-hover:text-muted-foreground" />
                    </div>

                    {/* Score */}
                    {project.latestScore && (
                      <div className="mt-5 flex items-center gap-4">
                        <span
                          className={`text-3xl font-light tracking-tight tabular-nums ${getScoreColor(project.latestScore.overall)}`}
                        >
                          {project.latestScore.overall}
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm text-muted-foreground">
                            Trust Score
                          </span>
                          {project.latestScan?.completedAt && (
                            <span className="text-xs text-muted-foreground/60">
                              Last scan {formatDate(project.latestScan.completedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Findings summary */}
                    {project.latestScan?.summary && (
                      <div className="mt-4 flex items-center gap-4 border-t border-border/30 pt-4">
                        {project.latestScan.summary.critical > 0 && (
                          <span className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {project.latestScan.summary.critical} critical
                          </span>
                        )}
                        {project.latestScan.summary.high > 0 && (
                          <span className="flex items-center gap-1.5 text-xs text-orange-600 font-medium">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {project.latestScan.summary.high} high
                          </span>
                        )}
                        {project.latestScan.summary.verifiedFixes > 0 && (
                          <span className="flex items-center gap-1.5 text-xs text-green-700 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {project.latestScan.summary.verifiedFixes} fixed
                          </span>
                        )}
                        {project.latestScan.summary.critical === 0 &&
                          project.latestScan.summary.high === 0 &&
                          project.latestScan.summary.verifiedFixes === 0 && (
                            <span className="text-xs text-muted-foreground">
                              {project.openFindingsCount} open findings
                            </span>
                          )}
                      </div>
                    )}

                    {!project.latestScan && (
                      <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground border-t border-border/30 pt-4">
                        <Clock className="h-4 w-4" />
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
