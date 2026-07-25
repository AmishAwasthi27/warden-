import { Button } from "@/components/ui/button";
import { PublicLayout } from "@/components/WardenLayout";
import { ArrowRight, Check, Shield, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router";
import Spotlight from "@/components/Spotlight";

const staggerDelay = 0.08;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] },
});

export default function Landing() {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      {/* ───── Hero ───── */}
      <section className="relative overflow-hidden px-4 pb-28 pt-20 sm:px-6 sm:pb-36 sm:pt-28 lg:px-8">
        {/* Backdrop layers */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[oklch(0.985_0.002_247.84)]" />
          <div className="absolute inset-0 bg-noise" />
          {/* Cold blue-gray soft blur orbs */}
          <div className="absolute -left-1/4 -top-1/3 h-[800px] w-[800px] rounded-full bg-[oklch(0.92_0.008_260)]/40 blur-[120px]" />
          <div className="absolute -bottom-1/3 -right-1/4 h-[700px] w-[700px] rounded-full bg-[oklch(0.94_0.005_240)]/30 blur-[100px]" />
          <div className="absolute left-1/3 top-1/4 h-[600px] w-[600px] rounded-full bg-[oklch(0.96_0.003_230)]/20 blur-[150px]" />
        </div>

        {/* Animated spotlight sweeps */}
        <Spotlight
          gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(220, 30%, 75%, .08) 0, hsla(220, 20%, 55%, .02) 50%, hsla(220, 15%, 45%, 0) 80%)"
          gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(220, 30%, 80%, .05) 0, hsla(220, 20%, 55%, .02) 80%, transparent 100%)"
          gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(220, 30%, 80%, .03) 0, hsla(220, 20%, 45%, .01) 80%, transparent 100%)"
          translateY={-350}
          width={560}
          height={1380}
          smallWidth={240}
          duration={8}
          xOffset={120}
        />

        {/* Geometric shapes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <svg
            className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 h-[520px] w-[520px] opacity-[0.04] sm:opacity-[0.06]"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ transform: "translate(-50%, -50%) rotate(15deg)" }}
          >
            <polygon
              points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-foreground"
            />
          </svg>
          <div
            className="absolute right-[15%] top-[55%] h-[180px] w-[180px] border border-foreground/5 opacity-[0.04] sm:opacity-[0.07]"
            style={{ transform: "rotate(38deg)" }}
          />
          <svg
            className="absolute right-[10%] top-[18%] h-[140px] w-[140px] opacity-[0.03] sm:opacity-[0.05]"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ transform: "rotate(-10deg)" }}
          >
            <polygon
              points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-foreground"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mb-10 flex justify-center"
          >
            <div className="glass-pill inline-flex items-center gap-2.5 rounded-full px-4 py-1.5">
              <Shield className="h-3.5 w-3.5 text-foreground/70" />
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-foreground/60">
                The security layer vibe-coded startups show their investors
              </span>
            </div>
          </motion.div>

          {/* Headline with staggered lines */}
          <div className="space-y-0">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }}
            >
              <h1 className="font-display text-5xl font-light leading-[1.08] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Ship fast.
              </h1>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }}
            >
              <h1 className="font-sans text-5xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
                Stay trusted.
              </h1>
            </motion.div>
          </div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }}
            className="mx-auto mt-10 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Warden finds what&apos;s actually exploitable in your AI-generated
            codebase — not just static warnings — then fixes it in a closed
            loop and turns your clean state into a verifiable trust
            certificate investors and buyers can check independently.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }}
            className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <button
              onClick={() => navigate("/auth")}
              className="btn-primary-glow group inline-flex h-12 items-center gap-2.5 rounded-[10px] px-7 text-sm font-medium tracking-wide"
            >
              Start your security review
              <ArrowRight className="h-4 w-4 transition-all duration-150 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5" />
            </button>
            <button
              onClick={() =>
                document
                  .getElementById("how-it-works")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="glass-btn inline-flex h-12 items-center gap-2.5 rounded-[10px] px-7 text-sm font-medium tracking-wide text-foreground/80"
            >
              How it works
              <ChevronDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section
        id="how-it-works"
        className="relative border-t border-border/20 px-4 py-24 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <motion.div {...fadeUp(0)} className="mb-16 text-center">
            <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
              From repo to trusted certificate
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Four steps. No security expertise required.
            </p>
          </motion.div>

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
                transition={{ duration: 0.5, delay: i * 0.1, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }}
                viewport={{ once: true, margin: "-60px" }}
                className="glass-card group relative rounded-xl p-7 transition-all duration-300 hover:-translate-y-1"
              >
                <span className="text-xs font-medium tracking-[0.25em] text-muted-foreground">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-medium text-foreground transition-colors group-hover:text-foreground/90">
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

      {/* ───── What Warden checks ───── */}
      <section className="relative border-t border-border/20 px-4 py-24 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/[0.015] blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-6xl">
          <motion.div {...fadeUp(0)} className="mb-16 text-center">
            <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
              What Warden checks
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Beyond static analysis — runtime, architecture, and AI-attack-surface checks.
            </p>
          </motion.div>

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
            ].map((group, i) => (
              <motion.div
                key={group.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }}
                viewport={{ once: true, margin: "-40px" }}
                className="glass-card group relative rounded-xl p-6 transition-all duration-300 hover:-translate-y-0.5"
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
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-foreground/40 group-hover:text-foreground/60 transition-colors duration-200" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Trust Score breakdown ───── */}
      <section className="relative border-t border-border/20 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div {...fadeUp(0)}>
            <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
              Seven categories. One score.
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Architecture risk is a distinct, visible signal — not buried in a
              generic &ldquo;configuration&rdquo; bucket.
            </p>
          </motion.div>

          <div className="mt-14 grid gap-4 text-left sm:grid-cols-2">
            {[
              { cat: "Auth & Identity", desc: "Authentication, session management, token handling" },
              { cat: "Data Exposure", desc: "RLS policies, database rules, data leakage vectors" },
              { cat: "Dependencies", desc: "Known vulnerabilities, slopsquatted packages" },
              { cat: "Configuration", desc: "Infra config, environment variables, deployment settings" },
              { cat: "AI Attack Surface", desc: "MCP exposure, prompt injection, agent hijacking" },
              { cat: "Architecture — HLD", desc: "CDN, origin exposure, trust boundaries, DNS risk" },
              { cat: "Architecture — LLD", desc: "Auth design, authorization model, API contracts" },
            ].map((item, i) => (
              <motion.div
                key={item.cat}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.04, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] }}
                viewport={{ once: true }}
                className="glass-card group rounded-xl p-5 flex items-start gap-4 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-foreground/20 group-hover:bg-foreground/40 transition-colors duration-200" />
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

      {/* ───── CTA ───── */}
      <section className="relative border-t border-border/20 px-4 py-24 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/[0.02] blur-3xl" />
        </div>

        <motion.div {...fadeUp(0)} className="relative mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-light tracking-tight text-foreground sm:text-4xl">
            Your codebase. Verified.
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Don&apos;t let a security question kill your next deal. Get a verifiable
            trust certificate in minutes, not weeks.
          </p>
          <button
            onClick={() => navigate("/auth")}
            className="btn-primary-glow group mt-10 inline-flex h-12 items-center gap-2.5 rounded-[10px] px-7 text-sm font-medium tracking-wide"
          >
            Start your security review
            <ArrowRight className="h-4 w-4 transition-all duration-150 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5" />
          </button>
        </motion.div>
      </section>

      {/* ───── Footer ───── */}
      <footer className="border-t border-border/20 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            Warden Security
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/directory" className="hover:text-foreground transition-colors duration-200">
              Directory
            </Link>
            <a href="#" className="hover:text-foreground transition-colors duration-200">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors duration-200">
              Terms
            </a>
          </div>
        </div>
      </footer>
    </PublicLayout>
  );
}
