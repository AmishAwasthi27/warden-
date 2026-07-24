import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

// Generate a random public slug
function generatePublicSlug(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Issue a new certificate for a project
export const issue = mutation({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== userId) throw new Error("Not found");

    // Get latest score
    const latestScore = await ctx.db
      .query("scores")
      .withIndex("by_project_recent", (q) =>
        q.eq("projectId", args.projectId)
      )
      .order("desc")
      .first();

    if (!latestScore) throw new Error("No scan data available for certificate");

    // Get open findings
    const openFindings = await ctx.db
      .query("findings")
      .withIndex("by_project_status", (q) =>
        q.eq("projectId", args.projectId).eq("status", "open")
      )
      .collect();

    const verifiedFindings = await ctx.db
      .query("findings")
      .withIndex("by_project_status", (q) =>
        q.eq("projectId", args.projectId).eq("status", "verified_fixed")
      )
      .collect();

    // Check for existing non-revoked certificate
    const existingCerts = await ctx.db
      .query("certificates")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    // Revoke old certificates
    for (const cert of existingCerts) {
      if (!cert.isRevoked) {
        await ctx.db.patch(cert._id, { isRevoked: true });
      }
    }

    const now = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    const certId = await ctx.db.insert("certificates", {
      projectId: args.projectId,
      projectName: project.name,
      projectSlug: project.slug,
      publicSlug: generatePublicSlug(),
      overallScore: latestScore.overall,
      categories: latestScore.categories,
      findingsSummary: {
        total: openFindings.length + verifiedFindings.length,
        critical: openFindings.filter((f) => f.severity === "critical").length,
        high: openFindings.filter((f) => f.severity === "high").length,
        medium: openFindings.filter((f) => f.severity === "medium").length,
        low: openFindings.filter((f) => f.severity === "low").length,
        verifiedFixes: verifiedFindings.length,
      },
      lastVerifiedAt: now,
      issuedAt: now,
      expiresAt: now + thirtyDaysMs,
      isRevoked: false,
    });

    return { certId, publicSlug: generatePublicSlug() };
  },
});

// Get a certificate by public slug (public - no auth required)
export const getByPublicSlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const certificate = await ctx.db
      .query("certificates")
      .withIndex("by_public_slug", (q) => q.eq("publicSlug", args.slug))
      .first();

    if (!certificate || certificate.isRevoked) return null;

    // Look up associated project for metadata
    const project = await ctx.db.get(certificate.projectId);
    if (!project) return null;

    // Get the scan that backs this certificate
    const latestScore = await ctx.db
      .query("scores")
      .withIndex("by_project_recent", (q) =>
        q.eq("projectId", certificate.projectId)
      )
      .order("desc")
      .first();

    return {
      ...certificate,
      project: {
        name: project.name,
        slug: project.slug,
        liveUrl: project.liveUrl,
        badgeEnabled: project.badgeEnabled,
      },
      latestScore,
    };
  },
});

// Record a verification lookup (for audit trail)
export const recordLookup = mutation({
  args: {
    certificateId: v.id("certificates"),
    projectSlug: v.string(),
    querierEmail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("verificationLookups", {
      certificateId: args.certificateId,
      projectSlug: args.projectSlug,
      querierEmail: args.querierEmail,
      lookedUpAt: Date.now(),
    });
  },
});

// Get certificate for a project (authenticated)
export const getByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const cert = await ctx.db
      .query("certificates")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .first();

    return cert ?? null;
  },
});

// List verified projects for public directory
export const listVerifiedProjects = query({
  args: {},
  handler: async (ctx) => {
    const certs = await ctx.db
      .query("certificates")
      .order("desc")
      .take(50);

    const verified = [];
    for (const cert of certs) {
      if (cert.isRevoked) continue;
      const project = await ctx.db.get(cert.projectId);
      if (project && project.publicDirectoryOptIn && project.badgeEnabled) {
        verified.push({
          name: project.name,
          slug: project.slug,
          liveUrl: project.liveUrl,
          score: cert.overallScore,
          lastVerified: cert.lastVerifiedAt,
          publicSlug: cert.publicSlug,
        });
      }
    }

    return verified;
  },
});
