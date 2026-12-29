/* 3DSRBench — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/3dsrbench-iccv2025.js"></script>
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

step("2D position lies about 3D height", "Sec. 3.2: camera pitch changes which object looks higher in the image, not which is higher in 3D", function (g) {
  const els = [];
  els.push([box(g, 90, 150, 300, 220, "#0e141b", C.line), 0.05]);
  els.push([box(g, 560, 150, 300, 220, "#0e141b", C.line), 0.08]);
  els.push([TX(g, 240, 140, "camera looks DOWN", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1]);
  els.push([TX(g, 710, 140, "camera looks UP", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.1]);
  els.push([hline(g, 110, 340, 370, 340, C.line, 2), 0.12]);
  els.push([hline(g, 580, 340, 840, 340, C.line, 2), 0.12]);
  els.push([dot(g, 170, 300, 9, C.blue), 0.2]);
  els.push([dot(g, 260, 265, 9, C.red), 0.24]);
  els.push([dot(g, 340, 315, 9, C.orange), 0.28]);
  els.push([dot(g, 640, 260, 9, C.blue), 0.32]);
  els.push([dot(g, 720, 310, 9, C.red), 0.36]);
  els.push([dot(g, 810, 300, 9, C.orange), 0.4]);
  els.push([TX(g, 170, 365, "tree", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.42]);
  els.push([TX(g, 260, 365, "truck", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.42]);
  els.push([TX(g, 340, 365, "sign", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.42]);
  els.push([TX(g, 640, 365, "tree", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.44]);
  els.push([TX(g, 720, 365, "truck", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.44]);
  els.push([TX(g, 810, 365, "sign", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.44]);
  els.push([TX(g, 480, 260, "same 3D scene", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.5]);
  els.push([TX(g, 480, 280, "different pitch", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.5]);
  els.push([chip(g, 150, 420, 260, "2D: truck highest here", C.red), 0.6]);
  els.push([chip(g, 550, 420, 260, "2D: tree highest here", C.orange), 0.64]);
  els.push([TX(g, 480, 480, "only camera extrinsics + 3D locations give the true answer (Fig. 2a)", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.72]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("Four categories, twelve subtypes", "Table 1: each category needs a different mix of camera, location, and orientation awareness", function (g) {
  const els = [];
  const cats = [["Height", "1 subtype", "which object is higher in 3D?", C.blue], ["Location", "3 subtypes", "far/near, closer to camera, above/below", C.teal], ["Orientation", "3 subtypes", "which side faces the camera; front/behind; left/right", C.orange], ["Multi-object", "5 subtypes", "relations among 3+ objects, multi-step 3D", C.red]];
  for (let i = 0; i < 4; i++) {
    const x = 60 + (i % 2) * 440, y = 130 + Math.floor(i / 2) * 150;
    els.push([box(g, x, y, 400, 120, "#0e141b", C.line), 0.05 + i * 0.08]);
    els.push([TX(g, x + 20, y + 34, cats[i][0], {"text-anchor": "start", fill: cats[i][3], "font-size": 16, "font-weight": "bold"}), 0.1 + i * 0.08]);
    els.push([TX(g, x + 380, y + 34, cats[i][1], {"text-anchor": "end", fill: C.sub, "font-size": 12}), 0.1 + i * 0.08]);
    els.push([TX(g, x + 20, y + 66, cats[i][2], {"text-anchor": "start", fill: C.dim, "font-size": 12}), 0.12 + i * 0.08]);
  }
  els.push([TX(g, 480, 470, "2,772 hand-written questions on open-vocabulary entities - no fixed category list", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.55]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});

step("FlipEval: the mirror test", "Sec. 3.4: flip the image, and only side-answers swap - a left/right bias fails one of the pair", function (g) {
  const els = [];
  els.push([box(g, 80, 150, 320, 220, "#0e141b", C.line), 0.05]);
  els.push([box(g, 560, 150, 320, 220, "#0e141b", C.line), 0.08]);
  els.push([hline(g, 100, 340, 380, 340, C.line, 2), 0.1]);
  els.push([hline(g, 580, 340, 860, 340, C.line, 2), 0.1]);
  els.push([box(g, 140, 260, 120, 80, "#1c2733", C.blue), 0.2]);
  els.push([TX(g, 200, 306, "truck", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.22]);
  els.push([dot(g, 300, 245, 10, C.orange), 0.26]);
  els.push([TX(g, 300, 222, "logo", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.28]);
  els.push([box(g, 700, 260, 120, 80, "#1c2733", C.blue), 0.34]);
  els.push([TX(g, 760, 306, "truck", {"text-anchor": "middle", fill: C.blue, "font-size": 12}), 0.36]);
  els.push([dot(g, 640, 245, 10, C.orange), 0.4]);
  els.push([TX(g, 640, 222, "logo", {"text-anchor": "middle", fill: C.orange, "font-size": 11}), 0.42]);
  const arw = harrow(g, 415, 260, 120, C.teal);
  els.push([arw[0], 0.46]);
  els.push([arw[1], 0.46]);
  els.push([TX(g, 475, 244, "horizontal flip", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.48]);
  els.push([chip(g, 110, 400, 260, "answer: logo on the RIGHT", C.teal), 0.56]);
  els.push([chip(g, 590, 400, 260, "answer: logo on the LEFT", C.red), 0.6]);
  els.push([TX(g, 480, 470, "truck art from Sec. 3.4; height/location answers stay the same after a flip", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.68]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
    }
  };
});
step("CircularEval: guess nothing", "Sec. 3.4: every ordering of the choices is asked; only all-correct passes score", function (g) {
  const els = [];
  els.push([box(g, 330, 120, 300, 90, "#0e141b", C.teal), 0.05]);
  els.push([TX(g, 480, 155, "Which object is higher", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.08]);
  els.push([TX(g, 480, 178, "in 3D world space?", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.08]);
  els.push([box(g, 110, 270, 320, 120, "#0e141b", C.line), 0.15]);
  els.push([box(g, 530, 270, 320, 120, "#0e141b", C.line), 0.2]);
  els.push([TX(g, 270, 300, "pass 1", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.18]);
  els.push([TX(g, 690, 300, "pass 2", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.23]);
  els.push([TX(g, 270, 335, "A. tree    B. truck", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.26]);
  els.push([TX(g, 690, 335, "A. truck   B. tree", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.28]);
  els.push([TX(g, 270, 365, "model: B", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.34]);
  els.push([TX(g, 690, 365, "model: B", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.36]);
  els.push([curve(g, "M 400 210 C 350 240, 320 250, 280 268", C.line, 2), 0.14]);
  els.push([curve(g, "M 560 210 C 610 240, 640 250, 680 268", C.line, 2), 0.16]);
  els.push([TX(g, 270, 425, "tree = correct", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.42]);
  els.push([TX(g, 690, 425, "truck = wrong answer", {"text-anchor": "middle", fill: C.red, "font-size": 12}), 0.44]);
  els.push([TX(g, 480, 470, "1 pass wrong out of N orderings -> the whole question scores 0", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.5]);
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

step("Every model drops off-angle", "Table 4: overall accuracy on synthetic-comon vs synthetic-uncomon renders of the same scenes", function (g) {
  const els = [];
  const base = 430, scale = 4.5;
  const rows = [["LLaVA-v1.5-7B", 42.0, 38.0, "-9.5%"], ["LLaVA-NeXT-8B", 45.5, 36.8, "-19.1%"], ["GPT-4o", 51.2, 44.3, "-13.5%"], ["Gemini-1.5-Pro", 59.9, 54.8, "-32.2%"]];
  els.push([chip(g, 300, 100, 170, "common view", "#8a97a6"), 0.05]);
  els.push([chip(g, 490, 100, 170, "uncommon view", C.red), 0.07]);
  els.push([hline(g, 80, base, 900, base, C.line, 2), 0.05]);
  const rects = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const x = 130 + i * 200;
    const b1 = S("rect", {x: x, y: base, width: 56, height: 0, rx: 4, fill: "#8a97a6"}, g);
    const b2 = S("rect", {x: x + 64, y: base, width: 56, height: 0, rx: 4, fill: C.red}, g);
    rects.push([b1, r[1], 0.15 + i * 0.12]);
    rects.push([b2, r[2], 0.21 + i * 0.12]);
    els.push([TX(g, x + 28, base - r[1] * scale - 8, r[1].toFixed(1), {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.2 + i * 0.12]);
    els.push([TX(g, x + 92, base - r[2] * scale - 8, r[2].toFixed(1), {"text-anchor": "middle", fill: C.red, "font-size": 11}), 0.26 + i * 0.12]);
    els.push([TX(g, x + 60, base + 22, r[0], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.18 + i * 0.12]);
    els.push([TX(g, x + 60, base + 44, r[3], {"text-anchor": "middle", fill: C.orange, "font-size": 12, "font-weight": "bold"}), 0.3 + i * 0.12]);
  }
  els.push([TX(g, 480, 492, "relative drop; every one of the ten models in Table 4 falls", {"text-anchor": "middle", fill: C.dim, "font-size": 11}), 0.75]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (const r of rects) {
        const k = ramp(t, r[2], 0.3);
        r[0].setAttribute("height", r[1] * scale * k);
        r[0].setAttribute("y", base - r[1] * scale * k);
      }
    }
  };
});

step("Headline: far from human, even at best", "Table 2: 3DSRBench-real overall accuracy, CircularEval + FlipEval (all values from the paper)", function (g) {
  const els = [];
  const base = 440, scale = 3.4;
  const bars = [["Random", 20.9, "#3a4756"], ["Random++", 45.8, "#3a4756"], ["GPT-4o", 44.2, "#5aa7f0"], ["QWenVLMax", 52.0, "#5aa7f0"], ["Spatial Reasoner", 60.3, C.teal], ["Human", 95.7, C.orange]];
  els.push([hline(g, 80, base, 900, base, C.line, 2), 0.05]);
  const rects = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const x = 110 + i * 130;
    const rc = S("rect", {x: x, y: base, width: 84, height: 0, rx: 4, fill: b[2]}, g);
    rects.push([rc, b[1], 0.1 + i * 0.1]);
    els.push([TX(g, x + 42, base - b[1] * scale - 8, b[1].toFixed(1), {"text-anchor": "middle", fill: b[2] === "#3a4756" ? C.sub : b[2], "font-size": 12, "font-weight": "bold"}), 0.16 + i * 0.1]);
    els.push([TX(g, x + 42, base + 22, b[0], {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.14 + i * 0.1]);
  }
  els.push([TX(g, 480, 490, "60.3 best model vs 95.7 human - a 35-point gap left on the table", {"text-anchor": "middle", fill: C.teal, "font-size": 12}), 0.78]);
  return {
    update: function (t) {
      for (const a of els) a[0].setAttribute("opacity", ramp(t, a[1], 0.15));
      for (const r of rects) {
        const k = ramp(t, r[2], 0.3);
        r[0].setAttribute("height", r[1] * scale * k);
        r[0].setAttribute("y", base - r[1] * scale * k);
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
    TX(svg, 40, 54, "3DSRBench", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "2,772 human-written 3D spatial questions - and every model drops when the camera tilts. ICCV 2025", { "font-size": 17, fill: C.sub });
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