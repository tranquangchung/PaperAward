/* SAM 2 (ICLR 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sam2-iclr2025.js"></script>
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

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — one click, then the mask survives the video ============ */
  step("Click the object on frame 1 — SAM 2 keeps its mask alive on every later frame.",
    "SAM 2 in one line: SAM's promptable image segmenter + a streaming memory for video (arXiv 2408.00714)",
    function (g) {
      var i;
      TX(g, 480, 124, "one prompt on frame 1 — memory attention carries the object through the clip", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var fx = 60, fy = 160, fw = 112, fh = 84, gap = 20;
      var frames = [], objects = [], masks = [];
      for (i = 0; i < 6; i++) {
        var x = fx + i * (fw + gap);
        frames.push(S("rect", { x: x, y: fy, width: fw, height: fh, rx: 6, fill: "#151c24", stroke: C.line }, g));
        TX(g, x + fw / 2, fy + fh + 22, "frame " + (i + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        var ox = x + 30 + i * 10, oy = fy + 30 + (i % 2) * 14;
        objects.push(S("circle", { cx: ox, cy: oy, r: 12, fill: C.blue, opacity: 0 }, g));
        masks.push(S("ellipse", { cx: ox, cy: oy, rx: 20, ry: 16, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 3", opacity: 0 }, g));
        if (i < 5)
          S("path", { d: "M" + (x + fw + 3) + " " + (fy + fh / 2) + " h" + (gap - 8) + " m-5 -4 l5 4 l-5 4", stroke: C.dim, fill: "none", "stroke-width": 1.5 }, g);
      }
      /* the click on frame 1 */
      var click = S("g", { opacity: 0 }, g);
      S("circle", { cx: fx + 30, cy: fy + 30, r: 7, fill: "none", stroke: C.orange, "stroke-width": 2 }, click);
      S("path", { d: "M" + (fx + 30) + " " + (fy + 20) + " v20 M" + (fx + 20) + " " + (fy + 30) + " h20", stroke: C.orange, "stroke-width": 2 }, click);
      TX(click, fx + 30, fy - 10, "click / box", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 330, "frames without a prompt still get a mask: the memory remembers the object", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 180, y: 350, width: 600, height: 46, rx: 8, fill: "#101820", stroke: C.blue, "stroke-dasharray": "5 4" }, g);
      TX(g, 480, 378, "runs at 43.8 FPS (Hiera-B+) on one A100, batch size 1 (Table 6)", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "prompts needed on frame 1" },
        { x: 480, c: C.teal, label: "memory attention blocks" },
        { x: 760, c: C.blue, label: "FPS, Hiera-B+ (A100)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          click.setAttribute("opacity", clamp(e * 6, 0, 1));
          for (i2 = 0; i2 < 6; i2++) {
            var on = clamp(e * 7 - i2, 0, 1);
            objects[i2].setAttribute("opacity", on);
            masks[i2].setAttribute("opacity", i2 === 0 ? clamp(e * 4 - 0.6, 0, 1) : on);
          }
          ctr.set(["1", "4", "43.8"]);
        }
      };
    });

  /* ============ scene 2 — the architecture at a glance ============ */
  step("Every frame flows through Hiera once; four memory-attention blocks read the past and write it back.",
    "Hiera + 4 memory-attention blocks + mask decoder + occlusion head — no positional bias",
    function (g) {
      function box(x, y, w, h, title, sub, col) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#151c24", stroke: col, "stroke-width": 1.5 }, bg);
        TX(bg, x + w / 2, y + 24, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
        TX(bg, x + w / 2, y + 44, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return bg;
      }
      var parts = [];
      parts.push(box(60, 130, 180, 62, "prompt", "point / box / mask", C.orange));
      parts.push(box(60, 220, 180, 62, "frame", "video stream", C.blue));
      parts.push(box(300, 130, 200, 62, "prompt encoder", "same as SAM", C.orange));
      parts.push(box(300, 220, 200, 62, "Hiera image encoder", "one MAE pass per frame", C.blue));
      parts.push(box(555, 165, 215, 76, "memory attention ×4", "self-attn → cross-attn → MLP", C.teal));
      parts.push(box(810, 165, 130, 76, "mask decoder", "+ occlusion head", C.teal));
      parts.push(box(300, 330, 200, 62, "memory bank", "FIFO: recent + pinned", C.teal));
      parts.push(box(570, 330, 190, 62, "object pointers", "256-d → 4 × 64-d tokens", C.teal));
      parts.push(box(60, 330, 180, 62, "memory encoder", "mask → memory features", C.teal));
      function arrow(x1, y1, x2, y2, col) {
        return S("path", {
          d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2,
          stroke: col, "stroke-width": 1.5, fill: "none", "marker-end": ""
        }, g);
      }
      var arrows = [
        arrow(240, 161, 298, 161, C.orange),
        arrow(240, 251, 298, 251, C.blue),
        arrow(500, 161, 553, 190, C.teal),
        arrow(500, 251, 553, 216, C.blue),
        arrow(772, 203, 808, 203, C.teal),
        arrow(850, 245, 720, 328, C.teal),
        arrow(330, 284, 180, 328, C.teal),
        arrow(242, 361, 296, 361, C.teal),
        arrow(370, 330, 590, 243, C.teal),
        arrow(665, 330, 665, 245, C.teal)
      ];
      var skip = S("path", {
        d: "M500 226 C545 102 715 100 862 163",
        stroke: C.dim, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4"
      }, g);
      TX(g, 620, 106, "stride-4/8 skips bypass memory attention", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "input resolution" },
        { x: 480, c: C.teal, label: "memory blocks (L)" },
        { x: 760, c: C.orange, label: "corrections per masklet" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < parts.length; i++)
            parts[i].setAttribute("opacity", clamp(e * parts.length - i * 0.5, 0, 1));
          for (i = 0; i < arrows.length; i++) {
            var a = arrows[i];
            var L = a.getTotalLength();
            a.setAttribute("stroke-dasharray", L);
            a.setAttribute("stroke-dashoffset", L * (1 - clamp(e * 2 - 0.4 - i * 0.05, 0, 1)));
            a.setAttribute("opacity", clamp(e * 2 - 0.5 - i * 0.05, 0, 1));
          }
          ctr.set(["1024²", "4", "7"]);
        }
      };
    });

  /* ============ scene 3 — the memory bank is a FIFO with pinned frames ============ */
  step("The memory bank is a first-in-first-out queue — except prompted frames, which never leave.",
    "memory = N recent frames + M prompted frames; the first prompt frame is always kept",
    function (g) {
      var i;
      TX(g, 480, 126, "toy memory bank, N = 3 — one frame arrives per step (matches the toy example)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var noteTx = TX(g, 480, 156, "", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var slots = [];
      for (i = 0; i < 3; i++) {
        S("rect", { x: 100 + i * 160, y: 180, width: 140, height: 70, rx: 8, fill: "#151c24", stroke: C.line }, g);
        slots.push(TX(g, 100 + i * 160 + 70, 224, "", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      }
      TX(g, 330, 278, "recent frames — FIFO, N = 3", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 620, y: 180, width: 160, height: 70, rx: 8, fill: "#1c1710", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 700, 224, "1", { "font-size": 26, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 700, 278, "prompted frame — PINNED", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, 560, 222, "+", { "font-size": 26, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
      var states = [
        ["1", "", ""],
        ["1", "2", ""],
        ["1", "2", "3"],
        ["2", "3", "4"],
        ["3", "4", "5"]
      ];
      var notes = [
        "frame 1 arrives — it is the prompt, so it is pinned",
        "frame 2 arrives — recent slots fill up",
        "recent slots full (N = 3)",
        "frame 1 leaves the recent slots — but stays pinned",
        "frame 2 leaves too — the object still lives on"
      ];
      TX(g, 480, 318, "in video mode the first prompted frame is always kept in memory", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      S("rect", { x: 200, y: 340, width: 560, height: 44, rx: 8, fill: "#101820", stroke: C.orange, "stroke-dasharray": "5 4" }, g);
      TX(g, 480, 367, "pinned frames keep the object alive as recent frames scroll away", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "recent-frame slots (N)" },
        { x: 480, c: C.orange, label: "frames evicted from recent" },
        { x: 760, c: C.blue, label: "prompted frames (pinned)" }
      ]);
      return {
        update: function (t) {
          var e = clamp(t * 1.15, 0, 1);
          var k = Math.min(4, Math.floor(e * 5));
          var st = states[k];
          for (var i2 = 0; i2 < 3; i2++) {
            slots[i2].textContent = st[i2];
          }
          noteTx.textContent = notes[k];
          ctr.set(["3", String(k >= 3 ? k - 2 : 0), "1"]);
        }
      };
    });

  /* ============ scene 4 — the occlusion head ============ */
  step("An obstacle covers the object — the occlusion head says so, and stops bad masks from polluting memory.",
    "occlusion head: extra token + MLP → visibility score; occluded frames get a learned occlusion embedding in memory",
    function (g) {
      var i;
      TX(g, 480, 126, "the object disappears behind an obstacle — does SAM 2 know?", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var obs = [], masks = [], lamps = [], lampTx = [];
      for (i = 0; i < 5; i++) {
        var x = 100 + i * 145;
        S("rect", { x: x, y: 160, width: 120, height: 90, rx: 6, fill: "#151c24", stroke: C.line }, g);
        S("circle", { cx: x + 60, cy: 205, r: 16, fill: C.blue }, g);
        masks.push(S("ellipse", { cx: x + 60, cy: 205, rx: 30, ry: 24, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g));
        if (i >= 2) obs.push(S("rect", { x: x + 28, y: 168, width: 64, height: 74, rx: 6, fill: "#39434f", opacity: 0 }, g));
        lamps.push(S("circle", { cx: x + 60, cy: 280, r: 7, fill: i < 2 ? C.teal : C.dim }, g));
        lampTx.push(TX(g, x + 60, 306, i < 2 ? "visible" : "?", { "font-size": 13, fill: i < 2 ? C.teal : C.dim, "text-anchor": "middle" }));
      }
      TX(g, 480, 338, "occlusion head: one extra token + a small MLP → a visibility score per frame", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 160, y: 350, width: 640, height: 54, rx: 8, fill: "#101820", stroke: C.orange, "stroke-dasharray": "5 4" }, g);
      TX(g, 480, 372, "occluded frames get NO mask supervision — but the occlusion head is ALWAYS supervised", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 392, "predicted-occluded frames get a learned occlusion embedding added to their memory", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "extra token + MLP" },
        { x: 480, c: C.red, label: "mask loss on occluded frames" },
        { x: 760, c: C.orange, label: "occlusion-head supervision" }
      ]);
      ctr.set(["1", "0", "100%"]);
      return {
        update: function (t) {
          var e = clamp(t * 1.3, 0, 1);
          for (i = 0; i < 3; i++) {
            var p = clamp(e * 3 - i, 0, 1);
            obs[i].setAttribute("opacity", String(p));
            var m = masks[i + 2];
            if (p >= 1) {
              m.setAttribute("stroke", C.red);
              m.setAttribute("opacity", "0.5");
              lamps[i + 2].setAttribute("fill", C.red);
              lampTx[i + 2].textContent = "occluded";
              lampTx[i + 2].setAttribute("fill", C.red);
            } else {
              m.setAttribute("stroke", C.teal);
              m.setAttribute("opacity", "1");
              lamps[i + 2].setAttribute("fill", C.dim);
              lampTx[i + 2].textContent = "?";
              lampTx[i + 2].setAttribute("fill", C.dim);
            }
          }
        }
      };
    });

  /* ============ scene 5 — the three-phase data engine (Table 1) ============ */
  step("A three-phase data engine made annotation 8.4× faster — and every phase made the model better.",
    "data engine (Table 1): seconds per annotated frame · frames needing manual edits · clicks per frame",
    function (g) {
      var i;
      TX(g, 480, 124, "seconds to annotate ONE frame of video (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 110, y1: 360, x2: 850, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      var vals = [37.8, 7.4, 4.5];
      var cols = [C.red, C.orange, C.teal];
      var names = ["Phase 1 — SAM only", "Phase 2 — + SAM 2 masks", "Phase 3 — full SAM 2"];
      var stats = ["100.00% edited · 4.80 clicks", "23.25% edited · 3.61 clicks", "19.04% edited · 2.68 clicks"];
      var bars = [], vTx = [], sTx = [];
      for (i = 0; i < 3; i++) {
        var cx = 200 + i * 230;
        var h = vals[i] / 37.8 * 180;
        bars.push(S("rect", { x: cx - 45, y: 360, width: 90, height: 0, rx: 4, fill: cols[i] }, g));
        vTx.push(TX(g, cx, 350, "", { "font-size": 24, "font-weight": 800, fill: cols[i], "text-anchor": "middle" }));
        TX(g, cx, 384, names[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        sTx.push(TX(g, cx, 403, stats[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "faster overall (phase 1 → 3)" },
        { x: 480, c: C.orange, label: "frames edited in phase 3" },
        { x: 760, c: C.blue, label: "SA-V videos collected" }
      ]);
      ctr.set(["8.4×", "19.0%", "50.9K"]);
      return {
        update: function (t) {
          var e = clamp(t * 1.4, 0, 1);
          for (i = 0; i < 3; i++) {
            var p = clamp(e * 3 - i, 0, 1);
            var h = vals[i] / 37.8 * 180 * p;
            bars[i].setAttribute("y", String(360 - h));
            bars[i].setAttribute("height", String(h));
            vTx[i].textContent = p > 0.03 ? (vals[i] * p).toFixed(1) + " s" : "";
            vTx[i].setAttribute("y", String(360 - h - 10));
            sTx[i].setAttribute("opacity", String(p));
          }
        }
      };
    });

  /* ============ scene 6 — headline result (Table 6) ============ */
  step("On SA-V validation, SAM 2 (Hiera-L) reaches 77.9 J&F — 16.6 points above the best specialist tracker.",
    "J&F on SA-V val (Table 6) — SAM 2 vs specialist video object segmenters; Hiera-B+ runs at 43.8 FPS on one A100",
    function (g) {
      var i;
      TX(g, 480, 124, "J&F on SA-V validation (Table 6)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 90, y1: 360, x2: 870, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      var vals = [55.4, 60.1, 61.3, 76.6, 77.9];
      var cols = [C.dim, C.dim, C.dim, C.blue, C.teal];
      var names = ["DEVA", "XMem", "Cutie-base+", "SAM 2 (Hiera-B+)", "SAM 2 (Hiera-L)"];
      var bars = [], vTx = [];
      for (i = 0; i < 5; i++) {
        var cx = 150 + i * 160;
        var h = (vals[i] - 50) / 30 * 180;
        bars.push(S("rect", { x: cx - 40, y: 360, width: 80, height: 0, rx: 4, fill: cols[i] }, g));
        vTx.push(TX(g, cx, 350, "", { "font-size": 20, "font-weight": 800, fill: i >= 3 ? cols[i] : C.sub, "text-anchor": "middle" }));
        TX(g, cx, 384, names[i], { "font-size": 14, fill: i >= 3 ? C.ink : C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 403, "gray = specialist trackers, blue/teal = SAM 2 · bars start at J&F 50, not 0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "J&F on SA-V val (Hiera-L)" },
        { x: 480, c: C.blue, label: "FPS, Hiera-B+ on one A100" },
        { x: 760, c: C.orange, label: "zero-shot datasets (Table 4)" }
      ]);
      ctr.set(["77.9", "43.8", "17"]);
      return {
        update: function (t) {
          var e = clamp(t * 1.4, 0, 1);
          for (i = 0; i < 5; i++) {
            var p = clamp(e * 5 - i, 0, 1);
            var h = (vals[i] - 50) / 30 * 180 * p;
            bars[i].setAttribute("y", String(360 - h));
            bars[i].setAttribute("height", String(h));
            vTx[i].textContent = p > 0.03 ? (50 + (vals[i] - 50) * p).toFixed(1) : "";
            vTx[i].setAttribute("y", String(360 - h - 8));
          }
        }
      };
    });

  /* ============ counters ============ */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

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
    TX(svg, 40, 54, "How SAM 2 tracks anything through a video", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "SAM + streaming memory: click once, segment every frame — 43.8 FPS on one A100.",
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