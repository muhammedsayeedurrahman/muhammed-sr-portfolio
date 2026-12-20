export interface ProjectLink {
  label: string;
  href: string;
}

export interface ArchitectureStage {
  label: string;
  sublabel: string;
  highlight?: boolean;
}

export type ProjectVisualType =
  | "graph-rings"
  | "edge-fusion"
  | "deepfake-ensemble"
  | "imu-trajectory"
  | "rl-dispatch";

export interface ProjectGalleryItem {
  src: string;
  caption: string;
  darkBg?: boolean;
}

export interface ProjectItem {
  slug: string;
  name: string;
  date: string;
  dateLabel: string;
  event?: string;
  flagshipBadge?: string;
  visualType?: ProjectVisualType;
  stackShort: string;
  tagsLine: string;
  contribution: string;
  problem: string;
  approach: string;
  result: string;
  limitations: string;
  stack: string;
  architecture: {
    caption: string;
    stages: ArchitectureStage[];
  };
  links?: ProjectLink[];
  note?: string;
  headline?: { value: string; label: string };
  image?: string;
  gallery?: ProjectGalleryItem[];
  bgColor: string;
  textColor: string;
  accentColor: string;
  featured?: boolean;
}

export interface EvidenceMetricBar {
  label: string;
  value: number;
  max: number;
  display: string;
  tone: "baseline" | "accent" | "lime" | "warn";
}

export interface EvidenceLabEntry {
  id: string;
  slug: string;
  project: string;
  domain: string;
  headlineValue: string;
  headlineLabel: string;
  scopeBadge: string;
  signalFlow: {
    input: string;
    engine: string;
    validation: string;
    deployment: string;
  };
  methodology: string;
  baseline: string;
  setup: string;
  limitations: string;
  chartTitle: string;
  bars: EvidenceMetricBar[];
  externalLink?: ProjectLink;
}

