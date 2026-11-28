/* Entity graph: where I worked → what I built → the tools it used.
   A small hand-rolled force simulation (no library), SVG rendering,
   pointer dragging, keyboard access, and a detail panel. */
(() => {
  const D = window.SITE_DATA;
  const P = window.Portfolio;
  const svg = document.getElementById("graph-svg");
  const panel = document.getElementById("graph-panel");
  if (!D || !P || !svg || !panel) return;
  const wrap = svg.closest(".graph");
  const NS = "http://www.w3.org/2000/svg";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---- build the graph from the shared data ---- */
  const SHORT = {
    "Strategy Backtester & Trading Bot": "Trading Bot",
    "L.O.V.E. America Foundation": "L.O.V.E.",
    "Fundraising Event Platform": "LRC Fundraiser",
    "Automated Shorts Channel": "Shorts Pipeline",
  };
  const R = { me: 15, ctx: 10, proj: 8, tool: 4.5 };
  const CHARGE = { me: 70, ctx: 55, proj: 42, tool: 26 };
  const nodes = [];
  const links = [];
  const byId = {};
  const add = (id, type, label, data = {}) => {
    const n = { id, type, label, data, x: 0, y: 0, vx: 0, vy: 0, fx: null, fy: null, r: R[type], nbrs: new Set() };
    nodes.push(n);
    byId[id] = n;
    return n;
  };
  const link = (a, b, len) => {
    links.push({ a, b, len });
    a.nbrs.add(b);
    b.nbrs.add(a);
  };
  const tool = (name) => byId["tool:" + name] || add("tool:" + name, "tool", D.toolLabels[name] || name, { name });

  const me = add("me", "me", "Imad");
  Object.entries(D.contexts).forEach(([key, c]) => link(me, add("ctx:" + key, "ctx", c.label, { key, ...c }), 115));
  Object.entries(D.projects).forEach(([slug, p]) => {
    const n = add("proj:" + slug, "proj", SHORT[p.title] || p.title, { slug, ...p });
    link(byId["ctx:" + p.context], n, 80);
    p.tools.forEach((t) => link(n, tool(t), 62));
  });
  Object.entries(D.contextTools).forEach(([key, tools]) => tools.forEach((t) => link(byId["ctx:" + key], tool(t), 70)));

  /* ---- render ---- */
  let W = 800;
  let H = 560;
  const edgeLayer = document.createElementNS(NS, "g");
  const nodeLayer = document.createElementNS(NS, "g");
  svg.append(edgeLayer, nodeLayer);
  links.forEach((l) => {
    l.el = document.createElementNS(NS, "line");
    l.el.setAttribute("class", "g-edge");
    edgeLayer.append(l.el);
  });
  nodes.forEach((n) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", `g-node g-node--${n.type}`);
    const kind = { me: "Me", ctx: "Where I worked", proj: "Project", tool: "Tool" }[n.type];
    g.setAttribute("aria-label", `${kind}: ${n.type === "proj" ? n.data.title : n.label}`);
    g.setAttribute("role", "button");
    // tools are reachable through the panel, which keeps the tab order short
    g.setAttribute("tabindex", n.type === "tool" ? "-1" : "0");
    const hit = document.createElementNS(NS, "circle");
    hit.setAttribute("r", n.r + 9);
    hit.setAttribute("class", "g-hit");
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("r", n.r);
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", n.r + 5);
    t.setAttribute("dy", "0.35em");
    t.textContent = n.label;
    g.append(hit, c, t);
    nodeLayer.append(g);
    n.el = g;
  });

  function draw() {
    links.forEach((l) => {
      l.el.setAttribute("x1", l.a.x.toFixed(1));
      l.el.setAttribute("y1", l.a.y.toFixed(1));
      l.el.setAttribute("x2", l.b.x.toFixed(1));
      l.el.setAttribute("y2", l.b.y.toFixed(1));
    });
    nodes.forEach((n) => n.el.setAttribute("transform", `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`));
  }

  /* ---- simulation ---- */
  let alpha = 0;
  let running = false;
  let visible = false;

  function seed() {
    const cx = W / 2;
    const cy = H / 2;
    nodes.forEach((n, i) => {
      // everything starts at the centre and blooms outward
      const a = (i / nodes.length) * Math.PI * 2;
      n.x = cx + Math.cos(a) * 6;
      n.y = cy + Math.sin(a) * 6;
      n.vx = n.vy = 0;
    });
  }

  function tick() {
    const cx = W / 2;
    const cy = H / 2;
    // repulsion between every pair
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) {
          dx = Math.random() - 0.5;
          dy = Math.random() - 0.5;
          d2 = 1;
        }
        const d = Math.sqrt(d2);
        const f = (Math.sqrt(CHARGE[a.type] * CHARGE[b.type]) * alpha) / Math.max(d, 12);
        const min = a.r + b.r + 14;
        const push = d < min ? ((min - d) / d) * 0.5 : 0; // collision
        const fx = (dx / d) * f + dx * push;
        const fy = (dy / d) * f + dy * push;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }
    // label boxes: [x - r, x + r + label] by [y - 9, y + 9]
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const ox = Math.min(a.x + a.r + a.lw, b.x + b.r + b.lw) - Math.max(a.x - a.r, b.x - b.r);
        const oy = Math.min(a.y + 10, b.y + 10) - Math.max(a.y - 10, b.y - 10);
        if (ox > 0 && oy > 0) {
          const sy = a.y < b.y ? -1 : 1;
          const k = Math.min(oy, 8) * 0.18;
          a.vy += sy * k;
          b.vy -= sy * k;
          const sx = a.x < b.x ? -1 : 1;
          a.vx += sx * k * 0.25;
          b.vx -= sx * k * 0.25;
        }
      }
    }
    // springs
    links.forEach(({ a, b, len }) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const k = ((d - len) / d) * 0.06 * alpha;
      a.vx += dx * k;
      a.vy += dy * k;
      b.vx -= dx * k;
      b.vy -= dy * k;
    });
    // gentle pull to the centre; "me" is pulled harder so it stays the hub
    nodes.forEach((n) => {
      const s = n.type === "me" ? 0.08 : 0.01;
      const aspect = Math.min(1, H / W);
      n.vx += (cx - n.x) * s * aspect * alpha;
      n.vy += (cy - n.y) * s * alpha;
    });
    // integrate, keep inside the frame (labels sit to the right, so leave room there)
    nodes.forEach((n) => {
      if (n.fx != null) {
        n.x = n.fx;
        n.y = n.fy;
        n.vx = n.vy = 0;
        return;
      }
      n.vx *= 0.6;
      n.vy *= 0.6;
      n.x = Math.max(24, Math.min(W - 18 - n.r - (n.room || 0), n.x + n.vx));
      n.y = Math.max(20, Math.min(H - 48, n.y + n.vy));
    });
    alpha *= 0.985;
  }

  function loop() {
    if (!visible || alpha < 0.004) {
      running = false;
      return;
    }
    tick();
    draw();
    requestAnimationFrame(loop);
  }
  function heat(a = 0.5) {
    alpha = Math.max(alpha, a);
    if (P.reducedMotion) {
      while (alpha > 0.004) tick();
      return draw();
    }
    if (!running && visible) {
      running = true;
      requestAnimationFrame(loop);
    }
  }

  function measure() {
    const r = svg.getBoundingClientRect();
    W = Math.max(320, r.width);
    H = Math.max(320, r.height);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const narrow = W < 600;
    nodes.forEach((n) => {
      n.room = n.label.length * (n.type === "tool" ? 6.6 : 7.6) + 6; // space a visible label needs
      n.lw = narrow && n.type === "tool" ? 0 : n.room; // hidden labels don't collide
    });
  }

  let started = false;
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (!visible) return;
      if (!started) {
        started = true;
        measure();
        seed();
        heat(1);
      } else heat(0.05);
    },
    { threshold: 0.25 }
  ).observe(svg);
  new ResizeObserver(() => {
    if (!started) return;
    measure();
    heat(0.3);
  }).observe(svg);

  /* ---- highlight, select, panel ---- */
  let selected = null;
  function focusOn(n) {
    wrap.classList.toggle("is-focusing", !!n);
    nodes.forEach((m) => m.el.classList.toggle("is-near", !!n && (m === n || n.nbrs.has(m))));
    links.forEach((l) => l.el.classList.toggle("is-near", !!n && (l.a === n || l.b === n)));
  }

  const btnList = (items) =>
    `<ul class="gp-list">${items.map((m) => `<li><button type="button" data-node="${esc(m.id)}">${esc(m.type === "proj" ? m.data.title : m.label)}</button></li>`).join("")}</ul>`;
  const ofType = (n, type) => [...n.nbrs].filter((m) => m.type === type);
  const ARROW = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  function select(n) {
    selected = n;
    nodes.forEach((m) => m.el.classList.toggle("is-selected", m === n));
    focusOn(n);
    let html = "";
    if (n.type === "me") {
      html = `<p class="gp-kind">~</p><h3 class="gp-title">Imad Mahmoud</h3><p class="gp-sub">Software engineer · Beirut, Lebanon</p>
        <p class="gp-body">${ofType(n, "ctx").length} places I've done the work, ${Object.keys(D.projects).length} projects, and the tools behind them. Pick a place:</p>${btnList(ofType(n, "ctx"))}`;
    } else if (n.type === "ctx") {
      const projs = ofType(n, "proj");
      const tools = ofType(n, "tool");
      html = `<p class="gp-kind">where</p><h3 class="gp-title">${esc(n.label)}</h3><p class="gp-sub">${esc(n.data.sub)}</p>
        ${projs.length ? `<p class="gp-body">What I built here:</p>${btnList(projs)}` : ""}
        ${tools.length ? `<p class="gp-body">What I worked with:</p>${btnList(tools)}` : ""}
        ${n.data.commit != null ? `<div class="gp-actions"><button type="button" class="btn btn--ghost" data-act="commit">Read it in Experience</button></div>` : ""}
        ${n.data.anchor ? `<div class="gp-actions"><button type="button" class="btn btn--ghost" data-act="anchor">Read about it</button></div>` : ""}`;
    } else if (n.type === "proj") {
      const p = n.data;
      const ctx = byId["ctx:" + p.context];
      html = `<p class="gp-kind">~/projects/${esc(p.slug)}</p><h3 class="gp-title">${esc(p.title)}</h3><p class="gp-sub">${esc(ctx.label)}</p>
        <p class="gp-body">${esc(p.blurb)}</p>${btnList(ofType(n, "tool"))}
        <div class="gp-actions">
          <button type="button" class="btn btn--primary" data-act="terminal">Open in terminal</button>
          <button type="button" class="btn btn--ghost" data-act="card">View card</button>
          ${p.live ? `<a class="btn btn--ghost" href="${esc(p.live)}" target="_blank" rel="noopener">${p.slug === "topnote" ? "Download" : "Live"}${ARROW}</a>` : ""}
          ${p.source ? `<a class="btn btn--ghost" href="${esc(p.source)}" target="_blank" rel="noopener">Source${ARROW}</a>` : ""}
        </div>`;
    } else {
      const projs = ofType(n, "proj");
      const ctxs = ofType(n, "ctx");
      html = `<p class="gp-kind">tool</p><h3 class="gp-title">${esc(n.label)}</h3>
        ${projs.length ? `<p class="gp-body">Used in ${projs.length} project${projs.length > 1 ? "s" : ""}:</p>${btnList(projs)}` : ""}
        ${ctxs.length ? `<p class="gp-body">Used at:</p>${btnList(ctxs)}` : ""}
        ${projs.length ? `<div class="gp-actions"><button type="button" class="btn btn--ghost" data-act="filter">Show these projects</button></div>` : ""}`;
    }
    panel.innerHTML = html;
  }

  panel.addEventListener("click", (e) => {
    const nb = e.target.closest("[data-node]");
    if (nb) {
      const n = byId[nb.dataset.node];
      select(n);
      n.el.focus({ preventScroll: true });
      return;
    }
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act || !selected) return;
    if (act === "terminal") P.openProject(selected.data.slug);
    if (act === "filter") P.filterByTool(selected.data.name);
    if (act === "card") {
      const card = document.querySelector(`#projects .project[data-slug="${selected.data.slug}"]`);
      if (card) {
        card.hidden = false;
        card.scrollIntoView({ behavior: P.reducedMotion ? "auto" : "smooth", block: "center" });
        card.classList.remove("is-flash");
        void card.offsetWidth;
        card.classList.add("is-flash");
      }
    }
    if (act === "anchor") P.goTo(selected.data.anchor);
    if (act === "commit") {
      const commit = document.querySelectorAll(".gitlog > .commit")[selected.data.commit];
      if (commit) {
        const d = commit.querySelector("details");
        if (d) d.open = true;
        commit.scrollIntoView({ behavior: P.reducedMotion ? "auto" : "smooth", block: "center" });
      }
    }
  });

  /* ---- pointer: hover, drag, click ---- */
  const toLocal = (e) => {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  let drag = null;
  nodes.forEach((n) => {
    n.el.addEventListener("pointerenter", () => !drag && focusOn(n));
    n.el.addEventListener("pointerleave", () => !drag && focusOn(selected));
    n.el.addEventListener("focus", () => focusOn(n));
    n.el.addEventListener("blur", () => focusOn(selected));
    n.el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select(n);
      }
    });
    n.el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      n.el.setPointerCapture(e.pointerId);
      const p = toLocal(e);
      drag = { n, x0: p.x, y0: p.y, moved: false };
      n.fx = n.x;
      n.fy = n.y;
      focusOn(n);
    });
    n.el.addEventListener("pointermove", (e) => {
      if (!drag || drag.n !== n) return;
      const p = toLocal(e);
      if (!drag.moved && Math.hypot(p.x - drag.x0, p.y - drag.y0) < 4) return;
      drag.moved = true;
      n.fx = Math.max(16, Math.min(W - 16, p.x));
      n.fy = Math.max(16, Math.min(H - 16, p.y));
      heat(0.25);
      if (P.reducedMotion) draw();
    });
    const release = () => {
      if (!drag || drag.n !== n) return;
      if (!drag.moved) select(n);
      n.fx = n.fy = null;
      drag = null;
      heat(0.15);
    };
    n.el.addEventListener("pointerup", release);
    n.el.addEventListener("pointercancel", release);
  });
  svg.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selected) {
      selected = null;
      nodes.forEach((m) => m.el.classList.remove("is-selected"));
      focusOn(null);
    }
  });
  // clicking empty canvas clears the selection
  svg.addEventListener("pointerdown", (e) => {
    if (e.target === svg) {
      selected = null;
      nodes.forEach((m) => m.el.classList.remove("is-selected"));
      focusOn(null);
    }
  });
})();
