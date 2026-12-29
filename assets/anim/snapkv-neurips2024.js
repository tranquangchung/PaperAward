/* SnapKV (NeurIPS 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/snapkv-neurips2024.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
  };
  /* deterministic PRNG so every visitor sees the same "photo" */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: the KV cache wall ============ */
  step("The problem: every token an LLM reads stays in GPU memory as a key/value vector - the KV cache grows with the prompt.",
    "16K-token prompt = GB-scale KV per request · decode >0.1 s/token at batch 2 · baseline OOMs beyond 16K",
    function (g) {
      TX(g, 60, 140, "Read the prompt once - then keep a K and a V vector for every token, per layer, per head", { "font-size": 15, fill: C.sub });
      var cells = [], i;
      for (i = 0; i < 34; i++) {
        cells.push(S("rect", { x: 60 + i * 15, y: 158, width: 13, height: 30, rx: 2, fill: "#1c2b3d", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      }
      S("path", { d: "M60 196 L60 204 L557 204 L557 196", stroke: C.dim, fill: "none", "stroke-width": 1.4 }, g);
      TX(g, 308, 224, "a long prompt (e.g. 16,000 tokens)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var cache = S("rect", { x: 60, y: 248, width: 0.001, height: 30, rx: 4, fill: "#173049", stroke: C.blue, "stroke-width": 1.5 }, g);
      var cacheTx = TX(g, 72, 268, "KV cache - grows with every token", { "font-size": 14, fill: C.ink, opacity: 0 });
      var w1 = TX(g, 60, 330, "✕  GPU memory: the KV of a 16K prompt is gigabytes per request", { "font-size": 16, fill: C.red, opacity: 0 });
      var w2 = TX(g, 60, 358, "✕  decode latency: > 0.1 s per token at batch size 2", { "font-size": 16, fill: C.red, opacity: 0 });
      var w3 = TX(g, 60, 386, "✕  beyond 16K tokens the full-cache baseline runs out of memory (OOM)", { "font-size": 16, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "KV memory per 16K-token request" },
        { x: 480, c: C.red, label: "decode time per token (batch 2)" },
        { x: 764, c: C.red, label: "where the baseline OOMs" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var ci = 0; ci < cells.length; ci++) {
            cells[ci].setAttribute("opacity", clamp(e * 3 - ci * 0.05, 0, 1));
          }
          a = clamp(e * 2.2 - 0.8, 0, 1);
          cache.setAttribute("width", Math.max(0.001, 700 * a));
          cacheTx.setAttribute("opacity", a);
          w1.setAttribute("opacity", clamp(e * 2.6 - 1.2, 0, 1));
          w2.setAttribute("opacity", clamp(e * 2.6 - 1.5, 0, 1));
          w3.setAttribute("opacity", clamp(e * 2.6 - 1.8, 0, 1));
          ctr.hide(clamp(e * 2 - 1.4, 0, 1));
          ctr.set(["GBs", "0.1s+", "16K"]);
        }
      };
    });

  /* ============ scene 2 — observation: prefix keys stay hot ============ */
  step("Observation: the attention each query pays to the prefix is remarkably stable - the last tokens of the prompt see almost the same hot keys as later generation.",
    "Hot keys repeat across generation windows · instruction position does not change the vote",
    function (g) {
      TX(g, 60, 138, "Attention heat over the prefix, for two different query windows", { "font-size": 15, fill: C.sub });
      var n = 40, x0 = 210, cw = 16, i;
      var rH = mulberry32(31), rA = mulberry32(11), rB = mulberry32(23);
      var hot = [], wA = [], wB = [];
      for (i = 0; i < n; i++) {
        hot.push(rH() < 0.16);
        wA.push(hot[i] ? 0.7 + 0.3 * rA() : 0.25 * rA());
        wB.push(hot[i] ? 0.7 + 0.3 * rB() : 0.25 * rB());
      }
      var rows = [{ y: 168, w: wA, lab: "generation queries" }, { y: 244, w: wB, lab: "last L_obs tokens" }];
      var ov = [], k, rr;
      for (k = 0; k < rows.length; k++) {
        TX(g, 60, rows[k].y + 18, rows[k].lab, { "font-size": 13, fill: k === 1 ? C.orange : C.sub, "text-anchor": "start" });
        for (i = 0; i < n; i++) {
          S("rect", { x: x0 + i * cw, y: rows[k].y, width: 14, height: 26, rx: 2, fill: "#16202b", stroke: C.line, "stroke-width": 0.6 }, g);
          ov.push(S("rect", { x: x0 + i * cw, y: rows[k].y, width: 14, height: 26, rx: 2, fill: C.orange, opacity: 0 }, g));
          ov[ov.length - 1]._w = rows[k].w[i];
        }
      }
      var marks = [];
      for (i = 0; i < n; i++) {
        if (hot[i]) marks.push(S("rect", { x: x0 + i * cw - 2, y: 162, width: 18, height: 114, rx: 3, fill: "none", stroke: C.yellow, "stroke-width": 1.4, "stroke-dasharray": "4 3", opacity: 0 }, g));
      }
      TX(g, x0 + n * cw + 8, 200, "same", { "font-size": 12, fill: C.yellow });
      TX(g, x0 + n * cw + 8, 216, "keys", { "font-size": 12, fill: C.yellow });
      var t1 = TX(g, 60, 320, "Position invariance: the same keys win whether the instruction comes before or after the context.", { "font-size": 15, fill: C.ink, opacity: 0 });
      var t2 = TX(g, 60, 348, "Context-dependency: different instructions light up different keys - so the vote is per prompt, per head.", { "font-size": 15, fill: C.ink, opacity: 0 });
      var t3 = TX(g, 60, 376, "Pattern consistency: hot keys repeat across 128-token generation windows and multi-turn dialogues.", { "font-size": 15, fill: C.ink, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.yellow, label: "hot prefix keys repeat" },
        { x: 480, c: C.blue, label: "instruction position irrelevant" },
        { x: 764, c: C.teal, label: "votes probed on Mistral-7B" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var oi = 0; oi < ov.length; oi++) {
            ov[oi].setAttribute("opacity", clamp(e * 2.4 - (oi % n) * 0.03, 0, 1) * ov[oi]._w * 0.85);
          }
          for (var mi = 0; mi < marks.length; mi++) {
            marks[mi].setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1) * 0.9);
          }
          t1.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          t3.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
          ctr.hide(clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["consistency", "invariance", "θ = 0.05"]);
        }
      };
    });

  /* ============ scene 3 — method: vote, pool, top-k, keep ============ */
  step("SnapKV: after the prompt is processed, the observation window's attention votes on the prefix - sum it, max-pool it, take the top-k, and keep the observation window too.",
    "One extra pass per head after prefill - training-free, and generation then runs on the compressed cache",
    function (g) {
      TX(g, 60, 138, "One vote per head, once after the prompt is processed", { "font-size": 15, fill: C.sub });
      var strip = [], i;
      for (i = 0; i < 16; i++) {
        strip.push(S("rect", { x: 70 + i * 10, y: 168, width: 8, height: 26, rx: 1, fill: i >= 10 ? C.orange : "#1c2b3d", stroke: i >= 10 ? "none" : C.line, "stroke-width": 1 }, g));
      }
      TX(g, 70, 160, "prefix  (L_prefix tokens)", { "font-size": 12, fill: C.dim });
      S("path", { d: "M170 202 L170 210 L222 210 L222 202", stroke: C.orange, fill: "none", "stroke-width": 1.4 }, g);
      TX(g, 196, 228, "obs window", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      S("path", { d: "M240 181 L288 181 M281 174 L290 181 L281 188", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 264, 168, "attend", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* C = sum of attention over window */
      var hs = [6, 34, 10, 8, 44, 38, 6, 8, 5, 40, 46, 9, 7];
      var pooled = hs.map(function (_, j) {
        var m = 0;
        for (var j2 = Math.max(0, j - 2); j2 <= Math.min(12, j + 2); j2++) m = Math.max(m, hs[j2]);
        return m;
      });
      var base = 258, barsA = [], barsB = [], barsC = [];
      TX(g, 388, 156, "C = Σ W_obs", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      for (i = 0; i < 13; i++) {
        barsA.push(S("rect", { x: 310 + i * 12, y: base, width: 9, height: 0.001, rx: 1, fill: "#5b7089" }, g));
      }
      TX(g, 388, 276, "sum votes", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M474 210 L520 210 M513 203 L522 210 L513 217", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 498, 196, "max-pool", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 498, 230, "kernel 5", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < 13; i++) {
        barsB.push(S("rect", { x: 530 + i * 12, y: base, width: 9, height: 0.001, rx: 1, fill: "#8a6a2e" }, g));
      }
      TX(g, 608, 276, "contiguous clusters", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M694 210 L740 210 M733 203 L742 210 L733 217", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 718, 196, "top-k", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 718, 230, "p = 5%", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < 13; i++) {
        barsC.push(S("rect", { x: 750 + i * 12, y: base, width: 9, height: 0.001, rx: 1, fill: pooled[i] >= 34 ? C.orange : "#333f4d" }, g));
      }
      TX(g, 828, 276, "k = ⌊p·L_prefix⌋", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var chip = S("g", { opacity: 0 }, g);
      S("path", { d: "M828 268 L828 300 M821 293 L828 302 L835 293", stroke: C.teal, fill: "none", "stroke-width": 2 }, chip);
      S("rect", { x: 690, y: 306, width: 260, height: 48, rx: 10, fill: "#0f2a22", stroke: C.teal, "stroke-width": 1.6 }, chip);
      TX(chip, 820, 327, "compressed cache = k + L_obs", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(chip, 820, 346, "top-k prefix KVs + full observation window", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 60, 376, "Why pool first? Naive top-k keeps isolated tokens (a country code without its digits),", { "font-size": 14, fill: C.ink, opacity: 0 });
      var note2 = TX(g, 60, 396, "and copying / induction heads start to hallucinate.", { "font-size": 14, fill: C.ink, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "budget p (observation experiments)" },
        { x: 480, c: C.blue, label: "1-D max-pool kernel" },
        { x: 764, c: C.teal, label: "runs after prefill, per head" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 3 - 0.2, 0, 1);
          for (var i = 0; i < 13; i++) {
            barsA[i].setAttribute("height", Math.max(0.001, hs[i] * a));
            barsA[i].setAttribute("y", base - Math.max(0.001, hs[i] * a));
            var b = clamp(e * 2.6 - 0.7, 0, 1);
            barsB[i].setAttribute("height", Math.max(0.001, pooled[i] * b));
            barsB[i].setAttribute("y", base - Math.max(0.001, pooled[i] * b));
            var c = clamp(e * 2.6 - 1.1, 0, 1);
            barsC[i].setAttribute("height", Math.max(0.001, pooled[i] * c));
            barsC[i].setAttribute("y", base - Math.max(0.001, pooled[i] * c));
            barsC[i].setAttribute("opacity", pooled[i] >= 34 ? 1 : clamp(1.6 - c, 0.18, 1));
          }
          note.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          chip.setAttribute("opacity", clamp(e * 2.4 - 1.7, 0, 1));
          ctr.hide(clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["5%", "kernel 5", "1×"]);
        }
      };
    });

  /* ============ scene 4 — validation: the hit rate ============ */
  step("Validation: mark the keys generation actually needs (attention above θ), mark the keys the vote picked - their overlap ratio H stays high.",
    "O = M_threshold_cur ∧ M_vote_obs · H = ΣO / ΣM_threshold_cur · θ = 0.05, probed on Mistral-7B-Instruct-v0.2",
    function (g) {
      TX(g, 60, 138, "Does a vote taken before generation predict the keys generation will use?", { "font-size": 15, fill: C.sub });
      var cA = S("circle", { cx: 270, cy: 262, r: 100, fill: C.purple, "fill-opacity": 0.06, stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      var cB = S("circle", { cx: 410, cy: 262, r: 100, fill: C.teal, "fill-opacity": 0.06, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var lens = S("ellipse", { cx: 340, cy: 262, rx: 32, ry: 74, fill: C.yellow, "fill-opacity": 0.1, stroke: C.yellow, "stroke-width": 1.2, "stroke-dasharray": "4 3", opacity: 0 }, g);
      var lensTx = TX(g, 340, 266, "O = A ∧ B", { "font-size": 12.5, "font-weight": 700, fill: C.yellow, "text-anchor": "middle", opacity: 0 });
      TX(g, 240, 330, "M_threshold_cur", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 240, 348, "keys with A_cur > θ", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 440, 330, "M_vote_obs", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 440, 348, "top-k from the vote", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      function inC(x, y, cx, cy, r) { var dx = x - cx, dy = y - cy; return dx * dx + dy * dy < r * r; }
      var rD = mulberry32(77), dots = [], tries = 0;
      while (dots.length < 19 && tries < 900) {
        tries++;
        var x = 160 + rD() * 360, y = 178 + rD() * 170;
        var inA = inC(x, y, 270, 262, 92), inB = inC(x, y, 410, 262, 92);
        if (inA === inB) continue;
        var col = inA && inB ? C.yellow : inA ? C.purple : C.teal;
        dots.push({ n: S("circle", { cx: x, cy: y, r: 3.4, fill: col, opacity: 0 }, g), d: rD() });
      }
      TX(g, 600, 170, "Did the vote catch them?", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 600, 192, "H = ΣO / ΣM_threshold_cur", { "font-size": 13.5, fill: C.sub });
      var hbar = S("rect", { x: 600, y: 204, width: 0.001, height: 24, rx: 4, fill: "#123f33", stroke: C.teal, "stroke-width": 1.4 }, g);
      var hTx = TX(g, 612, 221, "stays high", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      TX(g, 600, 260, "Probed on Mistral-7B-Instruct-v0.2:", { "font-size": 13, fill: C.dim });
      TX(g, 600, 280, "· 4 successive 128-token generation windows", { "font-size": 13, fill: C.dim });
      TX(g, 600, 300, "· prompts longer than 3K tokens", { "font-size": 13, fill: C.dim });
      TX(g, 600, 320, "· multi-turn Ultrachat dialogues", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "threshold θ (important keys)" },
        { x: 480, c: C.yellow, label: "128-token windows probed" },
        { x: 764, c: C.teal, label: "hit rate stays high" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2.6, 0, 1);
          cA.setAttribute("opacity", a);
          cB.setAttribute("opacity", a);
          for (var i = 0; i < dots.length; i++) {
            dots[i].n.setAttribute("opacity", clamp(e * 2.2 - dots[i].d, 0, 1) * 0.85);
          }
          lens.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
          lensTx.setAttribute("opacity", clamp(e * 2.4 - 1.3, 0, 1));
          a = clamp(e * 2.4 - 1.5, 0, 1);
          hbar.setAttribute("width", Math.max(0.001, 260 * a));
          hTx.setAttribute("opacity", a);
          ctr.hide(clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["θ = 0.05", "4 × 128", "high H"]);
        }
      };
    });

  /* ============ scene 5 — LongBench: 11 of 16 wins ============ */
  step("LongBench (16 long-context tasks): with cache 1024, SnapKV on Mistral-7B-Instruct-v0.2 beats H2O given cache 4096 on 11 of 16 benchmarks.",
    "Average prompts 12.5K–13.4K tokens · cache 1024 drops 92% of KV · kernel 7, window 32",
    function (g) {
      TX(g, 90, 142, "SnapKV-1024 vs H2O-4096 — 16 LongBench benchmarks", { "font-size": 15, fill: C.sub });
      var wins = [0, 1, 2, 3, 4, 5, 7, 9, 10, 12, 14];
      var sq = [], i;
      for (i = 0; i < 16; i++) {
        var win = wins.indexOf(i) >= 0;
        sq.push({
          n: S("rect", { x: 90 + (i % 4) * 58, y: 160 + Math.floor(i / 4) * 58, width: 50, height: 50, rx: 8, fill: win ? C.teal : "#2b3644", "fill-opacity": win ? 0.85 : 1, opacity: 0 }, g),
          d: (i % 4) * 0.06 + Math.floor(i / 4) * 0.12
        });
      }
      S("rect", { x: 90, y: 404, width: 12, height: 12, rx: 3, fill: C.teal, "fill-opacity": 0.85 }, g);
      TX(g, 108, 415, "win (11)", { "font-size": 12.5, fill: C.dim });
      S("rect", { x: 186, y: 404, width: 12, height: 12, rx: 3, fill: "#2b3644" }, g);
      TX(g, 204, 415, "not a win (5)", { "font-size": 12.5, fill: C.dim });
      var stats = [
        "Model: Mistral-7B-Instruct-v0.2",
        "SnapKV cache 1024  ·  H2O cache 4096",
        "Average prompt: 12.5K–13.4K tokens",
        "Cache 1024 drops 92% of the KV tokens",
        "Also: LWM-Chat-1M · LongChat-32k · Mixtral-8x7B",
        "Command-R (35B, 128K): NIAH 9.866 → 9.819 (−0.5%)"
      ];
      var stx = [];
      for (i = 0; i < stats.length; i++) {
        stx.push(TX(g, 400, 172 + i * 30, stats[i], { "font-size": 14, fill: i === 5 ? C.yellow : C.ink, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "LongBench wins with 4× less budget" },
        { x: 480, c: C.blue, label: "KV tokens dropped at cache 1024" },
        { x: 764, c: C.yellow, label: "NIAH drop on Command-R (128K)" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          for (var i = 0; i < sq.length; i++) {
            sq[i].n.setAttribute("opacity", clamp(e * 2 - sq[i].d, 0, 1));
          }
          for (var si = 0; si < stx.length; si++) {
            stx[si].setAttribute("opacity", clamp(e * 2.4 - 0.8 - si * 0.18, 0, 1));
          }
          ctr.hide(clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["11/16", "92%", "−0.5%"]);
        }
      };
    });

  /* ============ scene 6 — headline: faster, smaller, longer ============ */
  step("Headline result: same model, same answers - 3.6× faster generation and 8.2× better memory efficiency at 16K tokens; up to 380K prompt tokens on a single A100-80GB.",
    "Baseline OOMs beyond 16K at batch 2 · SnapKV serves up to 131K · 1.3× over Medusa, 2.2× over native at 10K",
    function (g) {
      TX(g, 60, 140, "Decode latency per token (batch 2, 16K-token prompt)", { "font-size": 15, fill: C.sub });
      var b1 = S("rect", { x: 250, y: 156, width: 0.001, height: 22, rx: 4, fill: "#4a2133", stroke: C.red, "stroke-width": 1.4 }, g);
      var t1 = TX(g, 60, 172, "full KV cache", { "font-size": 13, fill: C.dim });
      var v1 = TX(g, 562, 172, "> 0.1 s", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var b2 = S("rect", { x: 250, y: 188, width: 0.001, height: 22, rx: 4, fill: "#123f33", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 60, 204, "SnapKV", { "font-size": 13, fill: C.dim });
      var v2 = TX(g, 382, 204, "< 0.04 s", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 60, 252, "Max context served on one GPU (schematic)", { "font-size": 15, fill: C.sub });
      var b3 = S("rect", { x: 250, y: 266, width: 0.001, height: 22, rx: 4, fill: "#4a2133", stroke: C.red, "stroke-width": 1.4 }, g);
      TX(g, 60, 282, "baseline", { "font-size": 13, fill: C.dim });
      var v3 = TX(g, 502, 282, "16K → OOM at batch 2  ✕", { "font-size": 13.5, "font-weight": 700, fill: C.red, opacity: 0 });
      var b4 = S("rect", { x: 250, y: 298, width: 0.001, height: 22, rx: 4, fill: "#123f33", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 60, 314, "SnapKV", { "font-size": 13, fill: C.dim });
      var v4 = TX(g, 800, 314, "up to 131K tokens", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
      var m1 = TX(g, 60, 366, "Composes with speculative decoding: with Medusa, 1.3× over Medusa and 2.2× over native decoding at 10K tokens.", { "font-size": 14.5, fill: C.ink, opacity: 0 });
      var m2 = TX(g, 60, 392, "Training-free drop-in for open LLMs · code: github.com/FasterDecoding/SnapKV", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "faster generation @ 16K tokens" },
        { x: 480, c: C.blue, label: "memory efficiency @ 16K tokens" },
        { x: 764, c: C.orange, label: "prompt tokens on one A100-80GB" }
      ]);
      ctr.hide(0);
      return {
        update: function (tt) {
          var e = ease(tt), a;
          a = clamp(e * 2.6, 0, 1);
          b1.setAttribute("width", Math.max(0.001, 300 * a));
          b2.setAttribute("width", Math.max(0.001, 120 * a));
          v1.setAttribute("opacity", a);
          v2.setAttribute("opacity", a);
          a = clamp(e * 2.6 - 0.5, 0, 1);
          b3.setAttribute("width", Math.max(0.001, 240 * a));
          v3.setAttribute("opacity", a);
          b4.setAttribute("width", Math.max(0.001, 560 * a));
          v4.setAttribute("opacity", a);
          m1.setAttribute("opacity", clamp(e * 2.2 - 1.3, 0, 1));
          m2.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
          ctr.hide(clamp(e * 2 - 1.5, 0, 1));
          ctr.set(["3.6×", "8.2×", "380K"]);
        }
      };
    });

  /* ============ player ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SnapKV: the LLM knows what you're looking for", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Training-free KV-cache compression — the last tokens of the prompt vote on which prefix keys to keep.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap;";
    root.appendChild(ctl);
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var btns = [bPrev, bPlay, bNext];
    for (var bi = 0; bi < btns.length; bi++) { btns[bi].className = "pwa-btn"; ctl.appendChild(btns[bi]); }
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
    ctl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap;";
    ctl.appendChild(indTx);

    var style = document.createElement("style");
    style.textContent = ".pwa-ctl button{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #2b3644;background:#161d26;color:#eef3f8;font-size:14px;cursor:pointer;font-family:inherit;}.pwa-ctl button:hover{background:#1d2733;}";
    root.appendChild(style);

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var q = new URLSearchParams(location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (qStep >= 1 && qStep <= STEPS.length) { idx = qStep - 1; t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }

  window.PaperAnim = { mount: mount };
})();