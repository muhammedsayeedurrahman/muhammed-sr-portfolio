export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  slug: string;
  name: string;
  date: string;
  dateLabel: string;
  event?: string;
  stackShort: string;
  tagsLine: string;
  problem: string;
  approach: string;
  result: string;
  stack: string;
  links?: ProjectLink[];
  note?: string;
  headline?: { value: string; label: string };
  image?: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  featured?: boolean;
}

export interface SprintItem {
  event: string;
  organiser: string;
  dateLabel: string;
  project: string;
  stack: string;
  link?: ProjectLink;
}

export interface CapabilityGroup {
  number: string;
  title: string;
  note: string;
  items: { name: string; tools: string; appliedIn: string[] }[];
}

export const profile = {
  name: "Muhammed Sayeedur Rahman",
  wordmark: "MUHAMMED SR",
  role: "Applied AI & Systems Engineer",
  location: "Chennai, India",
  university: "B.S. Abdur Rahman Crescent Institute of Science & Technology",
  degree: "B.Tech — Artificial Intelligence & Data Science (Final Year)",
  email: "muhammedsayeedurrahman@gmail.com",
  github: "https://github.com/muhammedsayeedurrahman",
  githubHandle: "@muhammedsayeedurrahman",
  linkedin: "https://www.linkedin.com/in/muhammed-sayeedur-rahman-439389324",
  resumeHref: "/Muhammed-Sayeedur-Rahman-Resume.pdf",
  heroHeadline:
    "I build AI systems that hold up when the data gets hard.",
  reelTitleLine1: "Measured Signal,",
  reelTitleLine2: "Zero Fluff",
  reelDescription:
    "Final-year B.Tech AI & Data Science engineer in Chennai. Building on-device vision, inertial sensor fusion, multilingual voice agents, medical imaging, and reinforcement learning systems with leakage-controlled benchmarks you can actually reproduce.",
  goalTitle: "Where Honest Evaluation Meets Production AI Systems",
  goalParagraph1:
    "The habit I'm proudest of is auditing my own numbers before anyone else does. I'd rather ship the honest metric than the inflated one — every model, pipeline, and safety gate is backed by reproducible seeds, leak-free splits, and automated test suites.",
  goalParagraph2:
    "Seven time-boxed team builds across ISRO, Kaggle MedGemma, Meta PyTorch OpenEnv, iQOO, and Razorpay — plus industry internships at Jaay Technology (jaay.app) and Medfits (realis.in).",
  tunnelLines: [
    "MEASURED SIGNAL, ZERO FLUFF",
    "ENGINEERED FOR",
    "REAL-WORLD DATA",
  ],
  endSubtitle: "Got an ambitious AI or systems challenge in mind?",
  endTitleLine1: "Let's build",
  endTitleLine2: "something real.",
  ecosystem: [
    "ISRO SIH 2026",
    "Kaggle MedGemma",
    "Meta PyTorch OpenEnv",
    "PyTorch",
    "ONNX Runtime",
    "FastAPI",
    "Next.js",
    "Kotlin Android",
    "Docker",
    "Jaay Technology",
  ],
} as const;

