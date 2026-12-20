/**
 * MuleCatchExplorer — Interactive, synthetic-data-only transaction ring investigator.
 * Demonstrates why the focused Louvain community detector (0.929 PR-AUC, ~15× faster)
 * outperforms both the 20-rule AML baseline (0.182 PR-AUC) and the heavier 7-layer stack (0.867)
 * on hardened synthetic test seeds (100–119) with all ground-truth labels stripped pre-ingest.
 */

export type DetectorMode = "louvain" | "seven_layer" | "rules_only";

interface SyntheticNode {
  id: string;
  label: string;
  role: "source" | "mule" | "aggregator" | "legit";
  roleLabel: string;
  x: number;
  y: number;
  community: string;
  deviceCluster: string;
  burstWindow: string;
  ruleHits: string;
  note: string;
  scores: Record<DetectorMode, { score: number; verdict: "FLAGGED" | "CLEARED" | "MISSED" | "FALSE POSITIVE" }>;
}

interface SyntheticEdge {
  from: string;
  to: string;
  ring: boolean;
  label: string;
}

const MODE_META: Record<
  DetectorMode,
  {
    name: string;
    prAuc: string;
    speed: string;
    falseAlerts: string;
    summary: string;
  }
> = {
  louvain: {
    name: "Focused Louvain Detector",
    prAuc: "0.929 PR-AUC",
    speed: "~15× faster",
    falseAlerts: "0 / 4 legit flagged",
    summary:
      "Isolates Community C-07 (fan-out + shared device hash + sub-90s relay burst) while clearing all 4 legitimate accounts on synthetic test seed #104.",
  },
  seven_layer: {
    name: "Full 7-Layer Stack",
    prAuc: "0.867 PR-AUC",
    speed: "1× compute baseline",
    falseAlerts: "1 / 4 legit flagged",
    summary:
      "Detects the ring but incurs ~15× higher compute and over-triggers on legitimate high-frequency merchant LEGIT-02.",
  },
  rules_only: {
    name: "20 AML Rules Only",
    prAuc: "0.182 PR-AUC",
    speed: "Static threshold baseline",
    falseAlerts: "2 / 4 legit flagged",
    summary:
      "Static single-account rules miss split-amount mules (MULE-B, MULE-C) below threshold while burying analysts with false positives on legitimate payroll/merchant accounts.",
  },
};

