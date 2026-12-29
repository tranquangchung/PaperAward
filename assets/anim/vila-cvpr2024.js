/* VILA — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vila-cvpr2024.js"></script>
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

step("Three blocks, three unanswered questions", "Sec. 2: encoder + projector + LLM; the pre-training choices inside were nobody's published business", function (g) {
  const els = [];
  els.push([box(g, 70, 170, 150, 100, "#0e141b", C.blue), 0.05]);
  els.push([TX(g, 145, 210, "CLIP-L", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.1]);
  els.push([TX(g, 145, 232, "image -> patches", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.1]);
  const a1 = harrow(g, 230, 220, 60, C.line);
  els.push([a1[0], 0.15]); els.push([a1[1], 0.15]);
  els.push([box(g, 300, 170, 130, 100, "#0e141b", C.orange), 0.2]);
  els.push([TX(g, 365, 210, "projector", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.25]);
  els.push([TX(g, 365, 232, "linear or block?", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.25]);
  const a2 = harrow(g, 440, 220, 60, C.line);
  els.push([a2[0], 0.3]); els.push([a2[1], 0.3]);
  els.push([box(g, 510, 170, 170, 100, "#0e141b", C.teal), 0.35]);
  els.push([TX(g, 595, 205, "Llama-2", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.4]);
  els.push([TX(g, 595, 227, "7B / 13B", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.4]);
  const qs = [["freeze it?", "Table 1"], ["which corpus?", "Table 3"], ["text in SFT?", "Table 4"]];
  for (let i = 0; i < 3; i++) {
    els.push([chip(g, 120 + i * 270, 340, 240, qs[i][0] + "  (" + qs[i][1] + ")", C.sub), 0.55 + i * 0.1]);
  }
  els.push([TX(g, 480, 430, "one axis changed at a time - each answer is a table", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.85]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Freeze switch: 0-shot is free, ICL is not", "Table 1: averages over OKVQA, TextVQA, COCO, Flickr; ablation protocol", function (g) {
  const els = [];
  const groups = [["(b) frozen LLM", 66.8, 57.6], ["(d) unfrozen + linear", 68.7, 70.9]];
  const baseY = 380, maxH = 210;
  for (let i = 0; i < 2; i++) {
    const x = 220 + i * 340;
    els.push([TX(g, x + 90, 130, groups[i][0], {"text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": "bold"}), 0.05 + i * 0.05]);
  }
  els.push([hline(g, 120, baseY, 840, baseY, C.line, 2), 0.1]);
  els.push([TX(g, 155, baseY - maxH / 2, "accuracy", {"text-anchor": "middle", fill: C.dim, "font-size": 10, transform: "rotate(-90 155 275)"}), 0.15]);
  els.push([chip(g, 320, 430, 130, "0-shot", C.blue), 0.55]);
  els.push([chip(g, 470, 430, 130, "4-shot", C.teal), 0.55]);
  const bars = [], vals = [];
  for (let i = 0; i < 2; i++) {
    const x = 220 + i * 340;
    bars.push(box(g, x, baseY, 70, 0, "#1c2733", C.blue));
    bars.push(box(g, x + 90, baseY, 70, 0, "#14332b", C.teal));
    vals.push(TX(g, x + 35, baseY - 8, "", {"text-anchor": "middle", fill: C.blue, "font-size": 12}));
    vals.push(TX(g, x + 125, baseY - 8, "", {"text-anchor": "middle", fill: C.teal, "font-size": 12}));
  }
  els.push([TX(g, 480, 484, "zero-shot barely moves; in-context learning needs the LLM updated: 57.6 vs 70.9", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.75]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (let i = 0; i < 2; i++) {
        const p = ramp(t, 0.15 + i * 0.12, 0.3);
        const h0 = maxH * (groups[i][1] / 80) * p;
        const h1 = maxH * (groups[i][2] / 80) * p;
        bars[i * 2].setAttribute("height", Math.max(0, h0));
        bars[i * 2].setAttribute("y", baseY - Math.max(0, h0));
        bars[i * 2 + 1].setAttribute("height", Math.max(0, h1));
        bars[i * 2 + 1].setAttribute("y", baseY - Math.max(0, h1));
        vals[i * 2].textContent = (groups[i][1] * p).toFixed(1);
        vals[i * 2].setAttribute("y", baseY - Math.max(0, h0) - 8);
        vals[i * 2 + 1].textContent = (groups[i][2] * p).toFixed(1);
        vals[i * 2 + 1].setAttribute("y", baseY - Math.max(0, h1) - 8);
      }
    }
  };
});
step("Why: alignment must reach the deep layers", "Figure 3: pairwise cosine similarity of visual vs text embeddings per layer (Chamfer-aggregated)", function (g) {
  const els = [];
  els.push([hline(g, 130, 400, 830, 400, C.line, 2), 0.05]);
  els.push([hline(g, 130, 400, 130, 130, C.line, 2), 0.05]);
  els.push([TX(g, 110, 265, "cosine sim.", {"text-anchor": "middle", fill: C.dim, "font-size": 10, transform: "rotate(-90 110 265)"}), 0.1]);
  for (let i = 0; i <= 3; i++) els.push([TX(g, 130 + i * 233, 425, String(i * 10), {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.1]);
  els.push([TX(g, 480, 450, "LLM block index (30 blocks)", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.12]);
  const cDeep = curve(g, "M 130 385 C 300 375, 480 320, 830 175", C.teal, 2.5);
  const cShallow = curve(g, "M 130 380 C 260 350, 350 335, 480 330 C 600 326, 720 328, 830 330", C.blue, 2.5);
  els.push([cDeep, 0.25]);
  els.push([cShallow, 0.45]);
  els.push([TX(g, 830, 150, "unfrozen: keeps rising", {"text-anchor": "end", fill: C.teal, "font-size": 12}), 0.65]);
  els.push([TX(g, 830, 315, "frozen: plateaus early", {"text-anchor": "end", fill: C.blue, "font-size": 12}), 0.7]);
  els.push([TX(g, 480, 484, "deeper alignment tracks the 4-shot gains: ICL lives deep, not at the projector", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return {
    update: function (t) {
      for (const a of els) {
        if (Array.isArray(a[0])) {
          const r = ramp(t, a[1], 0.35);
          a[0][0].setAttribute("stroke-dashoffset", a[0][1] * (1 - r));
          a[0][0].setAttribute("opacity", r > 0 ? 1 : 0);
        } else {
          a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
        }
      }
    }
  };
});

step("Interleave the images with the text", "Table 3: same 25M images; MMC4 keeps document order, pairs shatter it", function (g) {
  const els = [];
  els.push([TX(g, 250, 115, "MMC4 (interleaved)", {"text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": "bold"}), 0.05]);
  els.push([TX(g, 250, 135, "4.0 images, 122.5 tokens / sample", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.08]);
  const seq1 = [["im", C.teal], ["text", C.sub], ["im", C.teal], ["text", C.sub], ["im", C.teal]];
  for (let i = 0; i < 5; i++) {
    els.push([box(g, 80 + i * 72, 155, 62, 40, "#0e141b", seq1[i][1]), 0.12 + i * 0.04]);
    els.push([TX(g, 111 + i * 72, 180, seq1[i][0], {"text-anchor": "middle", fill: seq1[i][1], "font-size": 11}), 0.12 + i * 0.04]);
  }
  els.push([TX(g, 250, 260, "68.7% zero-shot  /  MMLU -5.3", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.45]);
  els.push([TX(g, 700, 115, "pairs (COYO-style)", {"text-anchor": "middle", fill: C.red, "font-size": 13, "font-weight": "bold"}), 0.5]);
  els.push([TX(g, 700, 135, "1 image, 22.7 tokens / sample", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.53]);
  const seq2 = [["im", C.blue], ["cap", C.dim], ["im", C.blue], ["cap", C.dim]];
  for (let i = 0; i < 4; i++) {
    els.push([box(g, 560 + i * 78, 155, 68, 40, "#0e141b", seq2[i][1]), 0.58 + i * 0.04]);
    els.push([TX(g, 594 + i * 78, 180, seq2[i][0], {"text-anchor": "middle", fill: seq2[i][1], "font-size": 11}), 0.58 + i * 0.04]);
  }
  els.push([TX(g, 700, 260, "46.4-51.1% zero-shot  /  MMLU -13.6 to -17.2", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.78]);
  els.push([chip(g, 330, 320, 300, "blend MMC4 + COYO ~1:1 -> 69.0%", C.orange), 0.85]);
  els.push([TX(g, 480, 484, "text segments give the LM real signal; captions ask it to memorize noise", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.9]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Joint SFT: heal the text brain", "Table 4: visual SFT vs visual + 1M FLAN text-only instructions", function (g) {
  const els = [];
  const rows = [["vision only", "68.7 / 70.9", "40.7 (-5.3)", C.red], ["+ 1M text instr.", "71.0 / 72.1", "51.4 (+0.2)", C.teal]];
  for (let i = 0; i < 2; i++) {
    const y = 150 + i * 100;
    els.push([TX(g, 220, y + 26, rows[i][0], {"text-anchor": "end", fill: rows[i][3], "font-size": 13, "font-weight": "bold"}), 0.08 + i * 0.15]);
    els.push([box(g, 240, y, 480, 40, "#0e141b", rows[i][3]), 0.12 + i * 0.15]);
    els.push([TX(g, 260, y + 26, "VLM 0/4-shot:  " + rows[i][1], {"fill": C.sub, "font-size": 12}), 0.2 + i * 0.15]);
    els.push([TX(g, 500, y + 26, "MMLU " + rows[i][2], {"fill": rows[i][3], "font-size": 12}), 0.2 + i * 0.15]);
  }
  const ar = harrow(g, 420, 330, 120, C.teal);
  els.push([ar[0], 0.55]); els.push([ar[1], 0.55]);
  els.push([TX(g, 480, 365, "text ability returns AND visual scores rise", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.65]);
  els.push([TX(g, 480, 484, "with MMC4+COYO pre-training, joint SFT reaches 72.3 / 73.6 (MMLU 50.9)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("The payoff: VILA-13B vs LLaVA-1.5-13B", "Table 5: same prompts, same Llama-2 base; VILA wins 10 of 12 benchmarks", function (g) {
  const els = [];
  const groups = [["VisWiz", 53.6, 60.6], ["TextVQA", 61.3, 66.6], ["SEED", 61.6, 62.8], ["MM-Vet", 35.4, 38.8]];
  const baseY = 390, maxH = 190;
  for (let i = 0; i < 4; i++) {
    els.push([TX(g, 175 + i * 190, 125, groups[i][0], {"text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": "bold"}), 0.05 + i * 0.05]);
  }
  els.push([hline(g, 100, baseY, 860, baseY, C.line, 2), 0.1]);
  els.push([chip(g, 330, 425, 150, "LLaVA-1.5-13B", C.blue), 0.6]);
  els.push([chip(g, 500, 425, 120, "VILA-13B", C.teal), 0.6]);
  const bars = [], vals = [];
  for (let i = 0; i < 4; i++) {
    const x = 175 + i * 190;
    bars.push(box(g, x - 45, baseY, 38, 0, "#1c2733", C.blue));
    bars.push(box(g, x + 7, baseY, 38, 0, "#14332b", C.teal));
    vals.push(TX(g, x - 26, baseY - 6, "", {"text-anchor": "middle", fill: C.blue, "font-size": 11}));
    vals.push(TX(g, x + 26, baseY - 6, "", {"text-anchor": "middle", fill: C.teal, "font-size": 11}));
  }
  els.push([TX(g, 480, 484, "VILA-7B even beats LLaVA-1.5-13B on VisWiz (57.8 vs 53.6) and TextVQA (64.4 vs 61.3)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (let i = 0; i < 4; i++) {
        const mx = Math.max(groups[i][1], groups[i][2]);
        const p = ramp(t, 0.15 + i * 0.08, 0.3);
        const h0 = maxH * (groups[i][1] / mx) * p;
        const h1 = maxH * (groups[i][2] / mx) * p;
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
    TX(svg, 40, 54, "VILA", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A controlled ablation study of visual-language pre-training. CVPR 2024", { "font-size": 17, fill: C.sub });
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