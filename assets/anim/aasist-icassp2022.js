/* aasist-icassp2022 — animated explainer for Jung et al. ICASSP 2022,
 * "AASIST: Audio Anti-Spoofing Using Integrated Spectro-Temporal Graph
 * Attention Networks" (arXiv 2110.01200).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/timesformer-icml2021.js.
 * Usage: <script src="assets/anim/aasist-icassp2022.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function fade(t, a, b, c, d) { return ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c))); }

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: artefacts in two places ============ */
  step("Step 1: spoofed speech leaves artefacts — but where they live depends on the attack, so old defences answer with heavy ensembles of specialists.",
    "Artefacts live in the spectrum or in time depending on the attack — old defences answer with heavy ensembles",
    function (g) {
      TX(g, 60, 140, "Bona-fide vs. spoofed", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var boxA = S("rect", { x: 60, y: 165, width: 380, height: 105, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 84, 200, "Bona-fide: real speech", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 84, 228, "Natural articulation, no", { "font-size": 15 });
      TX(g, 84, 248, "synthesis artefacts", { "font-size": 15 });

      var boxB = S("rect", { x: 520, y: 165, width: 380, height: 105, rx: 12, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 544, 200, "Spoofed speech", { "font-size": 18, "font-weight": 700, fill: C.red });
      TX(g, 544, 228, "TTS / voice conversion /", { "font-size": 15 });
      TX(g, 544, 248, "replay attacks", { "font-size": 15 });

      S("line", { x1: 250, y1: 270, x2: 250, y2: 305, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 710, y1: 270, x2: 710, y2: 305, stroke: C.line, "stroke-width": 2 }, g);

      var chipO = S("rect", { x: 120, y: 305, width: 260, height: 54, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 250, 328, "Spectral artefacts", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 250, 348, "odd frequency patterns", { "font-size": 13, "text-anchor": "middle" });

      var chipB = S("rect", { x: 580, y: 305, width: 260, height: 54, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 710, 328, "Temporal artefacts", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 710, 348, "irregular timing", { "font-size": 13, "text-anchor": "middle" });

      var note = TX(g, 480, 410, "Which artefact shows up depends on the attack algorithm — covering them all used to mean an ensemble.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var a = ease(clamp(t * 2.4 - 0.2, 0, 1));
          boxA.setAttribute("opacity", a);
          boxB.setAttribute("opacity", ease(clamp(t * 2.4 - 0.5, 0, 1)));
          chipO.setAttribute("opacity", fade(t, 0.35, 0.55, 0.95, 1));
          chipB.setAttribute("opacity", fade(t, 0.45, 0.65, 0.95, 1));
          note.setAttribute("opacity", ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — one encoder, two graph views ============ */
  step("Step 2: a single RawNet2-style encoder produces feature map F; max over time and max over frequency build two complementary graphs (Eqs. 1-2).",
    "Eqs (1)-(2): max over time -> spectral graph Gs, max over frequency -> temporal graph Gt, from one encoder map F",
    function (g) {
      /* waveform */
      var pts = [], i, x;
      for (i = 0; i <= 40; i++) {
        x = 60 + i * 2.6;
        pts.push(x + "," + (250 + Math.sin(i * 0.9) * 26 * Math.exp(-i * 0.01) * (i % 3 ? 1 : 0.6)));
      }
      var wave = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 112, 305, "4s raw waveform", { "font-size": 14, "text-anchor": "middle", fill: C.dim });

      /* encoder */
      var enc = S("rect", { x: 190, y: 212, width: 120, height: 76, rx: 10, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 250, 245, "RawNet2", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 250, 265, "encoder F", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 168, y1: 250, x2: 186, y2: 250, stroke: C.line, "stroke-width": 2 }, g);

      /* spectral graph branch (top) */
      var brS = S("line", { x1: 314, y1: 235, x2: 460, y2: 190, stroke: C.orange, "stroke-width": 2 }, g);
      var boxS = S("rect", { x: 465, y: 130, width: 250, height: 100, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 590, 155, "Gs — spectral graph", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var nodesS = [], edgesS = [];
      for (i = 0; i < 4; i++) {
        if (i < 3) edgesS.push(S("line", { x1: 505 + i * 55, y1: 195, x2: 560 + i * 55, y2: 195, stroke: C.orange, "stroke-width": 1.5, opacity: 0.7 }, g));
        nodesS.push(S("circle", { cx: 505 + i * 55, cy: 195, r: 12, fill: C.orange, opacity: 0.85 }, g));
      }
      TX(g, 590, 252, "max over time of |F|", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      /* temporal graph branch (bottom) */
      var brT = S("line", { x1: 314, y1: 265, x2: 460, y2: 340, stroke: C.blue, "stroke-width": 2 }, g);
      var boxT = S("rect", { x: 465, y: 290, width: 250, height: 100, rx: 12, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 590, 315, "Gt — temporal graph", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var nodesT = [], edgesT = [];
      for (i = 0; i < 4; i++) {
        if (i < 3) edgesT.push(S("line", { x1: 505 + i * 55, y1: 355, x2: 560 + i * 55, y2: 355, stroke: C.blue, "stroke-width": 1.5, opacity: 0.7 }, g));
        nodesT.push(S("circle", { cx: 505 + i * 55, cy: 355, r: 12, fill: C.blue, opacity: 0.85 }, g));
      }
      TX(g, 590, 412, "max over frequency of |F|", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      /* equations on the right */
      var eq1 = TX(g, 745, 185, "Gs = graph_module", { "font-size": 15, fill: C.ink });
      var eq1b = TX(g, 745, 207, "(max_t(abs(F)))", { "font-size": 15, fill: C.orange });
      var eq2 = TX(g, 745, 340, "Gt = graph_module", { "font-size": 15, fill: C.ink });
      var eq2b = TX(g, 745, 362, "(max_s(abs(F)))", { "font-size": 15, fill: C.blue });

      return {
        update: function (t) {
          wave.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          enc.setAttribute("opacity", fade(t, 0.15, 0.35, 1, 1));
          brS.setAttribute("opacity", fade(t, 0.3, 0.45, 1, 1));
          boxS.setAttribute("opacity", fade(t, 0.35, 0.55, 1, 1));
          brT.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          boxT.setAttribute("opacity", fade(t, 0.55, 0.75, 1, 1));
          for (i = 0; i < 4; i++) {
            var q = ease(clamp(t * 3 - 0.4 - i * 0.15, 0, 1));
            nodesS[i].setAttribute("opacity", q * 0.85);
            nodesT[i].setAttribute("opacity", ease(clamp(t * 3 - 0.7 - i * 0.15, 0, 1)) * 0.85);
          }
          eq1.setAttribute("opacity", fade(t, 0.6, 0.75, 1, 1));
          eq1b.setAttribute("opacity", fade(t, 0.6, 0.75, 1, 1));
          eq2.setAttribute("opacity", fade(t, 0.75, 0.9, 1, 1));
          eq2b.setAttribute("opacity", fade(t, 0.75, 0.9, 1, 1));
        }
      };
    });

  /* ============ scene 3 — HS-GAL: attention that knows the edge type ============ */
  step("Step 3: HS-GAL scores every edge with type-specific projections — orange-orange, blue-blue, and a shared spectral-temporal one — plus a receive-only stack node.",
    "HS-GAL: a separate score for each relation type, plus a receive-only stack node — the biggest ablation win",
    function (g) {
      var i;
      /* left: merged graph Gst */
      var nodesO = [], nodesB = [], j;
      for (i = 0; i < 5; i++) nodesO.push(S("circle", { cx: 90 + i * 62, cy: 180, r: 11, fill: C.orange, opacity: 0 }, g));
      for (i = 0; i < 5; i++) nodesB.push(S("circle", { cx: 90 + i * 62, cy: 330, r: 11, fill: C.blue, opacity: 0 }, g));
      var edgesOO = [], edgesBB = [], edgesXB = [];
      for (i = 0; i < 4; i++) {
        edgesOO.push(S("line", { x1: 101 + i * 62, y1: 180, x2: 141 + i * 62, y2: 180, stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
        edgesBB.push(S("line", { x1: 101 + i * 62, y1: 330, x2: 141 + i * 62, y2: 330, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      }
      for (i = 0; i < 5; i += 2) {
        edgesXB.push(S("line", { x1: 90 + i * 62, y1: 191, x2: 90 + i * 62, y2: 319, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g));
      }
      /* stack node */
      var stack = S("circle", { cx: 415, cy: 255, r: 15, fill: C.purple, opacity: 0 }, g);
      var stackArrows = [];
      for (i = 0; i < 3; i++) {
        stackArrows.push(S("line", { x1: 337 + i * 0, y1: 195 + i * 55, x2: 400, y2: 255, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "3 3", opacity: 0 }, g));
      }
      TX(g, 415, 295, "stack node", { "font-size": 13, "text-anchor": "middle", fill: C.purple, opacity: 0, class: "stx" });
      var stx = g.lastChild;
      TX(g, 235, 145, "Gst — combined graph", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });

      /* right: the three projections + stack explanation */
      var rows = [];
      function dotRow(y, color, dash, txt1, txt2) {
        var c = S("circle", { cx: 545, cy: y - 5, r: 6, fill: color, opacity: 0 }, g);
        if (dash) c.setAttribute("fill", "none"), c.setAttribute("stroke", color), c.setAttribute("stroke-width", 2);
        var t1 = TX(g, 565, y, txt1, { "font-size": 15, fill: C.ink, opacity: 0 });
        var t2 = TX(g, 565, y + 20, txt2, { "font-size": 13, fill: C.dim, opacity: 0 });
        rows.push([c, t1, t2]);
      }
      dotRow(160, C.orange, false, "P_ss — orange compares with orange", "spectral-spectral edges");
      dotRow(225, C.blue, false, "P_tt — blue compares with blue", "temporal-temporal edges");
      dotRow(290, C.sub, true, "P_st — shared, symmetric projection", "spectral node attends to temporal node");
      dotRow(355, C.purple, false, "Stack node — receives, never broadcasts", "accumulates spectral x temporal evidence");

      var note = TX(g, 480, 420, "One projection vector per relation type: attention finally knows which kind of edge it is scoring.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          for (i = 0; i < 5; i++) {
            nodesO[i].setAttribute("opacity", ease(clamp(t * 3 - 0.05 * i, 0, 1)));
            nodesB[i].setAttribute("opacity", ease(clamp(t * 3 - 0.1 - 0.05 * i, 0, 1)));
          }
          for (i = 0; i < 4; i++) {
            edgesOO[i].setAttribute("opacity", fade(t, 0.25, 0.4, 1, 1) * 0.7);
            edgesBB[i].setAttribute("opacity", fade(t, 0.3, 0.45, 1, 1) * 0.7);
          }
          for (i = 0; i < 3; i++) edgesXB[i].setAttribute("opacity", fade(t, 0.4, 0.55, 1, 1) * 0.8);
          stack.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          stx.setAttribute("opacity", fade(t, 0.55, 0.7, 1, 1));
          for (i = 0; i < 3; i++) stackArrows[i].setAttribute("opacity", fade(t, 0.55, 0.7, 1, 1) * 0.8);
          for (i = 0; i < 4; i++) {
            var q = fade(t, 0.3 + i * 0.12, 0.45 + i * 0.12, 1, 1);
            rows[i][0].setAttribute("opacity", q);
            rows[i][1].setAttribute("opacity", q);
            rows[i][2].setAttribute("opacity", q);
          }
          note.setAttribute("opacity", fade(t, 0.8, 0.95, 1, 1));
        }
      };
    });

  /* ============ scene 4 — MGO: two branches compete, readout ============ */
  step("Step 4: the multi-view graph-operation runs two HS-GAL + pooling branches in parallel; an element-wise max keeps the stronger evidence, and the readout concatenates max, average and stack node.",
    "MGO: two branches specialise per position; the readout concatenates node max, node average and the stack node",
    function (g) {
      /* input chip */
      var inp = S("rect", { x: 55, y: 225, width: 110, height: 60, rx: 10, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 110, 250, "Gst", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 110, 270, "input graph", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      /* branch boxes */
      function branch(y, col, lab) {
        var b = S("rect", { x: 225, y: y, width: 300, height: 95, rx: 12, fill: "none", stroke: col, "stroke-width": 2 }, g);
        var b1 = S("rect", { x: 245, y: y + 25, width: 110, height: 45, rx: 8, fill: "none", stroke: col, "stroke-width": 1.5 }, g);
        TX(g, 300, y + 52, "HS-GAL", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        S("line", { x1: 358, y1: y + 47, x2: 382, y2: y + 47, stroke: col, "stroke-width": 1.5 }, g);
        var b2 = S("rect", { x: 385, y: y + 25, width: 120, height: 45, rx: 8, fill: "none", stroke: col, "stroke-width": 1.5 }, g);
        TX(g, 445, y + 44, "pooling", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(g, 445, y + 62, "drop 50/30/50%", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
        TX(g, 375, y + 17, lab, { "font-size": 12, "text-anchor": "middle", fill: col });
        return [b, b1, b2];
      }
      var brA = branch(135, C.orange, "branch A");
      var brB = branch(310, C.blue, "branch B");
      S("line", { x1: 168, y1: 245, x2: 222, y2: 185, stroke: C.orange, "stroke-width": 2 }, g);
      S("line", { x1: 168, y1: 265, x2: 222, y2: 355, stroke: C.blue, "stroke-width": 2 }, g);

      /* element-wise max */
      var mx = S("rect", { x: 570, y: 222, width: 110, height: 66, rx: 33, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 625, 250, "max", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 625, 270, "per position", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 528, y1: 190, x2: 568, y2: 238, stroke: C.teal, "stroke-width": 2 }, g);
      S("line", { x1: 528, y1: 350, x2: 568, y2: 272, stroke: C.teal, "stroke-width": 2 }, g);

      /* readout + output */
      var ro = S("rect", { x: 725, y: 170, width: 190, height: 100, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 820, 198, "readout", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 820, 222, "node max + node avg", { "font-size": 13, "text-anchor": "middle" });
      TX(g, 820, 242, "+ stack node", { "font-size": 13, "text-anchor": "middle" });
      S("line", { x1: 683, y1: 250, x2: 722, y2: 225, stroke: C.purple, "stroke-width": 2 }, g);
      var out = S("rect", { x: 745, y: 330, width: 160, height: 55, rx: 10, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, 825, 352, "bona-fide /", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 825, 372, "spoofed score", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 820, y1: 273, x2: 822, y2: 327, stroke: C.line, "stroke-width": 2 }, g);

      var note = TX(g, 225, 430, "Branches specialise; the max keeps the stronger evidence at each position.",
        { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          inp.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          for (var i = 0; i < 3; i++) {
            brA[i].setAttribute("opacity", fade(t, 0.15 + i * 0.05, 0.35 + i * 0.05, 1, 1));
            brB[i].setAttribute("opacity", fade(t, 0.3 + i * 0.05, 0.5 + i * 0.05, 1, 1));
          }
          mx.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          ro.setAttribute("opacity", fade(t, 0.62, 0.78, 1, 1));
          out.setAttribute("opacity", fade(t, 0.75, 0.9, 1, 1));
          note.setAttribute("opacity", fade(t, 0.82, 0.95, 1, 1));
        }
      };
    });

  /* ============ scene 5 — ablation: every piece earns its place ============ */
  step("Step 5: removing any component hurts pooled EER; heterogeneous attention is the single biggest win (1.13 vs 1.44).",
    "Table 3: removing any component hurts; heterogeneous attention matters most (pooled EER 1.13 vs 1.44)",
    function (g) {
      var defs = [
        { lab: "AASIST (full)", v: 1.13, c: C.teal },
        { lab: "w/o stack node", v: 1.21, c: C.grey },
        { lab: "w/o MGO", v: 1.35, c: C.grey },
        { lab: "w/o het. attention", v: 1.44, c: C.grey }
      ];
      var X0 = 330, i, bars = [], vals = [], labs = [];
      TX(g, 60, 140, "Pooled EER (%) across attack types — lower is better", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < defs.length; i++) {
        var y = 175 + i * 55;
        labs.push(TX(g, X0 - 14, y + 22, defs[i].lab, { "font-size": 15, "text-anchor": "end" }));
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 30, rx: 6, fill: defs[i].c }, g));
        vals.push(TX(g, X0 + 10, y + 21, "", { "font-size": 15, "font-weight": 700, fill: defs[i].c === C.grey ? C.sub : defs[i].c }));
      }
      var note = TX(g, 60, 420, "Average over seeds, ASVspoof 2019 LA (Table 3). RawGAT-ST needs 437K params and is less stable across seeds.",
        { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          for (i = 0; i < defs.length; i++) {
            var q = ease(clamp(t * 2.2 - i * 0.18, 0, 1));
            bars[i].setAttribute("width", (defs[i].v - 1.0) * 480 * q);
            vals[i].setAttribute("opacity", q);
            vals[i].setAttribute("x", X0 + (defs[i].v - 1.0) * 480 * q + 10);
            vals[i].textContent = (defs[i].v * q).toFixed(2);
          }
          note.setAttribute("opacity", fade(t, 0.75, 0.9, 1, 1));
        }
      };
    });

  /* ============ scene 6 — headline: Table 2 ============ */
  step("Step 6: headline — best min t-DCF (0.0275) and best EER (0.83%) at only 297K parameters; the 85K AASIST-L still beats every rival but the full model.",
    "ASVspoof 2019 LA: AASIST best min t-DCF and EER at 297K params; AASIST-L top-2 EER at 85K params (Table 2)",
    function (g) {
      var defs = [
        { lab: "AASIST", p: "297K", v: 0.83, c: C.teal },
        { lab: "AASIST-L", p: "85K", v: 0.99, c: C.blue },
        { lab: "RawGAT-ST", p: "437K", v: 1.06, c: C.grey },
        { lab: "SENet (FFT)", p: "1100K", v: 1.14, c: C.grey }
      ];
      var X0 = 300, i, bars = [], vals = [];
      TX(g, 60, 140, "EER (%) on ASVspoof 2019 LA — lower is better", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < defs.length; i++) {
        var y = 170 + i * 48;
        TX(g, X0 - 14, y + 22, defs[i].lab, { "font-size": 15, "text-anchor": "end" });
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 30, rx: 6, fill: defs[i].c }, g));
        vals.push(TX(g, X0 + 10, y + 21, "", { "font-size": 15, "font-weight": 700, fill: defs[i].c === C.grey ? C.sub : defs[i].c }));
        TX(g, X0 + 310, y + 21, defs[i].p + " params", { "font-size": 13, fill: C.dim });
      }
      var counters = makeCounters(g, [
        { x: 200, c: C.teal, label: "min t-DCF (AASIST)" },
        { x: 480, c: C.teal, label: "EER % (AASIST)" },
        { x: 760, c: C.blue, label: "AASIST-L parameters" }
      ]);

      return {
        update: function (t) {
          for (i = 0; i < defs.length; i++) {
            var q = ease(clamp(t * 2.2 - i * 0.18, 0, 1));
            bars[i].setAttribute("width", (defs[i].v - 0.7) * 500 * q);
            vals[i].setAttribute("opacity", q);
            vals[i].setAttribute("x", X0 + (defs[i].v - 0.7) * 500 * q + 10);
            vals[i].textContent = (defs[i].v * q).toFixed(2);
          }
          var p = ease(clamp(t * 1.6 - 0.6, 0, 1));
          if (p > 0) {
            counters.set([
              (0.0335 - 0.006 * p).toFixed(4),
              (1.06 - 0.23 * p).toFixed(2),
              Math.round(297 - 212 * p) + "K"
            ]);
          }
          counters.hide(clamp(p * 2, 0, 1));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AASIST: One Graph for Fake Speech", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jung et al., ICASSP 2022 - one graph model fusing spectral and temporal views of raw speech.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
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