import {
  profile,
  projects,
  PROJECT_CATEGORIES,
  sprints,
  capabilities,
  experience,
  certifications,
  auditNotes,
  evidenceLabEntries,
  timelineMilestones,
  type ProjectItem,
  type EvidenceLabEntry,
} from "../data/content";
import { renderMuleCatchExplorerHtml } from "../interactions/MuleCatchExplorer";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderFlagshipVisual(p: ProjectItem, eager = false): string {
  if (p.image) {
    const isCoverArt = p.image.startsWith("/projects/covers/");
    const altText = isCoverArt
      ? `${p.name} — cinematic project artwork`
      : `${p.name} — project visual`;
    const loadAttrs = eager
      ? 'loading="eager" fetchpriority="high" decoding="async"'
      : 'loading="lazy" decoding="async"';
    return `<img class="project-item-visual" src="${p.image}" alt="${escapeHtml(altText)}" width="1600" height="900" sizes="(max-width: 719px) 100vw, 50vw" ${loadAttrs} />`;
  }

  switch (p.visualType) {
    case "graph-rings":
      return `
        <div class="project-tech-svg" aria-hidden="true">
          <svg viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="mcRingGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#1A2FFB" stop-opacity="0.38"/>
                <stop offset="100%" stop-color="#09101D" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="640" height="400" fill="#09101D"/>
            <circle cx="320" cy="200" r="175" fill="url(#mcRingGlow)"/>
            <ellipse cx="322" cy="200" rx="192" ry="118" stroke="rgba(193,255,0,0.36)" stroke-dasharray="5 6" stroke-width="1.3"/>
            <path d="M114 200 L246 118 M114 200 L256 200 M114 200 L246 282" stroke="#00F0FF" stroke-opacity="0.62" stroke-width="1.6"/>
            <path d="M246 118 L394 134 M256 200 L394 134 M256 200 L394 266 M246 282 L394 266 M246 118 L394 266" stroke="#1A2FFB" stroke-opacity="0.82" stroke-width="1.6"/>
            <path d="M394 134 L526 200 M394 266 L526 200" stroke="#C1FF00" stroke-opacity="0.88" stroke-width="1.9"/>
            <circle cx="114" cy="200" r="14" fill="#0D1628" stroke="#00F0FF" stroke-width="2"/>
            <text x="114" y="232" text-anchor="middle" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="10">SOURCE</text>
            <circle cx="246" cy="118" r="10" fill="#0D1628" stroke="#1A2FFB" stroke-width="2"/>
            <circle cx="256" cy="200" r="10" fill="#0D1628" stroke="#1A2FFB" stroke-width="2"/>
            <circle cx="246" cy="282" r="10" fill="#0D1628" stroke="#1A2FFB" stroke-width="2"/>
            <text x="252" y="316" text-anchor="middle" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="10">MULE FAN-OUT</text>
            <circle cx="394" cy="134" r="11" fill="#0D1628" stroke="#C1FF00" stroke-width="2"/>
            <circle cx="394" cy="266" r="11" fill="#0D1628" stroke="#C1FF00" stroke-width="2"/>
            <circle cx="526" cy="200" r="15" fill="#0D1628" stroke="#C1FF00" stroke-width="2.2"/>
            <circle cx="526" cy="200" r="5" fill="#C1FF00"/>
            <text x="526" y="234" text-anchor="middle" fill="#C1FF00" font-family="IBM Plex Mono, monospace" font-size="10">AGGREGATOR</text>
            <text x="28" y="36" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="11">LOUVAIN COMMUNITY GRAPH · SEEDS 100–119</text>
            <text x="612" y="36" text-anchor="end" fill="#C1FF00" font-family="IBM Plex Mono, monospace" font-size="11">0.929 PR-AUC</text>
            <text x="28" y="374" fill="#AAB8C8" fill-opacity="0.78" font-family="IBM Plex Mono, monospace" font-size="10">LABEL FIELDS STRIPPED · 417 BACKEND TESTS · ~15× FASTER</text>
          </svg>
        </div>
      `;

    case "edge-fusion":
      return `
        <div class="project-tech-svg" aria-hidden="true">
          <svg viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="640" height="400" fill="#0A171C"/>
            <rect x="28" y="58" width="352" height="284" rx="10" fill="#101E25" stroke="rgba(170,184,200,0.22)"/>
            <path d="M28 152 H380 M28 246 H380 M145 58 V342 M262 58 V342" stroke="rgba(170,184,200,0.08)"/>
            <path d="M110 144 L226 130 L256 202 L212 248 L122 228 Z" fill="rgba(193,255,0,0.14)" stroke="#C1FF00" stroke-width="1.7"/>
            <rect x="102" y="122" width="160" height="132" stroke="#00F0FF" stroke-dasharray="4 4" stroke-width="1.3"/>
            <rect x="102" y="100" width="144" height="22" rx="4" fill="#0A171C" stroke="#C1FF00" stroke-width="1"/>
            <text x="112" y="115" fill="#C1FF00" font-family="IBM Plex Mono, monospace" font-size="10">YOLOv8n-SEG · ONNX</text>
            <rect x="398" y="58" width="214" height="84" rx="10" fill="#101E25" stroke="rgba(170,184,200,0.2)"/>
            <text x="414" y="80" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="10">ACOUSTIC TAP SPECTRUM</text>
            <path d="M414 118 L430 118 L438 98 L448 128 L458 88 L468 124 L478 106 L490 120 L508 112 L526 118 L596 118" stroke="#00F0FF" stroke-width="1.7"/>
            <rect x="398" y="156" width="214" height="84" rx="10" fill="#101E25" stroke="rgba(170,184,200,0.2)"/>
            <text x="414" y="178" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="10">IR MOISTURE DIAGNOSTIC</text>
            <rect x="414" y="194" width="182" height="28" rx="4" fill="rgba(26,47,251,0.24)" stroke="rgba(0,240,255,0.35)"/>
            <rect x="476" y="194" width="56" height="28" rx="4" fill="rgba(0,240,255,0.3)"/>
            <rect x="398" y="254" width="214" height="88" rx="10" fill="#101E25" stroke="rgba(193,255,0,0.45)"/>
            <text x="414" y="278" fill="#C1FF00" font-family="IBM Plex Mono, monospace" font-size="10">SAFETY GATE · ESCALATE-ONLY</text>
            <text x="414" y="302" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600">Never suppresses findings</text>
            <text x="414" y="324" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="9.2">8/8 unit tests · leak fixed</text>
            <text x="28" y="36" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="11">OFFLINE ANDROID · MULTI-MODAL INSPECTION</text>
            <text x="612" y="36" text-anchor="end" fill="#C1FF00" font-family="IBM Plex Mono, monospace" font-size="11">0.2145 mAP50</text>
          </svg>
        </div>
      `;

    case "deepfake-ensemble":
      return `
        <div class="project-tech-svg" aria-hidden="true">
          <svg viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="640" height="400" fill="#11101D"/>
            <text x="28" y="36" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="11">PROOFYX v2 · MULTIMODAL FORENSICS ENSEMBLE</text>
            <text x="612" y="36" text-anchor="end" fill="#FFD166" font-family="IBM Plex Mono, monospace" font-size="11">UNINFLATED SCORES</text>
            <!-- Left media inputs -->
            <rect x="28" y="72" width="128" height="68" rx="8" fill="#19182A" stroke="rgba(0,240,255,0.38)"/>
            <text x="92" y="102" text-anchor="middle" fill="#FFFFFF" font-family="IBM Plex Mono, monospace" font-size="11">IMAGE / VIDEO</text>
            <text x="92" y="122" text-anchor="middle" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="9.5">Frames + Faces</text>
            <rect x="28" y="164" width="128" height="68" rx="8" fill="#19182A" stroke="rgba(26,47,251,0.55)"/>
            <text x="92" y="194" text-anchor="middle" fill="#FFFFFF" font-family="IBM Plex Mono, monospace" font-size="11">SPECTRUM FFT</text>
            <text x="92" y="214" text-anchor="middle" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="9.5">Freq Artifacts</text>
            <rect x="28" y="256" width="128" height="68" rx="8" fill="#19182A" stroke="rgba(255,209,102,0.45)"/>
            <text x="92" y="286" text-anchor="middle" fill="#FFFFFF" font-family="IBM Plex Mono, monospace" font-size="11">AUDIO STREAM</text>
            <text x="92" y="306" text-anchor="middle" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="9.5">Voice Synthesis</text>
            <!-- Center backbones -->
            <path d="M156 106 H218 M156 198 H218 M156 290 H218" stroke="rgba(170,184,200,0.45)" stroke-width="1.5"/>
            <rect x="218" y="66" width="194" height="50" rx="8" fill="#161A30" stroke="#1A2FFB" stroke-width="1.5"/>
            <text x="315" y="96" text-anchor="middle" fill="#FFFFFF" font-family="IBM Plex Mono, monospace" font-size="11">ViT + DINOv2 + EffNet-B4</text>
            <rect x="218" y="132" width="194" height="50" rx="8" fill="#161A30" stroke="#00F0FF" stroke-width="1.3"/>
            <text x="315" y="162" text-anchor="middle" fill="#00F0FF" font-family="IBM Plex Mono, monospace" font-size="11">Frequency-Domain CNN</text>
            <rect x="218" y="198" width="194" height="50" rx="8" fill="#161A30" stroke="rgba(255,209,102,0.55)" stroke-width="1.3"/>
            <text x="315" y="228" text-anchor="middle" fill="#FFD166" font-family="IBM Plex Mono, monospace" font-size="11">Wav2Vec2 Audio Forensics</text>
            <rect x="218" y="264" width="194" height="50" rx="8" fill="#161A30" stroke="rgba(193,255,0,0.45)" stroke-width="1.3"/>
            <text x="315" y="294" text-anchor="middle" fill="#C1FF00" font-family="IBM Plex Mono, monospace" font-size="11">Grad-CAM Attribution</text>
            <!-- Right fusion API -->
            <path d="M412 91 L468 175 M412 157 L468 188 M412 223 L468 202 M412 289 L468 215" stroke="#1A2FFB" stroke-opacity="0.72" stroke-width="1.5"/>
            <rect x="468" y="114" width="144" height="164" rx="12" fill="#191D33" stroke="#C1FF00" stroke-width="1.6"/>
            <text x="540" y="152" text-anchor="middle" fill="#C1FF00" font-family="IBM Plex Mono, monospace" font-size="10.5">FUSION MLP</text>
            <text x="540" y="182" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="600">FastAPI + Docker</text>
            <text x="540" y="208" text-anchor="middle" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="9.5">GPU Semaphore</text>
            <text x="540" y="228" text-anchor="middle" fill="#AAB8C8" font-family="IBM Plex Mono, monospace" font-size="9.5">Graceful Fallback</text>
            <text x="540" y="254" text-anchor="middle" fill="#00F0FF" font-family="IBM Plex Mono, monospace" font-size="9.5">Team of 3 · v2</text>
            <text x="28" y="374" fill="#AAB8C8" fill-opacity="0.76" font-family="IBM Plex Mono, monospace" font-size="10">HAND-TUNED CONFIDENCE INFLATION REMOVED · TRANSPARENT RAW OUTPUTS</text>
          </svg>
        </div>
      `;

    case "imu-trajectory":
      return `
        <div class="project-tech-svg" aria-hidden="true">
          <svg viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="640" height="400" fill="#0d0e12"/>
            <rect x="170" y="64" width="300" height="266" fill="rgba(138,180,248,0.06)" stroke="rgba(138,180,248,0.28)" stroke-dasharray="5 5"/>
            <text x="320" y="86" text-anchor="middle" fill="#8ab4f8" font-family="IBM Plex Mono, monospace" font-size="10">GNSS BLACKOUT WINDOW · 991 OUTAGES</text>
            <path d="M50 264 C118 258, 152 250, 170 246 C248 222, 330 156, 470 108" stroke="#9498a4" stroke-opacity="0.45" stroke-dasharray="6 5" stroke-width="1.6"/>
            <text x="394" y="120" fill="#9498a4" fill-opacity="0.78" font-family="IBM Plex Mono, monospace" font-size="10">NAIVE DRIFT</text>
            <path d="M170 246 C265 234, 372 214, 470 184 L470 256 C372 262, 265 258, 170 246 Z" fill="rgba(125,211,168,0.12)" stroke="rgba(125,211,168,0.34)" stroke-width="1"/>
            <path d="M50 264 C112 258, 148 252, 170 246 C272 242, 376 232, 470 218 C518 212, 558 206, 594 200" stroke="#7dd3a8" stroke-width="2.2"/>
            <circle cx="170" cy="246" r="5.5" fill="#8ab4f8"/>
            <circle cx="470" cy="218" r="6" fill="#7dd3a8"/>
            <text x="170" y="278" text-anchor="middle" fill="#8ab4f8" font-family="IBM Plex Mono, monospace" font-size="10">LOCK LOST</text>
            <text x="470" y="280" text-anchor="middle" fill="#7dd3a8" font-family="IBM Plex Mono, monospace" font-size="10">GNSS RE-LOCK</text>
            <text x="28" y="36" fill="#9498a4" font-family="IBM Plex Mono, monospace" font-size="11">ISRO SIH26168 · IMU + CONFORMAL CALIBRATION</text>
            <text x="612" y="36" text-anchor="end" fill="#f2f2f4" font-family="IBM Plex Mono, monospace" font-size="11">17% → 97% COV</text>
            <text x="28" y="374" fill="#9498a4" fill-opacity="0.8" font-family="IBM Plex Mono, monospace" font-size="10">1.7–43× LOWER POSITION ERROR · 161 TESTS · PYTHON + KOTLIN</text>
          </svg>
        </div>
      `;

    case "rl-dispatch":
      return `
        <div class="project-tech-svg" aria-hidden="true">
          <svg viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="640" height="400" fill="#0d0e12"/>
            <text x="28" y="36" fill="#9498a4" font-family="IBM Plex Mono, monospace" font-size="11">META PYTORCH OPENENV · FREIGHT RL POLICY</text>
            <text x="612" y="36" text-anchor="end" fill="#f2f2f4" font-family="IBM Plex Mono, monospace" font-size="11">91% EXPERT (EASY)</text>
            <path d="M54 308 H586 M54 308 V86" stroke="rgba(148,152,164,0.28)" stroke-width="1.2"/>
            <line x1="54" y1="114" x2="586" y2="114" stroke="rgba(138,180,248,0.36)" stroke-dasharray="5 5"/>
            <text x="580" y="106" text-anchor="end" fill="#8ab4f8" font-family="IBM Plex Mono, monospace" font-size="10">EXPERT HEURISTIC (100%)</text>
            <path d="M54 276 C140 272, 198 226, 266 184 C344 136, 434 134, 582 130" stroke="#7dd3a8" stroke-width="2.4"/>
            <path d="M54 276 L582 268" stroke="#9498a4" stroke-opacity="0.4" stroke-dasharray="4 4" stroke-width="1.4"/>
            <circle cx="582" cy="130" r="5.5" fill="#7dd3a8"/>
            <text x="580" y="258" text-anchor="end" fill="#9498a4" font-family="IBM Plex Mono, monospace" font-size="10">RANDOM BASELINE</text>
            <text x="28" y="374" fill="#9498a4" fill-opacity="0.8" font-family="IBM Plex Mono, monospace" font-size="10">+249% OVER RANDOM · 78 AUTOMATED TESTS · LIVE ON HUGGING FACE SPACES</text>
          </svg>
        </div>
      `;

    default:
      return `
        <div class="project-card-procedural">
          <div class="project-card-grid-lines"></div>
          <div class="project-card-top">
            <span>${escapeHtml(p.dateLabel)}</span>
            <span>${escapeHtml(p.stackShort)}</span>
          </div>
          <div class="project-card-metric">
            ${
              p.headline
                ? `<strong>${escapeHtml(p.headline.value)}</strong><span>${escapeHtml(p.headline.label)}</span>`
                : `<strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.event || p.stackShort)}</span>`
            }
          </div>
          <div class="project-card-top">
            <span>${escapeHtml(p.event || "APPLIED AI SYSTEM")}</span>
            <span>VIEW CASE →</span>
          </div>
        </div>
      `;
  }
}

