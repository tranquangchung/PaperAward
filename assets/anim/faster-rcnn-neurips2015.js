/* faster-rcnn-neurips2015 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/faster-rcnn-neurips2015.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

    /* ============ scene 1 — shared features ============ */
  step("The image runs through conv layers ONCE — RPN and detector both read that map.",
    "VGG-16 conv1–conv5 computed once; the 512-ch map feeds both stages (feature sharing)",
    function (g) {
      S("rect", { x: 50, y: 180, width: 150, height: 110, rx: 6, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 125, 240, "image", { "text-anchor": "middle", fill: C.dim });
      TX(g, 125, 312, "600 px short side", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M205 235 L240 235 M232 229 L242 235 L232 241", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 285, 150, "VGG-16 conv", { "text-anchor": "middle", fill: C.sub });
      var bars = [], i;
      for (i = 0; i < 5; i++)
        bars.push(S("rect", { x: 245, y: 165 + i * 24, width: 80, height: 15, rx: 3, fill: C.blue, opacity: 0 }, g));
      TX(g, 285, 300, "conv1 → conv5", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M330 235 L370 235 M362 229 L372 235 L362 241", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var cells = [], cw = 13;
      for (i = 0; i < 9 * 14; i++)
        cells.push(S("rect", {
          x: 380 + (i % 14) * cw, y: 172 + Math.floor(i / 14) * cw, width: cw - 2, height: cw - 2,
          rx: 2, fill: C.teal, opacity: 0
        }, g));
      TX(g, 471, 312, "one shared map · ~2,400 positions", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var a1 = S("path", { d: "M570 210 Q620 180 660 172", stroke: C.orange, fill: "none", "stroke-width": 1.6 }, g);
      var a2 = S("path", { d: "M570 260 Q620 290 660 298", stroke: C.red, fill: "none", "stroke-width": 1.6 }, g);
      S("rect", { x: 660, y: 150, width: 250, height: 44, rx: 8, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 785, 177, "RPN — proposes boxes", { "text-anchor": "middle", fill: C.orange });
      S("rect", { x: 660, y: 276, width: 250, height: 44, rx: 8, fill: "#1a222c", stroke: C.red }, g);
      TX(g, 785, 303, "Fast R-CNN — classifies", { "text-anchor": "middle", fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "positions on the map" },
        { x: 480, c: C.blue, label: "feature channels" },
        { x: 780, c: C.orange, label: "conv compute per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 5; i++) bars[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1));
          for (i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", clamp(e * 1.6 * cells.length - i, 0, 1) * 0.9);
          var L1 = a1.getTotalLength(), L2 = a2.getTotalLength();
          a1.setAttribute("stroke-dasharray", L1); a1.setAttribute("stroke-dashoffset", L1 * (1 - clamp(e * 2 - 1, 0, 1)));
          a2.setAttribute("stroke-dasharray", L2); a2.setAttribute("stroke-dashoffset", L2 * (1 - clamp(e * 2 - 1, 0, 1)));
          ctr.set([fmt(2400), fmt(512), "1×"]);
        }
      };
    });

  /* ============ scene 2 — nine anchors per position ============ */
  step("Nine anchor boxes at every position: 3 scales × 3 aspect ratios.",
    "k = 9 anchors = 3 scales (128², 256², 512²) × 3 ratios (1:2, 1:1, 2:1) — no image pyramid",
    function (g) {
      var i, j;
      for (i = 0; i < 9 * 16; i++)
        S("rect", { x: 50 + (i % 16) * 11, y: 160 + Math.floor(i / 16) * 11, width: 9, height: 9, rx: 2, fill: C.teal, opacity: 0.55 }, g);
      S("rect", { x: 50 + 6 * 11 - 4, y: 160 + 3 * 11 - 4, width: 17, height: 17, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("path", { d: "M240 210 Q300 210 340 240 M332 234 L342 242 L330 246", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 138, 290, "one of ~2,400 positions", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var scales = [128, 256, 512], ratios = [0.5, 1, 2], base = [16, 27, 42];
      var boxes = [];
      for (i = 0; i < 3; i++) {
        TX(g, 420, 178 + i * 92, scales[i] + "²", { "font-size": 16, fill: C.orange, "text-anchor": "end" });
        for (j = 0; j < 3; j++) {
          var w = base[i] * ratios[j], h = base[i];
          boxes.push(S("rect", {
            x: 500 + j * 140 - w / 2, y: 172 + i * 92 + 40 - h / 2, width: w, height: h,
            rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0
          }, g));
        }
      }
      TX(g, 500, 140, "1:2", { fill: C.dim, "text-anchor": "middle" });
      TX(g, 640, 140, "1:1", { fill: C.dim, "text-anchor": "middle" });
      TX(g, 780, 140, "2:1", { fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "anchors per position" },
        { x: 480, c: C.orange, label: "scales × ratios" },
        { x: 780, c: C.blue, label: "candidates per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < boxes.length; i++)
            boxes[i].setAttribute("opacity", clamp(e * 9 - i, 0, 1));
          ctr.set([fmt(9), "3 × 3", fmt(21600)]);
        }
      };
    });

  /* ============ scene 3 — score and refine ============ */
  step("cls scores objectness; reg nudges the anchor onto the object (toy: P = 0.9).",
    "anchor 256², toy GT 220×280 at IoU ≈ 0.80 > 0.7 → positive; offsets (0.039, −0.031, −0.152, 0.090) toy",
    function (g) {
      S("rect", { x: 50, y: 140, width: 300, height: 250, rx: 6, fill: "#141a21", stroke: C.line }, g);
      var anch = S("rect", { x: 125, y: 190, width: 150, height: 150, rx: 2, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      var gt = S("rect", { x: 133, y: 176, width: 129, height: 164, rx: 2, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var inter = S("rect", { x: 133, y: 190, width: 121, height: 150, fill: C.red, opacity: 0 }, g);
      TX(g, 200, 165, "anchor (256², toy)", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      TX(g, 320, 372, "GT box 220×280 (toy)", { "font-size": 15, fill: C.orange });
      var rows = [
        ["P(object)", "0.9", C.teal],
        ["IoU vs GT", "0.80 → positive", C.orange],
        ["tx, ty (center)", "+0.039, −0.031", C.blue],
        ["tw, th (log size)", "−0.152, +0.090", C.blue],
        ["NMS keeps", "top 300 proposals", C.purple]
      ];
      var txts = [];
      for (var i = 0; i < rows.length; i++) {
        TX(g, 400, 170 + i * 46, rows[i][0], { "font-size": 16, fill: C.dim });
        txts.push(TX(g, 620, 170 + i * 46, rows[i][1], { "font-size": 19, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 400, 408, "smooth-L1 reg loss · λ = 10 balances cls vs reg", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "objectness (toy)" },
        { x: 480, c: C.orange, label: "IoU → positive (toy)" },
        { x: 780, c: C.blue, label: "offsets learned per anchor" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          inter.setAttribute("opacity", 0.25 * clamp(e * 2, 0, 1));
          for (var i = 0; i < txts.length; i++) txts[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1));
          ctr.set(["0.9", "0.80", "4"]);
        }
      };
    });

  /* ============ scene 4 — NMS to 300 ============ */
  step("NMS drops overlapping duplicates — 21,600 candidates become 300 proposals.",
    "non-max suppression keeps the 300 highest-objectness boxes; recall barely degrades",
    function (g) {
      var r = mulberry32(7), bx = [], i;
      for (i = 0; i < 42; i++)
        bx.push({ x: 60 + r() * 800, y: 140 + r() * 240, w: 40 + r() * 90, h: 30 + r() * 70, s: 0.15 + r() * 0.8, k: r() < 0.16 });
      bx.sort(function (a, b) { return b.s - a.s; });
      var els = [];
      for (i = 0; i < bx.length; i++)
        els.push(S("rect", { x: bx[i].x, y: bx[i].y, width: bx[i].w, height: bx[i].h, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "candidates before NMS" },
        { x: 480, c: C.teal, label: "proposals kept" },
        { x: 780, c: C.blue, label: "NMS IoU threshold" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < els.length; i++) {
            var on = clamp(e * 46 - i, 0, 1);
            els[i].setAttribute("opacity", on * (bx[i].k ? 1 : 0.22));
            els[i].setAttribute("stroke", bx[i].k ? C.teal : C.red);
          }
          ctr.set([fmt(21600), fmt(Math.round(lerp(21600, 300, e))), "0.7"]);
        }
      };
    });

  /* ============ scene 5 — detect on shared features ============ */
  step("ROI pooling reads the same map; the head picks 20 classes + refines (toy scores).",
    "Fast R-CNN head on shared conv5: 20 VOC classes + refined boxes; alternating training fused both nets",
    function (g) {
      S("rect", { x: 50, y: 150, width: 210, height: 170, rx: 6, fill: "#141a21", stroke: C.line }, g);
      S("rect", { x: 80, y: 180, width: 70, height: 50, rx: 2, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("rect", { x: 160, y: 230, width: 60, height: 60, rx: 2, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("rect", { x: 95, y: 250, width: 45, height: 40, rx: 2, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 155, 345, "300 proposals", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M265 235 L310 235 M302 229 L312 235 L302 241", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var pool = [];
      for (var i = 0; i < 49; i++)
        pool.push(S("rect", { x: 320 + (i % 7) * 14, y: 190 + Math.floor(i / 7) * 14, width: 12, height: 12, rx: 2, fill: C.blue, opacity: 0 }, g));
      TX(g, 369, 300, "ROI pool 7×7", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M425 235 L470 235 M462 229 L472 235 L462 241", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var cls = [["cat", 0.98], ["dog", 0.91], ["car", 0.42], ["bird", 0.2], ["bus", 0.1]], bars = [], scs = [];
      for (i = 0; i < cls.length; i++) {
        TX(g, 480, 172 + i * 42, cls[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 560, y: 158 + i * 42, width: 0, height: 18, rx: 3, fill: i === 0 ? C.teal : C.blue }, g));
        scs.push(TX(g, 900, 172 + i * 42, cls[i][1].toFixed(2), { "font-size": 16, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      }
      TX(g, 480, 392, "toy class scores; real head outputs 20 VOC probabilities", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "proposals per image" },
        { x: 480, c: C.blue, label: "pooled grid" },
        { x: 780, c: C.orange, label: "VOC classes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < pool.length; i++) pool[i].setAttribute("opacity", clamp(e * 53 - i, 0, 1) * 0.9);
          for (i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", 300 * cls[i][1] * clamp(e * 6 - i, 0, 1));
            scs[i].setAttribute("opacity", clamp(e * 6 - i - 0.5, 0, 1));
          }
          ctr.set([fmt(300), "7×7", fmt(20)]);
        }
      };
    });

  /* ============ scene 6 — results ============ */
  step("Same VOC 2007 data, learned proposals win: 69.9 vs 66.9 mAP for selective search (Table 3).",
    "VOC 2007 test: RPN shared 300 proposals 69.9 mAP; +COCO 78.8 — and proposals cost 10 ms, not 1510 ms",
    function (g) {
      var rows = [
        ["SS · 2000 · VOC07", 66.9, C.grey], ["SS · 2000 · 07+12", 70.0, C.grey],
        ["RPN · 300 · unshared", 68.5, C.blue], ["RPN · 300 · shared", 69.9, C.teal],
        ["RPN · 300 · 07+12", 73.2, C.teal], ["RPN · 300 · COCO+VOC", 78.8, C.orange]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 152 + i * 42, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 320, y: 138 + i * 42, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 330, 154 + i * 42, rows[i][1].toFixed(1) + "%", { "font-size": 17, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 40, 396, "mAP @ IoU 0.5, VOC 2007 test — Table III", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "best mAP (COCO+VOC)" },
        { x: 480, c: C.teal, label: "proposals per image" },
        { x: 780, c: C.blue, label: "end-to-end speed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var w = (rows[i][1] - 60) * 16 * clamp(e * 7 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 330 + w);
            labs[i].setAttribute("opacity", clamp(e * 7 - i - 0.4, 0, 1));
          }
          ctr.set(["78.8%", fmt(300), "5 fps"]);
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
    TX(svg, 40, 54, "How Faster R-CNN finds objects", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One shared conv map, nine anchors per position: score objectness, refine the box, detect \u2014 at 5 fps.", { "font-size": 17, fill: C.sub });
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