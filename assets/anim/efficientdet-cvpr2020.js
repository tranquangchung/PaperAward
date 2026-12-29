/* Adversarial Discriminative Domain Adaptation (CVPR 2017)
 * — Tzeng, Hoffman, Saenko, Darrell. UC Berkeley / TTIC.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adda-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ================= Scene 1: the cost problem ================= */
  step("Two regimes, same story: matching accuracy at a fraction of the compute.",
    "Prior detectors bought accuracy with enormous compute", function (g) {
      var lp = panel(g, 40, 112, 425, 330, { title: "Low-accuracy regime", tcolor: C.ink });
      var rp = panel(g, 495, 112, 425, 330, { title: "High-accuracy regime", tcolor: C.ink });
      function row(p, x, y, name, nameCol, ap, flops, bw, bwCol) {
        TX(p, x, y, name, { "font-size": 16, "font-weight": 700, fill: nameCol });
        TX(p, x, y + 24, ap + " AP", { "font-size": 15, fill: C.ink });
        var bar = S("rect", { x: x, y: y + 34, width: 0, height: 16, rx: 4, fill: bwCol }, p);
        TX(p, x + bw + 10, y + 47, flops + " FLOPs", { "font-size": 14, fill: C.sub });
        return bar;
      }
      var b1 = row(lp, 62, 168, "YOLOv3", C.red, "33.0", "71B", 280, C.red);
      var b2 = row(lp, 62, 268, "EfficientDet-D0", C.teal, "33.8", "2.5B", 280, C.teal);
      var n1 = TX(lp, 62, 400, "", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var b3 = row(rp, 517, 168, "AmoebaNet + NAS-FPN + AA", C.red, "50.7", "3045B", 300, C.red);
      var b4 = row(rp, 517, 268, "EfficientDet-D7x", C.teal, "55.1", "410B", 300, C.teal);
      var n2 = TX(rp, 517, 400, "", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 480, 470, "EfficientDet beats the prior state of the art by +4 AP with 7x fewer FLOPs",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (e) {
          var e1 = ease(e * 2), e2 = ease(e * 2 - 0.5);
          b1.setAttribute("width", 280 * clamp(e1 * 1.6, 0, 1));
          b2.setAttribute("width", 52 * clamp(e1 * 1.6 - 0.6, 0, 1));
          b3.setAttribute("width", 300 * clamp(e2 * 1.6, 0, 1));
          b4.setAttribute("width", 117 * clamp(e2 * 1.6 - 0.6, 0, 1));
          n1.textContent = e > 0.55 ? "same accuracy, 28x fewer FLOPs" : "";
          n2.textContent = e > 0.75 ? "+4 AP, 13x-42x cheaper family" : "";
        }
      };
    });

  /* ================= Scene 2: FPN vs BiFPN topology ================= */
  step("BiFPN prunes single-input nodes, adds same-level edges, and repeats the layer.",
    "Information now flows both directions, many times", function (g) {
      var lp = panel(g, 40, 112, 400, 320, { title: "FPN: top-down only", tcolor: C.ink });
      var rp = panel(g, 520, 112, 400, 320, { title: "BiFPN: bidirectional, repeated", tcolor: C.ink });
      var names = ["P7 / 128", "P6 / 64", "P5 / 32", "P4 / 16", "P3 / 8"];
      var cols = { red: C.red, orange: C.orange, green: "#7bc862", blue: C.blue, teal: C.teal };
      var keys = ["red", "orange", "green", "blue", "teal"];
      var fdn = [];
      for (var i = 0; i < 5; i++) {
        var y = 170 + i * 52;
        TX(lp, 70, y + 5, names[i], { "font-size": 14, fill: C.sub });
        var c = S("circle", { cx: 250, cy: y, r: 13, fill: cols[keys[i]], stroke: C.line }, lp);
        if (i < 4) fdn.push(sarr(lp, 250, y + 14, 250, y + 38, C.blue, 2.5));
        TX(rp, 550, y + 5, names[i], { "font-size": 14, fill: C.sub });
      }
      var ins = [], fus = [], edges = [], up = [], down = [];
      for (var j = 0; j < 5; j++) {
        var yy = 170 + j * 52;
        ins.push(S("circle", { cx: 700, cy: yy, r: 10, fill: "none", stroke: C.dim }, rp));
        fus.push(S("circle", { cx: 790, cy: yy, r: 13, fill: cols[keys[j]], stroke: C.line }, rp));
        edges.push(sarr(rp, 712, yy, 775, yy, C.dim, 2));
        if (j < 4) { down.push(sarr(rp, 790, yy + 14, 790, yy + 38, C.blue, 2.5));
                      up.push(sarr(rp, 802, yy + 38, 802, yy + 14, C.red, 2.5)); }
      }
      TX(rp, 908, 415, "same-level edges", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, 480, 462, "1 remove single-input nodes   2 add same-level edges   3 repeat the whole layer 3+ times",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var rep = TX(g, 480, 486, "", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (e) {
          var eA = ease(e * 2.2), eB = ease(e * 2 - 0.4), eC = ease(e * 2.4 - 1.1);
          for (var k = 0; k < fdn.length; k++) fdn[k].grow(clamp(eA * 1.4 - k * 0.22, 0, 1));
          for (var m = 0; m < edges.length; m++) edges[m].grow(clamp(eB * 1.5 - m * 0.1, 0, 1));
          for (var n = 0; n < down.length; n++) { down[n].grow(clamp(eC * 1.4 - n * 0.18, 0, 1));
                                                  up[n].grow(clamp(eC * 1.4 - n * 0.18, 0, 1)); }
          rep.textContent = eC > 0.9 ? "each repetition re-fuses already-fused features" : "";
        }
      };
    });

  /* ================= Scene 3: weighted fusion ================= */
  step("Every fusion input gets a learned weight - normalized by division, not softmax.",
    "Fast normalized fusion: same accuracy, up to 30% faster on GPUs", function (g) {
      var inputs = [
        { y: 160, lab: "P6 in" }, { y: 235, lab: "P6 top-down" }, { y: 310, lab: "P5 out, upsampled" }
      ];
      var ws = ["w1", "w2", "w3"];
      var node = S("circle", { cx: 350, cy: 235, r: 26, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 350, 241, "Conv", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var arrs = [], wls = [];
      for (var i = 0; i < 3; i++) {
        TX(g, 70, inputs[i].y + 5, inputs[i].lab, { "font-size": 15, fill: C.sub });
        S("rect", { x: 60, y: inputs[i].y - 16, width: 8, height: 22, rx: 2,
          fill: [C.orange, C.blue, C.teal][i] }, g);
        arrs.push(sarr(g, 235, inputs[i].y, 322, 235 + (i - 1) * 14, C.sub, 2.5));
        wls.push(TX(g, 265, inputs[i].y - 6, ws[i], { "font-size": 16, "font-weight": 700, fill: C.orange }));
      }
      var out = sarr(g, 378, 235, 470, 235, C.teal, 3);
      TX(g, 480, 240, "P6 out", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rp = panel(g, 560, 120, 360, 290, { title: "Fast normalized fusion", tcolor: C.teal });
      eqLine(rp, 585, 175, [
        { t: "O = Σ " }, { t: "w" }, { t: "i", m: "sub" }, { t: " / (ε + Σ " },
        { t: "w" }, { t: "j", m: "sub" }, { t: ") · I" }, { t: "i", m: "sub" }
      ], { "font-size": 20 });
      var bullets = [
        "ReLU keeps every w ≥ 0",
        "normalized weights still sum to 1",
        "no softmax: up to 30% faster on GPUs",
        "accuracy within 0.11 AP of softmax",
        "ε = 0.0001 prevents division by zero"
      ];
      var bts = [];
      for (var b = 0; b < bullets.length; b++) {
        bts.push(TX(rp, 585, 225 + b * 32, "", { "font-size": 15, fill: C.sub }));
      }
      TX(g, 70, 400, "weights change rapidly during training - inputs contribute unequally",
        { "font-size": 15, fill: C.dim });
      return {
        update: function (e) {
          for (var k = 0; k < arrs.length; k++) {
            arrs[k].grow(clamp(e * 2 - k * 0.2, 0, 1));
            wls[k].setAttribute("opacity", e > 0.25 + k * 0.12 ? 1 : 0);
          }
          out.grow(clamp(e * 2 - 0.5, 0, 1));
          for (var b = 0; b < bts.length; b++) {
            bts[b].textContent = e > 0.3 + b * 0.12 ? bullets[b] : "";
            bts[b].setAttribute("opacity", e > 0.3 + b * 0.12 ? 1 : 0.25);
          }
        }
      };
    });  /* ================= Scene 4: compound scaling ================= */
  step("One coefficient phi scales backbone, BiFPN, heads, and resolution together.",
    "Compound scaling: D0 (phi = 0) through D7 (phi = 7)", function (g) {
      var ep = panel(g, 40, 112, 420, 250, { title: "The four scaling rules", tcolor: C.ink });
      eqLine(ep, 65, 165, [{ t: "W" }, { t: "bifpn", m: "sub" }, { t: " = 64 · 1.35" }, { t: "φ" }], { "font-size": 19 });
      eqLine(ep, 65, 210, [{ t: "D" }, { t: "bifpn", m: "sub" }, { t: " = 3 + φ" }], { "font-size": 19 });
      eqLine(ep, 65, 255, [{ t: "D" }, { t: "head", m: "sub" }, { t: " = 3 + ⌊φ / 3⌋" }], { "font-size": 19 });
      eqLine(ep, 65, 300, [{ t: "R" }, { t: "input", m: "sub" }, { t: " = 512 + 128 · φ" }], { "font-size": 19 });
      TX(ep, 65, 340, "backbone: reuse EfficientNet-B0 ... B6 checkpoints", { "font-size": 14, fill: C.dim });
      var rows = [
        { lab: "resolution", a: "512", b: "1536", wa: 26, wb: 78, col: C.blue },
        { lab: "BiFPN width", a: "64", b: "384", wa: 12, wb: 78, col: C.teal },
        { lab: "BiFPN layers", a: "3", b: "8", wa: 12, wb: 62, col: C.orange },
        { lab: "head layers", a: "3", b: "5", wa: 12, wb: 30, col: C.red }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 165 + i * 66;
        TX(g, 480, y + 4, rows[i].lab, { "font-size": 15, fill: C.sub });
        var ba = S("rect", { x: 480, y: y + 14, width: rows[i].wa, height: 13, rx: 3, fill: rows[i].col, opacity: 0.45 }, g);
        var bb = S("rect", { x: 480, y: y + 31, width: 0, height: 13, rx: 3, fill: rows[i].col }, g);
        var ta = TX(g, 480 + rows[i].wa + 8, y + 25, "D0: " + rows[i].a, { "font-size": 13, fill: C.dim });
        var tb = TX(g, 488, y + 42, "D7: " + rows[i].b, { "font-size": 13, fill: C.ink });
        bars.push([ba, bb, ta, tb, rows[i]]);
      }
      var note = TX(g, 40, 470, "", { "font-size": 16, "font-weight": 700, fill: C.teal });
      return {
        update: function (e) {
          for (var k = 0; k < bars.length; k++) {
            var bk = bars[k], r = bk[4];
            var ek = ease(clamp(e * 1.8 - k * 0.15, 0, 1));
            bk[1].setAttribute("width", r.wb * ek);
            bk[3].setAttribute("opacity", ek > 0.85 ? 1 : 0);
          }
          note.textContent = e > 0.85 ? "D7x adds a bigger B7 backbone and one extra feature level" : "";
        }
      };
    });

  /* ================= Scene 5: COCO results ================= */
  step("The whole family climbs the accuracy-compute frontier, single-model single-scale.",
    "COCO test-dev AP (Table 2)", function (g) {
      var data = [
        ["D0 (512)", 34.6, "2.5B"], ["D1 (640)", 40.5, "6.1B"], ["D2 (768)", 43.9, "11B"],
        ["D3 (896)", 47.2, "25B"], ["D4 (1024)", 49.7, "55B"], ["D5 (1280)", 51.5, "135B"],
        ["D6 (1280)", 52.6, "226B"], ["D7x (1536)", 55.1, "410B"]
      ];
      TX(g, 60, 128, "EfficientDet family on COCO", { "font-size": 15, fill: C.sub });
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var y = 142 + i * 42;
        TX(g, 60, y + 17, data[i][0], { "font-size": 15, fill: i === 7 ? C.ink : C.sub,
          "font-weight": i === 7 ? 700 : 400 });
        var w = (data[i][1] - 32) * 13.5;
        var bar = S("rect", { x: 195, y: y + 2, width: 0, height: 20, rx: 4,
          fill: i === 7 ? C.orange : C.teal, opacity: i === 7 ? 1 : 0.55 + i * 0.05 }, g);
        var ta = TX(g, 205 + w, y + 18, data[i][1].toFixed(1) + " AP · " + data[i][2],
          { "font-size": 14, fill: C.ink });
        bars.push([bar, ta, w]);
      }
      var note = TX(g, 60, 478, "", { "font-size": 15, fill: C.dim });
      return {
        update: function (e) {
          for (var k = 0; k < bars.length; k++) {
            var ek = ease(clamp(e * 1.9 - k * 0.08, 0, 1));
            bars[k][0].setAttribute("width", bars[k][2] * ek);
            bars[k][1].setAttribute("opacity", ek > 0.9 ? 1 : 0);
          }
          note.textContent = e > 0.9 ? "4x-9x smaller and 13x-42x fewer FLOPs than comparable detectors" : "";
        }
      };
    });

  /* ================= Scene 6: headline ================= */
  step("State-of-the-art accuracy at a fraction of the cost - one family, any budget.",
    "EfficientDet: BiFPN + compound scaling", function (g) {
      var tiles = [
        { x: 40, y: 120, big: "55.1 AP", col: C.teal, sub: "state of the art, COCO test-dev" },
        { x: 500, y: 120, big: "410B", col: C.ink, sub: "FLOPs - 7x fewer than prior best" },
        { x: 40, y: 270, big: "77M", col: C.ink, sub: "params - vs 209M AmoebaNet+NAS-FPN+AA" },
        { x: 500, y: 270, big: "4.1x / 10.8x", col: C.orange, sub: "faster on GPU / CPU than prior detectors" }
      ];
      var tgs = [];
      for (var i = 0; i < tiles.length; i++) {
        var t = tiles[i];
        var p = panel(g, t.x, t.y, 420, 125, { stroke: C.line });
        var big = TX(p, t.x + 210, t.y + 62, t.big, { "font-size": 40, "font-weight": 800,
          fill: t.col, "text-anchor": "middle" });
        var sub = TX(p, t.x + 210, t.y + 98, t.sub, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        tgs.push([p, big, sub]);
      }
      var bp = panel(g, 40, 420, 880, 58, { fill: "#12241f", stroke: C.teal, rx: 12 });
      var bt = TX(bp, 480, 456, "Weighted bidirectional fusion + one-coefficient scaling = accurate AND cheap detection",
        { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (e) {
          for (var k = 0; k < tgs.length; k++) {
            var ek = ease(clamp(e * 2.2 - k * 0.22, 0, 1));
            tgs[k][0].setAttribute("opacity", ek);
            tgs[k][1].setAttribute("opacity", ek);
            tgs[k][2].setAttribute("opacity", ek);
          }
          var eb = ease(clamp(e * 2.2 - 0.9, 0, 1));
          bp.setAttribute("opacity", eb);
          bt.setAttribute("opacity", eb);
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "EfficientDet: Scalable and Efficient Object Detection", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Tan, Pang & Le - Google Brain · CVPR 2020 · weighted bidirectional fusion + compound scaling", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
