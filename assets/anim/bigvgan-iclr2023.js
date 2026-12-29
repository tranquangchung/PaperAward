/* BigVGAN (Lee et al., ICLR 2023): universal GAN vocoder — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared across PaperAward anims (see best-rq-icml2022.js).
 * Usage: <script src="assets/anim/bigvgan-iclr2023.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ Scene 1: the failure — OOD aliasing ============ */
  function specPanel(g, x, y, w, h, kind, seed) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "#10161d", stroke: C.line, "stroke-width": 1 }, g);
    var rnd = mulberry32(seed), i, j, px, yy, d, op;
    if (kind === "alias") {
      for (i = 0; i < 7; i++) {
        yy = y + 8 + i * (h - 16) / 6;
        S("line", { x1: x + 6, y1: yy, x2: x + w - 6, y2: yy - h * 0.22, stroke: C.red, "stroke-width": 1.3, opacity: 0.5 }, g);
      }
      for (i = 0; i < 24; i++) {
        px = x + 8 + rnd() * (w - 26); var pyy = y + 8 + rnd() * (h - 16);
        S("line", { x1: px, y1: pyy, x2: px + 8 + rnd() * 16, y2: pyy - 4 - rnd() * 8, stroke: C.red, "stroke-width": 1.4, opacity: 0.35 + rnd() * 0.5 }, g);
      }
      return;
    }
    var col = C.teal, nh = 7;
    for (i = 0; i < nh; i++) {
      yy = y + h * 0.86 - i * (h * 0.72) / (nh - 1);
      op = 0.92 - i * 0.11;
      if (kind === "ood") {
        d = "M" + (x + 8) + " " + yy;
        for (px = x + 8; px <= x + w - 8; px += 6) d += " L" + px + " " + (yy + Math.sin((px - x) * 0.09 + i * 1.7) * 2.4);
        S("path", { d: d, stroke: col, "stroke-width": 1.8, fill: "none", opacity: op }, g);
      } else {
        S("line", { x1: x + 8, y1: yy, x2: x + w - 8, y2: yy, stroke: col, "stroke-width": 1.8, opacity: op }, g);
      }
    }
    if (kind === "ood") {
      for (i = 0; i < 60; i++) {
        S("rect", { x: x + 4 + rnd() * (w - 8), y: y + 4 + rnd() * (h - 8), width: 1.6, height: 1.6, fill: C.sub, opacity: 0.25 }, g);
      }
    }
  }
  function dArrow(g, x, y1, y2) {
    S("line", { x1: x, y1: y1, x2: x, y2: y2 - 7, stroke: C.dim, "stroke-width": 2 }, g);
    S("path", { d: "M" + x + " " + y2 + " l-5 -8 h10 z", fill: C.dim }, g);
  }

  step("The failure: GAN vocoders nail clean speech, then fold anything out-of-distribution into aliasing garbage.",
    "Same generator, same training — only the activation changed: Snake + AMP make extrapolation work.",
    function (g) {
      TX(g, 60, 128, "TRAIN · clean speech (LibriTTS)", { "font-size": 13, fill: C.dim, "letter-spacing": 1 });
      TX(g, 560, 128, "DEPLOY · the wild", { "font-size": 13, fill: C.dim, "letter-spacing": 1 });
      specPanel(g, 60, 145, 420, 190, "clean", 11);
      TX(g, 60, 366, "mel → HiFi-GAN → waveform: sounds great (MOS 4.08)", { "font-size": 15, fill: C.sub });
      TX(g, 60, 390, "in-distribution — nobody complains", { "font-size": 13.5, fill: C.dim });
      specPanel(g, 560, 145, 340, 84, "ood", 22);
      TX(g, 560, 254, "singing voice · noise · music — never in training", { "font-size": 14, fill: C.sub });
      dArrow(g, 620, 266, 292);
      dArrow(g, 820, 266, 292);
      specPanel(g, 560, 297, 160, 118, "alias", 33);
      TX(g, 560, 438, "HiFi-GAN ✗ aliasing", { "font-size": 14.5, fill: C.red, "font-weight": 700 });
      specPanel(g, 740, 297, 160, 118, "clean", 44);
      TX(g, 740, 438, "BigVGAN ✓ clean", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
      var note = TX(g, 270, 448, "Leaky ReLU has no periodic bias → OOD audio collapses", { "font-size": 14.5, fill: C.orange, "text-anchor": "middle" });
      var note2 = TX(g, 270, 470, "into folded high frequencies (aliasing)", { "font-size": 14.5, fill: C.orange, "text-anchor": "middle" });
      note.setAttribute("opacity", 0); note2.setAttribute("opacity", 0);
      return {
        update: function (e) {
          var a = clamp((e - 0.45) / 0.25, 0, 1);
          note.setAttribute("opacity", a); note2.setAttribute("opacity", a);
        }
      };
    });

  /* ============ Scene 2: Snake activation ============ */
  step("Snake: swap Leaky ReLU for identity + a tunable sin² bump — every channel learns its own frequency.",
    "f_α(x) = x + (1/α)·sin²(αx) — periodicity built into the activation, monotonicity kept for stable training.",
    function (g) {
      /* left: activation plot */
      var PX = 80, PY = 150, PW = 340, PH = 250, CY = PY + PH / 2;
      S("rect", { x: PX, y: PY, width: PW, height: PH, rx: 8, fill: "#10161d", stroke: C.line }, g);
      S("line", { x1: PX + 10, y1: CY, x2: PX + PW - 10, y2: CY, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
      /* Leaky ReLU ≈ straight dim line */
      S("line", { x1: PX + 14, y1: CY + 92, x2: PX + PW - 14, y2: CY - 92, stroke: C.dim, "stroke-width": 2.5 }, g);
      TX(g, PX + 20, CY - 66, "Leaky ReLU: nothing periodic", { "font-size": 13, fill: C.dim });
      /* Snake curve (reveal) */
      var NP = 150, i, px, fx, dSnake = "";
      var pts = [];
      for (i = 0; i < NP; i++) {
        px = 14 + i * (PW - 28) / (NP - 1);
        var u = px - PW / 2;
        fx = CY - (0.55 * u + 30 * Math.pow(Math.sin(2 * Math.PI * u / 85), 2));
        pts.push([PX + px, fx]);
      }
      var snakePath = S("path", { d: "M" + pts[0][0] + " " + pts[0][1], stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      /* bump band at bottom */
      var dB = "";
      for (i = 0; i < 90; i++) {
        px = 14 + i * (PW - 28) / 89;
        var by = CY + 96 - 26 * Math.pow(Math.sin(2 * Math.PI * px / 85), 2);
        dB += (i ? " L" : "M") + (PX + px) + " " + by;
      }
      var bumpPath = S("path", { d: dB, stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "4 4", opacity: 0 }, g);
      TX(g, PX + 16, CY + 118, "(1/α)·sin²(αx) — the bump, period 1/α", { "font-size": 12.5, fill: C.orange });
      var mono = TX(g, PX + PW - 16, PY + 24, "monotonic ✓", { "font-size": 14, fill: C.teal, "text-anchor": "end", "font-weight": 700 });
      mono.setAttribute("opacity", 0);
      /* right: per-channel frequencies */
      TX(g, 500, 140, "every channel picks its own frequency", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var chs = [{ a: "α = π/8  → period 8 samples", lam: 24, c: C.teal }, { a: "α = π/16 → period 16 samples", lam: 48, c: C.blue }, { a: "α = π/32 → period 32 samples", lam: 96, c: C.orange }];
      for (i = 0; i < 3; i++) {
        var cy0 = 185 + i * 66;
        S("rect", { x: 500, y: cy0 - 26, width: 400, height: 52, rx: 8, fill: "#10161d", stroke: C.line }, g);
        var dW = "M510 " + cy0, j;
        for (j = 0; j <= 240; j += 4) dW += " L" + (510 + j) + " " + (cy0 - 16 * Math.sin(2 * Math.PI * j / chs[i].lam));
        S("path", { d: dW, stroke: chs[i].c, "stroke-width": 2.2, fill: "none" }, g);
        TX(g, 762, cy0 + 5, chs[i].a, { "font-size": 13.5, fill: C.sub });
      }
      TX(g, 500, 404, "α ∈ ℝʰ learned per channel — the conv layer", { "font-size": 14, fill: C.sub });
      TX(g, 500, 426, "gets a real oscillator to lean on", { "font-size": 14, fill: C.sub });
      var fEq = TX(g, 480, 470, "f_α(x) = x + (1/α)·sin²(αx)", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      fEq.setAttribute("opacity", 0);
      return {
        update: function (e) {
          var n = Math.max(2, Math.floor(e * NP));
          var dd = "M" + pts[0][0] + " " + pts[0][1], k;
          for (k = 1; k < n; k++) dd += " L" + pts[k][0] + " " + pts[k][1];
          snakePath.setAttribute("d", dd);
          bumpPath.setAttribute("opacity", clamp((e - 0.5) / 0.2, 0, 1));
          mono.setAttribute("opacity", clamp((e - 0.3) / 0.2, 0, 1));
          fEq.setAttribute("opacity", clamp((e - 0.6) / 0.2, 0, 1));
        }
      };
    });  /* ============ Scene 3: AMP module ============ */
  step("AMP wraps Snake in the Nyquist trick: oscillate at double speed, band-limit, drop back to speed.",
    "AMP: up-sample 2×, Snake, windowed-sinc low-pass (Kaiser), down-sample 2× — inside EVERY residual layer.",
    function (g) {
      var nodes = [
        { x: 45, t: "x", s: "features in a residual layer" },
        { x: 197, t: "↑ 2×", s: "up-sample in time" },
        { x: 349, t: "Snake", s: "oscillate at 2× rate" },
        { x: 501, t: "LP", s: "windowed sinc (Kaiser)" },
        { x: 653, t: "↓ 2×", s: "down-sample back" }
      ];
      var i, n, cy = 168;
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        S("rect", { x: n.x, y: cy - 30, width: 105, height: 60, rx: 9, fill: i === 2 ? "#12312a" : "#10161d", stroke: i === 2 ? C.teal : C.line, "stroke-width": i === 2 ? 2 : 1 }, g);
        TX(g, n.x + 52.5, cy + 2, n.t, { "font-size": 18, fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, n.x + 52.5, cy + 52, n.s, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      }
      var arrows = [];
      for (i = 0; i < nodes.length - 1; i++) arrows.push(arrow(g, nodes[i].x + 108, cy, 40, C.dim, 2.5));
      arrow(g, 761, cy, 40, C.dim, 2.5).grow(1);
      TX(g, 826, cy + 6, "y", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 480, 262, "inside EVERY residual dilated-conv layer of the generator", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* spectrum panels */
      function specBox(x0, title) {
        TX(g, x0, 306, title, { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
        S("rect", { x: x0, y: 316, width: 350, height: 110, rx: 8, fill: "#10161d", stroke: C.line }, g);
        var nyx = x0 + 175;
        S("line", { x1: nyx, y1: 322, x2: nyx, y2: 420, stroke: C.sub, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
        TX(g, nyx + 6, 334, "Nyquist", { "font-size": 11.5, fill: C.sub });
        S("line", { x1: x0 + 10, y1: 418, x2: x0 + 340, y2: 418, stroke: C.line, "stroke-width": 1 }, g);
        return { x0: x0, nyx: nyx };
      }
      var L = specBox(60, "Snake output — before LP");
      var R = specBox(550, "after LP — band-limited");
      var j, bx, bh, redL = [], redR = [], ghost = [];
      var heights = [16, 30, 46, 62, 80, 58, 38, 26];
      for (j = 0; j < heights.length; j++) {
        bx = L.x0 + 18 + j * 40; bh = heights[j];
        if (bx + 24 < L.nyx) {
          S("rect", { x: bx, y: 418 - bh, width: 24, height: bh, fill: C.teal, opacity: 0.85 }, g);
        } else {
          redL.push(S("rect", { x: bx, y: 418 - bh, width: 24, height: bh, fill: C.red, opacity: 0 }, g));
        }
      }
      for (j = 0; j < heights.length; j++) {
        bx = R.x0 + 18 + j * 40; bh = heights[j];
        if (bx + 24 < R.nyx) {
          S("rect", { x: bx, y: 418 - bh, width: 24, height: bh, fill: C.teal, opacity: 0.85 }, g);
        } else {
          ghost.push(S("rect", { x: bx, y: 418 - bh, width: 24, height: bh, fill: "none", stroke: C.dim, "stroke-dasharray": "3 3", opacity: 0.9 }, g));
          redR.push(S("rect", { x: bx, y: 418 - bh, width: 24, height: bh, fill: C.red, opacity: 0 }, g));
        }
      }
      TX(g, 60, 452, "Snake can invent frequencies above the representable band — they would fold back as aliasing", { "font-size": 14, fill: C.sub });
      TX(g, 60, 474, "the low-pass deletes them BEFORE the down-sample: nothing out-of-band survives", { "font-size": 14, fill: C.sub });
      return {
        update: function (e) {
          var i2;
          for (i2 = 0; i2 < arrows.length; i2++) arrows[i2].grow(clamp((e - 0.05 - i2 * 0.1) / 0.12, 0, 1));
          var ge = clamp((e - 0.35) / 0.2, 0, 1);
          for (i2 = 0; i2 < redL.length; i2++) redL[i2].setAttribute("opacity", 0.85 * ge);
          var se = clamp((e - 0.6) / 0.25, 0, 1);
          for (i2 = 0; i2 < redR.length; i2++) {
            redR[i2].setAttribute("opacity", 0.85 * ge * (1 - se));
            redR[i2].setAttribute("height", heights[3 + i2] * (1 - se));
            redR[i2].setAttribute("y", 418 - heights[3 + i2] * (1 - se));
          }
        }
      };
    });

  /* ============ Scene 4: scaling + three fixes ============ */
  step("Scaling to 112M nearly kills the GAN — three hard-won fixes keep it alive; data diversity makes it universal.",
    "Scale alone kills GAN vocoders: LR, batch, and gradient clipping are what make 112M trainable.",
    function (g) {
      /* left: pipeline */
      TX(g, 50, 138, "GENERATOR (HiFi-GAN skeleton)", { "font-size": 13, fill: C.dim, "letter-spacing": 1 });
      var boxes = [
        { x: 50, t: "mel", s: "100 bands, 24 kHz" },
        { x: 190, t: "upsample 256×", s: "blocks [4,4,2,2,2,2]" },
        { x: 355, t: "resid + AMP", s: "Snake everywhere" }
      ];
      var i, n;
      for (i = 0; i < boxes.length; i++) {
        n = boxes[i];
        S("rect", { x: n.x, y: 152, width: 128, height: 54, rx: 9, fill: "#10161d", stroke: C.line }, g);
        TX(g, n.x + 64, 176, n.t, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, n.x + 64, 196, n.s, { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      }
      arrow(g, 178, 179, 14, C.dim, 2.5).grow(1);
      arrow(g, 318, 179, 37, C.dim, 2.5).grow(1);
      arrow(g, 483, 179, 14, C.dim, 2.5).grow(1);
      TX(g, 500, 185, "wav", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var parTx = TX(g, 50, 236, "14M params (BigVGAN-base)", { "font-size": 15, fill: C.sub });
      /* right: fixes */
      TX(g, 540, 138, "THREE FIXES TO KEEP 112M ALIVE", { "font-size": 13, fill: C.dim, "letter-spacing": 1 });
      var fixes = [
        ["disc losses → 0 within a few k steps", "LR 2e-4 → 1e-4"],
        ["mode collapse at scale", "batch 16 → 32"],
        ["AMP amplifies MPD grads → generator diverges", "clip global ‖g‖ to 10³"]
      ];
      var rows = [];
      for (i = 0; i < 3; i++) {
        var rg = S("g", { opacity: 0 }, g);
        var ry = 170 + i * 60;
        S("rect", { x: 540, y: ry - 22, width: 380, height: 46, rx: 8, fill: "#10161d", stroke: C.line }, rg);
        TX(rg, 552, ry - 4, "✗ " + fixes[i][0], { "font-size": 12.5, fill: C.red });
        TX(rg, 552, ry + 15, "✓ " + fixes[i][1], { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
        rows.push(rg);
      }
      /* bottom: data + config */
      S("rect", { x: 50, y: 380, width: 420, height: 64, rx: 9, fill: "#12312a", stroke: C.teal }, g);
      TX(g, 260, 406, "TRAIN ON ALL OF LIBRITTS", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 260, 428, "978 h · clean-100 + clean-360 + other-500 · diverse", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 540, 400, "1M steps · batch 32 · segment 8192 · LR 1e-4 · 8×V100", { "font-size": 14, fill: C.sub });
      TX(g, 540, 426, "tried & REJECTED: spectral normalization ✗ · augmentation ✗", { "font-size": 13.5, fill: C.orange });
      TX(g, 50, 470, "diversity of training data — not size — powers zero-shot universality (Table 5)", { "font-size": 14.5, fill: C.sub });
      return {
        update: function (e) {
          var i2;
          for (i2 = 0; i2 < 3; i2++) rows[i2].setAttribute("opacity", clamp((e - 0.15 - i2 * 0.2) / 0.15, 0, 1));
          var m = Math.round(lerp(14, 112, ease(clamp((e - 0.3) / 0.4, 0, 1))));
          parTx.textContent = m + "M params (BigVGAN" + (m > 20 ? ", channels 512 → 1536" : "-base)");
        }
      };
    });

  /* ============ Scene 5: headline results ============ */
  step("Headline: on clean speech everyone ties; zero-shot on music and unseen environments, BigVGAN pulls ahead.",
    "Objective MOS ties at 4.08–4.11 — side-by-side SMOS and OOD music expose the gap BigVGAN closes.",
    function (g) {
      function bars(x0, head, A, B, items) {
        TX(g, x0, 140, head, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        var TOP = 168, H = 232, base = TOP + H, i, v, bh, col;
        for (var t = A; t <= B + 0.001; t += 0.5) {
          var gy = base - (t - A) / (B - A) * H;
          S("line", { x1: x0, y1: gy, x2: x0 + 420, y2: gy, stroke: C.line, "stroke-width": 1 }, g);
          TX(g, x0 - 8, gy + 4, t.toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
        }
        var rects = [];
        for (i = 0; i < items.length; i++) {
          v = items[i][1];
          col = items[i][2];
          bh = Math.max(2, (v - A) / (B - A) * H);
          var bx = x0 + 14 + i * 59;
          var r0 = S("rect", { x: bx, y: base, width: 42, height: 2, fill: col, rx: 3 }, g);
          var vt = TX(g, bx + 21, base - bh - 8, v.toFixed(2), { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
          vt.setAttribute("opacity", 0);
          rects.push([r0, bh, base, vt]);
          TX(g, bx + 21, base + 18, items[i][0], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        }
        return rects;
      }
      var left = bars(60, "LibriTTS · SMOS (side-by-side vs GT)", 3.0, 4.5, [
        ["WaveRNN", 3.29, C.blue], ["WaveGlow", 3.87, C.blue], ["WaveFlow", 3.89, C.blue],
        ["HiFi-GAN", 4.15, C.blue], ["BigVGAN-b", 4.20, C.teal], ["BigVGAN", 4.26, C.teal], ["GT", 4.44, C.orange]
      ]);
      var right = bars(510, "MUSDB18-HQ music · avg SMOS (OOD)", 3.8, 4.6, [
        ["UnivNet", 3.99, C.blue], ["HiFi-GAN", 4.08, C.blue], ["BigVGAN-b", 4.20, C.teal],
        ["BigVGAN", 4.26, C.teal], ["GT", 4.57, C.orange]
      ]);
      S("rect", { x: 60, y: 436, width: 400, height: 34, rx: 8, fill: "#12312a", stroke: C.teal }, g);
      TX(g, 260, 458, "112M params · 44.72× real-time · zero-shot", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 500, y: 436, width: 420, height: 34, rx: 8, fill: "#10161d", stroke: C.line }, g);
      TX(g, 710, 458, "58% pairwise win vs an identically-trained 112M HiFi-GAN", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      function grow(rects, e) {
        for (var i = 0; i < rects.length; i++) {
          var r2 = rects[i], p = clamp((e - 0.1 - i * 0.07) / 0.5, 0, 1);
          var h2 = r2[1] * ease(p);
          r2[0].setAttribute("height", Math.max(2, h2));
          r2[0].setAttribute("y", r2[2] - h2);
          r2[3].setAttribute("opacity", p > 0.9 ? 1 : 0);
        }
      }
      return { update: function (e) { grow(left, e); grow(right, e); } };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "BigVGAN 2023: a vocoder that survives the wild", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One activation fix — Snake + AMP — plus scale and three training fixes turned HiFi-GAN into a universal vocoder.", { "font-size": 14.5, fill: C.sub });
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