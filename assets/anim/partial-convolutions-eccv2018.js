(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
function ph(e, a, b) { return clamp((e - a) / (b - a), 0, 1); }

// ---------- Scene 1: the placeholder problem ----------
step("Standard convolutions average placeholder values too, dragging the hole output down.", "Section 1", function (g) {
  var labels = ["0.6", "HOLE\nplaceholder 0", "0.8"];
  var px = [];
  for (var i = 0; i < 3; i++) {
    px.push(box(g, 60 + i * 110, 130, 96, 64, labels[i], i === 1 ? C.dim : C.blue, 13));
  }
  var ar = arrow(g, 400, 162, 520, 162, C.sub);
  var f1 = TX(g, 60, 262, "3-tap average at the hole:  (0.6 + 0 + 0.8) / 3 = 0.47", { "opacity": 0, "font-size": 17, fill: C.ink });
  var f2 = TX(g, 60, 300, "The fake 0 enters the sum like real data.", { "opacity": 0, "font-size": 15, fill: C.sub });
  var b1 = bar(g, 590, 440, 84, C.red, 0.47, 0.8, 240, "0.47");
  var b2 = bar(g, 720, 440, 84, C.teal, 0.7, 0.8, 240, "0.70");
  var l1 = TX(g, 590, 466, "Conv output", { "opacity": 0, "font-size": 13, fill: C.sub });
  var l2 = TX(g, 720, 466, "True visible mean", { "opacity": 0, "font-size": 13, fill: C.sub });
  return {
    update: function (e) {
      show(px, ph(e, 0.0, 0.2));
      show(ar, ph(e, 0.2, 0.32));
      show([f1, f2], ph(e, 0.25, 0.45));
      show([b1.rect, b2.rect, b1.val, b2.val, l1, l2], ph(e, 0.4, 0.52));
      b1.set(ph(e, 0.45, 0.8));
      b2.set(ph(e, 0.45, 0.8));
    }
  };
});

// ---------- Scene 2: partial convolution ----------
step("Partial convolution drops the masked tap and rescales by the valid fraction.", "Eq. 1", function (g) {
  var labels = ["0.6", "0", "0.8"];
  var px = [];
  for (var i = 0; i < 3; i++) {
    px.push(box(g, 60 + i * 110, 120, 96, 52, labels[i], i === 1 ? C.dim : C.blue, 15));
  }
  var ms = [];
  var mm = ["m = 1", "m = 0", "m = 1"];
  for (var j = 0; j < 3; j++) {
    ms.push(TX(g, 78 + j * 110, 198, mm[j], { "opacity": 0, "font-size": 13, fill: j === 1 ? C.dim : C.teal }));
  }
  var f1 = TX(g, 60, 256, "masked sum:   (0.6 + 0.8) / 3 = 0.47   over 3 taps", { "opacity": 0, "font-size": 15, fill: C.sub });
  var f2 = TX(g, 60, 288, "valid taps:   2   ->   rescale by 3/2", { "opacity": 0, "font-size": 15, fill: C.sub });
  var f3 = TX(g, 60, 324, "output:   0.47 x 3/2 = 0.70", { "opacity": 0, "font-size": 17, fill: C.teal, "font-weight": 700 });
  var b1 = bar(g, 590, 440, 84, C.red, 0.47, 0.8, 240, "0.47");
  var b2 = bar(g, 590 + 130, 440, 84, C.teal, 0.7, 0.8, 240, "0.70");
  var l1 = TX(g, 590, 466, "Conv", { "opacity": 0, "font-size": 13, fill: C.sub });
  var l2 = TX(g, 720, 466, "PConv", { "opacity": 0, "font-size": 13, fill: C.sub });
  return {
    update: function (e) {
      show(px, ph(e, 0.0, 0.15));
      show(ms, ph(e, 0.12, 0.28));
      show(f1, ph(e, 0.22, 0.36));
      show(f2, ph(e, 0.36, 0.5));
      show(f3, ph(e, 0.5, 0.62));
      show([b1.rect, b2.rect, b1.val, b2.val, l1, l2], ph(e, 0.4, 0.55));
      b1.set(ph(e, 0.45, 0.85));
      b2.set(ph(e, 0.45, 0.85));
    }
  };
});

// ---------- Scene 3: mask update / context propagation ----------
step("A fixed all-ones convolution grows the valid region inward, one kernel width per layer.", "Eq. 2", function (g) {
  function ring(r) {
    // cells valid at depth r (Chebyshev distance from border <= r) for a 7x7 grid
    var cells = [];
    for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) {
      if (Math.min(x, y, 6 - x, 6 - y) <= r) cells.push([x, y]);
    }
    return cells;
  }
  var depths = [0, 1, 3];
  var names = ["mask M", "after 1 pconv", "after 2 pconv"];
  var grids = [];
  for (var k = 0; k < 3; k++) {
    var gx = 90 + k * 300, gy = 140;
    var gg = S("g", {}, g);
    var all = S("rect", { x: gx - 3, y: gy - 3, width: 104, height: 104, fill: "none", stroke: C.line }, gg);
    var valid = {};
    var cells = ring(depths[k]);
    for (var c = 0; c < cells.length; c++) valid[cells[c][0] + "," + cells[c][1]] = 1;
    for (var y2 = 0; y2 < 7; y2++) for (var x2 = 0; x2 < 7; x2++) {
      S("rect", {
        x: gx + x2 * 14, y: gy + y2 * 14, width: 13, height: 13,
        fill: valid[x2 + "," + y2] ? C.teal : "#1a222c", stroke: "none", opacity: 0.9
      }, gg);
    }
    var nm = TX(g, gx, gy + 126, names[k], { "opacity": 0, "font-size": 14, fill: C.sub });
    grids.push({ gg: gg, nm: nm });
  }
  var a1 = arrow(g, 205, 192, 375, 192, C.sub);
  var a2 = arrow(g, 505, 192, 675, 192, C.sub);
  var f1 = TX(g, 90, 330, "m' = 1 whenever any tap saw a valid input  (all-ones conv, no bias)", { "opacity": 0, "font-size": 16, fill: C.ink });
  var f2 = TX(g, 90, 372, "Validity spreads one kernel width per layer; no parameters to learn.", { "opacity": 0, "font-size": 15, fill: C.sub });
  var f3 = TX(g, 90, 410, "Stack enough layers and even deep hole interiors see real context.", { "opacity": 0, "font-size": 15, fill: C.sub });
  return {
    update: function (e) {
      show(grids[0].gg, ph(e, 0.0, 0.18));
      show(grids[0].nm, ph(e, 0.1, 0.22));
      show(a1, ph(e, 0.22, 0.32));
      show(grids[1].gg, ph(e, 0.3, 0.48));
      show(grids[1].nm, ph(e, 0.42, 0.54));
      show(a2, ph(e, 0.52, 0.62));
      show(grids[2].gg, ph(e, 0.6, 0.78));
      show(grids[2].nm, ph(e, 0.72, 0.84));
      show([f1, f2, f3], ph(e, 0.6, 0.85));
    }
  };
});

