/* SDXL (arXiv 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
(function () {
  "use strict";

  /* ---- Scene 1: the two-stage pipeline ---- */
  step("SDXL in one line: two text encoders steer a 2.6B UNet that writes 128x128 latents; a refiner polishes them.",
    "Pipeline after Fig. 1 (right); all stages share one autoencoder",
    function (g) {
      function box(p, x, y, w, h, l1, l2, col) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.bg, stroke: col, "stroke-width": 1.5 }, p);
        TX(p, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 5), l1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(p, x + w / 2, y + h / 2 + 16, l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      function arrow(p, x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.dim, "stroke-width": 2 }, p);
        S("polygon", { points: (x2 - 5) + "," + (y2 - 6) + " " + (x2 + 5) + "," + (y2 - 6) + " " + x2 + "," + (y2 + 2), fill: C.dim }, p);
      }
      var g1 = S("g", { opacity: 0 }, g), g2 = S("g", { opacity: 0 }, g), g3 = S("g", { opacity: 0 }, g), g4 = S("g", { opacity: 0 }, g);
      box(g1, 40, 140, 140, 62, "Prompt", "text input", C.line);
      box(g2, 220, 140, 180, 62, "Text encoders", "CLIP-L + bigG, 817M", C.blue);
      arrow(g2, 180, 171, 218, 171);
      box(g3, 440, 140, 170, 62, "Base UNet", "2.6B, ctx 2048", C.teal);
      box(g3, 440, 260, 170, 56, "Cond. vectors", "size + crop + aspect ratio", C.blue);
      arrow(g3, 525, 260, 525, 204); arrow(g3, 400, 171, 438, 171);
      box(g4, 650, 140, 140, 62, "Refiner", "first 200 scales", C.orange);
      box(g4, 830, 140, 90, 62, "VAE dec", "1024 sq px", C.line);
      arrow(g4, 610, 171, 648, 171); arrow(g4, 790, 171, 828, 171);
      var note = TX(g, 40, 350, "Base latents are 128x128; the refiner re-noises and re-denoises them with the same prompt (SDEdit).", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 40, 374, "One shared VAE turns refined latents into the 1024x1024 image.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.ink, label: "UNet parameters" },
        { x: 480, c: C.blue, label: "text encoder params" },
        { x: 760, c: C.teal, label: "output pixels" }
      ]);
      return {
        update: function (t) {
          g1.setAttribute("opacity", ease(clamp(t * 4, 0, 1)));
          g2.setAttribute("opacity", ease(clamp(t * 4 - 0.8, 0, 1)));
          g3.setAttribute("opacity", ease(clamp(t * 4 - 1.6, 0, 1)));
          g4.setAttribute("opacity", ease(clamp(t * 4 - 2.4, 0, 1)));
          note.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          note2.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          cnt.set(["2.6B", "817M", "1024²"]);
        }
      };
    });

  /* ---- Scene 2: where the 3x parameters go ---- */
  step("SDXL triples the UNet to 2.6B: transformer blocks move to medium resolution and a second text encoder widens context.",
    "Parameter budgets and block layouts (Table 1)",
    function (g) {
      var base = 380, sc = 0.075;
      var defs = [
        { x: 220, v: 860, lab: "SD 1.5", c: C.blue },
        { x: 450, v: 865, lab: "SD 2.1", c: C.blue },
        { x: 700, v: 2600, lab: "SDXL", c: C.teal }
      ];
      TX(g, 40, 132, "UNet parameters", { "font-size": 15, fill: C.dim });
      S("line", { x1: 120, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], vals = [], labs = [];
      defs.forEach(function (d) {
        bars.push(S("rect", { x: d.x - 50, y: base, width: 100, height: 0, fill: d.c, rx: 4 }, g));
        vals.push(TX(g, d.x, base - 12, d.v >= 1000 ? "2.6B" : d.v + "M", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, d.x, base + 24, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      var n1 = TX(g, 40, 164, "Transformer blocks: [1,1,1,1] in SD 1.x/2.x  ->  [0,2,10] in SDXL.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 40, 188, "Cross-attention context: 768 (SD 1.5), 1024 (SD 2.1), 2048 (SDXL).", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 40, 212, "Plus a pooled OpenCLIP-bigG embedding added to the timestep emb.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 220, c: C.ink, label: "SDXL UNet params" },
        { x: 480, c: C.blue, label: "text encoders total" },
        { x: 740, c: C.teal, label: "context dim" }
      ]);
      return {
        update: function (t) {
          defs.forEach(function (d, i) {
            var e = ease(clamp(t * 1.6 - i * 0.18, 0, 1));
            bars[i].setAttribute("height", d.v * sc * e);
            bars[i].setAttribute("y", base - d.v * sc * e);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", base - d.v * sc * e - 10);
            labs[i].setAttribute("opacity", e);
          });
          n1.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          n2.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          n3.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          cnt.set(["2.6B", "817M", "2048"]);
        }
      };
    });

  /* ---- Scene 3: size conditioning saves the data ---- */
  step("Discarding everything under 256 px would throw away 39% of the corpus; size conditioning keeps all of it usable.",
    "Class-conditional ImageNet-512 ablation, FID-5k lower is better (Table 2)",
    function (g) {
      var base = 380, sc = 5.2;
      var defs = [
        { x: 220, v: 43.84, lab: "512-only, no cond.", c: C.red },
        { x: 450, v: 39.76, lab: "cond., no size", c: C.orange },
        { x: 700, v: 36.53, lab: "size-cond.", c: C.teal }
      ];
      TX(g, 40, 112, "FID-5k on ImageNet-512 (lower better)", { "font-size": 15, fill: C.dim });
      S("line", { x1: 120, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], vals = [], labs = [];
      defs.forEach(function (d) {
        bars.push(S("rect", { x: d.x - 50, y: base, width: 100, height: 0, fill: d.c, rx: 4 }, g));
        vals.push(TX(g, d.x, base - 12, d.v.toFixed(2), { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, d.x, base + 24, d.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      var n1 = TX(g, 520, 122, "No size conditioning: the model guesses", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 520, 146, "its resolution; wrong guesses waste capacity.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 220, c: C.red, label: "data lost below 256 px" },
        { x: 480, c: C.teal, label: "FID-5k, size-cond." },
        { x: 740, c: C.ink, label: "IS-5k, size-cond." }
      ]);
      return {
        update: function (t) {
          defs.forEach(function (d, i) {
            var e = ease(clamp(t * 1.6 - i * 0.18, 0, 1));
            bars[i].setAttribute("height", d.v * sc * e);
            bars[i].setAttribute("y", base - d.v * sc * e);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", base - d.v * sc * e - 10);
            labs[i].setAttribute("opacity", e);
          });
          n1.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          n2.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          cnt.set(["39%", "36.53", "215.34"]);
        }
      };
    });

  /* ---- Scene 4: a better VAE lifts every pixel ---- */
  step("Local crispness is capped by the autoencoder, so SDXL retrains the same VAE from scratch at batch 256 with EMA.",
    "COCO 2017 reconstruction at 256x256; rFID lower is better (Table 3)",
    function (g) {
      var base = 380, sc = 30;
      var defs = [
        { x: 220, v: 5.0, lab: "SD-VAE 1.x", c: C.blue },
        { x: 450, v: 4.7, lab: "SD-VAE 2.x", c: C.blue },
        { x: 700, v: 4.4, lab: "SDXL-VAE", c: C.teal }
      ];
      TX(g, 40, 112, "rFID of reconstructions (lower better)", { "font-size": 15, fill: C.dim });
      S("line", { x1: 120, y1: base, x2: 860, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], vals = [], labs = [];
      defs.forEach(function (d) {
        bars.push(S("rect", { x: d.x - 50, y: base, width: 100, height: 0, fill: d.c, rx: 4 }, g));
        vals.push(TX(g, d.x, base - 12, d.v.toFixed(1), { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, d.x, base + 24, d.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      var n1 = TX(g, 40, 150, "PSNR also climbs 23.4 -> 24.7 and LPIPS falls 0.96 -> 0.88;", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 40, 174, "the same architecture, 28x the batch and EMA weights.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 220, c: C.ink, label: "PSNR (SDXL-VAE)" },
        { x: 480, c: C.ink, label: "LPIPS (SDXL-VAE)" },
        { x: 740, c: C.teal, label: "rFID (SDXL-VAE)" }
      ]);
      return {
        update: function (t) {
          defs.forEach(function (d, i) {
            var e = ease(clamp(t * 1.6 - i * 0.18, 0, 1));
            bars[i].setAttribute("height", d.v * sc * e);
            bars[i].setAttribute("y", base - d.v * sc * e);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", base - d.v * sc * e - 10);
            labs[i].setAttribute("opacity", e);
          });
          n1.setAttribute("opacity", clamp(t * 3 - 0.7, 0, 1));
          n2.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1));
          cnt.set(["24.7", "0.88", "4.4"]);
        }
      };
    });

  /* ---- Scene 5: headline — users, not FID ---- */
  step("Four-way user study: SDXL with refiner wins 48.44% of comparisons, SD 1.5 and 2.1 barely register.",
    "Win rates from Fig. 1 (left); the metrics say the opposite (Fig. 12)",
    function (g) {
      var base = 380, sc = 3.4;
      var defs = [
        { x: 170, v: 48.44, lab: "SDXL + refiner", c: C.teal },
        { x: 400, v: 36.93, lab: "SDXL base", c: C.blue },
        { x: 630, v: 7.91, lab: "SD 1.5", c: C.orange },
        { x: 840, v: 6.71, lab: "SD 2.1", c: C.red }
      ];
      TX(g, 40, 112, "User-study win rate (%)", { "font-size": 15, fill: C.dim });
      S("line", { x1: 90, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], vals = [], labs = [];
      defs.forEach(function (d) {
        bars.push(S("rect", { x: d.x - 45, y: base, width: 90, height: 0, fill: d.c, rx: 4 }, g));
        vals.push(TX(g, d.x, base - 12, d.v.toFixed(2), { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, d.x, base + 24, d.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      });
      var n1 = TX(g, 40, 150, "Yet FID and CLIP-score rank SDXL *worse* than SD 1.5:", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 40, 174, "automatic metrics alone misrank modern generators.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 220, c: C.teal, label: "SDXL w/ refiner wins" },
        { x: 500, c: C.orange, label: "SD 1.5 wins" },
        { x: 760, c: C.ink, label: "ratio vs SD 1.5" }
      ]);
      return {
        update: function (t) {
          defs.forEach(function (d, i) {
            var e = ease(clamp(t * 1.5 - i * 0.14, 0, 1));
            bars[i].setAttribute("height", d.v * sc * e);
            bars[i].setAttribute("y", base - d.v * sc * e);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", base - d.v * sc * e - 10);
            labs[i].setAttribute("opacity", e);
          });
          n1.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          n2.setAttribute("opacity", clamp(t * 3 - 1.1, 0, 1));
          cnt.set(["48.44%", "7.91%", "6.1x"]);
        }
      };
    });
})();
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
    TX(svg, 40, 54, "SDXL: tell the model what it sees", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Podell et al., Stability AI, arXiv 2023 · 2.6B UNet + size/crop/aspect conditioning + refiner",
      { "font-size": 16, fill: C.sub });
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