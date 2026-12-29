/* Marigold (CVPR 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/marigold-cvpr2024.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* depth colormap: far = blue/violet, near = red (like the paper's figures) */
  var RAMP = [
    [0.00, [76, 63, 158]], [0.35, [45, 212, 167]],
    [0.70, [250, 204, 21]], [1.00, [244, 88, 122]]
  ];
  function ramp(v) {
    v = clamp(v, 0, 1);
    for (var i = 1; i < RAMP.length; i++) {
      if (v <= RAMP[i][0]) {
        var t = (v - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0]);
        var a = RAMP[i - 1][1], b = RAMP[i][1];
        return "rgb(" + Math.round(lerp(a[0], b[0], t)) + "," +
          Math.round(lerp(a[1], b[1], t)) + "," + Math.round(lerp(a[2], b[2], t)) + ")";
      }
    }
    return "rgb(244,88,122)";
  }

  /* latent grid: 8x8 cells colored by fn(i, j) ∈ [0,1] */
  function latentGrid(parent, x, y, size, fn, attrs) {
    var g = S("g", attrs, parent), cells = [], n = 8, cw = size / n, i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++)
      cells.push(S("rect", {
        x: x + j * cw, y: y + i * cw, width: cw - 1.2, height: cw - 1.2,
        rx: 2, fill: ramp(fn(j / (n - 1), i / (n - 1)))
      }, g));
    return { g: g, cells: cells, cw: cw, size: size };
  }
  function box(parent, x, y, w, h, label, sub, color) {
    S("rect", {
      x: x, y: y, width: w, height: h, rx: 10,
      fill: "#141b23", stroke: color || C.line, "stroke-width": 1.5
    }, parent);
    TX(parent, x + w / 2, y + (sub ? h / 2 - 4 : h / 2 + 5), label, {
      "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle"
    });
    if (sub) TX(parent, x + w / 2, y + h / 2 + 16, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  }
  function arrow(parent, x1, y1, x2, y2, color, dash) {
    var a = { stroke: color || C.dim, "stroke-width": 2, fill: "none" };
    if (dash) a["stroke-dasharray"] = dash;
    S("line", a, parent);
    var last = parent.lastChild;
    last.setAttribute("x1", x1); last.setAttribute("y1", y1);
    last.setAttribute("x2", x2); last.setAttribute("y2", y2);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(ang - 0.4)) + " " + (y2 - 9 * Math.sin(ang - 0.4)) +
        " L " + (x2 - 9 * Math.cos(ang + 0.4)) + " " + (y2 - 9 * Math.sin(ang + 0.4)) + " Z",
      fill: color || C.dim
    }, parent);
    return last;
  }
  function hbars(parent, defs, x, w, y0, rowH, maxV, colr, fmtV) {
    /* horizontal bars for average-rank style comparisons; defs: [{label, v}] */
    var bars = [], i, d;
    for (i = 0; i < defs.length; i++) {
      d = defs[i];
      TX(parent, x - 10, y0 + i * rowH + 15, d.label, {
        "font-size": 15, fill: d.hi ? C.ink : C.sub, "text-anchor": "end",
        "font-weight": d.hi ? 800 : 400
      });
      bars.push(S("rect", {
        x: x, y: y0 + i * rowH, width: 1, height: rowH - 10, rx: 4,
        fill: d.hi ? C.teal : "#33414f"
      }, parent));
    }
    return {
      set: function (t) {
        for (var i = 0; i < defs.length; i++) {
          var bw = ease(clamp(t * 1.6 - defs[i].delay, 0, 1)) * (w * defs[i].v / maxV);
          bars[i].setAttribute("width", Math.max(1, bw));
        }
      }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var FOOT = "Ke et al., Marigold (CVPR 2024)";

  /* ============ scene 1 — one frozen VAE for image and depth ============ */
  step("Same frozen VAE encodes both the RGB image x and the depth map d into latents.",
    FOOT + " · §3.2: latent diffusion on Stable Diffusion, VAE untouched.",
    function (g) {
      TX(g, 60, 150, "image x (RGB)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var pic = S("g", null, g);
      S("rect", { x: 60, y: 162, width: 150, height: 96, rx: 6, fill: "#1c2733", stroke: C.line }, pic);
      S("rect", { x: 60, y: 162, width: 150, height: 40, rx: 6, fill: "#2a4a66" }, pic);
      S("rect", { x: 60, y: 200, width: 150, height: 58, fill: "#3d5a43" }, pic);
      S("circle", { cx: 105, cy: 182, r: 12, fill: C.orange, opacity: 0.9 }, pic);
      S("path", { d: "M 96 258 L 135 210 L 168 258 Z", fill: "#5a7a5f" }, pic);
      S("path", { d: "M 140 258 L 175 222 L 210 258 Z", fill: "#4a6a4f" }, pic);

      TX(g, 60, 320, "depth d (3 channels)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var dm = S("g", null, g);
      var i, j;
      for (i = 0; i < 6; i++) for (j = 0; j < 10; j++)
        S("rect", {
          x: 60 + j * 15, y: 332 + i * 14, width: 14, height: 13, rx: 2,
          fill: ramp(1 - (i / 6) * 0.9 - 0.05 * Math.sin(j))
        }, dm);

      box(g, 350, 180, 200, 74, "Stable Diffusion VAE", "encoder frozen — never fine-tuned", C.blue);
      var flow1 = arrow(g, 218, 210, 342, 210, C.blue);
      var flow2 = arrow(g, 218, 374, 342, 250, C.blue);

      var lat1 = latentGrid(g, 660, 150, 84, function (u, v) { return 0.55 + 0.3 * u; });
      var lat2 = latentGrid(g, 660, 268, 84, function (u, v) { return 0.85 - 0.7 * v; });
      var flow3 = arrow(g, 558, 210, 646, 190, C.teal);
      var flow4 = arrow(g, 558, 245, 646, 308, C.teal);
      TX(g, 762, 190, "latent z(x)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 762, 308, "latent z(d)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 762, 332, "4×8×8 each — the same", { "font-size": 13, fill: C.dim });
      TX(g, 762, 350, "compact code as images", { "font-size": 13, fill: C.dim });

      TX(g, 60, 460, "No new encoder: diffusion models already store rich visual knowledge — Marigold only re-uses it.",
        { "font-size": 15, fill: C.sub });

      return {
        update: function (t) {
          var f = ease(clamp(t * 2, 0, 1));
          flow1.setAttribute("opacity", f); flow2.setAttribute("opacity", f);
          flow3.setAttribute("opacity", f); flow4.setAttribute("opacity", f);
          var c1 = Math.floor(f * 64), c2 = Math.floor(f * 64);
          for (var k = 0; k < 64; k++) {
            lat1.cells[k].setAttribute("opacity", k < c1 ? 1 : 0.12);
            lat2.cells[k].setAttribute("opacity", k < c2 ? 1 : 0.12);
          }
        }
      };
    });

  /* ============ scene 2 — concatenate latents, fine-tune only the U-Net ============ */
  step("Conditioning = concatenation: noisy depth latent + image latent feed the U-Net together.",
    FOOT + " · §3.2: first U-Net layer widened, new weights initialized to old ÷ 2.",
    function (g) {
      /* two latent blocks stacking into one wide input */
      var latD = latentGrid(g, 90, 150, 72, function (u, v) { return 0.8 - 0.6 * v; });
      var latX = latentGrid(g, 90, 236, 72, function (u, v) { return 0.5 + 0.3 * u; });
      TX(g, 190, 182, "noisy depth z\u1D57(d)", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(g, 190, 220, "4 channels", { "font-size": 13, fill: C.dim });
      TX(g, 190, 268, "image z(x)", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      TX(g, 190, 306, "4 channels", { "font-size": 13, fill: C.dim });

      var wide = S("rect", {
        x: 300, y: 168, width: 96, height: 128, rx: 8,
        fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4"
      }, g);
      TX(g, 348, 330, "concat → 8 ch", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var join = arrow(g, 285, 232, 294, 232, C.teal);

      /* U-Net as a stack of blocks, first layer highlighted */
      var ux = 470, uy = 150, bw = 46, bh = 22, gap = 4;
      var un = S("g", null, g);
      TX(g, ux + bw * 3 + gap * 3, 138, "U-Net (fine-tuned)", {
        "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle"
      });
      var blocks = [], k;
      for (k = 0; k < 7; k++)
        blocks.push(S("rect", {
          x: ux + k * (bw + gap), y: uy + Math.abs(k - 3) * 8, width: bw, height: bh, rx: 5,
          fill: k === 0 ? C.orange : "#33414f",
          stroke: k === 0 ? C.orange : C.line, "stroke-width": 1.5
        }, un));
      TX(g, ux + 23, uy + 108, "1st layer:", { "font-size": 13, fill: C.orange, "font-weight": 700, "text-anchor": "middle" });
      TX(g, ux + 23, uy + 126, "4→8 in-ch", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      arrow(g, 404, 232, 462, 172, C.teal);
      TX(g, ux + 340, uy + 30, "text prompt: OFF", { "font-size": 14, fill: C.dim });
      TX(g, ux + 340, uy + 52, "objective: v-prediction", { "font-size": 14, fill: C.dim });
      TX(g, ux + 340, uy + 74, "fine-tune: whole U-Net", { "font-size": 14, fill: C.dim });
      TX(g, ux + 340, uy + 96, "VAE stays frozen", { "font-size": 14, fill: C.dim });

      TX(g, 90, 420, "Trick from SD-ControlNet-style models: widen the first layer instead of adding a new encoder —",
        { "font-size": 15, fill: C.sub });
      TX(g, 90, 442, "new weights = old weights ÷ 2, so the model starts as the original generator and learns depth on top.",
        { "font-size": 15, fill: C.sub });

      return {
        update: function (t) {
          var f = ease(clamp(t * 1.6, 0, 1));
          join.setAttribute("opacity", f);
          wide.setAttribute("opacity", f);
          wide.setAttribute("stroke-dashoffset", -t * 40);
          var pulse = 0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * 3));
          blocks[0].setAttribute("fill", t > 0.45 ? C.orange : "#33414f");
          blocks[0].setAttribute("opacity", t > 0.45 ? pulse : 1);
        }
      };
    });

  /* ============ scene 3 — synthetic-only training + annealed multi-res noise ============ */
  step("Trained on ~74K synthetic pairs only — and noise that shrinks from coarse to fine.",
    FOOT + " · Table 2: annealed noise 7.7 → 5.6 AbsRel.",
    function (g) {
      /* data columns */
      var r = mulberry32(7);
      TX(g, 90, 148, "training data (all synthetic)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var d1 = S("rect", { x: 90, y: 164, width: 150, height: 26, rx: 5, fill: C.teal }, g);
      TX(g, 250, 183, "Hypersim 54K", { "font-size": 14, fill: C.sub });
      var d2 = S("rect", { x: 90, y: 200, width: 56, height: 26, rx: 5, fill: C.blue }, g);
      TX(g, 156, 219, "Virtual KITTI 20K", { "font-size": 14, fill: C.sub });
      TX(g, 90, 256, "74K pairs · 18K iters · batch 32 · Adam 3e-5", { "font-size": 13, fill: C.dim });
      TX(g, 90, 276, "≈ 2.5 days on a single RTX 4090 — zero real depth", { "font-size": 13, fill: C.dim });

      /* noise textures: coarse blobs at top → fine grain at bottom */
      TX(g, 470, 148, "annealed noise schedule", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var tiles = [
        { x: 470, y: 164, lab: "t = T", scale: 16 },
        { x: 620, y: 164, lab: "mid", scale: 7 },
        { x: 770, y: 164, lab: "t = 0", scale: 3 }
      ];
      var tileCells = [], k, i, j;
      for (k = 0; k < tiles.length; k++) {
        S("rect", { x: tiles[k].x, y: tiles[k].y, width: 120, height: 96, rx: 6, fill: "#141b23", stroke: C.line }, g);
        TX(g, tiles[k].x + 60, tiles[k].y + 116, tiles[k].lab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        for (i = 0; i < 120 / tiles[k].scale; i++) for (j = 0; j < 96 / tiles[k].scale; j++)
          tileCells.push({
            n: S("rect", {
              x: tiles[k].x + j * tiles[k].scale, y: tiles[k].y + i * tiles[k].scale,
              width: tiles[k].scale - 1, height: tiles[k].scale - 1,
              fill: r() > 0.5 ? "#3d4c5c" : "#243040"
            }, g),
            k: k
          });
      }
      arrow(g, 598, 212, 612, 212, C.orange);
      arrow(g, 748, 212, 762, 212, C.orange);
      TX(g, 470, 306, "Superimposed multi-scale Gaussian noise; the schedule interpolates", { "font-size": 13, fill: C.dim });
      TX(g, 470, 324, "from multi-res at t=T down to plain Gaussian at t=0.", { "font-size": 13, fill: C.dim });

      /* ablation bars: NYUv2 AbsRel */
      TX(g, 90, 360, "NYUv2 AbsRel (%) — noise ablation (Table 2)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var vals = [7.7, 5.8, 5.6], labs = ["plain", "+ multi-res", "+ annealed"], bars = [], b;
      for (b = 0; b < 3; b++) {
        bars.push(S("rect", {
          x: 100 + b * 130, y: 452, width: 92, height: 1, rx: 4,
          fill: b === 2 ? C.teal : "#33414f"
        }, g));
        TX(g, 146 + b * 130, 472, labs[b], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var bigTx = TX(g, 560, 452, "", { "font-size": 34, "font-weight": 800, fill: C.teal });

      return {
        update: function (t) {
          var f = ease(clamp(t * 1.8, 0, 1));
          d1.setAttribute("width", 150 * f); d2.setAttribute("width", 56 * f);
          for (var i = 0; i < tileCells.length; i++)
            tileCells[i].n.setAttribute("opacity", clamp(t * 3 - tileCells[i].k * 0.7, 0.15, 1));
          for (b = 0; b < 3; b++) {
            var h = ease(clamp(t * 2 - b * 0.35, 0, 1)) * (vals[b] / 8) * 70;
            bars[b].setAttribute("y", 452 - h); bars[b].setAttribute("height", Math.max(1, h));
          }
          bigTx.textContent = t > 0.6 ? "−27% AbsRel" : "";
        }
      };
    });

  /* ============ scene 4 — inference: 50 DDIM steps, zero-shot ============ */
  step("At test time: start from pure noise, denoise 50 DDIM steps — the image is the only input.",
    FOOT + " · Fig 7: saturates after ~10 steps; 50 used. Zero real depth.",
    function (g) {
      var r = mulberry32(31), i;
      TX(g, 90, 150, "depth latent, refined step by step", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var n = 10, sz = 200, cw = sz / n;
      var cells = [];
      for (i = 0; i < n * n; i++)
        cells.push(S("rect", {
          x: 90 + (i % n) * cw, y: 164 + Math.floor(i / n) * cw, width: cw - 1.5, height: cw - 1.5,
          rx: 2, fill: "#3d4c5c"
        }, g));
      /* target latent: smooth vertical gradient + bump */
      var target = [];
      for (i = 0; i < n * n; i++) {
        var u = (i % n) / (n - 1), v = Math.floor(i / n) / (n - 1);
        target.push(0.85 - 0.65 * v + 0.18 * Math.exp(-Math.pow((u - 0.5) * 3, 2)) * v);
      }
      var noiseCols = [];
      for (i = 0; i < n * n; i++) noiseCols.push(r());

      var stepTx = TX(g, 340, 200, "", { "font-size": 40, "font-weight": 800, fill: C.orange });
      TX(g, 340, 228, "DDIM step", { "font-size": 15, fill: C.dim });
      var prog = S("rect", { x: 340, y: 248, width: 0, height: 12, rx: 5, fill: C.teal }, g);
      S("rect", { x: 340, y: 248, width: 220, height: 12, rx: 5, fill: "none", stroke: C.line }, g);
      TX(g, 340, 286, "of 50", { "font-size": 13, fill: C.dim });

      box(g, 600, 164, 170, 66, "fine-tuned U-Net", "input: [z\u1D57(d), z(x)]", C.orange);
      var feed = arrow(g, 600, 240, 420, 300, C.orange, "5 4");
      TX(g, 600, 258, "image latent re-concatenated", { "font-size": 13, fill: C.dim });
      TX(g, 600, 276, "on every iteration", { "font-size": 13, fill: C.dim });
      arrow(g, 310, 320, 380, 380, C.teal);
      var latFin = latentGrid(g, 400, 360, 64, function (u, v) { return 0.85 - 0.65 * v; });
      TX(g, 480, 392, "→ VAE decode once →", { "font-size": 14, fill: C.sub });
      TX(g, 480, 412, "average 3 channels → depth d\u0302", { "font-size": 14, fill: C.sub });

      TX(g, 90, 460, "One forward pass costs 50 U-Net runs — that is the price of repurposing a generative model.",
        { "font-size": 15, fill: C.sub });

      return {
        update: function (t) {
          var s = Math.round(ease(clamp(t * 1.15, 0, 1)) * 50);
          stepTx.textContent = s + " / 50";
          prog.setAttribute("width", 220 * (s / 50));
          for (var i = 0; i < n * n; i++) {
            var f = ease(clamp(t * 1.15 - (1 - target[i]) * 0.25, 0, 1));
            cells[i].setAttribute("fill", f < 0.5 ? "#3d4c5c" : ramp(target[i]));
            cells[i].setAttribute("opacity", 0.35 + 0.65 * f);
          }
          feed.setAttribute("stroke-dashoffset", -t * 60);
          for (var k = 0; k < 64; k++)
            latFin.cells[k].setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
        }
      };
    });

  /* ============ scene 5 — test-time ensembling: align, then median ============ */
  step("Cheap upgrade: 10 predictions per photo, aligned by scale & shift, merged by pixel-wise median.",
    FOOT + " · §3.4/Fig 6: 6.0 → 5.5 AbsRel; gains flatten past 10 runs.",
    function (g) {
      TX(g, 90, 148, "each prediction has its own scale & offset", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var r = mulberry32(19), N = 10, i, k;
      var profs = [], med = [];
      for (k = 0; k < N; k++) {
        var s = 0.7 + 0.6 * r(), tt = (r() - 0.5) * 0.5, row = [];
        for (i = 0; i <= 40; i++) {
          var u = i / 40;
          row.push(clamp(s * (0.75 - 0.5 * Math.sin(Math.PI * u)) + tt + 0.12 * Math.sin(u * 9 + k), 0.05, 0.98));
        }
        profs.push(row);
      }
      for (i = 0; i <= 40; i++) {
        var col = [];
        for (k = 0; k < N; k++) col.push(profs[k][i]);
        col.sort(function (a, b) { return a - b; });
        med.push(col[N / 2]);
      }
      var x0 = 90, w = 380, y0 = 170, hh = 130;
      S("rect", { x: x0 - 8, y: y0 - 8, width: w + 16, height: hh + 46, rx: 8, fill: "#10161d", stroke: C.line }, g);
      var lines = [], cols = [];
      for (k = 0; k < N; k++) {
        cols.push(S("polyline", {
          fill: "none", stroke: UNITS[k % UNITS.length], "stroke-width": 1.6, opacity: 0.75, points: ""
        }, g));
      }
      var medLn = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3.5, points: "" }, g);
      TX(g, x0, y0 + hh + 30, "pixel column profile", { "font-size": 13, fill: C.dim });

      var labT = TX(g, 520, 186, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var labS = TX(g, 520, 210, "", { "font-size": 13, fill: C.dim });
      var labA = TX(g, 520, 234, "", { "font-size": 13, fill: C.dim });

      TX(g, 520, 300, "NYUv2 AbsRel (%):", { "font-size": 15, fill: C.sub });
      var v1 = TX(g, 520, 348, "6.0", { "font-size": 34, "font-weight": 800, fill: C.sub });
      arrow(g, 600, 336, 660, 336, C.teal);
      var v2 = TX(g, 672, 348, "5.5", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g, 520, 376, "single prediction → 10-pred ensemble", { "font-size": 13, fill: C.dim });

      TX(g, 90, 440, "Alignment: iteratively fit d\u2032 = s·d + t to minimize pairwise distances,", { "font-size": 15, fill: C.sub });
      TX(g, 90, 462, "then take the per-pixel median — robust to any single failed denoising run.", { "font-size": 15, fill: C.sub });

      return {
        update: function (t) {
          var f = ease(clamp(t * 1.7, 0, 1));
          for (k = 0; k < N; k++) {
            var pts = [];
            for (i = 0; i <= 40; i++) {
              var u = i / 40;
              var spread = (0.12 + 0.88 * (1 - f)) * (profs[k][i] - med[i]);
              pts.push((x0 + u * w) + "," + (y0 + (med[i] + spread) * hh));
            }
            cols[k].setAttribute("points", pts.join(" "));
            cols[k].setAttribute("opacity", 0.2 + 0.55 * (1 - f * 0.6));
          }
          var mpts = [];
          for (i = 0; i <= 40; i++) mpts.push((x0 + (i / 40) * w) + "," + (y0 + med[i] * hh));
          medLn.setAttribute("points", mpts.join(" "));
          medLn.setAttribute("opacity", f);
          labT.textContent = f < 0.33 ? "10 raw predictions" : f < 0.72 ? "align: d\u2032 = s·d + t" : "median merge";
          labS.textContent = f < 0.72 ? "scales/offsets differ per run" : "scale & offset removed";
          labA.textContent = f < 0.33 ? "" : f < 0.72 ? "iterative pairwise fitting" : "outliers cancelled out";
          v1.setAttribute("opacity", f < 0.5 ? 1 : 0.45);
          v2.setAttribute("opacity", clamp(f * 2 - 0.8, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: zero-shot SOTA on five datasets ============ */
  step("Result: zero-shot state of the art — best average rank across 5 datasets, unseen domains.",
    FOOT + " · Table 1: avg rank 1.4 vs HDN 3.2. NYUv2 5.5 / 96.4.",
    function (g) {
      TX(g, 60, 148, "Average rank across NYUv2 · KITTI · ETH3D · ScanNet · DIODE  (lower = better)",
        { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var defs = [
        { label: "Marigold", v: 1.4, hi: true, delay: 0 },
        { label: "HDN", v: 3.2, delay: 0.08 },
        { label: "DPT", v: 3.9, delay: 0.16 },
        { label: "Omnidata", v: 4.8, delay: 0.24 },
        { label: "LeReS", v: 5.2, delay: 0.32 },
        { label: "MiDaS", v: 7.3, delay: 0.4 },
        { label: "DiverseDepth", v: 7.6, delay: 0.48 }
      ];
      var bars = hbars(g, defs, 240, 480, 170, 38, 8, C.teal);
      var valTx = [];
      for (var i = 0; i < defs.length; i++)
        valTx.push(TX(g, 740, 185 + i * 38, "", { "font-size": 16, "font-weight": 700, fill: defs[i].hi ? C.teal : C.dim }));

      TX(g, 60, 448, "Fine-tuned on 74K synthetic images — then beats supervised, domain-specific models on real ones.",
        { "font-size": 15, fill: C.sub });
      var big = TX(g, 60, 486, "", { "font-size": 22, "font-weight": 800, fill: C.teal });

      return {
        update: function (t) {
          bars.set(t);
          for (var i = 0; i < defs.length; i++)
            valTx[i].textContent = (ease(clamp(t * 1.6 - defs[i].delay, 0, 1)) * defs[i].v).toFixed(1);
          big.textContent = t > 0.75 ? "Zero-shot, no fine-tuning on any test dataset" : "";
        }
      };
    });

  /* ---------- runtime ---------- */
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
    TX(svg, 40, 54, "From image generator to depth sensor", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fine-tune Stable Diffusion's U-Net on synthetic depth, then denoise any photo — zero-shot.",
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