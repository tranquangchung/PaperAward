/* PaperAward animation — DALL-E 2 / unCLIP (arXiv 2022), id: dalle2-arxiv2022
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 };
    var ln = S("line", a, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var ah = 9;
    S("path", {
      d: "M " + x2 + " " + y2 +
         " L " + (x2 - ah * Math.cos(ang - 0.45)) + " " + (y2 - ah * Math.sin(ang - 0.45)) +
         " L " + (x2 - ah * Math.cos(ang + 0.45)) + " " + (y2 - ah * Math.sin(ang + 0.45)) + " Z",
      fill: col || C.dim
    }, g);
    return ln;
  }

  /* Scene 1 — one model becomes two: the chain rule */
  step("One caption, two models: the prior P(z_i | y) turns text into a CLIP embedding.",
    "Chain rule: P(x | y) = P(x | z_i, y) · P(z_i | y).  Frozen CLIP defines the shared space.",
    function (g) {
      TX(g, 40, 60, "unCLIP: one model becomes two", { "font-size": 22, "font-weight": 700, fill: C.ink });
      TX(g, 40, 90, "Caption y = \"an apple being scooped by a shovel\"", { fill: C.sub, "font-size": 15 });
      var boxY = 200;
      var b1 = S("rect", { x: 50, y: boxY, width: 170, height: 74, rx: 10, fill: "#16202b", stroke: C.blue }, g);
      TX(g, 66, boxY + 32, "Frozen CLIP", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(g, 66, boxY + 54, "text encoder", { fill: C.sub, "font-size": 14 });
      var b2 = S("rect", { x: 330, y: boxY - 14, width: 230, height: 102, rx: 10, fill: "#16202b", stroke: C.purple }, g);
      TX(g, 348, boxY + 20, "Prior  (small)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(g, 348, boxY + 42, "predicts CLIP image", { fill: C.sub, "font-size": 14 });
      TX(g, 348, boxY + 60, "embedding z_i from y", { fill: C.sub, "font-size": 14 });
      var b3 = S("rect", { x: 670, y: boxY - 14, width: 240, height: 102, rx: 10, fill: "#16202b", stroke: C.teal }, g);
      TX(g, 688, boxY + 20, "Decoder  (3.5B GLIDE)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(g, 688, boxY + 42, "paints 64x64 pixels", { fill: C.sub, "font-size": 14 });
      TX(g, 688, boxY + 60, "from z_i + caption", { fill: C.sub, "font-size": 14 });
      arrow(g, 224, boxY + 37, 324, boxY + 37, C.blue);
      arrow(g, 566, boxY + 37, 664, boxY + 37, C.purple);
      var zt = S("circle", { cx: 262, cy: boxY + 37, r: 7, fill: C.blue }, g);
      var zi = S("circle", { cx: 600, cy: boxY + 37, r: 7, fill: C.purple }, g);
      TX(g, 250, boxY + 72, "z_t", { fill: C.blue, "font-size": 15, "font-weight": 700 });
      TX(g, 590, boxY + 72, "z_i", { fill: C.purple, "font-size": 15, "font-weight": 700 });
      var img = S("rect", { x: 754, y: boxY + 130, width: 74, height: 74, rx: 6, fill: "#121a23", stroke: C.line, opacity: 0 }, g);
      var rnd = mulberry32(11);
      for (var i = 0; i < 6; i++) {
        S("rect", { x: 758 + (i % 3) * 23, y: boxY + 134 + Math.floor(i / 3) * 23, width: 21, height: 21,
          fill: [C.teal, C.orange, C.blue, C.purple, C.red, "#3a4a5c"][i], opacity: 0, class: "px" }, g);
      }
      var pxs = g.querySelectorAll(".px");
      arrow(g, 790, boxY + 92, 790, boxY + 124, C.teal);
      TX(g, 40, 430, "P(x | y)  =  P(x | z_i, y) · P(z_i | y)", { fill: C.ink, "font-size": 20, "font-weight": 700 });
      TX(g, 40, 462, "Scene-level decisions happen in a cheap model; the expensive model only renders.", { fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 3, 0, 1));
          zt.setAttribute("cx", lerp(230, 324, e));
          var e2 = ease(clamp(t * 3 - 1, 0, 1));
          zi.setAttribute("cx", lerp(570, 664, e2));
          var e3 = ease(clamp(t * 3 - 2, 0, 1));
          img.setAttribute("opacity", e3);
          pxs.forEach(function (p, k) { p.setAttribute("opacity", ease(clamp(t * 3 - 2 - k * 0.08, 0, 1))); });
          b1.setAttribute("opacity", 0.4 + 0.6 * ease(clamp(t * 4, 0, 1)));
          b2.setAttribute("opacity", 0.4 + 0.6 * ease(clamp(t * 4 - 1.2, 0, 1)));
          b3.setAttribute("opacity", 0.4 + 0.6 * ease(clamp(t * 4 - 2.4, 0, 1)));
        }
      };
    });

  /* Scene 2 — the diffusion prior */
  step("Diffusion prior: a Transformer denoises the embedding z_i toward clean, in 64 DPM steps.",
    "Loss: MSE on the CLEAN embedding, not the noise.  Two samples are drawn; keep the larger z_i · z_t.",
    function (g) {
      TX(g, 40, 60, "The diffusion prior", { "font-size": 22, "font-weight": 700, fill: C.ink });
      TX(g, 40, 90, "Width 2048, 24 Transformer blocks — tiny next to the 3.5B decoder.", { fill: C.sub, "font-size": 15 });
      var rnd = mulberry32(42);
      var pts = [];
      for (var i = 0; i < 40; i++) pts.push({ a: rnd() * 6.283, r: 30 + rnd() * 95 });
      var cx = 250, cy = 270;
      var grp = S("g", {}, g);
      var dots = pts.map(function (p) {
        return S("circle", { cx: cx + p.r * Math.cos(p.a), cy: cy + p.r * Math.sin(p.a), r: 5, fill: C.purple, opacity: 0.85 }, grp);
      });
      S("circle", { cx: cx, cy: cy, r: 132, fill: "none", stroke: C.line, "stroke-dasharray": "4 6" }, g);
      var clean = S("circle", { cx: cx, cy: cy, r: 10, fill: C.teal, opacity: 0 }, g);
      TX(g, 190, 430, "noisy z_i(t)  ->  clean z_i", { fill: C.sub, "font-size": 15 });
      TX(g, 560, 160, "best-of-2 selection", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 560, 192, "sample 1:  z_i · z_t = 0.61", { fill: C.sub, "font-size": 15 });
      var s2 = TX(g, 560, 220, "sample 2:  z_i · z_t = 0.87   keep", { fill: C.teal, "font-size": 15, opacity: 0 });
      TX(g, 560, 260, "The prior only sees 1,024-dim vectors —", { fill: C.dim, "font-size": 14 });
      TX(g, 560, 282, "pixels never enter this stage.", { fill: C.dim, "font-size": 14 });
      var bar = S("rect", { x: 560, y: 320, width: 0, height: 12, rx: 6, fill: C.purple }, g);
      TX(g, 560, 356, "64 Analytic DPM steps", { fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          var e = ease(t);
          dots.forEach(function (d, k) {
            var p = pts[k];
            var r = lerp(p.r, 4 + (k % 5) * 2, e);
            var a = p.a + e * 2.0;
            d.setAttribute("cx", cx + r * Math.cos(a));
            d.setAttribute("cy", cy + r * Math.sin(a));
            d.setAttribute("fill", e > 0.7 ? C.teal : C.purple);
          });
          clean.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
          s2.setAttribute("opacity", ease(clamp(t * 2 - 1, 0, 1)));
          bar.setAttribute("width", 240 * e);
        }
      };
    });

  /* Scene 3 — GLIDE decoder conditioned on z_i */
  step("GLIDE decoder: z_i is added to the timestep embedding and appended as 4 context tokens.",
    "Classifier-free guidance: CLIP embedding dropped 10% of the time, caption 50% during training.",
    function (g) {
      TX(g, 40, 60, "Decoder: conditioned GLIDE", { "font-size": 22, "font-weight": 700, fill: C.ink });
      var bx = 330, by = 140, bw = 300, bh = 220;
      S("rect", { x: bx, y: by, width: bw, height: bh, rx: 10, fill: "#141d27", stroke: C.teal }, g);
      TX(g, bx + 20, by + 30, "U-Net  (3.5B)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var inp1 = S("rect", { x: 90, y: 180, width: 180, height: 56, rx: 8, fill: "#16202b", stroke: C.blue }, g);
      TX(g, 106, 204, "timestep embedding", { fill: C.sub, "font-size": 14 });
      TX(g, 106, 224, "+ project(z_i)", { fill: C.purple, "font-size": 14 });
      var inp2 = S("rect", { x: 90, y: 280, width: 180, height: 70, rx: 8, fill: "#16202b", stroke: C.blue }, g);
      TX(g, 106, 304, "caption tokens", { fill: C.sub, "font-size": 14 });
      TX(g, 106, 324, "+ 4 z_i tokens", { fill: C.purple, "font-size": 14 });
      arrow(g, 274, 208, bx - 6, by + 70, C.dim);
      arrow(g, 274, 315, bx - 6, by + 160, C.dim);
      var tok = [];
      for (var i = 0; i < 4; i++) tok.push(S("rect", { x: 668, y: 176 + i * 22, width: 52, height: 14, rx: 3, fill: C.purple, opacity: 0 }, g));
      arrow(g, bx + bw + 6, 250, 660, 250, C.dim);
      TX(g, 668, 158, "z_i injected", { fill: C.purple, "font-size": 14 });
      var img = S("rect", { x: 660, y: 280, width: 150, height: 150, rx: 6, fill: "#121a23", stroke: C.line }, g);
      var rnd = mulberry32(99);
      var cells = [];
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
        cells.push({ x: 660 + c * 18.75, y: 280 + r * 18.75,
          fill: [C.teal, C.orange, C.blue, C.purple, C.red, "#3a4a5c", "#243240", "#2dd4a7"][Math.floor(rnd() * 8)] });
      }
      var grid = cells.map(function (cc) {
        return S("rect", { x: cc.x, y: cc.y, width: 18.2, height: 18.2, fill: cc.fill, opacity: 0 }, g);
      });
      TX(g, 660, 452, "64x64 base, 250 strided steps", { fill: C.sub, "font-size": 15 });
      TX(g, 40, 470, "guidance scale 1.25;  variance learned per channel", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(clamp(t * 3, 0, 1));
          tok.forEach(function (tk, k) { tk.setAttribute("opacity", ease(clamp(t * 3 - 0.3 - k * 0.15, 0, 1))); });
          grid.forEach(function (rc, k) { rc.setAttribute("opacity", ease(clamp(t * 3 - 1 - (k % 64) / 100, 0, 1))); });
          inp1.setAttribute("opacity", 0.5 + 0.5 * e);
          inp2.setAttribute("opacity", 0.5 + 0.5 * ease(clamp(t * 3 - 1, 0, 1)));
        }
      };
    });

  /* Scene 4 — upsampler cascade 64 -> 256 -> 1024 */
  step("Two unconditional upsamplers grow the image: blur degradation to 256, BSR degradation to 1024.",
    "64x64 -> 256x256 in 27 DDIM steps;  256x256 -> 1024x1024 in 15 DDIM steps.  Convolution-only.",
    function (g) {
      TX(g, 40, 60, "The upsampler cascade", { "font-size": 22, "font-weight": 700, fill: C.ink });
      var sizes = [
        { x: 70, y: 200, w: 84, lab: "64", sub: "decoder output" },
        { x: 350, y: 150, w: 150, lab: "256", sub: "blur sigma 0.6, 27 steps" },
        { x: 680, y: 100, w: 230, lab: "1024", sub: "BSR, 15 steps" }
      ];
      var rnd = mulberry32(7);
      var boxes = sizes.map(function (s, k) {
        var gg = S("g", {}, g);
        S("rect", { x: s.x, y: s.y, width: s.w, height: s.w, rx: 6, fill: "#121a23", stroke: C.teal, opacity: 0.9 }, gg);
        var n = 3 + k * 3;
        for (var i = 0; i < n; i++) {
          S("circle", { cx: s.x + s.w * (0.2 + 0.6 * rnd()), cy: s.y + s.w * (0.2 + 0.6 * rnd()),
            r: s.w * 0.09, fill: [C.teal, C.orange, C.blue][i % 3], opacity: 0.5 + 0.3 * rnd() }, gg);
        }
        TX(gg, s.x, s.y + s.w + 26, s.lab + "x" + s.lab, { fill: C.ink, "font-size": 17, "font-weight": 700 });
        TX(gg, s.x, s.y + s.w + 50, s.sub, { fill: C.sub, "font-size": 14 });
        return gg;
      });
      arrow(g, 160, 242, 344, 225, C.dim);
      arrow(g, 506, 225, 674, 215, C.dim);
      TX(g, 200, 300, "27 DDIM steps", { fill: C.sub, "font-size": 14 });
      TX(g, 545, 290, "15 DDIM steps", { fill: C.sub, "font-size": 14 });
      TX(g, 40, 460, "Trained on random quarter-size crops — the model learns how real images lose detail.", { fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          boxes.forEach(function (gg, k) {
            var e = ease(clamp(t * 3 - k, 0, 1));
            gg.setAttribute("opacity", 0.25 + 0.75 * e);
            gg.setAttribute("transform", "translate(" + (1 - e) * 14 + ",0)");
          });
        }
      };
    });

  /* Scene 5 — editing: text diff + slerp */
  step("Editing is vector arithmetic: z_d = norm(z_t - z_t0) isolates what changes between captions.",
    "z_new = slerp(z_i, z_d, theta),  theta up to 0.5 — or DDIM-invert to get (z_i, x_T) for variations.",
    function (g) {
      TX(g, 40, 60, "Edit by arithmetic on embeddings", { "font-size": 22, "font-weight": 700, fill: C.ink });
      function node(x, y, col, lab, sub) {
        S("circle", { cx: x, cy: y, r: 9, fill: col }, g);
        TX(g, x + 16, y + 2, lab, { fill: C.ink, "font-size": 15, "font-weight": 700 });
        TX(g, x + 16, y + 22, sub, { fill: C.sub, "font-size": 13 });
      }
      var ox = 120, oy = 320;
      var t0 = { x: 420, y: 180 }, tt = { x: 250, y: 120 };
      S("line", { x1: ox, y1: oy, x2: t0.x, y2: t0.y, stroke: C.line, "stroke-width": 2 }, g);
      var vdir = { x: tt.x - t0.x, y: tt.y - t0.y };
      arrow(g, t0.x, t0.y, t0.x + vdir.x, t0.y + vdir.y, C.blue);
      var zt = S("circle", { cx: ox, cy: oy, r: 8, fill: C.purple }, g);
      TX(g, ox + 14, oy + 26, "z_i (generated)", { fill: C.purple, "font-size": 14 });
      node(t0.x, t0.y, C.orange, "z_t0", "\"a photo\"");
      node(tt.x, tt.y, C.blue, "z_t", "\"sunset photo\"");
      TX(g, t0.x - 30, t0.y + 62, "z_d = norm(z_t - z_t0)", { fill: C.blue, "font-size": 15, "font-weight": 700 });
      var arc = S("path", { d: "M " + ox + " " + oy + " A 220 220 0 0 1 " + (ox + 150) + " " + (oy - 160), fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-dasharray": "6 6" }, g);
      var mk = S("circle", { cx: ox, cy: oy, r: 8, fill: C.teal, opacity: 0 }, g);
      TX(g, 560, 300, "slerp(z_i, z_d, theta)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 560, 330, "moves along the sphere,", { fill: C.sub, "font-size": 14 });
      TX(g, 560, 352, "so z_new stays a valid", { fill: C.sub, "font-size": 14 });
      TX(g, 560, 374, "CLIP embedding for any theta.", { fill: C.sub, "font-size": 14 });
      TX(g, 40, 470, "Variations: re-noise with eta > 0 from the inverted (z_i, x_T) pair.", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          var e = ease(t);
          var ang = e * 1.1;
          mk.setAttribute("cx", ox + 220 * Math.sin(ang) * 0.68);
          mk.setAttribute("cy", oy - 220 * (1 - Math.cos(ang)) * 0.72);
          mk.setAttribute("opacity", e);
          arc.setAttribute("opacity", 0.3 + 0.7 * e);
        }
      };
    });

  /* Scene 6 — headline: zero-shot FID bars */
  step("Zero-shot MS-COCO 256 FID: unCLIP (diffusion prior) reaches 10.39 — best zero-shot score in Table 2.",
    "No COCO images in training.  Humans preferred unCLIP for diversity over GLIDE 70.5% of the time.",
    function (g) {
      TX(g, 40, 60, "Zero-shot FID, MS-COCO 256x256  (lower is better)", { "font-size": 22, "font-weight": 700, fill: C.ink });
      var rows = [
        ["AttnGAN", 35.49, C.dim],
        ["DM-GAN", 32.64, C.dim],
        ["DF-GAN", 21.42, C.dim],
        ["DALL-E", 28, C.dim],
        ["GLIDE", 12.24, C.blue],
        ["Make-A-Scene", 11.84, C.sub],
        ["unCLIP (AR)", 10.63, C.purple],
        ["unCLIP (diffusion)", 10.39, C.teal]
      ];
      var x0 = 260, wmax = 560, maxv = 36;
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 100 + i * 44;
        TX(g, 40, y + 20, r[0], { fill: C.sub, "font-size": 15 });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 26, rx: 4, fill: r[2] }, g));
      });
      var vals = rows.map(function (r, i) {
        return TX(g, x0 + 8, 100 + i * 44 + 19, "", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      });
      TX(g, x0, 470, "Table 2 — guidance scale 1.25 for both priors", { fill: C.dim, "font-size": 14 });
      var star = TX(g, x0 + wmax * (10.39 / maxv) + 60, 100 + 7 * 44 + 19, "state of the art", { fill: C.teal, "font-size": 15, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = ease(clamp(t * 2.2 - i * 0.09, 0, 1));
            var w = wmax * (rows[i][1] / maxv) * e;
            b.setAttribute("width", w);
            vals[i].textContent = e > 0.55 ? String(rows[i][1]) : "";
            vals[i].setAttribute("x", x0 + w + 8);
            vals[i].setAttribute("opacity", e > 0.55 ? 1 : 0);
          });
          star.setAttribute("opacity", ease(clamp(t * 2 - 1.6, 0, 1)));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;background:" + C.bg + ";" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls (HTML elements must NOT go through S() - it is SVG-namespace only) */
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px 4px 0;";
    root.appendChild(bar);
    function btn(label, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title;
      b.style.cssText = "background:#27313d;color:#eef3f8;border:0;border-radius:6px;padding:6px 12px;cursor:pointer;font-size:14px;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "Previous step");
    var bPlay = btn("Pause", "Play / pause");
    var bNext = btn("Next ▶", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:14px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer || "";
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / 4200;
      if (t >= 1.15) { t = 0; idx = (idx + 1) % scenes.length; }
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