function renderProjectCard(p: ProjectItem, index = 0, eagerCount = 0, immediateReveal = false): string {
  const visual = renderFlagshipVisual(p, index < eagerCount);
  const summaryText = p.problem.split(". ")[0] + (p.problem.includes(". ") ? "." : "");

  return `
    <a
      class="project-item${p.image?.startsWith("/projects/covers/") ? " has-cinematic-cover" : ""}${immediateReveal ? " is-revealed" : ""}"
      href="/projects/${p.slug}"
      data-route="/projects/${p.slug}"
      data-cursor-label="EXPLORE"
      data-reveal
      style="--card-bg:${p.bgColor};--card-text:${p.textColor};--card-accent:${p.accentColor};"
    >
      <div class="project-item-main">
        ${visual}
        <div class="project-card-sheen" aria-hidden="true"></div>
      </div>
      <div class="project-item-footer">
        <div class="project-item-line-1">${p.flagshipBadge ? `<span class="project-flagship-badge">${escapeHtml(p.flagshipBadge)}</span>` : ""}<span class="project-tags-text">${escapeHtml(p.tagsLine)}</span></div>
        <div class="project-item-line-2">
          <span class="project-item-arrow" aria-hidden="true">→</span>
          <span class="project-title-roll">
            <span class="project-title-primary">${escapeHtml(p.name)}</span>
            <span class="project-title-clone" aria-hidden="true">${escapeHtml(p.name)}</span>
          </span>
        </div>
        <p class="project-card-desc">${escapeHtml(summaryText)}</p>
        <div class="project-card-meta-row">
          ${
            p.headline
              ? `<span class="project-card-metric-pill"><strong>${escapeHtml(p.headline.value)}</strong> ${escapeHtml(p.headline.label)}</span>`
              : `<span class="project-card-metric-pill">${escapeHtml(p.stackShort)}</span>`
          }
          <span class="project-card-cta-box" aria-hidden="true">
            <span class="project-card-cta-text">Explore</span>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M3.5 8h9m0 0-3.5-3.5M12.5 8 9 11.5" />
            </svg>
          </span>
        </div>
      </div>
    </a>
  `;
}

