(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  function chip(g, x, y, w, txt, col) {
    el("rect", { x: x, y: y, width: w, height: 34, rx: 17, fill: C.panel2, stroke: col, "stroke-width": 1.2 }, g);
    TX(x + w / 2, y + 22, txt, { fill: col, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }

  function card(g, x, y, w, h, title, col) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1.2 }, g);
    el("rect", { x: x, y: y, width: w, height: 26, rx: 10, fill: col, opacity: 0.22 }, g);
    TX(x + w / 2, y + 18, title, { fill: col, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, g);
  }

  // S1: chit-chat vs SOP
  function buildS1(g) {
    card(g, 60, 110, 400, 270, "Role-play agents: free dialogue", C.red);
    TX(80, 168, "Hi, hello and how are you?", { fill: C.dim, "font-size": 13 }, g);
    TX(100, 196, "- Alice (Product Manager)", { fill: C.dim, "font-size": 12 }, g);
    TX(80, 232, "Great! Have you had lunch?", { fill: C.dim, "font-size": 13 }, g);
    TX(100, 260, "- Bob (Architect)", { fill: C.dim, "font-size": 12 }, g);
    TX(80, 306, "Idle chatter dilutes context and", { fill: C.ink, "font-size": 13 }, g);
    TX(80, 328, "invites hallucinated handovers.", { fill: C.ink, "font-size": 13 }, g);
    const warn = el("text", { x: 80, y: 362, fill: C.red, "font-size": 13, "font-weight": 700 }, g);
    warn.textContent = "Result: unreliable code generation";

    card(g, 500, 110, 400, 270, "MetaGPT: SOPs as the program", C.green);
    chip(g, 520, 152, 240, "One-line requirement in", C.blue);
    arrow(640, 190, 640, 212, C.dim, g);
    chip(g, 520, 216, 360, "Structured docs: PRD, design, tasks", C.violet);
    arrow(640, 254, 640, 276, C.dim, g);
    chip(g, 520, 280, 360, "Tested code out, role by role", C.green);
    TX(520, 344, "Every handover follows a fixed,", { fill: C.ink, "font-size": 13 }, g);
    TX(520, 364, "standardized procedure - like a real team.", { fill: C.ink, "font-size": 13 }, g);

    const b = banner(g, "Encode human workflow, not more chat",
      "MetaGPT turns Standard Operating Procedures of a software company into a multi-agent program", C.blue, 410);
    return {
      update: function (t) {
        fade(g, t, 0, 0.2);
        fade(b, t, 0.55, 0.8);
      }
    };
  }

  // S2: five roles
  function buildS2(g) {
    const roles = [
      ["Product Mgr", C.blue, ["WritePRD", "goals, user stories,", "requirement pool"]],
      ["Architect", C.violet, ["WriteDesign", "file lists, data", "structures, APIs"]],
      ["Project Mgr", C.teal, ["WriteTasks", "task list per", "file and module"]],
      ["Engineer", C.amber, ["WriteCode", "code + matching", "unit test cases"]],
      ["QA Engineer", C.green, ["WriteTests", "further tests over", "the delivered code"]]
    ];
    const cards = [];
    for (let i = 0; i < 5; i++) {
      const x = 60 + i * 172;
      const c = el("g", { opacity: 0 }, g);
      card(c, x, 150, 160, 170, roles[i][0], roles[i][1]);
      TX(x + 80, 206, roles[i][2][0], { fill: roles[i][1], "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, c);
      TX(x + 80, 236, roles[i][2][1], { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, c);
      TX(x + 80, 256, roles[i][2][2], { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, c);
      if (i < 4) arrow(x + 160, 235, x + 172, 235, C.dim, g);
      cards.push(c);
    }
    TX(60, 120, "Each role = one profile + one action; outputs are structured documents, never dialogue.", { fill: C.ink, "font-size": 13.5 }, g);
    const b = banner(g, "A simulated software company",
      "One-line requirement flows through five specialized LLM roles before any code ships", C.violet, 380);
    const b2 = el("g", { opacity: 0 }, g);
    TX(60, 456, "The paper's example: \"Make the 2048 sliding tile number puzzle game.\"", { fill: C.amber, "font-size": 13 }, b2);
    return {
      update: function (t) {
        fade(g, t, 0, 0.15);
        for (let i = 0; i < 5; i++) fade(cards[i], t, 0.1 + i * 0.12, 0.2 + i * 0.12);
        fade(b, t, 0.5, 0.7);
        fade(b2, t, 0.75, 0.9);
      }
    };
  }  // S3: message pool + publish-subscribe
  function buildS3(g) {
    const pool = el("g", { opacity: 0 }, g);
    el("rect", { x: 330, y: 200, width: 300, height: 140, rx: 12, fill: C.panel2, stroke: C.blue, "stroke-width": 1.6 }, pool);
    TX(480, 232, "Shared message pool", { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, pool);
    const msgs = ["PRD", "Design", "Tasks", "Code", "Tests"];
    for (let i = 0; i < 5; i++) {
      const mx = 352 + i * 54;
      el("rect", { x: mx, y: 254, width: 46, height: 26, rx: 6, fill: C.panel, stroke: C.line }, pool);
      TX(mx + 23, 271, msgs[i], { fill: C.ink, "font-size": 10.5, "text-anchor": "middle" }, pool);
    }
    TX(480, 312, "each message: content, sender, receiver", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, pool);

    const agents = [["PM", 120, 150], ["Architect", 120, 260], ["Engineer", 740, 150], ["QA", 740, 260]];
    const ag = [];
    for (let i = 0; i < 4; i++) {
      const a = el("g", { opacity: 0 }, g);
      const x = agents[i][1], y = agents[i][2];
      el("rect", { x: x, y: y, width: 110, height: 40, rx: 8, fill: C.panel, stroke: C.line }, a);
      TX(x + 55, y + 25, agents[i][0], { fill: C.ink, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, a);
      ag.push(a);
    }
    const arrows = el("g", { opacity: 0 }, g);
    arrow(230, 170, 330, 230, C.green, arrows);
    arrow(230, 280, 330, 300, C.green, arrows);
    arrow(740, 170, 630, 230, C.amber, arrows);
    arrow(740, 280, 630, 300, C.amber, arrows);
    const legend = el("g", { opacity: 0 }, g);
    TX(700, 340, "green: publish", { fill: C.green, "font-size": 12 }, legend);
    TX(700, 360, "amber: subscribe", { fill: C.amber, "font-size": 12 }, legend);
    TX(60, 120, "Agents receive exactly the message types their profile declares - no idle chatter.", { fill: C.ink, "font-size": 13.5 }, g);
    const b = banner(g, "Publish-subscribe routing",
      "Structured messages with sender and receiver metadata replace free-form agent dialogue", C.blue, 400);
    return {
      update: function (t) {
        fade(g, t, 0, 0.15);
        fade(pool, t, 0.15, 0.4);
        for (let i = 0; i < 4; i++) fade(ag[i], t, 0.3 + i * 0.08, 0.4 + i * 0.08);
        fade(arrows, t, 0.6, 0.8);
        fade(legend, t, 0.75, 0.9);
        fade(b, t, 0.5, 0.7);
      }
    };
  }

  // S4: executable feedback loop
  function buildS4(g) {
    const flow = el("g", { opacity: 0 }, g);
    chip(flow, 80, 140, 200, "Engineer writes code", C.amber);
    chip(flow, 80, 210, 200, "Run code + unit tests", C.blue);
    const q = el("g", {}, flow);
    el("polygon", { points: "180,270 260,305 180,340 100,305", fill: C.panel, stroke: C.line }, q);
    TX(180, 300, "tests pass?", { fill: C.ink, "font-size": 12, "text-anchor": "middle", "font-weight": 700 }, q);
    TX(180, 318, "(max 3 retries)", { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, q);
    arrow(180, 174, 180, 206, C.dim, flow);
    arrow(180, 244, 180, 268, C.dim, flow);
    const dbg = el("g", {}, flow);
    chip(dbg, 380, 300, 240, "Debug from memory,", C.red);
    chip(dbg, 380, 340, 240, "PRD, design, code files", C.red);
    arrow(190, 345, 376, 330, C.red, flow);
    TX(260, 360, "fail", { fill: C.red, "font-size": 12, "font-weight": 700 }, flow);
    arrow(376, 312, 284, 240, C.red, flow);
    const ok = el("g", {}, flow);
    chip(ok, 380, 200, 240, "Next task + QA tests", C.green);
    arrow(262, 298, 376, 226, C.green, flow);
    TX(300, 250, "pass", { fill: C.green, "font-size": 12, "font-weight": 700 }, ok);

    const stats = el("g", { opacity: 0 }, g);
    TX(660, 150, "Feedback loop pays off:", { fill: C.ink, "font-size": 13.5, "font-weight": 700 }, stats);
    chip(stats, 660, 170, 240, "+4.2% Pass@1 HumanEval", C.green);
    chip(stats, 660, 214, 240, "+5.4% Pass@1 MBPP", C.green);
    chip(stats, 660, 258, 240, "Executability 3.67 to 3.75", C.blue);
    chip(stats, 660, 302, 240, "Human revisions 2.25 to 0.83", C.blue);
    TX(660, 366, "Self-correction grounded in", { fill: C.dim, "font-size": 12 }, stats);
    TX(660, 384, "real execution, not model confidence.", { fill: C.dim, "font-size": 12 }, stats);

    const b = banner(g, "Run it, fail it, debug it - up to 3 retries",
      "The Engineer iterates using its own execution history and the structured documents", C.amber, 430);
    return {
      update: function (t) {
        fade(flow, t, 0, 0.25);
        fade(stats, t, 0.4, 0.65);
        fade(b, t, 0.7, 0.9);
      }
    };
  }  // S5: headline result
  function buildS5(g) {
    TX(60, 124, "Pass@1, single attempt, GPT-4 backend (Figure 4)", { fill: C.ink, "font-size": 14, "font-weight": 700 }, g);
    const bars = [
      ["Codex + CodeT", 65.8, C.dim],
      ["GPT-4", 67.0, C.dim],
      ["MetaGPT w/o Feedback", 81.7, C.blue],
      ["MetaGPT", 85.9, C.green]
    ];
    const rows = [];
    for (let i = 0; i < 4; i++) {
      const y = 150 + i * 52;
      const r = el("g", { opacity: 0 }, g);
      TX(70, y + 24, bars[i][0], { fill: C.ink, "font-size": 12.5, "text-anchor": "start" }, r);
      const bar = el("rect", { x: 300, y: y + 8, width: 0, height: 26, rx: 4, fill: bars[i][2] }, r);
      const val = TX(0, y + 26, "", { fill: bars[i][2], "font-size": 13, "font-weight": 700 }, r);
      rows.push({ r: r, bar: bar, val: val, w: bars[i][1] * 3.4, v: bars[i][1] });
    }
    TX(300, 368, "HumanEval scale: 0 to 100%", { fill: C.dim, "font-size": 11 }, g);

    const side = el("g", { opacity: 0 }, g);
    chip(side, 660, 150, 240, "MBPP: 87.7% Pass@1", C.green);
    chip(side, 660, 194, 240, "vs Codex + CodeT: 67.7%", C.dim);
    chip(side, 660, 238, 240, "SoftwareDev executability", C.blue);
    chip(side, 660, 282, 240, "MetaGPT 3.75 vs ChatDev 2.25", C.blue);
    TX(660, 350, "100% task completion rate claimed", { fill: C.amber, "font-size": 12 }, side);
    TX(660, 370, "on the sampled SoftwareDev tasks.", { fill: C.amber, "font-size": 12 }, side);

    const b = banner(g, "85.9% HumanEval - 87.7% MBPP",
      "A team of orchestrated agents beats every single-model baseline on both code benchmarks", C.green, 408);
    return {
      update: function (t) {
        fade(g, t, 0, 0.15);
        for (let i = 0; i < 4; i++) {
          const p = seg(t, 0.1 + i * 0.1, 0.25 + i * 0.1);
          fade(rows[i].r, t, 0.1 + i * 0.1, 0.16 + i * 0.1);
          rows[i].bar.setAttribute("width", rows[i].w * ease(p));
          rows[i].val.setAttribute("x", 306 + rows[i].w * ease(p));
          rows[i].val.textContent = rows[i].v.toFixed(1);
        }
        fade(side, t, 0.55, 0.75);
        fade(b, t, 0.75, 0.95);
      }
    };
  }

  const STEPS = [
    { title: "LLMs that chat drift", subtitle: "Why free-form multi-agent dialogue fails at code", footer: "MetaGPT (Hong et al., ICLR 2024 oral) - arXiv 2308.00352",
      caption: "Role-play agents exchange pleasantries and hallucinate; MetaGPT instead encodes Standard Operating Procedures as the program.",
      build: buildS1 },
    { title: "Five roles, five actions", subtitle: "Role specialization mirrors a real software company", footer: "Each role = one profile + one named action (WritePRD, WriteDesign, WriteTasks, WriteCode, WriteTests)",
      caption: "Product Manager, Architect, Project Manager, Engineer, QA Engineer - each with a fixed structured output.",
      build: buildS2 },
    { title: "One shared message pool", subtitle: "Publish-subscribe replaces chit-chat", footer: "Messages carry content, sender, and receiver metadata; agents subscribe by profile",
      caption: "Structured documents flow through a shared pool; agents see exactly what their role needs.",
      build: buildS3 },
    { title: "Executable feedback", subtitle: "Run, fail, debug - up to 3 retries", footer: "Debugging consults execution history, the PRD, the design, and the code files",
      caption: "Feedback adds 4.2% and 5.4% Pass@1 and cuts human revisions from 2.25 to 0.83.",
      build: buildS4 },
    { title: "The headline", subtitle: "Orchestrated SOPs beat single frontier models", footer: "Pass@1 on HumanEval and MBPP, GPT-4 backend (Figure 4; Table 1 for SoftwareDev)",
      caption: "85.9% HumanEval and 87.7% MBPP - state of the art among the paper's baselines.",
      build: buildS5 }
  ];  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
