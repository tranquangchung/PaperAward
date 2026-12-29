/* assets/anim/personaplex-arxiv2026.js - animated explainer for
   PersonaPlex: Voice and Role Control for Full Duplex Conversational
   Speech Models (arXiv 2026). Engine shared lineage, no libraries.
 * Usage: <script src="assets/anim/personaplex-arxiv2026.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* local helpers for this paper's scenes */
  function laneRect(g, x, y, w, col) {
    return S("rect", { x: x, y: y, width: w, height: 34, rx: 6, fill: "#131a22", stroke: col, "stroke-width": 1.5 }, g);
  }
  function wave(g, x, y, w, col, amp, n) {
    var pts = [], i, px;
    for (i = 0; i <= n; i++) {
      px = x + (w * i) / n;
      pts.push(px.toFixed(1) + "," + (y + Math.sin(i * 1.7) * amp * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.53)))).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 2 }, g);
  }
  function sine(g, x, y, w, col, n) {
    var pts = [], i, px;
    for (i = 0; i <= n; i++) {
      px = x + (w * i) / n;
      pts.push(px.toFixed(1) + "," + (y + Math.sin(i * 0.85) * 8).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 2 }, g);
  }
  function blk(g, x, y, w, h, col, txt, tcol) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: col }, g);
    if (txt) TX(g, x + w / 2, y + h / 2 + 4, txt, { "font-size": 12, "text-anchor": "middle", fill: tcol || "#0e1217", "font-weight": 700 });
    return r;
  }

  /* ================= scene 1 — three duplex channels + hybrid prompt ================= */
  step(
    "PersonaPlex is a Moshi-style duplex model: three streams run in parallel - live user audio, agent text, and agent audio. The Hybrid System Prompt is just extra content prepended to those streams: a voice sample on the agent audio channel and the role text on the agent text channel, played voice-first. After the prefix the model generates text and audio autoregressively while it keeps listening.",
    "Three channels, one prefix: voice sample + role text, then full duplex generation",
    function (g) {
      var lanes = [
        { y: 160, label: "user audio", col: C.blue },
        { y: 220, label: "agent text", col: C.teal },
        { y: 280, label: "agent audio", col: C.purple }
      ];
      var LX = 170, LW = 720, i, L;
      var laneEls = [];
      for (i = 0; i < 3; i++) {
        L = lanes[i];
        TX(g, LX - 14, L.y + 22, L.label, { "font-size": 14, "text-anchor": "end", fill: L.col });
        laneEls.push(laneRect(g, LX, L.y, LW, C.line));
      }
      var PX = LX + 20, PW = 300, GY = 142, GH = 180;
      var pr = S("rect", { x: PX, y: GY, width: PW, height: GH, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, g);
      TX(g, PX + PW / 2, 130, "Hybrid System Prompt (prefill)", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      var GX = PX + PW + 20, GW = LX + LW - GX - 14;
      var gr = S("rect", { x: GX, y: GY, width: GW, height: GH, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, GX + GW / 2, 130, "live duplex generation", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var pgrp = S("g", {}, g), ggrp = S("g", {}, g);
      sine(pgrp, PX + 16, 177, PW - 32, C.blue, 60);
      for (i = 0; i < 4; i++) blk(pgrp, PX + 18 + i * 62, 228, 54, 18, "#3d4956");
      blk(pgrp, PX + 18 + 4 * 62, 228, 54, 18, C.teal, "role");
      TX(pgrp, PX + PW / 2, 268, "role text tokens", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      wave(pgrp, PX + 16, 297, 190, C.purple, 9, 46);
      blk(pgrp, PX + 220, 288, 26, 18, C.orange);
      TX(pgrp, PX + 233, 282, "delim", { "font-size": 11, "text-anchor": "middle", fill: C.orange });
      TX(pgrp, 300, 336, "voice sample", { "font-size": 12, "text-anchor": "middle", fill: C.purple });
      wave(ggrp, GX + 16, 177, GW - 32, C.blue, 9, 60);
      for (i = 0; i < 3; i++) blk(ggrp, GX + 18 + i * 62, 228, 54, 18, "#274238");
      wave(ggrp, GX + 16, 297, GW - 32, C.purple, 9, 60);
      var boxes = [
        { x: 200, w: 150, t: "Mimi codec" },
        { x: 400, w: 190, t: "Temporal transformer" },
        { x: 640, w: 190, t: "Depth transformer" }
      ];
      var bgrp = S("g", {}, g);
      for (i = 0; i < 3; i++) {
        S("rect", { x: boxes[i].x, y: 350, width: boxes[i].w, height: 40, rx: 8, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, bgrp);
        TX(bgrp, boxes[i].x + boxes[i].w / 2, 375, boxes[i].t, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      arrow(bgrp, 230, 324, 230, 348, C.sub);
      arrow(bgrp, 350, 370, 398, 370, C.sub);
      arrow(bgrp, 590, 370, 638, 370, C.sub);
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "stream channels" },
        { x: 480, c: C.purple, label: "transformer stages" },
        { x: 760, c: C.teal, label: "tokens per sequence" }
      ]);
      ctr.set(["3", "2", "2048"]);
      return {
        update: function (t) {
          var e = ease(t), o;
          for (i = 0; i < 3; i++) laneEls[i].setAttribute("width", LW * clamp(e * 1.8 - i * 0.12, 0, 1));
          o = clamp(e * 2.2 - 0.4, 0, 1); pr.setAttribute("opacity", o); pgrp.setAttribute("opacity", o);
          o = clamp(e * 2.2 - 0.9, 0, 1); gr.setAttribute("opacity", o); ggrp.setAttribute("opacity", o);
          o = clamp(e * 2.2 - 1.3, 0, 1); bgrp.setAttribute("opacity", o);
        }
      };
    }
  );

  /* ================= scene 2 — voice segment ================= */
  step(
    "The prompt is played voice-first. The voice segment puts a short sample of the target speaker on the agent audio channel - that single sample is the entire cloning signal. The agent text channel is padded, the user channel carries a 440 Hz sine so stream statistics stay realistic during prefill, and custom delimiters mark where each segment ends.",
    "Voice segment: speaker sample on agent audio, text padded, user channel = 440 Hz sine",
    function (g) {
      var rows = [
        { y: 170, label: "agent audio", col: C.purple },
        { y: 240, label: "agent text", col: C.teal },
        { y: 310, label: "user audio", col: C.blue }
      ];
      var X0 = 210, X1 = 750, i, R;
      TX(g, 480, 128, "Prompt segment 1: voice (played first)", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 3; i++) {
        R = rows[i];
        TX(g, X0 - 14, R.y + 22, R.label, { "font-size": 14, "text-anchor": "end", fill: R.col });
        laneRect(g, X0, R.y, X1 - X0, C.line);
      }
      var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
      wave(g1, X0 + 16, 187, 240, C.purple, 10, 56);
      TX(g1, X0 + 136, 162, "voice sample (~3 s)", { "font-size": 12, "text-anchor": "middle", fill: C.purple });
      blk(g1, X0 + 280, 178, 30, 18, C.orange);
      TX(g1, X0 + 295, 172, "delim", { "font-size": 11, "text-anchor": "middle", fill: C.orange });
      for (i = 0; i < 5; i++) blk(g2, X0 + 16 + i * 84, 248, 74, 18, "#3d4956");
      TX(g2, X0 + 226, 292, "role text padded (loss weight 0.3)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      sine(g3, X0 + 16, 327, X1 - X0 - 32, C.blue, 90);
      TX(g3, X0 + 270, 362, "440 Hz sine keeps the user channel realistic", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 388, "loss over the whole prompt is masked - the prefix only conditions generation", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.purple, label: "cloning signal" },
        { x: 480, c: C.orange, label: "segment boundary" },
        { x: 720, c: C.blue, label: "user channel during prompt" }
      ]);
      ctr.set(["1 sample", "delim", "440 Hz"]);
      return {
        update: function (t) {
          var e = ease(t);
          g1.setAttribute("opacity", clamp(e * 2.4, 0, 1));
          g2.setAttribute("opacity", clamp(e * 2.4 - 0.5, 0, 1));
          g3.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
        }
      };
    }
  );

  /* ================= scene 3 — text segment + loss weights ================= */
  step(
    "The text segment carries the role: character tokens go on the agent text channel while agent audio stays silent. Training then masks the loss over the entire prompt and downweights junk: non-semantic audio tokens count 0.02, padded text 0.3, real generated speech 1 - so gradient budget goes where the voice actually is.",
    "Loss weights: prompt 0 (masked), filler audio 0.02, pad text 0.3, generated speech 1",
    function (g) {
      var X0 = 110, X1 = 470, i;
      TX(g, 290, 128, "Prompt segment 2: role text", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var rows = [
        { y: 160, label: "agent text", col: C.teal },
        { y: 230, label: "agent audio", col: C.purple },
        { y: 300, label: "user audio", col: C.blue }
      ];
      for (i = 0; i < 3; i++) {
        TX(g, X0 - 12, rows[i].y + 22, rows[i].label, { "font-size": 13, "text-anchor": "end", fill: rows[i].col });
        laneRect(g, X0, rows[i].y, X1 - X0, C.line);
      }
      var words = ["wise", "friendly", "teacher"], wx = X0 + 14;
      for (i = 0; i < 3; i++) {
        var w = 20 + words[i].length * 9;
        blk(g, wx, rows[0].y + 8, w, 18, C.teal, words[i]);
        wx += w + 10;
      }
      blk(g, wx, rows[0].y + 8, 28, 18, C.orange);
      TX(g, wx + 14, rows[0].y + 2, "delim", { "font-size": 11, "text-anchor": "middle", fill: C.orange });
      S("line", { x1: X0 + 14, y1: rows[1].y + 17, x2: X1 - 14, y2: rows[1].y + 17, stroke: C.gray, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      TX(g, (X0 + X1) / 2, rows[1].y + 48, "silent", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      sine(g, X0 + 14, rows[2].y + 17, X1 - X0 - 28, C.blue, 70);
      var tb = S("g", {}, g);
      S("rect", { x: 540, y: 150, width: 370, height: 200, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, tb);
      TX(tb, 725, 180, "loss weight w per token type", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var wrows = [
        ["prompt tokens (masked)", "0", C.dim],
        ["non-semantic audio", "0.02", C.orange],
        ["padded text", "0.3", C.sub],
        ["generated audio / text", "1", C.teal]
      ];
      for (i = 0; i < 4; i++) {
        TX(tb, 562, 218 + i * 34, wrows[i][0], { "font-size": 14, fill: C.sub });
        TX(tb, 888, 218 + i * 34, wrows[i][1], { "font-size": 16, "text-anchor": "end", fill: wrows[i][2], "font-weight": 800 });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.dim, label: "prompt loss" },
        { x: 480, c: C.orange, label: "filler audio" },
        { x: 760, c: C.teal, label: "real speech" }
      ]);
      ctr.set(["0", "0.02", "1"]);
      return {
        update: function (t) {
          var e = ease(t);
          tb.setAttribute("opacity", clamp(e * 2.2 - 0.5, 0, 1));
        }
      };
    }
  );

  /* ================= scene 4 — synthetic data pipeline ================= */
  step(
    "No real duplex service corpus exists, so one is synthesized. LLMs write transcripts from a domain-scenario-description hierarchy (QA dialogs use one fixed teacher role); TTS renders them - Dia for two-speaker service calls, Chatterbox plus stitched negative-length silences for QA barge-ins. Real single-speaker samples supply the cloning timbres.",
    "LLM transcripts -> TTS voices -> 1840 h service + 410 h QA of synthetic duplex dialogs",
    function (g) {
      var boxes = [
        { x: 60, w: 220, t: "LLM transcripts" },
        { x: 380, w: 220, t: "TTS rendering" },
        { x: 700, w: 200, t: "duplex corpus" }
      ];
      var subs = [
        ["Qwen-3-32B + GPT-OSS-120B", "domain > scenario > dialog", "QA: fixed teacher role"],
        ["Dia: service, 2 speakers", "Chatterbox + silence stitching", "(barge-in silences)"],
        ["service: 1840 h", "105,410 dialogs", "QA: 410 h / 39,322 dialogs"]
      ];
      var i, j, bgrp = S("g", {}, g);
      for (i = 0; i < 3; i++) {
        S("rect", { x: boxes[i].x, y: 150, width: boxes[i].w, height: 60, rx: 10, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, bgrp);
        TX(bgrp, boxes[i].x + boxes[i].w / 2, 186, boxes[i].t, { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
        for (j = 0; j < 3; j++) TX(bgrp, boxes[i].x + boxes[i].w / 2, 234 + j * 22, subs[i][j], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      }
      arrow(bgrp, 282, 180, 376, 180, C.sub);
      arrow(bgrp, 602, 180, 696, 180, C.sub);
      var vgrp = S("g", {}, g);
      S("rect", { x: 60, y: 316, width: 300, height: 40, rx: 10, fill: "#1a222c", stroke: C.purple, "stroke-width": 1.5 }, vgrp);
      TX(vgrp, 210, 341, "voice bank: 26,296 samples", { "font-size": 14, "text-anchor": "middle", fill: C.purple, "font-weight": 700 });
      TX(vgrp, 210, 378, "VoxCeleb, Libriheavy, LibriTTS, CommonAccent, Fisher", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var av = arrow(vgrp, 300, 314, 420, 214, C.purple, "5 4");
      TX(vgrp, 330, 252, "timbres", { "font-size": 12, "text-anchor": "middle", fill: C.purple });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "service dialog hours" },
        { x: 480, c: C.blue, label: "service dialogs" },
        { x: 760, c: C.purple, label: "voice samples" }
      ]);
      ctr.set(["1840", "105,410", "26,296"]);
      return {
        update: function (t) {
          var e = ease(t);
          bgrp.setAttribute("opacity", clamp(e * 2.0, 0, 1));
          vgrp.setAttribute("opacity", clamp(e * 2.0 - 0.8, 0, 1));
        }
      };
    }
  );

  /* ================= scene 5 — dataset size bars (Table 5) ================= */
  step(
    "How much does the synthetic corpus matter? PersonaPlex is retrained on 25%, 50% and 100% of it. Speaker similarity and role adherence climb steeply with data - SSIM goes 0.10 to 0.57, Service-Duplex-Bench 1.75 to 4.48 - while Full-Duplex-Bench interactivity saturates near 4.5 already at 50%.",
    "Data scaling (Table 5): voice and role control need the corpus; duplex timing comes free from Moshi",
    function (g) {
      var groups = [
        { x: 120, title: "SSIM (speaker sim)", col: C.purple, max: 0.6, vals: [0.10, 0.54, 0.56, 0.57], fmt: ["0.10", "0.54", "0.56", "0.57"] },
        { x: 390, title: "FDB GPT-4o", col: C.blue, max: 5, vals: [0.77, 4.44, 4.52, 4.21], fmt: ["0.77", "4.44", "4.52", "4.21"] },
        { x: 660, title: "SDB GPT-4o", col: C.teal, max: 5, vals: [1.75, 4.20, 4.24, 4.48], fmt: ["1.75", "4.20", "4.24", "4.48"] }
      ];
      var sizes = ["0%", "25%", "50%", "100%"], base = 350, maxH = 170, i, j;
      var bars = [];
      TX(g, 480, 128, "Retraining on fractions of the synthetic corpus", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 3; i++) {
        TX(g, groups[i].x + 86, 156, groups[i].title, { "font-size": 14, "text-anchor": "middle", fill: groups[i].col, "font-weight": 700 });
        for (j = 0; j < 4; j++) {
          var bx = groups[i].x + j * 46, h = (groups[i].vals[j] / groups[i].max) * maxH;
          var r = S("rect", { x: bx, y: base, width: 34, height: 0, rx: 3, fill: groups[i].col, opacity: j === 0 ? 0.55 : 1 }, g);
          bars.push({ r: r, h: h, j: j });
          TX(g, bx + 17, base - h - 6, groups[i].fmt[j], { "font-size": 11, "text-anchor": "middle", fill: C.sub });
          TX(g, bx + 17, base + 18, sizes[j], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        }
      }
      S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 480, 388, "0% = Moshi baseline (no synthetic duplex data); 2,630 held-out voices score SSIM", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "SSIM gain 0% to 100%" },
        { x: 480, c: C.teal, label: "SDB gain 0% to 100%" },
        { x: 760, c: C.blue, label: "FDB GPT-4o (saturated)" }
      ]);
      ctr.set(["5.7x", "2.6x", "~4.5"]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < bars.length; k++) {
            var gr = clamp(e * 1.8 - (bars[k].j * 0.12 + Math.floor(k / 4) * 0.2), 0, 1);
            bars[k].r.setAttribute("height", bars[k].h * gr);
            bars[k].r.setAttribute("y", base - bars[k].h * gr);
          }
        }
      };
    }
  );

  /* ================= scene 6 — headline results ================= */
  step(
    "The headline: with one hybrid prompt PersonaPlex clones a voice zero-shot (SSIM 0.57 vs at most 0.10), holds a role far better than any open duplex model (SDB 4.48 vs Moshi 1.75), and earns the top dialog-naturalness score on Full-Duplex-Bench (DMOS 3.90) - closing on Gemini overall.",
    "DMOS 3.90 top of Full-Duplex-Bench; SSIM 0.57 and SDB 4.48 vs Moshi 0.10 / 1.75 (Tables 1, 4)",
    function (g) {
      var X0 = 250, maxW = 520, i;
      S("rect", { x: 300, y: 122, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 322, 134, "PersonaPlex", { "font-size": 14, fill: C.sub });
      S("rect", { x: 480, y: 122, width: 14, height: 14, rx: 3, fill: C.gray }, g);
      TX(g, 502, 134, "Moshi", { "font-size": 14, fill: C.sub });
      var rows = [
        { y: 185, label: "DMOS (FDB)", scale: 4, a: 3.90, b: 3.11, fa: "3.90", fb: "3.11" },
        { y: 255, label: "SSIM", scale: 0.6, a: 0.57, b: 0.10, fa: "0.57", fb: "0.10" },
        { y: 325, label: "SDB GPT-4o", scale: 5, a: 4.48, b: 1.75, fa: "4.48", fb: "1.75" }
      ];
      var bars = [];
      for (i = 0; i < 3; i++) {
        var R = rows[i];
        TX(g, X0 - 16, R.y + 6, R.label, { "font-size": 15, "text-anchor": "end", fill: C.ink, "font-weight": 700 });
        var wa = (R.a / R.scale) * maxW, wb = (R.b / R.scale) * maxW;
        bars.push({ r: S("rect", { x: X0, y: R.y - 16, width: 0, height: 14, rx: 3, fill: C.teal }, g), w: wa, j: 0 });
        bars.push({ r: S("rect", { x: X0, y: R.y + 2, width: 0, height: 14, rx: 3, fill: C.gray }, g), w: wb, j: 1 });
        TX(g, X0 + wa + 10, R.y - 4, R.fa, { "font-size": 14, fill: C.teal, "font-weight": 800 });
        TX(g, X0 + wb + 10, R.y + 14, R.fb, { "font-size": 14, fill: C.dim });
      }
      TX(g, 480, 382, "Voice cloning + role control from one prefix; naturalness tops the field", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "top DMOS (FDB)" },
        { x: 480, c: C.purple, label: "SSIM vs baselines <= 0.10" },
        { x: 720, c: C.blue, label: "SDB vs Moshi 1.75" }
      ]);
      ctr.set(["3.90", "0.57", "4.48"]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < bars.length; k++) {
            bars[k].r.setAttribute("width", bars[k].w * clamp(e * 1.8 - bars[k].j * 0.15, 0, 1));
          }
        }
      };
    }
  );

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PERSONAPLEX: VOICE + ROLE VIA ONE HYBRID PROMPT", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A Moshi duplex model steered by a voice sample + role text prefix: SSIM 0.57, DMOS 3.90, SDB 4.48", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();