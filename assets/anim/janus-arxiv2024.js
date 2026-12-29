/* Janus — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/janus-arxiv2024.js"></script>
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

step("One encoder for two jobs", "Table 5, Exp-A: a shared VQ tokenizer gives usable generation but understanding collapses", function (g) {
  const els = [];
  els.push([box(g, 60, 230, 110, 80, "#0e141b", C.line), 0.05]);
  els.push([TX(g, 115, 275, "IMAGE", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.08]);
  const a0 = harrow(g, 178, 270, 38, C.line);
  els.push([a0[0], 0.12]); els.push([a0[1], 0.12]);
  els.push([box(g, 225, 230, 150, 80, "#0e141b", C.orange), 0.16]);
  els.push([TX(g, 300, 262, "VQ tokenizer", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.2]);
  els.push([TX(g, 300, 284, "one encoder,", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.22]);
  els.push([TX(g, 300, 298, "both jobs", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.22]);
  const a1 = harrow(g, 383, 270, 33, C.line);
  els.push([a1[0], 0.28]); els.push([a1[1], 0.28]);
  els.push([box(g, 425, 225, 160, 90, "#0e141b", C.teal), 0.32]);
  els.push([TX(g, 505, 262, "DeepSeek-LLM", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.36]);
  els.push([TX(g, 505, 284, "1.3B", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.36]);
  els.push([hline(g, 588, 270, 622, 270, C.line, 2), 0.44]);
  els.push([hline(g, 622, 204, 622, 347, C.line, 2), 0.44]);
  const b1 = harrow(g, 622, 204, 20, C.teal);
  els.push([b1[0], 0.5]); els.push([b1[1], 0.5]);
  els.push([chip(g, 655, 191, 250, "generation: FID 8.72 - usable", C.teal), 0.56]);
  const b2 = harrow(g, 622, 347, 20, C.red);
  els.push([b2[0], 0.62]); els.push([b2[1], 0.62]);
  els.push([chip(g, 655, 334, 250, "understanding: POPE 60.1 - collapses", C.red), 0.68]);
  els.push([TX(g, 480, 484, "reconstruction quality is not semantic understanding; the tokenizer becomes the weak link", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Janus: two encoders, one transformer", "Figure 2: understanding keeps SigLIP semantics; generation gets VQ IDs; no special attention masks", function (g) {
  const els = [];
  els.push([box(g, 80, 150, 180, 70, "#0e141b", C.blue), 0.05]);
  els.push([TX(g, 170, 178, "SigLIP-L", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.08]);
  els.push([TX(g, 170, 200, "understanding encoder", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.08]);
  els.push([box(g, 80, 300, 180, 70, "#0e141b", C.orange), 0.14]);
  els.push([TX(g, 170, 328, "VQ tokenizer", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.17]);
  els.push([TX(g, 170, 350, "generation encoder", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.17]);
  const a0 = harrow(g, 268, 185, 34, C.blue);
  els.push([a0[0], 0.22]); els.push([a0[1], 0.22]);
  const a1 = harrow(g, 268, 335, 34, C.orange);
  els.push([a1[0], 0.26]); els.push([a1[1], 0.26]);
  els.push([chip(g, 310, 172, 120, "und. adaptor", C.blue), 0.3]);
  els.push([chip(g, 310, 322, 120, "gen. adaptor", C.orange), 0.34]);
  els.push([hline(g, 440, 185, 470, 250, C.line, 2), 0.4]);
  els.push([hline(g, 440, 335, 470, 270, C.line, 2), 0.4]);
  els.push([box(g, 480, 210, 180, 100, "#0e141b", C.teal), 0.44]);
  els.push([TX(g, 570, 248, "DeepSeek-LLM 1.3B", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.48]);
  els.push([TX(g, 570, 270, "one autoregressive", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.48]);
  els.push([TX(g, 570, 284, "transformer", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.48]);
  const a2 = harrow(g, 668, 235, 30, C.teal);
  els.push([a2[0], 0.56]); els.push([a2[1], 0.56]);
  els.push([chip(g, 710, 222, 150, "text head", C.teal), 0.6]);
  const a3 = harrow(g, 668, 285, 30, C.red);
  els.push([a3[0], 0.64]); els.push([a3[1], 0.64]);
  els.push([chip(g, 710, 272, 150, "image head (init: rand)", C.red), 0.68]);
  els.push([TX(g, 480, 484, "both pathways feed one token stream; the LLM stays a plain next-token predictor", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Three training stages", "Sec. 3.4: first align adaptors, then pretrain the LLM, then blend SFT", function (g) {
  const els = [];
  const st = [["Stage I", "adaptors + image head only", "lr 1e-3 - 10k steps", C.blue],
              ["Stage II", "unfreeze the LLM", "lr 1e-4 - 180k steps", C.orange],
              ["Stage III", "SFT: all but gen encoder", "lr 2e-5 - 24k steps", C.teal]];
  for (let i = 0; i < 3; i++) {
    const x = 80 + i * 290;
    els.push([box(g, x, 170, 210, 130, "#0e141b", st[i][3]), 0.06 + i * 0.12]);
    els.push([TX(g, x + 105, 202, st[i][0], {"text-anchor": "middle", fill: st[i][3], "font-size": 14, "font-weight": "bold"}), 0.1 + i * 0.12]);
    els.push([TX(g, x + 105, 232, st[i][1], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.14 + i * 0.12]);
    els.push([TX(g, x + 105, 256, st[i][2], {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.14 + i * 0.12]);
    if (i < 2) {
      const ar = harrow(g, x + 218, 235, 62, C.line);
      els.push([ar[0], 0.2 + i * 0.12]); els.push([ar[1], 0.2 + i * 0.12]);
    }
  }
  els.push([chip(g, 160, 350, 640, "gen data: ImageNet first 120k steps, then 2M in-house (Stage II)", C.sub), 0.5]);
  els.push([TX(g, 480, 484, "everything trained in 7 days on 16 nodes x 8 A100 40GB", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("The bottleneck is the encoder", "Table 5: understanding stays broken until the encoder is not VQ - generation is unaffected", function (g) {
  const els = [];
  const cols = [["A: VQ + VQ", 60.1, C.red], ["C: semantic, und-only", 83.9, C.orange], ["D: SigLIP + VQ", 87.0, C.teal]];
  const baseY = 380, maxH = 210;
  els.push([hline(g, 120, baseY, 840, baseY, C.line, 2), 0.1]);
  for (let i = 0; i < 3; i++) {
    els.push([TX(g, 250 + i * 230, 122, cols[i][0], {"text-anchor": "middle", fill: cols[i][2], "font-size": 12, "font-weight": "bold"}), 0.06 + i * 0.08]);
  }
  els.push([TX(g, 150, baseY - maxH / 2, "POPE", {"text-anchor": "middle", fill: C.dim, "font-size": 10, transform: "rotate(-90 150 275)"}), 0.12]);
  const bars = [], vals = [];
  for (let i = 0; i < 3; i++) {
    const x = 215 + i * 230;
    bars.push(box(g, x, baseY, 70, 0, "#1c2733", cols[i][2]));
    vals.push(TX(g, x + 35, baseY - 8, "", {"text-anchor": "middle", fill: cols[i][2], "font-size": 12}));
  }
  els.push([chip(g, 260, 420, 440, "MMBench: 35.0  ->  60.8  ->  69.4", C.sub), 0.62]);
  els.push([TX(g, 480, 484, "Table 5 Exp-D; its FID 8.53 (Table 4) matches VQ-only generation (Exp-F: 8.92)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.82]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (let i = 0; i < 3; i++) {
        const p = ramp(t, 0.15 + i * 0.12, 0.3);
        const h = maxH * (cols[i][1] / 100) * p;
        bars[i].setAttribute("height", Math.max(0, h));
        bars[i].setAttribute("y", baseY - Math.max(0, h));
        vals[i].textContent = (cols[i][1] * p).toFixed(1);
        vals[i].setAttribute("y", baseY - Math.max(0, h) - 8);
      }
    }
  };
});

step("Understanding matches a 7B model", "Table 2: Janus-1.3B vs Show-o, with LLaVA-v1.5-7B as the dedicated reference", function (g) {
  const els = [];
  const groups = [["POPE", 87.0, 73.8], ["GQA", 59.1, 48.7], ["MMMU", 30.5, 25.1]];
  const baseY = 380, maxH = 200;
  for (let i = 0; i < 3; i++) {
    els.push([TX(g, 220 + i * 260, 122, groups[i][0], {"text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": "bold"}), 0.05 + i * 0.06]);
  }
  els.push([hline(g, 120, baseY, 840, baseY, C.line, 2), 0.1]);
  els.push([chip(g, 330, 425, 130, "Janus 1.3B", C.teal), 0.55]);
  els.push([chip(g, 490, 425, 130, "Show-o", C.red), 0.55]);
  const bars = [], vals = [];
  for (let i = 0; i < 3; i++) {
    const x = 185 + i * 260;
    bars.push(box(g, x, baseY, 60, 0, "#14332b", C.teal));
    bars.push(box(g, x + 70, baseY, 60, 0, "#2a1a1a", C.red));
    vals.push(TX(g, x + 30, baseY - 6, "", {"text-anchor": "middle", fill: C.teal, "font-size": 11}));
    vals.push(TX(g, x + 100, baseY - 6, "", {"text-anchor": "middle", fill: C.red, "font-size": 11}));
  }
  els.push([TX(g, 480, 484, "MME-P 1338.0 vs 948.4 (+41%); LLaVA-v1.5-7B scores 85.9 POPE / 62.0 GQA / 35.4 MMMU", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (let i = 0; i < 3; i++) {
        const p = ramp(t, 0.15 + i * 0.1, 0.3);
        const h0 = maxH * (groups[i][1] / 100) * p;
        const h1 = maxH * (groups[i][2] / 100) * p;
        bars[i * 2].setAttribute("height", Math.max(0, h0));
        bars[i * 2].setAttribute("y", baseY - Math.max(0, h0));
        bars[i * 2 + 1].setAttribute("height", Math.max(0, h1));
        bars[i * 2 + 1].setAttribute("y", baseY - Math.max(0, h1));
        vals[i * 2].textContent = (groups[i][1] * p).toFixed(1);
        vals[i * 2].setAttribute("y", baseY - Math.max(0, h0) - 6);
        vals[i * 2 + 1].textContent = (groups[i][2] * p).toFixed(1);
        vals[i * 2 + 1].setAttribute("y", baseY - Math.max(0, h1) - 6);
      }
    }
  };
});

step("Headline: generation stays strong too", "Table 3: GenEval overall, unified autoregressive models; diffusion references below", function (g) {
  const els = [];
  const cols = [["Janus 1.3B", 0.61, C.teal], ["Emu3-Gen", 0.54, C.orange], ["Show-o", 0.53, C.orange], ["Chameleon-34B", 0.39, C.red]];
  const baseY = 385, maxH = 220;
  els.push([hline(g, 120, baseY, 840, baseY, C.line, 2), 0.1]);
  for (let i = 0; i < 4; i++) {
    els.push([TX(g, 200 + i * 195, 122, cols[i][0], {"text-anchor": "middle", fill: cols[i][2], "font-size": 12, "font-weight": "bold"}), 0.06 + i * 0.08]);
  }
  const bars = [], vals = [];
  for (let i = 0; i < 4; i++) {
    const x = 165 + i * 195;
    bars.push(box(g, x, baseY, 70, 0, "#1c2733", cols[i][2]));
    vals.push(TX(g, x + 35, baseY - 6, "", {"text-anchor": "middle", fill: cols[i][2], "font-size": 12}));
  }
  els.push([chip(g, 140, 420, 680, "diffusion refs: SDXL 0.55 - DALL-E 2 0.52 (Table 3)", C.sub), 0.55]);
  els.push([TX(g, 480, 484, "plus COCO-30K FID 8.53 vs Show-o 9.24 (Table 4): decoupling helps both sides", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.82]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (let i = 0; i < 4; i++) {
        const p = ramp(t, 0.15 + i * 0.1, 0.3);
        const h = maxH * (cols[i][1] / 0.7) * p;
        bars[i].setAttribute("height", Math.max(0, h));
        bars[i].setAttribute("y", baseY - Math.max(0, h));
        vals[i].textContent = (cols[i][1] * p).toFixed(2);
        vals[i].setAttribute("y", baseY - Math.max(0, h) - 6);
      }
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
    TX(svg, 40, 54, "Janus", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Decoupling visual encoding for unified multimodal understanding and generation. DeepSeek-AI, 2024", { "font-size": 17, fill: C.sub });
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