export const projects: ProjectItem[] = [
  {
    slug: "briefready",
    name: "BriefReady",
    date: "2026.12",
    dateLabel: "Dec 2026",
    stackShort: "Next.js, Express",
    tagsLine: "NEXT.JS • EXPRESS • POSTGRESQL • SARVAM STT • ZERO-FABRICATION",
    problem:
      "Freelance and agency projects rarely fail during coding; they fail during scoping. Requirements arrive as WhatsApp messages, voice notes and screenshots, and a generic LLM summariser silently fills in deadlines or deliverables the client never agreed to.",
    approach:
      "A zero-fabrication scoping firewall: every confirmed deliverable must trace to an exact client quote, otherwise it is downgraded to unclear or missing. Gaps go to the client through a login-free Clarity Link in English, Tamil and Hindi. Locking the baseline switches the chat into a scope-creep guard that classifies requests as in scope, grey area or out of scope, and the brief compiles to a real Word document.",
    result:
      "The guarantee is structural: an item can only be marked confirmed if its quote is found in the client's raw message, so the model cannot invent scope.",
    stack: "TypeScript, Next.js, React, Express, PostgreSQL (JSONB), Sarvam STT",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/briefready-scope-atlas",
      },
    ],
    image: "/projects/briefready/01-landing.webp",
    bgColor: "#0c131d",
    textColor: "#00f0ff",
    accentColor: "#1a2ffb",
    featured: true,
  },
  {
    slug: "mulecatch",
    name: "MuleCatch",
    date: "2026.10",
    dateLabel: "May – Oct 2026",
    stackShort: "FastAPI, Graphs",
    tagsLine: "PYTHON • FASTAPI • LOUVAIN • PYTORCH GEOMETRIC • 0.929 PR-AUC",
    headline: { value: "0.929", label: "PR-AUC, leakage-controlled" },
    problem:
      "Fraud money moves through rings: a source account, a fan-out of mules, an aggregator. Scoring accounts one at a time either misses the ring or buries analysts in alerts on genuine customers.",
    approach:
      "A pipeline combining 20 deterministic AML rules, behavioural and temporal profiling, device signals and Louvain graph communities behind a FastAPI backend, with a leakage-controlled evaluation harness: label fields stripped before any detector runs, thresholds tuned on seeds 0–4, every number reported on test seeds 100–119.",
    result:
      "PR-AUC 0.929 on a hardened synthetic scenario (20 test datasets), against 0.182 for the 20-rule baseline. Caught and removed a GNN label leak during self-audit and shipped 417 backend tests.",
    stack: "Python, FastAPI, NetworkX, Louvain, PyTorch Geometric, React",
    note: "Repo is private. Code and evaluation report walkthrough on request.",
    bgColor: "#101018",
    textColor: "#e0e0ff",
    accentColor: "#8832f7",
    featured: true,
  },
  {
    slug: "smartlease-edge",
    name: "SmartLease Edge",
    date: "2026.09",
    dateLabel: "Sep 2026",
    event: "iQOO Hackathon 2026",
    stackShort: "Kotlin, ONNX",
    tagsLine: "KOTLIN • PYTORCH LITE • CAMERAX • ONNX • IQOO HACKATHON 2026",
    headline: { value: "0.2145", label: "mAP50 after removing data leak" },
    problem:
      "Rental property handovers rely on he-said-she-said photos. Landlords and tenants need a defect record neither side can dispute after the fact — and it has to work with no network connection during a walkthrough.",
    approach:
      "An offline Android app that fuses three signals per inspection: on-device computer vision (YOLOv8n-Seg) for visible defects, acoustic tap analysis for hollow-sounding tile or drywall, and native IR diagnostics for hidden moisture or wiring faults. A deterministic safety-gate module sits downstream — it can only escalate a finding, never suppress one.",
    result:
      "Caught an 81% train/test overlap bug before shipping (which had inflated mAP50 to 0.659), rebuilt the split, and retrained to an honest leak-free 0.2145 mAP50. Safety-gate module carries 8 unit tests asserting it never silently drops a finding.",
    stack: "Kotlin, PyTorch Lite, CameraX, ONNX, Android",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/smartlease-edge-chennai",
      },
    ],
    bgColor: "#0d1b1e",
    textColor: "#a6ffcb",
    accentColor: "#c1ff00",
    featured: true,
  },
  {
    slug: "shadownav",
    name: "ShadowNav",
    date: "2026.09",
    dateLabel: "Sep 2026",
    event: "Smart India Hackathon 2026 — ISRO (SIH26168)",
    stackShort: "IMU, Python",
    tagsLine: "PYTHON • KOTLIN • IMU SENSOR FUSION • CONFORMAL PREDICTION • ISRO SIH",
    headline: { value: "1.7–43×", label: "lower position error than naive strapdown" },
    problem:
      "Vehicles lose GNSS lock in tunnels, urban canyons, and dense forest cover. Consumer dead-reckoning falls apart fast without a dedicated speed sensor — the goal was holding position using only a phone's accelerometer and gyroscope.",
    approach:
      "A smartphone-only strapdown dead-reckoning pipeline that estimates position through a GNSS blackout and blends back onto GPS cleanly on re-acquisition, wrapped in a conformal-prediction layer providing calibrated confidence intervals.",
    result:
      "1.7×–43× lower position error than naive strapdown across 991 scored synthetic outages, reproducible from a committed seed with 161 passing tests. Conformal calibration improved actual coverage from 17% to 97%.",
    stack: "Python, Kotlin (parity-proven Android port), sensor fusion, conformal prediction",
    bgColor: "#16131f",
    textColor: "#e8c4ff",
    accentColor: "#7e09f5",
    featured: true,
  },
  {
    slug: "mogul-logistics",
    name: "MOGUL Logistics",
    date: "2026.08",
    dateLabel: "Aug 2026",
    event: "Meta PyTorch OpenEnv Hackathon",
    stackShort: "PyTorch, RL",
    tagsLine: "PYTHON • PYTORCH • REINFORCE • OPENENV • DOCKER • META HACKATHON",
    headline: { value: "91%", label: "of expert performance, easy tier" },
    problem:
      "Freight exception-handling — monsoon delays, customs holds, cargo damage — is usually a human dispatcher's judgment call. Reinforcement learning needs a simulator faithful enough to India's freight network.",
    approach:
      "An OpenEnv-compatible RL environment simulating shipment-exception triage across three difficulty tiers, with a public live demo shipped to Hugging Face Spaces.",
    result:
      "A PyTorch REINFORCE policy trained per tier reached 91% of expert-level performance on the easy tier — a 249% improvement over random baseline — backed by 78 automated tests.",
    stack: "Python, PyTorch, REINFORCE, Docker, Hugging Face Spaces",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/mogul-logistics",
      },
      {
        label: "Live Demo",
        href: "https://muhammedsayeedurrahman-mogul-logistics.hf.space",
      },
    ],
    bgColor: "#0a1128",
    textColor: "#64dfdf",
    accentColor: "#1a2ffb",
    featured: true,
  },
  {
    slug: "explainmyxray",
    name: "ExplainMyXray",
    date: "2026.02",
    dateLabel: "Feb 2026",
    event: "Kaggle MedGemma Impact Challenge",
    stackShort: "MedGemma-4B",
    tagsLine: "PYTORCH • MEDGEMMA-4B • FASTER R-CNN • GRAD-CAM • TOP 20% KAGGLE",
    headline: { value: "0.842", label: "average AUC-ROC, 14 pathologies" },
    problem:
      "Chest X-ray findings are written for radiologists. A patient reading their own report needs the same finding explained in plain language, without drifting from what the image actually shows.",
    approach:
      "A chest X-ray interpretation system on Google MedGemma-4B paired with Faster R-CNN localization and Grad-CAM visualization across 14 thoracic pathologies.",
    result:
      "0.842 average AUC-ROC across 14 pathologies, 4.7/5.0 patient comprehension score, and top 20% placement on the private Kaggle leaderboard.",
    stack: "PyTorch, DenseNet-121, MedGemma-4B, Faster R-CNN, OpenCV, DICOM",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/ExplainMyXray",
      },
    ],
    bgColor: "#1a1118",
    textColor: "#ffd166",
    accentColor: "#ff4c41",
    featured: true,
  },
  {
    slug: "chakravyuha",
    name: "Chakravyuha",
    date: "2026.08",
    dateLabel: "Aug 2026",
    stackShort: "Voice, RAG",
    tagsLine: "PYTHON • WHISPER ASR • INDICBERT • MT5 • FASTAPI • 94.2% INTENT",
    headline: { value: "94.2%", label: "intent-classification accuracy" },
    problem:
      "Filing a legal complaint in India means navigating dense procedural language, often not in the complainant's first language. A voice interface needs multi-step drafting across five languages.",
    approach:
      "A voice-first assistant integrating Whisper ASR with fine-tuned IndicBERT, supporting autonomous multi-step legal complaint drafting in Hindi, Tamil, Telugu, Bengali, and English.",
    result:
      "94.2% intent-classification accuracy, 91.8% entity-extraction F1, 12.3% Hindi ASR WER, and 88% expert-reviewed legal draft accuracy.",
    stack: "Python, Whisper ASR, mT5, IndicBERT, FastAPI, Pinecone Vector DB",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/chakravyuha",
      },
    ],
    bgColor: "#121622",
    textColor: "#80ed99",
    accentColor: "#1a2ffb",
  },
  {
    slug: "proofyx",
    name: "ProofyX",
    date: "2026.02",
    dateLabel: "Feb 2026 – Now",
    event: "Team of three · Architected v2",
    stackShort: "PyTorch, FastAPI",
    tagsLine: "PYTORCH • VIT • DINOV2 • WAV2VEC2 • FASTAPI • DOCKER",
    problem:
      "Manipulated media is cheap to generate and slow to check by hand, and a single detector is brittle against unseen manipulation types.",
    approach:
      "A multimodal deepfake-detection REST API for images, video, and audio combining ViT, EfficientNet-B4, DINOv2, a frequency-domain CNN, Wav2Vec2 audio detection, GradCAM explanations, and a GPU inference semaphore.",
    result:
      "Degrades gracefully when optional weights are absent; removed uncalibrated confidence inflation so scores reflect real model outputs.",
    stack: "Python, PyTorch, FastAPI, ViT, DINOv2, Wav2Vec2, React, Docker",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/ai-authenticity-checker",
      },
    ],
    bgColor: "#16111c",
    textColor: "#ff9f1c",
    accentColor: "#ff4c41",
  },
  {
    slug: "hearback",
    name: "Hearback",
    date: "2026.09",
    dateLabel: "Sep 2026",
    event: "DataForge × Pathway × Rime",
    stackShort: "Voice, Python",
    tagsLine: "PYTHON • LIVEKIT AGENTS • RIME TTS • DEEPGRAM • <300MS BARGE-IN",
    headline: { value: "<300ms", label: "barge-in correction latency" },
    problem:
      "Paramedic handovers happen in under a minute in loud rooms where doses and allergies get corrected mid-sentence; standard summarisers retain stale first versions.",
    approach:
      "A full-duplex voice agent tracking every critical fact as heard, corrected, verified, or superseded using epoch arithmetic to drop outdated model/tool results deterministically.",
    result:
      "Barge-in correction in under 300 ms with deterministic epoch-based stale-output rejection and read-back confirmation guards.",
    stack: "Python, LiveKit Agents, Rime TTS, Deepgram, TypeScript",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/hearback",
      },
    ],
    bgColor: "#0e1a1f",
    textColor: "#72efdd",
    accentColor: "#00f0ff",
  },
  {
    slug: "lawtrix",
    name: "LAWTRIX",
    date: "2026.08",
    dateLabel: "Aug 2026",
    stackShort: "NLP, Compliance",
    tagsLine: "PYTHON • NLP • MSME COMPLIANCE • 96.5% EXTRACTION ACCURACY",
    headline: { value: "96.5%", label: "payment-term extraction accuracy" },
    problem:
      "Indian MSME payment compliance requires auditing dense legal invoices and contracts manually.",
    approach:
      "Compliance-automation NLP pipeline tailored for Indian MSME payment law extraction and validation.",
    result:
      "96.5% payment-term extraction accuracy and an 80% reduction in manual compliance review time.",
    stack: "Python, NLP, FastAPI, React",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/LAWTRIX",
      },
    ],
    bgColor: "#141418",
    textColor: "#c1ff00",
    accentColor: "#1a2ffb",
  },
  {
    slug: "dayflow-hrms",
    name: "Dayflow HRMS",
    date: "2026.08",
    dateLabel: "Aug 2026",
    event: "Odoo × NMIT Hackathon 2026",
    stackShort: "TypeScript, Prisma",
    tagsLine: "TYPESCRIPT • REACT • EXPRESS • PRISMA • ODOO × NMIT HACKATHON",
    problem:
      "Small teams need lightweight HR attendance, leave, and payroll workflows without bloated enterprise ERP overhead.",
    approach:
      "Full-stack HRMS built during Odoo × NMIT Hackathon 2026 with typed Express APIs, Prisma ORM, and a clean React workspace.",
    result:
      "End-to-end employee lifecycle, attendance tracking, and approval flows shipped in a single sprint.",
    stack: "TypeScript, React, Express, Prisma",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/dayflow-hrms-2026",
      },
    ],
    bgColor: "#111620",
    textColor: "#90e0ef",
    accentColor: "#1a2ffb",
  },
  {
    slug: "aurashield",
    name: "AURASHIELD",
    date: "2026.05",
    dateLabel: "2026",
    stackShort: "Security, AI",
    tagsLine: "PYTHON • AI SECURITY • ANOMALY DETECTION",
    problem: "Automated threat and anomaly detection across real-time telemetry streams.",
    approach: "Lightweight anomaly scoring and alerting system built for rapid triage.",
    result: "Open-source security prototype available on GitHub.",
    stack: "Python, TypeScript, ML",
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/AURASHIELD" },
    ],
    bgColor: "#12131c",
    textColor: "#b8c0ff",
    accentColor: "#8832f7",
  },
  {
    slug: "politrack",
    name: "PoliTrack",
    date: "2026.05",
    dateLabel: "2026",
    stackShort: "Full-Stack",
    tagsLine: "TYPESCRIPT • WEB • CIVIC DATA TRACKING",
    problem: "Tracking policy commitments and public updates in a searchable structured timeline.",
    approach: "Structured web tracker with clean filtering and source attribution.",
    result: "Published open-source repository on GitHub.",
    stack: "TypeScript, React, Node.js",
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/politrack" },
    ],
    bgColor: "#14181e",
    textColor: "#a9def9",
    accentColor: "#1a2ffb",
  },
  {
    slug: "returnguard-ai",
    name: "ReturnGuard AI",
    date: "2026.07",
    dateLabel: "2026",
    event: "Razorpay AI Buildathon 2026",
    stackShort: "Python, Fraud ML",
    tagsLine: "PYTHON • ML • FRAUD ANALYTICS • RAZORPAY AI BUILDATHON",
    problem: "E-commerce return abuse drains merchant margins while rigid rules frustrate legitimate buyers.",
    approach: "Behavioural fraud scoring pipeline built for Razorpay AI Buildathon 2026.",
    result: "End-to-end return risk scoring prototype and dashboard.",
    stack: "Python, Scikit-learn, FastAPI, React",
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/returnguard-ai" },
    ],
    bgColor: "#191318",
    textColor: "#ffb5a7",
    accentColor: "#ff4c41",
  },
  {
    slug: "smartroute",
    name: "SmartRoute",
    date: "2026.04",
    dateLabel: "2026",
    stackShort: "Routing, Maps",
    tagsLine: "PYTHON • TYPESCRIPT • ROUTE OPTIMIZATION",
    problem: "Optimizing multi-stop delivery and commute routes under dynamic constraints.",
    approach: "Graph-based route planner with interactive visualization.",
    result: "Open-source routing engine on GitHub.",
    stack: "Python, TypeScript, Graph Algorithms",
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/SmartRoute" },
    ],
    bgColor: "#0f191a",
    textColor: "#80ffdb",
    accentColor: "#00f0ff",
  },
  {
    slug: "blindspot",
    name: "BlindSpot",
    date: "2026.03",
    dateLabel: "Mar 2026",
    stackShort: "Computer Vision",
    tagsLine: "PYTHON • COMPUTER VISION • SAFETY DETECTION",
    problem: "Surfacing visual blind spots and hazard zones in real-time camera feeds.",
    approach: "Real-time vision detection and alert prototype.",
    result: "Open-source computer vision repository on GitHub.",
    stack: "Python, OpenCV, PyTorch",
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/BlindSpot" },
    ],
    bgColor: "#16151c",
    textColor: "#ffd6a5",
    accentColor: "#ff4c41",
  },
  {
    slug: "realis-nutrition",
    name: "Realis Nutrition",
    date: "2026.01",
    dateLabel: "2026",
    stackShort: "E-Commerce, Web",
    tagsLine: "LIVE PRODUCTION WEBSITE • E-COMMERCE • REALIS.IN",
    problem: "Modern direct-to-consumer storefront and product experience for Realis Nutrition.",
    approach: "Production e-commerce platform tested and refined for real-world shoppers.",
    result: "Live production site serving customers at realis.in.",
    stack: "Web, E-Commerce, QA Testing",
    links: [{ label: "Live Site", href: "https://realis.in" }],
    bgColor: "#121814",
    textColor: "#b7e4c7",
    accentColor: "#c1ff00",
  },
  {
    slug: "solar-guide",
    name: "Solar Guide",
    date: "2026.01",
    dateLabel: "2026",
    stackShort: "Web App, Vercel",
    tagsLine: "NEXT.JS • LIVE WEB APPLICATION • SOLAR ENERGY GUIDE",
    problem: "Helping homeowners evaluate rooftop solar sizing, savings, and installation steps clearly.",
    approach: "Interactive web guide and calculator deployed on Vercel.",
    result: "Live web application at solarguide.vercel.app.",
    stack: "TypeScript, React, Next.js, Vercel",
    links: [{ label: "Live Site", href: "https://solarguide.vercel.app" }],
    bgColor: "#1a170e",
    textColor: "#ffe66d",
    accentColor: "#ffc000",
  },
];

