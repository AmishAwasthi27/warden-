# Warden Security

**The security layer vibe-coded startups show their investors.**

Warden is a security and trust platform for founders who build products with AI coding tools. It finds security issues in your live app, fixes them in a closed loop, and generates verifiable trust artifacts (certificates + badges) that investors, buyers, and enterprise customers can check independently.

## Features

- **Stack-aware live scanning** — Auto-detects your stack (Next.js, Supabase, Firebase, Express, etc.) and runs targeted runtime checks + static analysis
- **Runtime probes** — Tests live Supabase RLS policies and Firestore security rules with real unauthenticated HTTP requests
- **Closed-loop remediation** — Every finding includes plain-English explanation, technical root cause, fix snippet, and a ready-to-use Cursor/Claude Code prompt
- **Trust Score (0–100)** — Seven-category breakdown: Auth, Data Exposure, Dependencies, Configuration, AI Attack Surface, Architecture (HLD), Architecture (LLD)
- **Public verification page** — Shareable, unguessable URL + embeddable badge for your landing page
- **PDF Trust Report** — Investor-ready, dated security report with score, findings, and verification timeline
- **Architecture threat modeling** — Auto-generated trust-boundary diagram with STRIDE-style HLD/LLD analysis
- **Agentic attack-surface checks** — MCP server exposure, prompt injection bait, auto-run hook detection
- **Continuous protection** — Webhook-triggered scans on deploy + scheduled re-scan support
- **Public directory** — Opt-in discoverability for verified projects + buyer/investor lookup tool

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Tailwind CSS 4, Framer Motion |
| Backend | Convex (realtime serverless) |
| Auth | Convex Auth (email OTP + OAuth) |
| UI | shadcn/ui + custom components |
| Testing | Vitest (72 tests) |
| PDF | jsPDF |

## Getting Started

```bash
# Install dependencies
bun install

# Run the dev server
bun run dev

# Start Convex backend
bunx convex dev

# Run tests
bun test
```

## Environment Variables

Create a `.env.local` file (already gitignored):

```
# Convex deployment URL (set automatically by convex dev)
CONVEX_DEPLOYMENT=your-deployment-url
```

## Project Structure

```
src/
├── components/       # UI components (shadcn + custom)
├── convex/           # Backend (schema, mutations, queries, actions)
│   ├── scanner/      # Security scan engine (static + runtime + arch)
│   ├── scans.ts      # Scan lifecycle management
│   ├── projects.ts   # Project CRUD + settings
│   ├── certificates.ts # Trust certificate system
│   ├── scanRunner.ts # Orchestrator action
│   └── http.ts       # Webhook endpoint
├── hooks/            # React hooks (auth, theme, mobile)
├── lib/              # Utilities (PDF report, integrations)
├── pages/            # Route pages
└── __tests__/        # Unit + integration tests (72 tests)
```

## Tests

```bash
# Run all tests
bun test

# Watch mode
bun test:watch
```

## Scripts

| Command | Description |
|---|---|
| `bun run dev` | Start Vite dev server |
| `bun run build` | TypeScript check + production build |
| `bun test` | Run Vitest test suite |
| `bun run lint` | ESLint check |
| `bunx convex dev` | Start Convex backend dev server |

## License

MIT
