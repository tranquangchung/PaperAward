/* PaperAward animation — VQGAN (CVPR 2021), id: vqgan-cvpr2021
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
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function commas(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var PAL = [C.teal, C.blue, C.orange, C.red, "#7c6cf0", "#3fb8af"];
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var v = TX(parent, d.x, 442, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, 468, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      out.push({ v: v, def: d });
    }
    return out;
  }
  function updateCounters(cs, t) {
    for (var i = 0; i < cs.length; i++) {
      var d = cs[i].def;
      if (d.to !== undefined) {
        var p = d.delay ? clamp((t - d.delay) / (1 - d.delay), 0, 1) : ease(t);
        cs[i].v.textContent = d.fmt(d.from + (d.to - d.from) * ease(p));
      }
    }
  }

  /* Scene 1 — pixel space explodes; latent grids are tractable */
  step("Why latent space: a 256x256 image is 65,536 positions - a 16x16 latent grid is 256.",
    "Pixel-space transformers choke on 65,536 positions; latent grids fix that.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · pixel space explodes", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var i, cells = [], lats = [];
      for (i = 0; i < 400; i++) {
        cells.push(S("rect", { x: 70 + (i % 20) * 7.5, y: 140 + ((i / 20) | 0) * 7.5, width: 6.5, height: 6.5, rx: 1, fill: PAL[(hash(i) * 6) | 0], opacity: 0.05 }, g));
      }
      TX(g, 145, 318, "256 x 256 image", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 70, 352, "pixel-space models attend over all 65,536 positions", { "font-size": 15, fill: C.dim });
      S("line", { x1: 240, y1: 215, x2: 320, y2: 215, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 320 209 L 334 215 L 320 221 Z", fill: C.sub }, g);
      TX(g, 287, 198, "compress, f = 16", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      for (i = 0; i < 256; i++) {
        lats.push(S("rect", { x: 560 + (i % 16) * 14, y: 140 + ((i / 16) | 0) * 14, width: 12, height: 12, rx: 2, fill: PAL[(hash(i + 999) * 6) | 0], opacity: 0.06 }, g));
      }
      TX(g, 672, 392, "16 x 16 = 256 tokens", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var cs = makeCounters(g, [
        { x: 200, v0: "0", from: 0, to: 65536, delay: 0.05, fmt: commas, label: "pixel positions at 256²" },
        { x: 480, v0: "7,258 s", label: "one pixel-space sample (Fig. 7)" },
        { x: 760, v0: "256", label: "tokens at f = 16", c: C.teal }
      ]);
      return {
        update: function (t) {
          var a = clamp(t / 0.55, 0, 1), b = clamp((t - 0.55) / 0.4, 0, 1);
          for (var i = 0; i < 400; i++) cells[i].setAttribute("opacity", hash(i) < a ? 0.25 + 0.6 * hash(i * 3) : 0.05);
          for (var j = 0; j < 256; j++) lats[j].setAttribute("opacity", hash(j + 7) < ease(b) ? 0.9 : 0.06);
          updateCounters(cs, t);
        }
      };
    });

  /* Scene 2 — compress, quantize, decode (Eqs. 2-3) */
  step("The VQ-VAE compressor: encoder, nearest-of-1024 quantizer (Eq. 2), decoder.",
    "f = 16 turns each image into 256 tokens drawn from a 1024-word codebook.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · compress and quantize (Eq. 2)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 70, y: 165, width: 120, height: 120, rx: 10, fill: "#16202b", stroke: C.line }, g);
      S("circle", { cx: 108, cy: 202, r: 11, fill: C.orange, opacity: 0.85 }, g);
      S("path", { d: "M 78 278 L 118 220 L 148 258 L 168 232 L 186 278 Z", fill: C.teal, opacity: 0.5 }, g);
      var boxes = [
        { x: 240, t1: "Encoder E", t2: "image → ẑ", c: C.sub },
        { x: 420, t1: "Quantizer", t2: "nearest of 1024", c: C.blue },
        { x: 610, t1: "Decoder G", t2: "ẑ_q → image", c: C.sub }
      ];
      var bx = [];
      for (var i = 0; i < 3; i++) {
        var b = boxes[i];
        var r = S("rect", { x: b.x, y: 185, width: 160, height: 80, rx: 10, fill: "#131c26", stroke: b.c }, g);
        TX(g, b.x + 80, 218, b.t1, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, b.x + 80, 246, b.t2, { "font-size": 15, fill: b.c, "text-anchor": "middle" });
        bx.push(r);
      }
      S("line", { x1: 194, y1: 225, x2: 232, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 232 219 L 242 225 L 232 231 Z", fill: C.sub }, g);
      S("line", { x1: 404, y1: 225, x2: 412, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 584, y1: 225, x2: 602, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 602 219 L 612 225 L 602 231 Z", fill: C.sub }, g);
      S("line", { x1: 774, y1: 225, x2: 826, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 826 219 L 838 225 L 826 231 Z", fill: C.sub }, g);
      S("rect", { x: 846, y: 185, width: 70, height: 80, rx: 8, fill: "#16202b", stroke: C.line }, g);
      TX(g, 881, 300, "out", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var codes = [];
      for (i = 0; i < 32; i++) codes.push(S("rect", { x: 256 + i * 14, y: 330, width: 12, height: 12, rx: 2, fill: "#2b3947" }, g));
      var pick = codes[11];
      pick.setAttribute("fill", C.orange);
      TX(g, 240, 368, "codebook e_k, K = 1024 entries - z_q = e_k for the nearest k (Eq. 2)", { "font-size": 15, fill: C.sub });
      TX(g, 240, 394, "gradients bypass argmin with the straight-through estimator (Eq. 3)", { "font-size": 15, fill: C.dim });
      var cs = makeCounters(g, [
        { x: 200, v0: "16", label: "downsampling factor f" },
        { x: 480, v0: "1024", label: "codebook size K", c: C.blue },
        { x: 760, v0: "256", label: "tokens per image", c: C.teal }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) bx[i].setAttribute("stroke-width", ease(clamp(t * 3 - i, 0, 1)) > 0.5 ? 3 : 1);
          var lit = Math.floor(ease(clamp((t - 0.35) / 0.5, 0, 1)) * 32);
          for (var j = 0; j < 32; j++) if (j !== 11) codes[j].setAttribute("fill", j < lit ? "#3b5570" : "#2b3947");
          updateCounters(cs, t);
        }
      };
    });

  /* Scene 3 — GAN + perceptual losses sharpen the tokenizer (Eqs. 4-7, Table 5) */
  step("Reconstruction + GAN + perceptual losses sharpen tokens; a bigger codebook also helps: recon FID 7.94 (1024 codes) → 4.98 (16,384) (Table 5).",
    "Reconstruction + GAN + perceptual losses, balanced by an adaptive weight λ.",
    function (g) {
      var defs = S("defs", {}, g);
      var f = S("filter", { id: "vq3blur", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
      var fb = S("feGaussianBlur", { stdDeviation: 4 }, f);
      TX(g, 40, 128, "Scene 3 · sharpen with GAN + perceptual losses", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 90, y: 150, width: 260, height: 200, rx: 12, fill: "#16202b", stroke: C.line }, g);
      var blobL = S("g", { filter: "url(#vq3blur)" }, g);
      S("circle", { cx: 165, cy: 215, r: 26, fill: C.orange, opacity: 0.9 }, blobL);
      S("path", { d: "M 110 340 L 175 240 L 230 305 L 265 260 L 330 340 Z", fill: C.teal, opacity: 0.75 }, blobL);
      TX(g, 220, 378, "plain VQ-VAE: blurry patches", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 610, y: 150, width: 260, height: 200, rx: 12, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
      S("circle", { cx: 685, cy: 215, r: 26, fill: C.orange }, g);
      S("path", { d: "M 630 340 L 695 240 L 750 305 L 785 260 L 850 340 Z", fill: C.teal }, g);
      TX(g, 740, 378, "VQGAN: GAN-trained, sharp", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 395, y: 165, width: 170, height: 66, rx: 10, fill: "#131c26", stroke: C.red }, g);
      TX(g, 480, 192, "Discriminator D", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 216, "real / fake", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      S("line", { x1: 606, y1: 198, x2: 573, y2: 198, stroke: C.red, "stroke-width": 2 }, g);
      S("path", { d: "M 573 192 L 563 198 L 573 204 Z", fill: C.red }, g);
      TX(g, 480, 275, "L = L_rec + L_GAN + λ · L_perc", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 303, "λ adapts the GAN weight each step (Eq. 7)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var cs = makeCounters(g, [
        { x: 200, v0: "1024", label: "codes → recon FID 7.94" },
        { x: 480, v0: "16,384", label: "codes → recon FID 4.98", c: C.teal },
        { x: 760, v0: "3", label: "losses: rec + GAN + perc" }
      ]);
      return {
        update: function (t) {
          fb.setAttribute("stdDeviation", String(1.5 + 2.5 * (1 - ease(clamp(t / 0.6, 0, 1)))));
          updateCounters(cs, t);
        }
      };
    });

  /* Scene 4 — GPT-2 paints the token sequence (Eq. 9, Table 8) */
  step("A 307M GPT-2 autoregressively paints 256 tokens, row-major; top-k 100 at t = 1.0.",
    "A 307M GPT-2 predicts tokens; top-k sampling at t = 1.0 paints the image.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · GPT-2 paints the tokens (Eq. 9)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 70, 162, "256 tokens, row-major — first 32 shown", { "font-size": 14, fill: C.dim });
      var toks = [], i;
      for (i = 0; i < 32; i++) toks.push(S("rect", { x: 70 + i * 24, y: 172, width: 20, height: 26, rx: 3, fill: "#22303f" }, g));
      S("line", { x1: 340, y1: 200, x2: 340, y2: 226, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 334 226 L 340 236 L 346 226 Z", fill: C.sub }, g);
      S("rect", { x: 245, y: 240, width: 190, height: 80, rx: 10, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 340, 272, "GPT-2", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 340, 298, "307M params · 12 layers", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 440, y1: 280, x2: 646, y2: 280, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 646 274 L 660 280 L 646 286 Z", fill: C.sub }, g);
      TX(g, 550, 264, "predict next", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var cells = [], j;
      for (j = 0; j < 256; j++) cells.push(S("rect", { x: 660 + (j % 16) * 9, y: 210 + ((j / 16) | 0) * 9, width: 8, height: 8, rx: 1, fill: "#1a2430" }, g));
      TX(g, 732, 382, "paints the 256 x 256 image", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var cs = makeCounters(g, [
        { x: 200, v0: "307M", label: "GPT-2 parameters", c: C.blue },
        { x: 480, v0: "100", label: "top-k sampling k" },
        { x: 760, v0: "1.0", label: "temperature t", c: C.teal }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 32; i++) {
            var on = t > 0.08 + i * 0.028;
            var col = PAL[(hash(i * 5 + 3) * 6) | 0];
            toks[i].setAttribute("fill", on ? col : "#22303f");
            if (on) for (var c2 = 0; c2 < 8; c2++) cells[i * 8 + c2].setAttribute("fill", col);
          }
          updateCounters(cs, t);
        }
      };
    });

  /* Scene 5 — speed at fixed sequence length (Figure 7) */
  step("Figure 7: fixed 16x16 sequences make latent sampling 280.68x faster than pixel space.",
    "Latent-space sampling at f = 16 is 280.68x faster than pixel space (Figure 7).",
    function (g) {
      TX(g, 40, 128, "Scene 5 · latent space is fast (Fig. 7)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("line", { x1: 200, y1: 158, x2: 200, y2: 372, stroke: C.line, "stroke-width": 1.5 }, g);
      var rows = [
        { lab: "f = 1", v: 1.0, txt: "1.0×  (7,258 s / sample)", c: C.dim },
        { lab: "f = 2", v: 3.86, txt: "3.86×", c: C.sub },
        { lab: "f = 8", v: 65.81, txt: "65.81×", c: C.sub },
        { lab: "f = 16", v: 280.68, txt: "280.68×", c: C.teal }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < 4; i++) {
        var y = 170 + i * 52;
        TX(g, 185, y + 18, rows[i].lab, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: 200, y: y, width: 0, height: 26, rx: 4, fill: rows[i].c }, g));
        vals.push(TX(g, 210, y + 18, rows[i].txt, { "font-size": 15, fill: rows[i].c }));
      }
      var cs = makeCounters(g, [
        { x: 200, v0: "7,258 s", label: "pixel-space baseline" },
        { x: 480, v0: "280.68×", label: "speed-up at f = 16", c: C.teal },
        { x: 760, v0: "16×16", label: "fixed sequence length" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var p = ease(clamp(t * 1.6 - i * 0.12, 0, 1));
            var w = rows[i].v * 2.2 * p;
            bars[i].setAttribute("width", String(Math.max(w, 2.2)));
            vals[i].setAttribute("x", String(210 + rows[i].v * 2.2));
          }
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 6: ImageNet headline ---- */
  step("ImageNet FID 5.20 at 5% acceptance beats BigGAN-deep's 6.84 (Table 4).",
    "ImageNet FID 5.20 with 5% rejection sampling - beats BigGAN-deep's 6.84.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · ImageNet: FID 5.20 beats BigGAN-deep", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("line", { x1: 60, y1: 360, x2: 900, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      var rows = [
        { n: "VQVAE-2", v: 31, txt: "~31", c: C.dim, tc: C.sub },
        { n: "DCTransformer", v: 36.5, txt: "36.5", c: C.dim, tc: C.sub },
        { n: "BigGAN-deep", v: 6.84, txt: "6.84", c: C.sub, tc: C.sub },
        { n: "ADM-G (guid.)", v: 4.59, txt: "4.59", c: C.orange, tc: C.orange },
        { n: "VQGAN (ours)", v: 5.2, txt: "5.20", c: C.teal, tc: C.teal }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < 5; i++) {
        var cx = 170 + i * 155;
        bars.push(S("rect", { x: cx - 45, y: 360, width: 90, height: 0, rx: 5, fill: rows[i].c }, g));
        vals.push(TX(g, cx, 352, rows[i].txt, { "font-size": 16, "font-weight": 700, fill: rows[i].tc, "text-anchor": "middle" }));
        TX(g, cx, 384, rows[i].n, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 408, "k = 600 · acceptance 0.05 · IS 280.3 ± 5.5 · val. data FID 1.62", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var cs = makeCounters(g, [
        { x: 200, v0: "5.20", label: "ImageNet FID @ 5% acc.", c: C.teal },
        { x: 480, v0: "280.3", label: "IS score ± 5.5" },
        { x: 760, v0: "9.6", label: "FFHQ FID (Table 3)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            var p = ease(clamp(t * 1.7 - i * 0.13, 0, 1));
            var h = rows[i].v * 5.5 * p;
            bars[i].setAttribute("y", String(360 - h));
            bars[i].setAttribute("height", String(h));
            vals[i].setAttribute("y", String(352 - h));
          }
          updateCounters(cs, t);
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
    TX(svg, 40, 54, "How VQGAN tames transformers for images", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "VQ-VAE tokenizer (f = 16, K = 1024) + GPT-2 307M · CVPR 2021", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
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