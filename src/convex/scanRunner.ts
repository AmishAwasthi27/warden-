import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { action } from "./_generated/server";
import { api } from "./_generated/api";
import * as scanner from "./scanner/index";

export const runScan: ReturnType<typeof action> = action({
  args: {
    projectId: v.id("projects"),
    liveUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const project = await ctx.runQuery(api.projects.getById, {
      projectId: args.projectId,
    });
    if (!project) throw new Error("Project not found");

    // 1. Trigger the scan (creates pending scan record)
    const scanId = await ctx.runMutation(api.scans.triggerScan, {
      projectId: args.projectId,
      trigger: "manual",
    });

    // 2. Mark scan as running
    await ctx.runMutation(api.scans.startScan, { scanId });

    // 3. Run the scanner engine (auto-detects stack, generates findings, runs runtime probes)
    const scanResult = await scanner.runScanner(
      project.name,
      project.stackDetected,
      args.liveUrl ?? project.liveUrl,
    );

    // 4. Complete the scan with generated findings
    const result = await ctx.runMutation(api.scans.completeScan, {
      scanId,
      findings: scanResult.findings.map((f) => ({
        title: f.title,
        description: f.description,
        plainEnglishExplanation: f.plainEnglishExplanation,
        technicalRootCause: f.technicalRootCause,
        severity: f.severity,
        category: f.category,
        cwe: f.cwe,
        location: f.location,
        fixSnippet: f.fixSnippet,
        fixPromptCursor: f.fixPromptCursor,
        fixPromptLovable: f.fixPromptLovable,
      })),
      stackDetected: scanResult.stackDetected ?? undefined,
      detectedInfra: scanResult.detectedInfra,
    });

    return result;
  },
});
