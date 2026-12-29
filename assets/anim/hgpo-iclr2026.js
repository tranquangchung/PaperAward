/* hgpo-iclr2026 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/repa-iclr2025.js.
 * Usage: <script src="assets/anim/hgpo-iclr2026.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: context inconsistency ============ */
  step("Step 1 - The problem: long-horizon agent RL gives one reward per episode, so credit must reach every step. GRPO hands the same trajectory advantage to all steps; GiGPO groups steps by identical state - but two steps can share a state while arriving via different action-reward histories. Pooling them mixes return distributions and biases each step's advantage: 'context inconsistency'. Steps where state AND history match ('oracle steps') are only 9-19% of all steps at K=4.",
    "context inconsistency · oracle steps only 9-19% at K=4",
    function (g) {
      var a = [];
      a.push(S("rect", { x: 60, y: 112, width: 400, height: 196, rx: 10, fill: "rgba(245,166,35,0.04)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 140, "GRPO · trajectory-level credit", { "font-size": 13.5, "font-weight": 800, fill: C.orange, opacity: 0 }));
      for (var i = 0; i < 4; i++) {
        a.push(S("rect", { x: 85 + i * 88, y: 156, width: 76, height: 34, rx: 6, fill: "rgba(61,73,86,0.3)", stroke: C.line, opacity: 0 }, g));
        a.push(TX(g, 123 + i * 88, 178, "step " + (i + 1), { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 85, 220, "one advantage A(τ) for the whole", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 85, 240, "episode → every step gets the same", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 85, 260, "credit, and the signal is sparse:", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 85, 280, "only the final outcome is rewarded.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 520, y: 112, width: 380, height: 196, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 540, 140, "GiGPO · state-only grouping", { "font-size": 13.5, "font-weight": 800, fill: C.red, opacity: 0 }));
      a.push(TX(g, 540, 170, "rollout A:  ... → (a₁, +1) → s*", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 194, "rollout B:  ... → (a₂, −1) → s*", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 226, "same state s*, different histories,", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 246, "yet pooled into one group → one", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 266, "biased advantage for both steps.", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      a.push(TX(g, 60, 344, "The fix must compare each step only with peers that faced the same recent", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 366, "action-reward history - not just the same current state.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "oracle steps at K=4 (%)" },
        { x: 480, c: C.red, fs: 26, label: "GiGPO group key" },
        { x: 760, c: C.teal, fs: 26, label: "HGPO group key" }
      ]);
      cnt.set(["9–19", "state only", "state + history"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the method: nested groups by history ============ */
  step("Step 2 - HGPO groups hierarchically (Eqs. 3-5). The context operator C_k takes the last k (action, reward) pairs of a step; level-k groups collect steps sharing (state, C_k). Since a longer history implies a shorter one, groups nest: G_0 (state only) contains G_1, which contains G_2 ... all K+1 levels, built in one offline hash-map pass. Every step stays in every group it belongs to - no step is discarded.",
    "G₀ ⊇ G₁ ⊇ … ⊇ G_K · one offline hashmap · Eqs. 3–5",
    function (g) {
      var a = [];
      var arrow = arrowFn(a);
      var cols = [
        { x: 70, head: "G₀ · state", sub: "(Eq. 4, k=0)", groups: [["1", "2", "3", "4", "5", "6"]], c: C.blue },
        { x: 270, head: "G₁ · + last pair", sub: "(k=1)", groups: [["1", "3", "5"], ["2", "4", "6"]], c: C.purple },
        { x: 470, head: "G₂ · + last two", sub: "(k=2)", groups: [["1", "2"], ["3", "4"], ["5", "6"]], c: C.teal }
      ];
      for (var ci = 0; ci < cols.length; ci++) {
        var col = cols[ci];
        a.push(S("rect", { x: col.x, y: 128, width: 170, height: 186, rx: 10, fill: "rgba(90,167,240,0.03)", stroke: col.c, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, col.x + 85, 152, col.head, { "font-size": 13, "font-weight": 800, fill: col.c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, col.x + 85, 170, col.sub, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        var cw = 24, gap = 3;
        for (var gi = 0; gi < col.groups.length; gi++) {
          var chips = col.groups[gi];
          var nch = chips.length;
          var x0 = col.x + (170 - nch * (cw + gap) + gap) / 2;
          for (var ci2 = 0; ci2 < nch; ci2++) {
            a.push(S("rect", { x: x0 + ci2 * (cw + gap), y: 186 + gi * 40, width: cw, height: 26, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: col.c, "stroke-width": 1, opacity: 0 }, g));
            a.push(TX(g, x0 + ci2 * (cw + gap) + cw / 2, 186 + gi * 40 + 18, chips[ci2], { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
          }
        }
        if (ci < 2) arrow(col.x + 174, 220, col.x + 196, 220, C.dim, g);
      }
      a.push(TX(g, 70, 348, "chips = steps from 6 rollouts; each level conditions on one more", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 70, 368, "(action, reward) pair. Nesting G₀ ⊇ G₁ ⊇ G₂ keeps every step useful.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var notes = [
        "C_k = last k (action, reward)",
        "pairs before a step      (Eq. 3)",
        "group key = (state, C_k)  (Eq. 4)",
        "offline hashmap: key → steps",
        "no extra model, sampler",
        "or reward network."
      ];
      for (var j = 0; j < notes.length; j++) {
        a.push(TX(g, 665, 150 + j * 28, notes[j], { "font-size": 13.5, fill: j === 4 ? C.teal : C.sub, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "group levels per step" },
        { x: 480, c: C.purple, label: "hash-map passes" },
        { x: 760, c: C.teal, label: "extra models / rewards" }
      ]);
      cnt.set(["K + 1", "1", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — per-level advantages + adaptive weights ============ */
  step("Step 3 - Each group level computes its own normalized advantage (Eq. 6), then HGPO aggregates them (Eq. 7): the final step advantage is the weighted sum of A_k with weights w_k = (k+1)^α / Σ(j+1)^α. Deeper context = cleaner comparison but fewer peers, so α tilts weight toward deep levels; with α=1 and K=2 the weights are 1/6, 2/6, 3/6. Rewards are stepwise (r_t sums future rewards, γ=0.95) and the update stays GRPO's clipped surrogate plus a 0.01 KL penalty (Eq. 8).",
    "Eq. 6 per level · Eq. 7 w_k = (k+1)^α · γ = 0.95 · β_KL = 0.01",
    function (g) {
      var a = [];
      var eqs = [
        { y: 142, s: "A_k  =  (r − mean(G_k)) / std(G_k)        per level          (Eq. 6)", c: C.sub },
        { y: 186, s: "A  =  Σ_k  w_k · A_k        w_k = (k+1)^α / Σ_j (j+1)^α      (Eq. 7)", c: C.ink },
        { y: 230, s: "r_t  =  Σ_{j≥t} γ^(j−t) r_j        γ = 0.95     stepwise reward", c: C.sub },
        { y: 274, s: "L  =  GRPO clipped surrogate  +  0.01 · KL        (Eq. 8, unchanged)", c: C.sub }
      ];
      for (var i = 0; i < eqs.length; i++) {
        a.push(TX(g, 70, eqs[i].y, eqs[i].s, { "font-size": 16, "font-weight": i === 1 ? 700 : 400, fill: eqs[i].c, opacity: 0 }));
      }
      a.push(TX(g, 70, 320, "Weights at α=1, K=2 (Eq. 7):", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var ws = [
        { lab: "k=0  w=1/6", v: 1 / 6, c: C.blue },
        { lab: "k=1  w=2/6", v: 2 / 6, c: C.purple },
        { lab: "k=2  w=3/6", v: 3 / 6, c: C.teal }
      ];
      for (var w = 0; w < ws.length; w++) {
        var y = 336 + w * 22, len = ws[w].v * 380;
        a.push(TX(g, 250, y + 14, ws[w].lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        a.push(S("rect", { x: 260, y: y, width: len, height: 15, rx: 3, fill: ws[w].c, opacity: 0 }, g));
      }
      var notes = [
        "shallow levels: many peers,",
        "low variance, some bias;",
        "deep levels: clean peers,",
        "few of them. α blends both.",
        "Table 4: α = 0 and α = 2",
        "both lose vs α = 1.",
        "Prop 4.1: deeper grouping",
        "lowers bias, can raise var."
      ];
      for (var j = 0; j < notes.length; j++) {
        a.push(TX(g, 690, 142 + j * 26, notes[j], { "font-size": 13, fill: j < 4 ? C.sub : C.dim, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "weight exponent α (default)" },
        { x: 480, c: C.teal, label: "deepest-level weight (K=2)" },
        { x: 760, c: C.blue, label: "reward discount γ" }
      ]);
      cnt.set(["1", "3/6", "0.95"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — oracle steps collapse with depth (Table 2) ============ */
  step("Step 4 - Why not keep only exact matches? Because they vanish. Table 2 measures the step utilization ratio: the share of steps landing in each context-level group. At K=4, going from state-only (0-C) to full-history (4-C) groups, ALFWorld drops 0.98 → 0.19 and WebShop 0.90 → 0.09. Oracle-only credit is both scarce and high-variance - HGPO instead trains on every level and lets Eq. 7 do the balancing.",
    "Table 2 · share of steps per context level · Qwen2.5-1.5B-Instruct",
    function (g) {
      var a = [];
      function bars(x0, title, vals) {
        a.push(TX(g, x0 + 105, 136, title, { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        for (var i = 0; i < vals.length; i++) {
          var h = vals[i] * 210, x = x0 + i * 44, y = 356 - h;
          a.push(S("rect", { x: x, y: y, width: 32, height: h, rx: 3, fill: i === 0 ? C.blue : (i === vals.length - 1 ? C.red : C.grey), opacity: 0 }, g));
          a.push(TX(g, x + 16, y - 6, vals[i].toFixed(2), { "font-size": 11.5, "font-weight": 700, fill: i === vals.length - 1 ? C.red : C.sub, "text-anchor": "middle", opacity: 0 }));
          a.push(TX(g, x + 16, 376, i + "-C", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        }
      }
      a.push(S("line", { x1: 90, y1: 356, x2: 870, y2: 356, stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
      bars(110, "ALFWorld (K=4)", [0.98, 0.77, 0.54, 0.34, 0.19]);
      bars(530, "WebShop (K=4)", [0.90, 0.59, 0.40, 0.21, 0.09]);
      a.push(S("rect", { x: 320, y: 390, width: 12, height: 12, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 338, 400, "0-C: state only", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 470, y: 390, width: 12, height: 12, fill: C.red, opacity: 0 }, g));
      a.push(TX(g, 488, 400, "4-C: full history (oracle)", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "ALFWorld oracle share (4-C)" },
        { x: 480, c: C.red, label: "WebShop oracle share (4-C)" },
        { x: 760, c: C.orange, label: "K (context depth)" }
      ]);
      cnt.set(["0.19", "0.09", "4"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — results: Table 1 at 1.5B, K=4 ============ */
  step("Step 5 - The payoff on Qwen2.5-1.5B with K=4 (Table 1, 3 seeds): HGPO leads every column. ALFWorld in-dist success 94.85 vs GiGPO 93.29 and GRPO 72.8; out-of-dist 92.12 vs 91.53 / 70.1; WebShop score 90.64 vs 86.80 / 75.8; WebShop success 78.12 vs 73.24 / 56.8. Stepwise credit with context-aware grouping beats both trajectory-level and state-only step grouping at every setting.",
    "Table 1 · Qwen2.5-1.5B · K=4 · 3 seeds · success / score %",
    function (g) {
      var a = [];
      var groups = [
        { cx: 180, name: "ALFWorld in", v: [72.8, 93.29, 94.85] },
        { cx: 390, name: "ALFWorld out", v: [70.1, 91.53, 92.12] },
        { cx: 600, name: "WebShop score", v: [75.8, 86.80, 90.64] },
        { cx: 810, name: "WebShop suc.", v: [56.8, 73.24, 78.12] }
      ];
      var methC = [C.grey, C.blue, C.teal], methN = ["GRPO", "GiGPO", "HGPO"];
      a.push(TX(g, 80, 124, "higher is better", { "font-size": 13, fill: C.dim, opacity: 0 }));
      for (var m = 0; m < 3; m++) {
        a.push(S("rect", { x: 250 + m * 110, y: 114, width: 12, height: 12, fill: methC[m], opacity: 0 }, g));
        a.push(TX(g, 268 + m * 110, 124, methN[m], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      for (var i = 0; i < groups.length; i++) {
        var gp = groups[i];
        for (var b = 0; b < 3; b++) {
          var h = gp.v[b] * 2.3, x = gp.cx - 66 + b * 46, y = 372 - h;
          a.push(S("rect", { x: x, y: y, width: 38, height: h, rx: 3, fill: methC[b], opacity: 0 }, g));
          a.push(TX(g, x + 19, y - 6, String(gp.v[b]), { "font-size": 11.5, "font-weight": 700, fill: b === 2 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        }
        a.push(TX(g, gp.cx, 394, gp.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "HGPO WebShop suc. 1.5B" },
        { x: 480, c: C.teal, label: "gain vs GiGPO (WebShop suc.)" },
        { x: 760, c: C.orange, label: "columns HGPO leads" }
      ]);
      cnt.set(["78.12", "+4.88", "4 / 4"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline: 7B results at near-zero cost ============ */
  step("Step 6 - Headline at Qwen2.5-7B, K=4 (Table 1): HGPO reaches 95.96 ALFWorld in-distribution success and 79.29 WebShop success - best in every column at both scales. The cost is negligible: hashing lookups add +0.472 s per epoch over GRPO+GiGPO, under 0.001% of training time (Table 3). Context-aware hierarchical grouping plus adaptive weights plus stepwise rewards - with no extra model, sampler or reward network.",
    "Table 1 · Qwen2.5-7B K=4 · overhead from Table 3",
    function (g) {
      var a = [];
      var rows = [
        { name: "GRPO", v: 78.64, c: C.grey },
        { name: "GiGPO (K=2)", v: 93.29, c: C.grey },
        { name: "GiGPO (K=4)", v: 95.63, c: C.blue },
        { name: "HGPO (K=4)", v: 95.96, c: C.teal }
      ];
      a.push(TX(g, 80, 128, "ALFWorld in-distribution success, Qwen2.5-7B (Table 1)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      for (var i = 0; i < rows.length; i++) {
        var y = 150 + i * 46, len = rows[i].v * 5.2;
        a.push(TX(g, 290, y + 19, rows[i].name, { "font-size": 14, fill: rows[i].c === C.teal ? C.teal : C.sub, "text-anchor": "end", opacity: 0 }));
        a.push(S("rect", { x: 300, y: y, width: len, height: 26, rx: 4, fill: rows[i].c, opacity: 0 }, g));
        a.push(TX(g, 300 + len + 10, y + 19, String(rows[i].v), { "font-size": 15, "font-weight": 800, fill: rows[i].c === C.teal ? C.teal : C.ink, opacity: 0 }));
      }
      a.push(TX(g, 80, 356, "WebShop success at 7B: HGPO 79.29 vs GiGPO 77.79 vs GRPO 66.1.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 378, "Hash-map grouping costs +0.472 s/epoch (<0.001% of training time).", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "ALFWorld in-suc. 7B (K=4)" },
        { x: 480, c: C.teal, label: "WebShop success 7B (K=4)" },
        { x: 760, c: C.orange, label: "time overhead" }
      ]);
      cnt.set(["95.96", "79.29", "<0.001%"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HGPO: hierarchy-of-groups policy optimization", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shuo He, Lang Feng, Qi Wei et al. · ICLR 2026", { "font-size": 17, fill: C.sub });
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