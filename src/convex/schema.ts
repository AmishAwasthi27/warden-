import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

// --- Warden-specific validators ---

export const StackType = v.union(
  v.literal("nextjs"),
  v.literal("react"),
  v.literal("express"),
  v.literal("hono"),
  v.literal("supabase"),
  v.literal("firebase"),
  v.literal("other"),
);
export type StackType = Infer<typeof StackType>;

export const TriggerType = v.union(
  v.literal("manual"),
  v.literal("scheduled"),
  v.literal("webhook"),
  v.literal("event"),
);
export type TriggerType = Infer<typeof TriggerType>;

export const Severity = v.union(
  v.literal("critical"),
  v.literal("high"),
  v.literal("medium"),
  v.literal("low"),
  v.literal("info"),
);
export type Severity = Infer<typeof Severity>;

export const FindingCategory = v.union(
  v.literal("auth"),
  v.literal("data_exposure"),
  v.literal("dependency_risk"),
  v.literal("configuration"),
  v.literal("agentic_ai"),
  v.literal("hld_architecture"),
  v.literal("lld_design"),
  v.literal("secrets"),
  v.literal("runtime"),
);
export type FindingCategory = Infer<typeof FindingCategory>;

export const FindingStatus = v.union(
  v.literal("open"),
  v.literal("fix_sent"),
  v.literal("fix_applied"),
  v.literal("verified_fixed"),
  v.literal("dismissed"),
);
export type FindingStatus = Infer<typeof FindingStatus>;

export const ProjectPlan = v.union(
  v.literal("free"),
  v.literal("founder"),
  v.literal("raising"),
  v.literal("agency"),
);
export type ProjectPlan = Infer<typeof ProjectPlan>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables,

    // the users table
    users: defineTable({
      name: v.optional(v.string()),
      image: v.optional(v.string()),
      email: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      role: v.optional(roleValidator),
    }).index("email", ["email"]),

    // === Warden tables ===

    // Projects
    projects: defineTable({
      name: v.string(),
      slug: v.string(),
      userId: v.id("users"),
      plan: ProjectPlan,
      repoUrl: v.optional(v.string()),
      liveUrl: v.optional(v.string()),
      stackDetected: v.optional(StackType),
      detectedInfra: v.optional(
        v.object({
          cdn: v.optional(v.string()),
          dns: v.optional(v.string()),
          hosting: v.optional(v.string()),
          reverseProxy: v.optional(v.string()),
        })
      ),
      integrations: v.optional(
        v.object({
          githubConnected: v.boolean(),
          githubInstallationId: v.optional(v.string()),
        })
      ),
      badgeEnabled: v.boolean(),
      publicDirectoryOptIn: v.boolean(),
      scheduledScanEnabled: v.optional(v.boolean()),
      webhookSecret: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
      lastScanAt: v.optional(v.number()),
    })
      .index("by_user", ["userId"])
      .index("by_slug", ["slug"]),

    // Scans
    scans: defineTable({
      projectId: v.id("projects"),
      trigger: TriggerType,
      status: v.union(
        v.literal("pending"),
        v.literal("running"),
        v.literal("completed"),
        v.literal("failed"),
      ),
      stackDetected: v.optional(StackType),
      startedAt: v.number(),
      completedAt: v.optional(v.number()),
      error: v.optional(v.string()),
      summary: v.optional(
        v.object({
          total: v.number(),
          critical: v.number(),
          high: v.number(),
          medium: v.number(),
          low: v.number(),
          info: v.number(),
          verifiedFixes: v.number(),
        })
      ),
    })
      .index("by_project", ["projectId"])
      .index("by_project_recent", ["projectId", "startedAt"]),

    // Findings
    findings: defineTable({
      projectId: v.id("projects"),
      scanId: v.id("scans"),
      title: v.string(),
      description: v.string(),
      plainEnglishExplanation: v.string(),
      technicalRootCause: v.string(),
      severity: Severity,
      category: FindingCategory,
      cwe: v.optional(v.number()),
      status: FindingStatus,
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
      firstSeen: v.number(),
      lastVerified: v.optional(v.number()),
      verifiedAt: v.optional(v.number()),
    })
      .index("by_project", ["projectId"])
      .index("by_scan", ["scanId"])
      .index("by_project_status", ["projectId", "status"])
      .index("by_project_severity", ["projectId", "severity"]),

    // Scores (immutable snapshots per scan)
    scores: defineTable({
      projectId: v.id("projects"),
      scanId: v.id("scans"),
      overall: v.number(),
      categories: v.object({
        auth: v.number(),
        data_exposure: v.number(),
        dependency_risk: v.number(),
        configuration: v.number(),
        agentic_ai: v.number(),
        hld_architecture: v.number(),
        lld_design: v.number(),
      }),
      createdAt: v.number(),
    })
      .index("by_project", ["projectId"])
      .index("by_scan", ["scanId"])
      .index("by_project_recent", ["projectId", "createdAt"]),

    // Architecture diagrams (versioned per scan)
    architectureDiagrams: defineTable({
      projectId: v.id("projects"),
      scanId: v.id("scans"),
      diagramData: v.string(),
      detectedInfra: v.object({
        cdn: v.optional(v.string()),
        dns: v.optional(v.string()),
        hosting: v.optional(v.string()),
        reverseProxy: v.optional(v.string()),
        services: v.optional(v.array(v.string())),
      }),
      hldFindings: v.optional(
        v.array(
          v.object({
            title: v.string(),
            description: v.string(),
            severity: Severity,
            category: v.string(),
          })
        )
      ),
      lldFindings: v.optional(
        v.array(
          v.object({
            title: v.string(),
            description: v.string(),
            severity: Severity,
            service: v.string(),
          })
        )
      ),
      createdAt: v.number(),
    })
      .index("by_project", ["projectId"])
      .index("by_scan", ["scanId"]),

    // Certificates (immutable trust artifacts)
    certificates: defineTable({
      projectId: v.id("projects"),
      projectName: v.string(),
      projectSlug: v.string(),
      publicSlug: v.string(),
      overallScore: v.number(),
      categories: v.object({
        auth: v.number(),
        data_exposure: v.number(),
        dependency_risk: v.number(),
        configuration: v.number(),
        agentic_ai: v.number(),
        hld_architecture: v.number(),
        lld_design: v.number(),
      }),
      findingsSummary: v.object({
        total: v.number(),
        critical: v.number(),
        high: v.number(),
        medium: v.number(),
        low: v.number(),
        verifiedFixes: v.number(),
      }),
      lastVerifiedAt: v.number(),
      issuedAt: v.number(),
      expiresAt: v.number(),
      pdfStorageId: v.optional(v.string()),
      isRevoked: v.boolean(),
    })
      .index("by_project", ["projectId"])
      .index("by_public_slug", ["publicSlug"]),

    // Verification lookups (buyer-side audit trail)
    verificationLookups: defineTable({
      certificateId: v.id("certificates"),
      projectSlug: v.string(),
      querierEmail: v.optional(v.string()),
      querierIp: v.optional(v.string()),
      querierUserAgent: v.optional(v.string()),
      lookedUpAt: v.number(),
    }).index("by_certificate", ["certificateId"]),
  },
  {
    schemaValidation: false,
  }
);

export default schema;
