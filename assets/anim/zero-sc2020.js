/* ZeRO: Memory Optimizations Toward Training Trillion Parameter Models (SC 2020)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/zero-sc2020.js"></script>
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

  /* the five memory segments of one replicated model, widths ∝ bytes (55 px per Ψ) */
  var SEG_DEFS = [
    { w: 110, c: C.orange, name: "fp16 params", v: "2Ψ" },
    { w: 110, c: C.blue, name: "fp16 grads", v: "2Ψ" },
    { w: 220, c: C.red, name: "fp32 weights", v: "4Ψ" },
    { w: 220, c: C.teal, name: "fp32 momentum", v: "4Ψ" },
    { w: 220, c: C.violet, name: "fp32 variance", v: "4Ψ" }
  ];

  /* a row of Nd = 64 small GPU tiles; lights up tile i with factor f ∈ [0,1] */
  function gpuTiles(parent, y) {
    var out = [], i;
    for (i = 0; i < 64; i++)
      out.push(S("rect", {
        x: 40 + i * 13.75, y: y, width: 10, height: 14, rx: 2,
        fill: C.teal, opacity: 0
      }, parent));
    return {
      rects: out,
      light: function (e) { for (var j = 0; j < 64; j++) out[j].setAttribute("opacity", clamp(e * 64 - j, 0, 1) * 0.9); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the 16Ψ bill ============ */
  step("One GPU stores the whole model: 16Ψ bytes — 120 GB for a 7.5B model, but a V100 holds 32 GB.",
    "Mixed precision + Adam: 2Ψ + 2Ψ + 4Ψ + 4Ψ + 4Ψ = 16Ψ bytes per parameter, replicated on every GPU",
    function (g) {
      TX(g, 40, 132, "Memory per GPU — mixed-precision training with Adam", { "font-size": 16, fill: C.sub });
      var els = [], x = 40, i;
      for (i = 0; i < SEG_DEFS.length; i++) {
        var s = SEG_DEFS[i];
        var r = S("rect", { x: x, y: 146, width: s.w, height: 64, rx: 3, fill: s.c, opacity: 0 }, g);
        var n = TX(g, x + s.w / 2, 172, s.name, { "font-size": 14, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
        var vv = TX(g, x + s.w / 2, 197, s.v, { "font-size": 17, "font-weight": 800, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
        els.push({ r: r, n: n, v: vv });
        x += s.w;
      }
      var eq = TX(g, 480, 256, "2Ψ + 2Ψ + 4Ψ + 4Ψ + 4Ψ  =  16Ψ  bytes per parameter",
        { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      TX(g, 40, 302, "A 7.5B-parameter model, replicated on every one of 64 data-parallel GPUs:",
        { "font-size": 16, fill: C.sub });
      var needBar = S("rect", { x: 40, y: 318, width: 0, height: 30, rx: 4, fill: C.red }, g);
      var needTx = TX(g, 54, 339, "120 GB needed per GPU  (16 × 7.5B)",
        { "font-size": 15, "font-weight": 700, fill: "#0e1217", opacity: 0 });
      var hasBar = S("rect", { x: 40, y: 360, width: 0, height: 30, rx: 4, fill: C.blue }, g);
      var hasTx = TX(g, 166, 381, "a V100 GPU holds only 32 GB",
        { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 140, c: C.orange, label: "parameters Ψ" },
        { x: 390, c: C.blue, label: "data-parallel GPUs" },
        { x: 640, c: C.red, label: "memory needed / GPU" },
        { x: 860, c: C.teal, label: "a V100 holds" }
      ]);
      return {
        update: function (t) {
          var j, gi;
          for (j = 0; j < els.length; j++) {
            gi = ease(clamp(t * 2.2 - j * 0.14, 0, 1));
            els[j].r.setAttribute("opacity", gi);
            els[j].n.setAttribute("opacity", gi);
            els[j].v.setAttribute("opacity", gi);
          }
          eq.setAttribute("opacity", ease(clamp((t - 0.48) * 4, 0, 1)));
          var need = ease(clamp((t - 0.58) * 3.4, 0, 1));
          var has = ease(clamp((t - 0.72) * 3.6, 0, 1));
          needBar.setAttribute("width", 420 * need);
          needTx.setAttribute("opacity", need > 0.6 ? 1 : 0);
          hasBar.setAttribute("width", 112 * has);
          hasTx.setAttribute("opacity", has);
          ctr.set(["7.5B", "64", "120 GB", "32 GB"]);
        }
      };
    });

  /* ============ scene 2 — stage 1: Pos ============ */
  step("Stage 1 (Pos): split the 12Ψ of optimizer state across the 64 GPUs — each keeps a 1/64 slice.",
    "ZeRO stage 1 (Pos): 4Ψ + 12Ψ/64 ≈ 4Ψ per GPU — 4× less memory, communication unchanged",
    function (g) {
      TX(g, 40, 126, "Same 16Ψ, now sharded across 64 data-parallel GPUs", { "font-size": 16, fill: C.sub });
      var els = [], x = 40, i;
      for (i = 0; i < SEG_DEFS.length; i++) {
        var s = SEG_DEFS[i];
        var opt = i >= 2; /* the three optimizer-state segments shrink */
        els.push({
          r: S("rect", { x: x, y: 140, width: s.w, height: 52, rx: 3, fill: s.c }, g),
          full: s.w, opt: opt
        });
        x += s.w;
      }
      var tiles = gpuTiles(g, 218);
      TX(g, 40, 258, "each GPU keeps a 1/64 slice of the Adam state", { "font-size": 15, fill: C.dim });
      var l1 = TX(g, 40, 316, "per GPU now:   4Ψ + 12Ψ/64  ≈  4Ψ",
        { "font-size": 21, "font-weight": 800, fill: C.ink, opacity: 0 });
      var l2 = TX(g, 40, 352, "params + gradients stay whole; optimizer state lives on 64 GPUs",
        { "font-size": 16, fill: C.sub, opacity: 0 });
      var l3 = TX(g, 40, 386, "communication volume unchanged — still 2Ψ per step",
        { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "memory per GPU" },
        { x: 480, c: C.teal, label: "less memory than baseline" },
        { x: 780, c: C.blue, label: "extra communication" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.55, 0, 1)), j;
          for (j = 0; j < els.length; j++) {
            var w = els[j].opt ? lerp(els[j].full, 4, e) : els[j].full;
            els[j].r.setAttribute("width", w);
            els[j].r.setAttribute("opacity", els[j].opt ? 1 - 0.55 * e : 1);
          }
          tiles.light(e);
          l1.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)));
          l2.setAttribute("opacity", ease(clamp((t - 0.68) * 4, 0, 1)));
          l3.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)));
          ctr.set(["≈4Ψ", "4×", "0"]);
        }
      };
    });

  /* ============ scene 3 — stage 2: Pos+g ============ */
  step("Stage 2 (Pos+g): shard gradients too — now ≈2Ψ per GPU, 8× less memory.",
    "ZeRO stage 2 (Pos+g): 2Ψ + 14Ψ/64 ≈ 2Ψ per GPU (8× less); communication volume still 2Ψ",
    function (g) {
      TX(g, 40, 126, "Gradients join the sharding — optimizer state is already split (stage 1)",
        { "font-size": 16, fill: C.sub });
      var els = [], x = 40, i;
      for (i = 0; i < SEG_DEFS.length; i++) {
        var s = SEG_DEFS[i];
        els.push({
          r: S("rect", { x: x, y: 140, width: s.w, height: 52, rx: 3, fill: s.c }, g),
          full: s.w, kind: i === 1 ? "grad" : i >= 2 ? "opt" : "keep"
        });
        x += s.w;
      }
      var tiles = gpuTiles(g, 218);
      TX(g, 40, 258, "reduce-scatter replaces all-reduce: each GPU reduces only its own slice",
        { "font-size": 15, fill: C.dim });
      var l1 = TX(g, 40, 316, "per GPU now:   2Ψ + 14Ψ/64  ≈  2Ψ",
        { "font-size": 21, "font-weight": 800, fill: C.ink, opacity: 0 });
      var l2 = TX(g, 40, 352, "params stay whole (2Ψ); gradients + optimizer state are sharded (14Ψ)",
        { "font-size": 16, fill: C.sub, opacity: 0 });
      var l3 = TX(g, 40, 386, "communication volume still 2Ψ per step — memory down 8×",
        { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "memory per GPU" },
        { x: 480, c: C.teal, label: "less memory than baseline" },
        { x: 780, c: C.blue, label: "communication" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.08) / 0.5, 0, 1)), j;
          for (j = 0; j < els.length; j++) {
            var el = els[j];
            var w = el.kind === "grad" ? lerp(el.full, 4, e)
              : el.kind === "opt" ? 4 : el.full;
            el.r.setAttribute("width", w);
            el.r.setAttribute("opacity", el.kind === "opt" ? 0.45 : el.kind === "grad" ? 1 - 0.4 * e : 1);
          }
          tiles.light(e);
          l1.setAttribute("opacity", ease(clamp((t - 0.58) * 4, 0, 1)));
          l2.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)));
          l3.setAttribute("opacity", ease(clamp((t - 0.82) * 4, 0, 1)));
          ctr.set(["≈2Ψ", "8×", "2Ψ"]);
        }
      };
    });

  /* ============ scene 4 — stage 3: Pos+g+p ============ */
  step("Stage 3 (Pos+g+p): shard parameters too — 16Ψ/Nd per GPU. 7.5B now fits in 1.9 GB.",
    "Stage 3 (Pos+g+p): shard everything → 16Ψ/Nd per GPU; 7.5B fits in 1.9 GB; communication 3Ψ = 1.5×",
    function (g) {
      TX(g, 40, 118, "All five segments sharded — nothing whole on any single GPU",
        { "font-size": 16, fill: C.sub });
      var els = [], x = 40, i;
      for (i = 0; i < SEG_DEFS.length; i++) {
        var s = SEG_DEFS[i];
        els.push({
          r: S("rect", { x: x, y: 130, width: s.w, height: 40, rx: 3, fill: s.c }, g),
          full: s.w
        });
        x += s.w;
      }
      var tiles = gpuTiles(g, 192);
      TX(g, 40, 234, "each GPU holds a 1/64 slice of params, gradients AND optimizer state",
        { "font-size": 15, fill: C.dim });
      var l1 = TX(g, 40, 272, "per GPU now:   16Ψ / 64    —  a 7.5B model needs 1.9 GB (was 120 GB)",
        { "font-size": 20, "font-weight": 800, fill: C.ink, opacity: 0 });
      /* just-in-time gather pipeline */
      var pipe = TX(g, 40, 312, "one training step:",
        { "font-size": 16, fill: C.sub, opacity: 0 });
      var blocks = [], bx;
      for (i = 0; i < 4; i++) {
        bx = 150 + i * 170;
        S("rect", { x: bx, y: 330, width: 110, height: 34, rx: 4, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
        blocks.push(TX(g, bx + 55, 352, "L" + (i + 1),
          { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var fwd = S("path", { d: "M 150 320 L 800 320", stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
      var fwdHead = S("path", { d: "M 792 314 L 804 320 L 792 326 Z", fill: C.teal, opacity: 0 }, g);
      var fwdTx = TX(g, 475, 308, "forward: all-gather each block's params just-in-time",
        { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var bwd = S("path", { d: "M 800 378 L 150 378", stroke: C.orange, "stroke-width": 2, fill: "none" }, g);
      var bwdHead = S("path", { d: "M 158 372 L 146 378 L 158 384 Z", fill: C.orange, opacity: 0 }, g);
      var bwdTx = TX(g, 475, 398, "backward: gather again in reverse order + reduce-scatter gradients",
        { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "memory per GPU" },
        { x: 480, c: C.orange, label: "communication (baseline 2Ψ)" },
        { x: 780, c: C.teal, label: "7.5B model / GPU" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.45, 0, 1)), j;
          for (j = 0; j < els.length; j++) {
            els[j].r.setAttribute("width", lerp(els[j].full, 4, e));
            els[j].r.setAttribute("opacity", 1 - 0.55 * e);
          }
          tiles.light(e);
          l1.setAttribute("opacity", ease(clamp((t - 0.42) * 4, 0, 1)));
          pipe.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)));
          for (j = 0; j < 4; j++) blocks[j].setAttribute("opacity", ease(clamp((t - 0.54 - j * 0.04) * 4, 0, 1)));
          fwdTx.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
          fwdHead.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
          bwdTx.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)));
          bwdHead.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)));
          ctr.set(["16Ψ/64", "3Ψ = 1.5×", "1.9 GB"]);
        }
      };
    });

  /* ============ scene 5 — ZeRO-R: residuals ============ */
  step("ZeRO-R reclaims what is left: activations, fragmentation, offload, and a leaner Adam.",
    "ZeRO-R reclaims the leftovers: activations 33→2 GB, CPU offload, contiguous buffers, lean Adam",
    function (g) {
      TX(g, 40, 122, "ZeRO-R — the residual memory, attacked component by component",
        { "font-size": 16, fill: C.sub });
      var rows = [
        { c: C.orange, name: "Pa — partition activations", desc: "shard per-layer activations across ranks: <10% extra communication vs model parallelism", num: "33 GB → 2 GB" },
        { c: C.blue, name: "Pa+cpu — offload to CPU", desc: "spill activations into CPU memory; fetch them when the layer runs (2× CPU traffic)", num: "≈0 GB on GPU" },
        { c: C.teal, name: "CB — contiguous buffers", desc: "fragmentation forced giant 12 GB buffers for a 3B model; re-allocate in big blocks", num: "no 12 GB buffers" },
        { c: C.red, name: "MD — memory-efficient Adam", desc: "keep Adam moments only for parameters that actually receive gradients", num: "trims the 12Ψ" }
      ];
      var grp = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 156 + i * 74;
        var r = S("rect", { x: 40, y: y - 20, width: 880, height: 60, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        var nm = TX(g, 58, y + 2, rows[i].name, { "font-size": 17, "font-weight": 800, fill: rows[i].c, opacity: 0 });
        var ds = TX(g, 58, y + 28, rows[i].desc, { "font-size": 15, fill: C.sub, opacity: 0 });
        var num = TX(g, 902, y + 14, rows[i].num, { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "end", opacity: 0 });
        grp.push({ r: r, nm: nm, ds: ds, num: num });
      }
      var sum = TX(g, 480, 466, "Together these let data parallelism hold models it could never have fit.",
        { "font-size": 16, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var j, e;
          for (j = 0; j < grp.length; j++) {
            e = ease(clamp(t * 2.4 - j * 0.2, 0, 1));
            grp[j].r.setAttribute("opacity", e);
            grp[j].nm.setAttribute("opacity", e);
            grp[j].ds.setAttribute("opacity", e);
            grp[j].num.setAttribute("opacity", ease(clamp(t * 2.4 - j * 0.2 - 0.25, 0, 1)));
            var dx = lerp(-18, 0, e);
            grp[j].nm.setAttribute("transform", "translate(" + dx + ",0)");
            grp[j].ds.setAttribute("transform", "translate(" + dx + ",0)");
          }
          sum.setAttribute("opacity", ease(clamp((t - 0.85) * 5, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Headline: 170B parameters on 400 V100s — 8× larger, >10× faster than before.",
    "170B on 400 V100s: 8× bigger, >10× faster · 15 PetaFlops average (8B–100B) · 60B scales superlinearly",
    function (g) {
      TX(g, 70, 122, "170B parameters", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var dots = [], i, r, c;
      for (i = 0; i < 20; i++) for (c = 0; c < 20; c++) {
        dots.push({
          el: S("circle", { cx: 70 + c * 12.5, cy: 150 + i * 12.5, r: 3.2, fill: C.teal, opacity: 0 }, g),
          k: i * 20 + c
        });
      }
      TX(g, 70, 428, "400 × V100 32 GB GPUs", { "font-size": 15, fill: C.sub });
      var stats = [
        { y: 172, big: "8×", c: C.teal, desc: "larger model than the previous state of the art" },
        { y: 252, big: ">10×", c: C.orange, desc: "throughput vs data parallelism alone" },
        { y: 332, big: "15 PF", c: C.blue, desc: "average for 8B–100B models (>30% of peak)" }
      ];
      var st = [], j;
      for (j = 0; j < stats.length; j++) {
        st.push({
          big: TX(g, 470, stats[j].y, stats[j].big, { "font-size": 40, "font-weight": 800, fill: stats[j].c, opacity: 0 }),
          desc: TX(g, 470, stats[j].y + 28, stats[j].desc, { "font-size": 16, fill: C.sub, opacity: 0 })
        });
      }
      var note = TX(g, 40, 464, "Before ZeRO (May 12, 2020): largest published model = 17B Turing-NLG (PPL 10.21)",
        { "font-size": 16, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1)), j;
          for (j = 0; j < dots.length; j++)
            dots[j].el.setAttribute("opacity", clamp(e * 460 - dots[j].k, 0, 1) * 0.9);
          for (j = 0; j < st.length; j++) {
            var o = ease(clamp((t - 0.35 - j * 0.14) * 4, 0, 1));
            st[j].big.setAttribute("opacity", o);
            st[j].desc.setAttribute("opacity", o);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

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
    TX(svg, 40, 54, "How ZeRO fits giant models into GPU memory",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Adam + mixed precision = 16Ψ per parameter. ZeRO shards that state across GPUs — exactly.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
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

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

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

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();