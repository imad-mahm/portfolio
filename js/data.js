/* Shared, factual data behind the interactive pieces (entity graph, stack ↔ project
   highlighting, language stats). Every project → tool link here is backed by the
   résumé or the repo itself; keep it that way when adding entries. */
window.SITE_DATA = {
  // where the work happened
  contexts: {
    tabbeqai: { label: "TabbeqAI", sub: "Cyber Security Intern · Sept 2026 – now", commit: 0 },
    freelance: { label: "Freelance", sub: "Client work, June 2026 – now", commit: 1 },
    redcross: { label: "Lebanese Red Cross", sub: "EMS volunteer, ambulance crew · Mar 2026 – now", anchor: "redcross" },
    "lau-it": { label: "LAU IT", sub: "Network Infrastructure Intern · June – Oct 2025", commit: 2 },
    lau: { label: "LAU", sub: "B.S. Computer Science · M.S. Data Science", commit: 3 },
    personal: { label: "Personal", sub: "Things I built because I wanted them to exist" },
  },

  // slug matches ~/projects/<slug> on the cards and in the terminal
  projects: {
    "al-rased": {
      title: "Al-Rased", context: "tabbeqai",
      blurb: "OSINT & threat-intelligence platform with LLM-based analysis: 46k lines of Python, 697 tests, 22/22 seeded errors caught.",
      tools: ["Python", "FastAPI", "PostgreSQL", "Docker", "agents", "prompt-injection defence"],
    },
    "love-america": {
      title: "L.O.V.E. America Foundation", context: "freelance",
      blurb: "Replaced a nonprofit's WordPress site: Next.js front end, Express API, PCI-safe PayPal donations, 9-step scholarship application.",
      tools: ["JavaScript", "Next.js", "React", "Node.js", "Express", "PostgreSQL", "Prisma", "Cloudflare", "Netlify", "Render", "GitHub Actions", "DNS"],
      live: "https://new.loveamericafoundation.org",
    },
    "shop-lebanese": {
      title: "Shop Lebanese", context: "personal",
      blurb: "Every Lebanese online shop in one place. A bot discovers and verifies new shops every ~10 minutes, for $0.",
      tools: ["Python", "GitHub Actions"],
      live: "https://imad-mahm.github.io/shop-lebanese/", source: "https://github.com/imad-mahm/shop-lebanese",
    },
    topnote: {
      title: "TopNote", context: "personal",
      blurb: "Always-on-top Spotify companion with live synced lyrics, translation and an overlay mode. ~4 MB installer.",
      tools: ["Rust", "Tauri", "React", "TypeScript"],
      live: "https://github.com/imad-mahm/TopNote/releases/latest", source: "https://github.com/imad-mahm/TopNote",
    },
    "mila-academy": {
      title: "Mila Academy", context: "freelance",
      blurb: "Public site and staff dashboard for a Beirut football and basketball academy, on Next.js 16 and Supabase.",
      tools: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL"],
      source: "https://github.com/imad-mahm/Mila-Academy",
    },
    verivote: {
      title: "VeriVote", context: "lau",
      blurb: "Capstone: an election platform with role dashboards, a verification pipeline, an audit log and identity kept apart from ballots.",
      tools: ["PHP", "MySQL"],
      source: "https://github.com/imad-mahm/VeriVote",
    },
    "shorts-pipeline": {
      title: "Automated Shorts Channel", context: "personal",
      blurb: "Writes, voices, edits and uploads a YouTube Short every day with no human in the loop.",
      tools: ["Python", "Gemini", "FFmpeg", "GitHub Actions"],
      source: "https://github.com/imad-mahm/Automated-Shorts-Channel",
    },
    "arzaya-pos": {
      title: "Arzaya POS", context: "freelance",
      blurb: "Offline-first English/Arabic point-of-sale: append-only ledgers, integer USD/LBP money.",
      tools: ["TypeScript", "Electron", "SQLite"],
    },
    "lrc-fundraiser": {
      title: "Fundraising Event Platform", context: "redcross",
      blurb: "Bookings, QR door check-in, SMS tickets and a USD/LBP ledger for a branch fundraiser dinner.",
      tools: ["JavaScript", "Hono", "Cloudflare"],
    },
    "trading-bot": {
      title: "Strategy Backtester & Trading Bot", context: "personal",
      blurb: "An honest backtester (fees, slippage, no lookahead) plus a crash-safe live bot.",
      tools: ["Python", "GitHub Actions", "Linux"],
      source: "https://github.com/imad-mahm/Trading-Bot",
    },
    lems: {
      title: "LEMS", context: "lau",
      blurb: "LAU Event Management System with Outlook sign-in for LAU accounts. Built with a teammate.",
      tools: ["PHP", "MySQL"],
      source: "https://github.com/imad-mahm/LEMS-full",
    },
  },

  // the smaller repos in "More on GitHub"
  more: {
    "reel-good-picks": ["PHP", "MySQL"],
    "lrc-hospital-codes": [],
    "unity-split-game": ["Unity (C#)", "C#"],
    "unity-group-game": ["Unity (C#)", "C#"],
    "cedar-elegance-db": ["SQL"],
    "infrared-site": ["JavaScript"],
  },

  // tools that belong to a role rather than a project
  contextTools: { "lau-it": ["Networking", "DNS"] },

  // stack.json entries that belong to a role rather than a project
  stackContexts: { "lau-it": ["TCP/IP", "DHCP", "DNS", "routers", "switches", "wireless APs"] },

  // display names in the graph where the stack.json token is terse
  toolLabels: { agents: "LLM agents", "prompt-injection defence": "Prompt-injection defence" },

  // GitHub Linguist bytes across the 15 public, non-fork repos (fetched 18 Nov 2026)
  languages: {
    asOf: "18 Nov 2026",
    repos: 15,
    items: [
      { name: "TypeScript", bytes: 803624, color: "#3178c6", repos: ["Mila-Academy", "TopNote"] },
      { name: "PHP", bytes: 662742, color: "#4f5d95", repos: ["LEMS-full", "ReelGoodPicks", "VeriVote"] },
      { name: "C#", bytes: 250103, color: "#178600", repos: ["Game-Assignment-2", "Game-Project"] },
      { name: "Python", bytes: 245942, color: "#3572a5", repos: ["Automated-Shorts-Channel", "TopNote", "Trading-Bot", "shop-lebanese"] },
      { name: "Rust", bytes: 210361, color: "#dea584", repos: ["TopNote"] },
      { name: "Unity shaders", bytes: 192588, color: "#8b8c97", repos: ["Game-Assignment-2", "Game-Project"], note: "ShaderLab + HLSL" },
      { name: "CSS", bytes: 175021, color: "#663399", repos: ["10 repos"] },
      { name: "HTML", bytes: 99755, color: "#e34c26", repos: ["10 repos"] },
      { name: "JavaScript", bytes: 99368, color: "#f1e05a", repos: ["9 repos"] },
      { name: "Other", bytes: 41042, color: "#55575f", repos: ["Mila-Academy", "TopNote"], note: "PL/pgSQL + NSIS" },
    ],
  },
};
