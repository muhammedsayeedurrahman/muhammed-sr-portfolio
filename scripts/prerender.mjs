import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const siteUrl = "https://muhammed-sr-portfolio.vercel.app";

// Extract projects cleanly from src/data/content.ts using esbuild-free regex/JSON or Vite's bundled content?
// Even cleaner: import projects list via Node's native TypeScript strip-types (Node 22+)!
const { projects, profile } = await import(path.join(rootDir, "src/data/content.ts"));

const template = fs.readFileSync(path.join(distDir, "index.html"), "utf-8");

function escapeAttr(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderStaticRouteHtml({ routePath, title, description, image, noindex = false, noscriptBody = "" }) {
  const canonical = `${siteUrl}${routePath === "/" ? "/" : routePath}`;
  const ogImage = `${siteUrl}${image || "/images/hero-poster.webp"}`;

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapeAttr(canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/,
    `<meta property="og:image" content="${escapeAttr(ogImage)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeAttr(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeAttr(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`
  );

  if (noindex) {
    html = html.replace("</head>", `  <meta name="robots" content="noindex, nofollow" />\n  </head>`);
  }

  if (noscriptBody) {
    html = html.replace(
      '<main id="page-container" tabindex="-1"></main>',
      `<main id="page-container" tabindex="-1"><noscript>${noscriptBody}</noscript></main>`
    );
  }

  return html;
}

const routes = [
  {
    out: "about/index.html",
    routePath: "/about",
    title: `About — ${profile.name}`,
    description:
      "Background, capabilities, internships at Jaay Technology & Medfits, certifications, and 7 hackathon builds across ISRO, Kaggle MedGemma, Meta PyTorch OpenEnv, and iQOO.",
    noscriptBody: `<h1>${profile.name}</h1><p>${profile.degree} at ${profile.university}.</p>`,
  },
  {
    out: "projects/index.html",
    routePath: "/projects",
    title: `Projects (${projects.length}) — ${profile.name}`,
    description: `${projects.length} applied AI, systems engineering, on-device vision, NLP, and web projects with leakage-controlled evaluation.`,
    noscriptBody: `<h1>Projects (${projects.length})</h1><ul>${projects.map((p) => `<li><a href="/projects/${p.slug}">${p.name}</a></li>`).join("")}</ul>`,
  },
  {
    out: "resume/index.html",
    routePath: "/resume",
    title: `Resume — ${profile.name}`,
    description: `Official resume and curriculum vitae of ${profile.name}, ${profile.role}.`,
    noscriptBody: `<h1>${profile.name} — Resume</h1><p><a href="${profile.resumeHref}">Download Resume PDF</a></p>`,
  },
  {
    out: "404.html",
    routePath: "/404",
    title: `404 Not Found — ${profile.name}`,
    description: "The requested portfolio route or project was not found.",
    noindex: true,
    noscriptBody: `<h1>404 — Route not found</h1><p><a href="/">Return home</a></p>`,
  },
  ...projects.map((p) => ({
    out: `projects/${p.slug}/index.html`,
    routePath: `/projects/${p.slug}`,
    title: `${p.name} — ${profile.name}`,
    description: `${p.name}: ${p.problem.slice(0, 150)}`,
    image: p.image || "/images/hero-poster.webp",
    noscriptBody: `<h1>${p.name}</h1><p>${p.problem}</p><p>${p.approach}</p><p>${p.result}</p>`,
  })),
];

for (const r of routes) {
  const fullPath = path.join(distDir, r.out);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, renderStaticRouteHtml(r), "utf-8");
}

console.log(`Prerendered ${routes.length} static route HTML files into dist/.`);
