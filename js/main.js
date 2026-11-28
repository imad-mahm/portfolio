(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  const EMAIL = "imadmahm333@gmail.com";
  const PHONE = "+961 71 319 531";
  const GITHUB = "https://github.com/imad-mahm";
  const RESUME = "Imad%20Mahmoud%20CV.pdf";

  /* ==========================================================
     Small utilities
     ========================================================== */
  const escapeHTML = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 1800);
  }

  async function copy(text, label = "Copied") {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast(label);
  }

  function downloadResume() {
    const a = Object.assign(document.createElement("a"), { href: RESUME, download: "Imad-Mahmoud-Resume.pdf" });
    document.body.append(a);
    a.click();
    a.remove();
  }

  function goTo(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }

  /* ==========================================================
     Basics: year, mod key label, theme, menu, nav state
     ========================================================== */
  $("#year").textContent = new Date().getFullYear();
  if (!isMac) $$("[data-mod]").forEach((k) => (k.textContent = "Ctrl"));

  const systemLight = window.matchMedia("(prefers-color-scheme: light)");
  const currentTheme = () => root.dataset.theme || (systemLight.matches ? "light" : "dark");
  function toggleTheme() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch (_) {}
    return next;
  }
  // a CRT power cycle: the old screen collapses to a bright line, the new one blooms out of it
  function switchTheme() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    if (reducedMotion || !document.startViewTransition) return toggleTheme();
    root.classList.add("vt-crt");
    document.startViewTransition(() => toggleTheme()).finished.finally(() => root.classList.remove("vt-crt"));
    return next;
  }
  $("#theme-toggle").addEventListener("click", switchTheme);

  const menuBtn = $("#menu-toggle");
  const navLinks = $("#nav-links");
  const setMenu = (open) => {
    navLinks.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
  navLinks.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));

  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const links = $$("a", navLinks);
  const sectionObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.hash === "#" + entry.target.id));
      }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("main > section[id]").forEach((s) => sectionObserver.observe(s));

  /* ==========================================================
     Clock (Beirut)
     ========================================================== */
  const clockEl = $("#clock");
  const sbClock = $("#sb-clock");
  const fmtFull = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Beirut", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const fmtShort = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Beirut", hour: "2-digit", minute: "2-digit" });
  function tick() {
    const now = new Date();
    clockEl.textContent = fmtFull.format(now);
    sbClock.textContent = `Beirut ${fmtShort.format(now)}`;
  }
  tick();
  setInterval(tick, 1000);

  /* ==========================================================
     Copy buttons, project filters
     ========================================================== */
  $$("[data-copy]").forEach((b) =>
    b.addEventListener("click", () => {
      copy(b.dataset.copy);
      const label = b.textContent;
      b.classList.add("is-done");
      b.textContent = "copied";
      clearTimeout(b._t);
      b._t = setTimeout(() => {
        b.classList.remove("is-done");
        b.textContent = label === "copied" ? "copy" : label;
      }, 1600);
    })
  );

  const D = window.SITE_DATA;
  const filtersEl = $(".filters");
  const filters = $$(".filter");
  const projects = $$("#projects [data-category]");
  const statusEl = $("#projects-status");
  const pill = document.createElement("span");
  pill.className = "filters__pill";
  pill.setAttribute("aria-hidden", "true");
  filtersEl.prepend(pill);

  // which tools each card / row uses, from the shared data
  const slugOf = (el) => (el.querySelector(".project__path strong, .more__name")?.textContent || "").trim();
  const toolUse = {};
  projects.forEach((el) => {
    const slug = slugOf(el);
    const tools = D.projects[slug]?.tools || D.more[slug] || [];
    el.dataset.slug = slug;
    el.dataset.tools = tools.join("|");
    tools.forEach((tl) => (toolUse[tl] ||= []).push({ slug, title: D.projects[slug]?.title || slug }));
  });

  function movePill(btn) {
    if (!btn) return (pill.style.opacity = "0");
    pill.style.opacity = "1";
    pill.style.width = btn.offsetWidth + "px";
    pill.style.transform = `translateX(${btn.offsetLeft - 4}px)`;
  }
  function applyFilter(test, label) {
    projects.forEach((p) => (p.hidden = !test(p)));
    const shown = projects.filter((p) => !p.hidden).length;
    $("#more-projects").hidden = !$$(".more__row").some((r) => !r.hidden);
    statusEl.innerHTML = label ? `Showing ${shown} of ${projects.length} projects ${label} · <button type="button" class="link-btn" data-clear>show all</button>` : "";
  }
  function setCategory(btn) {
    const f = btn.dataset.filter;
    filters.forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-pressed", String(b === btn));
    });
    movePill(btn);
    applyFilter((p) => f === "all" || p.dataset.category === f, f === "all" ? "" : `in ${escapeHTML(btn.textContent)}`);
  }
  function filterByTool(tool) {
    filters.forEach((b) => {
      b.classList.remove("is-active");
      b.setAttribute("aria-pressed", "false");
    });
    movePill(null);
    applyFilter((p) => p.dataset.tools.split("|").includes(tool), `built with <b>${escapeHTML(tool)}</b>`);
    goTo("projects");
  }
  filters.forEach((btn) => btn.addEventListener("click", () => setCategory(btn)));
  statusEl.addEventListener("click", (e) => e.target.closest("[data-clear]") && setCategory(filters[0]));
  requestAnimationFrame(() => movePill($(".filter.is-active")));
  window.addEventListener("resize", () => movePill($(".filter.is-active")));

  /* ==========================================================
     Boot sequence: once per session, skippable, never for reduced motion
     ========================================================== */
  const bootDone = (() => {
    const boot = $("#boot");
    if (!boot) return Promise.resolve();
    if (root.classList.contains("no-boot")) {
      boot.remove();
      return Promise.resolve();
    }
    try {
      sessionStorage.setItem("booted", "1");
    } catch (_) {}
    root.classList.add("is-booting");
    const log = $("#boot-log");
    const ok = (txt) => escapeHTML(txt).replace(/OK$/, '<span class="b-ok">OK</span>').replace("[  OK  ]", '[  <span class="b-ok">OK</span>  ]');
    const lines = [
      '<span class="b-head">IMAD-BIOS v26.11</span>  Beirut, Lebanon',
      "",
      ok("CPU0: caffeine-powered @ 3.2 GHz ......... OK"),
      ok("Memory check: 46k lines of Python ........ OK"),
      ok("Probing campus network (LAU IT) .......... OK"),
      ok("Mounting /home/imad ...................... OK"),
      "",
      ok("[  OK  ] Started ems-volunteer.service"),
      ok("[  OK  ] Started al-rased.service"),
      ok("[  OK  ] Reached target portfolio.target"),
    ];
    return new Promise((resolve) => {
      let i = 0;
      let timer;
      let leaving = false;
      const leave = () => {
        if (leaving) return;
        leaving = true;
        clearTimeout(timer);
        ["keydown", "pointerdown", "wheel", "touchstart"].forEach((ev) => window.removeEventListener(ev, leave));
        log.innerHTML = lines.join("\n");
        boot.classList.add("is-off");
        setTimeout(() => {
          boot.remove();
          root.classList.remove("is-booting");
          root.classList.add("is-booted");
          resolve();
        }, 520);
      };
      const next = () => {
        log.innerHTML += (i ? "\n" : "") + lines[i];
        i++;
        if (i < lines.length) timer = setTimeout(next, lines[i] === "" ? 60 : 95 + Math.random() * 70);
        else timer = setTimeout(leave, 380);
      };
      ["keydown", "pointerdown", "wheel", "touchstart"].forEach((ev) => window.addEventListener(ev, leave, { passive: true }));
      timer = setTimeout(next, 120);
    });
  })();

  /* ==========================================================
     Terminal: a small bash-like shell over a virtual home folder.
     The hero terminal and the popup terminal are two instances of
     the same shell: they share the file system and the history.
     ========================================================== */
  const LOGO = [
    "  _____ __  __ ",
    " |_   _|  \\/  |",
    "   | | | \\  / |",
    "   | | | |\\/| |",
    "  _| |_| |  | |",
    " |_____|_|  |_|",
  ].join("\n");

  const SECTION_OF = { about: "about", experience: "experience", projects: "projects", stack: "stack", contact: "contact" };

  /* ---- virtual file system ---- */
  // a file's body(t) prints its contents; desc is the note `ls` shows beside it
  const dir = (desc, children) => ({ type: "dir", desc, children });
  const file = (desc, body) => ({ type: "file", desc, body });
  const text = (...ls) => (t) => ls.forEach((l) => t.print(l));
  const extLink = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const md = (title, meta, paras = [], items = []) => (t) => {
    t.print(`<b># ${title}</b>`);
    if (meta) t.print(meta, "t-dim");
    paras.forEach((p) => {
      t.blank();
      t.print(p);
    });
    if (items.length) t.blank();
    items.forEach((i) => t.print(`<span class="t-green">-</span> ${i}`, "t-hang"));
  };
  const list = (items) => (t) => items.split(", ").forEach((i) => t.print(i));
  const urlFile = (url) => file(extLink(url, url.replace(/^https:\/\//, "")), text(extLink(url, url)));
  const repo = (name) => urlFile(`https://github.com/imad-mahm/${name}`);

  const FS = dir("home", {
    about: dir("who I am: bio, education, off the clock", {
      "bio.md": file(
        "the short version",
        md("Imad Mahmoud", "Software engineer · Beirut, Lebanon", [
          "B.S. in Computer Science from LAU (GPA 3.5), now doing an M.S. in Data Science there.",
          "I build backend-heavy systems end to end: APIs, data pipelines, and LLM-based analysis with the guardrails that make it trustworthy. I test and measure my work before calling it done.",
        ])
      ),
      "education.md": file(
        "M.S. Data Science · B.S. Computer Science (LAU)",
        md("Education", "", [], [
          "M.S. in Data Science, Lebanese American University (Sept 2026 – present)",
          "B.S. in Computer Science, Lebanese American University (Aug 2023 – May 2026), GPA 3.5",
        ])
      ),
      "red-cross.md": file(
        "EMS Volunteer @ Lebanese Red Cross · Mar 2026 – now",
        md("EMS Volunteer @ Lebanese Red Cross", "March 2026 – present · Lebanon", [
          "Ambulance crew on emergency calls. Between shifts I build for the branch.",
        ], [
          "Respond to emergency calls as part of a Lebanese Red Cross ambulance crew.",
          "Built the branch's fundraiser platform: bookings, SMS tickets, QR door check-in and a USD/LBP ledger, with tests for concurrent payment races (see ~/projects/lrc-fundraiser).",
          "Made a revision sheet of hospital names, call signs and codes so new volunteers can learn them faster (see ~/projects/more/lrc-hospital-codes.url).",
        ])
      ),
      "off-the-clock.md": file(
        "CTF player; the Red Cross has its own file (red-cross.md)",
        md("Off the clock", "", [], [
          "EMS volunteer with the Lebanese Red Cross: see red-cross.md",
          "SemiColon's CTF: competed in Lebanon's first CTF (reverse engineering, web exploitation, cryptography)",
          "Gym, reading and puzzles when the laptop is closed",
        ])
      ),
    }),
    experience: dir("where I've worked", {
      "tabbeqai.md": file(
        "Cyber Security Intern @ TabbeqAI · Sept 2026 – now",
        md("Cyber Security Intern @ TabbeqAI", "Sept 2026 – present · Lebanon", [], [
          "Built Al-Rased, an OSINT and threat-intelligence platform with LLM-based analysis: about 46k lines of Python (FastAPI), 60 PostgreSQL tables, 52 connectors and 697 tests, deployed as a trial on Oracle Cloud with Docker Compose.",
          "Designed an LLM investigation agent where code decides and the model only judges: approval gates, budgets, prompt-injection defences, and code-verified claims kept apart from model hypotheses.",
          "Built a monitoring pipeline with checkpointed collection, SHA-256 evidence hashing, change detection, explainable risk scores, and an entity graph resolved against MITRE ATT&amp;CK, GeoNames and Wikidata.",
          "Ran 15 experiments: a verification pass caught 22 of 22 seeded errors in AI-written reports, and parallel collection with connection pooling cut collection time by 75%.",
        ])
      ),
      "love-america.md": file(
        "Full-Stack Developer @ L.O.V.E. America Foundation · Jun – Nov 2026",
        md("Full-Stack Developer @ L.O.V.E. America Foundation", "June 2026 – Nov 2026 · Remote · freelance", [], [
          "Replaced a nonprofit's WordPress site with a custom Next.js and React front end and an Express API on a 12-model PostgreSQL schema (Prisma), with media on Cloudflare R2.",
          "Built a PayPal donation flow with hosted card fields, webhook signature verification, 3-D Secure enforcement and rate limiting against card testing.",
          "Developed a 9-step scholarship application with validation, save-and-resume, uploads and PDF generation, plus two role-based admin panels for non-technical staff.",
          "Deployed it to production myself: Netlify, Render, DNS via Namecheap, GitHub Actions CI and automatic migrations.",
        ])
      ),
      "lau-it.md": file(
        "Network Infrastructure Intern @ LAU IT · Jun – Oct 2025",
        md("Network Infrastructure Intern @ LAU IT Department", "June 2025 – Oct 2025 · Beirut, Lebanon", [], [
          "Maintained and optimized campus network infrastructure supporting thousands of users, keeping connectivity and performance stable.",
          "Deployed and configured routers, switches and wireless access points across campus facilities.",
          "Applied TCP/IP, DHCP and DNS in real wired and wireless environments.",
        ])
      ),
      "lau.md": file(
        "B.S. Computer Science @ LAU · Aug 2023 – May 2026",
        md("B.S. in Computer Science @ LAU", "Aug 2023 – May 2026 · GPA 3.5", ["Where it started: the initial commit."])
      ),
    }),
    projects: dir("things I've built", {
      "al-rased": dir("OSINT &amp; threat-intel platform with LLM analysis (Python, FastAPI)", {
        "README.md": file(
          "what it is and how it works",
          md("Al-Rased", "OSINT &amp; threat-intelligence platform · built at TabbeqAI", [
            "Collects from 52 sources, hashes evidence, detects changes, scores risk explainably, and runs an LLM investigation agent under approval gates and prompt-injection defences.",
            "The rule: code decides, the model only judges.",
          ], ["Python, FastAPI, PostgreSQL, Docker, Oracle Cloud", "Entity graph resolved against MITRE ATT&amp;CK, GeoNames and Wikidata"])
        ),
        "metrics.json": file("46k LOC · 697 tests · 22/22 seeded errors caught", (t) =>
          [
            "{",
            '  <span class="sx-p">"loc"</span>: <span class="sx-s">"46k"</span>,',
            '  <span class="sx-p">"postgres_tables"</span>: <span class="sx-n">60</span>,',
            '  <span class="sx-p">"connectors"</span>: <span class="sx-n">52</span>,',
            '  <span class="sx-p">"tests"</span>: <span class="sx-n">697</span>,',
            '  <span class="sx-p">"experiments"</span>: <span class="sx-n">15</span>,',
            '  <span class="sx-p">"seeded_errors_caught"</span>: <span class="sx-s">"22/22"</span>,',
            '  <span class="sx-p">"collection_speedup"</span>: <span class="sx-s">"-75% time"</span>',
            "}",
          ].forEach((l) => t.print(l))
        ),
      }),
      "love-america": dir("nonprofit platform: donations + scholarships (Next.js, Express)", {
        "README.md": file(
          "what it is and how it works",
          md("L.O.V.E. America Foundation", "Freelance · nonprofit platform", [
            "Full replacement of a WordPress site: Next.js front end, Express API, PCI-safe PayPal donations, and a 9-step scholarship application with admin panels for staff.",
          ], ["Next.js, Express, Prisma, PostgreSQL, Cloudflare R2"])
        ),
        "site.url": file(extLink("https://new.loveamericafoundation.org", "new.loveamericafoundation.org"), text(extLink("https://new.loveamericafoundation.org", "https://new.loveamericafoundation.org"))),
      }),
      "shop-lebanese": dir("every Lebanese online shop in one place; a bot finds new ones (Python)", {
        "README.md": file(
          "what it is and how it works",
          md("Shop Lebanese", "Personal · directory &amp; crawler", [
            "A directory of Lebanese online shops with product search across all of them. A bot discovers and verifies new shops every ~10 minutes: it detects store platforms, scores Lebanese signals (.lb domains, +961 numbers, LBP prices, local places), obeys robots.txt, and syncs catalogs.",
            "Runs for $0 on GitHub Actions and GitHub Pages.",
          ], ["Python, Common Crawl, GitHub Actions, GitHub Pages"])
        ),
        "site.url": urlFile("https://imad-mahm.github.io/shop-lebanese/"),
        "repo.url": repo("shop-lebanese"),
      }),
      topnote: dir("always-on-top Spotify lyrics companion (Rust, Tauri)", {
        "README.md": file(
          "what it is and how it works",
          md("TopNote", "Personal · desktop app for Windows and Linux", [
            "A tiny always-on-top Spotify companion with live synced lyrics, word-by-word karaoke, translation and romanization in 16 languages, overlay and click-through modes, and themes.",
            "Runs on the system web view instead of a bundled Chromium, so the installer is about 4 MB.",
          ], ["Rust, Tauri v2, React"])
        ),
        "releases.url": urlFile("https://github.com/imad-mahm/TopNote/releases/latest"),
        "repo.url": repo("TopNote"),
      }),
      "mila-academy": dir("site + staff dashboard for a Beirut sports academy (Next.js, Supabase)", {
        "README.md": file(
          "what it is and how it works",
          md("Mila Academy", "Freelance · sports academy platform", [
            "Public site and staff dashboard for Mila Football Academy and Mila Basket Academy in Beirut: one Next.js 16 app with Supabase as the backend, an admin CMS and a media gallery.",
          ], ["Next.js, TypeScript, Supabase"])
        ),
        "repo.url": repo("Mila-Academy"),
      }),
      verivote: dir("secure election platform, capstone (PHP)", {
        "README.md": file(
          "what it is and how it works",
          md("VeriVote", "Capstone · secure elections", [
            "An election platform built around trust: role dashboards for creators, co-admins, verifiers and auditors, a verification pipeline, an audit log, CSRF protection, and voter identity kept separate from ballots.",
          ], ["PHP, MySQL"])
        ),
        "repo.url": repo("VeriVote"),
      }),
      "shorts-pipeline": dir("daily AI-made YouTube Shorts, zero cost (Python, Gemini, FFmpeg)", {
        "README.md": file(
          "what it is and how it works",
          md("Automated Shorts Channel", "Personal · generative media pipeline", [
            "Writes, voices, edits and uploads a mythology YouTube Short every day with no human in the loop.",
          ], [
            "Gemini writes the script and metadata",
            "generated scene images, narrated with neural TTS",
            "FFmpeg builds a Ken Burns edit with burned-in captions",
            "uploaded through the YouTube Data API on a GitHub Actions cron",
          ])
        ),
        "repo.url": repo("Automated-Shorts-Channel"),
      }),
      "arzaya-pos": dir("offline-first EN/AR point-of-sale (Electron, SQLite)", {
        "README.md": file(
          "what it is and how it works",
          md("Arzaya POS", "Freelance · desktop point-of-sale", [
            "Offline-first English/Arabic POS for a cleaning products brand: append-only stock and ledger records, integer USD/LBP money, and spreadsheet import.",
          ], ["TypeScript, Electron, SQLite"])
        ),
      }),
      "lrc-fundraiser": dir("ticketing &amp; finance for a Red Cross fundraiser (Hono, D1)", {
        "README.md": file(
          "what it is and how it works",
          md("Fundraising Event Platform", "Volunteer · Lebanese Red Cross", [
            "Ticketing and finance app for a branch fundraiser: QR check-in, SMS tickets, a USD/LBP ledger, and tests for concurrent payment races.",
          ], ["Hono, Cloudflare D1, JavaScript"])
        ),
      }),
      "trading-bot": dir("backtester + live bot, no-lookahead verified (Python)", {
        "README.md": file(
          "what it is and how it works",
          md("Strategy Backtester &amp; Trading Bot", "Personal · quant", [
            "A backtester that bakes in fees, slippage and lookahead checks so results stay honest, plus a live bot with test-verified no-lookahead execution, crash-safe state and restart recovery. Runs on systemd or GitHub Actions.",
          ], ["Python, GitHub Actions"])
        ),
        "repo.url": repo("Trading-Bot"),
      }),
      lems: dir("LAU event management system, team project (PHP)", {
        "README.md": file(
          "what it is and how it works",
          md("LEMS", "University team project · LAU events", [
            "The LAU Event Management System: Outlook sign-in limited to LAU accounts, club and event management, reviews, feedback, notifications and livestreams. Built with a teammate.",
          ], ["PHP, MySQL, OAuth"])
        ),
        "repo.url": repo("LEMS-full"),
      }),
      more: dir("smaller repos, one line each", {
        "reel-good-picks.url": file("movie discovery site with swipe picks + watchlist (PHP, team)", text(extLink("https://github.com/imad-mahm/ReelGoodPicks", "https://github.com/imad-mahm/ReelGoodPicks"))),
        "lrc-hospital-codes.url": file("hospital call signs and codes for Red Cross volunteers (HTML)", text(extLink("https://github.com/imad-mahm/rc-h-marakez", "https://github.com/imad-mahm/rc-h-marakez"))),
        "unity-split-game.url": file("Split-inspired game, team project (Unity, C#)", text(extLink("https://github.com/imad-mahm/Game-Project", "https://github.com/imad-mahm/Game-Project"))),
        "unity-group-game.url": file("three-person team game (Unity, C#)", text(extLink("https://github.com/imad-mahm/Game-Assignment-2", "https://github.com/imad-mahm/Game-Assignment-2"))),
        "cedar-elegance-db.url": file("database design: schema, sample data, test queries (SQL)", text(extLink("https://github.com/imad-mahm/CedarEleganceDatabase", "https://github.com/imad-mahm/CedarEleganceDatabase"))),
        "infrared-site.url": file("site for a freelance web studio with a 3D corridor scroll (JS)", text(extLink("https://github.com/imad-mahm/Infrared-Portfolio", "https://github.com/imad-mahm/Infrared-Portfolio"))),
      }),
    }),
    stack: dir("languages &amp; tools", {
      "languages.txt": file("Python, TypeScript, JavaScript, SQL, Java, C#, PHP, Rust, Bash", list("Python, TypeScript, JavaScript, SQL, Java, C#, PHP, Rust, Bash")),
      "frontend.txt": file("React, Next.js, Tailwind, Electron, Tauri", list("React, Next.js, Tailwind, Electron, Tauri")),
      "backend.txt": file("FastAPI, Node.js, Express, Hono, Spring Boot, .NET, REST APIs", list("FastAPI, Node.js, Express, Hono, Spring Boot, .NET, REST APIs")),
      "data.txt": file("PostgreSQL, SQLite, MySQL, Prisma, Supabase", list("PostgreSQL, SQLite, MySQL, Prisma, Supabase")),
      "ai.txt": file("OpenAI, Gemini, Claude, agents, prompt-injection defence, GLiNER, OpenCV, EasyOCR", list("OpenAI, Gemini, Claude, agents, prompt-injection defence, GLiNER, OpenCV, EasyOCR")),
      "devops.txt": file("Docker, GitHub Actions, Linux, Cloudflare, Render, Netlify, DNS", list("Docker, GitHub Actions, Linux, Cloudflare, Render, Netlify, DNS")),
      "networking.txt": file("TCP/IP, DHCP, DNS, routers, switches, wireless APs", list("TCP/IP, DHCP, DNS, routers, switches, wireless APs")),
      "media-games.txt": file("FFmpeg, Unity (C#)", list("FFmpeg, Unity (C#)")),
      "testing.txt": file("pytest, Vitest, Playwright", list("pytest, Vitest, Playwright")),
    }),
    contact: dir("how to reach me", {
      email: file(`<a href="mailto:${EMAIL}">${EMAIL}</a>`, text(`<a href="mailto:${EMAIL}">${EMAIL}</a>`)),
      phone: file(`<a href="tel:+96171319531">${PHONE}</a>`, text(`<a href="tel:+96171319531">${PHONE}</a>`)),
      github: file(extLink(GITHUB, "github.com/imad-mahm"), text(extLink(GITHUB, "https://github.com/imad-mahm"))),
    }),
    "resume.pdf": file("my résumé (run <b>resume</b> to download it)", null),
  });

  // resolve a path against a cwd (array of names under ~).
  // returns { node, path }, { denied: true } for anything outside ~, or null if missing
  const DENIED = { denied: true };
  function resolve(cwd, p = "") {
    let parts;
    if (p === "~" || p.startsWith("~/")) parts = p.slice(1).split("/");
    else if (p === "/home/imad" || p.startsWith("/home/imad/")) parts = p.slice(10).split("/");
    else if (p.startsWith("/")) return DENIED;
    else parts = [...cwd, ...p.split("/")];
    const path = [];
    for (const seg of parts) {
      if (!seg || seg === ".") continue;
      if (seg === "..") {
        if (!path.length) return DENIED;
        path.pop();
      } else path.push(seg);
    }
    let node = FS;
    for (const seg of path) {
      if (node.type !== "dir" || !(seg in node.children)) return null;
      node = node.children[seg];
    }
    return { node, path };
  }
  const why = (r) => (r && r.denied ? "Permission denied" : "No such file or directory");
  const pathLabel = (path) => "~" + (path.length ? "/" + path.join("/") : "");
  const entryName = (name, node) => (node.type === "dir" ? `<b class="t-blue">${name}/</b>` : name);

  const history = [];

  /* ---- commands: run(t, args, raw) where t is the terminal instance ---- */
  const commands = {
    ls: {
      desc: "list a folder, with a note on each item",
      run: (t, args) => {
        const targets = args.filter((a) => !a.startsWith("-"));
        if (!targets.length) targets.push("");
        targets.forEach((target, i) => {
          const r = resolve(t.cwd, target);
          if (!r || r.denied) return t.print(`ls: cannot access '${escapeHTML(target)}': ${why(r)}`);
          if (targets.length > 1) {
            if (i) t.blank();
            t.print(`${escapeHTML(target)}:`);
          }
          if (r.node.type === "file") return t.table([[escapeHTML(target), `<span class="t-dim">${r.node.desc}</span>`]]);
          t.table(Object.entries(r.node.children).map(([name, n]) => [entryName(name, n), `<span class="t-dim">${n.desc}</span>`]));
        });
      },
    },
    cd: {
      desc: "change folder, e.g. cd projects (cd .. to go back)",
      run: (t, args) => {
        const target = args[0] ?? "~";
        const r = resolve(t.cwd, target);
        if (!r || r.denied) return t.print(`bash: cd: ${escapeHTML(target)}: ${why(r)}`);
        if (r.node.type !== "dir") return t.print(`bash: cd: ${escapeHTML(target)}: Not a directory`);
        t.setCwd(r.path);
      },
    },
    cat: {
      desc: "print a file, e.g. cat bio.md",
      run: (t, args) => {
        if (!args.length) return t.print("usage: cat [file ...]");
        args.forEach((target) => {
          const r = resolve(t.cwd, target);
          if (!r || r.denied) return t.print(`cat: ${escapeHTML(target)}: ${why(r)}`);
          if (r.node.type === "dir") return t.print(`cat: ${escapeHTML(target)}: Is a directory`);
          if (!r.node.body) return t.print(`cat: ${escapeHTML(target)}: binary file (try: resume)`);
          r.node.body(t);
        });
      },
    },
    tree: {
      desc: "show everything below this folder",
      run: (t, args) => {
        const r = resolve(t.cwd, args[0] ?? "");
        if (!r || r.denied || r.node.type !== "dir") return t.print(`${escapeHTML(args[0] || ".")} [error opening dir]`);
        t.print(`<b class="t-blue">${args[0] ? escapeHTML(args[0].replace(/\/$/, "")) + "/" : "./"}</b>`);
        let dirs = 0;
        let files = 0;
        const walk = (node, prefix) => {
          const entries = Object.entries(node.children);
          entries.forEach(([name, n], i) => {
            const last = i === entries.length - 1;
            t.print(prefix + (last ? "└── " : "├── ") + entryName(name, n));
            if (n.type === "dir") {
              dirs++;
              walk(n, prefix + (last ? "    " : "│   "));
            } else files++;
          });
        };
        walk(r.node, "");
        t.blank();
        t.print(`${dirs} directories, ${files} files`);
      },
    },
    open: {
      desc: "scroll the page to a section, e.g. open projects",
      run: (t, args) => {
        const target = args[0];
        let path = t.cwd;
        const asSection = (target || "").replace(/^~\/|^\.\/|\/$/g, "");
        if (asSection === "graph") {
          t.print("Opening the graph ...", "t-dim");
          return t.leave(() => goTo("graph"));
        }
        if (asSection in SECTION_OF) path = [asSection];
        else if (target) {
          const r = resolve(t.cwd, target);
          if (!r || r.denied) return t.print(`open: ${escapeHTML(target)}: ${why(r)}`);
          if (r.path[0] === "resume.pdf") return commands.resume.run(t);
          path = r.path;
        }
        const section = path.length ? SECTION_OF[path[0]] : "top";
        t.print(`Opening ${path.length ? "~/" + path[0] : "~"} ...`, "t-dim");
        t.leave(() => goTo(section));
      },
    },
    neofetch: {
      desc: "system info, but it's me",
      run: (t) => {
        const info = [
          ["role", "Software Engineer"],
          ["study", "M.S. Data Science @ LAU"],
          ["degree", "B.S. Computer Science, GPA 3.5"],
          ["work", "Cyber Security Intern @ TabbeqAI"],
          ["volunteer", "EMS, Lebanese Red Cross"],
          ["location", "Beirut, Lebanon"],
          ["stack", "Python, TypeScript, FastAPI, PostgreSQL, Rust"],
        ]
          .map(([k, v]) => `<div><b class="t-green">${k}</b>: ${v}</div>`)
          .join("");
        const swatches = ["#3f3f46", "#f87171", "#4ade80", "#facc15", "#60a5fa", "#c084fc", "#22d3ee", "#e4e4e7"]
          .map((c) => `<i style="background:${c}"></i>`)
          .join("");
        t.print(
          `<pre class="t-logo" aria-hidden="true">${LOGO}</pre>` +
            `<div class="t-info"><div><b class="t-green">imad</b>@<b class="t-green">beirut</b></div><div class="t-dim">-----------</div>${info}<div class="t-swatches">${swatches}</div></div>`,
          "t-neofetch"
        );
      },
    },
    resume: {
      desc: "download my résumé",
      run: (t) => {
        t.print("Downloading Imad-Mahmoud-Resume.pdf ...");
        downloadResume();
      },
    },
    theme: { desc: "toggle light/dark mode", run: (t) => t.print(`theme: ${switchTheme()}`) },
    clear: { desc: "clear the screen", run: (t) => t.clear() },
    help: {
      desc: "show this help",
      run: (t) => {
        t.print("Every section of this site is a folder. Try: <b>ls</b>, then <b>cd projects</b>.");
        t.blank();
        t.print("Available commands:");
        const rows = Object.entries(commands)
          .filter(([name, c]) => c.desc && (name !== "exit" || t.popup))
          .map(([name, c]) => [name, c.desc]);
        t.table(rows, true);
        t.blank();
        t.print(`Tip: ${isMac ? "⌘K" : "Ctrl+K"} opens the command palette; Ctrl+\` opens a terminal anywhere.`, "t-dim");
      },
    },
    exit: {
      desc: "close this terminal",
      run: (t) => {
        if (!t.popup) return t.print("logout? not today. Try: contact");
        t.print("logout");
        t.leave();
      },
    },
    whoami: { run: (t) => t.print("imad") },
    pwd: { run: (t) => t.print("/home/imad" + (t.cwd.length ? "/" + t.cwd.join("/") : "")) },
    date: { run: (t) => t.print(new Date().toString().replace(/ \(.+\)$/, "")) },
    echo: { run: (t, _, raw) => t.print(escapeHTML(raw.replace(/(["'])(.*?)\1/g, "$2"))) },
    history: { run: (t) => history.forEach((h, i) => t.print(`${String(i + 1).padStart(5)}  ${escapeHTML(h)}`)) },
    github: {
      run: (t) => {
        t.print("Opening github.com/imad-mahm ...");
        window.open(GITHUB, "_blank", "noopener");
      },
    },
    // the easter-egg keyword: `sudo` (or `sudo -l`) lists what imad may run, like the real thing.
    // deliberately missing from `help`
    sudo: {
      run: (t, args, raw) => {
        if (!args.length || raw === "-l" || raw === "--list") {
          eggsHinted = true; // seeing the list is discovering it
          t.print("User imad may run the following commands on beirut:");
          t.table(Object.entries(EGGS).map(([k, e]) => [`sudo ${escapeHTML(e.usage || k)}`, e.desc]), true);
          return;
        }
        if (/^rm\s+-(rf|fr)\b/.test(raw)) return EGGS.meltdown.run(t);
        const egg = EGGS[args[0].toLowerCase()];
        if (egg) return egg.run(t, args.slice(1), args.slice(1).join(" "));
        t.print("imad is not in the sudoers file.  This incident will be reported.");
      },
    },
    rm: {
      run: (t, args, raw) => {
        if (!args.filter((a) => !a.startsWith("-")).length) return t.print("rm: missing operand");
        if (/-(rf|fr)\b/.test(raw)) return t.print("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe (or ask sudo nicely)");
        t.print(`rm: cannot remove '${escapeHTML(args[args.length - 1] || "")}': Read-only file system`);
      },
    },
    snake: { run: (t) => EGGS.snake.run(t) },
    cowsay: { run: (t, args, raw) => EGGS.cowsay.run(t, args, raw) },
    fortune: { run: (t) => EGGS.fortune.run(t) },
    coffee: { run: (t) => EGGS.coffee.run(t) },
    vim: { run: (t) => EGGS.vim.run(t) },
  };
  // section names work as shortcuts for listing that folder
  Object.keys(SECTION_OF).forEach((name) => {
    commands[name] = { run: (t) => commands.ls.run(t, ["~/" + name]) };
  });
  ["pong", "hesoyam", "self-destruct"].forEach((k) => (commands[k] = { run: (t) => EGGS[k].run(t) }));
  commands.skills = commands.stack;
  commands.dir = { run: commands.ls.run };

  /* ---- easter eggs: one registry behind `sudo`, discovered by using any of them ---- */
  let eggsHinted = false;
  function discovered(t) {
    if (eggsHinted) return;
    eggsHinted = true;
    t.print("Found one. Type <b>sudo</b> on its own to see every easter egg.", "t-dim");
  }
  const EGGS = {
    snake: {
      desc: "Snake, right here in the terminal",
      run: (t) => {
        startSnake(t);
        discovered(t);
      },
    },
    fortune: {
      desc: "a developer one-liner",
      run: (t) => {
        t.print(escapeHTML(FORTUNES[Math.floor(Math.random() * FORTUNES.length)]));
        discovered(t);
      },
    },
    cowsay: {
      usage: "cowsay <text>",
      desc: "a cow repeats you",
      run: (t, _, raw) => {
        cowsay(t, raw || "moo. try: sudo");
        discovered(t);
      },
    },
    coffee: {
      desc: "brew a cup",
      run: (t) => {
        ["      ( (", "       ) )", "    ........", "    |      |]", "    \\      /", "     `----'", "", "Brewed. Back to work."].forEach((l) => t.print(escapeHTML(l) || ""));
        discovered(t);
      },
    },
    vim: {
      desc: "a real vim screen. Good luck getting out",
      run: (t) => startVim(t),
    },
    pong: {
      desc: "Pong, the grandfather of games",
      run: (t) => {
        startPong(t);
        discovered(t);
      },
    },
    hesoyam: {
      desc: "GTA San Andreas cheat code",
      run: (t) => {
        t.print("Cheat activated: health, armor and $250,000.", "t-green");
        discovered(t);
      },
    },
    "self-destruct": {
      desc: "the page falls apart, then recovers",
      run: (t) => {
        selfDestruct();
        discovered(t);
      },
    },
    meltdown: {
      usage: "rm -rf /",
      desc: "delete everything. What could go wrong?",
      run: (t) => meltdown(t),
    },
  };

  /* ---- easter-egg implementations ---- */
  const FORTUNES = [
    "There are two hard problems in computing: cache invalidation, naming things, and off-by-one errors.",
    "It works on my machine. Ship the machine.",
    "Code decides; the model only judges.",
    "A backtest that never loses money is lying to you.",
    "Test and measure before calling it done.",
    "The fastest code is the code that never runs.",
    "rm -rf node_modules && npm install: the oldest prayer.",
    "Every outage is a networking problem until proven otherwise. Then it's DNS.",
  ];

  function cowsay(t, msg) {
    const words = msg.slice(0, 160).split(/\s+/);
    const lines = [];
    let cur = "";
    words.forEach((w) => {
      if ((cur + " " + w).trim().length > 34) {
        lines.push(cur);
        cur = w;
      } else cur = (cur + " " + w).trim();
    });
    if (cur) lines.push(cur);
    const w = Math.max(...lines.map((l) => l.length));
    const body =
      lines.length === 1
        ? [`< ${lines[0]} >`]
        : lines.map((l, i) => (i === 0 ? "/ " : i === lines.length - 1 ? "\\ " : "| ") + l.padEnd(w) + (i === 0 ? " \\" : i === lines.length - 1 ? " /" : " |"));
    [" " + "_".repeat(w + 2), ...body, " " + "-".repeat(w + 2), "        \\   ^__^", "         \\  (oo)\\_______", "            (__)\\       )\\/\\", "                ||----w |", "                ||     ||"].forEach(
      (l) => t.print(escapeHTML(l))
    );
  }

  /* sudo rm -rf / : every file in ~ is "removed" (rm -v style), and each page section
     glitches out the moment its folder goes; then a kernel panic, a reboot through the
     same BIOS screen as the boot sequence, and everything comes back. */
  let melting = false;
  const RM_SECTIONS = { about: ["#about"], experience: ["#experience"], projects: ["#projects", "#graph"], stack: ["#stack"], contact: ["#contact"] };
  const PANIC = [
    "Kernel panic - not syncing: Attempted to kill init! exitcode=0x00000100",
    "CPU: 0 PID: 1 Comm: portfolio Not tainted 6.11.0-imad #1",
    "Hardware name: Beirut/LAU, BIOS IMAD-BIOS v26.11",
    "Call Trace:",
    " <TASK>",
    " dump_stack_lvl+0x48/0x70",
    " panic+0x343/0x370",
    " do_exit.cold+0x15/0x15",
    " do_group_exit+0x33/0xa0",
    " __x64_sys_exit_group+0x18/0x20",
    " </TASK>",
    "Kernel Offset: disabled",
    "---[ end Kernel panic - not syncing: Attempted to kill init! exitcode=0x00000100 ]---",
  ];

  function meltdown(t) {
    if (melting) return t.print("rm: cannot remove '/': Device or resource busy");
    if (reducedMotion) {
      t.print("rm: it is dangerous to operate recursively on '/'");
      t.print("Just kidding. Nothing was deleted.");
      return discovered(t);
    }
    melting = true;
    t.game = { key: (e) => e.key !== "Tab" && e.preventDefault() }; // reuse the game guards: Esc, Ctrl+L/C and typed commands are swallowed
    t.root.classList.add("is-busy"); // a running command has no prompt
    const lines = [];
    const walk = (node, path) =>
      Object.entries(node.children).forEach(([name, n]) => {
        const p = `${path}/${name}`;
        if (n.type === "dir") {
          walk(n, p);
          lines.push({ text: `removed directory '${p}'`, rm: path === "/home/imad" ? RM_SECTIONS[name] : null });
        } else lines.push({ text: `removed '${p}'` });
      });
    walk(FS, "/home/imad");
    lines.push(
      { text: "removed directory '/home/imad'" },
      { text: "removed '/etc/hostname'" },
      { text: "removed directory '/etc'", rm: [".statusbar"] },
      { text: "removed '/boot/vmlinuz-6.11.0-imad'" },
      { text: "removed directory '/boot'", rm: [".hero__title", ".hero__lead", ".hero__cta"] },
      { text: "removed directory '/usr'", rm: [".nav"] }
    );
    const removed = [];
    let i = 0;
    const step = () => {
      for (let n = 0; n < 2 && i < lines.length; n++, i++) {
        t.print(escapeHTML(lines[i].text));
        (lines[i].rm || []).forEach((sel) =>
          document.querySelectorAll(sel).forEach((el) => {
            el.classList.add("is-rm");
            removed.push(el);
          })
        );
      }
      if (i < lines.length) setTimeout(step, 26);
      else setTimeout(() => panic(t, removed), 650);
    };
    step();
  }

  function panic(t, removed) {
    const dlg = document.createElement("dialog");
    dlg.className = "panic";
    dlg.setAttribute("aria-label", "Kernel panic");
    const pre = document.createElement("pre");
    dlg.append(pre);
    document.body.append(dlg);
    dlg.addEventListener("cancel", (e) => e.preventDefault()); // no escaping a kernel panic
    dlg.showModal();
    let ts = 4.271828;
    const stamp = () => `[${(ts += 0.00002 + Math.random() * 0.00008).toFixed(6).padStart(12)}] `;
    let i = 0;
    const next = () => {
      pre.textContent += stamp() + PANIC[i++] + "\n";
      if (i < PANIC.length) return setTimeout(next, 40);
      setTimeout(() => {
        pre.textContent += "Rebooting in 3 seconds..\n";
        setTimeout(reboot, 1500);
      }, 900);
    };
    const ok = (s) => escapeHTML(s).replace(/OK$/, '<span class="b-ok">OK</span>').replace("[  OK  ]", '[  <span class="b-ok">OK</span>  ]');
    const BOOT = [
      '<span class="b-head">IMAD-BIOS v26.11</span>  Beirut, Lebanon',
      "",
      ok("Memory check: 46k lines of Python ........ OK"),
      ok("Restoring /home/imad from backup ......... OK"),
      ok("Mounting /home/imad ...................... OK"),
      "",
      ok("[  OK  ] Started ems-volunteer.service"),
      ok("[  OK  ] Reached target portfolio.target"),
    ];
    const reboot = () => {
      pre.innerHTML = "";
      let j = 0;
      const line = () => {
        pre.innerHTML += (j ? "\n" : "") + BOOT[j++];
        if (j < BOOT.length) return setTimeout(line, 110);
        setTimeout(() => {
          removed.forEach((el) => el.classList.remove("is-rm"));
          dlg.classList.add("is-off");
          setTimeout(() => {
            dlg.close();
            dlg.remove();
            melting = false;
            t.game = null;
            t.root.classList.remove("is-busy");
            t.print("Just kidding. Everything's backed up; nothing was deleted.");
            discovered(t);
            t.scroll();
            t.focus();
          }, 520);
        }, 450);
      };
      line();
    };
    next();
  }

  /* vim: takes over the terminal like the real alternate screen, with a splash,
     ~ filler lines, normal/insert/command modes, a ruler, and vim's own errors */
  function startVim(t) {
    const root = t.root;
    const body = root.querySelector(".terminal__body");
    const screen = document.createElement("div");
    screen.className = "t-vim";
    root.classList.add("in-vim");
    body.append(screen);
    body.scrollTop = 0;
    const buf = [""];
    let r = 0;
    let c = 0;
    let mode = "normal";
    let cmd = "";
    let msg = null;
    let dirty = false;
    let touched = false;
    let closed = false;
    const SPLASH = [
      "VIM - Vi IMproved",
      "",
      "version 9.1 · portfolio edition",
      "by Imad Mahmoud et al.",
      "",
      "type  :q<Enter>    to exit",
      "type  i            to start typing",
      "type  :q!<Enter>   to give up",
    ];
    const typeWidth = Math.max(...SPLASH.filter((l) => l.startsWith("type")).map((l) => l.length));

    function dims() {
      const cs = getComputedStyle(body);
      const lh = parseFloat(cs.lineHeight);
      const probe = document.createElement("span");
      probe.textContent = "0".repeat(20);
      screen.append(probe);
      const cw = probe.getBoundingClientRect().width / 20;
      probe.remove();
      const h = body.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const w = body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return { rows: Math.max(6, Math.floor(h / lh)), cols: Math.max(20, Math.floor(w / cw)) };
    }
    const lineHTML = (text, cursor) => {
      if (!cursor) return escapeHTML(text);
      return escapeHTML(text.slice(0, c)) + `<span class="t-cursor">${escapeHTML(text[c] || " ")}</span>` + escapeHTML(text.slice(c + 1));
    };
    function render() {
      if (closed) return; // quitting removes the screen; never redraw a detached one
      const { rows, cols } = dims();
      const textRows = rows - 1;
      const top = r >= textRows ? r - textRows + 1 : 0;
      const splashAt = Math.max(1, Math.floor((textRows - SPLASH.length) / 2));
      const out = [];
      for (let i = 0; i < textRows; i++) {
        const idx = top + i;
        if (idx < buf.length) {
          out.push(lineHTML(buf[idx], idx === r && mode !== "command"));
          continue;
        }
        let line = '<span class="t-blue">~</span>';
        const s = SPLASH[i - splashAt];
        // like real vim: title lines are centred one by one, the "type ..." lines as one aligned block
        const width = s && s.startsWith("type") ? typeWidth : s ? s.length : 0;
        if (!touched && s) line += " ".repeat(Math.max(1, Math.floor((cols - width) / 2) - 1)) + escapeHTML(s);
        out.push(line);
      }
      // bottom line: command line, message or mode on the left; cursor position on the right
      let left = "";
      let len = 0;
      if (mode === "command") {
        left = escapeHTML(cmd) + '<span class="t-cursor"> </span>';
        len = cmd.length + 1;
      } else if (msg) {
        left = msg.err ? `<span class="vim-err">${escapeHTML(msg.text)}</span>` : escapeHTML(msg.text);
        len = msg.text.length;
      } else if (mode === "insert") {
        left = "<b>-- INSERT --</b>";
        len = 12;
      }
      const empty = !touched && buf.length === 1 && !buf[0];
      const ruler = (empty ? "0,0-1" : `${r + 1},${buf[r].length ? c + 1 : "0-1"}`).padEnd(14) + "All";
      out.push(left + " ".repeat(Math.max(1, cols - len - ruler.length)) + ruler);
      screen.innerHTML = out.join("\n");
    }

    const clampC = () => {
      const max = mode === "insert" ? buf[r].length : Math.max(0, buf[r].length - 1);
      c = Math.max(0, Math.min(c, max));
    };
    function move(k) {
      const map = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
      if (mode === "normal") Object.assign(map, { h: [0, -1], l: [0, 1], k: [-1, 0], j: [1, 0] });
      const d = map[k];
      if (!d) return false;
      r = Math.max(0, Math.min(buf.length - 1, r + d[0]));
      c += d[1];
      return true;
    }
    function run(line) {
      const [name, ...rest] = line.split(/\s+/);
      const file = rest.join(" ");
      const err = (text) => (msg = { text, err: true });
      if (!line) return;
      if (/^\d+$/.test(line)) {
        r = Math.max(0, Math.min(buf.length - 1, +line - 1));
        return;
      }
      if (/^(q|quit|qa|qall|cq)!?$/.test(name)) {
        if (dirty && !name.endsWith("!") && name !== "cq") return err("E37: No write since last change (add ! to override)");
        return quit();
      }
      if (/^(w|write|wq|x|xit|exit)!?$/.test(name)) {
        const writes = /^(w|write|wq)!?$/.test(name) || dirty;
        if (writes && !file) return err("E32: No file name");
        if (writes) {
          msg = { text: `"${file}" [New] ${buf.length}L, ${buf.join("\n").length + 1}B written` };
          dirty = false;
        }
        if (!/^(w|write)!?$/.test(name)) {
          render();
          return setTimeout(quit, writes ? 450 : 0);
        }
        return;
      }
      if (/^h(elp)?$/.test(name)) return err("E149: Sorry, no help for portfolio");
      err(`E492: Not an editor command: ${line}`);
    }
    function key(e) {
      const k = e.key;
      if (k === "Unidentified" || k === "Process" || k === "Dead") return; // let touch keyboards use beforeinput
      if (e.ctrlKey || e.metaKey || e.altKey) return; // shortcuts (palette, etc.) still work
      if (k === "Tab" && mode !== "insert") return; // Tab keeps moving focus
      e.preventDefault();
      if (mode !== "command") msg = null;
      if (mode === "command") {
        if (k === "Enter") {
          const line = cmd.slice(1).trim();
          mode = "normal";
          cmd = "";
          run(line);
        } else if (k === "Escape") {
          mode = "normal";
          cmd = "";
        } else if (k === "Backspace") {
          if (cmd.length > 1) cmd = cmd.slice(0, -1);
          else {
            mode = "normal";
            cmd = "";
          }
        } else if (k.length === 1) cmd += k;
      } else if (mode === "insert") {
        if (k === "Escape") {
          mode = "normal";
          c -= 1;
        } else if (k === "Enter") {
          buf.splice(r + 1, 0, buf[r].slice(c));
          buf[r] = buf[r].slice(0, c);
          r++;
          c = 0;
          dirty = true;
        } else if (k === "Backspace") {
          if (c > 0) {
            buf[r] = buf[r].slice(0, c - 1) + buf[r].slice(c);
            c--;
            dirty = true;
          } else if (r > 0) {
            c = buf[r - 1].length;
            buf[r - 1] += buf[r];
            buf.splice(r, 1);
            r--;
            dirty = true;
          }
        } else if (move(k)) {
          // moved
        } else if (k === "Tab" || k.length === 1) {
          const ins = k === "Tab" ? "  " : k;
          buf[r] = buf[r].slice(0, c) + ins + buf[r].slice(c);
          c += ins.length;
          dirty = true;
        }
      } else {
        if (k === ":") {
          mode = "command";
          cmd = ":";
        } else if (k === "i" || k === "a" || k === "A" || k === "I") {
          if (k === "a") c = Math.min(c + 1, buf[r].length);
          if (k === "A") c = buf[r].length;
          if (k === "I") c = 0;
          mode = "insert";
          touched = true;
        } else if (k === "o" || k === "O") {
          if (k === "o") r++;
          buf.splice(r, 0, "");
          c = 0;
          mode = "insert";
          touched = dirty = true;
        } else if (k === "x" && buf[r].length) {
          buf[r] = buf[r].slice(0, c) + buf[r].slice(c + 1);
          dirty = true;
        } else if (k === "0") c = 0;
        else if (k === "$") c = buf[r].length;
        else if (k === "G") r = buf.length - 1;
        else move(k);
      }
      clampC();
      render();
    }
    function quit() {
      if (closed) return;
      closed = true;
      screen.remove();
      root.classList.remove("in-vim");
      window.removeEventListener("resize", render);
      t.game = null;
      discovered(t);
      t.scroll();
      t.focus();
    }
    t.game = { key, text: (ch) => key({ key: ch, preventDefault() {} }) };
    window.addEventListener("resize", render);
    render();
    t.focus();
  }

  function startSnake(t) {
    const W = 28;
    const H = 12;
    let snake = [{ x: 8, y: 6 }, { x: 7, y: 6 }, { x: 6, y: 6 }];
    let dir = { x: 1, y: 0 };
    let next = dir;
    const spawn = () => {
      let f;
      do f = { x: Math.floor(Math.random() * W), y: Math.floor(Math.random() * H) };
      while (snake.some((c) => c.x === f.x && c.y === f.y));
      return f;
    };
    let food = spawn();
    let score = 0;
    let best = 0;
    try {
      best = +localStorage.getItem("snake-best") || 0;
    } catch (_) {}
    const touch = window.matchMedia("(pointer: coarse)").matches;
    t.print(`snake: ${touch ? "swipe on the board" : "arrow keys or WASD"} to steer, ${touch ? "tap the board twice" : "q or Esc"} to quit`, "t-dim");
    t.root.classList.add("is-busy");
    const board = t.print("", "t-snake");
    const status = t.print("", "t-dim");

    function render() {
      const rows = [];
      rows.push("┌" + "─".repeat(W) + "┐");
      for (let y = 0; y < H; y++) {
        let row = "│";
        for (let x = 0; x < W; x++) {
          const i = snake.findIndex((c) => c.x === x && c.y === y);
          if (i === 0) row += '<b class="t-green">@</b>';
          else if (i > 0) row += '<span class="t-green">o</span>';
          else if (food.x === x && food.y === y) row += '<b class="t-yellow">*</b>';
          else row += " ";
        }
        rows.push(row + "│");
      }
      rows.push("└" + "─".repeat(W) + "┘");
      board.innerHTML = rows.join("\n");
      status.textContent = `score: ${score}   best: ${Math.max(best, score)}`;
      t.scroll();
    }

    function end(reason) {
      clearInterval(loop);
      t.game = null;
      t.root.classList.remove("is-busy");
      if (score > best) {
        try {
          localStorage.setItem("snake-best", String(score));
        } catch (_) {}
      }
      t.print(`${reason} Final score: ${score}${score > best ? " (new best!)" : ""}`);
      t.scroll();
    }

    function step() {
      dir = next;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= W || head.y >= H || snake.some((c) => c.x === head.x && c.y === head.y)) {
        render();
        return end("Game over.");
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score++;
        food = spawn();
      } else snake.pop();
      render();
    }

    const turn = (d) => {
      if (d.x !== -dir.x || d.y !== -dir.y) next = d;
    };
    const KEYS = {
      ArrowUp: { x: 0, y: -1 }, w: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 }, d: { x: 1, y: 0 },
    };
    const game = {
      key(e) {
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (KEYS[k]) {
          e.preventDefault();
          turn(KEYS[k]);
        } else if (k === "q" || k === "Escape") {
          e.preventDefault();
          end("Quit.");
        } else if (k !== "Tab") e.preventDefault();
      },
    };
    t.game = game;
    let start = null;
    let lastTap = 0;
    board.addEventListener("pointerdown", (e) => (start = { x: e.clientX, y: e.clientY }));
    board.addEventListener("pointerup", (e) => {
      if (!start || t.game !== game) return; // an old board in the scrollback must not end the current game
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) {
        if (Date.now() - lastTap < 350) end("Quit.");
        lastTap = Date.now();
      } else if (Math.abs(dx) > Math.abs(dy)) turn({ x: Math.sign(dx), y: 0 });
      else turn({ x: 0, y: Math.sign(dy) });
      start = null;
    });
    render();
    const loop = setInterval(() => t.game && step(), 130);
  }

  /* pong: you (left, W/S or arrows, or drag on touch) vs a fallible CPU; first to 5 */
  function startPong(t) {
    const W = 40;
    const H = 12;
    const PH = 3;
    let me = 4;
    let cpu = 4;
    let bx = W / 2;
    let by = H / 2;
    let vx = 1;
    let vy = 1;
    const score = [0, 0];
    t.print("pong: W/S or arrow keys to move (or drag on the board), q or Esc to quit. First to 5.", "t-dim");
    t.root.classList.add("is-busy");
    const board = t.print("", "t-snake");
    const clamp = (v) => Math.max(0, Math.min(H - PH, v));
    function render() {
      const rows = [`${score[0]}  :  ${score[1]}`.padStart(W / 2 + 4), "┌" + "─".repeat(W) + "┐"];
      for (let y = 0; y < H; y++) {
        let row = "│";
        for (let x = 0; x < W; x++) {
          if (x === Math.round(bx) && y === Math.round(by)) row += "●";
          else if (x === 1 && y >= me && y < me + PH) row += "█";
          else if (x === W - 2 && y >= cpu && y < cpu + PH) row += "█";
          else row += x === W / 2 && y % 2 ? "┊" : " ";
        }
        rows.push(row + "│");
      }
      rows.push("└" + "─".repeat(W) + "┘");
      board.textContent = rows.join("\n");
    }
    function end(msg) {
      clearInterval(loop);
      t.game = null;
      t.root.classList.remove("is-busy");
      t.print(`${msg} ${score[0]}-${score[1]}`);
      t.scroll();
    }
    function point(who) {
      score[who]++;
      if (score[who] === 5) return end(who ? "CPU wins." : "You win.");
      bx = W / 2;
      by = H / 2;
      vx = who ? 1 : -1; // serve to whoever just scored
      vy = Math.random() < 0.5 ? 1 : -1;
    }
    function step() {
      // the CPU is deliberately a little slow, so it can be beaten
      if (Math.random() < 0.7) cpu = clamp(cpu + Math.sign(by - (cpu + 1)));
      by += vy;
      if (by < 0 || by > H - 1) {
        vy = -vy;
        by = Math.max(0, Math.min(H - 1, by));
      }
      bx += vx;
      const y = Math.round(by);
      if (bx <= 2 && vx < 0 && y >= me && y < me + PH) vx = 1;
      else if (bx >= W - 3 && vx > 0 && y >= cpu && y < cpu + PH) vx = -1;
      else if (bx < 0) point(1);
      else if (bx > W - 1) point(0);
      if (t.game) render();
    }
    t.game = {
      key(e) {
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (k === "w" || k === "ArrowUp") me = clamp(me - 1);
        else if (k === "s" || k === "ArrowDown") me = clamp(me + 1);
        else if (k === "q" || k === "Escape") end("Quit.");
        else if (k === "Tab") return;
        e.preventDefault();
        if (t.game) render();
      },
    };
    board.addEventListener("pointermove", (e) => {
      if (!t.game || !e.buttons) return;
      const r = board.getBoundingClientRect();
      me = clamp(Math.round(((e.clientY - r.top) / r.height) * (H + 3)) - 3);
    });
    render();
    const loop = setInterval(() => t.game && step(), 90);
  }

  /* ---- one terminal instance bound to a .terminal element ---- */
  function createTerminal(root, { intro = false, popup = false, onLeave } = {}) {
    const q = (sel) => root.querySelector(sel);
    const body = q(".terminal__body");
    const out = q(".t-out");
    const form = q(".terminal__input");
    const input = q(".t-input");
    const before = q(".t-before");
    const cursor = q(".t-cursor");
    const after = q(".t-after");
    const status = q(".t-status");
    const label = q(".terminal__input .t-ps");
    const title = q(".window__title");
    let histIdx = history.length;

    const t = {
      popup,
      cwd: [],
      print(html = "", cls = "") {
        const div = document.createElement("div");
        div.className = `line ${cls}`.trim();
        div.innerHTML = html || "&nbsp;"; // empty lines keep their height
        out.append(div);
        scroll();
        return div;
      },
      blank() {
        return t.print("");
      },
      // two-column output that wraps inside the right column, like a CLI help table
      table(rows, indent = false) {
        const cells = rows.map(([k, v]) => `<span class="t-key">${k}</span><span>${v}</span>`).join("");
        return t.print(cells, "t-table" + (indent ? " t-indent" : ""));
      },
      clear() {
        out.innerHTML = "";
      },
      setCwd(path) {
        t.cwd = path;
        label.innerHTML = promptHTML();
        title.textContent = `imad@beirut: ${pathLabel(path)}`;
      },
      // leave the terminal (popup closes), then run an optional follow-up
      leave(then) {
        if (popup && onLeave) onLeave();
        if (then) setTimeout(then, popup ? 60 : 0);
      },
      focus() {
        input.focus({ preventScroll: true });
      },
    };

    const scroll = () => (body.scrollTop = body.scrollHeight);
    const promptHTML = () => `<b class="t-green">imad@beirut</b>:<b class="t-blue">${escapeHTML(pathLabel(t.cwd))}</b>$ `;
    const printCmd = (cmd) => t.print(`<span class="t-ps">${promptHTML()}</span>${escapeHTML(cmd)}`);

    // screen readers hear each command's output, never the typed intro
    function announce(fromIndex) {
      const msg = [...out.children]
        .slice(fromIndex)
        .map((el) => el.textContent.trim())
        .filter(Boolean)
        .join(". ");
      status.textContent = msg.length > 400 ? msg.slice(0, 400) + "…" : msg;
    }

    function exec(raw) {
      const start = out.children.length + 1; // skip the echoed command line
      const line = raw.trim();
      printCmd(raw);
      if (line) {
        history.push(line);
        const [name, ...args] = line.split(/\s+/);
        const cmd = commands[name];
        if (!cmd) t.print(`bash: ${escapeHTML(name)}: command not found`);
        else cmd.run(t, args, line.slice(name.length).trim());
      }
      histIdx = history.length;
      announce(start);
    }

    /* block cursor: mirror the hidden input's text around a cursor cell */
    function renderInput() {
      const v = input.value;
      const pos = input.selectionStart ?? v.length;
      before.textContent = v.slice(0, pos);
      cursor.textContent = v[pos] || " ";
      after.textContent = v.slice(pos + 1);
    }
    ["input", "keyup", "click", "focus", "select"].forEach((ev) => input.addEventListener(ev, renderInput));
    input.addEventListener("focus", () => {
      root.classList.add("is-focused");
      histIdx = history.length;
    });
    input.addEventListener("blur", () => root.classList.remove("is-focused"));

    /* tab completion: commands for the first word, paths after that */
    function complete() {
      const v = input.value;
      const words = v.trimStart().split(/\s+/);
      const word = words[words.length - 1];
      let matches;
      let base = "";
      if (words.length === 1) {
        if (!word) return false;
        matches = Object.keys(commands).filter((c) => c.startsWith(word)).map((c) => ({ name: c, dir: false, cmd: true }));
      } else {
        if (word === "~") {
          input.value = v + "/";
          return true;
        }
        const slash = word.lastIndexOf("/");
        base = slash >= 0 ? word.slice(0, slash + 1) : "";
        const prefix = word.slice(slash + 1);
        const r = resolve(t.cwd, base || "");
        if (!r || r.denied || r.node.type !== "dir") return false;
        matches = Object.entries(r.node.children)
          .filter(([name]) => name.startsWith(prefix))
          .map(([name, n]) => ({ name, dir: n.type === "dir" }));
      }
      if (!matches.length) return false;
      const head = v.slice(0, v.length - word.length);
      if (matches.length === 1) {
        const m = matches[0];
        if (m.cmd && m.name === word) return false;
        input.value = head + base + m.name + (m.dir ? "/" : " ");
        return true;
      }
      // several matches: extend to their common prefix, then list them like bash
      let common = matches[0].name;
      matches.forEach((m) => {
        while (!m.name.startsWith(common)) common = common.slice(0, -1);
      });
      const current = word.slice(base.length);
      if (common.length > current.length) {
        input.value = head + base + common;
      } else {
        printCmd(v);
        t.print(matches.map((m) => `<span>${m.dir ? `<b class="t-blue">${m.name}/</b>` : m.name}</span>`).join(""), "t-ls");
      }
      return true;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (t.game || melting) return;
      const v = input.value;
      input.value = "";
      renderInput();
      exec(v);
    });
    input.addEventListener("beforeinput", (e) => {
      if (!t.game || !t.game.text) return;
      e.preventDefault();
      if (e.inputType === "insertText" && e.data) [...e.data].forEach((ch) => t.game.text(ch));
      else if (e.inputType === "deleteContentBackward") t.game.key({ key: "Backspace", preventDefault() {} });
    });
    input.addEventListener("keydown", (e) => {
      if (t.game) {
        t.game.key(e);
        return;
      }
      if (e.key === "ArrowUp" && history.length) {
        e.preventDefault();
        histIdx = Math.max(0, histIdx - 1);
        input.value = history[histIdx];
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        histIdx = Math.min(history.length, histIdx + 1);
        input.value = history[histIdx] || "";
      } else if (e.key === "Tab" && !e.shiftKey) {
        // complete like a shell, but only when there is something to complete,
        // so an empty prompt never traps keyboard focus
        if (input.value.trim()) {
          e.preventDefault();
          complete();
        }
      } else if (e.key === "Escape" && !popup) {
        input.blur();
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        t.clear();
      } else if (e.key === "c" && e.ctrlKey && !input.value.slice(input.selectionStart, input.selectionEnd)) {
        e.preventDefault();
        printCmd(input.value + "^C");
        input.value = "";
      }
      // the caret moves after the browser's default action, so re-render on the next tick
      setTimeout(() => {
        renderInput();
        scroll();
      });
    });

    /* intro (hero only): type `neofetch` like a person would */
    let wake = null;
    const sleep = (ms) =>
      new Promise((r) => {
        const id = setTimeout(r, ms);
        wake = () => {
          clearTimeout(id);
          r();
        };
      });
    let introDone = !intro;
    let skipIntro = false;
    let focusAfterIntro = false;

    async function typeCmd(cmd) {
      const div = t.print(`<span class="t-ps">${promptHTML()}</span><span class="t-typed"></span><span class="t-cursor t-cursor--live"> </span>`);
      const typed = div.querySelector(".t-typed");
      await sleep(600);
      for (const ch of cmd) {
        if (skipIntro) break;
        typed.textContent += ch;
        await sleep(55 + Math.random() * 70);
      }
      typed.textContent = cmd;
      if (!skipIntro) await sleep(350);
      div.querySelector(".t-cursor").remove();
    }

    function loginLine() {
      const d = new Date();
      t.print(`Last login: ${d.toDateString().slice(0, 10)} ${d.toTimeString().slice(0, 8)} on ttys00${popup ? 2 : 1}`);
    }

    async function runIntro() {
      loginLine();
      if (!skipIntro && !reducedMotion) await typeCmd("neofetch");
      else printCmd("neofetch");
      commands.neofetch.run(t);
      t.blank();
      t.print(`Type <b>help</b> for commands, or <b>ls</b> to look around.`, "t-dim");
      introDone = true;
      form.classList.remove("is-pending");
      renderInput();
      scroll();
      if (focusAfterIntro) t.focus();
    }

    function finishIntroNow(focus = true) {
      if (introDone) return focus && t.focus();
      skipIntro = true;
      focusAfterIntro = focus;
      wake?.();
    }

    if (intro) {
      // the live prompt collapses while the intro types (so only one prompt shows),
      // but stays focusable: keyboard users who tab in skip straight to the end
      form.classList.add("is-pending");
      input.addEventListener("focus", () => {
        if (!introDone) finishIntroNow();
      });
      bootDone.then(() =>
        new IntersectionObserver((entries, obs) => {
          if (entries[0].isIntersecting) {
            obs.disconnect();
            runIntro();
          }
        }, { threshold: 0.3 }).observe(root)
      );
    } else {
      loginLine();
      t.print(`Type <b>help</b> for commands, or <b>ls</b> to look around. <b>exit</b> or Esc closes this window.`, "t-dim");
    }

    body.addEventListener("click", () => {
      if (!window.getSelection().toString()) finishIntroNow();
    });

    // type a command visibly, then run it (queued, so calls never interleave)
    let queue = Promise.resolve();
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    t.typeRun = (cmd) =>
      (queue = queue.then(async () => {
        if (t.game) return;
        input.value = "";
        for (const ch of cmd) {
          input.value += ch;
          renderInput();
          if (!reducedMotion) await wait(22);
        }
        if (!reducedMotion) await wait(160);
        input.value = "";
        renderInput();
        exec(cmd);
      }));
    t.scroll = scroll;
    t.root = root;

    t.setCwd([]);
    renderInput();
    return t;
  }

  createTerminal($("#terminal"), { intro: true });

  /* ---- popup terminal (palette → Open terminal, or Ctrl+`) ---- */
  const termDialog = $("#term-dialog");
  const closeTerminal = () => termDialog.open && termDialog.close();
  const popTerm = createTerminal($("#terminal-pop"), { popup: true, onLeave: closeTerminal });
  function openTerminal() {
    if (termDialog.open) return popTerm.focus();
    termDialog.showModal();
    popTerm.focus();
  }
  $("#term-close").addEventListener("click", closeTerminal);
  termDialog.addEventListener("cancel", (e) => {
    if (popTerm.game) e.preventDefault();
  });
  termDialog.addEventListener("click", (e) => e.target === termDialog && closeTerminal());

  /* ==========================================================
     Command palette (⌘K)
     ========================================================== */
  const palette = $("#palette");
  const pInput = $("#palette-input");
  const pList = $("#palette-list");

  const ICON = {
    go: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
    download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>',
    theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
    external: '<path d="M7 17 17 7M8 7h9v9"/>',
  };
  const icon = (name) => `<svg class="pi-icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

  const actions = [
    { group: "Navigate", icon: "go", label: "Go to About", run: () => goTo("about") },
    { group: "Navigate", icon: "go", label: "Go to Experience", run: () => goTo("experience") },
    { group: "Navigate", icon: "go", label: "Go to Projects", run: () => goTo("projects") },
    { group: "Navigate", icon: "go", label: "Go to Graph", keywords: "connections entities how it connects", run: () => goTo("graph") },
    { group: "Navigate", icon: "go", label: "Go to Stack", run: () => goTo("stack") },
    { group: "Navigate", icon: "go", label: "Go to Contact", run: () => goTo("contact") },
    { group: "Actions", icon: "copy", label: "Copy email address", hint: EMAIL, keywords: "contact mail", run: () => copy(EMAIL, "Email copied") },
    { group: "Actions", icon: "download", label: "Download résumé", hint: "PDF", keywords: "cv resume pdf", run: downloadResume },
    { group: "Actions", icon: "theme", label: "Toggle theme", run: switchTheme },
    {
      group: "Actions",
      icon: "terminal",
      label: "Play snake",
      keywords: "game easter egg",
      run: () => {
        openTerminal();
        popTerm.typeRun("sudo snake");
      },
    },
    {
      group: "Actions",
      icon: "terminal",
      label: "Open terminal",
      hint: "Ctrl `",
      keywords: "shell console bash",
      run: openTerminal,
    },
    { group: "Links", icon: "external", label: "GitHub", hint: "imad-mahm", run: () => window.open(GITHUB, "_blank", "noopener") },
    { group: "Links", icon: "external", label: "L.O.V.E. America Foundation site", run: () => window.open("https://new.loveamericafoundation.org", "_blank", "noopener") },
    { group: "Links", icon: "external", label: "Shop Lebanese (live)", run: () => window.open("https://imad-mahm.github.io/shop-lebanese/", "_blank", "noopener") },
    { group: "Links", icon: "external", label: "TopNote download", keywords: "spotify lyrics", run: () => window.open("https://github.com/imad-mahm/TopNote/releases/latest", "_blank", "noopener") },
    { group: "Links", icon: "external", label: "View legacy portfolio", run: () => (location.href = "legacy/index.html") },
  ];

  let filtered = actions;
  let sel = 0;

  /* ---- full-page search: every block of text in the main sections is searchable ---- */
  const SEARCHABLE = "p, li, h2, h3, h4, dt, dd, th, td, figcaption, summary";
  let pageIndex = null;
  function buildIndex() {
    pageIndex = [];
    $$("main section[id]").forEach((sec) => {
      const where = (sec.querySelector("h2")?.textContent || sec.id).trim();
      $$(SEARCHABLE, sec).forEach((el) => {
        if (el.closest(".terminal, .graph__panel, .tags, [aria-hidden='true']") || el.querySelector(SEARCHABLE)) return; // leaf blocks only
        const text = el.textContent.replace(/\s+/g, " ").trim();
        if (text.length < 3) return;
        const hidden = !el.getClientRects().length;
        if (hidden && !el.closest("details")) return; // filtered out or display:none: nothing to scroll to
        pageIndex.push({ el, text, where, flat: [...text].map((c) => (norm(c).length === 1 ? norm(c) : c.toLowerCase())).join("") });
      });
    });
  }
  function jumpTo(el) {
    el.closest("details")?.setAttribute("open", "");
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
    el.classList.remove("search-hit");
    void el.offsetWidth;
    el.classList.add("search-hit");
    setTimeout(() => el.classList.remove("search-hit"), 2400);
  }
  function searchPage(q) {
    if (q.length < 2) return [];
    if (!pageIndex) buildIndex();
    const out = [];
    for (const b of pageIndex) {
      const at = b.flat.indexOf(q);
      if (at < 0) continue;
      const wordStart = at === 0 || /\W/.test(b.flat[at - 1]);
      const from = Math.max(0, at - 28);
      const snippet = (from ? "…" : "") + b.text.slice(from, from + 90) + (from + 90 < b.text.length ? "…" : "");
      out.push({ group: "On this page", icon: "go", label: snippet, hint: b.where, s: wordStart ? 1.5 : 2.5, run: () => jumpTo(b.el) });
    }
    return out.sort((x, y) => x.s - y.s).slice(0, 12);
  }

  // scoring: prefix > word-start > substring > subsequence (accent-insensitive)
  const norm = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function score(q, a) {
    const label = norm(a.label);
    const all = norm(`${a.label} ${a.group} ${a.hint || ""} ${a.keywords || ""}`);
    if (label.startsWith(q)) return 0;
    if (new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(all)) return 1;
    if (all.includes(q)) return 2;
    let i = 0;
    for (const ch of label) if (ch === q[i]) i++;
    return i === q.length ? 3 : -1;
  }

  function renderPalette() {
    const q = norm(pInput.value.trim());
    filtered = q
      ? [
          ...actions.map((a, idx) => ({ a, s: score(q, a), idx })).filter((r) => r.s >= 0),
          ...searchPage(q).map((a, idx) => ({ a, s: a.s, idx: 1000 + idx })),
        ]
          .sort((x, y) => x.s - y.s || x.idx - y.idx)
          .map((r) => r.a)
      : actions;
    sel = Math.min(sel, Math.max(0, filtered.length - 1));
    if (!filtered.length) {
      pList.innerHTML = `<li class="palette__empty">No results for “${escapeHTML(pInput.value.trim())}”</li>`;
      pInput.removeAttribute("aria-activedescendant");
      return;
    }
    let html = "";
    let lastGroup = "";
    filtered.forEach((a, i) => {
      // group headers only for the unfiltered list; results are ranked flat
      if (!q && a.group !== lastGroup) {
        html += `<li class="palette__group" role="presentation">${a.group}</li>`;
        lastGroup = a.group;
      }
      html += `<li class="palette__item" role="option" id="pi-${i}" data-i="${i}" aria-selected="${i === sel}">
        ${icon(a.icon)}<span class="pi-label">${escapeHTML(a.label)}</span>
        ${a.hint ? `<span class="pi-hint">${escapeHTML(a.hint)}</span>` : ""}</li>`;
    });
    pList.innerHTML = html;
    pInput.setAttribute("aria-activedescendant", `pi-${sel}`);
  }

  function setSel(i) {
    sel = (i + filtered.length) % filtered.length;
    $$(".palette__item", pList).forEach((el) => el.setAttribute("aria-selected", String(+el.dataset.i === sel)));
    pInput.setAttribute("aria-activedescendant", `pi-${sel}`);
    $(`#pi-${sel}`)?.scrollIntoView({ block: "nearest" });
  }

  function runSel(i = sel) {
    const a = filtered[i];
    if (!a) return;
    palette.close();
    requestAnimationFrame(() => {
      if (a.run !== openTerminal) closeTerminal();
      a.run();
    });
  }

  function openPalette() {
    if (palette.open) return;
    pInput.value = "";
    sel = 0;
    pageIndex = null; // rebuilt on the first query, so it reflects filters and open sections
    renderPalette();
    palette.showModal();
    pInput.focus();
  }

  $("#palette-open").addEventListener("click", openPalette);
  pInput.addEventListener("input", () => {
    sel = 0;
    renderPalette();
  });
  pInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel(sel + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel(sel - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      runSel();
    }
  });
  pList.addEventListener("click", (e) => {
    const item = e.target.closest(".palette__item");
    if (item) runSel(+item.dataset.i);
  });
  pList.addEventListener("pointermove", (e) => {
    const item = e.target.closest(".palette__item");
    if (item && +item.dataset.i !== sel) setSel(+item.dataset.i);
  });
  palette.addEventListener("click", (e) => e.target === palette && palette.close());

  document.addEventListener("keydown", (e) => {
    if (melting) return; // no escaping a kernel panic
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    if (e.ctrlKey && (e.key === "`" || e.code === "Backquote")) {
      e.preventDefault();
      if (palette.open) palette.close();
      termDialog.open ? closeTerminal() : openTerminal();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      palette.open ? palette.close() : openPalette();
    } else if (e.key === "/" && !typing && !palette.open) {
      e.preventDefault();
      openPalette();
    }
  });

  /* ==========================================================
     Right-click menu: shortcuts plus easter eggs (Shift+right-click keeps the browser's)
     ========================================================== */
  const ctxMenu = document.createElement("div");
  ctxMenu.className = "ctx";
  ctxMenu.setAttribute("role", "menu");
  ctxMenu.hidden = true;
  document.body.append(ctxMenu);
  const egg = (cmd) => () => {
    openTerminal();
    popTerm.typeRun(cmd);
  };
  const CTX = [
    ["Open terminal", openTerminal, "Ctrl+`"],
    ["Command palette", () => openPalette(), isMac ? "⌘K" : "Ctrl+K"],
    ["Toggle theme", switchTheme],
    ["Back to top", () => goTo("top")],
    null,
    ["Download résumé", downloadResume],
    ["Copy email", () => copy(EMAIL, "Email copied")],
    ["Copy page link", () => copy(location.href.split("#")[0], "Link copied")],
    ["Open GitHub", () => window.open(GITHUB, "_blank", "noopener")],
    null,
    ["View source", () => document.body.classList.toggle("xray")],
    ["CRT mode", () => document.documentElement.classList.toggle("crt")],
    ["uptime", () => toast(`up ${Math.max(1, Math.round(performance.now() / 6e4))} min, 1 user, load average: ${(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 2).toFixed(2)}`)],
    // hidden: five right-clicks, or the Konami code anywhere on the page (unlocks the game items)
    ["Rest at a bench", () => Secrets.bench(), "Hallownest", true],
    ["You died", () => Secrets.souls(), "Lordran", true],
    ["Wasted", () => Secrets.wasted(), "Los Santos", true],
    ["Vice City", () => Secrets.vice(), "Leonida", true],
    ["Style meter", () => toast(Secrets.styleMeter() ? "Style meter on. Esc to stop." : "Style meter off."), "ULTRAKILL", true],
  ];
  let rightClicks = 0;
  let opener = null; // where focus returns when Escape closes the menu
  const KONAMI = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";
  const unlock = () => ctxMenu.querySelectorAll("button[hidden]").forEach((b) => (b.hidden = false));
  const ctxItems = () => [...ctxMenu.querySelectorAll("button:not([hidden])")];
  const closeCtx = () => {
    ctxMenu.hidden = true;
  };

  // sections slide down and fade one by one, then come back
  let destructing = false;
  function selfDestruct() {
    if (melting || destructing) return;
    if (reducedMotion) return toast("Nice try.");
    destructing = true;
    const secs = $$("main > section, #nav");
    secs.forEach((el, n) => {
      el.style.setProperty("--i", n);
      el.classList.add("is-fall");
    });
    setTimeout(() => {
      secs.forEach((el) => el.classList.remove("is-fall"));
      destructing = false;
      toast("Just kidding.");
    }, 2200);
  }
  CTX.forEach((it) => {
    if (!it) return ctxMenu.append(Object.assign(document.createElement("hr"), { role: "separator" }));
    const b = document.createElement("button");
    b.type = "button";
    b.role = "menuitem";
    b.hidden = !!it[3];
    b.innerHTML = `<span>${it[0]}</span>${it[2] ? `<kbd>${it[2]}</kbd>` : ""}`;
    b.addEventListener("click", () => {
      closeCtx();
      opener?.focus?.({ preventScroll: true });
      it[1]();
    });
    ctxMenu.append(b);
  });
  document.addEventListener("contextmenu", (e) => {
    if (ctxMenu.contains(e.target)) return e.preventDefault(), toast("Recursion detected. Stack overflow avoided.");
    // touch long-press keeps the native menu; open dialogs sit above this menu, so they keep it too
    if (e.shiftKey || e.pointerType === "touch" || matchMedia("(hover: none)").matches || e.target.closest("input, textarea, a, dialog[open]")) return closeCtx();
    e.preventDefault();
    opener = document.activeElement;
    $("#psst")?.remove();
    if (++rightClicks === 5) unlock();
    // context-aware first item: what was clicked decides it
    ctxMenu.querySelector(".ctx-here")?.remove();
    const card = e.target.closest("#projects .project[data-slug]");
    const sec = e.target.closest("section[id]");
    const folder = sec && Object.keys(SECTION_OF).find((k) => SECTION_OF[k] === sec.id);
    const here = card ? [`cat ${card.dataset.slug}/README.md`, () => openProject(card.dataset.slug)] : folder ? [`ls ~/${folder}`, egg(`ls ~/${folder}`)] : null;
    if (here) {
      const b = document.createElement("button");
      b.type = "button";
      b.role = "menuitem";
      b.className = "ctx-here";
      b.innerHTML = `<span>${here[0]}</span><kbd>here</kbd>`;
      b.addEventListener("click", () => {
        closeCtx();
        opener?.focus?.({ preventScroll: true });
        here[1]();
      });
      ctxMenu.prepend(b);
    }
    ctxMenu.hidden = false;
    ctxMenu.style.left = Math.max(8, Math.min(e.clientX, innerWidth - ctxMenu.offsetWidth - 8)) + "px";
    ctxMenu.style.top = Math.max(8, Math.min(e.clientY, innerHeight - ctxMenu.offsetHeight - 8)) + "px";
    ctxItems()[0].focus({ preventScroll: true });
  });
  document.addEventListener("pointerdown", (e) => ctxMenu.contains(e.target) || closeCtx());
  addEventListener("scroll", closeCtx, { passive: true });
  addEventListener("blur", closeCtx);
  let keys = [];
  document.addEventListener("keydown", (e) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    keys = [...keys, e.key.toLowerCase()].slice(-10);
    if (keys.join() === KONAMI) {
      unlock();
      toast("+30 lives. Hidden items unlocked.");
    }
  });
  ctxMenu.addEventListener("keydown", (e) => {
    const items = ctxItems();
    const i = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      closeCtx();
      opener?.focus?.({ preventScroll: true });
    }
    else if (e.key === "ArrowDown") items[(i + 1) % items.length].focus();
    else if (e.key === "ArrowUp") items[(i - 1 + items.length) % items.length].focus();
    else return;
    e.preventDefault();
  });

  /* ==========================================================
     Hover tooltip shared by stack tokens and the language bar
     ========================================================== */
  const tip = document.createElement("div");
  tip.className = "tok-tip";
  tip.setAttribute("role", "tooltip");
  tip.id = "tok-tip";
  document.body.append(tip);
  function showTip(el, html) {
    tip.innerHTML = html;
    tip.classList.add("is-on");
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
    tip.style.top = r.top - tip.offsetHeight - 8 + "px";
  }
  const hideTip = () => tip.classList.remove("is-on");
  window.addEventListener("scroll", hideTip, { passive: true });

  /* ==========================================================
     stack.json ↔ projects: hover a tool to see where it was used,
     click it to filter the projects
     ========================================================== */
  $$(".stack .sx-s").forEach((el) => {
    const name = el.textContent.replace(/^"|"$/g, "");
    const uses = toolUse[name];
    const ctxs = Object.entries(D.stackContexts || {}).filter(([, tools]) => tools.includes(name)).map(([k]) => D.contexts[k]);
    if (!uses && !ctxs.length) return;
    const where = [uses && `used in ${uses.map((u) => u.title).join(", ")}`, ctxs.length && `used at ${ctxs.map((c) => c.label).join(", ")}`].filter(Boolean);
    const act = () => {
      hideTip();
      if (uses) return filterByTool(name);
      const commit = $$(".gitlog > .commit")[ctxs[0].commit];
      const d = commit?.querySelector("details");
      if (d) d.open = true;
      commit?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    };
    el.classList.add("tok");
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-describedby", "tok-tip");
    el.setAttribute("aria-label", `${name}: ${where.join("; ")}. Press Enter to ${uses ? "show these projects" : "read about it"}.`);
    const show = () => showTip(el, `<b>${escapeHTML(name)}</b> · ${escapeHTML(where.join(" · "))}<span class="tok-tip__hint">click to ${uses ? "filter projects" : "read about it"}</span>`);
    el.addEventListener("mouseenter", show);
    el.addEventListener("focus", show);
    el.addEventListener("mouseleave", hideTip);
    el.addEventListener("blur", hideTip);
    el.addEventListener("click", act);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        act();
      }
    });
  });

  /* ==========================================================
     "open" on every project card: runs cd + cat in the popup terminal
     ========================================================== */
  const TERM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/></svg>';
  function openProject(slug) {
    openTerminal();
    popTerm.typeRun(`cd ~/projects/${slug}`);
    popTerm.typeRun("cat README.md");
  }
  $$("#projects .project").forEach((card) => {
    const slug = card.dataset.slug;
    if (!D.projects[slug]) return;
    const foot = card.querySelector(".project__foot");
    let group = foot.querySelector(".project__links");
    if (!group) {
      group = document.createElement("span");
      group.className = "project__links";
      foot.querySelectorAll(":scope > .lang").forEach((l) => group.append(l));
      foot.append(group);
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "term-btn";
    btn.innerHTML = `${TERM_ICON}<span>open</span>`;
    btn.setAttribute("aria-label", `Open ${D.projects[slug].title} in the terminal`);
    btn.addEventListener("click", () => openProject(slug));
    group.append(btn);
  });

  /* ==========================================================
     metrics.json types itself in and its numbers count up
     ========================================================== */
  const metricsWin = $(".project__code");
  if (metricsWin && !reducedMotion) {
    const lines = $$(".ln", metricsWin);
    const nums = $$(".sx-n, .sx-s", metricsWin)
      .map((el) => {
        const m = el.textContent.match(/^("?-?)(\d+)(.*)$/);
        return m && { el, pre: m[1], n: +m[2], post: m[3] };
      })
      .filter(Boolean);
    lines.forEach((l) => l.classList.add("is-pending"));
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      lines.forEach((l, i) => setTimeout(() => l.classList.remove("is-pending"), 80 + i * 75));
      nums.forEach(({ el, pre, n, post }) => {
        const line = el.closest(".ln");
        const delay = 80 + lines.indexOf(line) * 75;
        el.textContent = pre + "0" + post;
        setTimeout(() => {
          const t0 = performance.now();
          const tick = (now) => {
            const k = Math.min(1, (now - t0) / 900);
            el.textContent = pre + Math.round(n * (1 - Math.pow(1 - k, 3))) + post;
            if (k < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }, delay);
      });
    }, { threshold: 0.4 }).observe(metricsWin);
  }

  /* ==========================================================
     Language stats from GitHub Linguist
     ========================================================== */
  (() => {
    const L = D.languages;
    const total = L.items.reduce((a, b) => a + b.bytes, 0);
    const bar = $("#langs-bar");
    const legend = $("#langs-legend");
    const pct = (b) => ((100 * b) / total).toFixed(1);
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", "Share of code by language: " + L.items.map((it) => `${it.name} ${pct(it.bytes)}%`).join(", "));
    L.items.forEach((it, i) => {
      const seg = document.createElement("span");
      seg.className = "langs__seg";
      seg.style.width = pct(it.bytes) + "%";
      seg.style.background = it.color;
      seg.style.transitionDelay = i * 60 + "ms";
      const html = `<b>${it.name}</b> · ${pct(it.bytes)}% · ${Math.round(it.bytes / 1024)} KB${it.note ? ` (${it.note})` : ""}<span class="tok-tip__hint">${it.repos.join(", ")}</span>`;
      seg.addEventListener("mouseenter", () => showTip(seg, html));
      seg.addEventListener("mouseleave", hideTip);
      bar.append(seg);
      const li = document.createElement("li");
      li.innerHTML = `<i style="background:${it.color}"></i>${it.name}<span>${pct(it.bytes)}%</span>`;
      legend.append(li);
    });
    $("#langs-note").textContent = `Share of code by bytes across my ${L.repos} public repositories, measured by GitHub Linguist on ${L.asOf}.`;
    if (reducedMotion) bar.classList.add("is-in");
    else
      new IntersectionObserver((entries, obs) => {
        if (entries[0].isIntersecting) {
          obs.disconnect();
          bar.classList.add("is-in");
        }
      }, { threshold: 0.6 }).observe(bar);
  })();

  /* ==========================================================
     Live location: path in the nav, path + line in the status bar
     ========================================================== */
  (() => {
    const navPath = $("#nav-path");
    const sbPath = $("#sb-path");
    const sbPos = $("#sb-pos");
    let target = "";
    let shown = "";
    let timer = null;
    function setPath(p) {
      target = p ? "/" + p : "";
      sbPath.textContent = "~" + target;
      if (reducedMotion) return (navPath.textContent = shown = target);
      if (timer) return;
      timer = setInterval(() => {
        if (!target.startsWith(shown)) shown = shown.slice(0, -1);
        else if (shown !== target) shown = target.slice(0, shown.length + 1);
        else {
          clearInterval(timer);
          timer = null;
        }
        navPath.textContent = shown;
      }, 28);
    }
    const ids = ["top", "about", "experience", "projects", "graph", "stack", "contact"];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setPath(e.target.id === "top" ? "" : e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ids.forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)));
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          sbPos.textContent = `Ln ${(Math.floor(scrollY / 24) + 1).toLocaleString("en-US")}, Col 1`;
          ticking = false;
        });
      },
      { passive: true }
    );
  })();

  /* ==========================================================
     Experience as a git graph that draws itself as you scroll.
     Lane 0 is main; the freelance branch merges back; the Red Cross
     branch is still open.
     ========================================================== */
  (() => {
    const wrap = $(".gitlog-wrap");
    const svg = $("#gitgraph");
    if (!wrap || !svg) return;
    const NS = "http://www.w3.org/2000/svg";
    const LANE = [9, 33, 57];
    let H = 0;
    let nodes = [];
    let clip;

    function layout() {
      const commits = $$(".gitlog > .commit", wrap);
      H = wrap.offsetHeight;
      svg.setAttribute("viewBox", `0 0 72 ${H}`);
      svg.style.height = H + "px";
      svg.innerHTML = "";
      const pts = commits.map((c) => ({ el: c, lane: +(c.dataset.lane || 0), branch: c.dataset.branch, y: c.offsetTop + 13 }));
      const main = pts.filter((p) => p.lane === 0);
      const top = main[0].y;
      const bottom = main[main.length - 1].y;
      const paths = [{ d: `M${LANE[0]} ${top} V${bottom}`, lane: 0 }];
      pts.filter((p) => p.lane > 0).forEach((p) => {
        const x = LANE[p.lane];
        const fork = main.find((m) => m.y > p.y) || main[main.length - 1];
        let d = `M${LANE[0]} ${fork.y} C${LANE[0]} ${fork.y - 20} ${x} ${fork.y - 20} ${x} ${fork.y - 40} V${p.y}`;
        if (p.branch === "merged") {
          const into = [...main].reverse().find((m) => m.y < p.y) || main[0];
          d += ` V${into.y + 40} C${x} ${into.y + 20} ${LANE[0]} ${into.y + 20} ${LANE[0]} ${into.y}`;
        } else d += ` V${top - 6}`;
        paths.push({ d, lane: p.lane, open: p.branch === "open" });
      });

      const defs = document.createElementNS(NS, "defs");
      const cp = document.createElementNS(NS, "clipPath");
      cp.id = "gg-clip";
      clip = document.createElementNS(NS, "rect");
      clip.setAttribute("x", "0");
      clip.setAttribute("y", "0");
      clip.setAttribute("width", "72");
      cp.append(clip);
      defs.append(cp);
      svg.append(defs);
      const mk = (tag, attrs) => {
        const el = document.createElementNS(NS, tag);
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
      };
      paths.forEach((p) => svg.append(mk("path", { d: p.d, class: "gg-track" })));
      const ink = mk("g", { "clip-path": "url(#gg-clip)" });
      paths.forEach((p) => ink.append(mk("path", { d: p.d, class: `gg-ink gg-lane${p.lane}` })));
      // the open branch keeps going: a dashed stub above the newest commit
      paths.filter((p) => p.open).forEach((p) => ink.append(mk("path", { d: `M${LANE[p.lane]} ${top - 6} V${top - 26}`, class: `gg-ink gg-lane${p.lane} gg-open` })));
      svg.append(ink);
      nodes = pts.map((p, i) => {
        const c = mk("circle", { cx: LANE[p.lane], cy: p.y, r: i === 0 ? 7.5 : 6.5, class: `gg-node gg-lane${p.lane}${p.el.classList.contains("commit--root") ? " gg-root" : ""}` });
        svg.append(c);
        return { c, y: p.y };
      });
      progress();
    }

    function progress() {
      const r = wrap.getBoundingClientRect();
      const y = reducedMotion ? H : Math.max(0, Math.min(H, innerHeight * 0.62 - r.top));
      if (clip) clip.setAttribute("height", String(y));
      nodes.forEach((n) => n.c.classList.toggle("is-lit", n.y <= y));
    }

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          progress();
          ticking = false;
        });
      },
      { passive: true }
    );
    new ResizeObserver(layout).observe(wrap);
    layout();
  })();

  /* ==========================================================
     Red Cross band: slides in from the left; a heartbeat runs along it
     ========================================================== */
  (() => {
    const band = $("#redcross");
    if (!band) return;
    // an ECG trace: flat line with a P wave, QRS spike and T wave every ~330 units
    let d = "M0 52";
    for (let x = 60; x < 1000; x += 330) {
      d += ` H${x} q8 -10 16 0 H${x + 30} l6 8 l8 -46 l9 56 l6 -18 H${x + 78} q12 -14 24 0`;
    }
    d += " H1000";
    $$(".rc__ecg path", band).forEach((p) => p.setAttribute("d", d));
    band.querySelector("[data-card]")?.addEventListener("click", (e) => {
      e.preventDefault();
      const slug = e.currentTarget.dataset.card;
      const card = $(`#projects .project[data-slug="${slug}"]`);
      if (!card) return;
      if (card.hidden) setCategory(filters[0]);
      card.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      card.classList.remove("is-flash");
      void card.offsetWidth;
      card.classList.add("is-flash");
    });
    if (reducedMotion) return band.classList.add("is-in");
    band.classList.add("will-slide");
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        obs.disconnect();
        band.classList.add("is-in");
      }
    }, { threshold: 0.35 }).observe(band);
  })();

  /* ==========================================================
     Small API for graph.js
     ========================================================== */
  window.Portfolio = { openTerminal, openProject, filterByTool, goTo, toolUse, reducedMotion };

  /* ==========================================================
     k-means notebook tile
     ========================================================== */
  const canvas = $("#kmeans");
  const iterLabel = $("#kmeans-iter");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const K = 3;
  const N = 160;
  const COLORS = ["#34d399", "#60a5fa", "#fdba74"];
  const GRID = "#1c1c22";
  const IDLE = "#55555f";
  const BG = "#0b0b0e";
  let points = [];
  let centroids = [];
  let iter = 0;
  let w = 0;
  let h = 0;

  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function newDataset() {
    const blobs = Array.from({ length: K }, (_, i) => ({
      x: 0.18 + (i / (K - 1)) * 0.64 + (Math.random() - 0.5) * 0.12,
      y: 0.25 + Math.random() * 0.5,
    }));
    points = Array.from({ length: N }, (_, i) => {
      const b = blobs[i % K];
      const x = Math.min(0.97, Math.max(0.03, b.x + gauss() * 0.08));
      const y = Math.min(0.95, Math.max(0.05, b.y + gauss() * 0.11));
      return { x, y, c: -1 };
    });
    centroids = [...points]
      .sort(() => Math.random() - 0.5)
      .slice(0, K)
      .map((p) => ({ x: p.x, y: p.y, dx: p.x, dy: p.y }));
    iter = 0;
  }

  function assign() {
    let changed = false;
    for (const p of points) {
      let best = 0;
      let bestD = Infinity;
      centroids.forEach((c, j) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = j;
        }
      });
      if (p.c !== best) changed = true;
      p.c = best;
    }
    return changed;
  }

  function update() {
    centroids.forEach((c, j) => {
      const m = points.filter((p) => p.c === j);
      if (!m.length) return;
      c.x = m.reduce((s, p) => s + p.x, 0) / m.length;
      c.y = m.reduce((s, p) => s + p.y, 0) / m.length;
    });
  }

  function draw() {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const step = 40;
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    for (const c of centroids) {
      c.dx += (c.x - c.dx) * 0.12;
      c.dy += (c.y - c.dy) * 0.12;
    }

    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.14;
    for (const p of points) {
      if (p.c < 0) continue;
      const c = centroids[p.c];
      ctx.strokeStyle = COLORS[p.c];
      ctx.beginPath();
      ctx.moveTo(p.x * w, p.y * h);
      ctx.lineTo(c.dx * w, c.dy * h);
      ctx.stroke();
    }

    ctx.globalAlpha = 0.9;
    for (const p of points) {
      ctx.fillStyle = p.c < 0 ? IDLE : COLORS[p.c];
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    centroids.forEach((c, j) => {
      const x = c.dx * w;
      const y = c.dy * h;
      ctx.fillStyle = BG;
      ctx.strokeStyle = COLORS[j];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + 4, y);
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x, y + 4);
      ctx.stroke();
    });
  }

  let lastStep = 0;
  let convergedAt = 0;
  function step(t) {
    if (convergedAt) {
      if (t - convergedAt > 2500) {
        newDataset();
        convergedAt = 0;
        iterLabel.textContent = "iter 0";
      }
    } else if (t - lastStep > 900) {
      lastStep = t;
      const changed = assign();
      update();
      iter++;
      iterLabel.textContent = changed ? `iter ${iter}` : `converged · ${iter}`;
      if (!changed) convergedAt = t;
    }
  }

  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  function frame(t) {
    if (visible) {
      step(t);
      draw();
    }
    requestAnimationFrame(frame);
  }

  resize();
  newDataset();
  window.addEventListener("resize", () => {
    resize();
    draw();
  });

  if (reducedMotion) {
    while (assign()) update();
    centroids.forEach((c) => ((c.dx = c.x), (c.dy = c.y)));
    iterLabel.textContent = "converged";
    draw();
  } else {
    requestAnimationFrame(frame);
  }
})();