export const sprints: SprintItem[] = [
  {
    event: "Smart India Hackathon 2026",
    organiser: "Govt. of India · ISRO problem SIH26168",
    dateLabel: "Sep 2026",
    project: "ShadowNav",
    stack: "Python, Kotlin, sensor fusion",
  },
  {
    event: "iQOO Hackathon 2026",
    organiser: "iQOO · Smart Living track, Chennai",
    dateLabel: "Sep 12–13, 2026",
    project: "SmartLease Edge",
    stack: "Kotlin, ONNX, YOLOv8n-Seg",
    link: {
      label: "GitHub",
      href: "https://github.com/muhammedsayeedurrahman/smartlease-edge-chennai",
    },
  },
  {
    event: "Odoo × NMIT Hackathon 2026",
    organiser: "Odoo · NMIT Bangalore",
    dateLabel: "Aug 2026",
    project: "Dayflow HRMS",
    stack: "TypeScript, React, Express, Prisma",
    link: {
      label: "GitHub",
      href: "https://github.com/muhammedsayeedurrahman/dayflow-hrms-2026",
    },
  },
  {
    event: "Meta PyTorch OpenEnv Hackathon",
    organiser: "Meta · PyTorch",
    dateLabel: "Aug 2026",
    project: "MOGUL Logistics",
    stack: "PyTorch, REINFORCE, Docker",
    link: {
      label: "Live Demo",
      href: "https://muhammedsayeedurrahman-mogul-logistics.hf.space",
    },
  },
  {
    event: "Razorpay AI Buildathon 2026",
    organiser: "Razorpay",
    dateLabel: "Jul 2026",
    project: "ReturnGuard AI",
    stack: "Python, ML, fraud analytics",
  },
  {
    event: "Bharatiya Antariksh Hackathon 2026",
    organiser: "ISRO · problem PS11",
    dateLabel: "Jun 2026",
    project: "SAR ↔ Optical Image Retrieval",
    stack: "PyTorch, remote sensing, embeddings",
  },
  {
    event: "MedGemma Impact Challenge",
    organiser: "Kaggle · Google",
    dateLabel: "Feb 2026",
    project: "ExplainMyXray",
    stack: "MedGemma-4B, PyTorch, Grad-CAM",
    link: {
      label: "GitHub",
      href: "https://github.com/muhammedsayeedurrahman/ExplainMyXray",
    },
  },
];

