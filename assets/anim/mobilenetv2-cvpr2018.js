/* PaperAward animation — MobileNetV2 (CVPR 2018), id: mobilenetv2-cvpr2018
   Engine: vanilla JS + inline SVG, no libraries. 5 scenes. */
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

  /* ---- Scene 1: depthwise separable convs slash MACs ~8.4x ---- */
  step("Toy numbers: a 3x3 conv, 32 in and 128 out channels on 8x8 features costs 2,359,296 MACs; split it: 280,576.",
    "Cost = h·w·d_i·(k²+d_j) (Eq. 1) — 8 to 9x smaller at k=3 (§3.1).",
    function (g) {
      TX(g, 40, 128, "Scene 1 · one conv layer, two ways", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // left panel: standard 3x3 conv
      TX(g, 60, 168, "standard 3x3 conv · 8x8 · 32→128 ch", { "font-size": 15, fill: C.sub });
      var grid = [], i, j;
      for (i = 0; i < 64; i++) {
        grid.push(S("rect", { x: 60 + (i % 8) * 14, y: 184 + ((i / 8) | 0) * 14, width: 12, height: 12, rx: 2, fill: C.blue, opacity: 0.25 }, g));
      }
      S("rect", { x: 56, y: 180, width: 120, height: 120, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 210, 208, "every output pixel", { "font-size": 14, fill: C.dim });
      TX(g, 210, 228, "touches every input", { "font-size": 14, fill: C.dim });
      TX(g, 210, 248, "channel at all 9 taps", { "font-size": 14, fill: C.dim });
      // right panel: depthwise then pointwise
      TX(g, 480, 168, "depthwise 3x3, then pointwise 1x1", { "font-size": 15, fill: C.sub });
      var dw = [], pw = [];
      for (i = 0; i < 36; i++) {
        dw.push(S("rect", { x: 480 + (i % 6) * 16, y: 186 + ((i / 6) | 0) * 16, width: 14, height: 14, rx: 2, fill: C.teal, opacity: 0.25 }, g));
        pw.push(S("rect", { x: 640 + (i % 6) * 16, y: 186 + ((i / 6) | 0) * 16, width: 14, height: 14, rx: 2, fill: C.orange, opacity: 0.0 }, g));
      }
      TX(g, 528, 300, "one channel", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 590, 250, "+", { "font-size": 24, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M 612 244 L 630 250 L 612 256 Z", fill: C.sub }, g);
      TX(g, 688, 300, "mix channels", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      // cost bars
      S("line", { x1: 60, y1: 360, x2: 900, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      var std = S("rect", { x: 120, y: 360, width: 300, height: 0, rx: 4, fill: C.blue }, g);
      var sep = S("rect", { x: 540, y: 360, width: 300, height: 0, rx: 4, fill: C.teal }, g);
      var stdTx = TX(g, 270, 352, "2,359,296 MACs", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var sepTx = TX(g, 690, 352, "280,576 MACs", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 270, 384, "standard · 32→128 ch", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 690, 384, "depthwise + pointwise", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var cs = makeCounters(g, [
        { x: 200, v0: "0", from: 0, to: 8.41, delay: 0.15, fmt: function (v) { return v.toFixed(2) + "x"; }, label: "cheaper per layer", c: C.teal },
        { x: 480, v0: "9", label: "taps per depthwise filter" },
        { x: 760, v0: "h x w x d", label: "cost of pointwise 1x1" }
      ]);
      return {
        update: function (t) {
          var p1 = ease(clamp(t * 2.2, 0, 1));
          var p2 = ease(clamp(t * 2.2 - 0.6, 0, 1));
          std.setAttribute("height", String(70 * p1));
          std.setAttribute("y", String(360 - 70 * p1));
          stdTx.setAttribute("y", String(352 - 70 * p1));
          sep.setAttribute("height", String(70 * p2 / 8.41));
          sep.setAttribute("y", String(360 - 70 * p2 / 8.41));
          sepTx.setAttribute("y", String(352 - 70 * p2 / 8.41));
          for (var i = 0; i < 36; i++) pw[i].setAttribute("opacity", String(0.05 + 0.25 * p2));
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 2: ReLU at narrow widths destroys information ---- */
  step("ReLU zeroes half of every activation; in a 32-dim bottleneck that collapse is near-lossy, so bottlenecks stay linear.",
    "Narrow + ReLU = low-rank collapse (Fig. 1). The fix: never put ReLU on a narrow layer.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · the linear bottleneck lesson", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 160, "wide layer + ReLU: safe", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 540, 160, "narrow layer + ReLU: collapse", { "font-size": 16, "font-weight": 700, fill: C.red });
      // left: dense cloud clipped by ReLU stays high-dim
      var i, pts = [], pts2 = [];
      for (i = 0; i < 220; i++) {
        var cx = 60 + hash(i) * 320, cy = 180 + hash(i + 77) * 170;
        pts.push(S("circle", { cx: cx, cy: cy, r: 2.4, fill: C.teal, opacity: 0.55 }, g));
      }
      S("line", { x1: 60, y1: 350, x2: 380, y2: 350, stroke: C.sub, "stroke-width": 1 }, g);
      TX(g, 220, 372, "220 activations, half clipped to 0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 220, 392, "but 192 dims wide - the image still spans many directions", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      // right: narrow cloud collapses onto axes
      for (i = 0; i < 220; i++) {
        var ax = (hash(i + 31) * 4) | 0;
        var nx = 560 + ax * 60 + (hash(i + 5) - 0.5) * 10;
        var ny = 340 - hash(i + 13) * 150 * (hash(i + 99) > 0.5 ? 1 : 0);
        pts2.push(S("circle", { cx: nx, cy: 340, r: 2.4, fill: C.red, opacity: 0.55 }, g));
      }
      TX(g, 560, 362, "only 32 dims: ReLU kills most of the space,", { "font-size": 13, fill: C.dim });
      TX(g, 560, 382, "and the surviving signal is nearly rank-deficient", { "font-size": 13, fill: C.dim });
      var line = S("line", { x1: 470, y1: 150, x2: 470, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      var cs = makeCounters(g, [
        { x: 200, v0: "192", label: "expansion channels (t = 6, d = 32)", c: C.teal },
        { x: 480, v0: "ReLU6", label: "clamped at 6 - no blow-up" },
        { x: 760, v0: "linear", label: "projection keeps info intact", c: C.orange }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < pts.length; i++) {
            var p = ease(clamp(t * 1.8 - (i % 20) * 0.01, 0, 1));
            pts[i].setAttribute("opacity", String(0.55 * p));
          }
          for (var j = 0; j < pts2.length; j++) {
            var q = ease(clamp(t * 1.8 - (j % 20) * 0.01, 0, 1));
            pts2[j].setAttribute("cy", String(200 + (340 - 200) * q));
            pts2[j].setAttribute("opacity", String(0.55 * q));
          }
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 3: the inverted residual block ---- */
  step("Inverted residual: expand 32 to 192, filter depthwise, project back to 32 linearly; the shortcut runs between bottlenecks only.",
    "Thin - wide - thin: expand, depthwise 3x3, linear project (Fig. 2, Table 2).",
    function (g) {
      TX(g, 40, 128, "Scene 3 · anatomy of an inverted residual", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // three stages: in (thin), expanded (wide), out (thin)
      var stages = [
        { x: 90, w: 26, label: "112 x 112 x 32", sub: "bottleneck in" },
        { x: 320, w: 130, label: "112 x 112 x 192", sub: "expand 1x1 + BN + ReLU6" },
        { x: 620, w: 26, label: "112 x 112 x 32", sub: "project 1x1, linear" }
      ];
      var i, cols = [];
      for (i = 0; i < 3; i++) {
        var s = stages[i];
        cols.push(S("rect", { x: s.x, y: 170, width: s.w, height: 150, rx: 4, fill: i === 1 ? C.teal : C.blue, opacity: i === 1 ? 0.35 : 0.3 }, g));
        cols.push(S("rect", { x: s.x, y: 170, width: s.w, height: 150, rx: 4, fill: "none", stroke: i === 1 ? C.teal : C.blue, "stroke-width": 1.5 }, g));
      }
      // depthwise stripes inside wide stage
      for (i = 0; i < 10; i++) {
        S("line", { x1: 334 + i * 11, y1: 176, x2: 334 + i * 11, y2: 314, stroke: C.teal, "stroke-width": 2, opacity: 0.5 }, g);
      }
      TX(g, 103, 348, "32 ch", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 385, 348, "192 ch, 3x3 depthwise", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 633, 348, "32 ch", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 103, 370, "bottleneck", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 385, 370, "where the mixing happens", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 633, 370, "linear, no ReLU", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      // arrows
      S("path", { d: "M 130 245 L 300 245 L 300 238 L 316 248 L 300 258 L 300 251 L 130 251 Z", fill: C.sub, opacity: 0.7 }, g);
      S("path", { d: "M 460 245 L 600 245 L 600 238 L 616 248 L 600 258 L 600 251 L 460 251 Z", fill: C.sub, opacity: 0.7 }, g);
      // shortcut between bottlenecks (only when widths match, stride 1)
      S("path", { d: "M 103 168 C 103 128, 633 128, 633 168", fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      S("path", { d: "M 627 158 L 633 172 L 640 158 Z", fill: C.orange }, g);
      TX(g, 368, 158, "identity shortcut - bottlenecks only (stride 1, equal width)", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var cs = makeCounters(g, [
        { x: 200, v0: "t = 6", label: "expansion ratio", c: C.teal },
        { x: 480, v0: "9", label: "MACs per depthwise tap" },
        { x: 760, v0: "1x1", label: "no ReLU on the way out", c: C.orange }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.6, 0, 1));
          for (var i = 0; i < 3; i++) cols[i * 2].setAttribute("opacity", String((i === 1 ? 0.35 : 0.3) * (0.3 + 0.7 * p)));
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 4: accuracy vs compute frontier (Table 4) ---- */
  step("Plotting ImageNet top-1 against MAdds, MobileNetV2 sits above MobileNetV1 and ShuffleNet at every budget (Table 4).",
    "Same compute, more accuracy: the whole MV2 family dominates the 2018 frontier.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · accuracy per MAC (Table 4)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // axes: x = MAdds 100..700, y = top-1 68..76
      var x0 = 120, x1 = 900, y0 = 380, y1 = 160;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: 140, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 - 10, 384, "68%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, x0 - 10, 304, "72%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      TX(g, x0 - 10, 224, "76%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      S("line", { x1: x0, y1: 300, x2: x1, y2: 300, stroke: C.line, "stroke-width": 1, opacity: 0.5 }, g);
      S("line", { x1: x0, y1: 220, x2: x1, y2: 220, stroke: C.line, "stroke-width": 1, opacity: 0.5 }, g);
      TX(g, x1, 404, "MAdds (millions)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      TX(g, x0 + 6, 152, "top-1 %", { "font-size": 14, fill: C.dim });
      function px(m) { return x0 + (m - 100) / 600 * (x1 - x0); }
      function py(a) { return y0 - (a - 68) / 8 * (y0 - y1); }
      var pts = [
        { n: "MV1", m: 575, a: 70.6, c: C.dim, lab: "up" },
        { n: "ShuffleNet(1.5)", m: 292, a: 71.5, c: C.dim, lab: "left" },
        { n: "NasNet-A", m: 564, a: 74.0, c: C.sub, lab: "down" },
        { n: "MV2", m: 300, a: 72.0, c: C.teal, lab: "up" },
        { n: "MV2(1.4)", m: 585, a: 74.7, c: C.teal, lab: "up" }
      ];
      var dots = [], i;
      for (i = 0; i < pts.length; i++) {
        var cx = px(pts[i].m), cy = py(pts[i].a);
        dots.push(S("circle", { cx: cx, cy: cy, r: 8, fill: pts[i].c }, g));
        var la = { "font-size": 14, "font-weight": 700, fill: pts[i].c, "text-anchor": "middle" };
        if (pts[i].lab === "left") { la["text-anchor"] = "end"; TX(g, cx - 14, cy + 5, pts[i].n + "  " + pts[i].a + "%", la); }
        else if (pts[i].lab === "down") TX(g, cx, cy + 26, pts[i].n + "  " + pts[i].a + "%", la);
        else TX(g, cx, cy - 16, pts[i].n + "  " + pts[i].a + "%", la);
      }
      // MV2 frontier line
      var fr = S("path", { d: "M " + px(300) + " " + py(72.0) + " L " + px(585) + " " + py(74.7), fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0.8 }, g);
      var cs = makeCounters(g, [
        { x: 200, v0: "72.0%", label: "MV2 top-1 @ 300M MAdds", c: C.teal },
        { x: 480, v0: "74.7%", label: "MV2(1.4) top-1", c: C.teal },
        { x: 760, v0: "+0.5%", label: "MV2 beats ShuffleNet(1.5)", c: C.teal }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++) {
            var p = ease(clamp(t * 2 - i * 0.12, 0, 1));
            dots[i].setAttribute("r", String(8 * p));
            dots[i].setAttribute("opacity", String(p));
          }
          fr.setAttribute("opacity", String(0.8 * ease(clamp(t * 1.5 - 0.4, 0, 1))));
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 5: headline results ---- */
  step("Headline: 72.0% ImageNet top-1 with 3.4M params at 300M MAdds - 75 ms on a Pixel phone (Table 4).",
    "72.0% top-1 · 3.4M params · 300M MAdds · 75 ms - MobileNetV2 for the edge (Table 4).",
    function (g) {
      TX(g, 40, 128, "Scene 5 · what 72.0% costs", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("line", { x1: 60, y1: 360, x2: 900, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      var rows = [
        { n: "MV1 + SSDLite", v: 270, txt: "270 ms", c: C.dim },
        { n: "MV2 + SSDLite", v: 200, txt: "200 ms", c: C.sub },
        { n: "MV2 @ 1.4x", v: 143, txt: "143 ms", c: C.blue },
        { n: "MV2", v: 75, txt: "75 ms", c: C.teal }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < 4; i++) {
        var cx = 190 + i * 195;
        bars.push(S("rect", { x: cx - 55, y: 360, width: 110, height: 0, rx: 5, fill: rows[i].c }, g));
        vals.push(TX(g, cx, 352, rows[i].txt, { "font-size": 16, "font-weight": 700, fill: rows[i].c, "text-anchor": "middle" }));
        TX(g, cx, 384, rows[i].n, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 408, "ImageNet latency · MV2 also: 22.1 mAP COCO, 71.8 mAP VOC 2007", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var cs = makeCounters(g, [
        { x: 140, v0: "0", from: 0, to: 72.0, fmt: function (v) { return v.toFixed(1) + "%"; }, label: "ImageNet top-1", c: C.teal },
        { x: 390, v0: "0", from: 0, to: 3.4, delay: 0.08, fmt: function (v) { return v.toFixed(1) + "M"; }, label: "parameters" },
        { x: 620, v0: "0", from: 0, to: 300, delay: 0.16, fmt: commas, label: "MAdds" },
        { x: 840, v0: "0", from: 0, to: 75, delay: 0.24, fmt: function (v) { return Math.round(v) + " ms"; }, label: "latency, Pixel phone", c: C.teal }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var p = ease(clamp(t * 1.7 - i * 0.13, 0, 1));
            var h = rows[i].v / 270 * 165 * p;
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
    TX(svg, 40, 54, "How MobileNetV2 made cheap convs accurate", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Inverted residuals + linear bottlenecks · CVPR 2018 · 72.0% top-1 at 75 ms", { "font-size": 17, fill: C.sub });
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