export function renderProjectCardsHtml(items: ProjectItem[], eagerCount = 2, immediateReveal = false): string {
  return items.map((p, idx) => renderProjectCard(p, idx, eagerCount, immediateReveal)).join("");
}

export function renderEvidenceDetailHtml(entry: EvidenceLabEntry): string {
  return `
    <div class="ev-stage-top">
      <div>
        <div class="ev-stage-domain">${escapeHtml(entry.domain)}</div>
        <h3 class="ev-stage-title">${escapeHtml(entry.project)}</h3>
      </div>
      <span class="ev-scope-pill">${escapeHtml(entry.scopeBadge)}</span>
    </div>

    <div class="ev-kpi-bar">
      <strong class="ev-kpi-val">${escapeHtml(entry.headlineValue)}</strong>
      <span class="ev-kpi-desc">${escapeHtml(entry.headlineLabel)}</span>
    </div>

    <div class="ev-signal-flow" aria-label="Signal to deployed system">
      <div class="ev-flow-step">
        <span>01 INPUT</span>
        <p>${escapeHtml(entry.signalFlow.input)}</p>
      </div>
      <div class="ev-flow-step">
        <span>02 ENGINE</span>
        <p>${escapeHtml(entry.signalFlow.engine)}</p>
      </div>
      <div class="ev-flow-step is-highlight">
        <span>03 VALIDATION</span>
        <p>${escapeHtml(entry.signalFlow.validation)}</p>
      </div>
      <div class="ev-flow-step">
        <span>04 DEPLOYMENT</span>
        <p>${escapeHtml(entry.signalFlow.deployment)}</p>
      </div>
    </div>

    <div class="ev-chart-box">
      <div class="ev-chart-heading">${escapeHtml(entry.chartTitle)}</div>
      <div class="ev-bars">
        ${entry.bars
          .map((bar) => {
            const pct = Math.max(bar.value === 0 ? 0 : 4, Math.min(100, (bar.value / bar.max) * 100));
            return `
              <div class="ev-bar-row">
                <div class="ev-bar-meta">
                  <span>${escapeHtml(bar.label)}</span>
                  <strong class="tone-${bar.tone}">${escapeHtml(bar.display)}</strong>
                </div>
                <div class="ev-bar-track">
                  <div class="ev-bar-fill tone-${bar.tone}" style="width:${pct.toFixed(1)}%"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    </div>

    <div class="ev-dossier-grid">
      <div class="ev-dossier-cell">
        <h4>Evaluation Methodology</h4>
        <p>${escapeHtml(entry.methodology)}</p>
      </div>
      <div class="ev-dossier-cell">
        <h4>Baseline &amp; Setup</h4>
        <p>${escapeHtml(entry.baseline)} ${escapeHtml(entry.setup)}</p>
      </div>
      <div class="ev-dossier-cell is-caveat">
        <h4>Honest Limitations &amp; Scope</h4>
        <p>${escapeHtml(entry.limitations)}</p>
      </div>
    </div>

    <div class="ev-actions">
      <a class="pill-cta" href="/projects/${entry.slug}" data-route="/projects/${entry.slug}" data-cursor-label="CASE">
        <span class="pill-dot"></span>
        <span>${entry.slug === "mulecatch" ? "Open Interactive MuleCatch Sandbox" : `Inspect ${escapeHtml(entry.project)} Case Study`}</span>
        <span aria-hidden="true">→</span>
      </a>
      ${
        entry.externalLink
          ? `<a class="hero-control-pill" href="${entry.externalLink.href}" target="_blank" rel="noopener noreferrer" data-cursor-label="OPEN">${escapeHtml(entry.externalLink.label)} ↗</a>`
          : ""
      }
    </div>
  `;
}

export function renderEvidenceEntryById(id: string): string {
  const entry = evidenceLabEntries.find((e) => e.id === id) || evidenceLabEntries[0];
  return renderEvidenceDetailHtml(entry);
}

function renderCapabilityWipeRows(): string {
  return `
    <div class="wipe-list" role="list">
      ${capabilities
        .map(
          (c) => `
        <div class="wipe-row" role="listitem" tabindex="0">
          <div class="wipe-row-base">
            <span class="wipe-num">${c.number}</span>
            <span class="wipe-title">${escapeHtml(c.title)}</span>
            <span class="wipe-meta">${escapeHtml(c.items.map((i) => i.name).join(" · "))}</span>
          </div>
          <div class="wipe-row-mask" aria-hidden="true">
            <span class="wipe-num">${c.number}</span>
            <span class="wipe-title">${escapeHtml(c.title)}</span>
            <span class="wipe-meta">${escapeHtml(c.note)} — ${escapeHtml(c.items.map((i) => i.tools).join(" | "))}</span>
          </div>
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

function renderFooterAndEnd(nextLabel: string, nextRoute: string): string {
  return `
    <section id="end-section" class="section">
      <div id="end-section-subtitle">${escapeHtml(profile.endSubtitle)}</div>
      <a id="end-section-title-link" href="mailto:${profile.email}" data-cursor-label="EMAIL">
        ${escapeHtml(profile.endTitleLine1)}<br />${escapeHtml(profile.endTitleLine2)}
      </a>
    </section>

    <footer id="footer-section" class="section">
      <div id="footer-middle">
        <div>
          <div class="footer-col-label">Profile</div>
          <div class="footer-address-line"><strong>${escapeHtml(profile.name)}</strong></div>
          <div class="footer-address-line">${escapeHtml(profile.degree)}</div>
          <div class="footer-address-line">${escapeHtml(profile.university)}</div>
          <div class="footer-address-line">${escapeHtml(profile.location)}</div>
        </div>

        <div>
          <div class="footer-col-label">Links</div>
          <div class="footer-socials-list">
            <a class="footer-socials-line" href="${profile.github}" target="_blank" rel="noopener noreferrer">↗ GitHub</a>
            <a class="footer-socials-line" href="${profile.devpost}" target="_blank" rel="noopener noreferrer">↗ Devpost</a>
            <a class="footer-socials-line" href="${profile.linkedin}" target="_blank" rel="noopener noreferrer">↗ LinkedIn</a>
            <a class="footer-socials-line" href="/resume" data-route="/resume">↗ Resume (PDF)</a>
            <a class="footer-socials-line" href="/projects" data-route="/projects">↗ All Projects (${projects.length})</a>
          </div>
        </div>

        <div>
          <div class="footer-col-label">Direct Contact</div>
          <div class="footer-socials-list">
            <a class="footer-socials-line" href="mailto:${profile.email}">${escapeHtml(profile.email)}</a>
            <button
              type="button"
              class="footer-copy-btn"
              data-copy-text="${profile.email}"
              data-copy-label="EMAIL COPIED TO CLIPBOARD"
              data-cursor-label="COPY"
            >
              ⧉ Copy email address
            </button>
            <a class="footer-socials-line" href="${profile.github}" target="_blank" rel="noopener noreferrer">${escapeHtml(profile.githubHandle)}</a>
          </div>
        </div>
      </div>

      <div id="footer-bottom">
        <div>© 2026 ${escapeHtml(profile.name)}. All rights reserved.</div>
        <div>Built with Three.js WebGL2 &amp; TypeScript</div>
        <button id="footer-bottom-up" type="button" aria-label="Back to top" data-cursor-label="TOP">↑</button>
      </div>
    </footer>

    <section id="scroll-nav-section" class="section" data-route="${nextRoute}" data-cursor-label="NEXT" tabindex="0" role="link" aria-label="Go to ${escapeHtml(nextLabel)}">
      <div id="scroll-nav-content">
        <div id="scroll-nav-subtitle">Continue exploring<br />Next Page</div>
        <div id="scroll-nav-text">${escapeHtml(nextLabel)} →</div>
      </div>
    </section>
  `;
}

export function renderHomePage(): string {
  const featured = projects.filter((p) => p.featured);
  const marqueeChunk = "▶▶▶ PLAY REEL &nbsp;&nbsp; • &nbsp;&nbsp; APPLIED AI SYSTEMS &nbsp;&nbsp; • &nbsp;&nbsp; ";

  return `
    <div id="home" class="page">
      <!-- 7-LAYER PRECISION CINEMATIC HERO -->
      <section id="home-hero" class="hero-cinematic" data-dark-section="true" aria-label="Cinematic Hero">
        <div class="hero-bg-fill" aria-hidden="true"></div>

        <div class="hero-media-stage">
          <video
            id="hero-reel-video"
            class="hero-reel-video"
            src="/media/hero-reel.mp4"
            poster="/images/hero-poster.webp"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
          ></video>
        </div>

        <div class="hero-contrast-overlay" aria-hidden="true"></div>
        <div class="hero-logo-shade" aria-hidden="true"></div>

        <div class="hero-foreground">
          <div class="hero-copy-block">
            <p class="hero-eyebrow">${escapeHtml(profile.name)} · ${escapeHtml(profile.role)} · ${escapeHtml(profile.location)}</p>
            <h1 id="home-hero-title">${escapeHtml(profile.heroHeadline)}</h1>
          </div>

          <div class="hero-bottom-bar">
            <div class="hero-cta-group">
              <a class="pill-cta" href="/#home-featured" data-section-link="home-featured" data-cursor-label="WORK">
                <span class="pill-dot"></span>
                <span>Featured Work (${projects.length})</span>
                <span aria-hidden="true">→</span>
              </a>
              <a class="hero-control-pill" href="/resume" data-route="/resume" data-cursor-label="RESUME">
                RESUME ↗
              </a>
              <button class="hero-control-pill" id="hero-open-reel-btn" type="button" data-cursor-label="WATCH">
                ▶ PLAY REEL
              </button>
            </div>

            <div class="hero-video-controls" aria-label="Hero video controls">
              <span id="hero-stage-label" class="hero-stage-label" aria-live="polite">01 / SPACE TO CORRIDOR</span>
              <button
                id="hero-play-toggle"
                class="hero-control-pill"
                type="button"
                aria-label="Pause hero video"
                aria-pressed="false"
                data-cursor-label="PAUSE"
              >
                PAUSE
              </button>
              <button
                id="hero-mute-toggle"
                class="hero-control-pill"
                type="button"
                aria-label="Unmute hero video"
                aria-pressed="false"
                data-cursor-label="AUDIO"
              >
                MUTED
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- REEL / SIGNAL SECTION WITH SCROLL-LIT TEXT & 3D-SHADED RIBBON -->
      <section id="home-reel" class="section">
        <div class="reel-header-grid">
          <h2 id="home-reel-title" data-reveal>
            <div>${escapeHtml(profile.reelTitleLine1)}</div>
            <div>${escapeHtml(profile.reelTitleLine2)}</div>
          </h2>
          <div id="home-reel-content">
            <p id="home-reel-desc" data-scroll-lit>${escapeHtml(profile.reelDescription)}</p>
            <a class="pill-cta" href="/about" data-route="/about" data-cursor-label="ABOUT">
              <span class="pill-dot"></span>
              <span>About My Work</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div class="reel-ribbon-wrap" aria-hidden="true">
          <canvas id="reel-ribbon-canvas"></canvas>
        </div>

        <div id="home-reel-video-container" class="cursor-target" data-dark-section="true" data-open-reel="true" data-cursor-label="PLAY REEL" tabindex="0" role="button" aria-label="Open full-screen hero reel" data-reveal>
          <div class="reel-marquee-bar" aria-hidden="true">
            <div class="reel-marquee-track">
              <span>${marqueeChunk.repeat(6)}</span>
              <span>${marqueeChunk.repeat(6)}</span>
            </div>
          </div>

          <div class="reel-stage">
            <canvas id="reel-canvas"></canvas>
            <div class="reel-stage-overlay">
              <span class="reel-badge">LEAKAGE-CONTROLLED ENGINEERING</span>
              <div class="reel-stage-title">Shipped systems with measured results, and the caveats left in.</div>
              <div class="reel-stats-row">
                <div class="reel-stat">
                  <strong>0.929</strong>
                  <span>MuleCatch PR-AUC</span>
                </div>
                <div class="reel-stat">
                  <strong>1.7–43×</strong>
                  <span>ShadowNav Error Drop</span>
                </div>
                <div class="reel-stat">
                  <strong>0.842</strong>
                  <span>MedGemma AUC-ROC</span>
                </div>
                <div class="reel-stat">
                  <strong>91%</strong>
                  <span>MOGUL RL Expert Score</span>
                </div>
              </div>
            </div>
          </div>

          <div class="reel-marquee-bar bottom" aria-hidden="true">
            <div class="reel-marquee-track">
              <span>${marqueeChunk.repeat(6)}</span>
              <span>${marqueeChunk.repeat(6)}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- FEATURED WORK -->
      <section id="home-featured" class="section">
        <div id="home-featured-title-top">
          <h2 id="home-featured-title" data-reveal>Featured Work</h2>
          <p id="home-featured-disclaimer">
            A selection of production AI pipelines, on-device vision apps, and reproducible research systems.
          </p>
        </div>

        <div class="project-list">
          ${featured.map((p, idx) => renderProjectCard(p, idx, 0)).join("")}
        </div>

        <div class="featured-cta-wrap">
          <a class="pill-cta" href="/projects" data-route="/projects" data-cursor-label="ALL WORK">
            <span class="pill-dot"></span>
            <span>See more projects (${projects.length})</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <!-- CAPABILITIES CENTER-OUT WIPE BAND (5 ENGINEERING DISCIPLINES) -->
      <section id="home-capabilities" class="section">
        <div class="wipe-section-head">
          <span class="section-eyebrow">WHAT I BUILD · FIVE ENGINEERING DISCIPLINES · HOVER OR FOCUS ROWS</span>
          <h2 class="wipe-section-title" data-reveal>Engineering Disciplines</h2>
        </div>
        ${renderCapabilityWipeRows()}
      </section>

      <!-- ENGINEERING EVIDENCE LAB ("PROOF, NOT CLAIMS.") -->
      <section id="evidence-lab" class="section">
        <div class="ev-lab-head">
          <div>
            <span class="section-eyebrow">PROOF, NOT CLAIMS · CLICK ANY METRIC TO AUDIT METHODOLOGY &amp; CAVEATS</span>
            <h2 class="wipe-section-title" data-reveal>Engineering Evidence Lab</h2>
          </div>
          <p class="ev-lab-intro">
            Every headline number keeps its exact baseline, seed split, test count, and where synthetic or small-dataset scope ends.
          </p>
        </div>

        <div class="ev-lab-container" data-dark-section="true" data-reveal>
          <div class="ev-lab-tabs" role="tablist" aria-label="Audited systems in Engineering Evidence Lab">
            ${evidenceLabEntries
              .map(
                (entry, idx) => `
              <button
                type="button"
                class="ev-tab-btn${idx === 0 ? " is-active" : ""}"
                role="tab"
                id="ev-tab-${entry.id}"
                aria-selected="${idx === 0 ? "true" : "false"}"
                aria-controls="ev-lab-panel"
                data-evidence-id="${entry.id}"
                data-cursor-label="AUDIT"
              >
                <span class="ev-tab-metric">${escapeHtml(entry.headlineValue)}</span>
                <strong class="ev-tab-name">${escapeHtml(entry.project)}</strong>
                <span class="ev-tab-domain">${escapeHtml(entry.domain)}</span>
              </button>
            `
              )
              .join("")}
          </div>

          <div
            id="ev-lab-panel"
            class="ev-lab-panel"
            role="tabpanel"
            aria-labelledby="ev-tab-${evidenceLabEntries[0].id}"
          >
            ${renderEvidenceDetailHtml(evidenceLabEntries[0])}
          </div>
        </div>
      </section>

      <!-- GOAL INTRO + ROTATING PRESS-TO-AUDIT HONEST EVALUATION REVEAL -->
      <section id="home-goal-intro" class="section">
        <div class="goal-intro-grid">
          <h2 id="home-goal-title" data-scroll-lit>${escapeHtml(profile.goalTitle)}</h2>
          <div id="home-goal-texts">
            <p>${escapeHtml(profile.goalParagraph1)}</p>
            <p>${escapeHtml(profile.goalParagraph2)}</p>

            <div class="audit-press-row">
              <button
                id="audit-press-btn"
                class="audit-press-btn"
                type="button"
                aria-expanded="false"
                aria-controls="audit-notes-panel"
                data-cursor-label="AUDIT"
              >
                <svg class="audit-press-ring" viewBox="0 0 120 120" aria-hidden="true">
                  <defs>
                    <path id="auditCirclePath" d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" />
                  </defs>
                  <text>
                    <textPath href="#auditCirclePath" startOffset="0%">
                      • SELF AUDIT • VERIFIED CAVEATS • SELF AUDIT •
                    </textPath>
                  </text>
                </svg>
                <span class="audit-press-core" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 3L4 6.5V11.8C4 16.6 7.4 20.9 12 22C16.6 20.9 20 16.6 20 11.8V6.5L12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
                    <path d="M8.8 12.2L11 14.4L15.4 9.8" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </span>
              </button>
              <div class="audit-press-caption">
                <strong>Self-Audit Ledger</strong>
                <span>Click or hold to inspect the leakage catches and evaluation caveats behind the metrics.</span>
              </div>
            </div>
          </div>
        </div>

        <div id="audit-notes-panel" class="audit-notes-panel" hidden>
          <div class="audit-notes-grid">
            ${auditNotes
              .map(
                (n) => `
              <a class="audit-note-card" href="/projects/${n.slug}" data-route="/projects/${n.slug}">
                <div class="audit-note-top">
                  <strong>${escapeHtml(n.project)}</strong>
                  <span class="audit-note-metric">${escapeHtml(n.metric)}</span>
                </div>
                <p>${escapeHtml(n.finding)}</p>
              </a>
            `
              )
              .join("")}
          </div>
        </div>
      </section>

      <!-- INTERACTIVE 3D SCULPTURE WEBGL2 SHOWCASE -->
      <section id="home-goal-3d" class="section">
        <div id="home-goal-3d-viewport" data-dark-section="true" data-cursor-label="SCATTER">
          <div class="goal-3d-hud">
            <span class="goal-3d-caption">Drag or tap to scatter</span>
          </div>
        </div>
      </section>

      <!-- ENGINEERING TIMELINE (EXPERIENCE & MILESTONES) -->
      <section id="home-timeline" class="section">
        <div class="wipe-section-head">
          <span class="section-eyebrow">BUILD HISTORY · EDUCATION, INTERNSHIPS &amp; SHIPPED SYSTEMS</span>
          <h2 class="wipe-section-title" data-reveal>Engineering Timeline</h2>
        </div>

        <div class="home-timeline-list" role="list">
          ${timelineMilestones
            .map(
              (m) => `
            <article class="home-timeline-row" role="listitem" data-reveal>
              <div class="htl-period-col">
                <span class="htl-period">${escapeHtml(m.period)}</span>
                <span class="htl-tag">${escapeHtml(m.tag)}</span>
              </div>
              <div class="htl-main-col">
                <h3>${escapeHtml(m.title)}</h3>
                <div class="htl-org">${escapeHtml(m.org)}</div>
                <p>${escapeHtml(m.summary)}</p>
              </div>
              <div class="htl-meta-col">
                ${m.metric ? `<span class="htl-metric">${escapeHtml(m.metric)}</span>` : ""}
                ${
                  m.link
                    ? m.link.isRoute
                      ? `<a class="htl-link" href="${m.link.href}" data-route="${m.link.href}">${escapeHtml(m.link.label)} →</a>`
                      : `<a class="htl-link" href="${m.link.href}" target="_blank" rel="noopener noreferrer">${escapeHtml(m.link.label)}</a>`
                    : ""
                }
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      </section>

      ${renderFooterAndEnd("About", "/about")}
    </div>
  `;
}

export function renderAboutPage(): string {
  return `
    <div id="about" class="page">
      <section id="about-hero-section" class="section" data-dark-section="true">
        <h1 class="about-giant-wordmark">${escapeHtml(profile.wordmark)}</h1>
        <div class="about-sub-caption">
          ${escapeHtml(profile.name)} · ${escapeHtml(profile.role)} · ${escapeHtml(profile.location)}
        </div>
      </section>

      <section class="about-content-band section">
        <div class="about-bio-grid">
          <h2 class="about-bio-heading" data-scroll-lit>Engineer in training, obsessed with honest metrics.</h2>
          <div class="about-bio-body">
            <p>
              I'm a final-year B.Tech student in Artificial Intelligence and Data Science at
              ${escapeHtml(profile.university)}, Chennai (${escapeHtml(profile.degree)}). Seven
              time-boxed team builds so far, spanning medical imaging, legal NLP, voice AI,
              on-device sensing, and inertial navigation — each with metrics I can reproduce and defend.
            </p>
            <p class="about-quote">
              The habit I'm proudest of is auditing my own numbers before anyone else does.
              I'd rather ship the honest number than the impressive one.
            </p>
            <p>
              From July to October 2026 I worked as a Data Analyst &amp; Quality Analyst Intern at
              Jaay Technology (jaay.app). Earlier I tested the realis.in e-commerce platform at
              Medfits and shipped live web applications.
            </p>
          </div>
        </div>

        <div class="ecosystem-strip">
          ${profile.ecosystem.map((e) => `<span class="ecosystem-pill">${escapeHtml(e)}</span>`).join("")}
        </div>

        <h3 class="about-bio-heading" style="margin-bottom: 24px; font-size: clamp(1.8rem, 3.2vw, 2.8rem);">
          Capabilities
        </h3>
        <div style="margin-bottom: 72px;">
          ${renderCapabilityWipeRows()}
        </div>

        <h3 class="about-bio-heading" style="margin-bottom: 24px; font-size: clamp(1.8rem, 3.2vw, 2.8rem);">
          Experience &amp; Certifications
        </h3>
        <div class="wipe-list" style="margin-bottom: 56px;">
          ${experience
            .map(
              (ex) => `
            <div class="wipe-row wipe-row-compact" tabindex="0">
              <div class="wipe-row-base">
                <span class="wipe-num">${escapeHtml(ex.period)}</span>
                <span class="wipe-title wipe-title-sm">${escapeHtml(ex.role)}</span>
                <span class="wipe-meta">${escapeHtml(ex.company)}</span>
              </div>
              <div class="wipe-row-mask" aria-hidden="true">
                <span class="wipe-num">${escapeHtml(ex.period)}</span>
                <span class="wipe-title wipe-title-sm">${escapeHtml(ex.company)}</span>
                <span class="wipe-meta">${escapeHtml(ex.summary)}</span>
              </div>
            </div>
          `
            )
            .join("")}
          ${certifications
            .map(
              (cert) => `
            <div class="wipe-row wipe-row-compact" tabindex="0">
              <div class="wipe-row-base">
                <span class="wipe-num">${escapeHtml(cert.year)}</span>
                <span class="wipe-title wipe-title-sm">${escapeHtml(cert.title)}</span>
                <span class="wipe-meta">${escapeHtml(cert.issuer)}</span>
              </div>
              <div class="wipe-row-mask" aria-hidden="true">
                <span class="wipe-num">CERT</span>
                <span class="wipe-title wipe-title-sm">${escapeHtml(cert.title)}</span>
                <span class="wipe-meta">Completed ${escapeHtml(cert.year)} · ${escapeHtml(cert.issuer)}</span>
              </div>
            </div>
          `
            )
            .join("")}
        </div>

        <h3 class="about-bio-heading" style="margin-bottom: 24px; font-size: clamp(1.8rem, 3.2vw, 2.8rem);">
          Time-Boxed Builds (7 Hackathons)
        </h3>
        <div class="sprints-table">
          ${sprints
            .map(
              (s) => `
            <div class="sprint-row">
              <strong>${escapeHtml(s.event)}</strong>
              <span>${escapeHtml(s.project)} · ${escapeHtml(s.organiser)}</span>
              <span>${escapeHtml(s.stack)}</span>
              <span>${
                s.link
                  ? `<a href="${s.link.href}" target="_blank" rel="noopener noreferrer" style="color:var(--color-blue);font-weight:600;">${escapeHtml(s.link.label)} ↗</a>`
                  : escapeHtml(s.dateLabel)
              }</span>
            </div>
          `
            )
            .join("")}
        </div>
      </section>

      ${renderFooterAndEnd("Projects", "/projects")}
    </div>
  `;
}

export function renderProjectsPage(): string {
  const categoryButtons = PROJECT_CATEGORIES.map((cat) => {
    const catId = cat.id;
    const count =
      catId === "all"
        ? projects.length
        : projects.filter((p) => p.categories.includes(catId)).length;
    const isAll = catId === "all";
    return `
      <button
        type="button"
        class="projects-cat-btn${isAll ? " is-active" : ""}"
        data-project-cat="${cat.id}"
        aria-pressed="${isAll ? "true" : "false"}"
      >
        <span>${escapeHtml(cat.label)}</span>
        <span class="projects-cat-count">${count}</span>
      </button>
    `;
  }).join("");

  return `
    <div id="projects" class="page">
      <section id="projects-main" class="section">
        <div class="projects-hero-row">
          <div class="projects-hero-left">
            <h1 class="projects-giant-title">Projects<sup>${projects.length}</sup></h1>
          </div>
          <p class="projects-hero-lead">
            A selection of systems, products and research builds — from applied AI to real-world platforms.
          </p>
        </div>

        <div class="projects-toolbar" aria-label="Filter, search and sort projects">
          <div class="projects-cat-pills" role="group" aria-label="Filter projects by category">
            ${categoryButtons}
          </div>

          <div class="projects-controls-right">
            <div class="projects-search-wrap">
              <svg class="projects-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8" />
                <path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
              </svg>
              <input
                id="projects-search-input"
                type="search"
                placeholder="Search projects, stack..."
                aria-label="Search projects"
                autocomplete="off"
              />
              <button
                id="projects-search-clear"
                type="button"
                aria-label="Clear search query"
                hidden
              >
                ×
              </button>
            </div>

            <label class="projects-sort-wrap">
              <span class="sr-only">Sort projects</span>
              <select id="projects-sort-select" aria-label="Sort projects">
                <option value="featured">Sort: Featured</option>
                <option value="latest">Sort: Latest</option>
              </select>
            </label>
          </div>
        </div>

        <div id="projects-results-status" class="projects-results-status" role="status" aria-live="polite">
          Showing ${projects.length} of ${projects.length} projects
        </div>

        <div id="projects-grid" class="project-list">
          ${renderProjectCardsHtml(projects, 2, false)}
        </div>

        <div id="projects-empty-state" class="projects-empty-state" hidden>
          <p class="projects-empty-title">No matching projects found</p>
          <p id="projects-empty-msg" class="projects-empty-desc">
            Try clearing your search query or switching to All Projects.
          </p>
          <button id="projects-reset-btn" class="pill-cta" type="button">
            <span class="pill-dot"></span>
            <span>Reset filters</span>
          </button>
        </div>
      </section>

      ${renderFooterAndEnd("Resume", "/resume")}
    </div>
  `;
}

function renderArchitectureDiagram(project: ProjectItem): string {
  return `
    <div class="project-detail-hero-card project-detail-schematic" aria-label="${escapeHtml(project.name)} system architecture">
      <div class="schematic-meta">${escapeHtml(project.architecture.caption)}</div>
      <div class="schematic-flow">
        ${project.architecture.stages
          .map(
            (st, idx) => `
          ${idx > 0 ? `<span class="schematic-arrow" aria-hidden="true">→</span>` : ""}
          <div class="schematic-node${st.highlight ? " is-accent" : ""}">
            <span class="schematic-node-step">0${idx + 1}</span>
            <strong>${escapeHtml(st.label)}</strong>
            <small>${escapeHtml(st.sublabel)}</small>
          </div>
        `
          )
          .join("")}
      </div>
      ${
        project.headline
          ? `<div class="schematic-caption">MEASURED OUTCOME: ${escapeHtml(project.headline.value)} — ${escapeHtml(project.headline.label)}</div>`
          : ""
      }
    </div>
  `;
}

export function renderProjectDetailPage(project: ProjectItem): string {
  const idx = projects.findIndex((p) => p.slug === project.slug);
  const nextProject = projects[(Math.max(0, idx) + 1) % projects.length];

  return `
    <div id="project-detail-page" class="page">
      <section id="project-details" class="section">
        <div class="project-detail-header">
          <div>
            <div style="font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.12em;text-transform:uppercase;opacity:0.72;margin-bottom:14px;">
              ${escapeHtml(project.dateLabel)}${project.event ? ` · ${escapeHtml(project.event)}` : ""}
            </div>
            <h1 class="project-detail-title">${escapeHtml(project.name)}</h1>
          </div>
          <div class="project-detail-meta">
            <div>STACK: ${escapeHtml(project.stack)}</div>
            ${
              project.headline
                ? `<div class="project-detail-metric">METRIC: ${escapeHtml(project.headline.value)} — ${escapeHtml(project.headline.label)}</div>`
                : ""
            }
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;">
              ${(project.links ?? [])
                .map(
                  (l) => `
                <a class="pill-cta" href="${l.href}" target="_blank" rel="noopener noreferrer" data-cursor-label="OPEN">
                  <span class="pill-dot"></span>
                  <span>${escapeHtml(l.label)} ↗</span>
                </a>
              `
                )
                .join("")}
            </div>
          </div>
        </div>

        ${
          project.image || project.visualType
            ? `<div class="project-detail-hero-card project-detail-cover-wrap">
                <div class="project-detail-cover-stage">${renderFlagshipVisual(project, true)}</div>
                ${
                  project.image?.startsWith("/projects/covers/")
                    ? `<div class="project-detail-cover-note">Visual cover artwork · All metrics, architecture, and artifacts below come from verified project evaluation.</div>`
                    : ""
                }
              </div>`
            : ""
        }

        ${renderArchitectureDiagram(project)}

        ${project.slug === "mulecatch" ? renderMuleCatchExplorerHtml() : ""}

        ${
          project.gallery && project.gallery.length > 0
            ? `<section class="project-detail-gallery" aria-label="Authentic project screenshots and evaluation artifacts">
                <div class="project-detail-gallery-head">
                  <span class="gallery-eyebrow">VERIFIED REPOSITORY ARTIFACTS</span>
                  <h2>Authentic Screenshots &amp; Evaluation Plots</h2>
                </div>
                <div class="project-detail-gallery-grid">
                  ${project.gallery
                    .map(
                      (item) => `
                    <figure class="project-gallery-card${item.darkBg ? " is-dark-surface" : ""}">
                      <div class="project-gallery-media">
                        <img src="${item.src}" alt="${escapeHtml(item.caption)}" loading="lazy" decoding="async" />
                      </div>
                      <figcaption>${escapeHtml(item.caption)}</figcaption>
                    </figure>
                  `
                    )
                    .join("")}
                </div>
              </section>`
            : ""
        }

        <div class="project-detail-body">
          <div class="detail-block is-contribution">
            <h3>01 / My Contribution</h3>
            <p>${escapeHtml(project.contribution)}</p>
          </div>
          <div class="detail-block">
            <h3>02 / Problem</h3>
            <p>${escapeHtml(project.problem)}</p>
          </div>
          <div class="detail-block">
            <h3>03 / Technical Approach &amp; Architecture</h3>
            <p>${escapeHtml(project.approach)}</p>
          </div>
          <div class="detail-block">
            <h3>04 / Measured Results</h3>
            <p>${escapeHtml(project.result)}</p>
            ${project.note ? `<p style="margin-top:12px;opacity:0.72;font-size:0.88rem;">Note: ${escapeHtml(project.note)}</p>` : ""}
          </div>
          <div class="detail-block">
            <h3>05 / Evaluation Limitations &amp; Stack</h3>
            <p>${escapeHtml(project.limitations)}</p>
            <p style="margin-top:14px;font-family:var(--font-mono);font-size:0.82rem;opacity:0.85;">${escapeHtml(project.stack)}</p>
          </div>
        </div>
      </section>

      ${renderFooterAndEnd(`Next: ${nextProject.name}`, `/projects/${nextProject.slug}`)}
    </div>
  `;
}

export function renderResumePage(): string {
  return `
    <div id="resume" class="page">
      <section id="resume-page" class="section">
        <div class="resume-card">
          <div class="resume-top">
            <div>
              <h1>${escapeHtml(profile.name)}</h1>
              <p style="margin-top:8px;font-family:var(--font-mono);font-size:0.8rem;color:#4f5466;">
                ${escapeHtml(profile.degree)} · ${escapeHtml(profile.university)}
              </p>
            </div>
            <a class="pill-cta" href="${profile.resumeHref}" download data-cursor-label="PDF">
              <span class="pill-dot"></span>
              <span>Download PDF</span>
            </a>
          </div>

          <iframe
            class="resume-pdf-frame"
            src="${profile.resumeHref}"
            title="${escapeHtml(profile.name)} Resume PDF"
          ></iframe>
        </div>
      </section>

      ${renderFooterAndEnd("Home", "/")}
    </div>
  `;
}

export function renderNotFoundPage(pathname: string): string {
  return `
    <div id="not-found" class="page">
      <section class="not-found-section section" data-dark-section="true">
        <div class="not-found-code">404</div>
        <h1 class="not-found-title">Route not found.</h1>
        <p class="not-found-desc">
          No page or project exists at <code>${escapeHtml(pathname)}</code>.
          Explore the full project index or return to the homepage.
        </p>
        <div class="not-found-actions">
          <a class="pill-cta" href="/" data-route="/" data-cursor-label="HOME">
            <span class="pill-dot"></span>
            <span>Back to Home</span>
          </a>
          <a class="hero-control-pill" href="/projects" data-route="/projects" data-cursor-label="WORK">
            ALL PROJECTS (${projects.length}) →
          </a>
        </div>
      </section>
      ${renderFooterAndEnd("Home", "/")}
    </div>
  `;
}
