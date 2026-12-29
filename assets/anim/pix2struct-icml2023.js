/* Pix2Struct — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/pix2struct-icml2023.js"></script>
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

step("Every URL gives a free pair", "Sec. 3.1: crawl C4 URLs, render each page at a 1024x1024 viewport, keep pixels + markup", function (g) {
  const els = [];
  els.push([box(g, 80, 180, 200, 120, "#0e141b", C.line), 0.05]);
  els.push([TX(g, 180, 225, "web page", {"text-anchor": "middle", fill: C.sub, "font-size": 14}), 0.1]);
  els.push([TX(g, 180, 250, "(C4 corpus URL)", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.1]);
  const ar = harrow(g, 300, 240, 90, C.teal);
  els.push([ar[0], 0.15]); els.push([ar[1], 0.15]);
  els.push([box(g, 420, 120, 260, 100, "#0e141b", C.blue), 0.25]);
  els.push([TX(g, 550, 158, "screenshot", {"text-anchor": "middle", fill: C.blue, "font-size": 14}), 0.3]);
  els.push([TX(g, 550, 182, "1024 x 1024 viewport", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.3]);
  els.push([box(g, 420, 260, 260, 100, "#0e141b", C.orange), 0.35]);
  els.push([TX(g, 550, 298, "raw HTML", {"text-anchor": "middle", fill: C.orange, "font-size": 14}), 0.4]);
  els.push([TX(g, 550, 322, "the page's own structure", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.4]);
  els.push([chip(g, 300, 420, 360, "80M free (image, markup) pairs", C.teal), 0.55]);
  els.push([TX(g, 480, 480, "no annotation, no OCR, no captions needed", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.65]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Condense the DOM, pick a subtree", "Sec. 3.1: keep visible text + image names, flatten single-child chains, pick the largest subtree that fits", function (g) {
  const els = [];
  els.push([box(g, 70, 110, 300, 240, "#0e141b", C.line), 0.05]);
  els.push([TX(g, 90, 140, "raw HTML", {"text-anchor": "start", fill: C.dim, "font-size": 12}), 0.08]);
  const junk = ["<div class=\"wrap\">", "  <script>...", "  <span style=...>", "    <p>text</p>"];
  for (let i = 0; i < 4; i++) {
    els.push([TX(g, 90, 175 + i * 26, junk[i], {"text-anchor": "start", fill: C.dim, "font-size": 12, "text-decoration": "line-through"}), 0.1 + i * 0.04]);
  }
  els.push([TX(g, 90, 290, "...", {"text-anchor": "start", fill: C.dim, "font-size": 12}), 0.26]);
  const ar = harrow(g, 390, 230, 70, C.teal);
  els.push([ar[0], 0.3]); els.push([ar[1], 0.3]);
  els.push([box(g, 480, 110, 260, 240, "#0e141b", C.teal), 0.35]);
  els.push([TX(g, 500, 140, "condensed parse", {"text-anchor": "start", fill: C.teal, "font-size": 12}), 0.38]);
  els.push([TX(g, 500, 175, "header | title", {"text-anchor": "start", fill: C.ink, "font-size": 12}), 0.42]);
  els.push([TX(g, 500, 201, "img[alt=logo]", {"text-anchor": "start", fill: C.ink, "font-size": 12}), 0.44]);
  els.push([TX(g, 500, 227, "p | survey text", {"text-anchor": "start", fill: C.ink, "font-size": 12}), 0.46]);
  els.push([TX(g, 500, 253, "largest subtree", {"text-anchor": "start", fill: C.orange, "font-size": 12, "font-weight": "bold"}), 0.5]);
  els.push([TX(g, 500, 279, "that fits length", {"text-anchor": "start", fill: C.orange, "font-size": 12, "font-weight": "bold"}), 0.5]);
  els.push([box(g, 780, 130, 140, 200, "#0e141b", C.line), 0.55]);
  els.push([hline(g, 795, 160, 905, 160, C.dim, 2), 0.58]);
  els.push([hline(g, 795, 180, 890, 180, C.dim, 2), 0.58]);
  els.push([hline(g, 795, 200, 905, 200, C.dim, 2), 0.58]);
  els.push([box(g, 792, 225, 116, 70, "none", C.orange), 0.62]);
  els.push([TX(g, 850, 355, "bbox drawn", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.65]);
  els.push([TX(g, 850, 375, "on the image", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.65]);
  els.push([TX(g, 480, 470, "visible text + image file names and alt text only - everything else is dropped", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.72]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Mask half the text, decode the whole parse", "Sec. 3.1: 50% of spans masked with rendered masks; target is the entire simplified HTML - BART-style", function (g) {
  const els = [];
  els.push([box(g, 80, 110, 340, 260, "#0e141b", C.line), 0.05]);
  els.push([TX(g, 100, 140, "screenshot", {"text-anchor": "start", fill: C.dim, "font-size": 12}), 0.08]);
  els.push([hline(g, 100, 165, 330, 165, C.dim, 3), 0.12]);
  els.push([hline(g, 100, 195, 390, 195, C.dim, 3), 0.14]);
  els.push([hline(g, 100, 225, 360, 225, C.dim, 3), 0.16]);
  els.push([box(g, 100, 245, 150, 18, "#141b23", C.red), 0.25]);
  els.push([TX(g, 175, 258, "masked", {"text-anchor": "middle", fill: C.red, "font-size": 10}), 0.27]);
  els.push([hline(g, 100, 285, 380, 285, C.dim, 3), 0.18]);
  els.push([box(g, 240, 276, 120, 18, "#141b23", C.red), 0.29]);
  els.push([TX(g, 300, 289, "masked", {"text-anchor": "middle", fill: C.red, "font-size": 10}), 0.31]);
  els.push([TX(g, 250, 350, "masks: random font + color", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.35]);
  const ar = harrow(g, 440, 240, 70, C.teal);
  els.push([ar[0], 0.4]); els.push([ar[1], 0.4]);
  els.push([box(g, 530, 110, 360, 260, "#0e141b", C.teal), 0.45]);
  els.push([TX(g, 550, 140, "decoder output = full parse", {"text-anchor": "start", fill: C.teal, "font-size": 12}), 0.48]);
  els.push([TX(g, 550, 175, "header | title", {"text-anchor": "start", fill: C.ink, "font-size": 12}), 0.52]);
  els.push([TX(g, 550, 201, "img[alt=logo]", {"text-anchor": "start", fill: C.ink, "font-size": 12}), 0.54]);
  els.push([TX(g, 550, 227, "p | Rate your", {"text-anchor": "start", fill: C.ink, "font-size": 12}), 0.56]);
  els.push([TX(g, 550, 253, "  experience!", {"text-anchor": "start", fill: C.red, "font-size": 12, "font-weight": "bold"}), 0.6]);
  els.push([TX(g, 550, 285, "(masked span recovered", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.63]);
  els.push([TX(g, 550, 305, " from pixels + layout)", {"text-anchor": "start", fill: C.dim, "font-size": 11}), 0.63]);
  els.push([chip(g, 200, 420, 260, "OCR, MLM, captioning", C.blue), 0.7]);
  els.push([chip(g, 490, 420, 270, "one task, three classics", C.teal), 0.74]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});
step("Variable resolution: the grid follows the shape", "Fig. 2 + Fig. 4: same patch budget, no stretching, minimal padding - and it wins during warmup", function (g) {
  const els = [];
  els.push([TX(g, 170, 105, "padded", {"text-anchor": "middle", fill: C.dim, "font-size": 13}), 0.05]);
  els.push([box(g, 90, 120, 160, 160, "#0e141b", C.line), 0.08]);
  els.push([box(g, 100, 130, 140, 90, "#1c2733", C.blue), 0.12]);
  for (let i = 0; i < 3; i++) els.push([dash(g, 100, 235 + i * 14, 240, 235 + i * 14, C.dim), 0.15]);
  els.push([TX(g, 170, 305, "wasted rows", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.2]);
  els.push([TX(g, 480, 105, "stretched", {"text-anchor": "middle", fill: C.dim, "font-size": 13}), 0.24]);
  els.push([box(g, 400, 120, 160, 160, "#0e141b", C.line), 0.27]);
  for (let i = 0; i < 4; i++) els.push([hline(g, 410, 140 + i * 38, 550, 140 + i * 38, C.blue, 2), 0.3]);
  els.push([TX(g, 480, 305, "distorted text", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.34]);
  els.push([TX(g, 790, 105, "variable (ours)", {"text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": "bold"}), 0.4]);
  els.push([box(g, 740, 120, 100, 160, "#0e141b", C.teal), 0.43]);
  for (let i = 0; i < 5; i++) els.push([hline(g, 748, 136 + i * 30, 832, 136 + i * 30, C.teal, 2), 0.46 + i * 0.02]);
  els.push([hline(g, 773, 128, 773, 272, C.teal, 2), 0.56]);
  els.push([hline(g, 798, 128, 798, 272, C.teal, 2), 0.56]);
  els.push([TX(g, 790, 305, "2D positions, true ratio", {"text-anchor": "middle", fill: C.teal, "font-size": 11}), 0.6]);
  els.push([TX(g, 480, 380, "exact match during the 30K-step reading warmup (Fig. 4)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.68]);
  const cv = curve(g, "M 150 470 L 810 470", C.line, 1.5);
  const c2 = curve(g, "M 150 455 C 350 445, 600 425, 810 405", C.teal, 2.5);
  const c3 = curve(g, "M 150 462 C 350 456, 600 446, 810 438", C.blue, 2);
  els.push([cv, 0.7]);
  els.push([c3, 0.72]);
  els.push([c2, 0.75]);
  els.push([TX(g, 830, 400, "ours", {"text-anchor": "start", fill: C.teal, "font-size": 11}), 0.85]);
  els.push([TX(g, 830, 434, "padded", {"text-anchor": "start", fill: C.blue, "font-size": 11}), 0.85]);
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

step("Ablation: parsing is the whole signal", "Table 2: validation DocVQA exact match, Base variant, 100K total steps", function (g) {
  const els = [];
  const rows = [["Full model", 67.8, C.teal], ["- warmup", 56.2, C.blue], ["- masking", 55.7, C.blue], ["- screenshot parsing", 12.2, C.red]];
  const baseX = 320, maxW = 480;
  for (let i = 0; i < 4; i++) {
    const y = 130 + i * 62;
    els.push([TX(g, baseX - 16, y + 24, rows[i][0], {"text-anchor": "end", fill: rows[i][2], "font-size": 13, "font-weight": i === 3 ? "bold" : "normal"}), 0.05 + i * 0.08]);
    els.push([box(g, baseX, y, maxW, 34, "#0e141b", C.line), 0.08 + i * 0.08]);
  }
  els.push([TX(g, 480, 420, "removing parsing collapses 67.8 to 12.2 - the pretext task, not scale, does the work", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.6]);
  const bars = [], vals = [];
  for (let i = 0; i < 4; i++) {
    const y = 130 + i * 62;
    bars.push(box(g, baseX + 2, y + 2, 0, 30, i === 3 ? "#33121c" : "#14332b", rows[i][2]));
    vals.push(TX(g, baseX + maxW + 14, y + 24, "", {"text-anchor": "start", fill: rows[i][2], "font-size": 12, "font-weight": "bold"}));
  }
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (let i = 0; i < 4; i++) {
        const w = maxW * (rows[i][1] / 70) * ramp(t, 0.15 + i * 0.08, 0.3);
        bars[i].setAttribute("width", Math.max(0, w));
        vals[i].textContent = (rows[i][1] * ramp(t, 0.15 + i * 0.08, 0.3)).toFixed(1);
      }
    }
  };
});

step("One model, SOTA on 6 of 9 tasks", "Table 1: pipeline SOTA vs Pix2Struct-Large, test sets; each pair scaled to its own max", function (g) {
  const els = [];
  const groups = [["ChartQA", "relaxed acc.", 45.5, 58.6], ["WidgetCap", "CIDEr", 127.4, 136.7], ["Screen2Words", "CIDEr", 64.3, 109.4], ["RefExp", "EM", 90.8, 94.2]];
  const baseY = 400, maxH = 200;
  for (let i = 0; i < 4; i++) {
    const x = 130 + i * 200;
    els.push([TX(g, x + 75, 118, groups[i][0], {"text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": "bold"}), 0.05 + i * 0.06]);
    els.push([TX(g, x + 75, 136, groups[i][1], {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.05 + i * 0.06]);
  }
  els.push([hline(g, 90, baseY, 870, baseY, C.line, 2), 0.1]);
  els.push([chip(g, 300, 440, 180, "pipeline SOTA", C.blue), 0.62]);
  els.push([chip(g, 510, 440, 180, "Pix2Struct-Large", C.teal), 0.62]);
  els.push([TX(g, 480, 484, "also beats Donut on all 9 tasks; lags pipelines on DocVQA (84.7) and TextCaps (160.4)", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.75]);
  const bars = [], vals = [];
  for (let i = 0; i < 4; i++) {
    const x = 130 + i * 200;
    const mx = Math.max(groups[i][2], groups[i][3]);
    bars.push(box(g, x + 30, baseY, 38, 0, "#1c2733", C.blue));
    bars.push(box(g, x + 82, baseY, 38, 0, "#14332b", C.teal));
    vals.push(TX(g, x + 49, baseY - 6, "", {"text-anchor": "middle", fill: C.blue, "font-size": 11}));
    vals.push(TX(g, x + 101, baseY - 6, "", {"text-anchor": "middle", fill: C.teal, "font-size": 11}));
  }
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (let i = 0; i < 4; i++) {
        const mx = Math.max(groups[i][2], groups[i][3]);
        const p = ramp(t, 0.15 + i * 0.07, 0.3);
        const h0 = maxH * (groups[i][2] / mx) * p;
        const h1 = maxH * (groups[i][3] / mx) * p;
        bars[i * 2].setAttribute("height", Math.max(0, h0));
        bars[i * 2].setAttribute("y", baseY - Math.max(0, h0));
        bars[i * 2 + 1].setAttribute("height", Math.max(0, h1));
        bars[i * 2 + 1].setAttribute("y", baseY - Math.max(0, h1));
        vals[i * 2].textContent = (groups[i][2] * p).toFixed(1);
        vals[i * 2].setAttribute("y", baseY - Math.max(0, h0) - 6);
        vals[i * 2 + 1].textContent = (groups[i][3] * p).toFixed(1);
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
    TX(svg, 40, 54, "Pix2Struct", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pretrain a vision model by making it parse masked web pages back into HTML. ICML 2023", { "font-size": 17, fill: C.sub });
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