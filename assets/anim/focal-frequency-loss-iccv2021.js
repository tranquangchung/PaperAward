/* Focal Frequency Loss (FFL) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/focal-frequency-loss-iccv2021.js"></script>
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

step("One spectrum pixel is one vector", "Fig. 4: length = amplitude, angle = phase; the dashed arrow is what FFL minimizes", function (g) {
  const els = [];
  const O = [120, 420], P1 = [216, 305], P2 = [328, 323];
  els.push([hline(g, O[0], O[1], 500, O[1], C.line, 2), 0.05]);
  els.push([hline(g, O[0], O[1], O[0], 140, C.line, 2), 0.05]);
  els.push([TX(g, 505, 424, "x", {"text-anchor": "start", fill: C.dim, "font-size": 12}), 0.06]);
  els.push([TX(g, 112, 136, "y", {"text-anchor": "end", fill: C.dim, "font-size": 12}), 0.06]);
  els.push([TX(g, 106, 438, "O", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.06]);
  els.push([hline(g, O[0], O[1], P1[0], P1[1], C.blue, 2.5), 0.15]);
  els.push([dot(g, P1[0], P1[1], 4, C.blue), 0.15]);
  els.push([hline(g, O[0], O[1], P2[0], P2[1], C.red, 2.5), 0.25]);
  els.push([dot(g, P2[0], P2[1], 4, C.red), 0.25]);
  els.push([TX(g, 224, 294, "F_r(u,v)", {"text-anchor": "start", fill: C.blue, "font-size": 13}), 0.3]);
  els.push([TX(g, 336, 314, "F_f(u,v)", {"text-anchor": "start", fill: C.red, "font-size": 13}), 0.3]);
  els.push([TX(g, 148, 352, "|r_r|", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.35]);
  els.push([TX(g, 242, 384, "|r_f|", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.35]);
  els.push([TX(g, 150, 398, "theta_r", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.37]);
  els.push([TX(g, 178, 410, "theta_f", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.37]);
  els.push([dash(g, P1[0], P1[1], P1[0], O[1], C.blue), 0.45]);
  els.push([dash(g, O[0], P1[1], P1[0], P1[1], C.blue), 0.45]);
  els.push([dash(g, P2[0], P2[1], P2[0], O[1], C.red), 0.47]);
  els.push([dash(g, O[0], P2[1], P2[0], P2[1], C.red), 0.47]);
  els.push([TX(g, 216, 440, "a_r", {"text-anchor": "middle", fill: C.blue, "font-size": 11}), 0.5]);
  els.push([TX(g, 112, 309, "b_r", {"text-anchor": "end", fill: C.blue, "font-size": 11}), 0.5]);
  els.push([TX(g, 328, 440, "a_f", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.5]);
  els.push([TX(g, 112, 327, "b_f", {"text-anchor": "end", fill: C.red, "font-size": 11}), 0.5]);
  els.push([hline(g, P1[0], P1[1], P2[0], P2[1], "#b06ef0", 2.5), 0.6]);
  els.push([TX(g, 268, 298, "d", {"text-anchor": "middle", fill: "#b06ef0", "font-size": 14}), 0.62]);
  els.push([box(g, 560, 140, 340, 290, "#161d26", C.line), 0.1]);
  els.push([TX(g, 730, 170, "reading one spectrum pixel", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.15]);
  els.push([TX(g, 585, 210, "length = amplitude  sqrt(a^2+b^2)", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.55]);
  els.push([TX(g, 585, 242, "angle = phase  arctan(b/a)", {"text-anchor": "start", fill: C.sub, "font-size": 12}), 0.6]);
  els.push([TX(g, 585, 274, "purple d = squared complex distance", {"text-anchor": "start", fill: "#b06ef0", "font-size": 12}), 0.68]);
  els.push([TX(g, 585, 306, "so the distance sees amplitude AND phase", {"text-anchor": "start", fill: C.teal, "font-size": 12}), 0.74]);
  els.push([TX(g, 730, 400, "amplitude alone = color blotch;", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.82]);
  els.push([TX(g, 730, 418, "phase alone = noise (Fig. 3)", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.85]);
  return { update: function (t) { return {}; } };
});

step("Amplitude or phase alone is not an image", "Fig. 3: each half rebuilt alone; only the pair gives the face", function (g) {
  const els = [];
  const pal = ["#f4587a", "#2dd4a7", "#f5a623", "#5aa7f0", "#b06ef0"];
  const panels = [[70, "amplitude only"], [350, "phase only"], [630, "amplitude + phase"]];
  els.push([TX(g, 480, 128, "single-image reconstruction from the spectrum", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.05]);
  for (let p = 0; p < 3; p++) {
    const x0 = panels[p][0];
    els.push([box(g, x0, 150, 260, 250, "#10161d", C.line), 0.1 + p * 0.05]);
    els.push([TX(g, x0 + 130, 172, panels[p][1], {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12 + p * 0.05]);
    const cells = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        let fill;
        if (p === 0) fill = pal[(r * 7 + c * 3) % 5];
        else if (p === 1) fill = (r * 5 + c * 11) % 3 === 0 ? "#465362" : "#3a4756";
        else fill = r < 3 ? "#5aa7f0" : r < 6 ? "#3f7fb8" : "#2a5d8f";
        cells.push(dot(g, x0 + 32 + c * 24, 200 + r * 22, 8, fill));
      }
    }
    els.push([cells, 0.25 + p * 0.12]);
  }
  els.push([TX(g, 200, 425, "colorful blotch: strength without position", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.62]);
  els.push([TX(g, 480, 425, "noise: position without strength", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.66]);
  els.push([TX(g, 760, 425, "the face returns: both halves together", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.7]);
  els.push([TX(g, 480, 462, "a frequency distance must compare complex values, not magnitudes only", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.8]);
  return { update: function (t) { return {}; } };
});

step("Focal weight: loud where the model is wrong", "the error map becomes the syllabus; easy bins are silenced to [0,1] weights", function (g) {
  const els = [];
  const err = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 10; c++) {
      let v = ((r * 31 + c * 17) % 100) / 100;
      if ((r === 2 && c === 7) || (r === 4 && c === 2)) v = 1.0;
      if (v < 0.3) v *= 0.3;
      err.push(v);
    }
  }
  els.push([chip(g, 90, 110, 260, "error map  |F_r - F_f|^2", C.teal), 0.05]);
  els.push([chip(g, 560, 110, 260, "weight  w = err / max err", C.orange), 0.08]);
  for (let r = 0; r < 6; r++) {
    const left = [], right = [];
    for (let c = 0; c < 10; c++) {
      const v = err[r * 10 + c];
      left.push(S("rect", {x: 90 + c * 26, y: 160 + r * 24, width: 24, height: 22, rx: 3, fill: C.teal, "fill-opacity": 0.12 + 0.8 * v}, g));
      right.push(S("rect", {x: 560 + c * 26, y: 160 + r * 24, width: 24, height: 22, rx: 3, fill: C.orange, "fill-opacity": v < 0.3 ? 0.05 : 0.15 + 0.75 * v}, g));
    }
    els.push([left, 0.15 + r * 0.06]);
    els.push([right, 0.55 + r * 0.06]);
  }
  els.push([harrow(g, 370, 232, 170, C.sub), 0.5]);
  els.push([TX(g, 220, 330, "raw squared error: every bin contributes", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.6]);
  els.push([TX(g, 690, 330, "normalized weight: easy bins go silent", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.65]);
  els.push([TX(g, 480, 380, "err 0.040 -> w 1.00     err 0.0025 -> w 0.06     err 0 -> w 0", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.75]);
  els.push([TX(g, 480, 412, "alpha = 1, weights recomputed every iteration: dynamic, no schedule", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.82]);
  els.push([TX(g, 480, 444, "the same trick focal loss plays for rare classes", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.88]);
  return { update: function (t) { return {}; } };
});

step("Assembling FFL in four moves", "spectrum in, one scalar out; drops into any reconstruction or synthesis loss", function (g) {
  const els = [];
  const steps = [[40, "recon + real", "images"], [230, "2D DFT", "unitary, / sqrt(M*N)"], [420, "|F_r - F_f|^2", "error map"], [610, "x w", "normalized [0,1]"], [800, "mean", "= L_FFL"]];
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    els.push([box(g, s[0], 200, 150, 90, "#161d26", i === 4 ? C.teal : C.line), 0.1 + i * 0.12]);
    els.push([TX(g, s[0] + 75, 238, s[1], {"text-anchor": "middle", fill: i === 4 ? C.teal : C.sub, "font-size": 14}), 0.14 + i * 0.12]);
    els.push([TX(g, s[0] + 75, 262, s[2], {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.16 + i * 0.12]);
    if (i < 4) els.push([harrow(g, s[0] + 156, 245, 62, C.sub), 0.16 + i * 0.12]);
  }
  els.push([TX(g, 480, 350, "L_FFL = mean over spectrum of  w(u,v) * |F_r(u,v) - F_f(u,v)|^2", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.65]);
  els.push([TX(g, 480, 386, "replace the pixel loss, or add it to VAE / adversarial / perceptual objectives", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.74]);
  els.push([TX(g, 480, 418, "no new network, no labels, nothing to tune but the mixing coefficient", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.82]);
  return { update: function (t) { return {}; } };
});

step("Each component earns its place", "Table 8: vanilla AE reconstruction PSNR on CelebA, baseline 20.044", function (g) {
  const els = [];
  const base = 430, scale = 14;
  const bars = [["baseline", 20.044, "#3a4756"], ["full FFL", 21.703, C.teal], ["w/o freq", 18.200, "#3a4756"], ["w/o phase", 13.273, C.red], ["w/o ampli", 15.640, C.red], ["w/o focal", 20.163, C.orange]];
  els.push([hline(g, 80, base, 880, base, C.line, 2), 0.05]);
  els.push([dash(g, 80, base - 20.044 * scale, 880, base - 20.044 * scale, C.sub), 0.1]);
  els.push([TX(g, 886, base - 20.044 * scale + 4, "baseline", {"text-anchor": "start", fill: C.dim, "font-size": 10}), 0.12]);
  const rects = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const x = 110 + i * 128;
    const h = b[1] * scale;
    const r = S("rect", {x: x, y: base, width: 74, height: 0, rx: 4, fill: b[2]}, g);
    rects.push([r, h, 0.2 + i * 0.1]);
    els.push([TX(g, x + 37, base - h - 8, b[1].toFixed(3), {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.28 + i * 0.1]);
    els.push([TX(g, x + 37, base + 20, b[0], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.26 + i * 0.1]);
  }
  els.push([TX(g, 480, 478, "drop phase or amplitude and the face collapses; drop the focal weight and you are back at baseline", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.9]);
  return { update: function (t) {
    for (const r of rects) {
      const k = ramp(t, r[2], 0.25);
      r[0].setAttribute("height", r[1] * k);
      r[0].setAttribute("y", base - r[1] * k);
    }
    return {};
  } };
});

step("Headline: FFL cuts FID across four families", "FID lower is better; w/o FFL gray, w/ FFL teal; linear scale", function (g) {
  const els = [];
  const base = 440, scale = 3.6;
  const groups = [["VAE CelebA recon", 69.900, 49.689], ["pix2pix shoes", 80.279, 74.359], ["SPADE Cityscapes", 71.8, 59.5], ["StyleGAN2 HQ256", 5.696, 4.972]];
  els.push([chip(g, 300, 100, 170, "w/o FFL", "#8a97a6"), 0.05]);
  els.push([chip(g, 490, 100, 170, "w/ FFL", C.teal), 0.07]);
  els.push([hline(g, 80, base, 900, base, C.line, 2), 0.05]);
  const rects = [];
  for (let i = 0; i < groups.length; i++) {
    const gr = groups[i];
    const x = 120 + i * 200;
    const h1 = gr[1] * scale, h2 = gr[2] * scale;
    const r1 = S("rect", {x: x, y: base, width: 62, height: 0, rx: 4, fill: "#8a97a6"}, g);
    const r2 = S("rect", {x: x + 70, y: base, width: 62, height: 0, rx: 4, fill: C.teal}, g);
    rects.push([r1, h1, 0.15 + i * 0.12], [r2, h2, 0.21 + i * 0.12]);
    els.push([TX(g, x + 31, base - h1 - 8, gr[1].toFixed(3), {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.3 + i * 0.12]);
    els.push([TX(g, x + 101, base - h2 - 8, gr[2].toFixed(3), {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.36 + i * 0.12]);
    els.push([TX(g, x + 66, base + 22, gr[0], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.28 + i * 0.12]);
  }
  els.push([TX(g, 480, 486, "one loss, every family improved: StyleGAN2 bars look tiny because 5.7 was already excellent", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.85]);
  return { update: function (t) {
    for (const r of rects) {
      const k = ramp(t, r[2], 0.25);
      r[0].setAttribute("height", r[1] * k);
      r[0].setAttribute("y", base - r[1] * k);
    }
    return {};
  } };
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
    TX(svg, 40, 54, "Focal Frequency Loss (FFL)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Compare spectra, not pixels - and let the frequencies you get wrong lead the gradient. ICCV 2021", { "font-size": 17, fill: C.sub });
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