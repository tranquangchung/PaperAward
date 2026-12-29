/* assets/anim/dit-iccv2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/dit-iccv2023.js"></script>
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  var uid = 0;
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function drawImg(g, x, y, w, h, cfg) {
    var id = "dc" + (uid++);
    var cp = S("clipPath", { id: id }, g);
    S("rect", { x: x, y: y, width: w, height: h }, cp);
    var inner = S("g", { "clip-path": "url(#" + id + ")" }, g);
    S("rect", { x: x, y: y, width: w, height: h, fill: cfg.sky }, inner);
    S("circle", { cx: x + w * 0.72, cy: y + h * 0.28, r: w * 0.1, fill: cfg.sun }, inner);
    S("polygon", { points: x + "," + (y + h) + " " + (x + 0.38 * w) + "," + (y + 0.32 * h) + " " + (x + 0.78 * w) + "," + (y + h), fill: cfg.mtn }, inner);
    S("polygon", { points: (x + 0.55 * w) + "," + (y + h) + " " + (x + 0.82 * w) + "," + (y + 0.55 * h) + " " + (x + w) + "," + (y + h), fill: cfg.mtn2 }, inner);
    S("rect", { x: x, y: y, width: w, height: h, fill: "none", stroke: C.line, rx: 4 }, g);
  }
  var IMG = { sky: "#2b4a6f", sun: "#f5a623", mtn: "#2f6d5a", mtn2: "#245548" };
  var IMGO = { sky: "#5b3a6e", sun: "#facc15", mtn: "#7a3b52", mtn2: "#5f2f43" };

  /* ============ scene 1 — compress and patchify ============ */
  step("Step 1: the VAE shrinks a 256×256×3 image to a 32×32×4 latent; patch size p cuts it into (32/p)² tokens.",
    "diffusion runs on compact latents, and the token count set by p is the compute scaling dial",
    function (g) {
      TX(g, 130, 148, "image", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      drawImg(g, 60, 160, 140, 140, IMG);
      TX(g, 130, 322, "256×256×3", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 206, 230, 244, 230, C.ink);
      S("rect", { x: 250, y: 202, width: 110, height: 56, rx: 10, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 305, 226, "VAE enc.", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 305, 246, "8× down", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 366, 230, 404, 230, C.ink);
      var i, j;
      for (i = 0; i < 16; i++) for (j = 0; j < 16; j++) {
        S("rect", { x: 410 + i * 6, y: 150 + j * 6, width: 5, height: 5, fill: "#2f4a66" }, g);
      }
      S("rect", { x: 410, y: 150, width: 96, height: 96, fill: "none", stroke: C.line }, g);
      S("rect", { x: 434, y: 198, width: 13, height: 13, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 458, 268, "32×32 latent", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 458, 288, "teal = one p×p patch", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 512, 198, 560, 198, C.ink);
      for (i = 0; i < 20; i++) {
        S("rect", { x: 566 + i * 12, y: 190, width: 9, height: 16, rx: 2, fill: i % 2 ? C.teal : "#2f6d5a" }, g);
      }
      TX(g, 566, 178, "tokens  (32/p)²", { "font-size": 15, fill: C.teal });
      TX(g, 566, 232, "p = 2  →  16×16 = 256 tokens", { "font-size": 14, fill: C.sub });
      TX(g, 566, 254, "each token: dim d = 1152 + pos-embed", { "font-size": 14, fill: C.dim });
      TX(g, 60, 350, "one fixed-resolution token sequence — the U-Net's multi-resolution pyramid never appears", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "latent size" },
        { x: 480, c: C.teal, label: "patch size p (XL/2)" },
        { x: 780, c: C.ink, label: "tokens per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.25 ? "32×32×4" : "—", e > 0.5 ? "2" : "—", e > 0.75 ? "256" : "—"]);
        }
      };
    });

  /* ============ scene 2 — adaLN-Zero conditioning ============ */
  step("Step 2: adaLN-Zero. An MLP regresses shift / scale for every layernorm plus residual scaling vectors α from t + class embeddings.",
    "the MLP is zero-initialized, so at step 0 every α = 0 and each block is exactly the identity function",
    function (g) {
      S("rect", { x: 70, y: 122, width: 130, height: 46, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 135, 151, "timestep t", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 220, y: 122, width: 130, height: 46, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 285, 151, "class c", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 202, 145, 214, 145, C.dim);
      arrow(g, 356, 145, 398, 145, C.ink);
      S("rect", { x: 404, y: 122, width: 190, height: 46, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 499, 151, "e = emb(t) + emb(c)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      arrow(g, 600, 145, 642, 145, C.ink);
      S("rect", { x: 648, y: 118, width: 240, height: 54, rx: 10, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 768, 141, "MLP → 6 vectors", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 768, 161, "zero-init  →  α = 0 at start", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var y = 250, i;
      arrow(g, 60, y + 25, 96, y + 25, C.ink);
      TX(g, 60, y - 8, "h", { "font-size": 15, fill: C.sub, "font-family": "monospace" });
      var boxes = [
        ["LN", 100, 62, C.sub], ["MSA", 182, 84, C.blue], ["+", 286, 44, C.dim],
        ["LN", 350, 62, C.sub], ["MLP", 432, 84, C.blue], ["+", 536, 44, C.dim]
      ];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        S("rect", { x: b[1], y: y, width: b[2], height: 50, rx: 8, fill: "#1b2530", stroke: C.line }, g);
        TX(g, b[1] + b[2] / 2, y + 31, b[0], { "font-size": 15, fill: b[3], "text-anchor": "middle", "font-weight": 700 });
      }
      arrow(g, 164, y + 25, 178, y + 25, C.dim);
      arrow(g, 268, y + 25, 282, y + 25, C.dim);
      arrow(g, 334, y + 25, 346, y + 25, C.dim);
      arrow(g, 414, y + 25, 428, y + 25, C.dim);
      arrow(g, 518, y + 25, 532, y + 25, C.dim);
      arrow(g, 584, y + 25, 620, y + 25, C.ink);
      TX(g, 630, y + 31, "→ next block", { "font-size": 14, fill: C.dim });
      S("path", { d: "M317 " + (y + 25) + " L317 " + (y - 26) + " L420 " + (y - 26), stroke: C.dim, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "4 4" }, g);
      arrow(g, 396, y + 25, 396, y + 62, C.teal, "5 4");
      S("path", { d: "M558 " + (y + 25) + " L558 " + (y + 62), stroke: C.teal, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4" }, g);
      S("path", { d: "M768 176 L768 " + (y + 74) + " L131 " + (y + 74) + " L131 " + (y + 54), stroke: C.teal, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4" }, g);
      arrow(g, 131, y + 62, 131, y + 54, C.teal);
      TX(g, 480, y + 96, "shift / scale into both LNs (teal dashes) · α × every ⊕", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 60, 386, "α = 0 ⇒ h + α·f(h) = h: the stack starts as identity, so 28 deep blocks train stably", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "α at initialization" },
        { x: 480, c: C.ink, label: "vectors per block" },
        { x: 780, c: C.blue, label: "blocks in DiT-XL" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "0" : "—", e > 0.55 ? "6" : "—", e > 0.8 ? "28" : "—"]);
        }
      };
    });

  /* ============ scene 3 — plain denoising stack ============ */
  step("Step 3: noisy latents flow through 28 identical adaLN-Zero blocks; a final linear emits noise mean + diagonal covariance per patch.",
    "no U-Net skip connections, no multi-resolution machinery — one token sequence end to end",
    function (g) {
      S("rect", { x: 60, y: 180, width: 150, height: 90, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 135, 214, "x_t", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      TX(g, 135, 240, "noisy latent", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 135, 258, "256 tokens", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 216, 225, 254, 225, C.ink);
      var i;
      for (i = 0; i < 24; i++) {
        S("rect", { x: 260, y: 130 + i * 5, width: 170, height: 8, rx: 2, fill: i % 4 === 0 ? "#2f6d5a" : "#232c36", stroke: C.line, "stroke-width": 0.5 }, g);
      }
      TX(g, 345, 272, "28 DiT blocks", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 345, 292, "attention + MLP", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 440, 225, 478, 225, C.ink);
      S("rect", { x: 484, y: 180, width: 190, height: 90, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 579, 212, "final linear", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 579, 236, "per patch: noise μ", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 579, 256, "+ diagonal Σ", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 680, 225, 718, 225, C.ink);
      drawImg(g, 724, 170, 120, 110, IMGO);
      TX(g, 784, 300, "256×256 out", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 356, "the diffusion loop repeats this whole pass 250 times (DDPM), each step shaving a little noise", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "identical blocks (XL)" },
        { x: 480, c: C.ink, label: "hidden dim d (XL)" },
        { x: 780, c: C.blue, label: "attention heads (XL)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "28" : "—", e > 0.55 ? "1152" : "—", e > 0.8 ? "16" : "—"]);
        }
      };
    });

  /* ============ scene 4 — classifier-free guidance, toy ============ */
  step("Step 4: classifier-free guidance on toy 3-d noise. ε∅ = [0.2, −0.1, 0.0] without class, εc = [0.6, 0.1, −0.4] with it; at s = 1.5 the guided estimate is [0.8, 0.2, −0.6].",
    "the conditional deviation is amplified 1.5× — this one knob took DiT-XL/2 from FID 9.62 to 2.27",
    function (g) {
      var i;
      S("rect", { x: 60, y: 130, width: 300, height: 250, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 210, 158, "3-d noise vectors (toy)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      S("path", { d: "M70 250 L350 250", stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
      TX(g, 66, 255, "0", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var e0 = [0.2, -0.1, 0.0], ec = [0.6, 0.1, -0.4], gBars = [];
      var cols = ["#66737f", C.blue, C.teal], labs = ["ε∅", "εc", "guided"];
      for (i = 0; i < 3; i++) {
        for (var k = 0; k < 3; k++) {
          var gx = 84 + i * 100;
          if (i === 2) { gBars.push(S("rect", { x: gx + k * 24, y: 250, width: 20, height: 0, rx: 3, fill: C.teal }, g)); continue; }
          var v = i === 0 ? e0[k] : ec[k];
          var h = Math.abs(v) * 100;
          S("rect", { x: gx + k * 24, y: v >= 0 ? 250 - h : 250, width: 20, height: h, rx: 3, fill: cols[i] }, g);
        }
        TX(g, gx + 34, 352, labs[i], { "font-size": 15, fill: cols[i], "text-anchor": "middle", "font-weight": 700 });
      }
      S("rect", { x: 400, y: 130, width: 500, height: 250, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 650, 176, "ε = ε∅ + s · (εc − ε∅)", { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      S("path", { d: "M470 225 L830 225", stroke: C.line, "stroke-width": 3 }, g);
      var ticks = [[470, "s = 1"], [650, "1.25"], [830, "1.5"]];
      for (i = 0; i < 3; i++) {
        S("path", { d: "M" + ticks[i][0] + " 219 L" + ticks[i][0] + " 231", stroke: C.dim, "stroke-width": 2 }, g);
        TX(g, ticks[i][0], 252, ticks[i][1], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var mk = S("circle", { cx: 470, cy: 225, r: 8, fill: C.teal }, g);
      TX(g, 440, 292, "s = 1     → εc = [0.6, 0.1, −0.4]", { "font-size": 15, fill: C.sub, "font-family": "monospace" });
      TX(g, 440, 318, "s = 1.25 → [0.7, 0.15, −0.5]", { "font-size": 15, fill: C.sub, "font-family": "monospace" });
      var r3 = TX(g, 440, 344, "s = 1.5  → [0.8, 0.2, −0.6]", { "font-size": 15, fill: C.teal, "font-family": "monospace", "font-weight": 700, opacity: 0 });
      TX(g, 440, 370, "3-d vectors are toy; s = 1.5 and the null pass are real", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "guidance scale s (real)" },
        { x: 480, c: C.blue, label: "network passes per step" },
        { x: 780, c: C.orange, label: "class-signal amplification" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.15) / 0.7, 0, 1)), s = lerp(1, 1.5, e), k;
          mk.setAttribute("cx", lerp(470, 830, e));
          for (k = 0; k < 3; k++) {
            var v = e0[k] + s * (ec[k] - e0[k]), h = Math.abs(v) * 100;
            gBars[k].setAttribute("y", v >= 0 ? 250 - h : 250);
            gBars[k].setAttribute("height", h);
          }
          r3.setAttribute("opacity", e > 0.95 ? 1 : 0);
          ctr.set([e > 0.9 ? "1.5" : "—", e > 0.4 ? "2" : "—", e > 0.65 ? "×1.5" : "—"]);
        }
      };
    });

  /* ============ scene 5 — sampling with two passes ============ */
  step("Step 5: each sampling step runs the network twice — once with the class, once with a null token — then extrapolates. 250 DDPM steps.",
    "training drops the class label at random, so one network serves both passes — guidance costs no extra model",
    function (g) {
      S("rect", { x: 70, y: 195, width: 130, height: 70, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 135, 224, "x_t", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      TX(g, 135, 248, "noisy latent", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 206, 215, 272, 172, C.ink);
      arrow(g, 206, 245, 272, 282, C.ink);
      S("rect", { x: 278, y: 140, width: 228, height: 56, rx: 10, fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 392, 165, "DiT(x_t, t, ∅)", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      TX(g, 392, 186, "null class → ε∅", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 278, y: 254, width: 228, height: 56, rx: 10, fill: "#1b2530", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 392, 279, "DiT(x_t, t, c)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      TX(g, 392, 300, "real class → εc", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 512, 168, 566, 172, C.blue);
      arrow(g, 512, 282, 566, 278, C.teal);
      S("rect", { x: 572, y: 152, width: 84, height: 40, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 614, 178, "ε∅", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      S("rect", { x: 572, y: 258, width: 84, height: 40, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 614, 284, "εc", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      arrow(g, 662, 172, 716, 210, C.blue);
      arrow(g, 662, 278, 716, 240, C.teal);
      S("rect", { x: 722, y: 198, width: 190, height: 56, rx: 10, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 817, 222, "ε∅ + s(εc − ε∅)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", "font-weight": 700 });
      TX(g, 817, 244, "s = 1.5", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M817 260 L817 336 L135 336 L135 318", stroke: C.teal, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "6 5" }, g);
      arrow(g, 135, 318, 135, 273, C.teal, "6 5");
      TX(g, 480, 328, "x_t−1  →  repeat ×250 steps", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 60, 392, "both passes share one set of weights — the null token is just another learned embedding", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "DDPM sampling steps" },
        { x: 480, c: C.blue, label: "network passes per step" },
        { x: 780, c: C.ink, label: "extra models to train" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "250" : "—", e > 0.55 ? "2" : "—", e > 0.8 ? "0" : "—"]);
        }
      };
    });

  /* ============ scene 6 — Table 2 results ============ */
  step("Step 6: ImageNet 256×256 (Table 2, lower FID is better). Guided DiT-XL/2 reaches 2.27 — below StyleGAN-XL's 2.30 and every U-Net diffusion model in Table 2.",
    "across 12 DiT sizes FID tracked per-sample Gflops, not parameter count — compute is the scaling law",
    function (g) {
      var rows = [
        ["ADM · U-Net, pixels", 10.94, 0],
        ["ADM-G, ADM-U", 3.94, 0],
        ["LDM-4-G · cfg 1.5", 3.60, 0],
        ["StyleGAN-XL", 2.30, 0],
        ["DiT-XL/2 · no guidance", 9.62, 0],
        ["DiT-XL/2-G · cfg 1.5", 2.27, 1]
      ];
      var X0 = 330, W = 520, i;
      function X(v) { return X0 + v / 12 * W; }
      var bars = [], vals = [];
      for (i = 0; i < rows.length; i++) {
        var y0 = 148 + i * 40, r = rows[i];
        TX(g, 60, y0 + 15, r[0], { "font-size": 14, fill: r[2] ? C.ink : C.sub, "font-weight": r[2] ? 700 : 400 });
        bars.push(S("rect", { x: X0, y: y0, width: 0, height: 20, rx: 4, fill: r[2] ? C.teal : "#3d4956" }, g));
        vals.push(TX(g, X(r[1]) + 8, y0 + 15, r[1].toFixed(2), { "font-size": 14, fill: r[2] ? C.teal : C.sub, "font-weight": 700, opacity: 0 }));
      }
      TX(g, 60, 398, "FID ↓ · ImageNet 256×256 · Table 2 (FID-50K, 250 sampling steps)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best FID (DiT-XL/2-G)" },
        { x: 480, c: C.ink, label: "Inception Score" },
        { x: 780, c: C.blue, label: "DiT-XL parameters" }
      ]);
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var f = ease(clamp((t - i2 * 0.1) / 0.3, 0, 1));
            bars[i2].setAttribute("width", (X(rows[i2][1]) - X0) * f);
            vals[i2].setAttribute("opacity", clamp((t - i2 * 0.1 - 0.28) / 0.12, 0, 1));
          }
          ctr.set([t > 0.6 ? "2.27" : "—", t > 0.78 ? "278.24" : "—", t > 0.92 ? "675M" : "—"]);
        }
      };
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
    TX(svg, 40, 54, "DiT: Diffusion with Transformers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Plain ViT blocks on VAE-latent patches, conditioned by zero-init adaLN — 2.27 FID on ImageNet 256²", { "font-size": 17, fill: C.sub });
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