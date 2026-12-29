/* DeepSeekMoE (ACL 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deepseekmoe-acl2024.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: few big experts, redundant routing ============ */
  step("The problem: conventional MoE layers hold a few full-size experts, so tokens keep re-using the same ones.",
    "GShard/Switch-style: 16 full-size experts, top-2 gating — big experts collect common knowledge, not expertise.",
    function (g) {
      TX(g, 60, 148, "Conventional MoE layer: 16 full-size experts (GShard-style, 4 × 4 grid)", { "font-size": 18, fill: C.sub });
      var cells = [], i;
      for (i = 0; i < 16; i++) {
        var cx = 70 + (i % 4) * 82, cy = 172 + Math.floor(i / 4) * 62;
        var r = S("rect", { x: cx, y: cy, width: 70, height: 50, rx: 6, fill: C.blue, opacity: 0.12, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, cx + 35, cy + 30, "E" + i, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        cells.push(r);
      }
      /* tokens streaming in from the right, all converging on E0/E2/E5 */
      var dots = [], targets = [0, 2, 5, 0, 2, 5, 9, 0, 2, 5, 10, 13];
      for (i = 0; i < targets.length; i++) {
        var tx0 = 560 + (i % 4) * 95, ty0 = 190 + Math.floor(i / 4) * 66;
        var tcx = 105 + (targets[i] % 4) * 82, tcy = 197 + Math.floor(targets[i] / 4) * 62;
        dots.push({ dot: S("circle", { cx: tx0, cy: ty0, r: 7, fill: C.orange, opacity: 0 }, g), from: [tx0, ty0], to: [tcx, tcy], t: targets[i] });
      }
      TX(g, 560, 160, "tokens (one per row)", { "font-size": 15, fill: C.orange });
      var noteTx = TX(g, 560, 362, "E0, E2, E5 take 3 each — 10 of 16 experts idle.", { "font-size": 15, fill: C.red, opacity: 0 });
      var counts = {}, k2;
      for (k2 = 0; k2 < targets.length; k2++) counts[targets[k2]] = (counts[targets[k2]] || 0) + 1;
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "full-size experts" },
        { x: 500, c: C.red, label: "experts idle in this batch" },
        { x: 790, c: C.orange, label: "routed per token (GShard)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          noteTx.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          for (var j = 0; j < dots.length; j++) {
            var p = clamp(e * 1.6 - j * 0.05, 0, 1);
            dots[j].dot.setAttribute("opacity", p > 0 ? 0.9 : 0);
            dots[j].dot.setAttribute("cx", dots[j].from[0] + (dots[j].to[0] - dots[j].from[0]) * p);
            dots[j].dot.setAttribute("cy", dots[j].from[1] + (dots[j].to[1] - dots[j].from[1]) * p);
          }
          for (var c2 = 0; c2 < 16; c2++) {
            var cnt = counts[c2] || 0;
            cells[c2].setAttribute("opacity", 0.12 + 0.14 * cnt * clamp(e * 2 - 1, 0, 1));
          }
          ctr.set(["16", e > 0.85 ? "10 of 16" : "…", "top-2"]);
        }
      };
    });

  /* ============ scene 2 — fix A: fine-grained expert segmentation ============ */
  step("Fix A — fine-grained segmentation: cut each expert into m = 4 pieces and activate 4× more of them.",
    "Computation per token is unchanged; routable mixes explode: top-4-of-16 has 1,820 combos, top-8-of-64 has 4,426,165,368.",
    function (g) {
      TX(g, 60, 150, "One standard FFN  →  m = 4 experts of ¼ intermediate width each", { "font-size": 18, fill: C.sub });
      /* the big block on the left */
      var big = S("rect", { x: 70, y: 185, width: 170, height: 130, rx: 8, fill: C.blue, opacity: 0.25, stroke: C.blue, "stroke-width": 1.5 }, g);
      var bigTx = TX(g, 155, 255, "1 expert", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      /* four pieces fly out to the right */
      var pieces = [], j;
      for (j = 0; j < 4; j++) {
        pieces.push(S("rect", { x: 330 + (j % 2) * 95, y: 185 + Math.floor(j / 2) * 72, width: 85, height: 62, rx: 6, fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 1.5 }, g));
      }
      TX(g, 330, 340, "…×16 standard FFNs ⇒ 64 quarter-size experts (2B model: 1 shared + 63 routed)", { "font-size": 14, fill: C.dim });
      /* combinatorics: log-scale bars */
      TX(g, 560, 178, "routable mixes per token", { "font-size": 16, fill: C.sub });
      var b1 = S("rect", { x: 560, y: 196, width: 0, height: 30, rx: 4, fill: C.dim, "fill-opacity": 0.45 }, g);
      var t1 = TX(g, 575, 217, "top-4 of 16  →  1,820", { "font-size": 16, fill: C.ink, opacity: 0 });
      var b2 = S("rect", { x: 560, y: 252, width: 0, height: 30, rx: 4, fill: C.teal, "fill-opacity": 0.35 }, g);
      var t2 = TX(g, 575, 273, "top-8 of 64  →  4,426,165,368", { "font-size": 16, fill: C.ink, opacity: 0 });
      var mult = TX(g, 560, 322, "≈ 2.4 million times more knowledge mixes", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "segmentation m" },
        { x: 500, c: C.teal, label: "¼-size experts" },
        { x: 790, c: C.orange, label: "more mixes vs top-4-of-16" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          big.setAttribute("opacity", 0.25 * (1 - clamp(e * 2 - 1, 0, 1)) + 0.06);
          bigTx.setAttribute("opacity", 1 - clamp(e * 2 - 1, 0, 1));
          for (var k = 0; k < 4; k++) pieces[k].setAttribute("opacity", clamp(e * 2.4 - k * 0.25, 0, 0.9));
          b1.setAttribute("width", 40 * clamp(e * 3 - 0.6, 0, 1));
          t1.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          b2.setAttribute("width", 330 * clamp(e * 3 - 1.4, 0, 1));
          t2.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          mult.setAttribute("opacity", clamp(e * 3 - 2.4, 0, 1));
          ctr.set(["m = 4", e > 0.6 ? "64" : "…", "×2.4M"]);
        }
      };
    });

  /* ============ scene 3 — fix B: shared experts + top-k routed gating ============ */
  step("Fix B — isolate shared experts: 1 expert always fires; the router top-7 selects from the other 63.",
    "Shared experts absorb common knowledge; ablation: with them off, Pile loss 1.808 → 2.414.",
    function (g) {
      TX(g, 60, 150, "Per MoE layer: shared ∪ top-k routed (2B model: 1 shared, 63 routed, 7 routed activated)", { "font-size": 17, fill: C.sub });
      /* shared expert, always on */
      var sh = S("rect", { x: 70, y: 190, width: 110, height: 150, rx: 8, fill: C.orange, opacity: 0.3, stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 125, 255, "shared", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 125, 278, "×1, always on", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      /* 63 routed experts: 9 × 7 grid */
      var pick = [3, 11, 19, 27, 35, 44, 58], boxes = [], i;
      for (i = 0; i < 63; i++) {
        var cx = 230 + (i % 9) * 34, cy = 185 + Math.floor(i / 9) * 25;
        var on = pick.indexOf(i) >= 0;
        boxes.push(S("rect", { x: cx, y: cy, width: 28, height: 19, rx: 3, fill: on ? C.teal : C.blue, opacity: on ? 0.85 : 0.14, stroke: on ? C.teal : C.line, "stroke-width": 1 }, g));
      }
      TX(g, 385, 396, "63 routed experts — 7 light up per token", { "font-size": 14, fill: C.dim });
      /* gating formula + ablation */
      TX(g, 560, 205, "hₜ = Σᵢ∈shared Eᵢ(uₜ) + Σ gᵢ,ₜ·Eᵢ(uₜ) + uₜ", { "font-size": 18, fill: C.ink });
      TX(g, 560, 235, "gates g come from softmax over router affinities s", { "font-size": 14, fill: C.dim });
      var ab1 = TX(g, 560, 285, "ablation, equal compute:", { "font-size": 15, fill: C.sub });
      var ab2 = TX(g, 560, 315, "Pile loss  1.808  →  2.414  with shared experts OFF", { "font-size": 17, "font-weight": 700, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "shared experts" },
        { x: 500, c: C.teal, label: "routed activated per token" },
        { x: 790, c: C.red, label: "loss w/o shared experts" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          sh.setAttribute("opacity", 0.15 + 0.2 * e);
          var lit = clamp(e * 1.6 - 0.2, 0, 1);
          for (var k = 0; k < boxes.length; k++) {
            if (pick.indexOf(k) >= 0) boxes[k].setAttribute("opacity", 0.14 + 0.71 * lit);
          }
          ab2.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          ctr.set(["1", e > 0.7 ? "7 of 63" : "…", "2.414"]);
        }
      };
    });

  /* ============ scene 4 — results: Table 1 at 2B scale ============ */
  step("Result at 2B: DeepSeekMoE beats dense, Hash, Switch and GShard routing on every benchmark.",
    "Table 1, equal total parameters and FLOPs: Pile loss 1.808 vs 1.867 for GShard; HellaSwag 54.8 vs 50.5.",
    function (g) {
      TX(g, 60, 148, "2B-scale validation, equal compute (Table 1) — bars: HellaSwag, right: Pile loss", { "font-size": 17, fill: C.sub });
      var rows = [
        { name: "Dense", hs: 38.8, loss: "2.060" },
        { name: "Hash layers", hs: 46.2, loss: "1.932" },
        { name: "Switch (top-1)", hs: 49.1, loss: "1.881" },
        { name: "GShard (top-2)", hs: 50.5, loss: "1.867" },
        { name: "DeepSeekMoE", hs: 54.8, loss: "1.808" }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 178 + i * 44;
        var hot = i === 4;
        TX(g, 70, y + 20, rows[i].name, { "font-size": 15, fill: hot ? C.teal : C.sub, "font-weight": hot ? 700 : 400 });
        bars.push(S("rect", { x: 260, y: y, width: 0, height: 26, rx: 4, fill: hot ? C.teal : C.blue, opacity: hot ? 0.9 : 0.4 }, g));
        vals.push(TX(g, 780, y + 19, rows[i].hs + "  ·  loss " + rows[i].loss, { "font-size": 14, "font-family": "ui-monospace,monospace", fill: C.ink, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Pile loss (best of 5)" },
        { x: 500, c: C.teal, label: "HellaSwag (GShard: 50.5)" },
        { x: 790, c: C.blue, label: "activated params per token" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < rows.length; k++) {
            var p = clamp(e * 2.2 - k * 0.18, 0, 1);
            bars[k].setAttribute("width", (rows[k].hs - 35) / 22 * 500 * p);
            vals[k].setAttribute("opacity", clamp(p * 1.6 - 0.6, 0, 1));
          }
          ctr.set(["1.808", e > 0.9 ? "54.8" : "…", "0.3B"]);
        }
      };
    });

  /* ============ scene 5 — scaling to 16B at 40% of the FLOPs ============ */
  step("Scaling up: the 16.4B MoE activates only 2.8B per token — 40.5% of a dense 7B's compute.",
    "Table 3: 74.4T vs 183.5T FLOPs; Pile BPB 0.74 vs 0.75; ~2.5× faster inference on one 40GB GPU.",
    function (g) {
      TX(g, 120, 150, "FLOPs per 4K tokens", { "font-size": 17, fill: C.sub });
      var base = 385, maxH = 175;
      /* dense 7B bar */
      S("rect", { x: 160, y: base - maxH, width: 130, height: maxH, rx: 5, fill: C.blue, opacity: 0.25 }, g);
      var dB = S("rect", { x: 160, y: base, width: 130, height: 0, rx: 5, fill: C.blue, opacity: 0.8 }, g);
      TX(g, 225, base - maxH - 14, "183.5T", { "font-size": 20, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 225, base + 26, "DeepSeek 7B dense", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* MoE 16B bar */
      var h2 = maxH * 74.4 / 183.5;
      S("rect", { x: 380, y: base - maxH, width: 130, height: maxH, rx: 5, fill: C.line, opacity: 0.5 }, g);
      var mB = S("rect", { x: 380, y: base, width: 130, height: 0, rx: 5, fill: C.teal, opacity: 0.85 }, g);
      var l2 = TX(g, 445, base - h2 - 14, "74.4T  (40.5%)", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(g, 445, base + 26, "DeepSeekMoE 16B (2.8B active)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* right column: quality + speed facts */
      var facts = [
        ["quality is comparable", "Pile BPB 0.74 vs 0.75 · MMLU 45.0 vs 48.2"],
        ["inference", "~2.5× faster on one 40GB GPU"],
        ["params", "16.4B total, 2.8B activated"]
      ];
      var fTx = [], fSub = [];
      for (var i = 0; i < 3; i++) {
        fTx.push(TX(g, 590, 200 + i * 68, facts[i][0], { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }));
        fSub.push(TX(g, 590, 224 + i * 68, facts[i][1], { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "activated params" },
        { x: 500, c: C.teal, label: "of dense-7B FLOPs" },
        { x: 790, c: C.orange, label: "faster inference" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          dB.setAttribute("height", maxH * clamp(e * 1.8, 0, 1));
          mB.setAttribute("height", h2 * clamp(e * 1.8 - 0.5, 0, 1));
          l2.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          for (var k = 0; k < fTx.length; k++) {
            var fo = clamp(e * 2.4 - 1.2 - k * 0.3, 0, 1);
            fTx[k].setAttribute("opacity", fo);
            fSub[k].setAttribute("opacity", fo);
          }
          ctr.set(["2.8B", e > 0.9 ? "40.5%" : "…", "~2.5×"]);
        }
      };
    });

  /* ============ scene 6 — headline: code benchmarks vs LLaMA2-7B ============ */
  step("Headline: matching or beating a dense 7B on code, at 40% of the compute.",
    "Table 4 (16B MoE vs LLaMA2 7B): HumanEval 26.8 vs 14.6 · MBPP 39.2 vs 21.8 pass@1.",
    function (g) {
      TX(g, 120, 150, "pass@1 — DeepSeekMoE 16B (teal) vs LLaMA2 7B (blue)", { "font-size": 17, fill: C.sub });
      var base = 380, maxH = 165, groups = [
        { name: "HumanEval", a: 26.8, b: 14.6 },
        { name: "MBPP", a: 39.2, b: 21.8 }
      ];
      var bA = [], bB = [], tA = [], tB = [], i;
      for (i = 0; i < 2; i++) {
        var gx = 180 + i * 300;
        bA.push(S("rect", { x: gx, y: base, width: 90, height: 0, rx: 5, fill: C.teal, opacity: 0.9 }, g));
        bB.push(S("rect", { x: gx + 110, y: base, width: 90, height: 0, rx: 5, fill: C.blue, opacity: 0.7 }, g));
        tA.push(TX(g, gx + 45, 0, "", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
        tB.push(TX(g, gx + 155, 0, "", { "font-size": 20, "font-weight": 800, fill: C.blue, "text-anchor": "middle" }));
        TX(g, gx + 100, base + 28, groups[i].name, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "HumanEval vs 14.6" },
        { x: 500, c: C.teal, label: "MBPP vs 21.8" },
        { x: 790, c: C.orange, label: "FLOPs — 40.5% of dense" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 2; k++) {
            var ha = groups[k].a / 40 * maxH * clamp(e * 2 - k * 0.25, 0, 1);
            var hb = groups[k].b / 40 * maxH * clamp(e * 2 - k * 0.25, 0, 1);
            bA[k].setAttribute("y", base - ha); bA[k].setAttribute("height", ha);
            bB[k].setAttribute("y", base - hb); bB[k].setAttribute("height", hb);
            tA[k].setAttribute("y", base - ha - 12); tA[k].textContent = groups[k].a;
            tB[k].setAttribute("y", base - hb - 12); tB[k].textContent = groups[k].b;
          }
          ctr.set(["26.8", "39.2", "74.4T"]);
        }
      };
    });

  /* ---------- engine (same as other PaperAward animations) ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.cssText = "background:#0e1217;border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "DeepSeekMoE animation" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 10 }, svg);

    /* header */
    TX(svg, 40, 54, "DeepSeekMoE — ultimate expert specialization", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fine-grained segmentation + shared experts · DeepSeek-AI · ACL 2024 · arXiv 2401.06066",
      { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.sub });

    /* scenes */
    var scenes = [], upd = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      var fn = STEPS[i].build(g);
      scenes.push(g);
      upd.push(fn && fn.update);
    }
    /* caption bar */
    var capTx = TX(svg, 480, 490, "", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

    /* controls */
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    var btnPrev = document.createElement("button");
    var btnPlay = document.createElement("button");
    var btnNext = document.createElement("button");
    btnPrev.textContent = "Prev"; btnPrev.className = "pwa-nav";
    btnPlay.textContent = "Play"; btnPlay.className = "pwa-play";
    btnNext.textContent = "Next"; btnNext.className = "pwa-nav";
    [btnPrev, btnPlay, btnNext].forEach(function (b) {
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer;";
      ctl.appendChild(b);
    });
    btnPrev.style.background = "#3b82f6"; btnNext.style.background = "#3b82f6"; btnPlay.style.background = "#2dd4bf";
    btnPrev.style.color = "#0e1217"; btnNext.style.color = "#0e1217"; btnPlay.style.color = "#0e1217";
    btnPrev.style.fontWeight = "700"; btnNext.style.fontWeight = "700"; btnPlay.style.fontWeight = "700";
    var indTx = document.createElement("span");
    indTx.className = "pwa-ind";
    indTx.style.cssText = "color:#9aa8b6;font-size:14px;margin-left:6px;";
    ctl.appendChild(indTx);
    root.appendChild(ctl);

    /* state */
    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var qs = new URLSearchParams(location.search);
    var wantStep = parseInt(qs.get("step"), 10);
    if (wantStep >= 1 && wantStep <= STEPS.length) { idx = wantStep - 1; t = 1; playing = false; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) playing = false;

    function show(i2) {
      for (var k = 0; k < scenes.length; k++) scenes[k].setAttribute("display", k === i2 ? "inline" : "none");
      footerTx.textContent = STEPS[i2].footer;
      capTx.textContent = STEPS[i2].caption;
      indTx.textContent = "step " + (i2 + 1) + " / " + STEPS.length;
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % STEPS.length;
          show(idx);
        }
      }
      if (upd[idx]) upd[idx](clamp(t, 0, 1));
      raf = requestAnimationFrame(tick);
    }
    show(idx);
    raf = requestAnimationFrame(tick);

    btnPrev.addEventListener("click", function () {
      playing = false; btnPlay.textContent = "Play";
      idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; show(idx);
    });
    btnNext.addEventListener("click", function () {
      playing = false; btnPlay.textContent = "Play";
      idx = (idx + 1) % STEPS.length; t = 0; show(idx);
    });
    btnPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      btnPlay.textContent = playing ? "Pause" : "Play";
    });

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = window.PaperAnim || {};
  window.PaperAnim.mount = mount;
})();