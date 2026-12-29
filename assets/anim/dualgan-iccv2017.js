/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  /* ---- step 1: the pairing bottleneck ---- */
  step("Image translation tasks — day→night photos, sketch→photos, labels→facades — are usually learned with a conditional GAN, which needs thousands of aligned input–output pairs.",
    "DualGAN — the pairing bottleneck",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 250, "WHAT TRANSLATION WANTS", C.blue); o.push(c1);
      line(c1, 90, 185, "day photo → night photo", { "font-size": 16, fill: C.ink });
      line(c1, 90, 215, "sketch → photo", { "font-size": 16, fill: C.ink });
      line(c1, 90, 245, "semantic label → facade", { "font-size": 16, fill: C.ink });
      line(c1, 90, 275, "map → aerial view", { "font-size": 16, fill: C.ink });
      line(c1, 90, 315, "each = an image-to-image translation", { "font-size": 13, fill: C.sub });
      line(c1, 90, 338, "network maps pixels to pixels of another domain", { "font-size": 13, fill: C.sub });
      var c2 = card(g, 500, 120, 400, 250, "THE OBSTACLE: SUPERVISION", C.red); o.push(c2);
      line(c2, 530, 185, "A conditional GAN needs PAIRED data:", { "font-size": 15, fill: C.ink });
      line(c2, 530, 210, "the same scene in both domains, aligned", { "font-size": 13, fill: C.sub });
      line(c2, 530, 245, "Day/night pairs exist only as photo series —", { "font-size": 15, fill: C.ink });
      line(c2, 530, 268, "rare, small, and hard to align", { "font-size": 13, fill: C.sub });
      line(c2, 530, 303, "Sketch/facade pairs don't exist at all —", { "font-size": 15, fill: C.ink });
      line(c2, 530, 326, "collecting them costs artist-hours per image", { "font-size": 13, fill: C.sub });
      var c3 = card(g, 60, 400, 840, 82, "DUALGAN'S ANSWER", C.teal); o.push(c3);
      line(c3, 90, 448, "Collect two UNPAIRED image pools. Train GANs that invert each other — translate, translate back,", { "font-size": 14, fill: C.ink });
      line(c3, 90, 470, "and require the result to reproduce the input. The round trip is the supervision.", { "font-size": 14, fill: C.ink });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 2: the dual loop ---- */
  step("Two GAN translators share nothing but the round trip: G_A maps u→v̂, G_B maps v̂ back to û. The L1 gap ‖u−û‖ plus both critics' realism scores drive both generators.",
    "The dual loop — u → G_A → v̂ → G_B → û",
    function (g) {
      var o = [];
      var bU = S("rect", { x: 60, y: 190, width: 120, height: 70, rx: 10, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.5 }, g);
      var tU = TX(g, 120, 222, "u ∈ U", { "font-size": 18, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      var tU2 = TX(g, 120, 245, "real pool U", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var gA = S("rect", { x: 250, y: 180, width: 130, height: 90, rx: 10, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.5 }, g);
      var tA = TX(g, 315, 218, "G_A", { "font-size": 22, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var tA2 = TX(g, 315, 244, "U-Net U→V", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var tV = TX(g, 470, 222, "v̂ ∈ V", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var tV2 = TX(g, 470, 245, "translated image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var gB = S("rect", { x: 540, y: 180, width: 130, height: 90, rx: 10, fill: "rgba(192,132,252,0.10)", stroke: C.purple, "stroke-width": 1.5 }, g);
      var tB = TX(g, 605, 218, "G_B", { "font-size": 22, fill: C.purple, "text-anchor": "middle", "font-weight": 800 });
      var tB2 = TX(g, 605, 244, "U-Net V→U", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var tR = TX(g, 760, 222, "û ≈ u ?", { "font-size": 18, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var tR2 = TX(g, 760, 245, "reconstruction", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      o.push(bU, tU, tU2, gA, tA, tA2, tV, tV2, gB, tB, tB2, tR, tR2);
      o.push(arrow(g, 185, 225, 245, 225, C.dim));
      o.push(arrow(g, 385, 225, 415, 225, C.dim));
      o.push(arrow(g, 525, 225, 535, 225, C.dim));
      o.push(arrow(g, 675, 225, 700, 225, C.dim));
      var loop = arrow(g, 760, 260, 760, 330, C.orange);
      var loopBack = S("path", { d: "M 760 330 L 120 330 L 120 268", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      var loopHead = S("polygon", { points: "120,258 114,270 126,270", fill: C.orange }, g);
      var tL = TX(g, 440, 322, "round trip: minimize ‖u − û‖₁   (L1, not L2 — L2 blurs)", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      o.push(loop, loopBack, loopHead, tL);
      var dA = S("rect", { x: 250, y: 395, width: 150, height: 62, rx: 10, fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 1.5 }, g);
      var tDA = TX(g, 325, 420, "D_A", { "font-size": 17, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      var tDA2 = TX(g, 325, 442, "is v̂ real V?", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var dB = S("rect", { x: 540, y: 395, width: 150, height: 62, rx: 10, fill: "rgba(244,88,122,0.10)", stroke: C.red, "stroke-width": 1.5 }, g);
      var tDB = TX(g, 615, 420, "D_B", { "font-size": 17, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      var tDB2 = TX(g, 615, 442, "is û real U?", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      o.push(dA, tDA, tDA2, dB, tDB, tDB2);
      o.push(arrow(g, 315, 275, 325, 390, C.red));
      o.push(arrow(g, 605, 275, 615, 390, C.red));
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.026)); };
      return { update: up };
    });

  /* ---- step 3: training recipe ---- */
  step("Every ingredient is a stabilization choice: WGAN critics trained 2–4 times per generator step, weights clipped to ±c (c ∈ 0.01–0.1), RMSProp instead of Adam, λ ∈ 100–1000. One GTX Titan X, test under a second.",
    "Training recipe — the details that keep it stable",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 320, "CRITICS", C.red); o.push(c1);
      line(c1, 90, 185, "WGAN-style critics D_A, D_B", { "font-size": 15, fill: C.ink });
      line(c1, 90, 208, "70×70 PatchGAN — local realism", { "font-size": 13, fill: C.sub });
      line(c1, 90, 243, "n_critic = 2–4 critic steps", { "font-size": 15, fill: C.ink });
      line(c1, 90, 266, "per generator update", { "font-size": 13, fill: C.sub });
      line(c1, 90, 301, "weights clipped to [−c, +c]", { "font-size": 15, fill: C.ink });
      line(c1, 90, 324, "c ∈ 0.01–0.1", { "font-size": 13, fill: C.sub });
      line(c1, 90, 359, "RMSProp — Adam was", { "font-size": 15, fill: C.ink });
      line(c1, 90, 382, "unstable on this objective", { "font-size": 13, fill: C.sub });
      var c2 = card(g, 500, 120, 400, 320, "GENERATORS", C.teal); o.push(c2);
      line(c2, 530, 185, "U-Net encoders, same patch size", { "font-size": 15, fill: C.ink });
      line(c2, 530, 220, "loss = L1 reconstruction", { "font-size": 15, fill: C.ink });
      line(c2, 530, 243, "L2 blurs — L1 keeps edges sharp", { "font-size": 13, fill: C.sub });
      line(c2, 530, 278, "+ critic scores (both domains)", { "font-size": 15, fill: C.ink });
      line(c2, 530, 301, "balanced by λ ∈ 100–1000", { "font-size": 13, fill: C.sub });
      line(c2, 530, 336, "dropout noise z feeds", { "font-size": 15, fill: C.ink });
      line(c2, 530, 359, "keeps translations from", { "font-size": 13, fill: C.sub });
      line(c2, 530, 382, "collapsing to one output", { "font-size": 13, fill: C.sub });
      var c3 = card(g, 60, 452, 840, 40, "", C.orange); o.push(c3);
      line(c3, 90, 478, "Everything trained on a single GeForce GTX Titan X · at test time each model runs in well under a second.", { "font-size": 14, fill: C.ink });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.04)); };
      return { update: up };
    });

  /* ---- step 4: results ---- */
  step("Table 2: on day→night and sketch→photo, DualGAN scores 2.42 and 1.87 on the perceptual study — above the supervised conditional GAN (1.89, 1.69) and far above the unconditional GAN.",
    "Realness scores, Table 2 — higher is more real",
    function (g) {
      var o = [];
      var t1 = TX(g, 60, 150, "day → night", { "font-size": 16, fill: C.ink, "font-weight": 700 }); o.push(t1);
      var bars = [];
      bars.push(barF(g, 180, 180, 380, "DualGAN", 2.42, 3.6, C.teal, null));
      bars.push(barF(g, 180, 218, 380, "cGAN (supervised)", 1.89, 3.6, C.blue, null));
      bars.push(barF(g, 180, 256, 380, "GAN", 0.13, 3.6, C.grey, null));
      o.push(bars[0].g, bars[1].g, bars[2].g);
      var t2 = TX(g, 60, 330, "sketch → photo", { "font-size": 16, fill: C.ink, "font-weight": 700 }); o.push(t2);
      bars.push(barF(g, 180, 360, 380, "DualGAN", 1.87, 3.6, C.teal, null));
      bars.push(barF(g, 180, 398, 380, "cGAN (supervised)", 1.69, 3.6, C.blue, null));
      bars.push(barF(g, 180, 436, 380, "GAN", 1.04, 3.6, C.grey, null));
      o.push(bars[3].g, bars[4].g, bars[5].g);
      var gt = TX(g, 640, 210, "ground truth", { "font-size": 14, fill: C.sub }); o.push(gt);
      var gt2 = TX(g, 640, 232, "3.56 / 3.05 in the same", { "font-size": 13, fill: C.dim }); o.push(gt2);
      var gt3 = TX(g, 640, 250, "two tasks — humans", { "font-size": 13, fill: C.dim }); o.push(gt3);
      var gt4 = TX(g, 640, 268, "still rate reality best", { "font-size": 13, fill: C.dim }); o.push(gt4);
      var up = function (t) {
        var e = ease(t);
        for (var i = 0; i < bars.length; i++) bars[i].__set(e);
        for (var j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.06));
      };
      return { update: up };
    });

  /* ---- step 5: headline + honest limit ---- */
  step("The reconstruction error is the supervision. But translation and correspondence differ: on map→aerial, the supervised cGAN still wins pixel accuracy — 0.54 vs DualGAN's 0.27 on facades→labels.",
    "Reconstruction is the supervision — with one caveat",
    function (g) {
      var o = [];
      var h = TX(g, 480, 165, "Two unpaired pools. No labels.", { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 800 }); o.push(h);
      var h2 = TX(g, 480, 205, "Translate, translate back, compare.", { "font-size": 26, fill: C.teal, "text-anchor": "middle", "font-weight": 800 }); o.push(h2);
      var c1 = card(g, 100, 250, 760, 100, "WHAT IT BUYS", C.teal); o.push(c1);
      line(c1, 130, 305, "Supervision comes free from the round trip: day→night 2.42 vs GAN 0.13; sketch→photo 1.87 beats", { "font-size": 14, fill: C.ink });
      line(c1, 130, 328, "even the supervised cGAN's 1.69 — and the same recipe trains on any two image collections.", { "font-size": 14, fill: C.ink });
      var c2 = card(g, 100, 375, 760, 100, "WHAT IT COSTS", C.red); o.push(c2);
      line(c2, 130, 430, "Tasks that need pixel correspondence punish pure reconstruction: facades→labels accuracy", { "font-size": 14, fill: C.ink });
      line(c2, 130, 453, "0.27 (DualGAN) vs 0.54 (cGAN), and aerial→map 0.42 vs 0.70 — the pair still knows more.", { "font-size": 14, fill: C.ink });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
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
    TX(svg, 40, 54, "DualGAN: translation without pairs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two GANs that invert each other — the round trip is the supervision", { "font-size": 17, fill: C.sub });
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