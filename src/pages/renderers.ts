import {
  profile,
  projects,
  sprints,
  capabilities,
  experience,
  certifications,
  auditNotes,
  type ProjectItem,
} from "../data/content";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderProjectCard(p: ProjectItem): string {
  const visual = p.image
    ? `<img class="project-item-visual" src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />`
    : `<div class="project-card-procedural">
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
       </div>`;

  return `
    <a
      class="project-item"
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
        <div class="project-item-line-1">${escapeHtml(p.tagsLine)}</div>
        <div class="project-item-line-2">
          <span class="project-item-arrow" aria-hidden="true">→</span>
          <span class="project-title-roll">
            <span class="project-title-primary">${escapeHtml(p.name)}</span>
            <span class="project-title-clone" aria-hidden="true">${escapeHtml(p.name)}</span>
          </span>
        </div>
      </div>
    </a>
  `;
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
    <section id="end-section" class="section" data-dark-section="true">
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
              <a class="pill-cta" href="/projects" data-route="/projects" data-cursor-label="WORK">
                <span class="pill-dot"></span>
                <span>Featured Work (${projects.length})</span>
                <span aria-hidden="true">→</span>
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
        <div class="crosshair-rail" style="margin-bottom: 36px;">
          <span class="crosshair-plus"></span>
          <span class="crosshair-plus"></span>
          <span>scroll to explore</span>
          <span class="crosshair-plus"></span>
          <span class="crosshair-plus"></span>
        </div>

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
          ${featured.map(renderProjectCard).join("")}
        </div>

        <div class="featured-cta-wrap">
          <a class="pill-cta" href="/projects" data-route="/projects" data-cursor-label="ALL WORK">
            <span class="pill-dot"></span>
            <span>See more projects (${projects.length})</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <!-- CAPABILITIES CENTER-OUT WIPE BAND -->
      <section id="home-capabilities" class="section">
        <div class="wipe-section-head">
          <span class="section-eyebrow">WHAT I BUILD · HOVER OR FOCUS ROWS</span>
          <h2 class="wipe-section-title" data-reveal>Pipeline Capabilities</h2>
        </div>
        ${renderCapabilityWipeRows()}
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
                      • PRESS TO AUDIT • HONEST CAVEATS • PRESS TO AUDIT •
                    </textPath>
                  </text>
                </svg>
                <span class="audit-press-core" aria-hidden="true">✦</span>
              </button>
              <div class="audit-press-caption">
                <strong>Self-Audit Ledger</strong>
                <span>Press or hold to inspect the leakage catches and evaluation caveats behind the metrics.</span>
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

      <!-- INTERACTIVE 3D CROSSES WEBGL2 SHOWCASE -->
      <section id="home-goal-3d" class="section">
        <div id="home-goal-3d-viewport" data-dark-section="true" data-cursor-label="CLICK TO SCATTER">
          <div class="goal-3d-hud">
            <span class="goal-3d-badge">INTERACTIVE WEBGL2 · SCREENPAINT + PHYSICS</span>
            <span class="goal-3d-hint">MOVE CURSOR TO REPEL · CLICK TO SCATTER &amp; SHIFT PALETTE</span>
          </div>
        </div>
        <div class="crosshair-rail" style="margin-top: 16px;">
          <span class="crosshair-plus"></span>
          <span class="crosshair-plus"></span>
          <span>interactive physics &amp; fluid distortion</span>
          <span class="crosshair-plus"></span>
          <span class="crosshair-plus"></span>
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
  return `
    <div id="projects" class="page">
      <section id="projects-main" class="section">
        <div class="projects-hero-row">
          <h1 class="projects-giant-title">PROJECTS<sup>${projects.length}</sup></h1>
          <span style="font-size:clamp(2.5rem,6vw,5rem);line-height:1;color:var(--color-blue);">↘</span>
        </div>

        <div class="project-list">
          ${projects.map(renderProjectCard).join("")}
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
      <section id="project-details" class="section" data-dark-section="true">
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
                ? `<div style="color:var(--project-details-accent);">METRIC: ${escapeHtml(project.headline.value)} — ${escapeHtml(project.headline.label)}</div>`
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
          project.image
            ? `<div class="project-detail-hero-card"><img src="${project.image}" alt="${escapeHtml(project.name)}" /></div>`
            : ""
        }

        ${renderArchitectureDiagram(project)}

        <div class="project-detail-body">
          <div class="detail-block">
            <h3>01 / Problem</h3>
            <p>${escapeHtml(project.problem)}</p>
          </div>
          <div class="detail-block">
            <h3>02 / Technical Approach &amp; Architecture</h3>
            <p>${escapeHtml(project.approach)}</p>
          </div>
          <div class="detail-block">
            <h3>03 / Measured Results</h3>
            <p>${escapeHtml(project.result)}</p>
            ${project.note ? `<p style="margin-top:12px;opacity:0.72;font-size:0.88rem;">Note: ${escapeHtml(project.note)}</p>` : ""}
          </div>
          <div class="detail-block">
            <h3>04 / Evaluation Limitations &amp; Stack</h3>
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
