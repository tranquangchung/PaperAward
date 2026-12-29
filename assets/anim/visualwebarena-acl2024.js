(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(x, y, txt, attrs, parent) {
    const t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44",
    ink: "#e8eefc", dim: "#93a3c0", line: "#33415e",
    blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };

  // scene 1: text-only agents cannot see what the page shows
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "The page is visual · the tree is not", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const task = el("g", { opacity: 0 }, g);
    el("rect", { x: 130, y: 146, width: 700, height: 52, rx: 10, fill: C.panel, stroke: C.line }, task);
    TX(480, 168, "Task: “Buy the cheapest color photo printer and send it to", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, task);
    TX(480, 187, "Emily's place (as shown in the image).”", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, task);
    // left: accessibility tree
    const treeP = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 218, width: 380, height: 210, rx: 12, fill: C.panel, stroke: C.line }, treeP);
    TX(260, 244, "Text-only agent · accessibility tree", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, treeP);
    const mono = { "font-size": 12, fill: C.dim, "font-family": "monospace" };
    TX(92, 272, "[48]  link \"Printers\"", mono, treeP);
    TX(92, 294, "[102] item \"Photo Printer X\"  $89", mono, treeP);
    TX(92, 316, "[103] item \"Photo Printer Y\"  $79", mono, treeP);
    TX(92, 338, "[104] item \"LaserJet Z\"       $74", mono, treeP);
    const warn = el("g", { opacity: 0 }, treeP);
    el("rect", { x: 92, y: 352, width: 336, height: 56, rx: 8, fill: "#2a1620", stroke: C.red }, warn);
    TX(260, 374, "no colors · no thumbnails · no icons", { fill: C.red, "font-size": 12, "text-anchor": "middle" }, warn);
    TX(260, 394, "which listing matches the pictured printer?", { fill: C.red, "font-size": 12, "text-anchor": "middle" }, warn);
    const badRes = el("g", { opacity: 0 }, treeP);
    TX(260, 460, "✗ GPT-4 text-only: 7.25% overall (Table 3)", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, badRes);
    // right: screenshot
    const shotP = el("g", { opacity: 0 }, g);
    el("rect", { x: 510, y: 218, width: 380, height: 210, rx: 12, fill: C.panel, stroke: C.line }, shotP);
    TX(700, 244, "GPT-4V agent · sees the screenshot", { fill: C.dim, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, shotP);
    const th = [[540, 262, "#3b5a86"], [640, 262, "#7a4a63"], [740, 262, "#3f6b52"]];
    th.forEach(function (t, i) {
      el("rect", { x: t[0], y: t[1], width: 84, height: 62, rx: 6, fill: t[2], stroke: C.line }, shotP);
      TX(t[0] + 42, t[1] + 36, "img " + (i + 1), { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, shotP);
    });
    el("rect", { x: 736, y: 258, width: 92, height: 70, rx: 8, fill: "none", stroke: C.amber, "stroke-width": 3 }, shotP);
    TX(782, 344, "the pictured model", { fill: C.amber, "font-size": 11, "text-anchor": "middle" }, shotP);
    TX(700, 372, "color, thumbnail and layout are all visible;", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, shotP);
    TX(700, 390, "the agent clicks the matching listing.", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, shotP);
    const goodRes = el("g", { opacity: 0 }, shotP);
    TX(700, 460, "✓ every task requires looking at the page", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, goodRes);
    return {
      update: function (t) {
        task.setAttribute("opacity", seg(t, 0, 0.15));
        treeP.setAttribute("opacity", seg(t, 0.12, 0.3));
        warn.setAttribute("opacity", seg(t, 0.3, 0.45));
        badRes.setAttribute("opacity", seg(t, 0.45, 0.58));
        shotP.setAttribute("opacity", seg(t, 0.5, 0.68));
        goodRes.setAttribute("opacity", seg(t, 0.72, 0.88));
      }
    };
  }

  // scene 2: the benchmark itself
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "910 visually grounded tasks · three live sites", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const cards = [
      { x: 60, name: "Classifieds", lines: ["NEW · OSClass CMS", "65,955 listings", "post · search · comment"], share: "25.5%", col: C.blue },
      { x: 370, name: "Shopping", lines: ["from WebArena / WebShop", "Amazon product data", "browse · buy · review"], share: "50.9%", col: C.violet },
      { x: 680, name: "Reddit", lines: ["from WebArena", "31,464 image posts", "forums · posts · comments"], share: "18.7%", col: C.teal }
    ];
    cards.forEach(function (cd, i) {
      const cg = el("g", { opacity: 0 }, g);
      el("rect", { x: cd.x, y: 150, width: 220, height: 150, rx: 12, fill: C.panel, stroke: C.line }, cg);
      el("rect", { x: cd.x, y: 150, width: 220, height: 6, rx: 3, fill: cd.col }, cg);
      TX(cd.x + 110, 180, cd.name, { fill: C.ink, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, cg);
      TX(cd.x + 110, 204, cd.lines[0], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, cg);
      TX(cd.x + 110, 226, cd.lines[1], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, cg);
      TX(cd.x + 110, 246, cd.lines[2], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, cg);
      TX(cd.x + 110, 282, cd.share + " of tasks", { fill: cd.col, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, cg);
      cg.setAttribute("data-i", i);
    });
    const multi = el("g", { opacity: 0 }, g);
    TX(480, 330, "+ 4.9% multi-site tasks (span two sites, some cite self-hosted Wikipedia)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, multi);
    const stats = el("g", { opacity: 0 }, g);
    el("rect", { x: 100, y: 352, width: 760, height: 96, rx: 12, fill: C.panel2, stroke: C.line }, stats);
    TX(480, 380, "314 intent templates → 910 tasks (avg 2.9 per template) · 6 grad students seeded them", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, stats);
    TX(480, 404, "25.2% of tasks include input images · 46 tasks (5.1%) are unachievable on purpose", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, stats);
    TX(480, 428, "action difficulty: easy 1-3 steps · medium 4-9 · hard 10+ · reward = programmatic final-state check", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, stats);
    return {
      update: function (t) {
        const gs = g.querySelectorAll("g[data-i]");
        for (let i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", seg(t, 0.05 + i * 0.12, 0.2 + i * 0.12));
        multi.setAttribute("opacity", seg(t, 0.45, 0.6));
        stats.setAttribute("opacity", seg(t, 0.62, 0.85));
      }
    };
  }
  // scene 3: Set-of-Marks agent loop
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Set-of-Marks: boxes + IDs make clicking a choice", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // plain page
    const pg = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 150, width: 200, height: 230, rx: 10, fill: C.panel, stroke: C.line }, pg);
    TX(160, 174, "raw screenshot", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, pg);
    for (let r = 0; r < 4; r++) {
      el("rect", { x: 76, y: 190 + r * 44, width: 168, height: 36, rx: 5, fill: C.panel2, stroke: C.line }, pg);
      el("rect", { x: 82, y: 196 + r * 44, width: 24, height: 24, rx: 4, fill: "#3b5a86" }, pg);
      TX(116, 212 + r * 44, "post row " + (r + 1), { fill: C.dim, "font-size": 10 }, pg);
    }
    // annotated page
    const sp = el("g", { opacity: 0 }, g);
    el("rect", { x: 300, y: 150, width: 240, height: 230, rx: 10, fill: C.panel, stroke: C.line }, sp);
    TX(420, 174, "SoM screenshot (JS overlay)", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, sp);
    const boxes = [[316, 190, "[7]"], [316, 234, "[8]"], [316, 278, "[31]"], [430, 190, "[9]"], [430, 234, "[41]"], [430, 278, "[12]"]];
    boxes.forEach(function (b) {
      el("rect", { x: b[0], y: b[1], width: 96, height: 34, rx: 5, fill: C.panel2, stroke: b[2] === "[31]" ? C.amber : C.blue, "stroke-width": b[2] === "[31]" ? 3 : 1.5 }, sp);
      TX(b[0] + 6, b[1] + 14, b[2], { fill: b[2] === "[31]" ? C.amber : C.blue, "font-size": 11, "font-weight": 700 }, sp);
      TX(b[0] + 6, b[1] + 28, "element", { fill: C.dim, "font-size": 9 }, sp);
    });
    // element list
    const lst = el("g", { opacity: 0 }, sp);
    const mono = { "font-size": 10, fill: C.dim, "font-family": "monospace" };
    TX(316, 344, "[7] [A] [Comments]", mono, lst);
    TX(316, 360, "[9] [IMG] [pumpkin picture]", mono, lst);
    TX(316, 376, "[31] [A] kneechalice  ← target", mono, lst);
    // agent log
    const log = el("g", { opacity: 0 }, g);
    el("rect", { x: 580, y: 150, width: 320, height: 230, rx: 10, fill: C.panel, stroke: C.line }, log);
    TX(740, 174, "agent trajectory (Reddit task #139)", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, log);
    const steps = ["1  search \"/f/memes\"  (fails)", "2  click [1]  forum list", "3  click [20]  /f/memes", "4  click [54]  post profile", "5  click [41]  block button", "6  click [31]  confirm block"];
    steps.forEach(function (s, i) {
      const hit = i === 5;
      TX(600, 202 + i * 26, s, { fill: hit ? C.amber : C.dim, "font-size": 12, "font-weight": hit ? 700 : 400, "font-family": "monospace" }, log);
    });
    // loop strip
    const loop = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 402, width: 840, height: 62, rx: 12, fill: C.panel2, stroke: C.line }, loop);
    TX(480, 426, "observe (screenshot + SoM + BLIP-2 captions) → VLM → one action from click/type/goto/stop", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, loop);
    TX(480, 448, "→ browser executes → repeat → stop → reward r = 1 iff final state matches the goal", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, loop);
    return {
      update: function (t) {
        pg.setAttribute("opacity", seg(t, 0, 0.15));
        sp.setAttribute("opacity", seg(t, 0.15, 0.35));
        lst.setAttribute("opacity", seg(t, 0.35, 0.5));
        log.setAttribute("opacity", seg(t, 0.5, 0.7));
        loop.setAttribute("opacity", seg(t, 0.72, 0.9));
      }
    };
  }

  // scene 4: the vision ladder (Table 3 overall)
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Adding vision climbs the ladder · humans stay far above", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const base = 452, k = 3.1; // px per percent, 100% = 310px
    const bars = [
      { x: 110, lab: "GPT-4\ntext-only", v: 7.25, col: C.blue, show: "7.25%" },
      { x: 290, lab: "GPT-4\n+ captions", v: 12.75, col: C.blue, show: "12.75%" },
      { x: 470, lab: "GPT-4V\nmultimodal", v: 15.05, col: C.violet, show: "15.05%" },
      { x: 650, lab: "GPT-4V\n+ SoM", v: 16.37, col: C.violet, show: "16.37%" },
      { x: 830, lab: "Human", v: 88.7, col: C.green, show: "88.70%" }
    ];
    el("line", { x1: 70, y1: base, x2: 910, y2: base, stroke: C.line }, g);
    [25, 50, 75].forEach(function (p) {
      el("line", { x1: 70, y1: base - p * k, x2: 910, y2: base - p * k, stroke: C.line, "stroke-dasharray": "3 5", opacity: 0.5 }, g);
      TX(62, base - p * k + 4, p + "%", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, g);
    });
    const rects = [], vals = [];
    bars.forEach(function (b, i) {
      const r = el("rect", { x: b.x, y: base, width: 90, height: 0, rx: 6, fill: b.col, opacity: b.col === C.green ? 0.85 : 1 }, g);
      rects.push(r);
      const v = TX(b.x + 45, base - b.v * k - 8, b.show, { fill: b.col, "font-size": 14, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
      vals.push(v);
      const l1 = b.lab.split("\n")[0], l2 = b.lab.split("\n")[1];
      TX(b.x + 45, base + 22, l1, { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      TX(b.x + 45, base + 38, l2, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    });
    const deltas = el("g", { opacity: 0 }, g);
    const dl = [[200, "+5.50 captions"], [380, "+2.30 vision"], [560, "+1.32 SoM"]];
    dl.forEach(function (d) {
      TX(d[0], 170, d[1], { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, deltas);
    });
    TX(480, 200, "each upgrade of the observation space buys real success (Table 3, overall SR)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, deltas);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          const s = seg(t, 0.05 + i * 0.13, 0.2 + i * 0.13);
          const h = b.v * k * s;
          rects[i].setAttribute("height", h);
          rects[i].setAttribute("y", base - h);
          vals[i].setAttribute("opacity", s > 0.95 ? 1 : 0);
          vals[i].setAttribute("y", base - h - 8);
        });
        deltas.setAttribute("opacity", seg(t, 0.75, 0.92));
      }
    };
  }
  // scene 5: where it still fails (Table 4 + Fig 10)
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "OCR hurts · matching doesn't · long runs fail", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // left panel: subsets
    const lp = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 146, width: 400, height: 318, rx: 12, fill: C.panel, stroke: C.line }, lp);
    TX(260, 172, "GPT-4V + SoM by subset (Table 4)", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, lp);
    TX(150, 194, "■ subset", { fill: C.red, "font-size": 11 }, lp);
    TX(260, 194, "■ the rest", { fill: C.teal, "font-size": 11 }, lp);
    const groups = [
      { x: 90, name: "OCR req.", a: 13.4, b: 16.9 },
      { x: 220, name: "Img match", a: 18.9, b: 16.2 },
      { x: 350, name: "Img input", a: 19.0, b: 14.9 }
    ];
    const gb = 430, gk = 11; // px per percent
    el("line", { x1: 80, y1: gb, x2: 440, y2: gb, stroke: C.line }, lp);
    const gr = [];
    groups.forEach(function (gp) {
      const r1 = el("rect", { x: gp.x, y: gb, width: 26, height: 0, rx: 4, fill: C.red }, lp);
      const r2 = el("rect", { x: gp.x + 30, y: gb, width: 26, height: 0, rx: 4, fill: C.teal }, lp);
      const v1 = TX(gp.x + 13, gb - gp.a * gk - 6, gp.a + "%", { fill: C.red, "font-size": 11, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, lp);
      const v2 = TX(gp.x + 43, gb - gp.b * gk - 6, gp.b + "%", { fill: C.teal, "font-size": 11, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, lp);
      TX(gp.x + 28, gb + 20, gp.name, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, lp);
      gr.push([r1, r2, v1, v2, gp]);
    });
    // right panel: trajectory decay
    const rp = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 146, width: 400, height: 318, rx: 12, fill: C.panel, stroke: C.line }, rp);
    TX(700, 172, "pass rate vs trajectory length (Fig 10)", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, rp);
    const pts = [22.0, 11.4, 16.0, 14.7, 10.8, 21.1, 9.9];
    const px0 = 540, pw = 320, py0 = 400, pk = 8.5; // px per percent
    el("line", { x1: px0 - 14, y1: py0, x2: px0 + pw + 10, y2: py0, stroke: C.line }, rp);
    const path = pts.map(function (p, i) { return (i ? "L" : "M") + (px0 + i * (pw / 6)) + " " + (py0 - p * pk); }).join(" ");
    const line = el("path", { d: path, fill: "none", stroke: C.violet, "stroke-width": 3, "stroke-dasharray": 700, "stroke-dashoffset": 700 }, rp);
    const dots = [];
    pts.forEach(function (p, i) {
      const c = el("circle", { cx: px0 + i * (pw / 6), cy: py0 - p * pk, r: 5, fill: C.violet, opacity: 0 }, rp);
      dots.push(c);
      if (i === 0) TX(px0 + i * (pw / 6), py0 - p * pk - 12, p.toFixed(1) + "%", { fill: C.violet, "font-size": 12, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, rp);
      if (i === 6) TX(px0 + i * (pw / 6) - 4, py0 - p * pk + 20, p.toFixed(1) + "%", { fill: C.violet, "font-size": 12, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, rp);
      TX(px0 + i * (pw / 6), py0 + 18, (i * 5) + "-" + (i * 5 + 5), { fill: C.dim, "font-size": 9, "text-anchor": "middle" }, rp);
    });
    TX(700, 452, "0-2 actions: 22.0% pass · 30+: 9.9% (GPT-4V + SoM)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, rp);
    return {
      update: function (t) {
        lp.setAttribute("opacity", seg(t, 0, 0.15));
        rp.setAttribute("opacity", seg(t, 0.1, 0.25));
        gr.forEach(function (row, i) {
          const s = seg(t, 0.15 + i * 0.1, 0.3 + i * 0.1);
          row[0].setAttribute("height", row[4].a * gk * s);
          row[0].setAttribute("y", gb - row[4].a * gk * s);
          row[1].setAttribute("height", row[4].b * gk * s);
          row[1].setAttribute("y", gb - row[4].b * gk * s);
          row[2].setAttribute("opacity", s > 0.95 ? 1 : 0);
          row[3].setAttribute("opacity", s > 0.95 ? 1 : 0);
        });
        const ls = seg(t, 0.5, 0.8);
        line.setAttribute("stroke-dashoffset", 700 * (1 - ls));
        dots.forEach(function (d, i) { d.setAttribute("opacity", ls > (i + 0.5) / 7 ? 1 : 0); });
        const labels = rp.querySelectorAll("text");
        for (let i = 0; i < labels.length; i++) {
          if (labels[i].textContent === "22.0%" || labels[i].textContent === "9.9%") labels[i].setAttribute("opacity", ls > 0.9 ? 1 : 0);
        }
      }
    };
  }

  // scene 6: headline gap
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "16.4% vs 88.7%: the gap is the research agenda", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const base = 400, k = 2.6;
    el("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line }, g);
    const a = el("rect", { x: 220, y: base, width: 150, height: 0, rx: 8, fill: C.violet }, g);
    const h = el("rect", { x: 590, y: base, width: 150, height: 0, rx: 8, fill: C.green, opacity: 0.9 }, g);
    const av = TX(295, base - 16.37 * k - 12, "16.37%", { fill: C.violet, "font-size": 26, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
    const hv = TX(665, base - 88.7 * k - 12, "88.70%", { fill: C.green, "font-size": 26, "font-weight": 800, "text-anchor": "middle", opacity: 0 }, g);
    TX(295, base + 26, "GPT-4V + SoM", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(295, base + 44, "best agent (Table 3)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    TX(665, base + 26, "Humans", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(665, base + 44, "7 students · 230 tasks", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    const gap = el("g", { opacity: 0 }, g);
    el("rect", { x: 408, y: 200, width: 144, height: 44, rx: 10, fill: "#2a1620", stroke: C.red }, gap);
    TX(480, 228, "72.3-pt gap", { fill: C.red, "font-size": 17, "font-weight": 800, "text-anchor": "middle" }, gap);
    const prog = el("g", { opacity: 0 }, g);
    el("rect", { x: 130, y: 452, width: 700, height: 34, rx: 10, fill: C.panel2, stroke: C.line }, prog);
    TX(480, 474, "after the deadline (Table 5): GPT-4o 19.78% · Gemini-Pro-1.5 11.98% · Llama-3-70B 9.78%", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, prog);
    return {
      update: function (t) {
        const sa = seg(t, 0.05, 0.3), sh = seg(t, 0.25, 0.55);
        a.setAttribute("height", 16.37 * k * sa);
        a.setAttribute("y", base - 16.37 * k * sa);
        h.setAttribute("height", 88.7 * k * sh);
        h.setAttribute("y", base - 88.7 * k * sh);
        av.setAttribute("opacity", sa > 0.95 ? 1 : 0);
        av.setAttribute("y", base - 16.37 * k - 12);
        hv.setAttribute("opacity", sh > 0.95 ? 1 : 0);
        hv.setAttribute("y", base - 88.7 * k - 12);
        gap.setAttribute("opacity", seg(t, 0.6, 0.75));
        prog.setAttribute("opacity", seg(t, 0.78, 0.92));
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "Text-only GPT-4: 7.25% overall. The tree hides color, icons, thumbnails.", caption: "Setup: every task needs the page's pixels, which accessibility trees drop." },
    { build: scene2, footer: "910 tasks · 314 templates · 25.2% with image inputs · 46 unachievable (5.1%).", caption: "Benchmark: three self-hosted sites, rewards written as programmatic checks." },
    { build: scene3, footer: "SoM: boxes + IDs on the screenshot; the agent answers click [31].", caption: "Agent: observation → one action → browser → repeat → stop → final-state reward." },
    { build: scene4, footer: "GPT-4 7.25% → +caps 12.75% → GPT-4V 15.05% → +SoM 16.37% (Table 3).", caption: "Results: each richer observation space buys measurable success." },
    { build: scene5, footer: "OCR hurts (13.4 vs 16.9); match & inputs don't; long runs fail (Table 4).", caption: "Analysis: subset slices and trajectory lengths localize the bottlenecks." },
    { build: scene6, footer: "Headline: best agent 16.37% vs humans 88.70% - a 72.3-point gap.", caption: "Headline: vision helps, yet web agents remain far from human level." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "VisualWebArena: Agents Must See the Page", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Koh et al. (ACL 2024): 910 visually grounded web tasks; best agent 16.4% vs humans 88.7%", { "font-size": 15, fill: C.dim }, svg);
    el("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(40, 522, "", { "font-size": 15, fill: C.dim }, svg);
    var scenes = STEPS.map(function (st) {
      var gr = el("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = Math.min(Math.max(parseInt(q, 10) - 1, 0), scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp01(t));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    host._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();