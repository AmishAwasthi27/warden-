import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import {
  extractSupabaseUrl,
  probeSupabaseTable,
  generateSupabaseRuntimeChecks,
  extractFirebaseProjectId,
  probeFirestoreCollection,
  generateFirestoreRuntimeChecks,
  detectStack,
} from "../convex/scanner/index";

// ─── Helpers ────────────────────────────────────────────────────────

/**
 * Mock the global `fetch` function with a custom implementation.
 * Returns a function that unmocks fetch (restores original).
 */
function mockFetch(impl: (url: string, init?: RequestInit) => Promise<Response>): () => void {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = vi.fn().mockImplementation(impl);
  return () => {
    globalThis.fetch = originalFetch;
  };
}

function okResponse(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function errorResponse(status: number): Response {
  return new Response(null, { status });
}

function htmlResponse(html: string): Response {
  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html" },
  });
}

// ─── extractSupabaseUrl ─────────────────────────────────────────────

describe("extractSupabaseUrl()", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("returns the URL directly if it contains .supabase.co", async () => {
    const url = await extractSupabaseUrl("https://abc123.supabase.co");
    expect(url).toBe("https://abc123.supabase.co");
  });

  it("adds https:// if supabase.co URL is missing protocol", async () => {
    const url = await extractSupabaseUrl("abc123.supabase.co");
    expect(url).toBe("https://abc123.supabase.co");
  });

  it("extracts SUPABASE_URL from page HTML", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        htmlResponse(
          `<html><script>const SUPABASE_URL = "https://xyz456.supabase.co"</script></html>`
        )
      )
    );
    const url = await extractSupabaseUrl("https://myapp.vercel.app");
    expect(url).toBe("https://xyz456.supabase.co");
    restore();
  });

  it("extracts supabaseUrl (camelCase) from page HTML", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        htmlResponse(
          `<html><script>const supabaseUrl = "https://test123.supabase.co"</script></html>`
        )
      )
    );
    const url = await extractSupabaseUrl("https://myapp.vercel.app");
    expect(url).toBe("https://test123.supabase.co");
    restore();
  });

  it("returns null when no supabase URL is found in HTML", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        htmlResponse(`<html><body>Hello world</body></html>`)
      )
    );
    const url = await extractSupabaseUrl("https://myapp.vercel.app");
    expect(url).toBeNull();
    restore();
  });

  it("returns null when fetch fails (network error)", async () => {
    const restore = mockFetch(() => Promise.reject(new Error("Network error")));
    const url = await extractSupabaseUrl("https://myapp.vercel.app");
    expect(url).toBeNull();
    restore();
  });

  it("returns null when fetch returns non-OK status", async () => {
    const restore = mockFetch(() => Promise.resolve(new Response(null, { status: 500 })));
    const url = await extractSupabaseUrl("https://myapp.vercel.app");
    expect(url).toBeNull();
    restore();
  });
});

// ─── probeSupabaseTable ─────────────────────────────────────────────

describe("probeSupabaseTable()", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("returns accessible=true when endpoint returns 200 with data", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(okResponse(JSON.stringify([{ id: 1, name: "test" }])))
    );
    const result = await probeSupabaseTable("https://abc.supabase.co", "users");
    expect(result.accessible).toBe(true);
    expect(result.count).toBeGreaterThan(0);
    restore();
  });

  it("returns accessible=true when endpoint returns 200 with empty array", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(okResponse(JSON.stringify([])))
    );
    const result = await probeSupabaseTable("https://abc.supabase.co", "empty_table");
    expect(result.accessible).toBe(true);
    expect(result.count).toBe(2); // length of "[]"
    restore();
  });

  it("returns accessible=false for 401 (RLS blocking)", async () => {
    const restore = mockFetch(() => Promise.resolve(errorResponse(401)));
    const result = await probeSupabaseTable("https://abc.supabase.co", "users");
    expect(result.accessible).toBe(false);
    restore();
  });

  it("returns accessible=false for 403 (RLS blocking)", async () => {
    const restore = mockFetch(() => Promise.resolve(errorResponse(403)));
    const result = await probeSupabaseTable("https://abc.supabase.co", "users");
    expect(result.accessible).toBe(false);
    restore();
  });

  it("returns accessible=false for 404 (table doesn't exist)", async () => {
    const restore = mockFetch(() => Promise.resolve(errorResponse(404)));
    const result = await probeSupabaseTable("https://abc.supabase.co", "nonexistent");
    expect(result.accessible).toBe(false);
    restore();
  });

  it("returns accessible=false on fetch error", async () => {
    const restore = mockFetch(() => Promise.reject(new Error("Network error")));
    const result = await probeSupabaseTable("https://abc.supabase.co", "users");
    expect(result.accessible).toBe(false);
    restore();
  });
});

