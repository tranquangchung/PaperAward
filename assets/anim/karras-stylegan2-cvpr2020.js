/* karras-stylegan2-cvpr2020 — animated explainer: Analyzing and Improving the
 * Image Quality of StyleGAN (Karras et al. — CVPR 2020). PaperAward site.
 * Vanilla JS + inline SVG, no libraries. Same engine/style as the other paper
 * animations.
 * Usage: <script src="assets/anim/collins-pcfg-acl1997.js"></script>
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
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* card helper: rounded rect + title + wrapped lines */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* ================= Scene 1 - droplet artifact ================= */
  step("Step 1: AdaIN rescales every feature map to unit variance, erasing the relative magnitudes the style just added. The generator's answer: grow one huge localized spike - the droplet - which then reappears in every image from 64x64 up (Figure 1).",
    "Diagnosis 1 · Figure 1: droplet artifacts in activations and images",
    function (g) {
      TX(g, 40, 128, "One spike dominates normalization - and it becomes a droplet", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* activation maps */
      var maps = S("g", {}, g);
      var defs = S("defs", {}, maps);
      var rg = S("radialGradient", { id: "sg2drop" }, defs);
      S("stop", { offset: "0%", "stop-color": "#f4587a", "stop-opacity": 0.95 }, rg);
      S("stop", { offset: "60%", "stop-color": "#f4587a", "stop-opacity": 0.25 }, rg);
      S("stop", { offset: "100%", "stop-color": "#f4587a", "stop-opacity": 0 }, rg);
      for (var i = 0; i < 4; i++) {
        var x = 60 + i * 105;
        S("rect", { x: x, y: 155, width: 88, height: 88, rx: 4, fill: "#141a21", stroke: C.line, "stroke-width": 1 }, maps);
        for (var r = 0; r < 8; r++) for (var cix = 0; cix < 8; cix++) {
          var v = 0.06 + 0.1 * Math.abs(Math.sin(i * 7 + r * 3 + cix * 5));
          S("rect", { x: x + 2 + cix * 10.5, y: 157 + r * 10.5, width: 9.5, height: 9.5, fill: C.blue, opacity: v }, maps);
        }
      }
      var drop = S("circle", { cx: 435, cy: 199, r: 0, fill: "url(#sg2drop)" }, maps);
      TX(g, 60, 268, "activations: feature maps from 64x64 upward", { "font-size": 14, fill: C.dim });
      /* chain of causes */
      var chain = S("g", { opacity: 0 }, g);
      card(chain, 500, 145, 410, 128, C.line);
      TX(chain, 516, 172, "Instance norm: output = 0 mean, 1 std per map", { "font-size": 15, fill: C.sub });
      TX(chain, 516, 198, "-> relative magnitudes are destroyed", { "font-size": 15, fill: C.sub });
      TX(chain, 516, 224, "-> generator sneaks ONE big spike in to steer stats", { "font-size": 15, fill: C.orange });
      TX(chain, 516, 250, "-> spike survives to pixels: droplet artifact", { "font-size": 15, fill: C.red });
      var stats = S("g", { opacity: 0 }, g);
      card(stats, 60, 320, 850, 96, C.line);
      TX(stats, 80, 352, "Baseline StyleGAN, config A (Table 1)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(stats, 80, 382, "FFHQ 1024x1024:  FID 4.40   PPL 212.1   Precision 0.721   Recall 0.399", { "font-size": 16, fill: C.sub });
      TX(stats, 80, 406, "LSUN Car:  FID 3.27   PPL 1484.5   Precision 0.701   Recall 0.435", { "font-size": 16, fill: C.sub });
      return { update: function (t) {
        drop.setAttribute("r", 58 * sub(t, 0.1, 0.5));
        chain.setAttribute("opacity", sub(t, 0.35, 0.6));
        stats.setAttribute("opacity", sub(t, 0.65, 0.9));
      } };
    });

  /* ================= Scene 2 - weight demodulation ================= */
  step("Step 2: fold the style into the conv weights, then divide each kernel by its expected output std, computed analytically from the weights. Any style strength now yields the same unit response scale - the droplet loses its reason to exist (Figure 3).",
    "Diagnosis 1 fix · Eqs 1-3: weight demodulation replaces instance normalization",
    function (g) {
      TX(g, 40, 128, "Normalize the weights, not the activations", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* equations card */
      var eq = S("g", { opacity: 0 }, g);
      card(eq, 40, 150, 430, 190, C.teal);
      TX(eq, 60, 184, "Eq 1:  w' = s . w        (style scales weights)", { "font-size": 17, fill: C.ink });
      TX(eq, 60, 216, "Eq 2:  sigma = sqrt(sum of w'^2)", { "font-size": 17, fill: C.ink });
      TX(eq, 60, 248, "Eq 3:  w'' = w' / (sigma + eps)", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      TX(eq, 60, 282, "i.i.d. input assumption -> no forward pass needed", { "font-size": 14, fill: C.dim });
      TX(eq, 60, 306, "style block collapses into ONE plain conv", { "font-size": 14, fill: C.dim });
      /* bars: two styles, same demodulated kernel */
      var bars = S("g", { opacity: 0 }, g);
      TX(bars, 520, 165, "kernel w = [1, 2]", { "font-size": 15, fill: C.dim });
      function barRow(y, label, vals, col) {
        TX(bars, 520, y - 8, label, { "font-size": 15, fill: C.sub });
        for (var i = 0; i < vals.length; i++) {
          S("rect", { x: 520 + i * 60, y: y, width: 44, height: 150 * vals[i], rx: 3, fill: col, opacity: 0.85 }, bars);
          TX(bars, 520 + i * 60 + 22, y + 150 * vals[i] + 20, vals[i].toFixed(2), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        }
      }
      var l1 = S("g", { opacity: 0 }, bars);
      TX(l1, 512, 196, "s = 3:   w' = [3, 6]", { "font-size": 14, fill: C.sub });
      TX(l1, 512, 218, "sigma = sqrt(45) ~ 6.7", { "font-size": 13, fill: C.dim });
      var l2 = S("g", { opacity: 0 }, bars);
      TX(l2, 720, 196, "s = 0.1:  w' = [0.1, 0.2]", { "font-size": 14, fill: C.sub });
      TX(l2, 720, 218, "sigma ~ 0.22", { "font-size": 13, fill: C.dim });
      var l3 = S("g", { opacity: 0 }, bars);
      S("line", { x1: 508, y1: 396, x2: 668, y2: 396, stroke: C.line, "stroke-width": 1 }, l3);
      S("line", { x1: 716, y1: 396, x2: 876, y2: 396, stroke: C.line, "stroke-width": 1 }, l3);
      var dem = [0.45, 0.9];
      for (var dgi = 0; dgi < 2; dgi++)
        for (var dgi2 = 0; dgi2 < 2; dgi2++)
          S("rect", { x: (dgi ? 720 : 520) + dgi2 * 60, y: 396 - 150 * dem[dgi2], width: 44, height: 150 * dem[dgi2], rx: 3, fill: C.teal, opacity: 0.85 }, l3);
      TX(l3, 520, 244, "demodulated: w'' = w' / sigma ~ [0.45, 0.90]", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(l3, 520, 434, "identical for every style s:", { "font-size": 14, fill: C.dim });
      TX(l3, 520, 456, "unit expected output scale, no spike needed (Figure 3)", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        eq.setAttribute("opacity", sub(t, 0.05, 0.3));
        bars.setAttribute("opacity", sub(t, 0.25, 0.45));
        l1.setAttribute("opacity", sub(t, 0.4, 0.55));
        l2.setAttribute("opacity", sub(t, 0.55, 0.7));
        l3.setAttribute("opacity", sub(t, 0.7, 0.9));
      } };
    });

  /* ================= Scene 3 - PPL and path length regularization ================= */
  step("Step 3: when the discriminator punishes bad images, the generator stretches the good region and squeezes bad images into tiny, fast-changing zones. Path length regularization makes every latent direction equally sensitive - smooth paths, shape-consistent images.",
    "Diagnosis 2 · Eq 4: perceptual path length, computed lazily (Section 3.1)",
    function (g) {
      TX(g, 40, 128, "Equal steps in W should mean equal steps in pixels", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* left: squiggly vs straight */
      var lft = S("g", { opacity: 0 }, g);
      card(lft, 40, 150, 430, 170, C.red);
      TX(lft, 60, 180, "without path length reg", { "font-size": 16, "font-weight": 700, fill: C.red });
      S("path", { d: "M 70 240 C 120 200, 140 290, 190 230 S 280 210, 320 250 S 400 240, 440 235", fill: "none", stroke: C.red, "stroke-width": 2 }, lft);
      TX(lft, 60, 296, "image changes violently in some latent zones,", { "font-size": 14, fill: C.sub });
      TX(lft, 60, 316, "calmly in others  ->  broken shapes (Fig 4)", { "font-size": 14, fill: C.sub });
      var rgt = S("g", { opacity: 0 }, g);
      card(rgt, 500, 150, 420, 170, C.teal);
      TX(rgt, 520, 180, "with path length reg", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("line", { x1: 530, y1: 250, x2: 890, y2: 228, stroke: C.teal, "stroke-width": 2 }, rgt);
      S("circle", { cx: 530, cy: 250, r: 4, fill: C.teal }, rgt);
      S("circle", { cx: 890, cy: 228, r: 4, fill: C.teal }, rgt);
      TX(rgt, 520, 296, "Jacobian driven toward orthogonal:", { "font-size": 14, fill: C.sub });
      TX(rgt, 520, 316, "one latent step = one perceptual step", { "font-size": 14, fill: C.sub });
      /* equation */
      var eq = S("g", { opacity: 0 }, g);
      card(eq, 40, 340, 560, 100, C.line);
      TX(eq, 60, 372, "Eq 4:   L_pl = E[ || J_w^T y ||_2 ] - a^2", { "font-size": 17, fill: C.ink });
      TX(eq, 60, 400, "y: random Gaussian image;  a: running average of the norm", { "font-size": 14, fill: C.dim });
      TX(eq, 60, 422, "computed via  J^T y = grad_w( g(w) . y )  - no Jacobian formed", { "font-size": 14, fill: C.dim });
      var rgt2 = S("g", { opacity: 0 }, g);
      card(rgt2, 620, 340, 300, 100, C.line);
      TX(rgt2, 640, 372, "lazy: every k minibatches", { "font-size": 15, fill: C.ink });
      TX(rgt2, 640, 398, "k = 16 (D),  k = 8 (G)", { "font-size": 15, fill: C.orange });
      TX(rgt2, 640, 422, "cost cut, quality unchanged (T1-C)", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        lft.setAttribute("opacity", sub(t, 0.05, 0.3));
        rgt.setAttribute("opacity", sub(t, 0.35, 0.6));
        eq.setAttribute("opacity", sub(t, 0.6, 0.8));
        rgt2.setAttribute("opacity", sub(t, 0.8, 0.95));
      } };
    });

  /* ================= Scene 4 - goodbye progressive growing ================= */
  step("Step 4: progressive growing strands details in fixed locations - teeth stay aligned to the camera - and leaves intermediate layers full of frequencies they cannot represent. Output skips plus a residual discriminator remove the need for growing.",
    "Diagnosis 3 · Figures 6-7: fixed topology replaces faded-in resolutions",
    function (g) {
      TX(g, 40, 128, "Phase artifacts, and the architecture that removes them", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* left: mouth with stuck teeth */
      var m = S("g", { opacity: 0 }, g);
      card(m, 40, 150, 300, 180, C.red);
      TX(m, 60, 178, "progressive growing (Fig 6)", { "font-size": 15, "font-weight": 700, fill: C.red });
      S("ellipse", { cx: 190, cy: 250, rx: 100, ry: 42, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, m);
      for (var i = 0; i < 6; i++)
        S("rect", { x: 118 + i * 25, y: 216, width: 18, height: 22, rx: 3, fill: C.ink, opacity: 0.85 }, m);
      S("line", { x1: 70, y1: 240, x2: 310, y2: 240, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 5" }, m);
      TX(m, 60, 316, "teeth follow the camera, not the pose", { "font-size": 13, fill: C.sub });
      /* middle: output skip generator */
      var gen = S("g", { opacity: 0 }, g);
      card(gen, 370, 150, 260, 180, C.teal);
      TX(gen, 390, 178, "G: output skips (Fig 7b)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var res = ["1024", "512", "256"];
      for (var j = 0; j < 3; j++) {
        var bx = 400 + j * 70, sz = 34 - j * 6;
        S("rect", { x: bx, y: 210, width: 40, height: 40, rx: 4, fill: C.teal, opacity: 0.25 + 0.2 * j }, gen);
        TX(gen, bx + 20, 275, res[j], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        S("path", { d: "M " + (bx + 20) + " 255 Q " + (bx + 20) + " 300, 560 300", fill: "none", stroke: C.teal, "stroke-width": 1, opacity: 0.6 }, gen);
      }
      S("rect", { x: 545, y: 285, width: 34, height: 34, rx: 4, fill: C.teal, opacity: 0.9 }, gen);
      TX(gen, 390, 316, "sum of upsampled RGB", { "font-size": 13, fill: C.sub });
      /* right: residual D */
      var dis = S("g", { opacity: 0 }, g);
      card(dis, 660, 150, 260, 180, C.blue);
      TX(dis, 680, 178, "D: residual + input skips", { "font-size": 15, "font-weight": 700, fill: C.blue });
      for (var k = 0; k < 4; k++) {
        S("rect", { x: 690 + k * 52, y: 215 - k * 12, width: 30, height: 30 + k * 12, rx: 3, fill: C.blue, opacity: 0.3 + 0.15 * k }, dis);
      }
      S("path", { d: "M 705 235 Q 760 170 850 200", fill: "none", stroke: C.blue, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, dis);
      TX(dis, 680, 316, "helps FID; skips help PPL (Table 2)", { "font-size": 13, fill: C.sub });
      /* bottom numbers */
      var nums = S("g", { opacity: 0 }, g);
      card(nums, 40, 350, 880, 90, C.line);
      TX(nums, 60, 382, "Table 2, FFHQ (FID / PPL):   original G + D:  4.32 / 265      output-skip G + residual D:  3.31 / 125", { "font-size": 16, fill: C.sub });
      TX(nums, 60, 410, "output skips cut PPL ~2x; the residual discriminator improves FID; no fading of resolutions at all", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        m.setAttribute("opacity", sub(t, 0.05, 0.3));
        gen.setAttribute("opacity", sub(t, 0.3, 0.55));
        dis.setAttribute("opacity", sub(t, 0.55, 0.75));
        nums.setAttribute("opacity", sub(t, 0.75, 0.95));
      } };
    });

  /* ================= Scene 5 - capacity where it is used ================= */
  step("Step 5: measuring how much each resolution contributes during training reveals config E basically outputs a sharpened 512x512 image - the 1024 layers are nearly idle. Config F doubles the feature maps at high resolution so the network actually uses them.",
    "Diagnosis 3 fix · Figure 8: resolution contribution and the config F upgrade",
    function (g) {
      TX(g, 40, 128, "The high-resolution layers were nearly idle", { "font-size": 20, "font-weight": 800, fill: C.ink });
      function panel(x0, title, col, finalBands) {
        var p = S("g", {}, g);
        card(p, x0, 150, 420, 210, col);
        TX(p, x0 + 20, 178, title, { "font-size": 15, "font-weight": 700, fill: col === C.teal ? C.teal : C.orange });
        var baseY = 330, bw = 46;
        var labels = ["64", "128", "256", "512", "1024"];
        for (var i = 0; i < 5; i++) {
          var h = finalBands[i];
          var seg = S("rect", { x: x0 + 30 + i * (bw + 16), y: baseY, width: bw, height: 0, rx: 3, fill: col, opacity: 0.35 + 0.13 * i }, p);
          TX(p, x0 + 30 + i * (bw + 16) + bw / 2, baseY + 20, labels[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
          seg._h = h;
        }
        return p;
      }
      var pa = panel(40, "(a) config E: 512 does the work", C.orange, [12, 22, 45, 128, 14]);
      var pb = panel(500, "(b) config F: doubled maps, real detail", C.teal, [26, 42, 72, 108, 82]);
      var note = S("g", { opacity: 0 }, g);
      card(note, 40, 380, 880, 68, C.line);
      TX(note, 60, 408, "config F: maps doubled 64-1024; generator 25M -> 30M (+22%), discriminator 24M -> 29M (+21%)", { "font-size": 15, fill: C.sub });
      TX(note, 60, 432, "vertical axis of Fig 8: relative std contributed by each resolution as training progresses", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        var q = sub(t, 0.1, 0.6);
        var segs = pa.querySelectorAll("rect");
        for (var i = 0; i < segs.length; i++) if (segs[i]._h) {
          segs[i].setAttribute("height", segs[i]._h * q);
          segs[i].setAttribute("y", 330 - segs[i]._h * q);
        }
        var q2 = sub(t, 0.45, 0.95);
        var segs2 = pb.querySelectorAll("rect");
        for (var j = 0; j < segs2.length; j++) if (segs2[j]._h) {
          segs2[j].setAttribute("height", segs2[j]._h * q2);
          segs2[j].setAttribute("y", 330 - segs2[j]._h * q2);
        }
        note.setAttribute("opacity", sub(t, 0.8, 0.95));
      } };
    });

  /* ================= Scene 6 - headline results ================= */
  step("Step 6: the payoff (Table 1, 10 seeds). StyleGAN2 reaches FID 2.84 on FFHQ 1024x1024 and 2.32 on LSUN Car, with recall up to 0.492 / 0.514 - and projection shows generated images now re-synthesize with much lower LPIPS, which makes attribution easier (Figures 9-10).",
    "Headline results · Tables 1 and 3, Figures 9-10",
    function (g) {
      TX(g, 40, 128, "Config F vs baseline config A (Table 1)", { "font-size": 20, "font-weight": 800, fill: C.ink });
      function panel(x0, title, pairs, fmt, maxV, unit) {
        var p = S("g", {}, g);
        card(p, x0, 150, 430, 240, C.line);
        TX(p, x0 + 20, 178, title, { "font-size": 16, "font-weight": 700, fill: C.ink });
        var baseY = 350, H = 140;
        for (var i = 0; i < pairs.length; i += 2) {
          var a = pairs[i], b = pairs[i + 1];
          for (var s = 0; s < 2; s++) {
            var v = s ? b[1] : a[1];
            var x = x0 + 40 + (i / 2) * 200 + s * 56;
            var h = H * v / maxV;
            var r = S("rect", { x: x, y: baseY, width: 40, height: 0, rx: 3, fill: s ? C.teal : C.grey }, p);
            r._h = h; r._v = v;
            var tx = TX(p, x + 20, baseY - 8, fmt(v) + unit, { "font-size": 13, fill: s ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
            tx._bar = r;
          }
          TX(p, x0 + 88 + (i / 2) * 200, baseY + 24, (i === 0 ? "FFHQ" : "LSUN Car"), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        }
        S("line", { x1: x0 + 24, y1: baseY, x2: x0 + 406, y2: baseY, stroke: C.line, "stroke-width": 1 }, p);
        return p;
      }
      var p1 = panel(40, "FID (lower better)", [["A", 4.40], ["F", 2.84], ["A", 3.27], ["F", 2.32]], function (v) { return v.toFixed(2); }, 5, "");
      var p2 = panel(490, "Recall (higher better)", [["A", 0.399], ["F", 0.492], ["A", 0.435], ["F", 0.514]], function (v) { return v.toFixed(3); }, 0.6, "");
      var note = S("g", { opacity: 0 }, g);
      card(note, 40, 410, 880, 66, C.line);
      TX(note, 60, 438, "PPL falls too: FFHQ 212.1 -> 145.0, LSUN Car 1484.5 -> 415.5 (Table 1); across LSUN scenes 52-76% lower (Table 3)", { "font-size": 15, fill: C.sub });
      TX(note, 60, 462, "grey = baseline A, teal = StyleGAN2 F · 10 seeds, lowest-FID snapshot per run", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        var q = sub(t, 0.05, 0.6);
        [p1, p2].forEach(function (p) {
          var rects = p.querySelectorAll("rect");
          for (var i = 0; i < rects.length; i++) if (rects[i]._h !== undefined) {
            var h = rects[i]._h * q;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", 350 - h);
          }
          var txs = p.querySelectorAll("text");
          for (var j = 0; j < txs.length; j++) if (txs[j]._bar) {
            txs[j].setAttribute("opacity", rects[0] && txs[j]._bar._h ? q : 0);
            txs[j].setAttribute("y", 350 - txs[j]._bar._h * q - 8);
          }
        });
        note.setAttribute("opacity", sub(t, 0.7, 0.95));
      } };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Analyzing and Improving the Image Quality of StyleGAN", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Karras et al. — CVPR 2020 · NVIDIA · arXiv 1912.04958", { "font-size": 17, fill: C.sub });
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