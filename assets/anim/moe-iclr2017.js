/* assets/anim/moe-iclr2017.js - animated explainer for
   Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer (ICLR 2017).
   Engine shared with the dpr / word2vec / glove / edm lineage.
 * Usage: <script src="assets/anim/moe-iclr2017.js"></script>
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

  /* ================= scene 1 — the MoE layer in the LM stack ================= */
  step(
    "An MoE layer sits between two LSTM stacks: the gating network scores every expert for one text position, keeps the top k, and the layer output is the gate-weighted sum of only those k expert outputs.",
    "Fig. 1: gate scores all experts, keeps k, output = gate-weighted sum of the selected expert outputs (Eq. 1)",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      var l1 = S("g", {}, g);
      S("rect", { x: 55, y: 252, width: 115, height: 72, rx: 8, fill: "rgba(90,167,240,.08)", stroke: C.blue }, l1);
      TX(l1, 112, 282, "LSTM layer 1", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(l1, 112, 302, "h = 512-dim", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      show(l1, 0.0);
      var a0 = arrow(g, 172, 288, 206, 288, C.blue); show(a0[0], 0.05); show(a0[1], 0.05);
      var zone = S("g", {}, g);
      S("rect", { x: 210, y: 158, width: 388, height: 202, rx: 10, fill: "rgba(167,139,250,.04)", stroke: C.purple, "stroke-dasharray": "5 4" }, zone);
      TX(zone, 404, 180, "MoE layer", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      show(zone, 0.10);
      var gate = S("g", {}, g);
      S("rect", { x: 228, y: 192, width: 352, height: 40, rx: 6, fill: "rgba(167,139,250,.10)", stroke: C.purple }, gate);
      TX(gate, 404, 217, "gating net: H = x·Wg + noise → top-k softmax", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      show(gate, 0.16);
      var xs = [228, 322, 416, 510], keep = [false, true, false, true], i, ag, ae;
      for (i = 0; i < 4; i++) {
        var sel = keep[i];
        var e = S("g", {}, g);
        S("rect", { x: xs[i], y: 264, width: 78, height: 52, rx: 6, fill: sel ? "rgba(45,212,167,.14)" : "rgba(61,73,86,.25)", stroke: sel ? C.teal : C.gray }, e);
        TX(e, xs[i] + 39, 286, "E" + (i + 1), { "font-size": 14, "font-weight": 700, fill: sel ? C.teal : C.dim, "text-anchor": "middle" });
        TX(e, xs[i] + 39, 304, sel ? "runs" : "idle", { "font-size": 11, fill: sel ? C.teal : C.dim, "text-anchor": "middle" });
        show(e, 0.22 + 0.05 * i);
        ag = arrow(g, xs[i] + 39, 234, xs[i] + 39, 260, sel ? C.purple : C.gray, sel ? null : "3 4");
        if (!sel) ag[0].setAttribute("stroke-opacity", 0.5);
        show(ag[0], 0.26); show(ag[1], 0.26);
      }
      var bus = S("line", { x1: 361, y1: 338, x2: 636, y2: 338, stroke: C.teal, "stroke-width": 1.6 }, g);
      show(bus, 0.46);
      for (i = 0; i < 4; i++) {
        if (!keep[i]) continue;
        ae = arrow(g, xs[i] + 39, 318, xs[i] + 39, 334, C.teal);
        show(ae[0], 0.44 + 0.03 * i); show(ae[1], 0.44 + 0.03 * i);
      }
      var sum = S("g", {}, g);
      S("circle", { cx: 636, cy: 288, r: 16, fill: "rgba(45,212,167,.08)", stroke: C.teal }, sum);
      TX(sum, 636, 294, "+", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      show(sum, 0.52);
      ae = arrow(g, 636, 338, 636, 308, C.teal); show(ae[0], 0.54); show(ae[1], 0.54);
      var l2 = S("g", {}, g);
      S("rect", { x: 700, y: 252, width: 118, height: 72, rx: 8, fill: "rgba(45,212,167,.08)", stroke: C.teal }, l2);
      TX(l2, 759, 282, "LSTM layer 2", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(l2, 759, 302, "next-token head", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      show(l2, 0.62);
      ae = arrow(g, 654, 288, 696, 288, C.teal); show(ae[0], 0.64); show(ae[1], 0.64);
      var eq = TX(g, 405, 388, "y = Σᵢ G(x)ᵢ · Eᵢ(x)  (Eq. 1) — only k of n experts run per token", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
      show(eq, 0.72);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "ops/timestep, low-budget MoE" },
        { x: 480, c: C.purple, label: "params excl. emb + softmax" },
        { x: 760, c: C.blue, label: "test PP, 10 epochs (vs 34.7)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.5 ? "8.9M" : "—", e > 0.6 ? "4303M" : "—", e > 0.72 ? "34.1" : "—"]);
        }
      };
    });

  /* ================= scene 2 — noisy top-k gating on one example ================= */
  step(
    "One example, 8 experts: gate logits x·Wg get learned noise added (Eq. 4), KeepTopK keeps only the largest 2 (Eq. 5), and softmax over the kept logits produces the gate weights that multiply the expert outputs.",
    "Eqs. 2-5: learned noise + top-k truncation; kept experts 4 and 8 get softmax weights 0.63 / 0.37",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      var raw = [0.2, 1.1, -0.3, 2.0, 0.7, -1.0, 0.4, 1.6];
      var noisy = [0.3, 1.2, -0.2, 2.1, 0.6, -0.9, 0.5, 1.7];
      var kept = [3, 7], i, j;
      function fmt(v) { return (v > 0 ? "+" : "") + v.toFixed(1); }
      var rows = [
        { y: 126, lab: "1. logits  H = x·Wg   (Eq. 2)", vals: raw, dim: false },
        { y: 196, lab: "2. + noise  ε·Softplus(x·W_noise), ε ~ N(0,1)   (Eq. 4)", vals: noisy, dim: false },
        { y: 266, lab: "3. KeepTopK: top-2 survive, rest → −∞   (Eq. 5)", vals: noisy, dim: true },
        { y: 336, lab: "4. softmax over kept logits → gate weights (Eq. 3)", vals: null, dim: true }
      ];
      for (i = 0; i < rows.length; i++) {
        var row = rows[i];
        var lab = TX(g, 46, row.y - 8, row.lab, { "font-size": 12.5, fill: C.sub });
        show(lab, 0.05 + 0.2 * i);
        for (j = 0; j < 8; j++) {
          var x = 46 + j * 90, isK = kept.indexOf(j) >= 0;
          var bx = S("g", {}, g);
          var fill = "rgba(61,73,86,.22)", stroke = C.gray, txt = C.dim;
          if (i === 0 || i === 1) { fill = "rgba(167,139,250,.08)"; stroke = C.purple; txt = C.ink; }
          if (i === 2 && isK) { fill = "rgba(45,212,167,.14)"; stroke = C.teal; txt = C.ink; }
          if (i === 3 && isK) { fill = "rgba(45,212,167,.14)"; stroke = C.teal; txt = C.teal; }
          S("rect", { x: x, y: row.y, width: 78, height: 40, rx: 6, fill: fill, stroke: stroke }, bx);
          var s = "";
          if (i === 3) s = isK ? (j === 3 ? "0.63" : "0.37") : "";
          else if (i === 2 && !isK) s = "−∞";
          else s = fmt(row.vals[j]) + "  E" + (j + 1);
          TX(bx, x + 39, row.y + (i === 3 ? 25 : 20), s, { "font-size": i === 2 || i === 3 ? 14 : 11.5, "font-weight": i === 2 || i === 3 ? 700 : 400, fill: txt, "text-anchor": "middle" });
          if (i === 3 && !isK) bx.setAttribute("opacity", 0.35);
          show(bx, 0.10 + 0.2 * i + 0.02 * j);
        }
      }
      var note = TX(g, 445, 400, "E4 (2.1) and E8 (1.7) survive; their outputs are scaled by 0.63 and 0.37 at the sum node", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      show(note, 0.86);
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "gate logits scored" },
        { x: 480, c: C.teal, label: "experts kept (k = 2 here)" },
        { x: 760, c: C.blue, label: "weight of the top expert" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set(["8", e > 0.5 ? "2" : "—", e > 0.7 ? "0.63" : "—"]);
        }
      };
    });

  /* ================= scene 3 — why the naive batch shrinks (and the fix) ================= */
  step(
    "Top-k routing starves experts: with n=256 experts, k=4 and a batch of 512, each expert only receives k·b·d/n = 8 examples. The fix pools batches from d data-parallel devices and all unrolled timesteps, so per-expert batch stays constant while the model grows.",
    "Sec. 3.1: pool d device batches + T unrolled steps; per-expert batch kbd/n stays constant as experts grow",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      function panel(x, w, title, col) {
        var p = S("g", {}, g);
        S("rect", { x: x, y: 130, width: w, height: 230, rx: 10, fill: "rgba(255,255,255,.02)", stroke: col }, p);
        TX(p, x + w / 2, 158, title, { "font-size": 14, "font-weight": 700, fill: col, "text-anchor": "middle" });
        return p;
      }
      var pA = panel(50, 370, "naive: one batch on one device", C.red);
      var pB = panel(480, 390, "fix: d devices + unrolled timesteps", C.teal);
      show(pA, 0.0); show(pB, 0.34);
      var i, r, sq;
      for (i = 0; i < 16; i++) {
        sq = S("rect", { x: 80 + (i % 8) * 40, y: 180 + Math.floor(i / 8) * 40, width: 26, height: 26, rx: 5, fill: i % 8 < 2 ? "rgba(45,212,167,.35)" : "rgba(61,73,86,.3)", stroke: i % 8 < 2 ? C.teal : C.gray }, pA);
        show(sq, 0.06 + 0.02 * i);
        sq = S("rect", { x: 510 + (i % 8) * 42, y: 180 + Math.floor(i / 8) * 40, width: 28, height: 26, rx: 5, fill: "rgba(45,212,167,.35)", stroke: C.teal }, pB);
        show(sq, 0.40 + 0.02 * i);
      }
      var tA1 = TX(pA, 235, 288, "n=256 experts · k=4 · batch b=512", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var tA2 = TX(pA, 235, 312, "each expert sees k·b·d/n = 8 examples", { "font-size": 13.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var tA3 = TX(pA, 235, 336, "tiny, noisy batches → slow, brittle learning", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      show(tA1, 0.10); show(tA2, 0.16); show(tA3, 0.22);
      var tB1 = TX(pB, 675, 288, "d=64 devices, same n, k, b per device", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var tB2 = TX(pB, 675, 312, "each expert sees 8 × 64 = 512 examples", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var tB3 = TX(pB, 675, 336, "conv: one MoE batch × T unrolled timesteps", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      show(tB1, 0.44); show(tB2, 0.50); show(tB3, 0.56);
      var eq = TX(g, 465, 392, "goal: add devices → add experts; memory, bandwidth and step time per device stay constant (Sec. 3.1)", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      show(eq, 0.66);
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "examples/expert before the fix" },
        { x: 480, c: C.teal, label: "examples/expert after (d=64)" },
        { x: 760, c: C.purple, label: "target: params vs corpus (trillion)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.16 ? "8" : "—", e > 0.5 ? "512" : "—", e > 0.66 ? "1T" : "—"]);
        }
      };
    });

  /* ================= scene 4 — load balancing: without vs with penalties ================= */
  step(
    "Left alone, the gate collapses onto a few experts: without penalties one expert takes 17.8x the mean load and test perplexity is 39.8. Adding the importance and load losses (weights 0.1 each) flattens loads to ~1.1x and perplexity drops to 35.6.",
    "Table 6: penalties flatten expert loads (17.8x → 1.14x max/mean) and cut test perplexity 39.8 → 35.6",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      function bars(x, col, title, loads, lab) {
        var p = S("g", {}, g), i, h;
        S("rect", { x: x, y: 130, width: 380, height: 230, rx: 10, fill: "rgba(255,255,255,.02)", stroke: col }, p);
        TX(p, x + 190, 158, title, { "font-size": 14, "font-weight": 700, fill: col, "text-anchor": "middle" });
        S("line", { x1: x + 30, y1: 310, x2: x + 350, y2: 310, stroke: C.line, "stroke-width": 1.5 }, p);
        for (i = 0; i < loads.length; i++) {
          h = loads[i];
          var b = S("rect", { x: x + 42 + i * 38, y: 310 - h, width: 26, height: h, rx: 3, fill: h > 100 ? C.red : "rgba(45,212,167,.4)", stroke: h > 100 ? C.red : C.teal }, p);
          show(b, 0.08 + 0.03 * i);
        }
        var t = TX(p, x + 190, 336, lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        show(t, 0.42);
        show(p, 0.0);
        return p;
      }
      bars(50, C.red, "no penalties  (w_imp, w_load) = (0, 0)", [136, 14, 8, 10, 6, 7, 5, 9], "CV(load) = 3.01 · max/mean load = 17.80 · test PP = 39.8");
      var lb = TX(g, 130, 182, "17.8× mean", { "font-size": 12, "font-weight": 700, fill: C.red });
      show(lb, 0.36);
      bars(470, C.teal, "penalties on  (0.1, 0.1)", [30, 27, 29, 26, 28, 30, 27, 28], "CV(load) = 0.05 · max/mean load = 1.14 · test PP = 35.6");
      var lb2 = TX(g, 660, 240, "all experts ≈ 1.0–1.1× mean", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      show(lb2, 0.46);
      var eq = TX(g, 455, 392, "L_importance + L_load (Eqs. 7, 11) keep every expert busy; Wg, W_noise zero-init keeps gates honest", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      show(eq, 0.56);
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "max/mean load, no penalties" },
        { x: 480, c: C.teal, label: "max/mean load with penalties" },
        { x: 760, c: C.blue, label: "test perplexity gain (Table 6)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.3 ? "17.8×" : "—", e > 0.46 ? "1.14×" : "—", e > 0.56 ? "−4.2" : "—"]);
        }
      };
    });

  /* ================= scene 5 — headline results ================= */
  step(
    "Three headline results: at equal compute the MoE cuts perplexity 24% on the 1B-word benchmark; on 100B words it reaches 137B parameters with the best at 65,536 experts; and on WMT'14 it beats GNMT by 1.34 BLEU without any reinforcement learning.",
    "Fig. 2 + Fig. 3 + Tables 1/2: 24% PP at equal compute, 137B params on 100B words, +1.34 BLEU En→Fr",
    function (g) {
      var rev = [];
      function show(el, at) { rev.push([el, at]); el.setAttribute("opacity", 0); }
      function card(x, big, col, lines) {
        var c = S("g", {}, g), i;
        S("rect", { x: x, y: 128, width: 252, height: 190, rx: 10, fill: "rgba(255,255,255,.02)", stroke: col }, c);
        TX(c, x + 126, 190, big, { "font-size": 40, "font-weight": 800, fill: col, "text-anchor": "middle" });
        for (i = 0; i < lines.length; i++) {
          TX(c, x + 126, 226 + i * 22, lines[i], { "font-size": 12.5, fill: i === 0 ? C.ink : C.sub, "font-weight": i === 0 ? 700 : 400, "text-anchor": "middle" });
        }
        show(c, 0.0);
        return c;
      }
      card(58, "−24%", C.teal, ["lower test perplexity", "at equal ~8M-ops compute:", "4096-expert hierarchical MoE,", "1B-word benchmark (Fig. 2)"]);
      card(334, "137B", C.purple, ["parameters, 100B-word corpus", "best: 65,536 experts, −39% PP;", "degrades again at 131,072;", "0.72 TFLOPS/GPU (Fig. 3)"]);
      card(610, "+1.34", C.blue, ["BLEU, WMT'14 En→Fr, no RL", "40.56 vs GNMT 39.22;", "En→De +1.12 (4.64 PP);", "Table 2 · GNMT+RL: 39.92"]);
      var t1 = TX(g, 460, 356, "Table 1: the low-budget MoE hits PP 34.1 at 8.9M ops/timestep — 6% of the published model's 151M", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      show(t1, 0.56);
      var t2 = TX(g, 460, 382, "production check: Google En→Fr eval 2.60 PP / 37.27 BLEU vs GNMT 2.78 / 35.80 — +1.01 test BLEU at 1/6 the time", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      show(t2, 0.68);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "PP cut at equal compute" },
        { x: 480, c: C.purple, label: "max params, 100B corpus" },
        { x: 760, c: C.blue, label: "BLEU gain, En→Fr (no RL)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rev.length; i++) rev[i][0].setAttribute("opacity", clamp((e - rev[i][1]) * 8, 0, 1));
          ctr.set([e > 0.2 ? "−24%" : "—", e > 0.4 ? "137B" : "—", e > 0.56 ? "+1.34" : "—"]);
        }
      };
    });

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
    TX(svg, 40, 54, "SPARSELY-GATED MIXTURE-OF-EXPERTS: THE MOE LAYER", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Noisy top-k gating: k of n experts run per token - 24% lower perplexity at equal compute, +1.34 BLEU", { "font-size": 16, fill: C.sub });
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