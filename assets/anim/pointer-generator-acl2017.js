/* Pointer-Generator Networks (See, Liu & Manning, ACL 2017, arXiv:1704.04368)
 * Usage: PaperAnim.mount(document.getElementById('stage'));
 * Scenes 1-5: the vocabulary wall, the p_gen switch, one live decode step,
 * coverage as a usage checklist, and the results headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#8b98a5", green: "#3fbf7f"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* shared source sentence from the CNN/Daily Mail domain (news lead style) */
  var SRC = ["Mr.", "Sawkins", "was", "found", "dead", "in", "Kent"];

  function srcRow(g, y, x0, dx, hl) {
    var cells = [];
    for (var i = 0; i < SRC.length; i++) {
      var cx = x0 + i * dx;
      var box = S("rect", { x: cx - 4, y: y - 20, width: dx - 6, height: 34, rx: 7, fill: "#161d26", stroke: C.line }, g);
      var tx = TX(g, cx + (dx - 10) / 2 - 4, y + 3, SRC[i], { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      cells.push({ box: box, tx: tx });
    }
    return cells;
  }

  /* ============ scene 1 — the fixed-vocabulary wall ============ */
  step("Baseline attention summarization can only emit words from its fixed 50k target vocabulary. Rare source words like the name “Sawkins” have no slot — the model settles for a bland substitute.",
    "Failure mode 1: OOV words are replaced by generic tokens — summaries lose exactly the facts that matter.",
    function (g) {
      TX(g, 40, 118, "Source article (news lead):", { "font-size": 16, fill: C.sub });
      var cells = srcRow(g, 140, 60, 96);
      cells[1].box.setAttribute("stroke", C.red);
      cells[6].box.setAttribute("stroke", C.red);
      TX(g, 60, 196, "“Sawkins” and “Kent” are rare / OOV for a 50k target vocab", { "font-size": 14, fill: C.dim });

      /* generator histogram: fixed vocab axis */
      var gy = 320;
      TX(g, 60, 250, "Generator distribution P_vocab — fixed 50k vocab only:", { "font-size": 16, fill: C.sub });
      S("line", { x1: 60, y1: gy + 90, x2: 620, y2: gy + 90, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, gy + 112, "a", { "font-size": 13, fill: C.dim });
      TX(g, 600, gy + 112, "zoo", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var bars = [];
      var hs = [14, 40, 22, 58, 30, 70, 26, 44, 18, 52, 34, 60, 24, 40, 20, 46];
      for (var i = 0; i < hs.length; i++) {
        bars.push(S("rect", { x: 70 + i * 34, y: gy + 90, width: 20, height: 0, fill: C.green, rx: 2 }, g));
      }
      var stamp = S("g", { opacity: 0 }, g);
      S("rect", { x: 200, y: gy - 60, width: 320, height: 44, rx: 9, fill: "#2a1420", stroke: C.red }, stamp);
      TX(stamp, 360, gy - 32, "“Sawkins” ∉ vocab → replaced by “man”", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var out = TX(g, 700, 300, "", { "font-size": 22, fill: C.ink, "font-weight": 700 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var h = hs[i] * ease(seg(t, i * 0.02, 0.35 + i * 0.02));
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", gy + 90 - h);
          }
          stamp.setAttribute("opacity", ease(seg(t, 0.55, 0.75)));
          out.textContent = t > 0.75 ? "“The man was found…”" : "";
          out.setAttribute("fill", t > 0.75 ? C.red : C.ink);
        }
      };
    });

  /* ============ scene 2 — one switch, two doors ============ */
  step("The fix is one learned switch. p_gen ∈ [0,1] weighs generating from the vocabulary against copying from the source; the two distributions are summed into P(w) = p_gen·P_vocab(w) + (1 − p_gen)·Σ aᵢ. Eq. 9 — for 1,153 extra parameters.",
    "Eq. 8–9: p_gen = σ(w₁ᵀhₜ + w₂ᵀsₜ + w₃ᵀxₜ + b_ptr). OOV words get zero generator mass but nonzero attention mass.",
    function (g) {
      /* left: vocabulary distribution */
      var vx = 70, vy = 120;
      S("rect", { x: vx, y: vy, width: 250, height: 110, rx: 10, fill: "#12241b", stroke: C.green }, g);
      TX(g, vx + 125, vy + 30, "P_vocab  (50k words)", { "font-size": 16, fill: C.green, "text-anchor": "middle", "font-weight": 700 });
      for (var i = 0; i < 12; i++) {
        var h = 8 + ((i * 37) % 45);
        S("rect", { x: vx + 18 + i * 19, y: vy + 95 - h, width: 12, height: h, fill: C.green, opacity: 0.75 }, g);
      }
      /* right: attention distribution */
      var ax = 640, ay = 120;
      S("rect", { x: ax, y: ay, width: 250, height: 110, rx: 10, fill: "#12202e", stroke: C.blue }, g);
      TX(g, ax + 125, ay + 30, "attention  aₜ over source", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      var ah = [6, 48, 8, 10, 6, 46, 8, 9];
      for (var j = 0; j < ah.length; j++) {
        S("rect", { x: ax + 22 + j * 28, y: ay + 95 - ah[j], width: 16, height: ah[j], fill: C.blue, opacity: 0.85 }, g);
      }
      /* switch node */
      var node = S("g", {}, g);
      S("circle", { cx: 480, cy: 300, r: 34, fill: "#2b2312", stroke: C.orange, "stroke-width": 2 }, node);
      TX(node, 480, 296, "p_gen", { "font-size": 18, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var pval = TX(node, 480, 318, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      /* weighted paths */
      var gLab = TX(g, 330, 210, "× p_gen", { "font-size": 17, fill: C.orange, "font-weight": 700 });
      var cLab = TX(g, 545, 210, "× (1 − p_gen)", { "font-size": 17, fill: C.orange, "font-weight": 700 });
      var p1 = S("path", { d: "M320 235 Q 400 300 448 300", fill: "none", stroke: C.green, "stroke-width": 2.5 }, g);
      var p2 = S("path", { d: "M640 235 Q 560 300 512 300", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      /* final distribution */
      var fx = 330, fy = 380;
      var fbox = S("rect", { x: fx, y: fy, width: 300, height: 92, rx: 10, fill: "#151b23", stroke: C.ink, opacity: 0.9 }, g);
      TX(g, fx + 150, fy + 26, "final P(w) — mixed", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var fb = [];
      var fhs = [22, 34, 9, 29, 48, 10, 25];
      for (var k = 0; k < fhs.length; k++) {
        fb.push(S("rect", { x: fx + 26 + k * 38, y: fy + 84, width: 22, height: 0, fill: C.teal, rx: 2 }, g));
      }
      TX(g, fx + 150, fy + 88, "", { "font-size": 0, fill: C.bg });
      var oov = TX(g, fx + 26 + 4 * 38 + 11, fy - 8, "“Sawkins” — copied", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          var p = 0.5 - 0.32 * Math.sin(seg(t, 0.15, 0.95) * Math.PI); /* 0.5 -> 0.18 -> 0.5 */
          pval.textContent = p.toFixed(2);
          gLab.textContent = "× " + p.toFixed(2);
          cLab.textContent = "× " + (1 - p).toFixed(2);
          p1.setAttribute("opacity", 0.3 + 0.7 * p);
          p2.setAttribute("opacity", 0.3 + 0.7 * (1 - p));
          var ap = ease(seg(t, 0.45, 0.85));
          for (var k = 0; k < fb.length; k++) {
            var h = fhs[k] * ap * (k === 4 ? 1 : 0.8 + 0.2 * p);
            fb[k].setAttribute("height", h);
            fb[k].setAttribute("y", fy + 84 - h);
            fb[k].setAttribute("fill", k === 4 ? C.blue : C.teal);
          }
          oov.setAttribute("opacity", ap);
        }
      };
    });

  /* ============ scene 3 — one live decode step ============ */
  step("Live decoding: attention peaks on “Sawkins” and p_gen drops to ~0.15 — the model copies the name verbatim. At the next sentence boundary p_gen jumps back up to stitch generated words back in. Copy probability peaks exactly where facts and joins live (Sec. 7.2).",
    "Beam search, beam size 4 · max 120 tokens (most summaries self-stop; references average 56 tokens).",
    function (g) {
      var cells = srcRow(g, 150, 60, 110);
      /* attention bars above cells */
      var abars = [];
      var avals = [0.06, 0.62, 0.08, 0.1, 0.05, 0.04, 0.05];
      for (var i = 0; i < SRC.length; i++) {
        abars.push(S("rect", { x: 60 + i * 110 + 10, y: 126, width: 26, height: 0, fill: C.blue, rx: 2 }, g));
      }
      /* gauge */
      var gx = 780, gy = 104;
      TX(g, gx, gy - 12, "p_gen", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      S("rect", { x: gx, y: gy, width: 130, height: 16, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      var knob = S("circle", { cx: gx, cy: gy + 8, r: 10, fill: C.orange }, g);
      var ptx = TX(g, gx + 65, gy + 72, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      /* emitted summary */
      TX(g, 60, 260, "Summary so far:", { "font-size": 16, fill: C.sub });
      var word1 = TX(g, 60, 300, "", { "font-size": 30, "font-weight": 800, fill: C.blue });
      var word2 = TX(g, 350, 300, "", { "font-size": 30, "font-weight": 800, fill: C.teal });
      var note = TX(g, 60, 345, "", { "font-size": 15, fill: C.dim });
      /* step banner */
      var banner = TX(g, 60, 400, "", { "font-size": 17, fill: C.ink });
      return {
        update: function (t) {
          var ph = seg(t, 0, 0.5); /* phase 1: copy Sawkins; phase 2: generate */
          var p = ph < 1 ? 0.15 : 0.85;
          knob.setAttribute("cx", gx + p * 130);
          ptx.textContent = "p_gen = " + p.toFixed(2) + (ph < 1 ? "  → COPY" : "  → GENERATE");
          var ap = ease(seg(t, 0.05, 0.35));
          for (var i = 0; i < abars.length; i++) {
            var mult = i === 1 ? (ph < 1 ? 1 : 0.15) : (ph < 1 ? 0.25 : 1.4);
            var h = avals[i] * mult * 50 * ap;
            abars[i].setAttribute("height", Math.max(h, 0));
            abars[i].setAttribute("y", 126 - Math.max(h, 0));
            abars[i].setAttribute("fill", i === 1 && ph < 1 ? C.orange : C.blue);
          }
          word1.textContent = t > 0.3 ? "Mr. Sawkins" : "Mr.";
          word2.textContent = t > 0.62 ? "Sawkins was" : "";
          note.textContent = t > 0.3 && t <= 0.62
            ? "copied verbatim from source position 2 (attention 0.62, p_gen low)"
            : t > 0.62 ? "boundary: p_gen high — generated connector words return" : "";
          banner.textContent = t > 0.62
            ? "p_gen peaks at sentence starts and fragment joins — the copy/generate boundary is learned."
            : t > 0.28 ? "Step t: attention mass 0.62 on “Sawkins” → final P(“Sawkins”) ≈ (1−0.15)·0.62 ≈ 0.53." : "";
        }
      };
    });

  /* ============ scene 4 — coverage: a usage checklist ============ */
  step("Coverage is a per-position usage checklist. cᵗ accumulates every attention weight ever paid to a source position; the score gets a −w_c·cᵗ term and the loss charges λ·Σ min(aᵗ, cᵗ). Attending to the same word twice is now expensive — attention moves on.",
    "Eq. 10–13 · λ = 1 · coverage phase: ~3,000 extra iterations (~1% of training, ~2 h) drive coverage loss 0.5 → 0.2.",
    function (g) {
      var cells = srcRow(g, 170, 60, 110);
      /* attention bars (above) + coverage bars (below) */
      var ab = [], cb = [];
      for (var i = 0; i < SRC.length; i++) {
        ab.push(S("rect", { x: 60 + i * 110 + 10, y: 142, width: 26, height: 0, fill: C.blue, rx: 2 }, g));
        cb.push(S("rect", { x: 60 + i * 110 + 10, y: 184, width: 26, height: 0, fill: C.teal, rx: 2 }, g));
      }
      TX(g, 830, 130, "aᵗ", { "font-size": 14, fill: C.blue });
      TX(g, 830, 182, "cᵗ", { "font-size": 14, fill: C.teal });
      var warn = S("g", { opacity: 0 }, g);
      S("rect", { x: 220, y: 210, width: 520, height: 40, rx: 8, fill: "#2a1420", stroke: C.red }, warn);
      TX(warn, 480, 236, "“found” already in cᵗ → min(aᵗ, cᵗ) > 0 → penalty!", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      /* formulas */
      var f1 = TX(g, 60, 296, "cᵗ = Σ_{t′≤t} a^{t′}          (Eq. 10)", { "font-size": 18, fill: C.teal });
      var f2 = TX(g, 60, 326, "coverage loss = λ · Σᵢ min(aᵢᵗ, cᵢᵗ),   λ = 1   (Eq. 12–13)", { "font-size": 18, fill: C.ink });
      var f3 = TX(g, 60, 356, "scoreᵢ′ += −w_c · cᵢᵗ   before the softmax   (Eq. 11)", { "font-size": 18, fill: C.sub });
      /* coverage-loss readout */
      var cov = TX(g, 620, 300, "", { "font-size": 20, fill: C.orange, "font-weight": 700 });
      var covsub = TX(g, 620, 328, "coverage loss over the 3,000-iteration phase", { "font-size": 14, fill: C.dim });
      /* attention sweeps: pass1 spreads over tokens 1-5, pass2 re-hits token 3, pass3 moves fresh */
      var a1 = [0.1, 0.42, 0.14, 0.12, 0.14, 0.04, 0.04];
      var a2 = [0.04, 0.06, 0.1, 0.66, 0.05, 0.04, 0.05];
      var a3 = [0.05, 0.06, 0.08, 0.1, 0.45, 0.16, 0.1];
      return {
        update: function (t) {
          var ph = seg(t, 0, 0.34), ph2 = seg(t, 0.36, 0.62), ph3 = seg(t, 0.64, 0.92);
          var e1 = ease(ph), e2 = ease(ph2), e3 = ease(ph3);
          for (var i = 0; i < SRC.length; i++) {
            var h = a1[i] * 50 * e1, ch = a1[i] * 50 * e1;
            if (ph2 > 0) { h = (a1[i] + (a2[i] - a1[i]) * e2) * 50; ch = h; }
            if (ph3 > 0) { h = (a2[i] + (a3[i] - a2[i]) * e3) * 50; ch = (a1[i] + (a2[i] - a1[i]) * e2) * 50; }
            ab[i].setAttribute("height", Math.max(h, 0)); ab[i].setAttribute("y", 142 - Math.max(h, 0));
            cb[i].setAttribute("height", Math.max(ch * 0.6, 0)); cb[i].setAttribute("y", 184);
            var hot = (ph2 > 0 && ph3 === 0 && i === 3);
            ab[i].setAttribute("fill", hot ? C.red : C.blue);
            cb[i].setAttribute("fill", hot ? C.red : C.teal);
          }
          warn.setAttribute("opacity", ph2 > 0 && ph3 === 0 ? ease(seg(ph2, 0.3, 0.8)) : 0);
          cov.textContent = ph2 > 0 ? "≈ " + (0.5 - 0.3 * seg(t, 0.36, 1)).toFixed(1) + " ↓" : "";
          covsub.setAttribute("opacity", ph2 > 0 ? 1 : 0);
        }
      };
    });

  /* ============ scene 5 — the headline ============ */
  step("Two problems, two fixes, one model. Coverage cuts duplicated 3-grams from ≈13% to ≈1.6% of the summary — matching the references' ≈0.3% — while ROUGE climbs 31.33 → 36.44 → 39.53 for 1,665 extra parameters total.",
    "Table 1 · Fig. 4 · CNN/Daily Mail · PG+cov beats every prior abstractive model (only lead-3 extractive scores higher).",
    function (g) {
      TX(g, 60, 128, "% that are duplicates (Fig. 4)", { "font-size": 17, fill: C.sub, "font-weight": 700 });
      /* duplication grouped bars: n-grams 1/2/3, three series */
      var rows = [
        { n: "1-grams", a: 29, b: 21, r: 19.5 },
        { n: "2-grams", a: 15, b: 3.5, r: 1.5 },
        { n: "3-grams", a: 13.4, b: 1.6, r: 0.3 }
      ];
      var bx = 70, bw = 520, vmax = 30;
      var bars = [];
      rows.forEach(function (row, ri) {
        var y = 150 + ri * 62;
        TX(g, bx - 8, y + 34, row.n, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        var series = [
          { v: row.a, col: C.red, dy: 0, lab: "no coverage" },
          { v: row.b, col: C.teal, dy: 18, lab: "+ coverage" },
          { v: row.r, col: C.gray, dy: 36, lab: "references" }
        ];
        series.forEach(function (s) {
          var rect = S("rect", { x: bx, y: y + s.dy, width: 0, height: 14, rx: 3, fill: s.col, opacity: 0.9 }, g);
          var val = TX(g, bx + 6, y + s.dy + 12, "", { "font-size": 13, fill: C.ink, "font-weight": 700 });
          bars.push({ rect: rect, val: val, v: s.v, y: y + s.dy });
        });
      });
      /* legend */
      var lg = [["no coverage", C.red], ["+ coverage", C.teal], ["references", C.gray]];
      lg.forEach(function (l, i) {
        S("rect", { x: 70 + i * 150, y: 348, width: 14, height: 14, rx: 3, fill: l[1] }, g);
        TX(g, 92 + i * 150, 360, l[0], { "font-size": 14, fill: C.sub });
      });
      /* ROUGE-1 bars */
      TX(g, 640, 128, "ROUGE-1 (Table 1)", { "font-size": 17, fill: C.sub, "font-weight": 700 });
      var rr = [
        { n: "attn (50k)", v: 31.33, col: C.red },
        { n: "PG", v: 36.44, col: C.blue },
        { n: "PG+cov", v: 39.53, col: C.teal }
      ];
      var rb = [];
      rr.forEach(function (row, i) {
        var y = 150 + i * 56;
        TX(g, 640, y + 14, row.n, { "font-size": 15, fill: C.sub });
        var rect = S("rect", { x: 640, y: y + 22, width: 0, height: 16, rx: 3, fill: row.col }, g);
        var val = TX(g, 646, y + 35, "", { "font-size": 14, fill: C.ink, "font-weight": 700 });
        rb.push({ rect: rect, val: val, v: row.v });
      });
      /* headline */
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 396, width: 850, height: 82, rx: 14, fill: "#10231d", stroke: C.teal, "stroke-width": 2 }, head);
      TX(head, 480, 432, "ROUGE-1 31.33 → 39.53   ·   duplicated 3-grams ≈13% → ≈1.6%", { "font-size": 24, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(head, 480, 462, "pointer switch: +1,153 params · coverage: +512 params · beats all prior abstractive models", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bars.length; i++) {
            var on = clamp(e * 4 - Math.floor(i / 3) * 0.5, 0, 1);
            var w = bw * bars[i].v / vmax * on;
            bars[i].rect.setAttribute("width", w);
            bars[i].val.textContent = bars[i].v + "%";
            bars[i].val.setAttribute("x", bx + 6 + w);
          }
          for (var j = 0; j < rb.length; j++) {
            var on2 = clamp(e * 3.2 - j * 0.55, 0, 1);
            var w2 = 250 * (rb[j].v - 25) / 20 * on2;
            rb[j].rect.setAttribute("width", Math.max(w2, 0));
            rb[j].val.textContent = rb[j].v.toFixed(2);
            rb[j].val.setAttribute("x", 646 + Math.max(w2, 0));
          }
          head.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  /* ================= mount / controls ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Pointer-Generator Networks — don't fumble rare words", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ACL 2017 · p_gen switch + coverage · CNN/Daily Mail ROUGE-1 31.33 → 39.53", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: s.build(g), s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    ctl.innerHTML =
      "<style>.pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #2b3644;background:#1a222c;color:#dbe4ee;font-size:15px;cursor:pointer;}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff;}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#082620;font-weight:700;}</style>" +
      "<button type='button' data-a='prev'>‹ Prev</button>" +
      "<button type='button' class='pwa-play' data-a='play'>▶ Play</button>" +
      "<button type='button' data-a='next'>Next ›</button>" +
      "<div data-r='cap' style='flex:1 1 320px;font-size:15px;color:#c6d0da;min-width:220px;'></div>" +
      "<div data-r='ind' style='font-size:14px;color:#7d8a97;white-space:nowrap;'></div>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r=cap]");
    var indTx = ctl.querySelector("[data-r=ind]");
    var bPlay = ctl.querySelector("[data-a=play]");

    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].s.footer;
      capTx.textContent = scenes[idx].s.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPlay.textContent = playing ? "❚❚ Pause" : "▶ Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; }
      else if (a === "next") { idx = (idx + 1) % STEPS.length; t = 1; }
      else { playing = !playing; if (playing && t >= 1) t = 0; last = 0; }
      render();
    });

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.parentNode && root.parentNode.removeChild(root);
    };
    render();
  }

  window.PaperAnim = { mount: mount };
})();