// ---------- Scene 4: the full pipeline ----------
step("Every convolution becomes a partial conv; the last layer copies known pixels exactly.", "Section 3", function (g) {
  var b1 = box(g, 50, 200, 180, 92, "Corrupted image I\n+ binary mask M", C.blue, 13);
  var b2 = box(g, 290, 200, 180, 92, "Encoder\nall convs -> pconv", C.blue, 13);
  var b3 = box(g, 530, 200, 180, 92, "Decoder\nskips: features + masks", C.blue, 13);
  var b4 = box(g, 770, 200, 150, 92, "Final pconv\ncopies known px", C.teal, 13);
  var a1 = arrow(g, 232, 246, 288, 246, C.sub);
  var a2 = arrow(g, 472, 246, 528, 246, C.sub);
  var a3 = arrow(g, 712, 246, 768, 246, C.sub);
  var n1 = TX(g, 50, 352, "Inference: 0.029 s for a 512 x 512 image on one V100.", { "opacity": 0, "font-size": 15, fill: C.sub });
  var n2 = TX(g, 50, 386, "Fine-tuning freezes batch-norm in the encoder so hole stats cannot contaminate it.", { "opacity": 0, "font-size": 15, fill: C.sub });
  var n3 = TX(g, 50, 420, "Trained with L1 on hole + valid, VGG perceptual, Gram style, and TV losses.", { "opacity": 0, "font-size": 15, fill: C.sub });
  return {
    update: function (e) {
      show(b1, ph(e, 0.0, 0.12));
      show(a1, ph(e, 0.1, 0.18));
      show(b2, ph(e, 0.16, 0.28));
      show(a2, ph(e, 0.26, 0.34));
      show(b3, ph(e, 0.32, 0.44));
      show(a3, ph(e, 0.42, 0.5));
      show(b4, ph(e, 0.48, 0.6));
      show(n1, ph(e, 0.55, 0.7));
      show(n2, ph(e, 0.65, 0.8));
      show(n3, ph(e, 0.75, 0.9));
    }
  };
});

