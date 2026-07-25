import { motion } from "framer-motion";
import {
  Shield,
  Globe,
  Server,
  Database,
  Cloud,
  AlertTriangle,
  ShieldOff,
} from "lucide-react";

interface DetectedInfra {
  cdn?: string;
  dns?: string;
  hosting?: string;
  reverseProxy?: string;
  services?: string[];
}

interface ArchitectureFinding {
  title: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  category: string;
}

interface ArchitectureDiagramProps {
  infra: DetectedInfra;
  hldFindings?: ArchitectureFinding[];
  lldFindings?: ArchitectureFinding[];
}

type LayerKey = "client" | "edge" | "app" | "data" | "external";

interface LayerDef {
  key: LayerKey;
  label: string;
  icon: React.ElementType;
  items: string[];
  color: string;
  borderColor: string;
}

export function ArchitectureDiagram({
  infra,
  hldFindings,
}: ArchitectureDiagramProps) {
  const hasCritical = (layer: string) =>
    (hldFindings || []).some(
      (f) =>
        f.category === layer && (f.severity === "critical" || f.severity === "high")
    );

  const layers: LayerDef[] = [
    {
      key: "client",
      label: "Client",
      icon: Globe,
      items: ["Browser", "Mobile App"],
      color: "oklch(0.45 0.06 260)",
      borderColor: "oklch(0.45 0.06 260 / 0.3)",
    },
    {
      key: "edge",
      label: "Edge / CDN",
      icon: Cloud,
      items: [
        infra.cdn || "CDN",
        infra.reverseProxy || "Reverse Proxy",
        infra.dns || "DNS",
      ].filter(Boolean),
      color: "oklch(0.5 0.08 280)",
      borderColor: "oklch(0.5 0.08 280 / 0.3)",
    },
    {
      key: "app",
      label: "Application",
      icon: Server,
      items: [
        infra.hosting || "Host",
        ...(infra.services || []),
      ],
      color: "oklch(0.5 0.1 220)",
      borderColor: "oklch(0.5 0.1 220 / 0.3)",
    },
    {
      key: "data",
      label: "Data",
      icon: Database,
      items: ["Database", "Storage", "Cache"],
      color: "oklch(0.45 0.12 180)",
      borderColor: "oklch(0.45 0.12 180 / 0.3)",
    },
    {
      key: "external",
      label: "External Services",
      icon: Shield,
      items: ["Auth Provider", "APIs", "Webhooks"],
      color: "oklch(0.5 0.06 300)",
      borderColor: "oklch(0.5 0.06 300 / 0.3)",
    },
  ];

  const severityColor = (sev: string) => {
    switch (sev) {
      case "critical":
        return "text-red-600";
      case "high":
        return "text-orange-600";
      case "medium":
        return "text-yellow-600";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      {/* Diagram */}
      <div className="glass-card rounded-xl border p-6 overflow-x-auto">
        <div className="flex items-start gap-3 min-w-[640px]">
          {layers.map((layer, i) => {
            const Icon = layer.icon;
            const isCompromised = hasCritical(layer.key);
            return (
              <motion.div
                key={layer.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="flex-1 flex flex-col items-center gap-4"
              >
                {/* Layer card */}
                <div
                  className={`
                    relative w-full rounded-xl border-2 p-4 transition-all duration-200
                    ${isCompromised
                      ? "border-red-300/60 bg-red-50/40 shadow-[0_0_12px_oklch(0.577_0.185_27.325/0.08)]"
                      : "border-transparent bg-secondary/40"
                    }
                  `}
                >
                  {/* Findings indicator */}
                  {isCompromised && (
                    <div className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 shadow-sm">
                      <AlertTriangle className="h-3.5 w-3.5 text-white" />
                    </div>
                  )}

                  <div className="flex flex-col items-center gap-2 text-center">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ backgroundColor: layer.color + "15" }}
                    >
                      <Icon
                        className="h-5 w-5"
                        style={{ color: layer.color }}
                      />
                    </div>
                    <span className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
                      {layer.label}
                    </span>
                    <div className="space-y-1">
                      {layer.items.map((item) => (
                        <span
                          key={item}
                          className="block text-sm text-foreground font-medium"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Connection arrow */}
                {i < layers.length - 1 && (
                  <div className="flex flex-col items-center gap-1">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      className="text-muted-foreground/30"
                      fill="none"
                    >
                      <path
                        d="M12 4v16M8 16l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-[10px] text-muted-foreground/40 font-mono uppercase tracking-wider">
                      {layer.key === "client"
                        ? "HTTPS"
                        : layer.key === "edge"
                          ? "Internal"
                          : "Auth"}
                    </span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Trust boundary indicators */}
        <div className="mt-8 flex items-center gap-6 border-t border-border/20 pt-5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="h-3 w-6 rounded border-2 border-red-300/60 bg-red-50/40" />
            <span>Security issue detected</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="h-3 w-6 rounded bg-secondary/40 border border-border/20" />
            <span>No issues</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <svg width="16" height="16" className="text-muted-foreground/30">
              <path
                d="M8 4v8M6 10l2 2 2-2"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
            <span>Trust boundary</span>
          </div>
        </div>
      </div>

      {/* HLD Findings */}
      {hldFindings && hldFindings.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
            <ShieldOff className="h-4 w-4 text-red-500" />
            Architecture Risk Findings ({hldFindings.length})
          </h4>
          {hldFindings.map((finding, i) => (
            <motion.div
              key={finding.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
              className="glass-card rounded-xl border p-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className={`mt-0.5 h-4 w-4 shrink-0 ${severityColor(finding.severity)}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-foreground">
                      {finding.title}
                    </span>
                    <span
                      className={`text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        finding.severity === "critical"
                          ? "text-red-600 bg-red-50"
                          : finding.severity === "high"
                            ? "text-orange-600 bg-orange-50"
                            : "text-muted-foreground bg-secondary/60"
                      }`}
                    >
                      {finding.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {finding.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