// ─── generateSupabaseRuntimeChecks ──────────────────────────────────

describe("generateSupabaseRuntimeChecks()", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("returns empty array when no liveUrl provided", async () => {
    const findings = await generateSupabaseRuntimeChecks(undefined, "supabase");
    expect(findings).toHaveLength(0);
  });

  it("returns empty array when stack is not supabase", async () => {
    const findings = await generateSupabaseRuntimeChecks("https://myapp.com", "nextjs");
    expect(findings).toHaveLength(0);
  });

  it("returns low-severity finding when supabase URL cannot be detected", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(htmlResponse(`<html><body>No supabase config</body></html>`))
    );
    const findings = await generateSupabaseRuntimeChecks("https://myapp.com", "supabase");
    expect(findings).toHaveLength(1);
    expect(findings[0].severity).toBe("low");
    expect(findings[0].title).toContain("not detectable");
    restore();
  });

  it("returns critical finding when tables are accessible without auth", async () => {
    let callCount = 0;
    const maxCalls = 15; // COMMON_SUPABASE_TABLES length
    const restore = mockFetch((url: string) => {
      callCount++;
      // First call is the HTML scraper (extractSupabaseUrl)
      if (callCount === 1) {
        return Promise.resolve(
          htmlResponse(
            `<html><script>const SUPABASE_URL = "https://abc123.supabase.co"</script></html>`
          )
        );
      }
      // Subsequent calls are table probes — return 200 for "users" and "posts"
      const table = url.includes("users") || url.includes("posts");
      return Promise.resolve(
        table
          ? okResponse(JSON.stringify([{ id: 1 }]))
          : errorResponse(401)
      );
    });
    const findings = await generateSupabaseRuntimeChecks("https://myapp.com", "supabase");
    expect(findings).toHaveLength(1);
    expect(findings[0].severity).toBe("critical");
    expect(findings[0].title).toContain("Supabase RLS disabled");
    expect(findings[0].title).toContain("2"); // users + posts
    expect(findings[0].fixSnippet).toContain("ALTER TABLE users");
    expect(findings[0].fixSnippet).toContain("ALTER TABLE posts");
    restore();
  });

  it("returns no critical finding when all tables are blocked", async () => {
    let callCount = 0;
    const restore = mockFetch((_url: string) => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(
          htmlResponse(
            `<html><script>const SUPABASE_URL = "https://abc123.supabase.co"</script></html>`
          )
        );
      }
      // All subsequent probes return 403 (RLS working)
      return Promise.resolve(errorResponse(403));
    });
    const findings = await generateSupabaseRuntimeChecks("https://myapp.com", "supabase");
    expect(findings).toHaveLength(0); // no findings when RLS is working
    restore();
  });
});

// ─── extractFirebaseProjectId ───────────────────────────────────────

