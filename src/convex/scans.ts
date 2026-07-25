import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, internalAction } from "./_generated/server";
import { Id } from "./_generated/dataModel";

async function getAuthedProject(ctx: any, projectId: Id<"projects">) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  const project = await ctx.db.get(projectId);
  if (!project || project.userId !== userId) throw new Error("Not found");
  return { userId, project };
}

// Trigger a new scan
export const triggerScan = mutation({
  args: {
    projectId: v.id("projects"),
    trigger: v.optional(
      v.union(
        v.literal("manual"),
        v.literal("scheduled"),
        v.literal("webhook"),
        v.literal("event")
      )
    ),
  },
  handler: async (ctx, args) => {
    await getAuthedProject(ctx, args.projectId);

    const scanId = await ctx.db.insert("scans", {
      projectId: args.projectId,
      trigger: args.trigger ?? "manual",
      status: "pending",
      startedAt: Date.now(),
    });

    await ctx.db.patch(args.projectId, {
      updatedAt: Date.now(),
    });

    return scanId;
  },
});

// Mark scan as running
export const startScan = mutation({
  args: { scanId: v.id("scans") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.scanId, {
      status: "running",
    });
  },
});

// Complete a scan with findings and scores
export const completeScan = mutation({
  args: {
    scanId: v.id("scans"),
    findings: v.array(
      v.object({
        title: v.string(),
        description: v.string(),
        plainEnglishExplanation: v.string(),
        technicalRootCause: v.string(),
        severity: v.union(
          v.literal("critical"),
          v.literal("high"),
          v.literal("medium"),
          v.literal("low"),
          v.literal("info")
        ),
        category: v.union(
          v.literal("auth"),
          v.literal("data_exposure"),
          v.literal("dependency_risk"),
          v.literal("configuration"),
          v.literal("agentic_ai"),
          v.literal("hld_architecture"),
          v.literal("lld_design"),
          v.literal("secrets"),
          v.literal("runtime")
        ),
        cwe: v.optional(v.number()),
        location: v.optional(
          v.object({
            file: v.optional(v.string()),
            line: v.optional(v.number()),
            endpoint: v.optional(v.string()),
            service: v.optional(v.string()),
          })
        ),
        fixSnippet: v.optional(v.string()),
        fixPromptCursor: v.optional(v.string()),
        fixPromptLovable: v.optional(v.string()),
      })
    ),
    stackDetected: v.optional(
      v.union(
        v.literal("nextjs"),
        v.literal("react"),
        v.literal("express"),
        v.literal("hono"),
        v.literal("supabase"),
        v.literal("firebase"),
        v.literal("other")
      )
    ),
    detectedInfra: v.optional(
      v.object({
        cdn: v.optional(v.string()),
        dns: v.optional(v.string()),
        hosting: v.optional(v.string()),
        reverseProxy: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const scan = await ctx.db.get(args.scanId);
    if (!scan) throw new Error("Scan not found");

    const now = Date.now();
    const nowNum = now;

    // Insert findings
    const findingIds: Id<"findings">[] = [];
    for (const f of args.findings) {
      const id = await ctx.db.insert("findings", {
        projectId: scan.projectId,
        scanId: args.scanId,
        ...f,
        status: "open",
        firstSeen: nowNum,
      });
      findingIds.push(id);
    }

    // Calculate category scores (0-100, higher is better)
    const categories = {
      auth: 100,
      data_exposure: 100,
      dependency_risk: 100,
      configuration: 100,
      agentic_ai: 100,
      hld_architecture: 100,
      lld_design: 100,
    };

    // Deduct points based on findings per category
    for (const f of args.findings) {
      const deduction =
        f.severity === "critical"
          ? 25
          : f.severity === "high"
            ? 15
            : f.severity === "medium"
              ? 8
              : f.severity === "low"
                ? 3
                : 1;

      const cat = f.category as keyof typeof categories;
      if (cat in categories) {
        categories[cat] = Math.max(0, categories[cat] - deduction);
      }
    }

    const overall = Math.round(
      Object.values(categories).reduce((a, b) => a + b, 0) / 7
    );

    // Create score record
    await ctx.db.insert("scores", {
      projectId: scan.projectId,
      scanId: args.scanId,
      overall,
      categories,
      createdAt: nowNum,
    });

    // Update scan
    const summary = {
      total: args.findings.length,
      critical: args.findings.filter((f) => f.severity === "critical").length,
      high: args.findings.filter((f) => f.severity === "high").length,
      medium: args.findings.filter((f) => f.severity === "medium").length,
      low: args.findings.filter((f) => f.severity === "low").length,
      info: args.findings.filter((f) => f.severity === "info").length,
      verifiedFixes: 0,
    };

    await ctx.db.patch(args.scanId, {
      status: "completed",
      completedAt: nowNum,
      summary,
      stackDetected: args.stackDetected,
    });

    await ctx.db.patch(scan.projectId, {
      lastScanAt: nowNum,
      stackDetected: args.stackDetected,
      detectedInfra: args.detectedInfra,
      updatedAt: nowNum,
    });

    return { scanId: args.scanId, overall, categories, summary };
  },
});

// Get scan details
export const getById = query({
  args: { scanId: v.id("scans") },
  handler: async (ctx, args) => {
    const scan = await ctx.db.get(args.scanId);
    if (!scan) return null;

    const findings = await ctx.db
      .query("findings")
      .withIndex("by_scan", (q) => q.eq("scanId", args.scanId))
      .collect();

    const score = await ctx.db
      .query("scores")
      .withIndex("by_scan", (q) => q.eq("scanId", args.scanId))
      .first();

    return { ...scan, findings, score };
  },
});

// Verify a finding fix (re-scan specific finding)
export const verifyFinding = mutation({
  args: { findingId: v.id("findings"), isFixed: v.boolean() },
  handler: async (ctx, args) => {
    const finding = await ctx.db.get(args.findingId);
    if (!finding) throw new Error("Finding not found");

    const now = Date.now();

    if (args.isFixed) {
      await ctx.db.patch(args.findingId, {
        status: "verified_fixed",
        lastVerified: now,
        verifiedAt: now,
      });

      // Update the scan's verified fixes count
      const scan = await ctx.db.get(finding.scanId);
      if (scan && scan.summary) {
        await ctx.db.patch(finding.scanId, {
          summary: {
            ...scan.summary,
            verifiedFixes: (scan.summary.verifiedFixes || 0) + 1,
          },
        });
      }
    } else {
      await ctx.db.patch(args.findingId, {
        lastVerified: now,
      });
    }
  },
});

// Get recent scans for a project
export const listByProject = query({
  args: { projectId: v.id("projects"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const scans = await ctx.db
      .query("scans")
      .withIndex("by_project_recent", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .take(args.limit ?? 10);

    return scans;
  },
});

// ─── Internal action for scheduled re-scans (called by cron) ────

// Finds all projects with scheduledScanEnabled: true and creates pending scan records.
// This is an internal action — no auth check since it's called by the Convex cron system.
export const runScheduledInternal = internalAction({
  args: {},
  handler: async (ctx: any) => {
    // Fetch all projects and filter for scheduled scans
    const projects = await ctx.db.query("projects").collect();
    const scheduled = projects.filter(
      (p: any) => p.scheduledScanEnabled === true
    );

    const triggered: string[] = [];
    for (const project of scheduled) {
      // Insert a pending scan record
      await ctx.db.insert("scans", {
        projectId: project._id,
        trigger: "scheduled",
        status: "pending",
        startedAt: Date.now(),
      });

      // Update project timestamp
      await ctx.db.patch(project._id, {
        lastScanAt: Date.now(),
        updatedAt: Date.now(),
      });

      triggered.push(project.name ?? project._id);
    }

    return {
      triggered: triggered.length,
      projects: triggered,
    };
  },
});
