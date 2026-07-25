import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicLayout } from "@/components/WardenLayout";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  Shield,
  Search,
  ExternalLink,
  BadgeCheck,
  ArrowRight,
  Building2,
  TrendingUp,
  Users,
  FileSearch,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

export default function PublicDirectory() {
  const navigate = useNavigate();
  const verifiedProjects = useQuery(api.certificates.listVerifiedProjects);
  const [searchQuery, setSearchQuery] = useState("");
  const [lookupSlug, setLookupSlug] = useState("");

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-700";
    if (score >= 60) return "text-yellow-700";
    if (score >= 40) return "text-orange-700";
    return "text-red-700";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-green-50 border-green-200/60";
    if (score >= 60) return "bg-yellow-50 border-yellow-200/60";
    if (score >= 40) return "bg-orange-50 border-orange-200/60";
    return "bg-red-50 border-red-200/60";
  };

  const filtered =
    verifiedProjects?.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.slug.toLowerCase().includes(searchQuery.toLowerCase())
    ) ?? [];

  const handleBuyerLookup = () => {
    const slug = lookupSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (slug) {
      navigate(`/verify/${slug}`);
    }
  };

  return (
    <PublicLayout>
      <div className="space-y-10 pb-20">
        {/* Hero section */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-2xl border border-border/20 bg-gradient-to-b from-secondary/30 to-transparent p-8 sm:p-12"
        >
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <div className="mb-5 flex justify-center">
              <div className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-1.5">
                <Shield className="h-3.5 w-3.5 text-foreground/70" />
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/60">
                  Verified by Warden
                </span>
              </div>
            </div>
            <h1 className="font-display text-4xl font-light tracking-tight text-foreground sm:text-5xl">
              Security-verified companies
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground leading-relaxed">
              Browse companies that have completed a Warden security review and
              published their verified trust certificate. Each entry is
              independently verifiable.
            </p>
          </div>
        </motion.div>

        {/* Buyer lookup tool */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="mx-auto max-w-xl"
        >
          <Card className="glass-card-strong rounded-xl border shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/80">
                  <FileSearch className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-medium text-foreground">
                    Verify a company
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Enter a company&apos;s verification slug to check their
                    current Warden Trust Score and security status.
                  </p>
                  <div className="mt-4 flex gap-3">
                    <input
                      value={lookupSlug}
                      onChange={(e) => setLookupSlug(e.target.value)}
                      placeholder="e.g., my-saas-app"
                      className="block flex-1 rounded-lg border border-border/40 bg-background/60 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-foreground/30 focus:outline-none focus:ring-1 focus:ring-foreground/10 transition-all"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleBuyerLookup();
                      }}
                    />
                    <Button
                      onClick={handleBuyerLookup}
                      disabled={!lookupSlug.trim()}
                      className="h-10 gap-2 rounded-lg px-4 text-sm font-medium shadow-sm"
                    >
                      <Search className="h-4 w-4" />
                      Look up
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats bar */}
        {verifiedProjects && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="grid gap-4 sm:grid-cols-3"
          >
            <Card className="glass-card rounded-xl border">
              <CardContent className="flex items-center gap-4 p-5">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="text-2xl font-light tabular-nums text-foreground">
                    {verifiedProjects.length}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Verified Companies
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-card rounded-xl border">
              <CardContent className="flex items-center gap-4 p-5">
                <BadgeCheck className="h-5 w-5 text-green-600" />
                <div>
                  <div className="text-2xl font-light tabular-nums text-foreground">
                    {verifiedProjects.length > 0
                      ? Math.round(
                          verifiedProjects.reduce((a, b) => a + b.score, 0) /
                            verifiedProjects.length
                        )
                      : "—"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Average Score
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass-card rounded-xl border">
              <CardContent className="flex items-center gap-4 p-5">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <div className="text-2xl font-light tabular-nums text-foreground">
                    {verifiedProjects.length > 0
                      ? verifiedProjects.filter((p) => p.score >= 80).length
                      : "—"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Top Rated (80+)
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Search */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="relative"
        >
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search verified companies..."
            className="block w-full rounded-xl border border-border/30 bg-background/50 pl-11 pr-4 py-3.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-foreground/30 focus:outline-none focus:ring-1 focus:ring-foreground/10 transition-all backdrop-blur-sm"
          />
        </motion.div>

        {/* Loading state */}
        {verifiedProjects === undefined && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card rounded-xl border p-6 space-y-3">
                <div className="skeleton h-5 w-2/3" />
                <div className="skeleton h-3 w-1/2" />
                <div className="mt-4 skeleton h-10 w-20" />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {verifiedProjects !== undefined && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/60 mx-auto">
              <Search className="h-7 w-7 text-muted-foreground/50" />
            </div>
            <p className="text-base text-muted-foreground">
              {searchQuery
                ? `No companies matching "${searchQuery}"`
                : "No verified companies yet"}
            </p>
            {searchQuery && (
              <p className="mt-2 text-sm text-muted-foreground/70">
                Try a different search term or browse the full list.
              </p>
            )}
            {!searchQuery && (
              <p className="mt-2 text-sm text-muted-foreground/70">
                Companies appear here once they publish their Warden Trust
                Certificate.
              </p>
            )}
          </motion.div>
        )}

        {/* Directory grid */}
        {filtered.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, i) => (
              <motion.div
                key={project.publicSlug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
              >
                <button
                  onClick={() => navigate(`/verify/${project.publicSlug}`)}
                  className="group block w-full text-left"
                >
                  <Card className="glass-card rounded-xl border shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 hover:border-border/50">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-medium text-foreground group-hover:text-foreground/90 transition-colors truncate">
                            {project.name}
                          </h3>
                          {project.liveUrl && (
                            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground truncate">
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                              {project.liveUrl}
                            </p>
                          )}
                        </div>
                        <ArrowRight className="ml-3 mt-1 h-4 w-4 shrink-0 text-muted-foreground/0 transition-all duration-200 group-hover:text-muted-foreground group-hover:translate-x-0.5" />
                      </div>

                      <div className="mt-5 flex items-center gap-4">
                        <div
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 ${getScoreBg(project.score)}`}
                        >
                          <Shield
                            className={`h-4 w-4 ${getScoreColor(project.score)}`}
                          />
                          <span
                            className={`text-lg font-light tabular-nums ${getScoreColor(project.score)}`}
                          >
                            {project.score}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-medium text-muted-foreground">
                            Trust Score
                          </span>
                          <span className="text-xs text-muted-foreground/60">
                            Verified {formatDate(project.lastVerified)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-1.5 text-sm text-foreground underline-offset-4 group-hover:underline transition-all">
                        View certificate
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </div>
                    </CardContent>
                  </Card>
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
