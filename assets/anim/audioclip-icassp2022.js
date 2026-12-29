/* audioclip-icassp2022 — animated explainer for Guzhov et al. ICASSP 2022,
 * "AudioCLIP: Extending CLIP to Image, Text and Audio" (arXiv 2106.13043).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/aasist-icassp2022.js.
 * Usage: <script src="assets/anim/audioclip-icassp2022.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fade(t, a, b, c, d) { return ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c))); }
  function lerp(a, b, q) { return a + (b - a) * q; }

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — CLIP's shared space ============ */
  step("Step 1: CLIP already aligns text and images in one 1,024-d space (400M web pairs). AudioCLIP's plan: add a third axis, not a new model.",
    "CLIP's space: text and image heads trained on ~400M web pairs share one 1,024-d embedding space",
    function (g) {
      TX(g, 60, 140, "A space that already works — for two modalities", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var chipT = S("rect", { x: 60, y: 170, width: 300, height: 64, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 76, 197, "\"a photo of a car horn\"", { "font-size": 15, fill: C.ink });
      TX(g, 76, 219, "text prompt", { "font-size": 12, fill: C.dim });

      var chipI = S("rect", { x: 60, y: 262, width: 300, height: 64, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("rect", { x: 78, y: 278, width: 36, height: 26, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      S("circle", { cx: 96, cy: 291, r: 6, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 126, 289, "matching video frame", { "font-size": 15, fill: C.ink });
      TX(g, 126, 311, "image input", { "font-size": 12, fill: C.dim });

      var hT = S("rect", { x: 420, y: 165, width: 175, height: 74, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 507, 196, "Text-Head", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 507, 218, "12-layer Transformer", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var hI = S("rect", { x: 420, y: 257, width: 175, height: 74, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 507, 288, "Image-Head", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 507, 310, "ResNet-50 + attn pool", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      var aT = S("line", { x1: 364, y1: 200, x2: 416, y2: 200, stroke: C.blue, "stroke-width": 2 }, g);
      var aI = S("line", { x1: 364, y1: 294, x2: 416, y2: 294, stroke: C.orange, "stroke-width": 2 }, g);

      /* shared space */
      var sp = S("ellipse", { cx: 790, cy: 245, rx: 148, ry: 112, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var spL = TX(g, 790, 152, "shared 1,024-d space", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      var aTE = S("line", { x1: 599, y1: 202, x2: 660, y2: 218, stroke: C.teal, "stroke-width": 2 }, g);
      var aIE = S("line", { x1: 599, y1: 294, x2: 660, y2: 274, stroke: C.teal, "stroke-width": 2 }, g);

      /* three matched pairs converging */
      var pairs = [
        { bs: [660, 185], os: [900, 330], bt: [762, 222], ot: [784, 230] },
        { bs: [680, 320], os: [690, 170], bt: [795, 268], ot: [817, 274] },
        { bs: [870, 300], os: [720, 340], bt: [762, 305], ot: [784, 311] }
      ];
      var bDots = [], oDots = [];
      for (var i = 0; i < 3; i++) {
        bDots.push(S("circle", { cx: pairs[i].bs[0], cy: pairs[i].bs[1], r: 8, fill: C.blue }, g));
        oDots.push(S("circle", { cx: pairs[i].os[0], cy: pairs[i].os[1], r: 8, fill: C.orange }, g));
      }

      var note = TX(g, 480, 425, "400M text-image pairs trained both heads — the space exists; audio must learn to join it.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          chipT.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          chipI.setAttribute("opacity", ease(clamp(t * 3 - 0.1, 0, 1)));
          aT.setAttribute("opacity", fade(t, 0.2, 0.35, 1, 1));
          aI.setAttribute("opacity", fade(t, 0.25, 0.4, 1, 1));
          hT.setAttribute("opacity", fade(t, 0.3, 0.45, 1, 1));
          hI.setAttribute("opacity", fade(t, 0.35, 0.5, 1, 1));
          sp.setAttribute("opacity", fade(t, 0.45, 0.6, 1, 1));
          spL.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          aTE.setAttribute("opacity", fade(t, 0.55, 0.7, 1, 1));
          aIE.setAttribute("opacity", fade(t, 0.55, 0.7, 1, 1));
          for (i = 0; i < 3; i++) {
            var q = ease(clamp(t * 2 - 0.5 - i * 0.12, 0, 1));
            bDots[i].setAttribute("cx", lerp(pairs[i].bs[0], pairs[i].bt[0], q));
            bDots[i].setAttribute("cy", lerp(pairs[i].bs[1], pairs[i].bt[1], q));
            oDots[i].setAttribute("cx", lerp(pairs[i].os[0], pairs[i].ot[0], q));
            oDots[i].setAttribute("cy", lerp(pairs[i].os[1], pairs[i].ot[1], q));
            bDots[i].setAttribute("opacity", ease(clamp(t * 2.5 - 0.5 - i * 0.1, 0, 1)));
            oDots[i].setAttribute("opacity", ease(clamp(t * 2.5 - 0.55 - i * 0.1, 0, 1)));
          }
          note.setAttribute("opacity", fade(t, 0.8, 0.95, 1, 1));
        }
      };
    });

  /* ============ scene 2 — train the audio head alone ============ */
  step("Step 2: before docking, ESResNeXt is pretrained standalone on AudioSet — a trainable complex-wavelet front end plus a ResNeXt-50 backbone lifts mAP 28.17 -> 34.14.",
    "Stage 1: ESResNeXt trained alone on AudioSet — mAP 28.17 -> 34.14 before any multimodal loss",
    function (g) {
      TX(g, 60, 140, "Stage 1 — a strong audio head, trained alone", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* waveform */
      var pts = [], i, x;
      for (i = 0; i <= 40; i++) {
        x = 62 + i * 3;
        pts.push(x + "," + (215 + Math.sin(i * 0.9) * 24 * Math.exp(-i * 0.008) * (i % 3 ? 1 : 0.6)));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 122, 262, "AudioSet snippet", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      /* ESResNeXt box */
      var box = S("rect", { x: 210, y: 160, width: 300, height: 130, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 360, 187, "ESResNeXt (~30M)", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var fe = S("rect", { x: 232, y: 200, width: 122, height: 62, rx: 8, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 293, 224, "wavelet", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 293, 242, "front end", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var bb = S("rect", { x: 368, y: 200, width: 122, height: 62, rx: 8, fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 429, 224, "ResNeXt-50", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 429, 242, "backbone", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 356, y1: 231, x2: 366, y2: 231, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 360, 280, "complex B-spline filters, trainable", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      /* classifier */
      var cls = S("rect", { x: 570, y: 195, width: 160, height: 60, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 650, 220, "classifier", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 650, 240, "527 AudioSet classes", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 514, y1: 225, x2: 566, y2: 225, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 170, y1: 215, x2: 206, y2: 215, stroke: C.line, "stroke-width": 2 }, g);

      /* mAP bars */
      var defs = [
        { lab: "original training", v: 28.17, c: C.grey },
        { lab: "AudioCLIP training", v: 34.14, c: C.teal }
      ];
      var X0 = 210, bars = [], vals = [];
      TX(g, X0, 330, "AudioSet mAP (%)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 2; i++) {
        var y = 350 + i * 44;
        TX(g, X0 - 12, y + 20, defs[i].lab, { "font-size": 14, "text-anchor": "end" });
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 26, rx: 6, fill: defs[i].c }, g));
        vals.push(TX(g, X0 + 10, y + 19, "", { "font-size": 14, "font-weight": 700, fill: defs[i].c === C.grey ? C.sub : defs[i].c }));
      }
      /* fix label anchor: labels are left of X0 */
      var note = TX(g, 480, 455, "Same starting point, longer schedule — a stronger representation before docking.",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          box.setAttribute("opacity", ease(clamp(t * 2.6 - 0.1, 0, 1)));
          fe.setAttribute("opacity", fade(t, 0.25, 0.4, 1, 1));
          bb.setAttribute("opacity", fade(t, 0.3, 0.45, 1, 1));
          cls.setAttribute("opacity", fade(t, 0.4, 0.55, 1, 1));
          for (i = 0; i < 2; i++) {
            var q = ease(clamp(t * 2.2 - 0.5 - i * 0.25, 0, 1));
            bars[i].setAttribute("width", (defs[i].v - 20) * 13 * q);
            vals[i].setAttribute("opacity", q);
            vals[i].setAttribute("x", X0 + (defs[i].v - 20) * 13 * q + 10);
            vals[i].textContent = (20 + (defs[i].v - 20) * q).toFixed(2);
          }
          note.setAttribute("opacity", fade(t, 0.8, 0.95, 1, 1));
        }
      };
    });

  /* ============ scene 3 — dock with frozen teachers ============ */
  step("Step 3: the 527-class layer is swapped for a random 1,024-d projection; the CLIP heads stay frozen as teachers and the audio head learns their geometry.",
    "Stage 2: swap in a random 1,024-d projection, freeze both CLIP heads as teachers, train only the audio head",
    function (g) {
      TX(g, 60, 140, "Stage 2 — dock audio into the frozen space", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* audio head */
      var ah = S("rect", { x: 60, y: 190, width: 200, height: 80, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 160, 222, "ESResNeXt", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 160, 244, "audio features", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      /* old classifier crossed out -> new projection */
      var old = S("rect", { x: 75, y: 320, width: 170, height: 50, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 160, 350, "527-class head", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 90, y1: 330, x2: 230, y2: 360, stroke: C.red, "stroke-width": 2.5 }, g);
      var proj = S("rect", { x: 300, y: 320, width: 200, height: 50, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 400, 343, "random 1,024-d", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 400, 361, "projection", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var swap = S("line", { x1: 250, y1: 345, x2: 296, y2: 345, stroke: C.purple, "stroke-width": 2 }, g);
      S("line", { x1: 160, y1: 274, x2: 160, y2: 316, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 160, y1: 274, x2: 400, y2: 274, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 400, y1: 274, x2: 400, y2: 316, stroke: C.line, "stroke-width": 2 }, g);

      /* frozen teachers */
      var tH = S("rect", { x: 620, y: 150, width: 280, height: 66, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 640, 178, "Text-Head", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, 640, 200, "FROZEN — teacher", { "font-size": 12, fill: C.dim });
      S("circle", { cx: 870, cy: 172, r: 9, fill: C.blue, opacity: 0.85 }, g);
      var iH = S("rect", { x: 620, y: 240, width: 280, height: 66, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 640, 268, "Image-Head", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 640, 290, "FROZEN — teacher", { "font-size": 12, fill: C.dim });
      S("circle", { cx: 870, cy: 262, r: 9, fill: C.orange, opacity: 0.85 }, g);

      /* pull: purple dot slides toward the teacher dot */
      var pullT = S("line", { x1: 504, y1: 335, x2: 616, y2: 185, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var pullI = S("line", { x1: 504, y1: 350, x2: 616, y2: 268, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var dot = S("circle", { cx: 504, cy: 342, r: 9, fill: C.purple }, g);
      var pullL = TX(g, 545, 262, "cosine match", { "font-size": 13, fill: C.teal });

      var note = TX(g, 480, 425, "Frozen teachers give stable targets, like multimodal distillation — only the audio head moves.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          ah.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
          old.setAttribute("opacity", fade(t, 0.15, 0.3, 1, 1));
          swap.setAttribute("opacity", fade(t, 0.3, 0.45, 1, 1));
          proj.setAttribute("opacity", fade(t, 0.35, 0.5, 1, 1));
          tH.setAttribute("opacity", fade(t, 0.45, 0.6, 1, 1));
          iH.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          pullT.setAttribute("opacity", fade(t, 0.6, 0.75, 1, 1));
          pullI.setAttribute("opacity", fade(t, 0.6, 0.75, 1, 1));
          pullL.setAttribute("opacity", fade(t, 0.65, 0.8, 1, 1));
          dot.setAttribute("opacity", fade(t, 0.55, 0.7, 1, 1));
          var q = ease(clamp(t * 2 - 0.7, 0, 1));
          dot.setAttribute("cx", lerp(504, 590, q));
          dot.setAttribute("cy", lerp(342, 220, q));
          note.setAttribute("opacity", fade(t, 0.8, 0.95, 1, 1));
        }
      };
    });
  /* ============ scene 4 — tri-modal training ============ */
  step("Step 4: everything unfreezes — audio snippets, frames and class names train all three heads jointly under three symmetric cross-entropy losses.",
    "Stage 3: full tri-modal training — three pairwise symmetric cross-entropy losses over snippets, frames and names",
    function (g) {
      TX(g, 60, 140, "Stage 3 — train all three heads together", { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* inputs */
      var inA = S("rect", { x: 60, y: 160, width: 210, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 80, 185, "audio snippet", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 80, 204, "waveform", { "font-size": 12, fill: C.dim });
      var inF = S("rect", { x: 60, y: 240, width: 210, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("rect", { x: 78, y: 252, width: 30, height: 22, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 118, 265, "one video frame", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 118, 284, "of 10 candidates", { "font-size": 12, fill: C.dim });
      var inN = S("rect", { x: 60, y: 320, width: 210, height: 56, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 80, 345, "class name", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 80, 364, "\"car horn\"", { "font-size": 12, fill: C.dim });

      /* heads */
      var hA = S("rect", { x: 340, y: 155, width: 190, height: 66, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 435, 182, "Audio-Head", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 435, 202, "ESResNeXt", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var hI = S("rect", { x: 340, y: 240, width: 190, height: 66, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 435, 267, "Image-Head", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 435, 287, "CLIP ResNet", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var hT = S("rect", { x: 340, y: 325, width: 190, height: 66, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 435, 352, "Text-Head", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 435, 372, "CLIP Transformer", { "font-size": 12, "text-anchor": "middle", fill: C.dim });

      S("line", { x1: 274, y1: 188, x2: 336, y2: 188, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 274, y1: 268, x2: 336, y2: 273, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 274, y1: 348, x2: 336, y2: 358, stroke: C.line, "stroke-width": 2 }, g);

      /* loss nodes: one per head pair */
      var L = [
        { y: 165, c: C.teal, lab: "L(t <-> i)", sub: "text-image", p: [[534, 188], [534, 273]] },
        { y: 250, c: C.teal, lab: "L(t <-> a)", sub: "text-audio", p: [[534, 358], [534, 188]] },
        { y: 335, c: C.teal, lab: "L(i <-> a)", sub: "image-audio", p: [[534, 273], [534, 188]] }
      ];
      var losses = [], subs = [], labs = [], links = [];
      for (var k = 0; k < 3; k++) {
        var d = L[k];
        links.push([
          S("line", { x1: d.p[0][0], y1: d.p[0][1], x2: 640, y2: d.y + 12, stroke: d.c, "stroke-width": 1.5, opacity: 0 }, g),
          S("line", { x1: d.p[1][0], y1: d.p[1][1], x2: 640, y2: d.y + 30, stroke: d.c, "stroke-width": 1.5, opacity: 0 }, g)
        ]);
        losses.push(S("rect", { x: 645, y: d.y, width: 130, height: 52, rx: 26, fill: "none", stroke: d.c, "stroke-width": 2 }, g));
        labs.push(TX(g, 710, d.y + 24, d.lab, { "font-size": 15, "font-weight": 700, fill: d.c, "text-anchor": "middle", opacity: 0 }));
        subs.push(TX(g, 710, d.y + 42, d.sub, { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
      }
      TX(g, 830, 200, "symmetric", { "font-size": 14, fill: C.sub });
      TX(g, 830, 220, "cross-", { "font-size": 14, fill: C.sub });
      TX(g, 830, 240, "entropy", { "font-size": 14, fill: C.sub });
      TX(g, 830, 264, "over the batch:", { "font-size": 12, fill: C.dim });
      TX(g, 830, 282, "true pair vs", { "font-size": 12, fill: C.dim });
      TX(g, 830, 300, "distractors", { "font-size": 12, fill: C.dim });

      var note = TX(g, 480, 430, "1.8M snippets do triple duty: frames feed the image head, names feed the text head — no new labels.",
        { "font-size": 15, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          inA.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          inF.setAttribute("opacity", ease(clamp(t * 3 - 0.1, 0, 1)));
          inN.setAttribute("opacity", ease(clamp(t * 3 - 0.2, 0, 1)));
          hA.setAttribute("opacity", fade(t, 0.25, 0.4, 1, 1));
          hI.setAttribute("opacity", fade(t, 0.3, 0.45, 1, 1));
          hT.setAttribute("opacity", fade(t, 0.35, 0.5, 1, 1));
          for (var k = 0; k < 3; k++) {
            var q = fade(t, 0.5 + k * 0.12, 0.65 + k * 0.12, 1, 1);
            losses[k].setAttribute("opacity", q);
            labs[k].setAttribute("opacity", q);
            subs[k].setAttribute("opacity", q);
            links[k][0].setAttribute("opacity", q * 0.7);
            links[k][1].setAttribute("opacity", q * 0.7);
          }
          note.setAttribute("opacity", fade(t, 0.85, 0.97, 1, 1));
        }
      };
    });

  /* ============ scene 5 — zero-shot check ============ */
  step("Step 5: with no target training at all, text prompts alone score urban sounds — 68.78% on UrbanSound8K and 69.40% on ESC-50, far above earlier text-audio baselines.",
    "Zero-shot: text prompts only — 68.78% UrbanSound8K / 69.40% ESC-50, vs 26-33% for earlier ESC-50 baselines",
    function (g) {
      TX(g, 60, 140, "Zero-shot — ask in words, hear the answer", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var pr = S("rect", { x: 60, y: 170, width: 260, height: 56, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 80, 195, "\"jackhammer\"", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 80, 214, "text prompt only", { "font-size": 12, fill: C.dim });

      var c1 = S("rect", { x: 60, y: 262, width: 260, height: 52, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 80, 285, "clip A: real jackhammer", { "font-size": 14, fill: C.ink });
      TX(g, 80, 303, "audio query", { "font-size": 11, fill: C.dim });
      var c2 = S("rect", { x: 60, y: 330, width: 260, height: 52, rx: 10, fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 80, 353, "clip B: coffee machine", { "font-size": 14, fill: C.sub });
      TX(g, 80, 371, "audio query", { "font-size": 11, fill: C.dim });

      /* similarity bars — no invented numbers, just close vs far */
      TX(g, 420, 195, "cosine similarity", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var s1 = S("rect", { x: 420, y: 210, width: 0, height: 22, rx: 6, fill: C.teal }, g);
      var s1L = TX(g, 420, 252, "clip A: same direction", { "font-size": 13, fill: C.dim });
      var s2 = S("rect", { x: 420, y: 280, width: 0, height: 22, rx: 6, fill: C.grey }, g);
      var s2L = TX(g, 420, 322, "clip B: far away", { "font-size": 13, fill: C.dim });
      var pick = S("rect", { x: 420, y: 350, width: 230, height: 44, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 535, 378, "prediction: jackhammer", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

      /* real zero-shot numbers */
      TX(g, 720, 195, "zero-shot accuracy", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var n1 = S("rect", { x: 700, y: 212, width: 220, height: 74, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 720, 240, "UrbanSound8K", { "font-size": 13, fill: C.dim });
      TX(g, 720, 270, "68.78%", { "font-size": 24, "font-weight": 800, fill: C.blue });
      var n2 = S("rect", { x: 700, y: 300, width: 220, height: 74, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 720, 328, "ESC-50", { "font-size": 13, fill: C.dim });
      TX(g, 720, 358, "69.40%", { "font-size": 24, "font-weight": 800, fill: C.blue });

      var note = TX(g, 60, 428, "No target training: earlier text-audio baselines scored 26-33% (Tables 3-4).",
        { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          pr.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          c1.setAttribute("opacity", fade(t, 0.15, 0.3, 1, 1));
          c2.setAttribute("opacity", fade(t, 0.2, 0.35, 1, 1));
          s1.setAttribute("width", 250 * ease(clamp(t * 2.4 - 0.35, 0, 1)));
          s2.setAttribute("width", 80 * ease(clamp(t * 2.4 - 0.45, 0, 1)));
          s1L.setAttribute("opacity", fade(t, 0.45, 0.6, 1, 1));
          s2L.setAttribute("opacity", fade(t, 0.5, 0.65, 1, 1));
          pick.setAttribute("opacity", fade(t, 0.6, 0.75, 1, 1));
          n1.setAttribute("opacity", fade(t, 0.7, 0.85, 1, 1));
          n2.setAttribute("opacity", fade(t, 0.75, 0.9, 1, 1));
          note.setAttribute("opacity", fade(t, 0.85, 0.97, 1, 1));
        }
      };
    });

  /* ============ scene 6 — headline: Table 3 ============ */
  step("Step 6: headline — fine-tuned on target, full tri-modal training tops both datasets: 90.07% on UrbanSound8K and 97.15% on ESC-50.",
    "Table 2: full tri-modal training tops UrbanSound8K (90.07%) and ESC-50 (97.15%) — state of the art at publication",
    function (g) {
      var defs = [
        { lab: "ESResNeXt - US8K", v: 89.14, c: C.grey },
        { lab: "audio-head - US8K", v: 89.95, c: C.blue },
        { lab: "full - US8K", v: 90.07, c: C.teal },
        { lab: "ESResNeXt - ESC-50", v: 95.20, c: C.grey },
        { lab: "audio-head - ESC-50", v: 96.65, c: C.blue },
        { lab: "full - ESC-50", v: 97.15, c: C.teal }
      ];
      var X0 = 280, i, bars = [], vals = [];
      TX(g, 60, 140, "Accuracy (%) on target (Table 3) — higher is better", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < defs.length; i++) {
        var y = 162 + i * 40;
        TX(g, X0 - 12, y + 20, defs[i].lab, { "font-size": 14, "text-anchor": "end" });
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 26, rx: 6, fill: defs[i].c }, g));
        vals.push(TX(g, X0 + 10, y + 19, "", { "font-size": 14, "font-weight": 700, fill: defs[i].c === C.grey ? C.sub : defs[i].c }));
      }
      var counters = makeCounters(g, [
        { x: 200, c: C.teal, label: "US8K accuracy %" },
        { x: 480, c: C.teal, label: "ESC-50 accuracy %" },
        { x: 760, c: C.blue, label: "zero-shot US8K %" }
      ]);

      return {
        update: function (t) {
          for (i = 0; i < defs.length; i++) {
            var q = ease(clamp(t * 2 - i * 0.1, 0, 1));
            bars[i].setAttribute("width", (defs[i].v - 80) * 33 * q);
            vals[i].setAttribute("opacity", q);
            vals[i].setAttribute("x", X0 + (defs[i].v - 80) * 33 * q + 10);
            vals[i].textContent = (80 + (defs[i].v - 80) * q).toFixed(2);
          }
          var p = ease(clamp(t * 1.6 - 0.5, 0, 1));
          if (p > 0) {
            counters.set([
              (80 + 10.07 * p).toFixed(2),
              (85 + 12.15 * p).toFixed(2),
              (50 + 18.78 * p).toFixed(2)
            ]);
          }
          counters.hide(clamp(p * 2, 0, 1));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AudioCLIP: Teaching CLIP to Hear", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Guzhov et al., ICASSP 2022 - an audio head docked into CLIP's shared embedding space.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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