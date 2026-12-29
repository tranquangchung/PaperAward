/* AlphaFold — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/alphafold2-nature2021.js"></script>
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

step("The gap: sequence is abundant, shape is scarce", "100k known structures vs billions of sequences: an open problem for more than 50 years.", function (g) {
  const els = [];
  els.push([TX(g, 240, 145, "SEQUENCE", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.05]);
  els.push([TX(g, 240, 175, "M A S K V L A G E I T …", {"text-anchor": "middle", fill: C.ink, "font-size": 14, "font-family": "monospace"}), 0.1]);
  els.push([chip(g, 120, 200, 240, "amino acid string, easy to get", C.blue), 0.18]);
  els.push([TX(g, 480, 190, "?", {"text-anchor": "middle", fill: C.red, "font-size": 44}), 0.24]);
  els.push([TX(g, 720, 145, "STRUCTURE", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.3]);
  const fold = curve(g, "M 640 175 C 690 130, 790 140, 770 190 S 660 235, 730 250 S 810 235, 800 205", C.teal, 3);
  els.push([fold[0], 0.34]);
  els.push([dot(g, 640, 175, 4, C.teal), 0.4]);
  els.push([chip(g, 590, 280, 260, "3D shape does the work, hard to get", C.teal), 0.44]);
  els.push([chip(g, 290, 360, 380, "billions of known sequences, ~100k structures", C.orange), 0.54]);
  els.push([chip(g, 330, 400, 300, "months to years per experimental structure", C.dim), 0.62]);
  els.push([chip(g, 330, 440, 300, "CASP14: the blind worldwide test, 2020", C.red), 0.72]);
  const curves = [[fold, 0.34]];
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (const c of curves) c[0][0].setAttribute("stroke-dashoffset", c[0][1] * (1 - ramp(t, c[1], 0.35)));
    }
  };
});

step("Ingredient 1: the multiple sequence alignment", "Homologous sequences aligned; columns that co-evolve mark residues that touch in 3D.", function (g) {
  const els = [];
  els.push([TX(g, 250, 140, "MSA: Nseq homologs x Nres aligned residues", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.05]);
  const x0 = 130, y0 = 165, cw = 26, ch = 22;
  const occ = [[1,1,1,0,1,1,1,1,0,1],[1,1,0,1,1,1,1,1,1,0],[1,1,1,1,0,1,1,1,1,1],[0,1,1,1,1,1,1,1,0,1],[1,1,1,0,1,1,1,1,1,1],[1,0,1,1,1,1,1,1,1,1]];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 10; c++) {
      const on = occ[r][c];
      els.push([box(g, x0 + c * cw, y0 + r * ch, cw - 3, ch - 3, on ? "#16324a" : "#0e141b", on ? C.blue : C.line), 0.08 + 0.012 * (r * 10 + c)]);
    }
  }
  const cA = 2, cB = 7;
  const rA = 0, rB = 4;
  els.push([box(g, x0 + cA * cw - 2, y0 - 4, cw + 1, 6 * ch + 2, "none", C.red), 0.55]);
  els.push([box(g, x0 + cB * cw - 2, y0 - 4, cw + 1, 6 * ch + 2, "none", C.red), 0.6]);
  els.push([hline(g, x0 + (cA + 1) * cw, y0 + rA * ch + ch / 2, x0 + cB * cw, y0 + rB * ch + ch / 2, C.red, 1.5), 0.68]);
  const a0 = harrow(g, 420, 230, 60, C.line);
  els.push([a0[0], 0.72]); els.push([a0[1], 0.72]);
  els.push([TX(g, 660, 140, "PAIR TRACK", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.76]);
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      const hot = (r === 0 && c === 5) || (r === 5 && c === 0);
      els.push([box(g, 560 + c * 32, 165 + r * 24, 29, 21, hot ? C.red : "#0e141b", hot ? "none" : C.line), 0.8 + 0.008 * (r * 6 + c)]);
    }
  }
  els.push([chip(g, 545, 330, 250, "Nres x Nres, one cell per pair", C.dim), 0.88]);
  els.push([chip(g, 230, 430, 500, "co-evolution: mutate together or lose function", C.teal), 0.93]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Ingredient 2: the Evoformer reasons on that graph", "Row and column attention refine the MSA while a pair track checks 3D consistency.", function (g) {
  const els = [];
  els.push([box(g, 70, 150, 820, 230, "#0e141b", C.teal), 0.05]);
  els.push([TX(g, 480, 178, "EVOFORMER: 48 BLOCKS, RUN RECURRENTLY", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.09]);
  const x0 = 110, y0 = 200, cw = 34, ch = 26;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 9; c++) {
      els.push([box(g, x0 + c * cw, y0 + r * ch, cw - 4, ch - 4, "#16324a", C.blue), 0.13 + 0.01 * (r * 9 + c)]);
    }
    const a = harrow(g, x0 + 8 * cw + 4, y0 + r * ch + ch / 2 - 2, 26, C.blue);
    els.push([a[0], 0.28]); els.push([a[1], 0.28]);
  }
  els.push([TX(g, 265, 300, "row attention (biased by the pair track)", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.32]);
  els.push([TX(g, 265, 316, "column attention compares homologs", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.36]);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      els.push([box(g, 560 + c * 26, 200 + r * 22, 23, 19, "#0e141b", C.line), 0.4 + 0.006 * (r * 5 + c)]);
    }
  }
  const ti = [600, 340], tj = [680, 356], tk = [636, 296];
  els.push([hline(g, ti[0], ti[1], tk[0], tk[1], C.red, 1.5), 0.55]);
  els.push([hline(g, tk[0], tk[1], tj[0], tj[1], C.red, 1.5), 0.58]);
  els.push([hline(g, ti[0], ti[1], tj[0], tj[1], C.orange, 1.5), 0.61]);
  els.push([dot(g, ti[0], ti[1], 5, C.orange), 0.63]);
  els.push([dot(g, tj[0], tj[1], 5, C.orange), 0.63]);
  els.push([dot(g, tk[0], tk[1], 5, C.orange), 0.63]);
  els.push([TX(g, 585, 336, "i", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.63]);
  els.push([TX(g, 700, 362, "j", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.63]);
  els.push([TX(g, 645, 290, "k", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.63]);
  els.push([chip(g, 290, 331, 285, "triangle update: edges ik, kj inform ij", C.red), 0.68]);
  const back = curve(g, "M 780 384 C 780 406, 180 406, 180 384", C.teal, 2);
  els.push([back[0], 0.6]);
  els.push([TX(g, 480, 424, "recycling: outputs fed back as inputs (4 rounds analyzed)", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.7]);
  els.push([chip(g, 300, 452, 360, "one pass of 48 blocks = 1 iteration", C.dim), 0.78]);
  const curves = [[back, 0.6]];
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (const c of curves) c[0][0].setAttribute("stroke-dashoffset", c[0][1] * (1 - ramp(t, c[1], 0.35)));
    }
  };
});

step("Ingredient 3: frames placed by equivariant attention", "The structure module builds rigid frames; FAPE scores every atom against the true frame.", function (g) {
  const els = [];
  els.push([box(g, 70, 150, 400, 210, "#0e141b", C.blue), 0.05]);
  els.push([TX(g, 270, 178, "STRUCTURE MODULE: 8 BLOCKS", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.09]);
  const fr = [[130, 235], [210, 216], [290, 240], [370, 213]];
  for (let i = 0; i < 4; i++) {
    els.push([hline(g, fr[i][0], fr[i][1], fr[i][0], fr[i][1] - 30, C.teal, 2), 0.16 + 0.05 * i]);
    els.push([hline(g, fr[i][0], fr[i][1], fr[i][0] + 22, fr[i][1], C.orange, 2), 0.18 + 0.05 * i]);
    els.push([dot(g, fr[i][0], fr[i][1], 4, C.ink), 0.2 + 0.05 * i]);
  }
  els.push([TX(g, 270, 285, "each residue gets a frame (Rk, tk)", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.42]);
  els.push([TX(g, 270, 301, "start: identity rotation at the origin", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.46]);
  els.push([TX(g, 270, 330, "attention is equivariant: rotate the input,", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.5]);
  els.push([TX(g, 270, 346, "the whole structure rotates with it", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.54]);
  const a0 = harrow(g, 480, 250, 40, C.line);
  els.push([a0[0], 0.56]); els.push([a0[1], 0.56]);
  els.push([box(g, 530, 150, 360, 210, "#0e141b", C.orange), 0.6]);
  els.push([TX(g, 710, 178, "FAPE LOSS", {"text-anchor": "middle", fill: C.orange, "font-size": 12}), 0.63]);
  els.push([dash(g, 600, 280, 600, 230, C.teal), 0.68]);
  els.push([dash(g, 600, 280, 645, 280, C.teal), 0.68]);
  els.push([TX(g, 585, 222, "true frame", {"text-anchor": "middle", fill: C.teal, "font-size": 10}), 0.68]);
  hline(g, 700, 270, 700, 224, C.orange, 2);
  els.push([dot(g, 700, 270, 4, C.orange), 0.74]);
  hline(g, 700, 270, 741, 246, C.orange, 2);
  els.push([dot(g, 741, 246, 4, C.orange), 0.74]);
  els.push([TX(g, 730, 216, "predicted frame", {"text-anchor": "middle", fill: C.orange, "font-size": 10}), 0.74]);
  els.push([TX(g, 710, 305, "all predicted atoms measured against", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.8]);
  els.push([TX(g, 710, 321, "every true frame; clamped L1 distance", {"text-anchor": "middle", fill: C.dim, "font-size": 10}), 0.84]);
  els.push([chip(g, 585, 372, 250, "source of most chirality", C.red), 0.88]);
  els.push([chip(g, 240, 420, 480, "confidence: pLDDT per residue, pTM per structure", C.teal), 0.93]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Why it works: depth of the alignment matters", "Accuracy tracks how many related sequences exist; ablations price each database.", function (g) {
  const els = [];
  const bx = 150, by = 400, bw = 560, bh = 230;
  els.push([hline(g, bx, by, bx + bw, by, C.line, 2), 0.05]);
  els.push([hline(g, bx, by, bx, by - bh, C.line, 2), 0.05]);
  els.push([TX(g, bx + bw / 2, by + 30, "effective number of aligned sequences", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.08]);
  els.push([TX(g, bx - 14, by - bh / 2, "accuracy", {"text-anchor": "middle", fill: C.dim, "font-size": 11, transform: "rotate(-90 " + (bx - 14) + " " + (by - bh / 2) + ")"}), 0.08]);
  const acc = curve(g, "M " + (bx + 20) + " " + (by - 60) + " C " + (bx + 60) + " " + (by - 90) + ", " + (bx + 90) + " " + (by - 185) + ", " + (bx + 150) + " " + (by - 195) + " S " + (bx + 380) + " " + (by - 205) + ", " + (bx + 520) + " " + (by - 212), C.blue, 3);
  els.push([acc[0], 0.14]);
  const dx = bx + 150;
  els.push([dash(g, dx, by, dx, by - 195, C.red), 0.42]);
  els.push([TX(g, dx, by + 18, "~30", {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.44]);
  els.push([chip(g, 60, 130, 330, "below ~30 sequences: accuracy drops sharply", C.red), 0.48]);
  const dx2 = bx + 330;
  els.push([dash(g, dx2, by, dx2, by - 205, C.dim), 0.56]);
  els.push([TX(g, dx2, by + 18, "~100", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.58]);
  els.push([chip(g, 480, 165, 320, "beyond ~100: only small further gains", C.dim), 0.62]);
  els.push([chip(g, 170, 450, 250, "remove BFD: -0.4 GDT", C.orange), 0.7]);
  els.push([chip(g, 440, 450, 280, "remove MGnify: -0.7; both: -6.1 GDT", C.orange), 0.76]);
  const curves = [[acc, 0.14]];
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (const c of curves) c[0][0].setAttribute("stroke-dashoffset", c[0][1] * (1 - ramp(t, c[1], 0.35)));
    }
  };
});

step("Headline: CASP14, median error under one angstrom", "AlphaFold beats the next best method 0.96 angstrom vs 2.8 on CASP14 domains.", function (g) {
  const els = [];
  els.push([TX(g, 480, 150, "CASP14 median backbone r.m.s.d.95 (n = 87 domains)", {"text-anchor": "middle", fill: C.dim, "font-size": 13}), 0.05]);
  els.push([TX(g, 300, 250, "0.96 Å", {"text-anchor": "middle", fill: C.blue, "font-size": 56}), 0.14]);
  els.push([TX(g, 300, 282, "AlphaFold", {"text-anchor": "middle", fill: C.blue, "font-size": 13}), 0.2]);
  els.push([TX(g, 680, 250, "2.8 Å", {"text-anchor": "middle", fill: C.dim, "font-size": 40}), 0.26]);
  els.push([TX(g, 680, 282, "next best method", {"text-anchor": "middle", fill: C.dim, "font-size": 13}), 0.3]);
  const ar = S("polygon", {points: "490,235 505,222 505,248", fill: C.teal}, g);
  els.push([ar, 0.32]);
  els.push([chip(g, 170, 320, 300, "a carbon atom is about 1.4 Å wide", C.teal), 0.4]);
  els.push([chip(g, 520, 320, 280, "all-atom: 1.5 Å vs 3.5 Å", C.blue), 0.46]);
  els.push([chip(g, 170, 400, 320, "recent PDB: 1.46 Å median, 3,144 chains", C.blue), 0.52]);
  els.push([chip(g, 520, 400, 290, "confidence: pLDDT vs lDDT-Ca, r = 0.76", C.teal), 0.58]);
  els.push([chip(g, 280, 452, 400, "atomic accuracy even with no similar structure known", C.orange), 0.66]);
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
    TX(svg, 40, 54, "AlphaFold", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Evoformer turns alignments into 3D shapes at atomic accuracy. DeepMind, Nature 2021", { "font-size": 17, fill: C.sub });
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