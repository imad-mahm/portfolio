/* Page-level game secrets, run from the hidden right-click items.
   Each one is self-contained: it builds its own overlay and removes it when done. */
(() => {
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let busy = false; // one cinematic at a time
  const once = (fn) => async () => {
    if (busy) return;
    busy = true;
    try {
      await fn();
    } finally {
      busy = false;
    }
  };
  // web fonts load lazily; make sure the right face is ready before a screen appears
  // the Souls/GTA display fonts are fetched only when one of those screens first runs
  let fontsLinked = false;
  let fontsReady = null;
  const font = (spec) => {
    if (!fontsLinked) {
      fontsLinked = true;
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500&family=Bowlby+One&display=swap";
      fontsReady = new Promise((r) => ((l.onload = r), (l.onerror = r)));
      document.head.append(l);
    }
    return Promise.race([fontsReady.then(() => document.fonts.load(spec)).catch(() => {}), wait(1800)]);
  };
  const overlay = (cls, html = "") => {
    const el = document.createElement("div");
    el.className = `sx ${cls}`;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = html;
    document.body.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-on")));
    return el;
  };
  const drop = async (el, ms = 800) => {
    el.classList.remove("is-on");
    await wait(ms);
    el.remove();
  };

  /* ---- Dark Souls: YOU DIED, then the bonfire ---- */
  const souls = once(async () => {
    await font("500 64px 'EB Garamond'");
    const died = overlay("sx-died", '<div class="sx-band"><span>YOU DIED</span></div>');
    await wait(rm ? 2500 : 5200);
    await drop(died, 900);
    const fire = overlay("sx-bonfire", '<div class="sx-flare"></div><span>BONFIRE LIT</span>');
    await wait(rm ? 2000 : 3800);
    await drop(fire, 900);
  });

  /* ---- GTA V: WASTED ---- */
  const wasted = once(async () => {
    await font("64px 'Bowlby One'");
    const el = overlay("sx-wasted", '<div class="sx-wband"><span>wasted</span></div>');
    await wait(rm ? 2500 : 4200);
    await drop(el, 1000);
  });

  /* ---- GTA VI: a Vice City sunset ---- */
  const palm = (x, flip) => {
    const fronds = ["M0 0 Q-60 -50 -120 -5", "M0 0 Q-50 -90 -95 -80", "M0 0 Q-10 -100 -30 -120", "M0 0 Q30 -95 70 -105", "M0 0 Q60 -55 115 -30", "M0 0 Q70 -20 120 30", "M0 0 Q-70 -15 -115 35"];
    return `<g transform="translate(${x} 0) scale(${flip ? -1 : 1} 1)"><path d="M-3 450 Q-18 300 0 190 L8 192 Q-8 300 8 450Z" fill="#14041f"/><g transform="translate(4 190)" fill="none" stroke="#14041f" stroke-width="7" stroke-linecap="round">${fronds.map((d) => `<path d="${d}"/>`).join("")}</g></g>`;
  };
  const vice = once(async () => {
    const stripes = [0, 1, 2, 3, 4, 5].map((i) => `<rect x="250" y="${300 + i * 22}" width="300" height="${3 + i * 2.2}" fill="#000"/>`).join("");
    const svg = `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" class="sx-vsvg">
      <defs>
        <linearGradient id="sx-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe66b"/><stop offset="1" stop-color="#ff2d8a"/></linearGradient>
        <mask id="sx-cut"><rect width="800" height="450" fill="#fff"/>${stripes}</mask>
      </defs>
      <circle class="sx-sun" cx="400" cy="300" r="140" fill="url(#sx-sun)" mask="url(#sx-cut)"/>
      <rect y="400" width="800" height="50" fill="#14041f"/>
      ${palm(90, false)}${palm(710, true)}
    </svg>`;
    const el = overlay("sx-vice", `${svg}<div class="sx-vtitle"><small>grand theft auto</small><b>VI</b><em>Leonida · coming soon</em></div>`);
    await wait(rm ? 3000 : 5200);
    await drop(el, 900);
  });

  /* ---- ULTRAKILL: a live style meter that reacts to what you do on the page ---- */
  const RANKS = [
    ["", "", 0, "#6b7280"],
    ["D", "DESTRUCTIVE", 12, "#5db7ff"],
    ["C", "CHAOTIC", 30, "#4be08a"],
    ["B", "BRUTAL", 52, "#f2e03a"],
    ["A", "ANARCHIC", 76, "#ff9d2e"],
    ["S", "SUPREME", 102, "#ff4538"],
    ["SS", "SSADISTIC", 132, "#ff2a55"],
    ["SSS", "SSSHITSTORM", 166, "#ff2ab0"],
    ["ULTRAKILL", "", 205, "#ffd23a"],
  ];
  const BONUS = { click: ["+ POINT BLANK", 9], key: ["+ ARSENAL", 5], wheel: ["+ FALLING", 4], menu: ["+ PARRY", 14] };
  let style = null;
  function styleMeter() {
    if (style) return style.stop();
    const hud = document.createElement("div");
    hud.className = "sx-style";
    hud.setAttribute("aria-hidden", "true");
    hud.innerHTML = '<div class="sx-log"></div><div class="sx-rank"></div><div class="sx-rname"></div><div class="sx-bar"><i></i></div>';
    document.body.append(hud);
    const [log, rank, rname, bar] = [".sx-log", ".sx-rank", ".sx-rname", ".sx-bar i"].map((s) => hud.querySelector(s));
    let pts = 0;
    let idx = 0;
    let last = performance.now();
    let lastWheel = 0;
    let raf;
    const rankOf = () => RANKS.reduce((acc, r, i) => (pts >= r[2] ? i : acc), 0);
    const add = (kind) => {
      const [label, n] = BONUS[kind];
      pts = Math.min(260, pts + n);
      const line = document.createElement("div");
      line.textContent = label;
      log.append(line);
      while (log.children.length > 5) log.firstChild.remove();
      setTimeout(() => line.remove(), 1800);
    };
    const on = {
      click: () => add("click"),
      keydown: (e) => (e.key === "Escape" ? stop() : add("key")),
      wheel: () => performance.now() - lastWheel > 160 && ((lastWheel = performance.now()), add("wheel")),
      contextmenu: () => add("menu"),
    };
    const tick = (now) => {
      pts = Math.max(0, pts - (now - last) / 1000 * (6 + idx * 5)); // higher ranks drain faster
      last = now;
      const i = rankOf();
      if (i > idx && !rm) {
        hud.classList.remove("is-pop");
        void hud.offsetWidth;
        hud.classList.add("is-pop");
      }
      idx = i;
      const [r, name, from, color] = RANKS[i];
      const to = RANKS[i + 1] ? RANKS[i + 1][2] : from + 60;
      hud.style.setProperty("--c", color);
      hud.classList.toggle("is-on", i > 0);
      rank.textContent = r;
      rname.textContent = name;
      bar.style.transform = `scaleX(${Math.min(1, (pts - from) / (to - from))})`;
      raf = requestAnimationFrame(tick);
    };
    function stop() {
      cancelAnimationFrame(raf);
      Object.entries(on).forEach(([ev, fn]) => document.removeEventListener(ev, fn, true));
      hud.remove();
      style = null;
      return false;
    }
    Object.entries(on).forEach(([ev, fn]) => document.addEventListener(ev, fn, { capture: true, passive: true }));
    raf = requestAnimationFrame(tick);
    style = { stop };
    return true; // on
  }

  /* ---- Hollow Knight: rest at a bench in a dark cave ---- */
  const bench = once(
    () =>
      new Promise((done) => {
        const cv = document.createElement("canvas");
        cv.className = "sx sx-hk";
        cv.setAttribute("aria-hidden", "true");
        document.body.append(cv);
        requestAnimationFrame(() => requestAnimationFrame(() => cv.classList.add("is-on")));
        const ctx = cv.getContext("2d");
        let W = 0;
        let H = 0;
        const fit = () => {
          const d = Math.min(2, devicePixelRatio || 1);
          W = innerWidth;
          H = innerHeight;
          cv.width = W * d;
          cv.height = H * d;
          ctx.setTransform(d, 0, 0, d, 0, 0);
        };
        fit();
        addEventListener("resize", fit);

        const hash = (n) => {
          const x = Math.sin(n * 127.1) * 43758.5453;
          return x - Math.floor(x);
        };
        const motes = Array.from({ length: 70 }, (_, i) => ({ x: hash(i) * 2, y: hash(i + 99), v: 0.012 + hash(i + 7) * 0.03, r: 0.8 + hash(i + 3) * 2, p: hash(i + 11) * 6.28 }));
        const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
        const trail = [];

        const mask = (x, y, s, fill, alpha) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(s, s);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = fill ? "#eef3f8" : "#0b101a";
          ctx.strokeStyle = "#cfd8e3";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -16);
          ctx.bezierCurveTo(14, -15, 15, 6, 0, 17);
          ctx.bezierCurveTo(-15, 6, -14, -15, 0, -16);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = fill ? "#05070c" : "#1b2433";
          [-1, 1].forEach((k) => {
            ctx.beginPath();
            ctx.ellipse(k * 5.5, -1, 2.6, 5.5, k * 0.35, 0, 6.29);
            ctx.fill();
          });
          ctx.restore();
        };

        const knight = (x, y, s, breathe) => {
          ctx.save();
          ctx.translate(x, y + breathe);
          ctx.scale(s, s);
          // cloak, rim-lit by the lantern
          ctx.fillStyle = "#04060b";
          ctx.strokeStyle = "rgba(170,210,255,.35)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-17, 0);
          ctx.quadraticCurveTo(-20, -26, -9, -34);
          ctx.lineTo(9, -34);
          ctx.quadraticCurveTo(20, -26, 17, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // legs over the seat edge
          ctx.fillRect(-12, 0, 8, 10);
          ctx.fillRect(4, 0, 8, 10);
          // horns, then head
          ctx.fillStyle = "#eef3f8";
          [-1, 1].forEach((k) => {
            ctx.beginPath();
            ctx.moveTo(k * 6, -50);
            ctx.quadraticCurveTo(k * 20, -58, k * 15, -78);
            ctx.quadraticCurveTo(k * 11, -60, k * 2, -49);
            ctx.fill();
          });
          ctx.beginPath();
          ctx.ellipse(0, -42, 14, 15, 0, 0, 6.29);
          ctx.fill();
          ctx.fillStyle = "#05070c";
          [-1, 1].forEach((k) => {
            ctx.beginPath();
            ctx.ellipse(k * 6, -41, 3.4, 6.5, k * 0.35, 0, 6.29);
            ctx.fill();
          });
          // the old nail, leaning on the bench
          ctx.strokeStyle = "#aab4c4";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(30, 6);
          ctx.lineTo(40, -64);
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(33, -6);
          ctx.lineTo(25, -8);
          ctx.stroke();
          ctx.restore();
        };

        const hornet = (x, y, dir) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(dir, 1);
          ctx.fillStyle = "#a3262c";
          ctx.beginPath();
          ctx.moveTo(-26, 4);
          ctx.quadraticCurveTo(-4, -34, 10, -30);
          ctx.lineTo(14, 4);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#e9e4ea";
          ctx.beginPath();
          ctx.arc(10, -38, 8, 0, 6.29);
          ctx.fill();
          ctx.fillStyle = "#05070c";
          ctx.beginPath();
          ctx.ellipse(12, -38, 2, 3.4, 0, 0, 6.29);
          ctx.fill();
          ctx.strokeStyle = "#dcdce6"; // the needle
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(14, -12);
          ctx.lineTo(96, -20);
          ctx.stroke();
          ctx.restore();
        };

        const T0 = performance.now();
        const total = rm ? 3.6 : 10;
        let raf;
        const frame = () => {
          const t = rm ? 6 : (performance.now() - T0) / 1000;
          const gy = H * 0.78;
          const cx = W / 2;
          const s = Math.max(0.8, Math.min(1.6, H / 620));
          const pulse = 0.85 + Math.sin(t * 1.6) * 0.08;
          ctx.clearRect(0, 0, W, H);
          ctx.fillStyle = "#04060b";
          ctx.fillRect(0, 0, W, H);

          // lantern glow
          const lx = cx + 130 * s;
          const ly = gy - 120 * s;
          const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, H * 0.75);
          g.addColorStop(0, `rgba(150,205,255,${0.34 * pulse})`);
          g.addColorStop(0.35, `rgba(70,110,170,${0.12 * pulse})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);

          // stalactites and floor
          ctx.fillStyle = "#020306";
          const n = Math.ceil(W / 70);
          for (let i = 0; i <= n; i++) {
            const x = (i / n) * W;
            const h = 30 + hash(i) * 110;
            ctx.beginPath();
            ctx.moveTo(x - 32, 0);
            ctx.lineTo(x + 32, 0);
            ctx.lineTo(x + (hash(i + 5) - 0.5) * 14, h);
            ctx.fill();
          }
          ctx.fillRect(0, gy, W, H - gy);
          ctx.strokeStyle = "rgba(120,160,210,.22)";
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(W, gy);
          ctx.stroke();

          // lamp post
          ctx.strokeStyle = "#0a0f19";
          ctx.lineWidth = 4 * s;
          ctx.beginPath();
          ctx.moveTo(lx, gy);
          ctx.lineTo(lx, ly + 10 * s);
          ctx.stroke();
          ctx.fillStyle = "#e4f2ff";
          ctx.shadowColor = "#9fd0ff";
          ctx.shadowBlur = 24 * pulse;
          ctx.beginPath();
          ctx.arc(lx, ly, 7 * s, 0, 6.29);
          ctx.fill();
          ctx.shadowBlur = 0;

          // bench
          ctx.fillStyle = "#070b13";
          ctx.strokeStyle = "rgba(140,180,230,.28)";
          ctx.lineWidth = 1.2;
          ctx.fillRect(cx - 62 * s, gy - 34 * s, 124 * s, 8 * s);
          ctx.strokeRect(cx - 62 * s, gy - 34 * s, 124 * s, 8 * s);
          ctx.fillRect(cx - 54 * s, gy - 26 * s, 6 * s, 26 * s);
          ctx.fillRect(cx + 48 * s, gy - 26 * s, 6 * s, 26 * s);
          ctx.beginPath();
          ctx.arc(cx - 62 * s, gy - 40 * s, 10 * s, 1.2, 4.9);
          ctx.stroke();

          knight(cx, gy - 34 * s, 1.35 * s, Math.sin(t * 1.9) * 1.2);

          // motes
          motes.forEach((m) => {
            m.y -= m.v * 0.016;
            if (m.y < -0.05) m.y = 1.05;
            const x = ((m.x * W) / 2 + Math.sin(t * 0.7 + m.p) * 14 + W) % W;
            ctx.fillStyle = `rgba(190,225,255,${0.25 + 0.35 * Math.sin(t * 2 + m.p) ** 2})`;
            ctx.beginPath();
            ctx.arc(x, m.y * H, m.r, 0, 6.29);
            ctx.fill();
          });

          // HUD: soul vessel + masks, healing one by one
          const soul = 0.25 + 0.75 * ease((t - 3) / 2.6);
          const vx = 56;
          const vy = 56;
          ctx.save();
          ctx.beginPath();
          ctx.arc(vx, vy, 30, 0, 6.29);
          ctx.fillStyle = "#070b13";
          ctx.fill();
          ctx.clip();
          const top = vy + 30 - 60 * soul;
          ctx.fillStyle = "#f1f6ff";
          ctx.beginPath();
          ctx.moveTo(vx - 32, vy + 32);
          for (let x = -32; x <= 32; x += 4) ctx.lineTo(vx + x, top + Math.sin(t * 3 + x * 0.25) * 1.8);
          ctx.lineTo(vx + 32, vy + 32);
          ctx.fill();
          ctx.restore();
          ctx.strokeStyle = "#dfe8f0";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(vx, vy, 30, 0, 6.29);
          ctx.stroke();
          for (let i = 0; i < 5; i++) {
            const at = 3 + (i - 3) * 0.6; // masks 4 and 5 are restored at the bench
            const full = i < 3 || t >= at;
            const pop = i >= 3 && t > at ? 1 + 0.4 * Math.exp(-(t - at) * 6) : 1;
            mask(120 + i * 38, 52, 0.95 * pop, full, full ? 1 : 0.55);
          }

          // text
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(235,242,250,${ease((t - 3.2) / 1.2) * (1 - ease((t - 8.2) / 1))})`;
          ctx.font = `italic ${Math.round(30 * s)}px Georgia, serif`;
          ctx.letterSpacing = "6px";
          ctx.fillText("Rested", cx, H * 0.2);
          ctx.letterSpacing = "0px";
          ctx.fillStyle = "rgba(160,175,195,.55)";
          ctx.font = "12px ui-monospace, monospace";
          ctx.fillText("click or Esc to leave", cx, H - 18);

          // Hornet crosses the cave
          const hp = (t - 7) / 0.7;
          if (!rm && hp > 0 && hp < 1) {
            const x = -120 + (W + 240) * ease(hp);
            trail.push([x, gy - 6]);
            if (trail.length > 14) trail.shift();
            ctx.strokeStyle = "rgba(200,60,70,.55)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            trail.forEach(([tx, ty], i) => (i ? ctx.lineTo(tx - 10, ty - 24) : ctx.moveTo(tx - 10, ty - 24)));
            ctx.stroke();
            hornet(x, gy - 6, 1);
          }

          if (!rm && t >= total) return finish(); // reduced motion draws one still frame; its timer ends it
          if (!rm) raf = requestAnimationFrame(frame);
        };
        let ended = false;
        const finish = async () => {
          if (ended) return;
          ended = true;
          cancelAnimationFrame(raf);
          removeEventListener("resize", fit);
          removeEventListener("keydown", key, true);
          cv.removeEventListener("click", finish);
          await drop(cv, 800);
          done();
        };
        const key = (e) => {
          if (e.key === "Escape") finish();
        };
        addEventListener("keydown", key, true);
        cv.addEventListener("click", finish);
        if (rm) setTimeout(finish, 3600);
        frame();
      })
  );

  window.Secrets = { souls, wasted, vice, bench, styleMeter };
})();
