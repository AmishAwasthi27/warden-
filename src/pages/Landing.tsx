import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/WardenLayout";
import { ArrowRight, Check, Shield, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      {/* Hero Section — full glass backdrop */}
      <section className="relative overflow-hidden px-4 pt-28 pb-20 sm:px-6 sm:pt-40 lg:px-8">
        {/* Subtle background decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-foreground/[0.02] blur-3xl" />
          <div className="absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-foreground/[0.015] blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="glass mb-8 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5">
              <Shield className="h-3.5 w-3.5 text-foreground" />
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                The security layer vibe-coded startups show their investors
              </span>
            </div>
            <h1 className="text-5xl font-light leading-[1.1] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Ship fast.
              <br />
              <span className="font-medium">Stay trusted.</span>
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Warden finds what&apos;s actually exploitable in your AI-generated
              codebase — not just static warnings — then fixes it in a closed
              loop and turns your clean state into a verifiable trust
              certificate investors and buyers can check independently.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <Button
              onClick={() => navigate("/auth")}
              size="lg"
              className="h-12 rounded-lg px-8 text-sm font-medium shadow-lg shadow-foreground/5"
            >
              Start your security review
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                document
                  .getElementById("how-it-works")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="h-12 rounded-lg px-8 text-sm font-medium"
            >
              How it works
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="relative border-t border-border/30 px-4 py-24 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
              From repo to trusted certificate
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Four steps. No security expertise required.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                className="glass-card rounded-xl p-7"
              >
                <span className="text-xs font-medium tracking-[0.25em] text-muted-foreground">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-medium text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What Warden checks */}
      <section className="relative border-t border-border/30 px-4 py-24 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/[0.015] blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
              What Warden checks
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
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
              <motion.div
                key={group.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-card rounded-xl p-6"
              >
                <h3 className="text-base font-medium text-foreground">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground/40" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Score breakdown */}
      <section className="relative border-t border-border/30 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            Seven categories. One score.
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Architecture risk is a distinct, visible signal — not buried in a
            generic &ldquo;configuration&rdquo; bucket.
          </p>

          <div className="mt-14 grid gap-4 text-left sm:grid-cols-2">
            {[
              { cat: "Auth & Identity", desc: "Authentication, session management, token handling" },
              { cat: "Data Exposure", desc: "RLS policies, database rules, data leakage vectors" },
              { cat: "Dependencies", desc: "Known vulnerabilities, slopsquatted packages" },
              { cat: "Configuration", desc: "Infra config, environment variables, deployment settings" },
              { cat: "AI Attack Surface", desc: "MCP exposure, prompt injection, agent hijacking" },
              { cat: "Architecture — HLD", desc: "CDN, origin exposure, trust boundaries, DNS risk" },
              { cat: "Architecture — LLD", desc: "Auth design, authorization model, API contracts" },
            ].map((item) => (
              <motion.div
                key={item.cat}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-card rounded-xl p-5 flex items-start gap-4"
              >
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-foreground/30" />
                <div>
                  <div className="text-sm font-medium text-foreground">
                    {item.cat}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {item.desc}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative border-t border-border/30 px-4 py-24 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/[0.02] blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            Your codebase. Verified.
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Don&apos;t let a security question kill your next deal. Get a verifiable
            trust certificate in minutes, not weeks.
          </p>
          <Button
            onClick={() => navigate("/auth")}
            size="lg"
            className="mt-10 h-12 rounded-lg px-8 text-sm font-medium shadow-lg shadow-foreground/5"
          >
            Start your security review
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-nav border-t px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            Warden Security
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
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
