import { describe, it, expect } from "vitest";

// We import the exported pure function directly.
// At runtime, the Convex Doc<> type resolves to string literals, so the
// function works fine even outside the Convex runtime.
import { detectStack } from "../convex/scanner/index";

// ─── detectStack ───────────────────────────────────────────────────

describe("detectStack()", () => {
  it("detects nextjs from vercel.app URL", () => {
    const result = detectStack("My App", "https://my-app.vercel.app");
    expect(result).toBe("nextjs");
  });

  it("detects firebase from firebaseapp.com URL", () => {
    const result = detectStack("My App", "https://my-app.firebaseapp.com");
    expect(result).toBe("firebase");
  });

  it("detects supabase from supabase.co URL", () => {
    const result = detectStack("My App", "https://my-app.supabase.co");
    expect(result).toBe("supabase");
  });

  it("detects express from render.com URL", () => {
    const result = detectStack("My App", "https://my-app.render.com");
    expect(result).toBe("express");
  });

  it("detects react from netlify.app URL", () => {
    const result = detectStack("My App", "https://my-app.netlify.app");
    expect(result).toBe("react");
  });

  it("detects supabase from name hints", () => {
    const result = detectStack("My App", undefined, ["supabase", "createClient"]);
    expect(result).toBe("supabase");
  });

  it("detects firebase from name hints", () => {
    const result = detectStack("My App", undefined, ["firebaseConfig", "initializeApp"]);
    expect(result).toBe("firebase");
  });

  it("fallbacks to nextjs for 'saas' names", () => {
    const result = detectStack("my-saas-app");
    expect(result).toBe("nextjs");
  });

  it("fallbacks to nextjs for 'app' names", () => {
    const result = detectStack("my-cool-app");
    expect(result).toBe("nextjs");
  });

  it("fallbacks to supabase for 'supabase' names", () => {
    const result = detectStack("my-supabase-project");
    expect(result).toBe("supabase");
  });

  it("fallbacks to express for 'api' names", () => {
    const result = detectStack("rest-api-server");
    expect(result).toBe("express");
  });

  it("fallbacks to express for 'backend' names", () => {
    const result = detectStack("my-backend-service");
    expect(result).toBe("express");
  });

  it("fallbacks to firebase for 'firebase' names", () => {
    const result = detectStack("firebase-app");
    expect(result).toBe("firebase");
  });

  it("fallbacks to nextjs for vibe-coded tool names", () => {
    expect(detectStack("lovable-app")).toBe("nextjs");
    expect(detectStack("bolt-project")).toBe("nextjs");
    expect(detectStack("windsurf-app")).toBe("nextjs");
  });

  it("returns undefined for unrecognizable names", () => {
    const result = detectStack("xyz123");
    expect(result).toBeUndefined();
  });

  it("prefers URL detection over name hints", () => {
    const result = detectStack("firebase-app", "https://my-app.vercel.app", ["firebaseConfig"]);
    expect(result).toBe("nextjs"); // URL wins
  });

  it("is case-insensitive for URL detection", () => {
    const result = detectStack("My App", "https://MY-APP.VERCEL.APP");
    expect(result).toBe("nextjs");
  });

  it("is case-insensitive for name hints", () => {
    const result = detectStack("My App", undefined, ["SUPABASE_CLIENT"]);
    expect(result).toBe("supabase");
  });
});

// ─── ScanResult structure ───────────────────────────────────────────

// Note: full scanner integration tests (runScanner) are not included here
// because they require the Convex runtime and external HTTP access.
// The individual generator functions (generateStaticChecks, etc.) are
// not exported — they are tested implicitly through runScanner's output.

describe("ScannerFinding interface compliance", () => {
  // Verify that the detectStack function returns the expected union values
  it("returns valid stack values", () => {
    const validStacks = [
      "nextjs",
      "react",
      "express",
      "hono",
      "supabase",
      "firebase",
      undefined,
    ];

    // Test each branch
    expect(validStacks).toContain(detectStack("saas-app"));
    expect(validStacks).toContain(detectStack("my-backend", "https://example.render.com"));
    expect(validStacks).toContain(detectStack("my-project"));
  });
});
