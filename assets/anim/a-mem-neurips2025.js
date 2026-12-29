/* A-MEM: Agentic Memory for LLM Agents (NeurIPS 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/a-mem-neurips2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  /* a memory note card with left-aligned fields */
  function noteCard(g, x, y, w, h, title, fields, border, titleC) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: border || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + 16, y + 26, title, { "font-size": 15, "font-weight": 700, fill: titleC || C.ink });
    for (var i = 0; i < fields.length; i++) {
      TX(g, x + 16, y + 52 + i * 22, fields[i], { "font-size": 13, fill: C.sub });
    }
  }

  /* ---------- scene 1: flat memory fails ---------- */
  step("Long chats get re-sent whole or chunked into pages; either way the facts a multi-hop question needs sit far from the query.", "", function (g) {
    panel(g, 40, 110, 430, 340, "Flat long-term memory");
    for (var i = 0; i < 13; i++) {
      S("rect", { x: 62, y: 148 + i * 20, width: 386, height: 8, rx: 4, fill: i === 5 ? C.red : C.line, opacity: i === 5 ? 0.9 : 0.75 }, g);
    }
    TX(g, 62, 432, "35 sessions, ~9K tokens each", { "font-size": 13, fill: C.dim });
    TX(g, 120, 268, "fact needed here, session 3", { "font-size": 13, fill: C.red });
    TX(g, 62, 458, "Full history ~16,900 tokens per query", { "font-size": 14, fill: C.red });

    panel(g, 500, 110, 420, 340, "Why that breaks", C.red);
    bullets(g, 522, 160, [
      "multi-hop Q: \"Where did Ana move",
      "after the Tokyo trip?\" - two facts,",
      "one in session 3, one in session 27",
      "",
      "MemGPT multi-hop F1: 25.52",
      "LoCoMo full-history F1: 18.41",
      "",
      "Re-reading everything does not help:",
      "the needed lines drown in context."
    ], C.sub, 15, 26);
  });

  /* ---------- scene 2: note construction ---------- */
  step("Every interaction is distilled once, at write time, into a self-contained note: keywords, tags and the LLM's own context.", "", function (g) {
    noteCard(g, 55, 130, 320, 86, "raw interaction  (content, time)", [
      "\"Booked the Tokyo trip for autumn\"",
      "session 12,  -  timestamp t"
    ], C.line, C.ink);
    S("rect", { x: 140, y: 262, width: 150, height: 58, rx: 10, fill: C.panel, stroke: C.purple, "stroke-width": 1.8 }, g);
    TX(g, 162, 288, "LLM", { "font-size": 17, "font-weight": 700, fill: C.purple });
    TX(g, 162, 310, "prompt Pₛ₁", { "font-size": 13, fill: C.sub });
    arrow(g, 215, 216, 215, 258, C.purple);

    noteCard(g, 480, 120, 420, 210, "memory note  mᵢ", [
      "content   cᵢ  : booked Tokyo trip",
      "time      tᵢ  : session 12",
      "keywords  Kᵢ  : Tokyo, flight, hotel",
      "tags      Gᵢ  : travel, booking",
      "context   Xᵢ  : plans fixed after storm",
      "embedding eᵢ  : frozen, from all fields"
    ], C.teal, C.teal);
    arrow(g, 294, 285, 476, 240, C.teal);

    S("rect", { x: 55, y: 368, width: 845, height: 66, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 75, 396, "Enrich at write time, not read time:", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 75, 420, "retrieval later ranks notes by eᵢ and reads only the distilled fields - never the raw history.", { "font-size": 14, fill: C.sub });
  });

  /* ---------- scene 3: link generation ---------- */
  step("Cosine similarity only proposes candidates; the LLM reads the new note next to them and writes explicit links.", "", function (g) {
    panel(g, 40, 110, 430, 340, "Top-k neighbors (cosine)");
    var pts = [[100, 180], [200, 160], [320, 185], [130, 260], [350, 260], [100, 350], [215, 380], [330, 350]];
    var near = [1, 4, 6];
    for (var i = 0; i < pts.length; i++) {
      var isNear = near.indexOf(i) >= 0;
      S("circle", { cx: pts[i][0], cy: pts[i][1], r: 13, fill: isNear ? C.blue : C.line, stroke: C.bg, "stroke-width": 2 }, g);
    }
    S("circle", { cx: 230, cy: 275, r: 16, fill: C.teal, stroke: C.bg, "stroke-width": 2 }, g);
    TX(g, 254, 281, "new note", { "font-size": 13, fill: C.teal });
    TX(g, 62, 428, "only top-k notes are candidates -", { "font-size": 13, fill: C.dim });
    TX(g, 62, 446, "work per insert stays bounded", { "font-size": 13, fill: C.dim });

    panel(g, 500, 110, 420, 340, "LLM picks the links", C.purple);
    bullets(g, 522, 160, [
      "cosine ranks - it cannot see cause",
      "\"trip booked\"  ->  \"hotel cancelled\"",
      "",
      "LLM reads new note + top-k  (Pₛ₂)",
      "and returns explicit links Lᵢ:",
      "  flight -> hotel,  Tokyo -> autumn",
      "",
      "Links are named relations, not scores."
    ], C.sub, 15, 26);
  });

  /* ---------- scene 4: memory evolution ---------- */
  step("The step with no precedent before: old notes are rewritten when new experiences change what they mean.", "", function (g) {
    noteCard(g, 55, 120, 390, 108, "old note  mⱼ", [
      "tags:    summer plans",
      "context: trip undecided, storm risk"
    ], C.blue, C.blue);
    noteCard(g, 515, 120, 390, 108, "new note  mₙ", [
      "fact: trip confirmed for autumn",
      "tags:  travel, booking"
    ], C.teal, C.teal);
    S("rect", { x: 400, y: 268, width: 160, height: 56, rx: 10, fill: C.panel, stroke: C.purple, "stroke-width": 1.8 }, g);
    TX(g, 422, 292, "LLM", { "font-size": 17, "font-weight": 700, fill: C.purple });
    TX(g, 422, 314, "prompt Pₛ₃", { "font-size": 13, fill: C.sub });
    arrow(g, 250, 228, 420, 266, C.blue);
    arrow(g, 710, 228, 540, 266, C.teal);
    arrow(g, 480, 324, 480, 356, C.purple);
    noteCard(g, 250, 360, 460, 106, "evolved note  mⱼ*", [
      "tags:    summer plans,  autumn update",
      "context: trip now set for autumn"
    ], C.orange, C.orange);
    TX(g, 62, 300, "Memory is not", { "font-size": 14, fill: C.ink });
    TX(g, 62, 320, "append-only:", { "font-size": 14, fill: C.ink });
    TX(g, 62, 348, "old notes acquire", { "font-size": 13, fill: C.dim });
    TX(g, 62, 366, "new meanings.", { "font-size": 13, fill: C.dim });
  });

  /* ---------- scene 5: headline results ---------- */
  step("Rich-but-few beats exhaustive context: about double the multi-hop accuracy on a seventh of the tokens.", "", function (g) {
    panel(g, 40, 110, 450, 260, "LoCoMo multi-hop F1 (GPT-4o-mini)");
    var bars = [
      ["A-MEM", 45.85, C.teal],
      ["MemGPT", 25.52, C.blue],
      ["full history", 18.41, C.dim]
    ];
    for (var i = 0; i < bars.length; i++) {
      var y = 168 + i * 62, w = bars[i][1] / 50 * 280;
      TX(g, 62, y + 4, bars[i][0], { "font-size": 14, fill: C.sub });
      S("rect", { x: 175, y: y - 14, width: w, height: 24, rx: 5, fill: bars[i][2], opacity: 0.85 }, g);
      TX(g, 183 + w, y + 4, bars[i][1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: bars[i][2] });
    }

    panel(g, 520, 110, 400, 128, "Tokens per answer");
    var tb = [["A-MEM", 2520, C.teal], ["MemGPT", 16977, C.blue]];
    for (var j = 0; j < tb.length; j++) {
      var ty = 166 + j * 42, tw = tb[j][1] / 17000 * 230;
      TX(g, 540, ty + 4, tb[j][0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 620, y: ty - 12, width: tw, height: 20, rx: 5, fill: tb[j][2], opacity: 0.85 }, g);
      TX(g, 628 + tw, ty + 4, tb[j][1].toLocaleString("en-US"), { "font-size": 14, "font-weight": 700, fill: tb[j][2] });
    }

    panel(g, 520, 262, 400, 108, "Ablation (Table 3)");
    TX(g, 540, 322, "drop links + evolution:", { "font-size": 14, fill: C.sub });
    TX(g, 540, 346, "multi-hop 45.85  ->  24.55", { "font-size": 15, "font-weight": 700, fill: C.red });
    TX(g, 540, 366, "links are the load-bearing module", { "font-size": 12, fill: C.dim });

    S("rect", { x: 40, y: 392, width: 880, height: 66, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 420, "DialSim F1:  A-MEM 3.45   vs   LoCoMo 2.55   vs   MemGPT 1.18      -      under $0.0003 per memory operation", { "font-size": 15, fill: C.ink });
    TX(g, 60, 444, "same idea on six foundation models, from GPT-4o-mini down to a local Llama 3.2-1B", { "font-size": 13, fill: C.dim });
  });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Memory that drowns in context", "Every interaction becomes a rich note", "Links the LLM chooses itself", "Old notes evolve with new facts", "Twice the hops, a fraction of the tokens"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  A-MEM (Xu, Mei, Gao, Tan, Liang, Zhang, NeurIPS 2025)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();