describe("extractFirebaseProjectId()", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("extracts project ID from firebaseapp.com URL", async () => {
    const id = await extractFirebaseProjectId("https://myproject.firebaseapp.com");
    expect(id).toBe("myproject");
  });

  it("extracts projectId from firebaseConfig object in HTML", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        htmlResponse(
          `<html><script>const firebaseConfig = { apiKey: "AIzaSyAbCdEf123456789", projectId: "my-firebase-proj" }</script></html>`
        )
      )
    );
    const id = await extractFirebaseProjectId("https://myapp.vercel.app");
    expect(id).toBe("my-firebase-proj");
    restore();
  });

  it("extracts projectId from direct JS assignment pattern", async () => {
    // The regex looks for `projectId = "value"` or `projectId: "value"`
    const restore = mockFetch(() =>
      Promise.resolve(
        htmlResponse(
          `<html><script>const FIREBASE_PROJECT_ID = "direct-assign-proj";</script></html>`
        )
      )
    );
    const id = await extractFirebaseProjectId("https://myapp.vercel.app");
    expect(id).toBe("direct-assign-proj");
    restore();
  });

  it("extracts projectId from VITE_FIREBASE_PROJECT_ID direct assignment", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        htmlResponse(
          `<html><script>const VITE_FIREBASE_PROJECT_ID = "vite-firebase-proj";</script></html>`
        )
      )
    );
    const id = await extractFirebaseProjectId("https://myapp.vercel.app");
    expect(id).toBe("vite-firebase-proj");
    restore();
  });

  it("returns null when no Firebase config is found", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(htmlResponse(`<html><body>No Firebase here</body></html>`))
    );
    const id = await extractFirebaseProjectId("https://myapp.vercel.app");
    expect(id).toBeNull();
    restore();
  });

  it("returns null on fetch error", async () => {
    const restore = mockFetch(() => Promise.reject(new Error("Network error")));
    const id = await extractFirebaseProjectId("https://myapp.vercel.app");
    expect(id).toBeNull();
    restore();
  });
});

// ─── probeFirestoreCollection ───────────────────────────────────────

describe("probeFirestoreCollection()", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("returns accessible=true when endpoint returns documents", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        okResponse(
          JSON.stringify({
            documents: [
              { name: "projects/my-proj/databases/default/documents/users/doc1" },
            ],
          })
        )
      )
    );
    const result = await probeFirestoreCollection("my-proj", "users");
    expect(result.accessible).toBe(true);
    expect(result.count).toBe(1);
    restore();
  });

  it("returns accessible=true when endpoint returns empty documents array", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        okResponse(
          JSON.stringify({
            documents: [],
          })
        )
      )
    );
    const result = await probeFirestoreCollection("my-proj", "empty-collection");
    expect(result.accessible).toBe(true);
    expect(result.count).toBe(0);
    restore();
  });

  it("returns accessible=true when endpoint returns valid Firestore response without error", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(
        okResponse(
          JSON.stringify({
            // Firestore returned no error but also no documents
          })
        )
      )
    );
    const result = await probeFirestoreCollection("my-proj", "some-collection");
    expect(result.accessible).toBe(true);
    restore();
  });

  it("returns accessible=false for 401 (rules blocking)", async () => {
    const restore = mockFetch(() => Promise.resolve(errorResponse(401)));
    const result = await probeFirestoreCollection("my-proj", "users");
    expect(result.accessible).toBe(false);
    restore();
  });

  it("returns accessible=false for 403 (rules blocking)", async () => {
    const restore = mockFetch(() => Promise.resolve(errorResponse(403)));
    const result = await probeFirestoreCollection("my-proj", "users");
    expect(result.accessible).toBe(false);
    restore();
  });

  it("returns accessible=false for 404 (collection doesn't exist)", async () => {
    const restore = mockFetch(() => Promise.resolve(errorResponse(404)));
    const result = await probeFirestoreCollection("my-proj", "nonexistent");
    expect(result.accessible).toBe(false);
    restore();
  });

  it("returns accessible=false on fetch error", async () => {
    const restore = mockFetch(() => Promise.reject(new Error("Network error")));
    const result = await probeFirestoreCollection("my-proj", "users");
    expect(result.accessible).toBe(false);
    restore();
  });
});

// ─── generateFirestoreRuntimeChecks ─────────────────────────────────

