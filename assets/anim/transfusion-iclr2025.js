/* Transfusion — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/transfusion-iclr2025.js"></script>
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function box(g, x, y, w, h, fill, stroke) {
  const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  r.setAttribute("x", x); r.setAttribute("y", y);
  r.setAttribute("width", w); r.setAttribute("height", h);
  r.setAttribute("rx", 8);
  r.setAttribute("fill", fill); r.setAttribute("stroke", stroke);
  r.setAttribute("stroke-width", "1.5");
  g.appendChild(r); return r;
}
function ramp(t, t0, dur) { return Math.max(0, Math.min(1, (t - t0) / dur)); }
function chip(g, x, y, w, label, color) {
  const r = box(g, x, y, w, 26, "#141b23", color);
  const tx = document.createElementNS("http://www.w3.org/2000/svg", "text");
  tx.setAttribute("x", x + w / 2); tx.setAttribute("y", y + 17);
  tx.setAttribute("text-anchor", "middle"); tx.setAttribute("fill", color);
  tx.setAttribute("font-size", "12"); tx.textContent = label;
  g.appendChild(tx); return r;
}
function hline(g, x1, y1, x2, y2, color, wdt) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2}, g);
}
function harrow(g, x, y, len, color) {
  const ln = hline(g, x, y, x + len, y, color, 2);
  const head = S("polygon", {points: (x + len) + "," + (y - 5) + " " + (x + len) + "," + (y + 5) + " " + (x + len + 9) + "," + y, fill: color}, g);
  return [ln, head];
}
function dot(g, x, y, r, fill) {
  return S("circle", {cx: x, cy: y, r: r, fill: fill}, g);
}
function curve(g, dd, color, wdt) {
  const p = S("path", {d: dd, fill: "none", stroke: color, "stroke-width": wdt || 2.5, "stroke-linecap": "round"}, g);
  const l = p.getTotalLength();
  p.setAttribute("stroke-dasharray", l);
  p.setAttribute("stroke-dashoffset", l);
  return [p, l];
}
function dash(g, x1, y1, x2, y2, color) {
  return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, "stroke-dasharray": "5 5"}, g);
}

step("Two modalities keep their native objectives", "Sec. 3: text stays tokens with a language loss; images stay continuous latents with a diffusion loss", function (g) {
  const els = [];
  els.push([box(g, 70, 165, 180, 60, "#0e141b", C.blue), 0.05]);
  els.push([TX(g, 160, 190, "TEXT", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.08]);
  els.push([TX(g, 160, 210, "discrete tokens", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.08]);
  const a0 = harrow(g, 258, 195, 42, C.blue);
  els.push([a0[0], 0.14]); els.push([a0[1], 0.14]);
  els.push([chip(g, 308, 182, 200, "next-token cross-entropy", C.blue), 0.18]);
  const a1 = harrow(g, 516, 195, 40, C.line);
  els.push([a1[0], 0.24]); els.push([a1[1], 0.24]);
  els.push([box(g, 70, 300, 180, 60, "#0e141b", C.orange), 0.32]);
  els.push([TX(g, 160, 325, "IMAGE", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.35]);
  els.push([TX(g, 160, 345, "VAE latents, continuous", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.35]);
  const a2 = harrow(g, 258, 330, 42, C.orange);
  els.push([a2[0], 0.4]); els.push([a2[1], 0.4]);
  els.push([chip(g, 308, 317, 200, "DDPM noise prediction", C.orange), 0.44]);
  const a3 = harrow(g, 516, 330, 40, C.line);
  els.push([a3[0], 0.5]); els.push([a3[1], 0.5]);
  els.push([box(g, 568, 225, 190, 100, "#0e141b", C.teal), 0.55]);
  els.push([TX(g, 663, 265, "ONE transformer", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.58]);
  els.push([TX(g, 663, 288, "shared parameters", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.6]);
  els.push([chip(g, 70, 400, 420, "Chameleon: images quantized to VQ tokens + one LM loss", C.red), 0.7]);
  els.push([TX(g, 480, 484, "no codebook anywhere: each modality keeps the objective it was born with", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("One sequence, one hybrid mask", "Figure 1 + Figure 4: BOI/EOI wrap the image; attention is causal overall but bidirectional inside the image", function (g) {
  const els = [];
  els.push([chip(g, 80, 190, 110, "A cute cat", C.blue), 0.05]);
  els.push([chip(g, 202, 190, 46, "BOI", C.orange), 0.1]);
  for (let i = 0; i < 4; i++) {
    els.push([box(g, 260 + i * 46, 180, 38, 38, "#0e141b", C.orange), 0.15 + i * 0.04]);
  }
  els.push([chip(g, 452, 190, 46, "EOI", C.orange), 0.32]);
  els.push([chip(g, 510, 190, 150, "the nose is pink", C.blue), 0.36]);
  els.push([hline(g, 262, 158, 438, 158, C.orange, 2), 0.42]);
  els.push([S("polygon", {points: "262,153 262,163 253,158", fill: C.orange}, g), 0.42]);
  els.push([S("polygon", {points: "438,153 438,163 447,158", fill: C.orange}, g), 0.42]);
  els.push([TX(g, 350, 145, "bidirectional: all patches see each other", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.46]);
  const ca = harrow(g, 80, 250, 580, C.teal);
  els.push([ca[0], 0.54]); els.push([ca[1], 0.54]);
  els.push([TX(g, 370, 272, "causal left-to-right across everything", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.58]);
  els.push([chip(g, 80, 310, 240, "VAE: 32x32x8 continuous latents", C.orange), 0.66]);
  els.push([chip(g, 340, 310, 240, "2x2 patches: 256 vectors per image", C.orange), 0.7]);
  els.push([chip(g, 600, 310, 290, "the mask is the only meeting point", C.teal), 0.74]);
  els.push([TX(g, 480, 484, "an image is denoised as one block while still reading the full text prefix", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Two losses, one gradient step", "Sec. 3.1: L = LM loss + 5 x diffusion loss, backpropagated through the same weights", function (g) {
  const els = [];
  els.push([TX(g, 480, 170, "L  =  L_LM  +  5 x L_DDPM", {"text-anchor": "middle", fill: C.ink, "font-size": 24}), 0.05]);
  els.push([TX(g, 480, 196, "lambda = 5 keeps the two terms comparable across model sizes", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.1]);
  els.push([box(g, 110, 240, 210, 66, "#0e141b", C.blue), 0.18]);
  els.push([TX(g, 215, 266, "text positions", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.21]);
  els.push([TX(g, 215, 288, "cross-entropy per token", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.21]);
  els.push([box(g, 640, 240, 210, 66, "#0e141b", C.orange), 0.28]);
  els.push([TX(g, 745, 266, "image patch positions", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.31]);
  els.push([TX(g, 745, 288, "predict the sampled noise", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.31]);
  els.push([hline(g, 215, 306, 380, 350, C.blue, 2), 0.4]);
  els.push([hline(g, 745, 306, 580, 350, C.orange, 2), 0.44]);
  els.push([box(g, 385, 340, 190, 70, "#0e141b", C.teal), 0.5]);
  els.push([TX(g, 480, 370, "shared transformer", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.53]);
  els.push([TX(g, 480, 392, "one backward pass", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.55]);
  els.push([chip(g, 110, 350, 210, "noise level t sampled per image", C.dim), 0.64]);
  els.push([chip(g, 640, 350, 210, "inference: 250 steps, CFG 5", C.dim), 0.68]);
  els.push([TX(g, 480, 484, "cosine noise schedule in latent space; BOI/EOI markers themselves get no loss", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});
step("Scaling: far fewer FLOPs to match Chameleon", "Table 3 + Figure 5, 7B models trained on 0.5T tokens each: bars show the FLOP share needed for score parity", function (g) {
  const els = [];
  const rows = [
    ["C4 perplexity", 0.489, "0.489x"],
    ["COCO CIDEr", 0.218, "0.218x"],
    ["COCO FID", 0.029, "0.029x  (~34x less)"]
  ];
  for (let i = 0; i < 3; i++) {
    const y = 170 + i * 62;
    els.push([TX(g, 80, y + 15, rows[i][0], {"text-anchor": "start", fill: C.dim, "font-size": 12}), 0.05 + i * 0.06]);
    els.push([box(g, 280, y, 480, 20, "#141b23", C.line), 0.1 + i * 0.06]);
    els.push([TX(g, 770, y + 15, "Chameleon = 1.0", {"text-anchor": "start", fill: C.dim, "font-size": 10}), 0.1 + i * 0.06]);
    const w = Math.max(6, 480 * rows[i][1]);
    els.push([box(g, 280, y, w, 20, "#141b23", C.teal), 0.2 + i * 0.1]);
    els.push([TX(g, 280 + w + 8, y + 15, rows[i][2], {"text-anchor": "start", fill: C.teal, "font-size": 11}), 0.28 + i * 0.1]);
  }
  els.push([chip(g, 80, 380, 250, "C4 7.72 vs 8.41", C.blue), 0.55]);
  els.push([chip(g, 350, 380, 250, "Llama suite 61.5 vs 59.1", C.blue), 0.6]);
  els.push([chip(g, 620, 380, 260, "CIDEr 27.2 vs 18.0, FID 16.8 vs 29.6", C.teal), 0.65]);
  els.push([TX(g, 480, 484, "parity = FLOPs needed to reach the same score; shorter teal bar means Transfusion is cheaper", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("The image budget: patches need a U-Net", "Tables 5-6 at 0.76B: 8x8 patches cut image tokens 64x, but only a U-Net encoder keeps quality", function (g) {
  const els = [];
  els.push([TX(g, 250, 145, "FID and CIDEr with 8x8 patches (16 tokens per image)", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.05]);
  els.push([TX(g, 100, 195, "FID  linear", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.1]);
  els.push([box(g, 210, 180, 261, 18, "#141b23", C.red), 0.14]);
  els.push([TX(g, 479, 194, "43.5", {"text-anchor": "start", fill: C.red, "font-size": 11}), 0.18]);
  els.push([TX(g, 100, 227, "FID  U-Net", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.22]);
  els.push([box(g, 210, 212, 97, 18, "#141b23", C.teal), 0.26]);
  els.push([TX(g, 315, 226, "16.1", {"text-anchor": "start", fill: C.teal, "font-size": 11}), 0.3]);
  els.push([TX(g, 100, 275, "CIDEr  linear", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.34]);
  els.push([box(g, 210, 260, 113, 18, "#141b23", C.red), 0.38]);
  els.push([TX(g, 331, 274, "11.3", {"text-anchor": "start", fill: C.red, "font-size": 11}), 0.42]);
  els.push([TX(g, 100, 307, "CIDEr  U-Net", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.46]);
  els.push([box(g, 210, 292, 295, 18, "#141b23", C.teal), 0.5]);
  els.push([TX(g, 513, 306, "29.5", {"text-anchor": "start", fill: C.teal, "font-size": 11}), 0.54]);
  els.push([TX(g, 700, 145, "Intra-image attention (Table 5, FID)", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.58]);
  const rows = [["linear: causal", 61.3, C.red], ["linear: bidir", 20.3, C.teal], ["U-Net: causal", 23.3, C.orange], ["U-Net: bidir", 16.8, C.teal]];
  for (let i = 0; i < 4; i++) {
    const y = 170 + i * 34;
    els.push([TX(g, 545, y + 14, rows[i][0], {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.6 + i * 0.04]);
    els.push([box(g, 665, y, rows[i][1] / 70 * 180, 17, "#141b23", rows[i][2]), 0.63 + i * 0.04]);
    els.push([TX(g, 665 + rows[i][1] / 70 * 180 + 8, y + 13, String(rows[i][1]), {"text-anchor": "start", fill: rows[i][2], "font-size": 11}), 0.66 + i * 0.04]);
  }
  els.push([chip(g, 100, 360, 260, "64x fewer image tokens vs 1x1 patches", C.orange), 0.78]);
  els.push([chip(g, 380, 360, 320, "U-Net adds 0.27B = 3.8% of 7B params", C.teal), 0.82]);
  els.push([TX(g, 480, 484, "bigger patches only pay off with down/up blocks; bidirectional attention inside the image is essential", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.9]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Headline: matches dedicated generators", "Table 9, 7.3B model on 1T text tokens + 3.5B image-caption pairs: GenEval composition score", function (g) {
  const els = [];
  const rows = [
    ["Chameleon 7B", 0.39, C.red, "6.0T tokens"],
    ["DALL-E 2", 0.52, C.dim, "4.2B + 1B*"],
    ["SDXL", 0.55, C.dim, "2.6B + 0.8B"],
    ["DeepFloyd", 0.61, C.dim, "5.5B + 4.7B"],
    ["Transfusion", 0.63, C.teal, "7.3B"],
    ["SD3", 0.68, C.dim, "8B + 4.7B*"]
  ];
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 40;
    els.push([TX(g, 250, y + 15, rows[i][0], {"text-anchor": "end", fill: rows[i][2], "font-size": 12}), 0.05 + i * 0.05]);
    const w = rows[i][1] / 0.7 * 430;
    els.push([box(g, 270, y, w, 20, "#141b23", rows[i][2]), 0.1 + i * 0.07]);
    els.push([TX(g, 270 + w + 8, y + 15, String(rows[i][1].toFixed(2)), {"text-anchor": "start", fill: rows[i][2], "font-size": 11}), 0.16 + i * 0.07]);
    els.push([TX(g, 780, y + 15, rows[i][3], {"text-anchor": "start", fill: C.dim, "font-size": 10}), 0.16 + i * 0.07]);
  }
  els.push([chip(g, 80, 408, 230, "COCO FID 6.78", C.teal), 0.62]);
  els.push([chip(g, 330, 408, 310, "Llama suite 66.1 - ties Llama 1 7B (1.4T)", C.blue), 0.66]);
  els.push([chip(g, 660, 408, 230, "* frozen text-encoder params", C.dim), 0.7]);
  els.push([TX(g, 480, 484, "one unified model beside specialist text-to-image generators; SD3 trained with synthetic captions", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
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
    TX(svg, 40, 54, "Transfusion", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Predict the next token and diffuse images with one multi-modal model. Meta FAIR, ICLR 2025", { "font-size": 17, fill: C.sub });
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