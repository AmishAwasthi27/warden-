import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/WardenLayout";
import { ArrowRight, Check, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="px-4 pt-24 pb-16 sm:px-6 sm:pt-32 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-sm border border-border/60 px-3 py-1">
              <Shield className="h-3 w-3 text-foreground" />
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
                The security layer vibe-coded startups show their investors
              </span>
            </div>
            <h1 className="text-4xl font-light leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Ship fast.
              <br />
              <span className="font-medium">Stay trusted.</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Warden finds what's actually exploitable in your AI-generated
              codebase — not just static warnings — then fixes it in a closed
              loop and turns your clean state into a verifiable trust
              certificate investors and buyers can check independently.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <Button
              onClick={() => navigate("/auth")}
              size="lg"
              className="h-10 rounded-sm px-6 text-xs font-medium"
            >
              Start your security review
              <ArrowRight className="ml-2 h-3.5 w-3.5" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                document
                  .getElementById("how-it-works")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="h-10 rounded-sm px-6 text-xs font-medium"
            >
              How it works
            </Button>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t border-border/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
              From repo to trusted certificate
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Four steps. No security expertise required.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Connect",
                description:
                  "Link your GitHub repo or live URL. Warden auto-detects your stack — Supabase, Next.js, Firebase, and more.",
              },
              {
                step: "02",
                title: "Scan",
                description:
                  "We run stack-aware checks: live RLS testing, dependency audits, secret scanning, architecture analysis.",
              },
              {
                step: "03",
                title: "Fix",
                description:
                  "Every finding includes a plain-English explanation and a ready-to-run fix. Send to Cursor, Lovable, or open a PR.",
              },
              {
                step: "04",
                title: "Verify",
                description:
                  "We re-scan to confirm the fix works. Your clean state becomes a dated, shareable trust certificate.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="border border-border/40 p-6"
              >
                <span className="text-[10px] font-medium tracking-[0.2em] text-muted-foreground">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-medium text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What Warden checks */}
      <section className="border-t border-border/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
              What Warden checks
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Beyond static analysis — runtime, architecture, and AI-attack-surface checks.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Live Runtime Checks",
                items: [
                  "Supabase RLS policy testing",
                  "Firestore open rules detection",
                  "Exposed service keys in bundles",
                  "Open admin routes",
                  "BOLA on CRUD endpoints",
                ],
              },
              {
                title: "Static Analysis",
                items: [
                  "OWASP Top 10 coverage",
                  "150+ secret pattern library",
                  "Insecure dependency detection",
                  "Slopsquatted package names",
                  "Weak auth flow patterns",
                ],
              },
              {
                title: "Architecture Threat Model",
                items: [
                  "HLD: Origin exposure, CDN config",
                  "HLD: Trust boundary violations",
                  "HLD: DNS/subdomain risk",
                  "LLD: Auth/session design review",
                  "LLD: Authorization model analysis",
                ],
              },
              {
                title: "AI Attack Surface",
                items: [
                  "Exposed MCP servers",
                  "Unreviewed auto-run hooks",
                  "Prompt injection bait detection",
                  "Agent hijacking vectors",
                  "Instruction-tampered files",
                ],
              },
              {
                title: "Closed-Loop Remediation",
                items: [
                  "Plain-English explanations",
                  "Ready-to-run fix snippets",
                  "Send to Cursor/Lovable/Bolt",
                  "Open a GitHub PR",
                  "Re-scan verification loop",
                ],
              },
              {
                title: "Trust Certificate",
                items: [
                  "Warden Trust Score (0–100)",
                  "7-category breakdown",
                  "Dated, shareable PDF report",
                  "Public verification page",
                  "Embeddable trust badge",
                ],
              },
            ].map((group) => (
              <div
                key={group.title}
                className="border border-border/40 p-5"
              >
                <h3 className="text-sm font-medium text-foreground">
                  {group.title}
                </h3>
                <ul className="mt-3 space-y-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-3 w-3 shrink-0 text-foreground/40" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Score breakdown */}
      <section className="border-t border-border/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
            Seven categories. One score.
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Architecture risk is a distinct, visible signal — not buried in a
            generic "configuration" bucket.
          </p>

          <div className="mt-12 grid gap-3 text-left sm:grid-cols-2">
            {[
              { cat: "Auth & Identity", desc: "Authentication, session management, token handling" },
              { cat: "Data Exposure", desc: "RLS policies, database rules, data leakage vectors" },
              { cat: "Dependencies", desc: "Known vulnerabilities, slopsquatted packages" },
              { cat: "Configuration", desc: "Infra config, environment variables, deployment settings" },
              { cat: "AI Attack Surface", desc: "MCP exposure, prompt injection, agent hijacking" },
              { cat: "Architecture — HLD", desc: "CDN, origin exposure, trust boundaries, DNS risk" },
              { cat: "Architecture — LLD", desc: "Auth design, authorization model, API contracts" },
            ].map((item) => (
              <div
                key={item.cat}
                className="flex items-start gap-3 border border-border/40 p-4"
              >
                <div className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/30" />
                <div>
                  <div className="text-xs font-medium text-foreground">
                    {item.cat}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted-foreground">
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/40 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-light tracking-tight text-foreground sm:text-3xl">
            Your codebase. Verified.
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Don't let a security question kill your next deal. Get a verifiable
            trust certificate in minutes, not weeks.
          </p>
          <Button
            onClick={() => navigate("/auth")}
            size="lg"
            className="mt-8 h-10 rounded-sm px-6 text-xs font-medium"
          >
            Start your security review
            <ArrowRight className="ml-2 h-3.5 w-3.5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <Shield className="h-3 w-3" />
            Warden Security
          </div>
          <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Terms
            </a>
          </div>
        </div>
      </footer>
    </PublicLayout>
  );
}