export interface TimelineMilestone {
  period: string;
  tag: string;
  title: string;
  org: string;
  summary: string;
  metric?: string;
  link?: { label: string; href: string; isRoute?: boolean };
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

export interface AuditNote {
  project: string;
  slug: string;
  metric: string;
  finding: string;
}

export const profile = {
  name: "Muhammed Sayeedur Rahman",
  wordmark: "MUHAMMED SR",
  role: "Applied AI & Systems Engineer",
  location: "Chennai, India",
  university: "B.S. Abdur Rahman Crescent Institute of Science & Technology",
  degree: "B.Tech in Artificial Intelligence and Data Science (2022–Present)",
  email: "muhammedsayeedurrahman@gmail.com",
  github: "https://github.com/muhammedsayeedurrahman",
  githubHandle: "@muhammedsayeedurrahman",
  linkedin: "https://www.linkedin.com/in/muhammed-sayeedur-rahman-439389324",
  resumeHref: "/Muhammed-Sayeedur-Rahman-Resume.pdf",
  siteUrl: "https://muhammed-sr-portfolio.vercel.app",
  heroHeadline: "I build AI systems that hold up when the data gets hard.",
  reelTitleLine1: "Measured Signal,",
  reelTitleLine2: "Zero Fluff",
  reelDescription:
    "Final-year AI & Data Science engineering student in Chennai building deployed ML systems—not tutorials. Seven hackathon builds across medical imaging, legal NLP, voice AI, on-device sensing, and inertial navigation, each with reproducible, self-audited metrics and honest evaluation of where they still fall short.",
  goalTitle: "Where Honest Evaluation Meets Production AI Systems",
  goalParagraph1:
    "The habit I'm proudest of is auditing my own numbers before anyone else does. I'd rather ship the honest number than the impressive one — every model, pipeline, and safety gate is backed by reproducible seeds, leak-free splits, and automated test suites.",
  goalParagraph2:
    "Seven time-boxed team builds across ISRO, Kaggle MedGemma, Meta PyTorch OpenEnv, iQOO, and Razorpay — plus industry experience as a Data Analyst & Quality Analyst Intern at Jaay Technology (jaay.app) and QA testing on realis.in at Medfits.",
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

export const activeDeployments: ProjectLink[] = [
  {
    label: "MOGUL RL",
    href: "https://muhammedsayeedurrahman-mogul-logistics.hf.space",
  },
  {
    label: "Realis",
    href: "https://realis.in",
  },
  {
    label: "Solar Guide",
    href: "https://solarguide.vercel.app",
  },
];

export const evidenceLabEntries: EvidenceLabEntry[] = [
  {
    id: "mulecatch",
    slug: "mulecatch",
    project: "MuleCatch",
    domain: "Graph Fraud Detection",
    headlineValue: "0.929",
    headlineLabel: "PR-AUC · hardened synthetic evaluation",
    scopeBadge: "SYNTHETIC HARNESS · SEEDS 100–119 · 417 TESTS",
    signalFlow: {
      input: "Transaction events & device metadata (label columns stripped pre-ingest)",
      engine: "20 AML rules + temporal profiling + Louvain graph communities",
      validation: "Thresholds tuned on seeds 0–4; scored untouched on test seeds 100–119",
      deployment: "FastAPI scoring backend backed by 417 automated tests",
    },
    methodology:
      "Strict leakage-controlled harness: label fields are removed before any detector runs, thresholds are tuned exclusively on development seeds 0–4, and final PR-AUC is measured untouched across 20 hardened synthetic test datasets (seeds 100–119).",
    baseline:
      "20-rule deterministic AML baseline scored 0.182 PR-AUC; full 7-layer stack scored 0.867. The focused Louvain detector achieved 0.929 PR-AUC while running ~15× faster.",
    setup:
      "Python, FastAPI, NetworkX, Louvain, PyTorch Geometric. Verified by 417 automated backend tests covering feature hygiene, community scoring, and API invariants.",
    limitations:
      "Evaluated on hardened synthetic transaction graphs (seeds 100–119) rather than proprietary production bank ledgers. Self-audit caught an earlier GNN reading a label field (~70% false positives on genuine accounts) and removed it.",
    chartTitle: "PR-AUC Comparison on Test Seeds 100–119",
    bars: [
      { label: "20-Rule AML Baseline", value: 0.182, max: 1, display: "0.182 PR-AUC", tone: "baseline" },
      { label: "Full 7-Layer Pipeline", value: 0.867, max: 1, display: "0.867 PR-AUC", tone: "accent" },
      { label: "Focused Louvain Detector (~15× faster)", value: 0.929, max: 1, display: "0.929 PR-AUC", tone: "lime" },
    ],
  },
  {
    id: "smartlease-edge",
    slug: "smartlease-edge",
    project: "SmartLease Edge",
    domain: "Offline Edge AI & Multi-Modal Sensing",
    headlineValue: "0.2145",
    headlineLabel: "mAP50 · honest post-correction leak-free split",
    scopeBadge: "81% OVERLAP FIXED · 8 SAFETY-GATE TESTS",
    signalFlow: {
      input: "Offline CameraX frames + acoustic wall-tap audio + native IR sensors",
      engine: "On-device YOLOv8n-Seg (ONNX / PyTorch Lite) + signal fusion",
      validation: "Caught 81% train/test overlap inflating 0.659 → rebuilt honest 0.2145 split",
      deployment: "Offline Android app with escalate-only safety gate (8 unit tests)",
    },
    methodology:
      "Pre-submission audit uncovered an 81% train/test image overlap inflating mAP50 to 0.659. Rebuilt strict leak-free splits, retrained YOLOv8n-Seg for offline Android inference, and placed a deterministic escalate-only safety gate downstream.",
    baseline:
      "Invalidated leaked split (0.659 mAP50) was discarded rather than published. Honest retrained baseline is 0.2145 mAP50 supplemented by acoustic tap and IR fusion.",
    setup:
      "Kotlin Android, CameraX, YOLOv8n-Seg ONNX, PyTorch Lite, and 8 unit tests asserting the safety gate can only escalate a defect finding and never silently suppress one.",
    limitations:
      "Small leak-free defect dataset caps visual mAP50 at 0.2145; uncertain detections escalate to human review rather than autonomous handover approval.",
    chartTitle: "Self-Audit Leakage Correction (mAP50)",
    bars: [
      { label: "Leaked Split (81% Overlap — Rejected)", value: 0.659, max: 0.75, display: "0.659 (invalid)", tone: "warn" },
      { label: "Leak-Free Retrained Split (Published)", value: 0.2145, max: 0.75, display: "0.2145 mAP50", tone: "lime" },
    ],
    externalLink: {
      label: "GitHub Repository",
      href: "https://github.com/muhammedsayeedurrahman/smartlease-edge-chennai",
    },
  },
  {
    id: "shadownav",
    slug: "shadownav",
    project: "ShadowNav",
    domain: "GNSS-Denied Sensor Fusion",
    headlineValue: "1.7–43×",
    headlineLabel: "Lower position error vs naive strapdown",
    scopeBadge: "991 SYNTHETIC OUTAGES · 161 TESTS",
    signalFlow: {
      input: "Smartphone-only accelerometer + gyroscope IMU streams during GNSS loss",
      engine: "Strapdown dead-reckoning fusion + smooth GPS re-lock blending",
      validation: "991 seeded synthetic outages; conformal prediction lifted coverage 17% → 97%",
      deployment: "Python reference pipeline + parity-proven Kotlin Android port (161 tests)",
    },
    methodology:
      "Evaluated from committed random seeds across 991 synthetic GNSS outage scenarios against naive strapdown integration, wrapped in split conformal prediction to calibrate 95% confidence bounds.",
    baseline:
      "Naive smartphone strapdown drifts rapidly during blackouts; initial uncalibrated uncertainty intervals delivered only 17% empirical coverage against a claimed 95% target.",
    setup:
      "Python + Kotlin Android parity port, committed-seed 991-outage suite, and 161 passing automated tests.",
    limitations:
      "Benchmarked on 991 synthetic GNSS outage profiles using committed seeds; live highway tunnel validation requires physical vehicle instrumentation.",
    chartTitle: "Uncertainty Band Calibration (Nominal 95% Target)",
    bars: [
      { label: "Uncalibrated Bounds (Before)", value: 17, max: 100, display: "17% coverage", tone: "warn" },
      { label: "Nominal Target", value: 95, max: 100, display: "95% target", tone: "baseline" },
      { label: "Conformal Prediction (After)", value: 97, max: 100, display: "97% coverage", tone: "lime" },
    ],
  },
  {
    id: "proofyx",
    slug: "proofyx",
    project: "ProofyX",
    domain: "Multimodal Deepfake Forensics",
    headlineValue: "Zero Inflated",
    headlineLabel: "Uncalibrated confidence boosting stripped in v2",
    scopeBadge: "MULTIMODAL ENSEMBLE · TEAM OF 3",
    signalFlow: {
      input: "Image, video, and audio uploads behind authenticated FastAPI endpoints",
      engine: "ViT + EfficientNet-B4 + DINOv2 + FFT CNN + Wav2Vec2 + Grad-CAM",
      validation: "Audited & removed hand-tuned score inflation; in-repo eval scripts preserved",
      deployment: "Dockerized REST API with GPU inference semaphore & graceful weight fallback",
    },
    methodology:
      "Architected v2 across visual spatial/frequency backbones and Wav2Vec2 audio detection; explicitly rejected synthetic confidence calibration curves that made unbenchmarked scores look overconfident.",
    baseline:
      "Single-modality detectors fail on cross-generator manipulations; v2 fuses 4 vision detectors + audio + Grad-CAM attribution while degrading gracefully when optional weights are absent.",
    setup:
      "Python, PyTorch, FastAPI, ViT, DINOv2, Wav2Vec2, React, Docker, GPU inference semaphore.",
    limitations:
      "No held-out public accuracy figure is published yet; evaluation scripts exist in-repo and scores are intentionally left uninflated until reproducibly benchmarked.",
    chartTitle: "Multimodal Detection Coverage (Active Backbones in v2)",
    bars: [
      { label: "Vision Spatial + Patch (ViT · EffNet-B4 · DINOv2)", value: 100, max: 100, display: "3 backbones", tone: "accent" },
      { label: "Frequency + Audio (FFT CNN · Wav2Vec2)", value: 100, max: 100, display: "2 modalities", tone: "lime" },
      { label: "Artificial Confidence Inflation (Removed)", value: 0, max: 100, display: "0% (stripped)", tone: "baseline" },
    ],
    externalLink: {
      label: "GitHub Repository",
      href: "https://github.com/muhammedsayeedurrahman/ai-authenticity-checker",
    },
  },
  {
    id: "mogul-logistics",
    slug: "mogul-logistics",
    project: "MOGUL Logistics",
    domain: "Reinforcement Learning Simulation",
    headlineValue: "91%",
    headlineLabel: "Of expert performance · easy difficulty tier",
    scopeBadge: "EASY TIER · +249% VS RANDOM · 78 TESTS",
    signalFlow: {
      input: "Simulated Indian freight disruption states (monsoon, customs, cargo damage)",
      engine: "OpenEnv-compatible RL environment + per-tier PyTorch REINFORCE policy",
      validation: "Benchmarked per tier against random and scripted expert dispatchers",
      deployment: "Live Dockerized public sandbox on Hugging Face Spaces (78 tests)",
    },
    methodology:
      "Per-tier PyTorch REINFORCE policies evaluated strictly by difficulty tier so easy-tier performance (91% of expert) is never conflated with harder multi-disruption tiers.",
    baseline:
      "Random triage baseline achieves ~26% normalized expert parity; REINFORCE reaches 91% of expert on the easy tier (+249% lift over random).",
    setup:
      "Python, PyTorch, REINFORCE, OpenEnv, Docker, Hugging Face Spaces, 78 automated tests.",
    limitations:
      "91% expert parity applies specifically to the easy difficulty tier in simulation; complex multi-disruption harder tiers remain an active policy-generalization target.",
    chartTitle: "Policy Reward Parity (Easy Tier Simulation)",
    bars: [
      { label: "Random Baseline", value: 26, max: 100, display: "~26% parity", tone: "baseline" },
      { label: "PyTorch REINFORCE (Easy Tier)", value: 91, max: 100, display: "91% expert", tone: "lime" },
      { label: "Scripted Expert Heuristic", value: 100, max: 100, display: "100% ref", tone: "accent" },
    ],
    externalLink: {
      label: "Live HF Spaces Demo",
      href: "https://muhammedsayeedurrahman-mogul-logistics.hf.space",
    },
  },
  {
    id: "explainmyxray",
    slug: "explainmyxray",
    project: "ExplainMyXray",
    domain: "Medical Imaging & VLM",
    headlineValue: "0.842",
    headlineLabel: "Average AUC-ROC across 14 thoracic pathologies",
    scopeBadge: "KAGGLE MEDGEMMA · TOP 20% PRIVATE LB",
    signalFlow: {
      input: "DICOM chest radiographs spanning 14 thoracic pathology classes",
      engine: "DenseNet-121 + Faster R-CNN localization + Grad-CAM + MedGemma-4B",
      validation: "0.842 mean AUC-ROC, 4.7/5.0 comprehension, Top 20% private Kaggle LB",
      deployment: "Grounded plain-language patient explanation research prototype",
    },
    methodology:
      "Multi-label classification (DenseNet-121) and spatial localization (Faster R-CNN + Grad-CAM) ground MedGemma-4B explanations directly to visual findings across 14 thoracic pathologies.",
    baseline:
      "Placed Top 20% on the private Kaggle MedGemma Impact Challenge leaderboard with 0.842 mean AUC-ROC vs 0.500 random classifier baseline.",
    setup:
      "PyTorch, DenseNet-121, MedGemma-4B, Faster R-CNN, OpenCV, DICOM.",
    limitations:
      "Research prototype built for the Kaggle MedGemma Impact Challenge; not clinically cleared for autonomous diagnosis and intended strictly for patient communication support.",
    chartTitle: "Classification & Readability Benchmarks",
    bars: [
      { label: "Random Classifier Reference", value: 0.5, max: 1, display: "0.500 AUC", tone: "baseline" },
      { label: "Mean AUC-ROC (14 Pathologies)", value: 0.842, max: 1, display: "0.842 AUC", tone: "lime" },
      { label: "Patient Comprehension Rating", value: 0.94, max: 1, display: "4.7 / 5.0", tone: "accent" },
    ],
    externalLink: {
      label: "GitHub Repository",
      href: "https://github.com/muhammedsayeedurrahman/ExplainMyXray",
    },
  },
];

export const timelineMilestones: TimelineMilestone[] = [
  {
    period: "2022 – Present",
    tag: "Education",
    title: "B.Tech in Artificial Intelligence & Data Science",
    org: "B.S. Abdur Rahman Crescent Institute of Science & Technology, Chennai",
    summary:
      "Core engineering foundation across machine learning, computer vision, NLP, probability, and software systems.",
  },
  {
    period: "2023",
    tag: "Certifications",
    title: "ML & NLP Core Specializations",
    org: "Google Cloud · DeepLearning.AI",
    summary:
      "Completed Google Cloud Machine Learning Crash Course and DeepLearning.AI Natural Language Processing Specialization.",
  },
  {
    period: "Feb 2026",
    tag: "Research & Team Build",
    title: "ExplainMyXray & ProofyX v2 Architecture",
    org: "Kaggle MedGemma Impact Challenge · Team of 3",
    summary:
      "Reached 0.842 avg AUC-ROC (Top 20% Kaggle private LB) on chest X-ray explanation and architected ProofyX v2 multimodal forensics API with zero inflated confidence scores.",
    metric: "0.842 AUC-ROC · Top 20%",
    link: { label: "Inspect ProofyX", href: "/projects/proofyx", isRoute: true },
  },
  {
    period: "2026",
    tag: "Industry QA",
    title: "E-Commerce Platform QA Tester",
    org: "Medfits (realis.in)",
    summary:
      "Executed end-to-end e-commerce QA testing on realis.in across product catalog, cart, and shopper checkout workflows.",
    metric: "Production QA · realis.in",
    link: { label: "realis.in ↗", href: "https://realis.in" },
  },
  {
    period: "Jun – Aug 2026",
    tag: "Hackathon Sprints",
    title: "ISRO PS11, Meta PyTorch OpenEnv, Razorpay & Odoo",
    org: "4 Time-Boxed Team Engineering Sprints",
    summary:
      "Shipped SAR↔Optical retrieval (ISRO PS11), MOGUL Logistics RL simulator (91% expert on easy tier, 78 tests), ReturnGuard AI, Dayflow HRMS, and 5-language Chakravyuha (94.2% intent).",
    metric: "91% RL Expert · Live Demo",
    link: { label: "MOGUL RL Space ↗", href: "https://muhammedsayeedurrahman-mogul-logistics.hf.space" },
  },
  {
    period: "Jul – Oct 2026",
    tag: "Industry Internship",
    title: "Data Analyst & Quality Analyst Intern",
    org: "Jaay Technology (jaay.app)",
    summary:
      "Owned data analysis, QA validation, and production reliability workflows on jaay.app during a four-month internship.",
    metric: "4-Month Internship",
  },
  {
    period: "Sep – Dec 2026",
    tag: "Flagship Systems",
    title: "MuleCatch, SmartLease Edge, ShadowNav & BriefReady",
    org: "ISRO SIH26168 · iQOO Hackathon · Independent Systems",
    summary:
      "Built leakage-controlled MuleCatch graph rings (0.929 PR-AUC, 417 tests), offline Android SmartLease Edge (0.2145 leak-free mAP50), ShadowNav IMU conformal navigation (161 tests), and BriefReady's zero-fabrication quote firewall.",
    metric: "656+ Automated Tests",
    link: { label: "Inspect MuleCatch", href: "/projects/mulecatch", isRoute: true },
  },
];

export const auditNotes: AuditNote[] = [
  {
    project: "SmartLease Edge",
    slug: "smartlease-edge",
    metric: "0.659 → 0.2145 mAP50",
    finding:
      "Caught an 81% train/test overlap inflating vision mAP50 before shipping; rebuilt leak-free splits and added an 8-test escalation-only safety gate.",
  },
  {
    project: "MuleCatch",
    slug: "mulecatch",
    metric: "0.929 PR-AUC (leak-free)",
    finding:
      "Self-audit uncovered a GNN reading a label field as a feature and flagging ~70% of genuine accounts; stripped label fields and evaluated strictly on test seeds 100–119.",
  },
  {
    project: "ShadowNav",
    slug: "shadownav",
    metric: "17% → 97% coverage",
    finding:
      "Initial uncertainty bands were badly overconfident (17% actual vs 95% claimed); conformal prediction restored calibrated 97% coverage across 991 outages.",
  },
  {
    project: "ProofyX",
    slug: "proofyx",
    metric: "Uncalibrated scores removed",
    finding:
      "Stripped a hand-tuned confidence calibration that made unmeasured outputs look overconfident; refuses to publish held-out accuracy until benchmarked reproducibly.",
  },
];

export const certifications = [
  {
    year: "2023",
    title: "Machine Learning Crash Course",
    issuer: "Google Cloud",
  },
  {
    year: "2023",
    title: "Natural Language Processing Specialization",
    issuer: "DeepLearning.AI",
  },
];

export const projects: ProjectItem[] = [
  {
    slug: "mulecatch",
    name: "MuleCatch",
    date: "2026.10",
    dateLabel: "May – Oct 2026",
    flagshipBadge: "LEAD FLAGSHIP",
    visualType: "graph-rings",
    stackShort: "FastAPI, Graphs",
    tagsLine: "PYTHON • FASTAPI • LOUVAIN • PYTORCH GEOMETRIC • 0.929 PR-AUC",
    headline: { value: "0.929", label: "PR-AUC, leakage-controlled · 417 tests" },
    contribution:
      "Architected and built the FastAPI detection pipeline, 20-rule AML baseline, Louvain graph community scorer, leakage-controlled evaluation harness (seeds 0–4 tune / 100–119 test), and 417 backend tests — and ran the self-audit that caught and removed GNN label leakage.",
    problem:
      "Fraud money moves through rings: a source account, a fan-out of mules, an aggregator. Scoring accounts one at a time either misses the ring or buries analysts in alerts on genuine customers.",
    approach:
      "A pipeline combining 20 deterministic AML rules, behavioural and temporal profiling, device signals and Louvain graph communities behind a FastAPI backend, with a leakage-controlled evaluation harness: label fields stripped before any detector runs, thresholds tuned on seeds 0–4, every number reported on test seeds 100–119.",
    result:
      "PR-AUC 0.929 on a hardened synthetic scenario (20 test datasets), against 0.182 for the 20-rule baseline. That focused detector beat the full 7-layer pipeline (0.867) and ran ~15× faster. 417 backend tests.",
    limitations:
      "Evaluated on hardened synthetic transaction graphs (seeds 100–119) rather than proprietary bank production ledgers; GNN label-leakage bug was caught during self-audit and removed.",
    stack: "Python, FastAPI, NetworkX, Louvain, PyTorch Geometric, React",
    architecture: {
      caption: "Leakage-Controlled Graph Ring Detection Pipeline",
      stages: [
        { label: "LEDGER STREAM", sublabel: "Label Fields Stripped Pre-Ingest" },
        { label: "20 AML RULES", sublabel: "Temporal + Device Signals" },
        { label: "LOUVAIN GRAPH", sublabel: "Fan-Out / Aggregator Communities", highlight: true },
        { label: "EVAL HARNESS", sublabel: "Seeds 100–119 · 0.929 PR-AUC" },
      ],
    },
    note: "Repo is private (no public UI screenshot available). Inspect the interactive synthetic-data-only network simulation above or request a code walkthrough.",
    image: "/projects/covers/mulecatch-cover.webp",
    bgColor: "#0a0a0c",
    textColor: "#f0f1f4",
    accentColor: "#3b63f6",
    featured: true,
  },
  {
    slug: "smartlease-edge",
    name: "SmartLease Edge",
    date: "2026.09",
    dateLabel: "Sep 2026",
    event: "iQOO Hackathon 2026",
    flagshipBadge: "EDGE AI FLAGSHIP",
    visualType: "edge-fusion",
    stackShort: "Kotlin, ONNX",
    tagsLine: "KOTLIN • PYTORCH LITE • CAMERAX • ONNX • IQOO HACKATHON 2026",
    headline: { value: "0.2145", label: "mAP50 after fixing 81% overlap leak" },
    contribution:
      "Implemented the offline Android YOLOv8n-Seg ONNX / CameraX defect pipeline, acoustic tap & IR fusion hooks, leak-free split audit (catching the 81% train/test overlap inflating 0.659 mAP50), and the 8-test escalate-only safety-gate module.",
    problem:
      "Rental property handovers rely on he-said-she-said photos. Landlords and tenants need a defect record neither side can dispute after the fact — and it has to work with no network connection during a walkthrough.",
    approach:
      "An offline Android app that fuses three signals per inspection: on-device computer vision (YOLOv8n-Seg) for visible defects, acoustic tap analysis for hollow-sounding tile or drywall, and native IR diagnostics for hidden moisture or wiring faults. A deterministic safety-gate module sits downstream — it can only escalate a finding, never suppress one.",
    result:
      "Caught an 81% train/test overlap bug before shipping (which had inflated mAP50 to 0.659), rebuilt the split, and retrained to an honest leak-free 0.2145 mAP50. Safety-gate module carries 8 unit tests asserting it never silently drops a finding.",
    limitations:
      "Small leak-free defect dataset yields 0.2145 mAP50 on-device; requires human review escalation for low-confidence detections rather than autonomous sign-off.",
    stack: "Kotlin, PyTorch Lite, CameraX, ONNX, Android",
    architecture: {
      caption: "Offline Multi-Modal Android Inspection Pipeline",
      stages: [
        { label: "CAMERAX + MIC + IR", sublabel: "100% Offline Device Capture" },
        { label: "YOLOv8n-SEG ONNX", sublabel: "On-Device Defect Segmentation", highlight: true },
        { label: "ACOUSTIC + IR FUSION", sublabel: "Hollow Tile & Moisture Signals" },
        { label: "SAFETY GATE", sublabel: "Escalate-Only · 8 Unit Tests" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/smartlease-edge-chennai",
      },
    ],
    image: "/projects/covers/smartlease-edge-cover.webp",
    gallery: [
      {
        src: "/projects/smartlease-edge/mask-pr-curve.webp",
        caption: "Authentic repository output (curves_B/MaskPR_curve.png): post-correction leak-free segmentation Precision–Recall across crack, peeling, spalling, and damp_stain.",
      },
      {
        src: "/projects/smartlease-edge/vision-results.webp",
        caption: "Authentic repository output (curves_B/results.png): 100-epoch YOLOv8n-Seg training/validation losses and leak-free mAP50 convergence.",
      },
    ],
    bgColor: "#0a0b0d",
    textColor: "#e8ecf2",
    accentColor: "#3b63f6",
    featured: true,
  },
  {
    slug: "briefready",
    name: "BriefReady",
    date: "2026.12",
    dateLabel: "Dec 2026",
    flagshipBadge: "PRODUCT FLAGSHIP",
    stackShort: "Next.js, Express",
    tagsLine: "NEXT.JS • EXPRESS • POSTGRESQL • SARVAM STT • ZERO-FABRICATION",
    headline: { value: "Quote-Verified", label: "structural zero-fabrication firewall" },
    contribution:
      "Designed and built the full-stack Next.js/Express application, deterministic substring quote firewall, multilingual Clarity Link flow (English, Tamil, Hindi) with Sarvam STT, locked baseline ScopeGuard classifier, and .docx brief export.",
    problem:
      "Freelance and agency projects rarely fail during coding; they fail during scoping. Requirements arrive as WhatsApp messages, voice notes and screenshots, and a generic LLM summariser silently fills in deadlines or deliverables the client never agreed to.",
    approach:
      "A zero-fabrication scoping firewall: every confirmed deliverable must trace to an exact client quote, otherwise it is downgraded to unclear or missing. Gaps go to the client through a login-free Clarity Link in English, Tamil and Hindi. Locking the baseline switches the chat into a scope-creep guard that classifies requests as in scope, grey area or out of scope, and the brief compiles to a real Word document.",
    result:
      "The guarantee is structural: an item can only be marked confirmed if its quote is found in the client's raw message, so the model cannot invent scope.",
    limitations:
      "No numerical benchmark is published for this system; verification is structural quote-matching against raw client inputs rather than a held-out dataset score.",
    stack: "TypeScript, Next.js, React, Express, PostgreSQL (JSONB), Sarvam STT",
    architecture: {
      caption: "Zero-Fabrication Quote-Verified Scoping Pipeline",
      stages: [
        { label: "RAW INPUTS", sublabel: "WhatsApp · Voice (Sarvam STT) · Images" },
        { label: "QUOTE FIREWALL", sublabel: "Exact Substring Match Gate", highlight: true },
        { label: "CLARITY LINK", sublabel: "EN · TA · HI Gap Resolution" },
        { label: "LOCKED BASELINE", sublabel: "Scope-Creep Guard + .docx Export" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/briefready-scope-atlas",
      },
    ],
    image: "/projects/covers/briefready-cover.webp",
    gallery: [
      {
        src: "/projects/briefready/01-landing.webp",
        caption: "Authentic application screenshot (01-landing.png): BriefReady landing interface and evidence-backed scoping overview.",
      },
      {
        src: "/projects/briefready/08-scopeguard.webp",
        caption: "Authentic application screenshot (08-workspace-locked-scopeguard.png): locked baseline ScopeGuard drafting 3-option human-reviewed change-order replies.",
      },
    ],
    bgColor: "#0a0a0d",
    textColor: "#eaedf2",
    accentColor: "#3b63f6",
    featured: true,
  },
  {
    slug: "proofyx",
    name: "ProofyX",
    date: "2026.02",
    dateLabel: "Feb 2026 – Now",
    event: "Team of three · Architected v2",
    flagshipBadge: "MULTIMODAL FLAGSHIP",
    visualType: "deepfake-ensemble",
    stackShort: "PyTorch, FastAPI",
    tagsLine: "PYTORCH • VIT • DINOV2 • WAV2VEC2 • FASTAPI • DOCKER",
    headline: { value: "5-Model v2", label: "image, video & audio forensics · zero inflated scores" },
    contribution:
      "Architected the v2 backend in a team of three: integrated the ViT / EfficientNet-B4 / DINOv2 / FFT CNN / Wav2Vec2 ensemble, GPU inference semaphore, graceful optional-weight fallback, Grad-CAM attribution, and stripped uncalibrated confidence score inflation.",
    problem:
      "Manipulated media is cheap to generate and slow to check by hand, and a single detector is brittle against unseen manipulation types.",
    approach:
      "A multimodal deepfake-detection REST API for images, video, and audio combining ViT, EfficientNet-B4, DINOv2, a frequency-domain CNN, Wav2Vec2 audio detection, GradCAM explanations, and a GPU inference semaphore.",
    result:
      "Degrades gracefully when optional weights are absent; removed uncalibrated confidence inflation so scores reflect real model outputs.",
    limitations:
      "No held-out public benchmark accuracy is published yet; evaluation scripts exist in-repo and scores are intentionally left uncalibrated rather than inflated.",
    stack: "Python, PyTorch, FastAPI, ViT, DINOv2, Wav2Vec2, React, Docker",
    architecture: {
      caption: "Multimodal Deepfake Detection Ensemble & Inference API",
      stages: [
        { label: "MEDIA INGEST", sublabel: "Image · Video · Audio + Auth" },
        { label: "VISION ENSEMBLE", sublabel: "ViT · EfficientNet · DINOv2 · FFT", highlight: true },
        { label: "AUDIO + GRADCAM", sublabel: "Wav2Vec2 + Visual Attribution" },
        { label: "FUSION MLP", sublabel: "GPU Semaphore · Graceful Fallback" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/ai-authenticity-checker",
      },
    ],
    image: "/projects/covers/proofyx-cover.webp",
    gallery: [
      {
        src: "/projects/proofyx/pipeline.webp",
        caption: "Authentic repository architecture diagram (docs/pitch/assets/fig_pipeline.png): cross-modal vision & audio fusion with per-model disagreement surfaced.",
        darkBg: true,
      },
    ],
    bgColor: "#0b0b0e",
    textColor: "#eceef2",
    accentColor: "#3b63f6",
    featured: true,
  },
  {
    slug: "shadownav",
    name: "ShadowNav",
    date: "2026.09",
    dateLabel: "Sep 2026",
    event: "Smart India Hackathon 2026 — ISRO (SIH26168)",
    flagshipBadge: "SYSTEMS FLAGSHIP",
    visualType: "imu-trajectory",
    stackShort: "IMU, Python",
    tagsLine: "PYTHON • KOTLIN • IMU SENSOR FUSION • CONFORMAL PREDICTION • ISRO SIH",
    headline: { value: "1.7–43×", label: "lower position error · 17% → 97% coverage" },
    contribution:
      "Built the smartphone-only IMU dead-reckoning pipeline, split conformal uncertainty calibration layer (restoring empirical coverage from 17% to 97%), parity-proven Kotlin Android port, and 161-test 991-outage verification harness.",
    problem:
      "Vehicles lose GNSS lock in tunnels, urban canyons, and dense forest cover. Consumer dead-reckoning falls apart fast without a dedicated speed sensor — the goal was holding position using only a phone's accelerometer and gyroscope.",
    approach:
      "A smartphone-only strapdown dead-reckoning pipeline that estimates position through a GNSS blackout and blends back onto GPS cleanly on re-acquisition, wrapped in a conformal-prediction layer providing calibrated confidence intervals.",
    result:
      "1.7×–43× lower position error than naive strapdown across 991 scored synthetic outages, reproducible from a committed seed with 161 passing tests. Conformal calibration improved actual coverage from 17% to 97%.",
    limitations:
      "Scored across 991 synthetic GNSS outage scenarios using committed seeds; field validation on live highway tunnels requires physical vehicle instrumentation.",
    stack: "Python, Kotlin (parity-proven Android port), sensor fusion, conformal prediction",
    architecture: {
      caption: "Smartphone-Only GNSS-Denied Inertial Navigation Pipeline",
      stages: [
        { label: "PHONE IMU", sublabel: "Accelerometer + Gyroscope" },
        { label: "STRAPDOWN FUSION", sublabel: "Blackout Dead-Reckoning", highlight: true },
        { label: "CONFORMAL LAYER", sublabel: "17% → 97% Calibrated Bounds" },
        { label: "GNSS RE-LOCK", sublabel: "Smooth Blend · 161 Tests" },
      ],
    },
    bgColor: "#0b0c0f",
    textColor: "#e6eaf2",
    accentColor: "#3b63f6",
    image: "/projects/covers/shadownav-cover.webp",
    featured: true,
  },
  {
    slug: "mogul-logistics",
    name: "MOGUL Logistics",
    date: "2026.08",
    dateLabel: "Aug 2026",
    event: "Meta PyTorch OpenEnv Hackathon",
    flagshipBadge: "LIVE RL DEMO",
    visualType: "rl-dispatch",
    stackShort: "PyTorch, RL",
    tagsLine: "PYTHON • PYTORCH • REINFORCE • OPENENV • DOCKER • META HACKATHON",
    headline: { value: "91%", label: "of expert performance, easy tier" },
    contribution:
      "Designed and built the OpenEnv-compatible Indian freight-exception RL simulator, per-tier PyTorch REINFORCE training scripts, 78 automated tests, and the Dockerized Hugging Face Spaces deployment.",
    problem:
      "Freight exception-handling — monsoon delays, customs holds, cargo damage — is usually a human dispatcher's judgment call. Reinforcement learning needs a simulator faithful enough to India's freight network.",
    approach:
      "An OpenEnv-compatible RL environment simulating shipment-exception triage across three difficulty tiers, with a public live demo shipped to Hugging Face Spaces.",
    result:
      "A PyTorch REINFORCE policy trained per tier reached 91% of expert-level performance on the easy tier — a 249% improvement over random baseline — backed by 78 automated tests.",
    limitations:
      "91% expert parity is measured on the easy difficulty tier within the simulated Indian freight network; harder multi-disruption tiers remain an open policy-generalisation target.",
    stack: "Python, PyTorch, REINFORCE, Docker, Hugging Face Spaces",
    architecture: {
      caption: "OpenEnv Freight-Exception Reinforcement Learning Loop",
      stages: [
        { label: "OPENENV SIM", sublabel: "Monsoon · Customs · Damage Tiers" },
        { label: "REINFORCE POLICY", sublabel: "PyTorch Per-Tier Agent", highlight: true },
        { label: "REWARD AUDIT", sublabel: "91% Expert · +249% vs Random" },
        { label: "HF SPACES DEMO", sublabel: "Dockerized · 78 Tests" },
      ],
    },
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
    bgColor: "#0b0c10",
    textColor: "#d9e4ec",
    accentColor: "#3b63f6",
    image: "/projects/covers/mogul-logistics-cover.webp",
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
    contribution:
      "Implemented the DenseNet-121 / Faster R-CNN localization pipeline, Grad-CAM attribution overlays, DICOM preprocessing, and MedGemma-4B grounded patient explanation workflow for the Kaggle MedGemma Impact Challenge.",
    problem:
      "Chest X-ray findings are written for radiologists. A patient reading their own report needs the same finding explained in plain language, without drifting from what the image actually shows.",
    approach:
      "A chest X-ray interpretation system on Google MedGemma-4B paired with Faster R-CNN localization and Grad-CAM visualization across 14 thoracic pathologies.",
    result:
      "0.842 average AUC-ROC across 14 pathologies, 4.7/5.0 patient comprehension score, and top 20% placement on the private Kaggle leaderboard.",
    limitations:
      "Research prototype built for Kaggle MedGemma Impact Challenge; not clinically cleared for autonomous diagnosis and intended strictly for patient communication support.",
    stack: "PyTorch, DenseNet-121, MedGemma-4B, Faster R-CNN, OpenCV, DICOM",
    architecture: {
      caption: "Grounded Thoracic X-Ray Localization & Patient Explanation Pipeline",
      stages: [
        { label: "DICOM X-RAY", sublabel: "14 Thoracic Pathologies" },
        { label: "DENSENET + R-CNN", sublabel: "0.842 AUC-ROC + Bounding Boxes", highlight: true },
        { label: "GRAD-CAM", sublabel: "Spatial Attribution Heatmap" },
        { label: "MEDGEMMA-4B", sublabel: "Plain-Language Report · 4.7/5" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/ExplainMyXray",
      },
    ],
    gallery: [
      {
        src: "/projects/explainmyxray/training-curve.webp",
        caption: "Authentic repository training plot (training_curve.png): MedGemma-4B PadChest fine-tuning convergence across training steps.",
      },
    ],
    bgColor: "#0c0b0d",
    textColor: "#e8dfd2",
    accentColor: "#d88a6c",
    image: "/projects/covers/explainmyxray-cover.webp",
  },
  {
    slug: "chakravyuha",
    name: "Chakravyuha",
    date: "2026.08",
    dateLabel: "Aug 2026",
    stackShort: "Voice, RAG",
    tagsLine: "PYTHON • WHISPER ASR • INDICBERT • MT5 • FASTAPI • 94.2% INTENT",
    headline: { value: "94.2%", label: "intent-classification accuracy" },
    contribution:
      "Integrated Whisper ASR, fine-tuned IndicBERT intent/entity extraction, Pinecone statutory retrieval, and mT5 multi-step complaint drafting across five Indian languages.",
    problem:
      "Filing a legal complaint in India means navigating dense procedural language, often not in the complainant's first language. A voice interface needs multi-step drafting across five languages.",
    approach:
      "A voice-first assistant integrating Whisper ASR with fine-tuned IndicBERT, supporting autonomous multi-step legal complaint drafting in Hindi, Tamil, Telugu, Bengali, and English.",
    result:
      "94.2% intent-classification accuracy, 91.8% entity-extraction F1, 12.3% Hindi ASR WER, and 88% expert-reviewed legal draft accuracy.",
    limitations:
      "Hindi ASR carries a 12.3% word error rate in noisy audio conditions; drafted complaints require legal review before formal filing.",
    stack: "Python, Whisper ASR, mT5, IndicBERT, FastAPI, Pinecone Vector DB",
    architecture: {
      caption: "5-Language Voice-First Legal Complaint Drafting Pipeline",
      stages: [
        { label: "WHISPER ASR", sublabel: "HI · TA · TE · BN · EN Speech" },
        { label: "INDICBERT", sublabel: "94.2% Intent · 91.8% Entity F1", highlight: true },
        { label: "PINECONE RAG", sublabel: "Statutory Clause Retrieval" },
        { label: "MT5 DRAFTER", sublabel: "88% Expert-Rated Legal Drafts" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/chakravyuha",
      },
    ],
    bgColor: "#0b0c0e",
    textColor: "#d4e6dc",
    accentColor: "#3b63f6",
    image: "/projects/covers/chakravyuha-cover.webp",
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
    contribution:
      "Designed the deterministic epoch-arithmetic state machine, LiveKit/Deepgram/Rime full-duplex voice relay, and read-back fact ledger tested on simulated handover transcripts.",
    problem:
      "Paramedic handovers happen in under a minute in loud rooms where doses and allergies get corrected mid-sentence; standard summarisers retain stale first versions.",
    approach:
      "A full-duplex voice agent tracking every critical fact as heard, corrected, verified, or superseded using epoch arithmetic to drop outdated model/tool results deterministically.",
    result:
      "Barge-in correction in under 300 ms with deterministic epoch-based stale-output rejection and read-back confirmation guards.",
    limitations:
      "Tested exclusively on simulated handover transcripts; performs zero clinical diagnosis, prescribing, or treatment recommendations.",
    stack: "Python, LiveKit Agents, Rime TTS, Deepgram, TypeScript",
    architecture: {
      caption: "Epoch-Guarded Full-Duplex Clinical Handover Voice Pipeline",
      stages: [
        { label: "DEEPGRAM STT", sublabel: "Live Full-Duplex Audio Stream" },
        { label: "EPOCH GUARD", sublabel: "Drops Stale Tool Results (<300ms)", highlight: true },
        { label: "FACT LEDGER", sublabel: "Heard → Corrected → Verified" },
        { label: "RIME TTS", sublabel: "Read-Back Confirmation Relay" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/hearback",
      },
    ],
    bgColor: "#0b0c0e",
    textColor: "#d6e4e2",
    accentColor: "#6b8cff",
    image: "/projects/covers/hearback-cover.webp",
  },
  {
    slug: "lawtrix",
    name: "LAWTRIX",
    date: "2026.08",
    dateLabel: "Aug 2026",
    stackShort: "NLP, Compliance",
    tagsLine: "PYTHON • NLP • MSME COMPLIANCE • 96.5% EXTRACTION ACCURACY",
    headline: { value: "96.5%", label: "payment-term extraction accuracy" },
    contribution:
      "Built the MSME contract clause-extraction NLP pipeline, statutory window validator, FastAPI backend, and review UI.",
    problem:
      "Indian MSME payment compliance requires auditing dense legal invoices and contracts manually.",
    approach:
      "Compliance-automation NLP pipeline tailored for Indian MSME payment law extraction and validation.",
    result:
      "96.5% payment-term extraction accuracy and an 80% reduction in manual compliance review time.",
    limitations:
      "Scoped specifically to Indian MSME payment-term clauses; edge-case multi-party addenda still benefit from human legal sign-off.",
    stack: "Python, NLP, FastAPI, React",
    architecture: {
      caption: "MSME Legal Contract Payment-Term Extraction Pipeline",
      stages: [
        { label: "CONTRACT DOCS", sublabel: "Invoices & MSME Agreements" },
        { label: "CLAUSE PARSER", sublabel: "NLP Payment-Term Extractor", highlight: true },
        { label: "COMPLIANCE CHECK", sublabel: "Statutory Window Validation" },
        { label: "AUDIT REPORT", sublabel: "96.5% Acc · 80% Time Saved" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/LAWTRIX",
      },
    ],
    bgColor: "#0c0c0e",
    textColor: "#e4e6dc",
    accentColor: "#3b63f6",
    image: "/projects/covers/lawtrix-cover.webp",
  },
  {
    slug: "dayflow-hrms",
    name: "Dayflow HRMS",
    date: "2026.08",
    dateLabel: "Aug 2026",
    event: "Odoo × NMIT Hackathon 2026",
    stackShort: "TypeScript, Prisma",
    tagsLine: "TYPESCRIPT • REACT • EXPRESS • PRISMA • ODOO × NMIT HACKATHON",
    contribution:
      "Built typed Express routes, Prisma relational schema/migrations, and role-based React attendance and leave approval workflows during the hackathon sprint.",
    problem:
      "Small teams need lightweight HR attendance, leave, and payroll workflows without bloated enterprise ERP overhead.",
    approach:
      "Full-stack HRMS built during Odoo × NMIT Hackathon 2026 with typed Express APIs, Prisma ORM, and a clean React workspace.",
    result:
      "End-to-end employee lifecycle, attendance tracking, and approval flows shipped in a single sprint.",
    limitations:
      "Hackathon sprint build scoped to core attendance, leave, and directory modules rather than full multi-country tax filing.",
    stack: "TypeScript, React, Express, Prisma",
    architecture: {
      caption: "Typed Full-Stack HR & Attendance Management Architecture",
      stages: [
        { label: "REACT UI", sublabel: "Role-Based Employee & HR Views" },
        { label: "EXPRESS API", sublabel: "Typed Attendance & Leave Routes", highlight: true },
        { label: "PRISMA ORM", sublabel: "Relational Schema & Migrations" },
        { label: "APPROVAL FLOW", sublabel: "Audit-Logged Leave Ledger" },
      ],
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/muhammedsayeedurrahman/dayflow-hrms-2026",
      },
    ],
    bgColor: "#0b0c0f",
    textColor: "#dce6f2",
    accentColor: "#3b63f6",
    image: "/projects/covers/dayflow-hrms-cover.webp",
  },
  {
    slug: "aurashield",
    name: "AURASHIELD",
    date: "2026.05",
    dateLabel: "2026",
    stackShort: "On-Device Scam AI",
    tagsLine: "PYTHON • ON-DEVICE SCAM DETECTOR • 100% VALIDATION ACCURACY",
    headline: { value: "100%", label: "validation accuracy (scam detector)" },
    contribution:
      "Trained and packaged the lightweight on-device scam classifier and deterministic alert thresholds for zero-egress local inference.",
    problem:
      "Real-time scam messages and deceptive prompts need fast, privacy-preserving screening without shipping sensitive user data to third-party servers.",
    approach:
      "Lightweight on-device scam detection classifier engineered for low-latency local inference and clear risk flags.",
    result:
      "Reached 100% validation accuracy on its curated scam-detection benchmark; open-source repository published on GitHub.",
    limitations:
      "100% accuracy reflects the internal validation set; adversarial phrasing and novel scam templates require ongoing dataset expansion.",
    stack: "Python, TypeScript, On-Device ML",
    architecture: {
      caption: "Privacy-First On-Device Scam Detection Flow",
      stages: [
        { label: "LOCAL INPUT", sublabel: "On-Device Message Inspection" },
        { label: "SCAM CLASSIFIER", sublabel: "Low-Latency Local Inference", highlight: true },
        { label: "RISK SCORING", sublabel: "Deterministic Alert Thresholds" },
        { label: "USER WARNING", sublabel: "Zero External Data Egress" },
      ],
    },
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/AURASHIELD" },
    ],
    bgColor: "#0c0c0f",
    textColor: "#e0e2ee",
    accentColor: "#6b8cff",
    image: "/projects/covers/aurashield-cover.webp",
  },
  {
    slug: "politrack",
    name: "PoliTrack",
    date: "2026.05",
    dateLabel: "2026",
    stackShort: "Full-Stack",
    tagsLine: "TYPESCRIPT • REACT • NODE.JS • CIVIC DATA TRACKING",
    contribution:
      "Built the Node.js search/indexing API and React source-attributed civic policy timeline.",
    problem:
      "Tracking policy commitments and public updates in a searchable structured timeline.",
    approach: "Structured web tracker with clean filtering and source attribution.",
    result: "Published open-source repository on GitHub.",
    limitations: "Relies on structured public record ingestion rather than automated live legislative scraping.",
    stack: "TypeScript, React, Node.js",
    architecture: {
      caption: "Structured Civic Timeline & Attribution Web Architecture",
      stages: [
        { label: "PUBLIC RECORDS", sublabel: "Structured Policy Entries" },
        { label: "NODE.JS API", sublabel: "Search & Filter Indexing", highlight: true },
        { label: "REACT TIMELINE", sublabel: "Source-Linked Progress Cards" },
      ],
    },
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/politrack" },
    ],
    bgColor: "#0b0c0e",
    textColor: "#dce4ee",
    accentColor: "#3b63f6",
    image: "/projects/covers/politrack-cover.webp",
  },
  {
    slug: "returnguard-ai",
    name: "ReturnGuard AI",
    date: "2026.07",
    dateLabel: "Jul 2026",
    event: "Razorpay AI Buildathon 2026",
    stackShort: "Python, Fraud ML",
    tagsLine: "PYTHON • ML • FRAUD ANALYTICS • RAZORPAY AI BUILDATHON",
    contribution:
      "Built the behavioural return-risk scoring model, FastAPI triage tiers, and merchant review dashboard during Razorpay AI Buildathon 2026.",
    problem:
      "E-commerce return abuse drains merchant margins while rigid rules frustrate legitimate buyers.",
    approach:
      "Behavioural fraud scoring pipeline (also tracked as ReturnSentinel AI during Razorpay AI Buildathon 2026) combining return history signals and risk tiers.",
    result: "End-to-end return risk scoring prototype and merchant triage dashboard.",
    limitations: "Trained and demonstrated on synthetic merchant return histories during the buildathon.",
    stack: "Python, Scikit-learn, FastAPI, React",
    architecture: {
      caption: "E-Commerce Return Abuse Risk Scoring Pipeline",
      stages: [
        { label: "ORDER EVENTS", sublabel: "Return Frequency & SKU Signals" },
        { label: "RISK MODEL", sublabel: "Scikit-learn Behavioural Scorer", highlight: true },
        { label: "FASTAPI GATE", sublabel: "Approve · Review · Flag Tiers" },
        { label: "MERCHANT UI", sublabel: "Explainable Triage Dashboard" },
      ],
    },
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/returnguard-ai" },
    ],
    bgColor: "#0d0b0c",
    textColor: "#ebd7d2",
    accentColor: "#d88a6c",
    image: "/projects/covers/returnguard-ai-cover.webp",
  },
  {
    slug: "smartroute",
    name: "SmartRoute",
    date: "2026.04",
    dateLabel: "Apr 2026",
    stackShort: "Routing, Maps",
    tagsLine: "PYTHON • TYPESCRIPT • GRAPH ROUTE OPTIMIZATION",
    contribution:
      "Implemented the Python multi-stop graph routing solver and interactive TypeScript map visualization.",
    problem: "Optimizing multi-stop delivery and commute routes under dynamic constraints.",
    approach: "Graph-based route planner with interactive visualization.",
    result: "Open-source routing engine published on GitHub.",
    limitations: "Uses static/simulated travel-time matrices rather than paid live traffic telemetry feeds.",
    stack: "Python, TypeScript, Graph Algorithms",
    architecture: {
      caption: "Multi-Stop Graph Routing Engine",
      stages: [
        { label: "WAYPOINTS", sublabel: "Coordinates & Constraints" },
        { label: "GRAPH SOLVER", sublabel: "Shortest-Path Optimization", highlight: true },
        { label: "MAP VIEW", sublabel: "Interactive Route Visualization" },
      ],
    },
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/SmartRoute" },
    ],
    bgColor: "#0b0d0d",
    textColor: "#d4e6e0",
    accentColor: "#6b8cff",
    image: "/projects/covers/smartroute-cover.webp",
  },
  {
    slug: "blindspot",
    name: "BlindSpot",
    date: "2026.03",
    dateLabel: "Mar 2026",
    stackShort: "Computer Vision",
    tagsLine: "PYTHON • OPENCV • PYTORCH • SAFETY DETECTION",
    contribution:
      "Built the OpenCV camera frame loop, PyTorch object localization pass, and proximity hazard zone checks.",
    problem: "Surfacing visual blind spots and hazard zones in real-time camera feeds.",
    approach: "Real-time vision detection and alert prototype.",
    result: "Open-source computer vision repository on GitHub.",
    limitations: "Prototype evaluated on recorded dash/camera streams rather than automotive-grade hardware.",
    stack: "Python, OpenCV, PyTorch",
    architecture: {
      caption: "Real-Time Blind-Spot Hazard Detection Pipeline",
      stages: [
        { label: "CAMERA FEED", sublabel: "Frame Capture via OpenCV" },
        { label: "DETECTOR", sublabel: "PyTorch Object Localization", highlight: true },
        { label: "ZONE CHECK", sublabel: "Proximity & Hazard Alerts" },
      ],
    },
    links: [
      { label: "GitHub", href: "https://github.com/muhammedsayeedurrahman/BlindSpot" },
    ],
    bgColor: "#0c0b0d",
    textColor: "#ebe0d0",
    accentColor: "#d88a6c",
    image: "/projects/covers/blindspot-cover.webp",
  },
  {
    slug: "realis-nutrition",
    name: "Realis Nutrition",
    date: "2026.01",
    dateLabel: "2026",
    stackShort: "E-Commerce, QA",
    tagsLine: "LIVE PRODUCTION WEBSITE • E-COMMERCE • REALIS.IN",
    contribution:
      "Executed end-to-end e-commerce platform QA testing at Medfits across catalog browsing, cart variants, and checkout workflows on realis.in.",
    problem:
      "Ensuring checkout, catalog, and storefront reliability for a live direct-to-consumer nutrition brand.",
    approach:
      "End-to-end e-commerce platform QA testing at Medfits for realis.in across product browsing and shopper flows.",
    result: "Live production e-commerce storefront serving customers at realis.in.",
    limitations: "Contribution focused on QA testing and storefront verification at Medfits rather than backend ERP ownership.",
    stack: "Web, E-Commerce, QA Testing",
    architecture: {
      caption: "Production E-Commerce QA & Storefront Verification",
      stages: [
        { label: "CATALOG FLOWS", sublabel: "Product & Variant Checks" },
        { label: "CART & CHECKOUT", sublabel: "End-to-End QA Verification", highlight: true },
        { label: "LIVE STORE", sublabel: "realis.in Production" },
      ],
    },
    links: [{ label: "Live Site", href: "https://realis.in" }],
    bgColor: "#0b0d0c",
    textColor: "#d8e6dc",
    accentColor: "#7dd3a8",
    image: "/projects/covers/realis-nutrition-cover.webp",
  },
  {
    slug: "solar-guide",
    name: "Solar Guide",
    date: "2026.01",
    dateLabel: "2026",
    stackShort: "Next.js, Vercel",
    tagsLine: "NEXT.JS • LIVE WEB APPLICATION • SOLAR ENERGY GUIDE",
    contribution:
      "Designed, built, and deployed the interactive Next.js rooftop solar kW sizing and payback calculator on Vercel.",
    problem:
      "Helping homeowners evaluate rooftop solar sizing, savings, and installation steps clearly.",
    approach: "Interactive web guide and calculator deployed live on Vercel.",
    result: "Live web application serving users at solarguide.vercel.app.",
    limitations: "Savings estimates use regional average tariff assumptions rather than utility-specific smart-meter APIs.",
    stack: "TypeScript, React, Next.js, Vercel",
    architecture: {
      caption: "Interactive Rooftop Solar Sizing & Savings Calculator",
      stages: [
        { label: "USAGE INPUT", sublabel: "Monthly Bill & Roof Area" },
        { label: "SIZING ENGINE", sublabel: "kW Capacity & Payback Model", highlight: true },
        { label: "VERCEL EDGE", sublabel: "solarguide.vercel.app Live" },
      ],
    },
    links: [{ label: "Live Site", href: "https://solarguide.vercel.app" }],
    bgColor: "#0d0c0a",
    textColor: "#ebe2cc",
    accentColor: "#d8a24a",
    image: "/projects/covers/solar-guide-cover.webp",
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
    project: "ReturnGuard AI (ReturnSentinel AI)",
    stack: "Python, ML, fraud analytics",
    link: {
      label: "GitHub",
      href: "https://github.com/muhammedsayeedurrahman/returnguard-ai",
    },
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
    title: "APPLIED ML",
    note: "Model development, leakage-controlled evaluation, reproducibility & deployment.",
    items: [
      {
        name: "Graph Intelligence, RL & Compliance NLP",
        tools: "PyTorch, Scikit-learn, NetworkX, Louvain, REINFORCE, Leak-Free Eval",
        appliedIn: ["MuleCatch", "MOGUL Logistics", "LAWTRIX"],
      },
    ],
  },
  {
    number: "02",
    title: "VISION & EDGE AI",
    note: "On-device inference, defect segmentation, medical imaging & multimodal forensics.",
    items: [
      {
        name: "Edge Detection & Visual Attribution",
        tools: "YOLOv8n-Seg, ONNX Runtime, PyTorch Lite, MedGemma-4B, ViT, DINOv2, Grad-CAM",
        appliedIn: ["SmartLease Edge", "ProofyX", "ExplainMyXray"],
      },
    ],
  },
  {
    number: "03",
    title: "INTELLIGENT SYSTEMS",
    note: "Sensor fusion, inertial dead-reckoning, conformal bounds & decision systems.",
    items: [
      {
        name: "GNSS-Denied Navigation & Multi-Sensor Fusion",
        tools: "IMU Dead-Reckoning, Conformal Prediction, Kotlin Android, Acoustic & IR Signals",
        appliedIn: ["ShadowNav", "SmartLease Edge", "MOGUL Logistics"],
      },
    ],
  },
  {
    number: "04",
    title: "MULTIMODAL & VOICE",
    note: "Full-duplex speech, 5-language Indic NLP, RAG retrieval & quote-grounded scoping.",
    items: [
      {
        name: "Voice Agents & Multilingual Pipelines",
        tools: "Whisper ASR, IndicBERT, mT5, LiveKit Agents, Rime TTS, Deepgram, Sarvam STT",
        appliedIn: ["BriefReady", "Chakravyuha", "Hearback"],
      },
    ],
  },
  {
    number: "05",
    title: "PRODUCT & SYSTEMS",
    note: "Typed APIs, deterministic safety gates, Dockerized serving & 656+ automated tests.",
    items: [
      {
        name: "Full-Stack Architecture & Production Integration",
        tools: "FastAPI, TypeScript, Next.js, Express, PostgreSQL, Prisma, Docker",
        appliedIn: ["BriefReady", "MuleCatch", "ProofyX", "Dayflow HRMS"],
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
      "Data analysis, QA validation, and production reliability workflows on jaay.app.",
  },
  {
    role: "E-Commerce Platform QA Tester",
    company: "Medfits (realis.in)",
    period: "2026",
    summary:
      "Tested the realis.in e-commerce platform across catalog, cart, and shopper workflows.",
  },
];
