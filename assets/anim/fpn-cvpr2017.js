/* PaperAward animation — Feature Pyramid Networks (CVPR 2017), id: fpn-cvpr2017
   Engine: vanilla JS + inline SVG, no libraries. 7 scenes. */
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

  /* ---- Scene 1: the scale problem, two answers ---- */
  step("Detecting all sizes used to mean an image pyramid. FPN instead reuses the pyramid the ConvNet already computes.",
    "Image pyramids: one detector run per scale. FPN: one run, four fused levels P2–P5 (§1, Fig. 1).",
    function (g) {
      TX(g, 40, 128, "Scene 1 · two ways to fight scale", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // left: image pyramid
      TX(g, 60, 160, "Option A - image pyramid (old)", { "font-size": 16, "font-weight": 700, fill: C.red });
      var scales = [[70, 186, 120, 90, "1x"], [215, 198, 85, 64, "1/sqrt(2)"], [320, 208, 60, 45, "1/4"]];
      for (var i = 0; i < scales.length; i++) {
        var s = scales[i];
        S("rect", { x: s[0], y: s[1], width: s[2], height: s[3], rx: 4, fill: C.red, opacity: 0.16 + 0.08 * i, stroke: C.red, "stroke-width": 1.5 }, g);
        TX(g, s[0] + s[2] / 2, s[1] + s[3] / 2 + 5, s[4], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (i < 2) S("path", { d: "M " + (s[0] + s[2] + 8) + " " + (s[1] + s[3] / 2) + " l 16 0 m -6 -5 l 6 5 l -6 5", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      }
      TX(g, 60, 310, "the detector runs once per scale;", { "font-size": 14, fill: C.dim });
      TX(g, 60, 330, "cost multiplies, small objects finally seen", { "font-size": 14, fill: C.dim });
      TX(g, 60, 366, "but single-scale baselines miss small objects:", { "font-size": 14, fill: C.dim });
      TX(g, 60, 388, "RPN on conv4 gets only 32.0 AR on small boxes", { "font-size": 14, "font-weight": 700, fill: C.sub });
      // right: FPN single pass
      TX(g, 520, 160, "Option B - one pass + FPN (this paper)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("rect", { x: 520, y: 186, width: 120, height: 90, rx: 4, fill: C.teal, opacity: 0.16, stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 580, 236, "1 image", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M 650 231 l 26 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      var lv = [[690, 182, 190, 22], [690, 210, 152, 22], [690, 238, 114, 22], [690, 266, 76, 22]];
      var lvn = ["P2 fine", "P3", "P4", "P5 semantic"];
      for (var j = 0; j < 4; j++) {
        S("rect", { x: lv[j][0], y: lv[j][1], width: lv[j][2], height: lv[j][3], rx: 3, fill: C.teal, opacity: 0.25 + 0.18 * j, stroke: C.teal, "stroke-width": 1 }, g);
        TX(g, lv[j][0] + 8, lv[j][1] + 16, lvn[j], { "font-size": 12, fill: C.ink });
      }
      TX(g, 520, 316, "one forward pass builds all four levels;", { "font-size": 14, fill: C.dim });
      TX(g, 520, 336, "detail from shallow, meaning from deep", { "font-size": 14, fill: C.dim });
      TX(g, 520, 372, "Result: small-object proposal recall", { "font-size": 14, fill: C.dim });
      TX(g, 520, 394, "32.0 -> 44.9 AR  (+12.9, Table 1)", { "font-size": 14, "font-weight": 700, fill: C.teal });
    });

  /* ---- Scene 2: bottom-up pathway, the pyramid inside the ConvNet ---- */
  step("A ResNet backbone already produces feature maps at strides 4, 8, 16 and 32 - C2 to C5 - for free.",
    "Bottom-up pathway: last residual block of each stage; C5 semantic, C2 localizing (Fig. 2, §3.1).",
    function (g) {
      TX(g, 40, 128, "Scene 2 · the pyramid is already there", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "input image", { "font-size": 14, fill: C.dim });
      S("rect", { x: 60, y: 172, width: 100, height: 100, rx: 4, fill: C.blue, opacity: 0.15, stroke: C.blue, "stroke-width": 1.5 }, g);
      var stages = [
        ["C2", "stride 4", 176, 200, 120, 76, C.teal],
        ["C3", "stride 8", 336, 186, 120, 60, C.blue],
        ["C4", "stride 16", 496, 178, 120, 44, C.orange],
        ["C5", "stride 32", 656, 174, 120, 30, C.red]
      ];
      var boxes = [], labels = [];
      for (var i = 0; i < stages.length; i++) {
        var st = stages[i];
        boxes.push(S("rect", { x: st[2], y: st[3] + (76 - st[5]), width: st[4], height: st[5], rx: 4, fill: st[6], opacity: 0.2, stroke: st[6], "stroke-width": 1.5 }, g));
        labels.push(TX(g, st[2] + st[4] / 2, st[3] + (76 - st[5]) - 10, st[0] + " · " + st[1], { "font-size": 14, "font-weight": 700, fill: st[6], "text-anchor": "middle" }));
        if (i === 0) S("path", { d: "M 168 222 l 46 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
        else S("path", { d: "M " + (stages[i - 1][2] + stages[i - 1][4] + 12) + " 230 l 34 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      }
      var cs = makeCounters(g, [
        { x: 240, v0: "C2..C5", label: "the four backbone feature maps we keep" },
        { x: 560, v0: "fine -> semantic", label: "shallow maps localize, deep maps classify" },
        { x: 830, v0: "0 extra", label: "FLOPs: this pathway already existed", c: C.teal }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var p = ease(clamp(t * 3 - i * 0.5, 0, 1));
            boxes[i].setAttribute("opacity", String(0.05 + 0.15 * p));
            labels[i].setAttribute("opacity", String(0.15 + 0.85 * p));
          }
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 3: the fusion block ---- */
  step("One fusion block does the work: upsample the coarse map, add the lateral 1x1-convolved fine map, smooth with a 3x3 conv.",
    "Fusion block (Fig. 3): 2x upsample + element-wise add + 3x3 conv; all maps are d=256 (§3.2).",
    function (g) {
      TX(g, 40, 128, "Scene 3 · inside one fusion block", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // top path: coarse P(i+1)
      var b1 = S("rect", { x: 70, y: 165, width: 150, height: 52, rx: 5, fill: C.red, opacity: 0.2, stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 145, 187, "P(i+1) coarse", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 145, 206, "small, semantic", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M 228 191 l 52 0", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      TX(g, 254, 180, "2x upsample", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      // add node
      var add = S("circle", { cx: 330, cy: 191, r: 17, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 330, 197, "+", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      // bottom path: C_i + lateral
      var b2 = S("rect", { x: 70, y: 285, width: 150, height: 52, rx: 5, fill: C.blue, opacity: 0.2, stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 145, 307, "C_i fine", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 145, 326, "large, localizing", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var b3 = S("rect", { x: 255, y: 285, width: 150, height: 52, rx: 5, fill: C.orange, opacity: 0.2, stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 330, 307, "1x1 lateral conv", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 330, 326, "builds channels", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M 228 311 l 22 0", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      S("path", { d: "M 413 311 l 30 0 m 0 0 l 0 -102", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      // output path
      S("path", { d: "M 347 191 l 40 0", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      var b4 = S("rect", { x: 395, y: 165, width: 140, height: 52, rx: 5, fill: C.teal, opacity: 0.2, stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 465, 187, "3x3 conv", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 465, 206, "removes upsample jaggies", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M 543 191 l 40 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      var b5 = S("rect", { x: 592, y: 165, width: 130, height: 52, rx: 5, fill: C.teal, opacity: 0.35, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 657, 197, "P_i output", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      // notes
      TX(g, 70, 385, "Every map has d = 256 channels, whatever its spatial size - so the add is always defined (§3.1).", { "font-size": 15, fill: C.sub });
      TX(g, 70, 407, "The lateral conv exists to make channels match; without it the paper loses 10.2 AR (§3.3).", { "font-size": 15, fill: C.sub });
      var el = [b1, b2, b3, add, b4, b5];
      return {
        update: function (t) {
          for (var i = 0; i < el.length; i++) {
            var p = ease(clamp(t * 3 - i * 0.35, 0, 1));
            el[i].setAttribute("opacity", String(0.08 + 0.27 * p));
          }
        }
      };
    });

  /* ---- Scene 4: the full FPN ---- */
  step("Assembled: C2-C5 feed lateral convs; P5 seeds the top-down chain; each level adds its down-scaled predecessor.",
    "Full FPN (Fig. 2): P2-P5 from {C2..C5}, extra P6 from P5 by stride-2 subsampling, for the RPN only (§3.1-3.2).",
    function (g) {
      TX(g, 40, 128, "Scene 4 · assembling the pyramid", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // bottom-up C row
      var cs = [
        ["C2", 80, 356, 90, 40, C.teal], ["C3", 260, 362, 90, 34, C.blue],
        ["C4", 440, 368, 90, 28, C.orange], ["C5", 620, 372, 90, 24, C.red]
      ];
      var cEl = [], pEl = [], latEl = [], tdEl = [];
      var i;
      for (i = 0; i < 4; i++) {
        var c = cs[i];
        cEl.push(S("rect", { x: c[1], y: c[2], width: c[3], height: c[4], rx: 4, fill: c[5], opacity: 0.25, stroke: c[5], "stroke-width": 1.5 }, g));
        TX(g, c[1] + c[3] / 2, c[2] + c[4] / 2 + 5, c[0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, c[1] + c[3] + 6, c[2] + c[4] / 2 + 4, "s" + (4 << i), { "font-size": 12, fill: C.dim });
      }
      // P row (top-down, coarse right to fine left)
      var ps = [
        ["P5", 560, 160, 130, 24, C.red], ["P4", 400, 200, 170, 26, C.orange],
        ["P3", 240, 242, 210, 28, C.blue], ["P2", 80, 286, 250, 30, C.teal]
      ];
      for (i = 0; i < 4; i++) {
        var p = ps[i];
        pEl.push(S("rect", { x: p[1], y: p[2], width: p[3], height: p[4], rx: 4, fill: p[5], opacity: 0.3, stroke: p[5], "stroke-width": 1.5 }, g));
        TX(g, p[1] + p[3] / 2, p[2] + p[4] / 2 + 5, p[0], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      // lateral arrows (C_i -> P_i): from top edge of C up to P_i bottom
      var latT = [["1x1", 125, 320, 0], ["1x1", 305, 320, 0], ["1x1", 485, 320, 0], ["1x1", 665, 320, 0]];
      var latEnd = [316, 270, 226, 184];
      for (i = 0; i < 4; i++) {
        var yS = (i === 3 ? 368 : 352);
        latEl.push(S("path", { d: "M " + latT[i][1] + " " + yS + " l 0 " + (latEnd[i] - yS), stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g));
        TX(g, latT[i][1] + 8, latT[i][2] + 8, latT[i][0], { "font-size": 11, fill: C.dim });
      }
      // top-down arrows P(i+1) -> P(i)
      tdEl.push(S("path", { d: "M 560 172 l -90 0 l 0 28", stroke: C.orange, "stroke-width": 2, fill: "none" }, g));
      tdEl.push(S("path", { d: "M 400 213 l -90 0 l 0 29", stroke: C.blue, "stroke-width": 2, fill: "none" }, g));
      tdEl.push(S("path", { d: "M 240 256 l -90 0 l 0 30", stroke: C.teal, "stroke-width": 2, fill: "none" }, g));
      TX(g, 478, 194, "2x up + add", { "font-size": 12, fill: C.dim });
      // P6 from P5
      var p6 = S("rect", { x: 760, y: 160, width: 90, height: 24, rx: 4, fill: C.orange, opacity: 0.3, stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 805, 177, "P6", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("path", { d: "M 690 172 l 62 0", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      TX(g, 721, 163, "3x3 s2", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 80, 210, "top-down + lateral = one fused pyramid", { "font-size": 14, fill: C.dim });
      TX(g, 80, 232, "P6 only for proposals; heads stay shared", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          // phase A: bottom-up C's (0 - 0.3), laterals (0.3 - 0.45), P5 seed (0.45 - 0.55), top-down (0.55 - 0.9), P6 (0.9 - 1)
          for (i = 0; i < 4; i++) cEl[i].setAttribute("opacity", String(0.05 + 0.2 * ease(clamp(t * 4 - i * 0.6, 0, 1))));
          for (i = 0; i < 4; i++) latEl[i].setAttribute("opacity", String(0.1 + 0.9 * ease(clamp(t * 5 - 1.2 - i * 0.3, 0, 1))));
          var p5 = ease(clamp(t * 5 - 1.8, 0, 1));
          pEl[0].setAttribute("opacity", String(0.05 + 0.25 * p5));
          for (i = 0; i < 3; i++) {
            var pd = ease(clamp(t * 4 - 2.0 - i * 0.7, 0, 1));
            pEl[3 - i].setAttribute("opacity", String(0.05 + 0.25 * pd));
            tdEl[i].setAttribute("opacity", String(0.1 + 0.9 * pd));
          }
          p6.setAttribute("opacity", String(0.05 + 0.25 * ease(clamp((t - 0.9) * 10, 0, 1))));
        }
      };
    });

  /* ---- Scene 5: RoI assignment by box size ---- */
  step("Detection heads are shared. Each level carries one anchor scale from 32^2 to 512^2, and box size alone picks the level.",
    "Anchor assignment: k = floor(4 + log2(sqrt(w*h)/224)) maps a box to its pyramid level (§3.3).",
    function (g) {
      TX(g, 40, 128, "Scene 5 · box size picks the level", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 160, "anchor scale per level:", { "font-size": 14, fill: C.dim });
      var lvs = [
        ["P2", "32x32", C.teal], ["P3", "64x64", C.blue], ["P4", "128x128", C.orange],
        ["P5", "256x256", C.red], ["P6", "512x512", "#7c6cf0"]
      ];
      var i;
      for (i = 0; i < 5; i++) {
        var x = 215 + i * 140;
        S("rect", { x: x, y: 150, width: 130, height: 40, rx: 5, fill: lvs[i][2], opacity: 0.2, stroke: lvs[i][2], "stroke-width": 1.5 }, g);
        TX(g, x + 65, 167, lvs[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 65, 183, lvs[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 60, 222, "k = floor(4 + log2( sqrt(w*h) / 224 ) )", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 246, "w, h = anchor box sides in pixels; 224 = ImageNet pretraining scale", { "font-size": 13, fill: C.dim });
      // examples: three boxes mapped to levels
      var ex = [
        [112, 3, "P3", 100], [224, 4, "P4", 200], [448, 5, "P5", 300]
      ];
      for (i = 0; i < 3; i++) {
        var e = ex[i], side = e[0] / 4.5;
        var bx = 80 + i * 290;
        S("rect", { x: bx, y: 270, width: side, height: side, rx: 2, fill: PAL[i], opacity: 0.3, stroke: PAL[i], "stroke-width": 1.5 }, g);
        TX(g, bx + side / 2, 270 + side / 2 + 4, e[0] + "px", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        S("path", { d: "M " + (bx + side + 14) + " " + (270 + side / 2) + " l 26 0 m -7 -5 l 7 5 l -7 5", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
        TX(g, bx + side + 50, 270 + side / 2 + 5, "k = " + e[1] + "  ->  " + e[2], { "font-size": 14, "font-weight": 700, fill: PAL[i] });
      }
      TX(g, 60, 392, "One anchor scale per level, one shared head per level - only 200k anchors total (Table 1c).", { "font-size": 15, fill: C.sub });
      var exRects = g.querySelectorAll("rect");
      return {
        update: function (t) {
          // fade in the three example boxes (rect indices 5, 6, 7)
          for (var i = 5; i < 8; i++) {
            var p = ease(clamp(t * 3 - (i - 5) * 0.6, 0, 1));
            exRects[i].setAttribute("opacity", String(0.06 + 0.24 * p));
          }
        }
      };
    });

  /* ---- Scene 6: RPN ablation (Table 1) ---- */
  step("Ablation on proposal recall (COCO minival, ResNet-50): top-down + lateral together beat every single-scale baseline.",
    "RPN ablation, AR on 1000 proposals: FPN 56.3 vs 48.3 best single-scale baseline (Table 1).",
    function (g) {
      TX(g, 40, 128, "Scene 6 · what actually earns the gain", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 158, "RPN proposal recall AR@1000, COCO minival, ResNet-50", { "font-size": 14, fill: C.dim });
      var bars = [
        ["conv4", 48.3, C.dim], ["conv5", 44.9, C.dim], ["bottom-up", 49.5, C.dim],
        ["no lateral", 46.1, C.dim], ["P2-only", 51.3, C.dim], ["FPN", 56.3, C.teal]
      ];
      var base = 350, maxH = 165, rects = [], vals = [];
      for (var i = 0; i < 6; i++) {
        var h = bars[i][1] / 56.3 * maxH, x = 95 + i * 138;
        rects.push(S("rect", { x: x, y: base, width: 100, height: 0, rx: 3, fill: bars[i][2], opacity: bars[i][2] === C.teal ? 0.55 : 0.35, stroke: bars[i][2], "stroke-width": 1.5 }, g));
        vals.push(TX(g, x + 50, base - 8, bars[i][1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: bars[i][2] === C.teal ? C.teal : C.sub, "text-anchor": "middle" }));
        TX(g, x + 50, base + 22, bars[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: base, x2: 910, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 398, "Small objects tell the story: AR_small 32.0 (conv4) -> 44.9 with FPN,.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var p = ease(clamp(t * 2.4 - i * 0.22, 0, 1));
            var h = bars[i][1] / 56.3 * maxH * p;
            rects[i].setAttribute("y", String(base - h));
            rects[i].setAttribute("height", String(h));
            vals[i].setAttribute("y", String(base - h - 8));
            vals[i].setAttribute("opacity", String(p));
          }
        }
      };
    });

    // ---- Scene 7: headline result ----
    step("Headline: one model, one input scale, 36.2 AP on COCO test-dev - above the previous best result, at 0.172 s per image.",
      "Table 4: 36.2 AP, single model and single scale, at 0.172 s per image.",
      function (g) {
        TX(g, 40, 128, "Scene 7 · one model, new state of the art (Table 4)", { "font-size": 20, "font-weight": 700, fill: C.ink });
        TX(g, 40, 162, "COCO test-dev · Faster R-CNN + FPN · ResNet-101 · single model, single input scale", { "font-size": 15, fill: C.sub });
        // text facts, left column
        TX(g, 40, 208, "+0.5 AP over the previous best (36.2 vs 35.7),", { "font-size": 16, fill: C.ink });
        TX(g, 40, 234, "no image pyramid, single input scale.", { "font-size": 16, fill: C.ink });
        TX(g, 40, 260, "+5.7 AP@0.5 over AttractioNet (59.1 vs 53.4);", { "font-size": 16, fill: C.ink });
        TX(g, 40, 286, "small-object AP reaches 18.2.", { "font-size": 16, fill: C.ink });
        // two comparison bars: FPN single model vs previous best
        var base = 350, maxH = 140;
        var cmp = [
          [35.7, C.dim, 780, "previous best (Table 4)"],
          [36.2, C.teal, 610, "Ours (Table 4)"]
        ];
        for (var i = 0; i < 2; i++) {
          var h = cmp[i][0] / 36.2 * maxH;
          S("rect", { x: cmp[i][2], y: base - h, width: 130, height: h, rx: 4, fill: cmp[i][1], opacity: 0.75 }, g);
          TX(g, cmp[i][2] + 65, base - h - 10, cmp[i][0].toFixed(1) + " AP", { "font-size": 17, "font-weight": 800, fill: cmp[i][1] === C.dim ? C.sub : C.teal, "text-anchor": "middle" });
          TX(g, cmp[i][2] + 65, base + 24, cmp[i][3], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        }
        S("line", { x1: 590, y1: base, x2: 930, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        var cs = makeCounters(g, [
          { x: 130, v0: "0.0", from: 0, to: 36.2, fmt: function (v) { return v.toFixed(1); }, label: "AP (test-dev)", c: C.teal },
          { x: 380, v0: "0.0", from: 0, to: 59.1, fmt: function (v) { return v.toFixed(1); }, label: "AP at IoU 0.5", delay: 0.15 },
          { x: 610, v0: "0.0", from: 0, to: 18.2, fmt: function (v) { return v.toFixed(1); }, label: "AP on small objects", c: C.blue, delay: 0.3 },
          { x: 830, v0: "0.000", from: 0, to: 0.172, fmt: function (v) { return v.toFixed(3) + " s"; }, label: "inference per image", c: C.orange, delay: 0.45 }
        ]);
        return {
          update: function (t) {
            for (var i = 0; i < 2; i++) {
              var p = ease(clamp(t * 2.2 - i * 0.35, 0, 1));
              var h = cmp[i][0] / 36.2 * maxH * p;
              g.querySelectorAll("rect")[i].setAttribute("y", String(base - h));
              g.querySelectorAll("rect")[i].setAttribute("height", String(h));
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
    TX(svg, 40, 54, "How FPN made one pass see every scale", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Feature Pyramid Networks · CVPR 2017 · 36.2 AP on COCO test-dev, single model", { "font-size": 17, fill: C.sub });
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