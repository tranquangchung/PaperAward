/* ACE: Agentic Context Engineering — self-improving LLM contexts without collapse (ICLR 2026)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ace-iclr2026.js"></script>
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
  function fmt(v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — context collapse ============ */
  step("On AppWorld, one monolithic rewrite of the whole playbook collapses it: at step 60 the context shrinks from 18,282 to 122 tokens and the score falls below the no-context baseline (Figure 2).",
    "Step-60 rewrite: 18,282 → 122 tokens, score 66.7 → 57.1 — below the 63.7 no-context baseline",
    function (g) {
      var X0 = 90, X1 = 620, Y0 = 150, Y1 = 360;
      function yOf(v) { return Y1 - (v - 50) / 22 * (Y1 - Y0); }
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: X0, y1: Y0 - 8, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      var ticks = [55, 60, 65, 70], i;
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: X0, y1: yOf(ticks[i]), x2: X1, y2: yOf(ticks[i]), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 6" }, g);
        TX(g, X0 - 10, yOf(ticks[i]) + 5, String(ticks[i]), { "font-size": 13, "text-anchor": "end", fill: C.dim });
      }
      TX(g, 40, 138, "task score", { "font-size": 14, fill: C.dim });
      TX(g, X1, 384, "agent steps on AppWorld", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      S("line", { x1: X0, y1: yOf(63.7), x2: X1, y2: yOf(63.7), stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, g);
      TX(g, X0 + 8, yOf(63.7) - 8, "no-context baseline 63.7", { "font-size": 14, fill: C.sub });
      var KEYS = [[0, 53], [0.3, 60], [0.6, 64.2], [0.85, 66.1], [0.96, 66.7], [1, 57.1]];
      function accAt(u) {
        for (var k = 1; k < KEYS.length; k++) {
          if (u <= KEYS[k][0]) {
            var a = KEYS[k - 1], b = KEYS[k];
            return lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0]));
          }
        }
        return KEYS[KEYS.length - 1][1];
      }
      var N = 120, cut = Math.round(0.96 * N), all = [], j;
      for (j = 0; j <= N; j++) {
        var u = j / N;
        all.push([lerp(X0, X1, u), yOf(accAt(u))]);
      }
      var lineMain = S("polyline", { fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, g);
      var lineDrop = S("polyline", { fill: "none", stroke: C.red, "stroke-width": 3, "stroke-linecap": "round", opacity: 0 }, g);
      var dotA = S("circle", { r: 5, fill: C.blue, opacity: 0 }, g);
      var dotB = S("circle", { r: 5, fill: C.red, opacity: 0 }, g);
      var labA = TX(g, all[cut][0] - 10, all[cut][1] - 10, "step 59 · 66.7", { "font-size": 14, "text-anchor": "end", fill: C.blue, opacity: 0 });
      var labB = TX(g, X1 - 8, yOf(57.1) + 24, "step 60 · 57.1", { "font-size": 14, "text-anchor": "end", fill: C.red, opacity: 0 });
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 150, width: 260, height: 210, rx: 12, fill: "#131a22", stroke: C.red, "stroke-width": 1.5 }, card);
      TX(card, 680, 182, "The step-60 rewrite", { "font-size": 18, "font-weight": 800, fill: C.red });
      TX(card, 680, 224, "18,282 tokens", { "font-size": 24, "font-weight": 800, fill: C.ink });
      TX(card, 680, 248, "the whole playbook, one rewrite", { "font-size": 13, fill: C.dim });
      S("line", { x1: 700, y1: 260, x2: 700, y2: 282, stroke: C.dim, "stroke-width": 2 }, card);
      S("polygon", { points: "700,290 695,280 705,280", fill: C.dim }, card);
      TX(card, 680, 318, "122 tokens", { "font-size": 24, "font-weight": 800, fill: C.red });
      TX(card, 680, 342, "a lossy summary — lessons are lost", { "font-size": 13, fill: C.dim });
      var counters = makeCounters(g, [
        { x: 230, c: C.red, label: "playbook tokens after rewrite" },
        { x: 520, c: C.orange, label: "task score after rewrite" }
      ]);
      return {
        update: function (t) {
          var rv = ease(clamp(t * 1.35, 0, 1));
          var n = Math.max(2, Math.round(rv * N)), pts = [], dpts = [], k;
          for (k = 0; k < n && k <= cut; k++) pts.push(all[k][0].toFixed(1) + "," + all[k][1].toFixed(1));
          lineMain.setAttribute("points", pts.join(" "));
          lineMain.setAttribute("opacity", t > 0.02 ? 1 : 0);
          for (k = cut; k < n; k++) dpts.push(all[k][0].toFixed(1) + "," + all[k][1].toFixed(1));
          lineDrop.setAttribute("points", dpts.join(" "));
          lineDrop.setAttribute("opacity", n > cut + 1 ? 1 : 0);
          var eA = ease(clamp((t - 0.4) * 3, 0, 1));
          dotA.setAttribute("cx", all[cut][0]); dotA.setAttribute("cy", all[cut][1]);
          dotA.setAttribute("opacity", eA);
          labA.setAttribute("opacity", eA);
          var eB = ease(clamp((t - 0.62) * 3, 0, 1));
          dotB.setAttribute("cx", X1); dotB.setAttribute("cy", yOf(57.1));
          dotB.setAttribute("opacity", eB);
          labB.setAttribute("opacity", eB);
          card.setAttribute("opacity", ease(clamp((t - 0.12) * 2.6, 0, 1)));
          var ce = ease(clamp((t - 0.5) * 2, 0, 1));
          counters.set([fmt(lerp(18282, 122, ce)), lerp(66.7, 57.1, ce).toFixed(1)]);
        }
      };
    });

  /* ============ scene 2 — three roles, one LLM ============ */
  step("ACE splits the work across three roles — Generator acts, Reflector critiques, Curator writes bullets — all played by the same LLM, DeepSeek-V3.1 in non-thinking mode.",
    "Same LLM for all three roles (DeepSeek-V3.1): drop the Reflector or multi-epoch refinement and 59.4 → 55.1",
    function (g) {
      TX(g, 480, 128, "Three roles, one LLM: DeepSeek-V3.1 (non-thinking)",
        { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var roles = [
        { x: 40, c: C.blue, name: "Generator", rows: ["solves tasks with the", "current playbook and", "the app's tools"] },
        { x: 350, c: C.violet, name: "Reflector", rows: ["reviews trajectories,", "finds what helped or", "failed — and why"] },
        { x: 660, c: C.teal, name: "Curator", rows: ["writes small delta", "bullets; deterministic", "code merges them in"] }
      ];
      var groups = [], i, j;
      for (i = 0; i < roles.length; i++) {
        var grp = S("g", { opacity: 0 }, g);
        groups.push(grp);
        S("rect", { x: roles[i].x, y: 150, width: 260, height: 150, rx: 12, fill: "#131a22", stroke: roles[i].c, "stroke-width": 1.5 }, grp);
        TX(grp, roles[i].x + 20, 184, roles[i].name, { "font-size": 20, "font-weight": 800, fill: roles[i].c });
        for (j = 0; j < roles[i].rows.length; j++) {
          TX(grp, roles[i].x + 20, 214 + j * 24, roles[i].rows[j], { "font-size": 15, fill: C.sub });
        }
      }
      function arrow(x1, x2, y) {
        S("line", { x1: x1, y1: y, x2: x2 - 8, y2: y, stroke: C.dim, "stroke-width": 2 }, g);
        S("polygon", { points: x2 + "," + y + " " + (x2 - 9) + "," + (y - 5) + " " + (x2 - 9) + "," + (y + 5), fill: C.dim }, g);
      }
      var arrows = S("g", { opacity: 0 }, g);
      arrow(302, 348, 225);
      arrow(612, 658, 225);
      var fb = S("g", { opacity: 0 }, g);
      S("polyline", { points: "790,300 790,338 170,338 170,312", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5" }, fb);
      S("polygon", { points: "170,302 165,312 175,312", fill: C.teal }, fb);
      TX(fb, 480, 360, "curated bullets merge into the playbook → next rollout",
        { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      var strip = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 386, width: 880, height: 62, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, strip);
      TX(strip, 60, 412, "Ablation (Table 3): drop the Reflector or multi-epoch refinement", { "font-size": 16, fill: C.ink });
      TX(strip, 60, 436, "AppWorld average 59.4 → 55.1 — the critique loop is what makes ACE grow", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var k = 0; k < groups.length; k++) {
            var e = ease(clamp((t - 0.08 * k) * 3, 0, 1));
            groups[k].setAttribute("opacity", e);
            groups[k].setAttribute("transform", "translate(0," + (1 - e) * 14 + ")");
          }
          arrows.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
          fb.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          strip.setAttribute("opacity", ease(clamp((t - 0.62) * 3, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — anatomy of a bullet ============ */
  step("Every lesson lives in a small structured bullet: an id, helpful/harmful counters, a content type, and short text. Code appends new bullets and updates counters in place — no LLM rewrites the whole context.",
    "Grow-and-refine in code: append bullets, update counters in place, dedup via semantic embeddings",
    function (g) {
      TX(g, 480, 124, "Anatomy of a playbook bullet", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 150, y: 144, width: 700, height: 216, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, card);
      /* bullet 1 */
      var chip1 = S("g", {}, card);
      S("rect", { x: 172, y: 162, width: 48, height: 24, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, chip1);
      TX(chip1, 196, 179, "#b12", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var h1 = TX(card, 240, 179, "helpful 3", { "font-size": 14, fill: C.teal });
      TX(card, 330, 179, "harmful 0", { "font-size": 14, fill: C.dim });
      S("rect", { x: 420, y: 162, width: 86, height: 24, rx: 12, fill: "none", stroke: C.violet, "stroke-width": 1.5 }, card);
      TX(card, 463, 179, "strategy", { "font-size": 13, fill: C.violet, "text-anchor": "middle" });
      TX(card, 172, 210, "Check the auth session before calling search;", { "font-size": 15, fill: C.ink });
      TX(card, 172, 232, "refresh the token once on 401, then retry.", { "font-size": 15, fill: C.ink });
      S("line", { x1: 172, y1: 250, x2: 788, y2: 250, stroke: C.line, "stroke-width": 1 }, card);
      /* bullet 2 */
      var chip2 = S("g", {}, card);
      S("rect", { x: 172, y: 264, width: 48, height: 24, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, chip2);
      TX(chip2, 196, 281, "#b31", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(card, 240, 281, "helpful 2", { "font-size": 14, fill: C.teal });
      TX(card, 330, 281, "harmful 4", { "font-size": 14, fill: C.red });
      S("rect", { x: 420, y: 264, width: 108, height: 24, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, card);
      TX(card, 474, 281, "failure mode", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      TX(card, 172, 312, "Skipping the rate-limit sleep → repeated 429s.", { "font-size": 15, fill: C.ink });
      TX(card, 172, 342, "shape from the paper · bullet text illustrative", { "font-size": 12, fill: C.dim });
      /* annotations */
      var ann = S("g", { opacity: 0 }, g);
      S("line", { x1: 240, y1: 190, x2: 240, y2: 190, stroke: C.dim, "stroke-width": 1 }, ann);
      TX(ann, 830, 179, "metadata:", { "font-size": 14, "text-anchor": "end", fill: C.sub });
      TX(ann, 830, 197, "id + counters", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      TX(ann, 830, 300, "content type:", { "font-size": 14, "text-anchor": "end", fill: C.sub });
      TX(ann, 830, 318, "strategy · concept ·", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      TX(ann, 830, 336, "failure mode", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      var strip = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 386, width: 880, height: 62, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, strip);
      TX(strip, 60, 412, "Deltas are merged by deterministic code, not by the LLM:", { "font-size": 16, fill: C.ink });
      TX(strip, 60, 436, "new bullets are appended, counters update in place, near-duplicates are pruned lazily.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          card.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          var e1 = ease(clamp((t - 0.2) * 2.6, 0, 1));
          h1.textContent = "helpful " + (3 + Math.round(e1 * 4));
          ann.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          strip.setAttribute("opacity", ease(clamp((t - 0.6) * 3, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — incremental delta updates ============ */
  step("Instead of rewriting, the Curator emits small delta bullets; code merges them into the playbook. Removing incremental updates cuts the gain from 17.0 to 3.6 points (Table 18, test-normal).",
    "Incremental delta updates lift the average 53.3 → 70.3; without them only → 56.9 (Table 18)",
    function (g) {
      TX(g, 480, 124, "Delta in, code merges, playbook grows", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* left: playbook */
      var pb = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 144, width: 250, height: 190, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, pb);
      TX(pb, 60, 174, "playbook", { "font-size": 16, "font-weight": 800, fill: C.ink });
      var rows = ["#b12  auth refresh before search", "#b18  sleep 2s between bulk calls", "#b23  verify order id before refund", "#b31  rate-limit 429 → back off"];
      for (var r = 0; r < rows.length; r++) {
        TX(pb, 60, 202 + r * 26, rows[r], { "font-size": 13, fill: C.sub });
      }
      /* middle: delta chips */
      var d1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 340, y: 152, width: 180, height: 34, rx: 17, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, d1);
      TX(d1, 430, 174, "+  add new bullet", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var d2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 340, y: 206, width: 180, height: 34, rx: 17, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, d2);
      TX(d2, 430, 228, "~  update a counter", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var d3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 340, y: 260, width: 180, height: 34, rx: 17, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, d3);
      TX(d3, 430, 282, "−  drop a bad bullet", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      /* merge arrow + code badge */
      var merge = S("g", { opacity: 0 }, g);
      S("line", { x1: 524, y1: 235, x2: 630, y2: 235, stroke: C.dim, "stroke-width": 2 }, merge);
      S("polygon", { points: "638,235 629,230 629,240", fill: C.dim }, merge);
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 548, y: 150, width: 76, height: 26, rx: 13, fill: "#131a22", stroke: C.violet, "stroke-width": 1.5 }, badge);
      TX(badge, 586, 168, "code", { "font-size": 13, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
      /* right: merged playbook */
      var mg = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 144, width: 280, height: 190, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, mg);
      TX(mg, 660, 174, "merged playbook", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(mg, 660, 202, rows[0], { "font-size": 13, fill: C.sub });
      TX(mg, 660, 228, rows[1], { "font-size": 13, fill: C.sub });
      var newRow = TX(mg, 660, 254, "#b47  always re-login after 401", { "font-size": 13, fill: C.teal, opacity: 0 });
      TX(mg, 660, 280, rows[2], { "font-size": 13, fill: C.sub });
      TX(mg, 660, 306, rows[3], { "font-size": 13, fill: C.sub });
      /* bars */
      var barY = [372, 416], labels = ["no incremental update", "with incremental updates"], vals = [56.9, 70.3], cols = [C.dim, C.teal];
      var bars = [], valTxs = [], bl;
      for (var b = 0; b < 2; b++) {
        TX(g, 40, barY[b] + 19, labels[b], { "font-size": 15, fill: C.sub });
        var bar = S("rect", { x: 260, y: barY[b], width: 0, height: 26, rx: 5, fill: cols[b] }, g);
        var vt = TX(g, 268, barY[b] + 19, "", { "font-size": 16, "font-weight": 800, fill: cols[b] });
        bars.push(bar); valTxs.push(vt);
      }
      return {
        update: function (t) {
          var e0 = ease(clamp(t * 2.6, 0, 1));
          pb.setAttribute("opacity", e0);
          d1.setAttribute("opacity", ease(clamp((t - 0.12) * 3, 0, 1)));
          d2.setAttribute("opacity", ease(clamp((t - 0.24) * 3, 0, 1)));
          d3.setAttribute("opacity", ease(clamp((t - 0.36) * 3, 0, 1)));
          merge.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          badge.setAttribute("opacity", ease(clamp((t - 0.5) * 3, 0, 1)));
          mg.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          newRow.setAttribute("opacity", ease(clamp((t - 0.7) * 3, 0, 1)));
          for (var k = 0; k < 2; k++) {
            var p = ease(clamp((t - 0.6 - 0.12 * k) * 3.6, 0, 1));
            var w = p * vals[k] / 80 * 480;
            bars[k].setAttribute("width", w.toFixed(1));
            valTxs[k].textContent = (p * vals[k]).toFixed(1);
            valTxs[k].setAttribute("x", (260 + w + 8).toFixed(1));
          }
        }
      };
    });

  /* ============ scene 5 — offline epochs → online adaptation ============ */
  step("Offline, ACE runs at batch size one and can revisit the same queries for multiple epochs; online, it keeps updating the playbook from execution feedback alone — no ground-truth labels needed.",
    "Offline: ≤5 epochs, batch size 1, ≤5 Reflector rounds · online warmup lifts 56.1 → 59.5 (Table 3)",
    function (g) {
      TX(g, 480, 124, "Offline epochs → online adaptation", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* left: epoch chips */
      TX(g, 60, 160, "offline: reflection epochs", { "font-size": 15, fill: C.sub });
      var chips = [], i;
      for (i = 0; i < 5; i++) {
        var grp = S("g", {}, g);
        S("rect", { x: 60 + i * 100, y: 172, width: 84, height: 52, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, grp);
        TX(grp, 102 + i * 100, 204, "epoch " + (i + 1), { "font-size": 15, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
        chips.push(grp);
      }
      TX(g, 60, 252, "batch size 1 · ≤5 Reflector refine rounds", { "font-size": 14, fill: C.dim });
      var loop = S("g", { opacity: 0 }, g);
      S("polyline", { points: "540,198 566,198 566,236 74,236 74,230", fill: "none", stroke: C.violet, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, loop);
      S("polygon", { points: "74,224 69,234 79,234", fill: C.violet }, loop);
      TX(loop, 320, 268, "reflect → refine, repeat", { "font-size": 13, "text-anchor": "middle", fill: C.violet });
      /* right: online curve */
      TX(g, 620, 160, "online: keeps learning per task", { "font-size": 15, fill: C.sub });
      var OX = 620, OY = 176, OW = 300, OH = 96;
      S("rect", { x: OX, y: OY, width: OW, height: OH, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
      var pts = [[0, 0.25], [0.18, 0.45], [0.36, 0.55], [0.55, 0.68], [0.72, 0.78], [1, 0.88]];
      function oPath(p) {
        var out = [], k;
        for (k = 1; k < pts.length; k++) {
          if (p <= pts[k][0] || k === pts.length - 1) {
            var a = pts[k - 1], b = pts[k];
            var q = clamp((p - a[0]) / (b[0] - a[0]), 0, 1);
            out.push([OX + 14 + p * (OW - 28), OY + OH - 12 - lerp(a[1], b[1], q) * (OH - 28)]);
            break;
          }
        }
        for (k = 0; k < pts.length; k++) {
          if (pts[k][0] <= p) out.push([OX + 14 + pts[k][0] * (OW - 28), OY + OH - 12 - pts[k][1] * (OH - 28)]);
        }
        return out;
      }
      var oLine = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g);
      var warmX = OX + 14 + 0.18 * (OW - 28);
      var warm = S("g", { opacity: 0 }, g);
      S("line", { x1: warmX, y1: OY + 6, x2: warmX, y2: OY + OH - 6, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, warm);
      TX(warm, warmX + 6, OY + 20, "warmup", { "font-size": 12, fill: C.orange });
      var strip = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 300, width: 880, height: 66, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, strip);
      TX(strip, 60, 328, "No ground-truth labels at test time:", { "font-size": 16, fill: C.ink });
      TX(strip, 60, 352, "ReAct without labels 42.4 → ACE with feedback but no labels 57.2 (Table 1)", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [{ x: 480, c: C.teal, label: "AppWorld average, no GT labels (Table 1)" }]);
      return {
        update: function (t) {
          for (var k = 0; k < chips.length; k++) {
            var e = ease(clamp((t - 0.08 * k) * 3.4, 0, 1));
            var r = chips[k].firstChild;
            r.setAttribute("stroke", e > 0.5 ? C.violet : C.line);
            chips[k].lastChild.setAttribute("fill", e > 0.5 ? C.violet : C.dim);
          }
          loop.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
          var p = ease(clamp((t - 0.2) * 1.5, 0, 1));
          oLine.setAttribute("points", oPath(p).map(function (pt) { return pt[0].toFixed(1) + "," + pt[1].toFixed(1); }).join(" "));
          warm.setAttribute("opacity", p > 0.18 ? 1 : 0);
          strip.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          cnt.set([lerp(42.4, 57.2, ease(clamp((t - 0.5) * 2, 0, 1))).toFixed(1)]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline: ACE tops every method on AppWorld, FiNER and Formula — and on the CUGA leaderboard it reached #1 among agent frameworks (as of Sept 20, 2025).",
    "+10.6% average over baselines on the three agents · CUGA leaderboard 60.3",
    function (g) {
      TX(g, 480, 126, "AppWorld average (no ground-truth labels)", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 150, "DeepSeek-V3.1-671B · test-normal + test-challenge", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var names = ["ReAct", "ICL", "GEPA", "DC (online)", "ACE (online)"];
      var vals = [42.4, 46.0, 46.4, 51.9, 59.5];
      var cols = [C.dim, C.blue, C.violet, C.orange, C.teal];
      var Y1 = 386, bars = [], vTxs = [], i;
      for (i = 0; i < 5; i++) {
        var cx = 150 + i * 160;
        var bar = S("rect", { x: cx - 50, y: Y1, width: 100, height: 0, rx: 5, fill: cols[i] }, g);
        var vt = TX(g, cx, Y1 - 8, "", { "font-size": 21, "font-weight": 800, fill: cols[i], "text-anchor": "middle" });
        TX(g, cx, 408, names[i], { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        bars.push(bar); vTxs.push(vt);
      }
      S("line", { x1: 60, y1: Y1, x2: 900, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "ACE average (online, no labels)" },
        { x: 660, c: C.orange, label: "fewer rollout seconds vs GEPA" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 5; k++) {
            var p = ease(clamp(t * 1.9 - 0.12 * k, 0, 1));
            var h = p * vals[k] / 62 * 230;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (Y1 - h).toFixed(1));
            vTxs[k].textContent = (p * vals[k]).toFixed(1);
            vTxs[k].setAttribute("y", (Y1 - h - 8).toFixed(1));
          }
          var ce = ease(clamp((t - 0.55) * 2.2, 0, 1));
          cnt.set([lerp(42.4, 59.5, ce).toFixed(1), Math.round(lerp(0, 82.3, ce)) + "%"]);
        }
      };
    });

  /* ============ mount & controls ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "ACE: Agentic Context Engineering", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Evolving contexts keep self-improving LLM apps from collapsing into lossy rewrites.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) {
      idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1);
      t = 1; playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) {
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      }
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();