const SYNTHETIC_NODES: SyntheticNode[] = [
  {
    id: "SRC-01",
    label: "SRC-01",
    role: "source",
    roleLabel: "Synthetic Ring Source",
    x: 92,
    y: 165,
    community: "C-07 (Ring)",
    deviceCluster: "DEV-88A (shared ×3)",
    burstWindow: "3 transfers in 42s",
    ruleHits: "R04 rapid fan-out, R12 new beneficiary",
    note: "Splits inbound funds across 3 mule accounts under static single-transfer thresholds.",
    scores: {
      louvain: { score: 0.96, verdict: "FLAGGED" },
      seven_layer: { score: 0.91, verdict: "FLAGGED" },
      rules_only: { score: 0.64, verdict: "FLAGGED" },
    },
  },
  {
    id: "MULE-A",
    label: "MULE-A",
    role: "mule",
    roleLabel: "Synthetic Relay Mule",
    x: 245,
    y: 78,
    community: "C-07 (Ring)",
    deviceCluster: "DEV-88A (shared ×3)",
    burstWindow: "Forwarded in 28s",
    ruleHits: "R08 rapid pass-through",
    note: "Shares device fingerprint with SRC-01 and forwards 96% of balance to AGG-01.",
    scores: {
      louvain: { score: 0.94, verdict: "FLAGGED" },
      seven_layer: { score: 0.88, verdict: "FLAGGED" },
      rules_only: { score: 0.58, verdict: "FLAGGED" },
    },
  },
  {
    id: "MULE-B",
    label: "MULE-B",
    role: "mule",
    roleLabel: "Synthetic Split Mule",
    x: 252,
    y: 165,
    community: "C-07 (Ring)",
    deviceCluster: "DEV-88A (shared ×3)",
    burstWindow: "Forwarded in 54s",
    ruleHits: "None (below static amount cap)",
    note: "Deliberately stays below individual AML amount thresholds; caught by Louvain graph cohesion + temporal relay.",
    scores: {
      louvain: { score: 0.91, verdict: "FLAGGED" },
      seven_layer: { score: 0.84, verdict: "FLAGGED" },
      rules_only: { score: 0.22, verdict: "MISSED" },
    },
  },
  {
    id: "MULE-C",
    label: "MULE-C",
    role: "mule",
    roleLabel: "Synthetic Split Mule",
    x: 245,
    y: 252,
    community: "C-07 (Ring)",
    deviceCluster: "DEV-88B (linked IP)",
    burstWindow: "Forwarded in 71s",
    ruleHits: "None (evades rule thresholds)",
    note: "Uses a staggered delay to evade static rules; grouped into C-07 via edge flow into AGG-01.",
    scores: {
      louvain: { score: 0.89, verdict: "FLAGGED" },
      seven_layer: { score: 0.81, verdict: "FLAGGED" },
      rules_only: { score: 0.19, verdict: "MISSED" },
    },
  },
  {
    id: "AGG-01",
    label: "AGG-01",
    role: "aggregator",
    roleLabel: "Synthetic Ring Aggregator",
    x: 412,
    y: 165,
    community: "C-07 (Ring)",
    deviceCluster: "DEV-88B (linked IP)",
    burstWindow: "3 inflows in 84s",
    ruleHits: "R14 fan-in concentration",
    note: "Consolidates all 3 mule hops into a single exit account within 90 seconds.",
    scores: {
      louvain: { score: 0.97, verdict: "FLAGGED" },
      seven_layer: { score: 0.93, verdict: "FLAGGED" },
      rules_only: { score: 0.69, verdict: "FLAGGED" },
    },
  },
  {
    id: "LEGIT-01",
    label: "LEGIT-01",
    role: "legit",
    roleLabel: "Synthetic Payroll Sender",
    x: 545,
    y: 78,
    community: "C-01 (Normal)",
    deviceCluster: "DEV-P01 (unique)",
    burstWindow: "Monthly scheduled batch",
    ruleHits: "R04 fan-out (benign payroll)",
    note: "Legitimate monthly payroll batch. Static AML rules misflag it; Louvain clears it due to stable recurring history and zero fan-in sink.",
    scores: {
      louvain: { score: 0.08, verdict: "CLEARED" },
      seven_layer: { score: 0.31, verdict: "CLEARED" },
      rules_only: { score: 0.72, verdict: "FALSE POSITIVE" },
    },
  },
  {
    id: "LEGIT-02",
    label: "LEGIT-02",
    role: "legit",
    roleLabel: "Synthetic Retail Merchant",
    x: 545,
    y: 165,
    community: "C-02 (Normal)",
    deviceCluster: "DEV-M04 (unique)",
    burstWindow: "Steady daytime inflows",
    ruleHits: "R14 high fan-in (benign POS)",
    note: "High-volume retail merchant receiving many small payments. Cleared by focused Louvain detector; falsely flagged by rules & heavier stack.",
    scores: {
      louvain: { score: 0.14, verdict: "CLEARED" },
      seven_layer: { score: 0.61, verdict: "FALSE POSITIVE" },
      rules_only: { score: 0.78, verdict: "FALSE POSITIVE" },
    },
  },
  {
    id: "LEGIT-03",
    label: "LEGIT-03",
    role: "legit",
    roleLabel: "Synthetic Consumer Account",
    x: 545,
    y: 252,
    community: "C-02 (Normal)",
    deviceCluster: "DEV-U19 (unique)",
    burstWindow: "Normal daily cadence",
    ruleHits: "None",
    note: "Regular retail shopper with unique device hash and zero shared mule topology.",
    scores: {
      louvain: { score: 0.04, verdict: "CLEARED" },
      seven_layer: { score: 0.09, verdict: "CLEARED" },
      rules_only: { score: 0.06, verdict: "CLEARED" },
    },
  },
];

const SYNTHETIC_EDGES: SyntheticEdge[] = [
  { from: "SRC-01", to: "MULE-A", ring: true, label: "hop 1" },
  { from: "SRC-01", to: "MULE-B", ring: true, label: "hop 1" },
  { from: "SRC-01", to: "MULE-C", ring: true, label: "hop 1" },
  { from: "MULE-A", to: "AGG-01", ring: true, label: "hop 2" },
  { from: "MULE-B", to: "AGG-01", ring: true, label: "hop 2" },
  { from: "MULE-C", to: "AGG-01", ring: true, label: "hop 2" },
  { from: "LEGIT-01", to: "LEGIT-02", ring: false, label: "payroll" },
  { from: "LEGIT-03", to: "LEGIT-02", ring: false, label: "retail" },
];