export const capabilities: CapabilityGroup[] = [
  {
    number: "01",
    title: "SENSE",
    note: "Getting a clean signal from cameras, inertial sensors, and medical scans.",
    items: [
      {
        name: "Medical Imaging & Vision",
        tools: "MedGemma-4B, DenseNet-121, Faster R-CNN, YOLOv8n-Seg, OpenCV, DICOM",
        appliedIn: ["ExplainMyXray", "SmartLease Edge", "ProofyX"],
      },
      {
        name: "Sensor Fusion & Signal Processing",
        tools: "IMU Dead-Reckoning, Conformal Prediction, Acoustic & IR Diagnostics",
        appliedIn: ["ShadowNav", "SmartLease Edge"],
      },
    ],
  },
  {
    number: "02",
    title: "PERCEIVE",
    note: "Turning multilingual speech, messages, and documents into structured meaning.",
    items: [
      {
        name: "Voice & Multilingual NLP",
        tools: "Whisper ASR, IndicBERT, mT5, LiveKit Agents, Rime TTS, Deepgram, Pinecone",
        appliedIn: ["Chakravyuha", "Hearback", "BriefReady"],
      },
    ],
  },
  {
    number: "03",
    title: "COMPUTE",
    note: "Running models where they must run: offline on Android or in closed-loop RL.",
    items: [
      {
        name: "On-Device ML & Android",
        tools: "Kotlin, PyTorch Lite / ExecuTorch, ONNX Runtime, CameraX",
        appliedIn: ["SmartLease Edge", "ShadowNav"],
      },
      {
        name: "Reinforcement Learning & Systems",
        tools: "PyTorch, REINFORCE, OpenEnv, FastAPI, Next.js, Docker, PostgreSQL",
        appliedIn: ["MOGUL Logistics", "MuleCatch", "BriefReady"],
      },
    ],
  },
  {
    number: "04",
    title: "VALIDATE",
    note: "Auditing the number before anyone else does.",
    items: [
      {
        name: "Leakage-Aware Evaluation",
        tools: "Leak-Free Splits, Grouped CV, Calibrated Intervals, Seeded Reproducibility",
        appliedIn: ["MuleCatch", "SmartLease Edge", "ShadowNav"],
      },
    ],
  },
];

export const experience = [
  {
    role: "Data Analyst & Quality Analyst Intern",
    company: "Jaay Technology (jaay.app)",
    period: "Jul – Oct 2026",
    summary:
      "Data analysis, QA validation, and production reliability workflows for jaay.app.",
  },
  {
    role: "Platform QA & Web Development",
    company: "Medfits (realis.in)",
    period: "2026",
    summary:
      "End-to-end testing of the realis.in e-commerce platform and production web delivery.",
  },
];
