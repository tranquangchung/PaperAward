/* GoogLeNet (CVPR 2015) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/googlenet-cvpr2015.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  /* ============ scene 1 — the task and the budget ============ */
  step("ILSVRC 2014: 1000 classes, ~1.2M training images — and a compute budget to respect.",
    "ILSVRC 2014 · ~1.2M train images · 1000 classes · GoogLeNet fits a ~1.5B multiply-adds-per-image budget",
    function (g) {
      var cells = [], i;
      for (i = 0; i < 1000; i++) {
        cells.push(S("rect", {
          x: 60 + (i % 50) * 8, y: 130 + Math.floor(i / 50) * 9, width: 6, height: 6, rx: 1,
          fill: C.teal, opacity: 0
        }, g));
      }
      TX(g, 60, 336, "1000 classes — one cell each (a 50 × 20 grid)", { "font-size": 15, fill: C.dim });
      TX(g, 60, 374, "Deeper and wider wins — but every multiply-add costs.",
        { "font-size": 17, fill: C.sub });
      TX(g, 60, 400, "GoogLeNet's bet: stay deep, but make each layer cheap.",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "training images" },
        { x: 480, c: C.orange, label: "classes" },
        { x: 780, c: C.blue, label: "multiply-adds budget / image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 1000; i++) cells[i].setAttribute("opacity", clamp(e * 1200 - i, 0, 1));
          ctr.set([(1.2 * e).toFixed(1) + "M", fmt(1000 * e), (1.5 * e).toFixed(1) + "B"]);
        }
      };
    });

  /* ============ scene 2 — the Inception module ============ */
  step("One input feeds four filters of different width — in parallel — then concatenates.",
    "Inception module: 1×1, 3×3 and 5×5 convolutions + 3×3 pooling projected by a 1×1, concatenated",
    function (g) {
      var inX = 70, inY = 250;
      S("rect", { x: inX, y: inY - 36, width: 130, height: 72, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, inX + 65, inY - 8, "input", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, inX + 65, inY + 18, "e.g. 28×28×192", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var branches = [
        { label: "1×1 conv", sub: "point-wise mix", y: 135, c: C.blue },
        { label: "3×3 conv", sub: "local pattern", y: 205, c: C.teal },
        { label: "5×5 conv", sub: "wider context", y: 275, c: C.orange },
        { label: "3×3 pool → 1×1", sub: "pool, then project", y: 345, c: C.violet }
      ];
      var bx = 330, bw = 250, bh = 46;
      var parts = [], k;
      for (k = 0; k < branches.length; k++) {
        var b = branches[k];
        var grp = S("g", { opacity: 0 }, g);
        S("path", {
          d: "M" + (inX + 130) + " " + inY +
            " C " + (inX + 210) + " " + inY + " " + (bx - 70) + " " + (b.y + bh / 2) + " " + bx + " " + (b.y + bh / 2),
          fill: "none", stroke: C.line, "stroke-width": 2
        }, grp);
        S("rect", { x: bx, y: b.y, width: bw, height: bh, rx: 9, fill: "#1a222c", stroke: b.c, "stroke-width": 2 }, grp);
        TX(grp, bx + 14, b.y + 20, b.label, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(grp, bx + 14, b.y + 38, b.sub, { "font-size": 13, fill: C.dim });
        parts.push(grp);
      }
      var cx = 700;
      var con = S("g", { opacity: 0 }, g);
      for (k = 0; k < branches.length; k++) {
        S("path", {
          d: "M" + (bx + bw) + " " + (branches[k].y + bh / 2) +
            " C " + (bx + bw + 70) + " " + (branches[k].y + bh / 2) + " " + (cx - 70) + " " + inY + " " + cx + " " + inY,
          fill: "none", stroke: C.line, "stroke-width": 2
        }, con);
      }
      S("rect", { x: cx, y: inY - 36, width: 150, height: 72, rx: 10, fill: "#1a222c", stroke: C.ink, "stroke-width": 1.5 }, con);
      TX(con, cx + 75, inY - 8, "concatenate", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(con, cx + 75, inY + 16, "all four widths", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) parts[i2].setAttribute("opacity", clamp(e * 5 - i2, 0, 1));
          var cv = clamp(e * 5 - 4, 0, 1);
          con.setAttribute("opacity", cv);
          var s = 0.96 + 0.04 * cv; /* gentle pop as the merge lands */
          con.setAttribute("transform",
            "translate(" + (775 * (1 - s)) + " " + (250 * (1 - s)) + ") scale(" + s + ")");
        }
      };
    });

  /* ============ scene 3 — the 1×1 bottleneck pays off ============ */
  step("Put a cheap 1×1 reduction before the wide filter: 11.7× fewer multiply-adds (toy sizes).",
    "192×25×256 = 1,228,800  vs  (192×16) + 16×25×256 = 3,072 + 102,400 = 105,472",
    function (g) {
      var x0 = 60, maxW = 800, sc = maxW / 1228800;
      TX(g, x0, 150, "naïve — a 5×5 conv reads all 192 channels", { "font-size": 16, fill: C.sub });
      var b1 = S("rect", { x: x0, y: 164, width: 0, height: 46, rx: 6, fill: C.red }, g);
      var l1 = TX(g, x0 + 12, 194, "", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, x0, 262, "with reduction — a 1×1 conv squeezes to 16 channels first",
        { "font-size": 16, fill: C.sub });
      var b2a = S("rect", { x: x0, y: 276, width: 0, height: 46, rx: 3, fill: C.orange }, g);
      var b2b = S("rect", { x: x0 + 3072 * sc + 5, y: 276, width: 0, height: 46, rx: 6, fill: C.teal }, g);
      var l2 = TX(g, x0 + 3072 * sc + 5 + 102400 * sc + 14, 306, "", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, x0, 360, "192 × 16 = 3,072  (the 1×1 reduce)        16 × 25 × 256 = 102,400  (the 5×5)",
        { "font-size": 15, fill: C.dim });
      TX(g, x0, 388, "toy numbers — the paper's real modules reduce before their 3×3 and 5×5 branches too",
        { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "cheaper by" },
        { x: 480, c: C.orange, label: "fewer multiply-adds" },
        { x: 780, c: C.blue, label: "budget the 22-layer net fits" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("width", maxW * e);
          l1.textContent = e > 0.95 ? "192 × 25 × 256 = 1,228,800" : "";
          var e2 = ease(clamp((t - 0.35) / 0.5, 0, 1));
          b2a.setAttribute("width", 3072 * sc * e2);
          b2b.setAttribute("width", 102400 * sc * e2);
          l2.textContent = e2 > 0.95 ? "total 105,472" : "";
          ctr.set([e2 > 0.5 ? "11.7×" : "—", e2 > 0.5 ? "91.4%" : "—", e > 0.5 ? "1.5B" : "—"]);
        }
      };
    });

  /* ============ scene 4 — nine modules, 22 layers ============ */
  step("Nine Inception modules stack into 22 parameter layers: wide early, narrow late.",
    "3a–3b (28×28) · 4a–4e (14×14) · 5a–5b (7×7) → average-pool head · 27 layers with pooling",
    function (g) {
      var cx = 430;
      var tiers = [
        { name: "3a – 3b", res: "28×28 maps", w: 560, y: 336, c: C.teal },
        { name: "4a – 4e", res: "14×14 maps", w: 430, y: 264, c: C.orange },
        { name: "5a – 5b", res: "7×7 maps", w: 310, y: 192, c: C.violet }
      ];
      var blocks = [], i;
      for (i = 0; i < tiers.length; i++) {
        var tr = tiers[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: cx - tr.w / 2, y: tr.y, width: tr.w, height: 56, rx: 10, fill: "#1a222c", stroke: tr.c, "stroke-width": 2 }, grp);
        TX(grp, cx, tr.y + 25, tr.name, { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(grp, cx, tr.y + 45, tr.res, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        blocks.push(grp);
      }
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: cx - 130, y: 138, width: 260, height: 50, rx: 10, fill: "#1a222c", stroke: C.ink, "stroke-width": 1.5 }, head);
      TX(head, cx, 160, "avg pool → softmax", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(head, cx, 178, "no big fully-connected layer", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      blocks.push(head);
      TX(g, 640, 156, "the average-pool head beat the FC head", { "font-size": 15, fill: C.dim });
      TX(g, 640, 178, "by 0.6% top-1 (Table 3)", { "font-size": 15, fill: C.dim });
      TX(g, 640, 240, "each tier is 1–2 Inception modules;", { "font-size": 15, fill: C.dim });
      TX(g, 640, 262, "resolution halves as channels grow.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "parameter layers" },
        { x: 480, c: C.orange, label: "Inception modules" },
        { x: 780, c: C.blue, label: "final map before pooling" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < blocks.length; i2++) {
            var on = clamp(e * 5 - i2, 0, 1);
            blocks[i2].setAttribute("opacity", on);
            blocks[i2].setAttribute("transform",
              "translate(0 " + (1 - on) * 26 + ")");
          }
          ctr.set([e > 0.2 ? "22" : "—", e > 0.4 ? "9" : "—", e > 0.8 ? "7×7" : "—"]);
        }
      };
    });

  /* ============ scene 5 — auxiliary heads ============ */
  step("Two auxiliary heads supervise mid-network (loss × 0.3) — removed at inference.",
    "aux after 4a and 4d: 5×5 avg-pool stride 3 → 1×1 conv (128) → FC 1024 → dropout 70% · loss × 0.3",
    function (g) {
      var mainY = 185;
      var boxes = [
        { x: 100, w: 110, label: "4a" },
        { x: 300, w: 160, label: "4b – 4c" },
        { x: 540, w: 110, label: "4d" },
        { x: 730, w: 180, label: "softmax 2 (main)" }
      ];
      var i, b;
      for (i = 0; i < boxes.length; i++) {
        b = boxes[i];
        S("rect", { x: b.x, y: mainY - 27, width: b.w, height: 54, rx: 9, fill: "#1a222c", stroke: i === 3 ? C.ink : C.line, "stroke-width": i === 3 ? 1.5 : 2 }, g);
        TX(g, b.x + b.w / 2, mainY + 6, b.label, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (i < 3) S("path", { d: "M" + (b.x + b.w) + " " + mainY + " L" + boxes[i + 1].x + " " + mainY, stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      }
      var modeTx = TX(g, 480, 120, "TRAINING — both auxiliary losses active",
        { "font-size": 17, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var infTx = TX(g, 480, 120, "INFERENCE — auxiliary heads removed",
        { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var auxes = [];
      [boxes[0], boxes[2]].forEach(function (mb) {
        var ax = mb.x + mb.w / 2;
        var grp = S("g", { opacity: 0 }, g);
        S("path", { d: "M" + ax + " " + (mainY + 27) + " L" + ax + " 300", stroke: C.orange, "stroke-width": 2, fill: "none" }, grp);
        S("rect", { x: ax - 130, y: 300, width: 260, height: 74, rx: 9, fill: "#1a222c", stroke: C.orange, "stroke-width": 1.5 }, grp);
        TX(grp, ax, 322, "5×5 avg-pool s3 → 1×1 ×128", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(grp, ax, 342, "→ FC 1024 → dropout 70% → softmax", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(grp, ax, 364, "loss × 0.3", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
        auxes.push(grp);
      });
      TX(g, 60, 412, "Deep nets train slowly; the extra heads push gradients into the middle early on.",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var show = ease(clamp(t / 0.25, 0, 1));
          var gone = ease(clamp((t - 0.55) / 0.3, 0, 1));
          for (var i = 0; i < auxes.length; i++) {
            auxes[i].setAttribute("opacity", show * (1 - 0.92 * gone));
          }
          modeTx.setAttribute("opacity", 1 - gone);
          infTx.setAttribute("opacity", gone);
        }
      };
    });

  /* ============ scene 6 — ILSVRC 2014 winner ============ */
  step("6.67% top-5 error — the 2014 winner, with 12× fewer parameters than AlexNet.",
    "Table 2 · test top-5 error (%): SuperVision 16.4 · Clarifai 11.7 · MSRA 7.35 · VGG 7.32 · GoogLeNet 6.67",
    function (g) {
      var data = [
        { name: "SuperVision", v: 16.4 },
        { name: "Clarifai", v: 11.7 },
        { name: "MSRA", v: 7.35 },
        { name: "VGG", v: 7.32 },
        { name: "GoogLeNet", v: 6.67 }
      ];
      var base = 360, sc = 230 / 16.4, bw = 104;
      var bars = [], labs = [], i;
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < data.length; i++) {
        var x = 96 + i * 162, win = i === data.length - 1;
        bars.push(S("rect", {
          x: x, y: base, width: bw, height: 0, rx: 6,
          fill: win ? C.teal : C.slate
        }, g));
        labs.push(TX(g, x + bw / 2, base - 12, "", {
          "font-size": 18, "font-weight": 800, fill: win ? C.teal : C.sub, "text-anchor": "middle"
        }));
        TX(g, x + bw / 2, base + 26, data[i].name, {
          "font-size": 15, fill: win ? C.ink : C.dim, "text-anchor": "middle", "font-weight": win ? 700 : 400
        });
      }
      var badge = TX(g, 96 + 4 * 162 + bw / 2, base - 240 * (6.67 / 16.4) - 34, "winner ✦",
        { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "top-5 error (test)" },
        { x: 480, c: C.orange, label: "fewer parameters than the AlexNet winner" },
        { x: 780, c: C.blue, label: "multiply-adds budget / image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < data.length; i2++) {
            var on = clamp(e * 6 - i2, 0, 1);
            var h = data[i2].v * sc * on;
            bars[i2].setAttribute("height", h);
            bars[i2].setAttribute("y", base - h);
            labs[i2].setAttribute("opacity", on > 0.9 ? 1 : 0);
            labs[i2].textContent = data[i2].v + "%";
            labs[i2].setAttribute("y", base - h - 10);
          }
          badge.setAttribute("opacity", clamp(e * 6 - 4.6, 0, 1));
          ctr.set([e > 0.85 ? "6.67%" : "—", e > 0.5 ? "12×" : "—", e > 0.2 ? "1.5B" : "—"]);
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
    TX(svg, 40, 54, "How GoogLeNet won ILSVRC 2014", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Inception runs 1×1/3×3/5×5 in parallel; 1×1 bottlenecks keep the 22-layer net cheap.",
      { "font-size": 17, fill: C.sub });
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