export function renderMuleCatchExplorerHtml(): string {
  return `
    <section id="mulecatch-explorer" class="mc-explorer" aria-label="Interactive synthetic MuleCatch network investigator">
      <div class="mc-explorer-head">
        <div>
          <span class="mc-synthetic-badge">SYNTHETIC DATA ONLY · TEST SEED #104 · LABELS STRIPPED PRE-INGEST</span>
          <h3 class="mc-explorer-title">Interactive Ring Investigation Sandbox</h3>
          <p class="mc-explorer-sub">
            Switch detector architectures and select any synthetic account node to inspect how Louvain community structure catches split-threshold mules without false-flagging legitimate accounts.
          </p>
        </div>
        <div class="mc-mode-tabs" role="tablist" aria-label="Select MuleCatch detector mode">
          <button type="button" class="mc-mode-btn is-active" role="tab" aria-selected="true" data-mc-mode="louvain">
            <strong>Focused Louvain</strong>
            <span>0.929 PR-AUC</span>
          </button>
          <button type="button" class="mc-mode-btn" role="tab" aria-selected="false" data-mc-mode="seven_layer">
            <strong>7-Layer Stack</strong>
            <span>0.867 PR-AUC</span>
          </button>
          <button type="button" class="mc-mode-btn" role="tab" aria-selected="false" data-mc-mode="rules_only">
            <strong>20 AML Rules</strong>
            <span>0.182 PR-AUC</span>
          </button>
        </div>
      </div>

      <div class="mc-metrics-strip" id="mc-metrics-strip" aria-live="polite"></div>

      <div class="mc-workspace">
        <div class="mc-graph-wrap">
          <svg id="mc-graph-svg" viewBox="0 0 640 330" role="img" aria-label="Synthetic transaction ring graph with 8 selectable account nodes"></svg>
          <div class="mc-legend">
            <span><i class="mc-dot is-flagged"></i> Flagged Ring</span>
            <span><i class="mc-dot is-cleared"></i> Cleared Legit</span>
            <span><i class="mc-dot is-missed"></i> Missed Mule</span>
            <span><i class="mc-dot is-fp"></i> False Positive</span>
          </div>
        </div>

        <aside id="mc-node-inspector" class="mc-inspector" aria-live="polite"></aside>
      </div>

      <div class="mc-node-pills" role="group" aria-label="Quick select synthetic account node">
        ${SYNTHETIC_NODES.map(
          (n, i) =>
            `<button type="button" class="mc-node-pill${i === 2 ? " is-selected" : ""}" data-mc-node="${n.id}">${n.id}</button>`
        ).join("")}
      </div>
    </section>
  `;
}

