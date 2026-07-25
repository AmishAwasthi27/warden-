import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query, QueryCtx } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

async function getAuthedUser(ctx: QueryCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

// Create a new project
export const create = mutation({
  args: {
    name: v.string(),
    repoUrl: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthedUser(ctx);
    const slug = args.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 50);

    const now = Date.now();

    const projectId = await ctx.db.insert("projects", {
      name: args.name,
      slug,
      userId,
      plan: "free",
      repoUrl: args.repoUrl,
      liveUrl: args.liveUrl,
      badgeEnabled: false,
      publicDirectoryOptIn: false,
      createdAt: now,
      updatedAt: now,
    });

    // Schedule initial scan
    await ctx.db.insert("scans", {
      projectId,
      trigger: "manual",
      status: "pending",
      startedAt: now,
    });

    return projectId;
  },
});

// Get all projects for current user
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthedUser(ctx);
    const projects = await ctx.db
      .query("projects")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    // Enrich with latest scan info
    const enriched = await Promise.all(
      projects.map(async (project) => {
        const latestScan = await ctx.db
          .query("scans")
          .withIndex("by_project_recent", (q) => q.eq("projectId", project._id))
          .order("desc")
          .first();

        const latestScore = latestScan
          ? await ctx.db
              .query("scores")
              .withIndex("by_scan", (q) => q.eq("scanId", latestScan._id))
              .first()
          : null;

        const openFindings = await ctx.db
          .query("findings")
          .withIndex("by_project_status", (q) =>
            q.eq("projectId", project._id).eq("status", "open")
          )
          .collect();

        return {
          ...project,
          latestScan,
          latestScore,
          openFindingsCount: openFindings.length,
        };
      })
    );

    return enriched;
  },
});

// Get a single project by ID
export const getById = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await getAuthedUser(ctx);
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== userId) return null;

    const scans = await ctx.db
      .query("scans")
      .withIndex("by_project_recent", (q) => q.eq("projectId", project._id))
      .order("desc")
      .take(20);

    const latestScore = scans[0]
      ? await ctx.db
          .query("scores")
          .withIndex("by_scan", (q) => q.eq("scanId", scans[0]._id))
          .first()
      : null;

    const findings = await ctx.db
      .query("findings")
      .withIndex("by_project", (q) => q.eq("projectId", project._id))
      .collect();

    const certificate = await ctx.db
      .query("certificates")
      .withIndex("by_project", (q) => q.eq("projectId", project._id))
      .order("desc")
      .first();

    return {
      ...project,
      scans,
      latestScore,
      findings,
      certificate,
    };
  },
});

// Update project settings
export const update = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.optional(v.string()),
    repoUrl: v.optional(v.string()),
    liveUrl: v.optional(v.string()),
    badgeEnabled: v.optional(v.boolean()),
    publicDirectoryOptIn: v.optional(v.boolean()),
    scheduledScanEnabled: v.optional(v.boolean()),
    webhookSecret: v.optional(v.string()),
    plan: v.optional(
      v.union(
        v.literal("free"),
        v.literal("founder"),
        v.literal("raising"),
        v.literal("agency")
      )
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthedUser(ctx);
    const { projectId, ...updates } = args;
    const project = await ctx.db.get(projectId);
    if (!project || project.userId !== userId) throw new Error("Not found");

    await ctx.db.patch(projectId, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

// Get a project by slug (public, no auth required — used by webhook)
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
    return project ?? null;
  },
});

// List projects with scheduled scanning enabled (internal, no auth — used by cron)
export const listScheduled = query({
  args: {},
  handler: async (ctx) => {
    // Fetch all projects and filter for scheduled scans
    // Convex doesn't support compound indexes with optional fields, so we collect and filter
    const projects = await ctx.db.query("projects").collect();
    return projects.filter((p) => p.scheduledScanEnabled === true);
  },
});

// Get score history for a project
export const getScoreHistory = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== userId) return null;

    const scores = await ctx.db
      .query("scores")
      .withIndex("by_project_recent", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .take(20);

    // Attach finding counts per scan for context
    const enriched = await Promise.all(
      scores.map(async (score) => {
        const scan = await ctx.db.get(score.scanId);
        return {
          date: score.createdAt,
          score: score.overall,
          scanId: score.scanId,
          findingsCount: scan?.summary?.total,
        };
      })
    );

    return enriched.reverse(); // chronological order
  },
});

// Get the latest architecture diagram for a project
export const getArchitectureDiagram = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== userId) return null;

    const diagram = await ctx.db
      .query("architectureDiagrams")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .first();

    return diagram ?? null;
  },
});

// Delete a project
export const remove = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await getAuthedUser(ctx);
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== userId) throw new Error("Not found");

    // Delete associated data
    const scans = await ctx.db
      .query("scans")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    for (const scan of scans) {
      const findings = await ctx.db
        .query("findings")
        .withIndex("by_scan", (q) => q.eq("scanId", scan._id))
        .collect();
      for (const f of findings) await ctx.db.delete(f._id);
      await ctx.db.delete(scan._id);
    }

    const scores = await ctx.db
      .query("scores")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    for (const s of scores) await ctx.db.delete(s._id);

    const certs = await ctx.db
      .query("certificates")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    for (const c of certs) await ctx.db.delete(c._id);

    await ctx.db.delete(args.projectId);
  },
});