describe("generateFirestoreRuntimeChecks()", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("returns empty array when no liveUrl provided", async () => {
    const findings = await generateFirestoreRuntimeChecks(undefined, "firebase");
    expect(findings).toHaveLength(0);
  });

  it("returns empty array when stack is not firebase", async () => {
    const findings = await generateFirestoreRuntimeChecks("https://myapp.com", "nextjs");
    expect(findings).toHaveLength(0);
  });

  it("returns low-severity finding when Firebase project ID cannot be detected", async () => {
    const restore = mockFetch(() =>
      Promise.resolve(htmlResponse(`<html><body>No Firebase config</body></html>`))
    );
    const findings = await generateFirestoreRuntimeChecks("https://myapp.com", "firebase");
    expect(findings).toHaveLength(1);
    expect(findings[0].severity).toBe("low");
    expect(findings[0].title).toContain("not detectable");
    restore();
  });

  it("returns critical finding when collections are accessible without auth", async () => {
    let callCount = 0;
    const restore = mockFetch((url: string) => {
      callCount++;
      // First call: HTML scraper returns project ID
      // Using vercel.app URL so we go through the HTML scraping path
      if (callCount === 1) {
        return Promise.resolve(
          htmlResponse(
            `<html><script>const firebaseConfig = { apiKey: "AIzaSyTest", projectId: "my-firebase-proj" }</script></html>`
          )
        );
      }
      // Subsequent calls: "users" and "posts" return documents, others return 403
      const isAccessible = url.includes("/documents/users") || url.includes("/documents/posts");
      return Promise.resolve(
        isAccessible
          ? okResponse(JSON.stringify({ documents: [{ name: "test" }] }))
          : errorResponse(403)
      );
    });
    const findings = await generateFirestoreRuntimeChecks("https://myapp.vercel.app", "firebase");
    expect(findings).toHaveLength(1);
    expect(findings[0].severity).toBe("critical");
    expect(findings[0].title).toContain("Firestore security rules allow public reads");
    expect(findings[0].title).toContain("2"); // users + posts
    expect(findings[0].fixSnippet).toContain("match /users/{docId}");
    expect(findings[0].fixSnippet).toContain("match /posts/{docId}");
    restore();
  });

  it("returns no critical finding when all collections are blocked", async () => {
    let callCount = 0;
    const restore = mockFetch((_url: string) => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(
          htmlResponse(
            `<html><script>const firebaseConfig = { apiKey: "AIzaSyTest", projectId: "secure-proj" }</script></html>`
          )
        );
      }
      return Promise.resolve(errorResponse(403)); // All blocked
    });
    const findings = await generateFirestoreRuntimeChecks("https://myapp.vercel.app", "firebase");
    expect(findings).toHaveLength(0);
    restore();
  });
});

// ─── RunScanner integration (end-to-end via detectStack + probes) ──

describe("Full scanner integration (stack detection → runtime probes)", () => {
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it("detects supabase stack and probes correctly", async () => {
    const stack = detectStack("my-supabase-app");
    expect(stack).toBe("supabase");

    // Simulate a page with Supabase config
    let callCount = 0;
    const restore = mockFetch((_url: string) => {
      callCount++;
      if (callCount === 1) {
        return Promise.resolve(
          htmlResponse(
            `<html><script>const SUPABASE_URL = "https://abc123.supabase.co"</script></html>`
          )
        );
      }
      // tables with RLS disabled
      if (_url.includes("users") || _url.includes("profiles")) {
        return Promise.resolve(okResponse(JSON.stringify([{ id: 1 }])));
      }
      return Promise.resolve(errorResponse(401));
    });

    const findings = await generateSupabaseRuntimeChecks("https://myapp.vercel.app", stack);
    expect(findings.length).toBeGreaterThan(0);
    expect(findings[0].severity).toBe("critical");
    expect(findings[0].title).toContain("Supabase RLS disabled");
    restore();
  });

  it("detects firebase stack and probes correctly", async () => {
    const stack = detectStack("my-firebase-app");
    expect(stack).toBe("firebase");

    let htmlFetched = false;
    const restore = mockFetch((url: string) => {
      // extractFirebaseProjectId makes exactly ONE fetch call to scrape HTML
      if (!htmlFetched) {
        htmlFetched = true;
        return Promise.resolve(
          htmlResponse(
            `<html><script>const firebaseConfig = { apiKey: "AIzaSyTest", projectId: "test-firebase-proj" }</script></html>`
          )
        );
      }
      // All subsequent calls are Firestore REST API probes
      if (url.includes("/documents/users")) {
        return Promise.resolve(okResponse(JSON.stringify({ documents: [{ name: "doc1" }] })));
      }
      return Promise.resolve(errorResponse(403));
    });

    const findings = await generateFirestoreRuntimeChecks("https://myapp.vercel.app", stack);
    expect(findings.length).toBeGreaterThan(0);
    expect(findings[0].severity).toBe("critical");
    expect(findings[0].title).toContain("public reads");
    restore();
  });
});