export function mountMuleCatchExplorer(): void {
  const root = document.getElementById("mulecatch-explorer");
  if (!root) return;

  const svg = document.getElementById("mc-graph-svg");
  const strip = document.getElementById("mc-metrics-strip");
  const inspector = document.getElementById("mc-node-inspector");
  const modeBtns = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-mc-mode]"));
  const nodePills = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-mc-node]"));
  if (!svg || !strip || !inspector) return;

  let activeMode: DetectorMode = "louvain";
  let selectedId = "MULE-B";

  const nodeMap = new Map(SYNTHETIC_NODES.map((n) => [n.id, n]));

  const verdictColor = (v: string) => {
    switch (v) {
      case "FLAGGED":
        return "#e07a6b";
      case "MISSED":
        return "#d8a24a";
      case "FALSE POSITIVE":
        return "#d16b7a";
      default:
        return "#767d8c";
    }
  };

  const render = () => {
    const meta = MODE_META[activeMode];
    modeBtns.forEach((b) => {
      const on = b.dataset.mcMode === activeMode;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    nodePills.forEach((p) => {
      p.classList.toggle("is-selected", p.dataset.mcNode === selectedId);
    });

    strip.innerHTML = `
      <div class="mc-strip-kpis">
        <div><span>Benchmark</span><strong>${meta.prAuc}</strong></div>
        <div><span>Runtime</span><strong>${meta.speed}</strong></div>
        <div><span>Legit Alerts</span><strong>${meta.falseAlerts}</strong></div>
      </div>
      <p class="mc-strip-summary">${meta.summary}</p>
    `;

    // Render SVG graph
    const showCommunity = activeMode !== "rules_only";
    const edgesHtml = SYNTHETIC_EDGES.map((e) => {
      const a = nodeMap.get(e.from)!;
      const b = nodeMap.get(e.to)!;
      const stroke = e.ring
        ? activeMode === "rules_only"
          ? "rgba(148, 156, 172, 0.28)"
          : "rgba(224, 122, 107, 0.56)"
        : "rgba(148, 156, 172, 0.2)";
      const dash = e.ring ? "" : ' stroke-dasharray="4 4"';
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${e.ring ? 1.6 : 1.1}"${dash} />`;
    }).join("");

    const nodesHtml = SYNTHETIC_NODES.map((n) => {
      const res = n.scores[activeMode];
      const stroke = verdictColor(res.verdict);
      const isSelected = n.id === selectedId;
      const fill = isSelected ? "#1d2230" : "#121317";
      return `
        <g class="mc-svg-node${isSelected ? " is-selected" : ""}" data-mc-svg-node="${n.id}" tabindex="0" role="button" aria-label="Inspect synthetic account ${n.id}: ${res.verdict}, score ${res.score.toFixed(2)}">
          ${isSelected ? `<circle cx="${n.x}" cy="${n.y}" r="26" fill="none" stroke="#ededef" stroke-width="1.25" stroke-dasharray="3 3" />` : ""}
          <circle cx="${n.x}" cy="${n.y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? 2.2 : 1.7}" />
          <text x="${n.x}" y="${n.y + 3}" text-anchor="middle" fill="#f2f2f4" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="500">${n.label}</text>
          <text x="${n.x}" y="${n.y + 34}" text-anchor="middle" fill="${stroke}" font-family="IBM Plex Mono, monospace" font-size="8.5">${res.score.toFixed(2)}</text>
        </g>
      `;
    }).join("");

    svg.innerHTML = `
      <rect width="640" height="330" fill="#0b0b0e" rx="12" />
      ${
        showCommunity
          ? `<ellipse cx="252" cy="165" rx="196" ry="126" fill="rgba(224, 122, 107, 0.05)" stroke="rgba(224, 122, 107, 0.3)" stroke-dasharray="5 5" stroke-width="1.1" />
             <text x="68" y="34" fill="#d0d4de" font-family="IBM Plex Mono, monospace" font-size="9.5">LOUVAIN COMMUNITY C-07 · DETECTED RING</text>`
          : `<text x="28" y="34" fill="#8e929e" font-family="IBM Plex Mono, monospace" font-size="9.5">NO GRAPH TOPOLOGY · PER-ACCOUNT RULES ONLY</text>`
      }
      <text x="545" y="34" text-anchor="middle" fill="#8e929e" font-family="IBM Plex Mono, monospace" font-size="9.5">LEGITIMATE CONTROL</text>
      ${edgesHtml}
      ${nodesHtml}
    `;

    // Bind node click & keyboard events inside SVG
    svg.querySelectorAll<SVGGElement>("[data-mc-svg-node]").forEach((g) => {
      const id = g.dataset.mcSvgNode;
      if (!id) return;
      g.addEventListener("click", () => {
        selectedId = id;
        render();
      });
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectedId = id;
          render();
        }
      });
    });

    // Update telemetry inspector
    const node = nodeMap.get(selectedId) || SYNTHETIC_NODES[0];
    const scoreObj = node.scores[activeMode];
    const badgeClass =
      scoreObj.verdict === "FLAGGED"
        ? "is-flagged"
        : scoreObj.verdict === "MISSED"
          ? "is-missed"
          : scoreObj.verdict === "FALSE POSITIVE"
            ? "is-fp"
            : "is-cleared";

    inspector.innerHTML = `
      <div class="mc-insp-top">
        <div>
          <span class="mc-insp-id">${node.id}</span>
          <h4>${node.roleLabel}</h4>
        </div>
        <span class="mc-verdict ${badgeClass}">${scoreObj.verdict} · ${scoreObj.score.toFixed(2)}</span>
      </div>
      <dl class="mc-insp-dl">
        <div><dt>Community</dt><dd>${node.community}</dd></div>
        <div><dt>Device Cluster</dt><dd>${node.deviceCluster}</dd></div>
        <div><dt>Temporal Burst</dt><dd>${node.burstWindow}</dd></div>
        <div><dt>AML Rule Hits</dt><dd>${node.ruleHits}</dd></div>
      </dl>
      <p class="mc-insp-note">${node.note}</p>
    `;
  };

  modeBtns.forEach((b) => {
    b.addEventListener("click", () => {
      const m = b.dataset.mcMode as DetectorMode | undefined;
      if (m) {
        activeMode = m;
        render();
      }
    });
  });

  nodePills.forEach((p) => {
    p.addEventListener("click", () => {
      const id = p.dataset.mcNode;
      if (id) {
        selectedId = id;
        render();
      }
    });
  });

  render();
}
