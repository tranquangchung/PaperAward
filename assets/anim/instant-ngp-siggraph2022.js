/* PaperAward animation — Instant-NGP (SIGGRAPH 2022), id: instant-ngp-siggraph2022
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }

  /* Scene 1 — the problem and the flip */
  step("Flip the allocation: the scene moves from a huge MLP into a hashed multiresolution grid.",
    "Original NeRF needed hours per scene; this paper makes the same primitives train in seconds to minutes.",
    function (g) {
      TX(g, 60, 148, "Old way: one huge MLP per scene", { "font-size": 18, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 166, width: 340, height: 180, rx: 10, fill: "#131c26", stroke: C.line }, g);
      var layers = [];
      var lh = [90, 120, 90];
      for (var i = 0; i < 3; i++) {
        layers.push(S("rect", { x: 90 + i * 58, y: 296 - lh[i], width: 40, height: lh[i], rx: 4, fill: C.purple, opacity: 0 }, g));
      }
      TX(g, 90, 322, "MLP, 2 x 8 layers, 256 wide", { "font-size": 14, fill: C.sub });
      TX(g, 290, 220, "capacity =", { "font-size": 15, fill: C.sub });
      TX(g, 290, 244, "the weights", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var slow = TX(g, 290, 286, "≈ hours / scene", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      var mid = S("g", { opacity: 0 }, g);
      arrow(mid, 420, 256, 505, 256, C.teal);
      TX(mid, 424, 236, "flip it", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 540, 148, "This paper: shared grid + tiny MLP", { "font-size": 18, "font-weight": 700, fill: C.ink });
      S("rect", { x: 520, y: 166, width: 400, height: 180, rx: 10, fill: "#131c26", stroke: C.line }, g);
      var cells = [];
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        cells.push(S("rect", { x: 548 + c * 34, y: 196 + r * 34, width: 30, height: 30, rx: 4, fill: (r + c) % 2 ? C.teal : "#1d5c4c", opacity: 0 }, g));
      }
      TX(g, 548, 322, "hash table: T entries x 2 features", { "font-size": 14, fill: C.sub });
      var plus = TX(g, 700, 260, "+", { "font-size": 26, "font-weight": 800, fill: C.sub, opacity: 0 });
      var tiny = S("g", { opacity: 0 }, g);
      S("rect", { x: 736, y: 216, width: 76, height: 76, rx: 8, fill: "#1b2836", stroke: C.blue, "stroke-width": 2 }, tiny);
      TX(tiny, 748, 250, "tiny", { "font-size": 14, fill: C.blue });
      TX(tiny, 748, 270, "MLP", { "font-size": 14, fill: C.blue });
      var fast = TX(g, 836, 260, "≈ 5 min", { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      var note = TX(g, 60, 420, "The scene moves out of the weights and into a small, learned, shared grid.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.35, 0, 1));
          for (var i = 0; i < 3; i++) layers[i].setAttribute("opacity", e1);
          slow.setAttribute("opacity", ease(clamp((t - 0.25) / 0.2, 0, 1)));
          mid.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          var e2 = ease(clamp((t - 0.5) / 0.3, 0, 1));
          for (var j = 0; j < cells.length; j++) cells[j].setAttribute("opacity", clamp(e2 * cells.length - j, 0, 1));
          plus.setAttribute("opacity", ease(clamp((t - 0.7) / 0.1, 0, 1)));
          tiny.setAttribute("opacity", ease(clamp((t - 0.72) / 0.12, 0, 1)));
          fast.setAttribute("opacity", ease(clamp((t - 0.8) / 0.1, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 2 — the multiresolution ladder */
  step("The point is looked up in 16 grid levels at once, from coarse to fine.",
    "Table 1: L = 16 levels, F = 2 features, N_min = 16 — only T (table size) and N_max are tuned.",
    function (g) {
      TX(g, 60, 140, "N_l := ⌊N_min · b^l⌋ ,  N_min = 16,  L = 16,  N_max up to 524288", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var sizes = [44, 70, 104, 150, 200];
      var xs = [70, 180, 290, 430, 610];
      var labels = ["l=0", "l=4", "l=8", "l=12", "l=15"];
      var grids = [];
      for (var i = 0; i < 5; i++) {
        var gg = S("g", { opacity: 0 }, g);
        var s = sizes[i];
        S("rect", { x: xs[i], y: 400 - s, width: s, height: s, fill: "#101820", stroke: C.line, "stroke-width": 1.5 }, gg);
        var div = [2, 4, 8, 12, 16][i];
        for (var k = 1; k < div; k++) {
          S("line", { x1: xs[i] + s * k / div, y1: 400 - s, x2: xs[i] + s * k / div, y2: 400, stroke: C.line, "stroke-width": 1 }, gg);
          S("line", { x1: xs[i], y1: 400 - s + s * k / div, x2: xs[i] + s, y2: 400 - s + s * k / div, stroke: C.line, "stroke-width": 1 }, gg);
        }
        var hi = S("rect", { x: xs[i] + s / div, y: 400 - s + s / div, width: s / div, height: s / div, fill: C.orange, opacity: 0.85 }, gg);
        TX(gg, xs[i], 424, labels[i], { "font-size": 13, fill: C.sub });
        grids.push(gg);
      }
      var dot = S("circle", { cx: xs[4] + sizes[4] * 1.3 / 16, cy: 400 - sizes[4] * 1.3 / 16, r: 5, fill: C.ink, opacity: 0 }, g);
      var dotLbl = TX(g, xs[4] + sizes[4] * 1.3 / 16 + 10, 400 - sizes[4] * 1.3 / 16 - 8, "query point p", { "font-size": 13, fill: C.ink, opacity: 0 });
      var side = S("g", { opacity: 0 }, g);
      TX(side, 812, 200, "coarse:", { "font-size": 15, fill: C.sub });
      TX(side, 812, 222, "global shape", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(side, 812, 262, "fine:", { "font-size": 15, fill: C.sub });
      TX(side, 812, 284, "crisp detail", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var out = TX(g, 60, 470, "16 levels x 2 features = 32 numbers describe every point", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) grids[i].setAttribute("opacity", ease(clamp((t - i * 0.13) / 0.15, 0, 1)));
          dot.setAttribute("opacity", ease(clamp((t - 0.7) / 0.1, 0, 1)));
          dotLbl.setAttribute("opacity", ease(clamp((t - 0.7) / 0.1, 0, 1)));
          side.setAttribute("opacity", ease(clamp((t - 0.75) / 0.12, 0, 1)));
          out.setAttribute("opacity", ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });

  /* Scene 3 — hashing + collisions + trilinear */
  step("Corners are hashed into one shared table; collisions are left to the tiny MLP.",
    "Toy hash: at a level with N = 4, the 8 corners map to slots [3, 6, 2, 7, 0, 5, 1, 4] — all distinct.",
    function (g) {
      TX(g, 60, 140, "h(c) = (c₁·1 ⊕ c₂·2654435761 ⊕ c₃·805459861) mod T", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var vx = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 180, width: 130, height: 130, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.5 }, vx);
      S("line", { x1: 80, y1: 245, x2: 210, y2: 245, stroke: C.line }, vx);
      S("line", { x1: 145, y1: 180, x2: 145, y2: 310, stroke: C.line }, vx);
      var corners = [];
      var cxy = [[80, 180], [210, 180], [80, 310], [210, 310], [80, 245], [210, 245], [145, 180], [145, 310]];
      for (var i = 0; i < 8; i++) corners.push(S("circle", { cx: cxy[i][0], cy: cxy[i][1], r: 5, fill: C.orange }, vx));
      TX(vx, 80, 340, "voxel corners", { "font-size": 14, fill: C.sub });
      var slots = [];
      var order = [3, 6, 2, 7, 0, 5, 1, 4];
      for (var sIdx = 0; sIdx < 8; sIdx++) {
        var sg = S("g", { opacity: 0 }, g);
        S("rect", { x: 360, y: 150 + sIdx * 28, width: 150, height: 24, rx: 4, fill: "#1b2836", stroke: C.line }, sg);
        slots.push(sg);
      }
      var fills = [];
      for (var f = 0; f < 8; f++) {
        var tgt = order[f];
        fills.push(S("rect", { x: 360, y: 150 + tgt * 28, width: 150, height: 24, rx: 4, fill: C.teal, opacity: 0 }, g));
      }
      for (var sIdx2 = 0; sIdx2 < 8; sIdx2++) {
        TX(g, 372, 167 + sIdx2 * 28, "slot " + sIdx2, { "font-size": 13, fill: "#053328", "font-weight": 700 });
      }
      var links = [];
      for (var l = 0; l < 8; l++) links.push(arrow(g, 216, cxy[l][1], 354, 162 + order[l] * 28, "#3d4b59"));
      var okLbl = TX(g, 540, 190, "coarse level: all 8 slots distinct", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var colLbl = TX(g, 540, 222, "fine levels: corners collide —", { "font-size": 15, fill: C.sub, opacity: 0 });
      var colLbl2 = TX(g, 540, 244, "the tiny MLP untangles them", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var wBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 270, width: 380, height: 150, rx: 10, fill: "#131c26", stroke: C.line }, wBox);
      TX(wBox, 560, 300, "trilinear blend, offset (0.2, 0.4, 0.8):", { "font-size": 15, fill: C.ink });
      TX(wBox, 560, 330, "w₀₀₀ = 0.8 · 0.6 · 0.2 = 0.096", { "font-size": 15, fill: C.sub });
      TX(wBox, 560, 356, "w₁₁₁ = 0.2 · 0.4 · 0.8 = 0.064", { "font-size": 15, fill: C.sub });
      TX(wBox, 560, 386, "smooth, differentiable lookup at every level", { "font-size": 14, fill: C.dim });
      var coll = TX(g, 60, 470, "collisions are a feature: they bound memory, and the MLP still works", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          vx.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          for (var i = 0; i < 8; i++) {
            slots[i].setAttribute("opacity", ease(clamp((t - 0.1 - i * 0.04) / 0.1, 0, 1)));
            links[i].setAttribute("opacity", ease(clamp((t - 0.15 - i * 0.04) / 0.1, 0, 1)));
            fills[i].setAttribute("opacity", ease(clamp((t - 0.2 - i * 0.04) / 0.08, 0, 1)) * 0.75);
          }
          okLbl.setAttribute("opacity", ease(clamp((t - 0.55) / 0.1, 0, 1)));
          colLbl.setAttribute("opacity", ease(clamp((t - 0.62) / 0.1, 0, 1)));
          colLbl2.setAttribute("opacity", ease(clamp((t - 0.66) / 0.1, 0, 1)));
          wBox.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
          coll.setAttribute("opacity", ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  /* Scene 4 — tiny MLP + step-time economics */
  step("All 16 levels concatenate into 32 numbers; a 64-wide MLP turns them into density and color.",
    "GPU: ~6 ms/step hash vs ~30 ms frequency encoding; cliff past T ≈ 2^19 entries (Figure 4).",
    function (g) {
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 130, width: 220, height: 74, rx: 8, fill: "#131c26", stroke: C.teal, "stroke-width": 1.5 }, b1);
      TX(b1, 76, 160, "32 features + ξ", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(b1, 76, 184, "L·F = 32 concatenated", { "font-size": 13, fill: C.sub });
      arrow(g, 290, 167, 340, 167, C.sub);
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 122, width: 190, height: 90, rx: 8, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, b2);
      TX(b2, 366, 156, "tiny MLP", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(b2, 366, 180, "64 wide", { "font-size": 13, fill: C.sub });
      arrow(g, 550, 167, 600, 167, C.sub);
      var b3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 610, y: 116, width: 170, height: 46, rx: 8, fill: "#131c26", stroke: C.line }, b3);
      TX(b3, 626, 145, "density → 1", { "font-size": 14, fill: C.ink });
      S("rect", { x: 610, y: 172, width: 170, height: 46, rx: 8, fill: "#131c26", stroke: C.line }, b3);
      TX(b3, 626, 201, "color → SH 16", { "font-size": 14, fill: C.ink });
      TX(g, 800, 145, "≈ 6 ms / step", { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 800, 172, "≈ 30 ms with freq", { "font-size": 13, fill: C.dim, opacity: 0 });
      var bars = S("g", { opacity: 0 }, g);
      TX(bars, 60, 280, "step time (ms), RTX 3090:", { "font-size": 15, fill: C.sub });
      var wide = S("rect", { x: 60, y: 296, width: 400, height: 30, rx: 6, fill: C.orange, opacity: 0.8 }, g);
      TX(g, 70, 317, "frequency encoding ~30 ms", { "font-size": 15, "font-weight": 700, fill: "#0e1217" });
      var narrow = S("rect", { x: 60, y: 336, width: 80, height: 30, rx: 6, fill: C.teal, opacity: 0.85 }, g);
      TX(g, 150, 357, "hash encoding ~6 ms", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var mult = TX(g, 470, 357, "→ 20–60× faster per step", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var cliff = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 400, width: 860, height: 56, rx: 8, fill: "#241a10", stroke: C.orange, "stroke-width": 1.5 }, cliff);
      TX(cliff, 80, 426, "Table too big for GPU cache (T > 2^19 on RTX 3090) → sharp performance cliff", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(cliff, 80, 446, "keep the table in cache — resolution-aware encoding beats raw size", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          b1.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.15, 0, 1)));
          b3.setAttribute("opacity", ease(clamp((t - 0.28) / 0.15, 0, 1)));
          bars.setAttribute("opacity", ease(clamp((t - 0.4) / 0.1, 0, 1)));
          wide.setAttribute("width", 400 * ease(clamp((t - 0.42) / 0.15, 0, 1)));
          narrow.setAttribute("width", 80 * ease(clamp((t - 0.55) / 0.1, 0, 1)));
          mult.setAttribute("opacity", ease(clamp((t - 0.65) / 0.1, 0, 1)));
          cliff.setAttribute("opacity", ease(clamp((t - 0.78) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 5 — one encoding, three workloads */
  step("One encoding, three workloads: gigapixel images, SDFs, and interactive render caches.",
    "Section 5.1: gigapixel reconstruction ~100x faster than ACORN; Figure 9: NRC renders 133 FPS at 1080p.",
    function (g) {
      var tiles = [];
      var heads = ["Gigapixel Tokyo", "SDFs & shapes", "Neural radiance cache"];
      var cols = [C.teal, C.purple, C.blue];
      var body = [
        ["ACORN: 36.9 h → 38.59 dB", "Ours: 2.5 min → same PSNR", "peak 41.9 dB at 4 min"],
        ["trained in 11,000 steps", "MAPE loss on surfaces", "seconds-to-minutes scenes"],
        ["133 FPS @ 1920×1080", "mesh baseline: 147 FPS", "0.7 ms overhead, online train"]
      ];
      for (var i = 0; i < 3; i++) {
        var tg = S("g", { opacity: 0 }, g);
        var x = 40 + i * 300;
        S("rect", { x: x, y: 140, width: 280, height: 210, rx: 12, fill: "#131c26", stroke: C.line }, tg);
        S("rect", { x: x, y: 140, width: 280, height: 6, rx: 3, fill: cols[i] }, tg);
        TX(tg, x + 20, 186, heads[i], { "font-size": 17, "font-weight": 800, fill: C.ink });
        TX(tg, x + 20, 226, body[i][0], { "font-size": 14, fill: cols[i] });
        TX(tg, x + 20, 254, body[i][1], { "font-size": 14, fill: C.sub });
        TX(tg, x + 20, 282, body[i][2], { "font-size": 14, fill: C.sub });
        tiles.push(tg);
      }
      var bot = TX(g, 40, 420, "same hashed encoding feeds NeRF-style training, neural fields, and real-time raymarching", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) tiles[i].setAttribute("opacity", ease(clamp((t - i * 0.18) / 0.22, 0, 1)));
          bot.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 6 — headline: Table 2 average PSNR bars */
  step("Headline: five minutes of training beats baselines trained for hours (Table 2).",
    "Table 2: hash encoding, 5 min: 33.18 avg PSNR — above mip-NeRF (33.09), NSVF (31.74), NeRF (31.01), all hours.",
    function (g) {
      TX(g, 60, 140, "avg PSNR (dB), 8 Blender scenes — Table 2", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "Hash 5 min (ours)", v: 33.18, col: C.teal, note: "minutes" },
        { name: "mip-NeRF", v: 33.09, col: C.blue, note: "hours" },
        { name: "NSVF", v: 31.74, col: C.purple, note: "hours" },
        { name: "NeRF", v: 31.01, col: C.sub, note: "hours" },
        { name: "Frequency 5 min", v: 30.06, col: C.dim, note: "minutes" }
      ];
      var x0 = 260, scale = 140, base = 29.5;
      var bars = [], vals = [], names = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 168 + i * 56;
        names.push(TX(g, 60, y + 22, rows[i].name, { "font-size": 15, "font-weight": i === 0 ? 800 : 400, fill: i === 0 ? C.ink : C.sub }));
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 32, rx: 6, fill: rows[i].col }, g));
        vals.push(TX(g, x0 + 12, y + 22, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      var win = TX(g, 260, 470, "5 minutes beat methods trained for hours — the hash encoding is the win", { "font-size": 16, "font-weight": 800, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp((t - i * 0.12) / 0.25, 0, 1));
            var w = (rows[i].v - base) * scale * e;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", x0 + w + 12);
            vals[i].textContent = rows[i].v.toFixed(2) + "  (" + rows[i].note + ")";
            vals[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
          }
          win.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Instant-NGP: hash the grid, shrink the MLP", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Move the scene from a huge MLP into a hashed multiresolution table — train in seconds, not hours.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();