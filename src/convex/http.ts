import { httpRouter } from "convex/server";
import { auth } from "./auth";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

const http = httpRouter();

auth.addHttpRoutes(http);

// Webhook endpoint for deploy-triggered scans
// POST /webhook/scan?slug=my-project
// Accepts a shared secret via Authorization: Bearer <secret> or query param ?secret=
http.route({
  path: "/webhook/scan",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const url = new URL(request.url);
    const slug = url.searchParams.get("slug");
    const authHeader =
      request.headers.get("Authorization")?.replace("Bearer ", "") || "";
    const secret = url.searchParams.get("secret") || authHeader;

    if (!slug) {
      return new Response(
        JSON.stringify({ error: "Missing slug parameter" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Find the project by slug
    const project = await ctx.runQuery(api.projects.getBySlug, { slug });
    if (!project) {
      return new Response(
        JSON.stringify({ error: "Project not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // Verify webhook secret if configured
    if (project.webhookSecret && project.webhookSecret !== secret) {
      return new Response(
        JSON.stringify({ error: "Invalid webhook secret" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    // Trigger the scan
    await ctx.runMutation(api.scans.triggerScan, {
      projectId: project._id,
      trigger: "webhook",
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: `Scan triggered for ${project.name}`,
        projectSlug: slug,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }),
});

export default http;