// ---------- Scene 5: headline result (Table 1 PSNR) ----------
step("PConv beats the identical Conv network at five of six hole sizes on Places2.", "Table 1", function (g) {
  var ratios = ["(0.01,0.1]", "(0.1,0.2]", "(0.2,0.3]", "(0.3,0.4]", "(0.4,0.5]", "(0.5,0.6]"];
  var conv = [33.21, 27.30, 24.23, 21.79, 20.20, 18.24];
  var pcv = [33.75, 27.71, 24.54, 22.01, 20.34, 18.21];
  var hdr = TX(g, 90, 140, "PSNR (dB), Places2 test, no-border masks", { "opacity": 0, "font-size": 15, fill: C.sub });
  var lg1r = S("rect", { x: 640, y: 126, width: 14, height: 14, fill: C.red, opacity: 0 }, g);
  var lg1 = TX(g, 660, 138, "Conv", { "opacity": 0, "font-size": 13, fill: C.sub });
  var lg2r = S("rect", { x: 730, y: 126, width: 14, height: 14, fill: C.teal, opacity: 0 }, g);
  var lg2 = TX(g, 750, 138, "PConv", { "opacity": 0, "font-size": 13, fill: C.sub });
  var bars = [];
  var labs = [];
  for (var i = 0; i < 6; i++) {
    var gx = 95 + i * 138;
    bars.push(bar(g, gx, 430, 44, C.red, conv[i], 36, 250, conv[i].toFixed(2)));
    bars.push(bar(g, gx + 50, 430, 44, C.teal, pcv[i], 36, 250, pcv[i].toFixed(2)));
    labs.push(TX(g, gx + 4, 456, ratios[i], { "opacity": 0, "font-size": 12, fill: C.sub }));
  }
  var foot = TX(g, 90, 484, "PConv wins at every size except the largest, where PSNR is a wash (18.21 vs 18.24).", { "opacity": 0, "font-size": 13, fill: C.dim });
  return {
    update: function (e) {
      show([hdr, lg1r, lg1, lg2r, lg2], ph(e, 0.0, 0.12));
      show(labs, ph(e, 0.1, 0.25));
      var nodes = [];
      for (var b = 0; b < bars.length; b++) nodes.push(bars[b].rect, bars[b].val);
      show(nodes, ph(e, 0.15, 0.3));
      for (var b2 = 0; b2 < bars.length; b2++) bars[b2].set(ph(e, 0.2 + b2 * 0.035, 0.5 + b2 * 0.035));
      show(foot, ph(e, 0.8, 0.95));
    }
  };
});
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Partial Convolutions: Mask-Aware Inpainting", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Average only valid taps, grow the mask · ECCV 2018 · Liu et al.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();