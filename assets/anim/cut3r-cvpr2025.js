(function () {
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
    // ---- Scene 1: the pair-based problem ----
    step("Pair-based models must re-run O(T^2) image pairs for a video of T frames",
      "DUSt3R / MASt3R: every new frame needs new pairs + global alignment", function (g) {
        TX(g, 70, 130, "Video of T frames, uncalibrated", { fill: C.ink, "font-size": 17, "font-weight": 700 });
        var fr = [], frT = [];
        for (var i = 0; i < 6; i++) {
          var x = 70 + i * 130;
          fr.push(S("rect", { x: x, y: 150, width: 110, height: 70, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
          frT.push(TX(g, x + 55, 190, "I_" + (i + 1), { "text-anchor": "middle", fill: C.blue, "font-size": 15, opacity: 0 }));
        }
        var links = S("g", { opacity: 0 }, g);
        for (var a = 0; a < 6; a++) for (var b = a + 1; b < 6; b++) {
          S("line", { x1: 125 + a * 130, y1: 222, x2: 125 + b * 130, y2: 222, stroke: C.red, "stroke-width": 1, opacity: 0.35 }, links);
        }
        var pairTx = TX(g, 70, 262, "15 pairs for 6 frames - and every new frame adds T more", { fill: C.red, "font-size": 15, opacity: 0 });
        var box = S("g", { opacity: 0 }, g);
        S("rect", { x: 70, y: 290, width: 380, height: 150, rx: 10, fill: C.bg, stroke: C.line }, box);
        TX(box, 90, 320, "Cost of pair pipelines on video", { fill: C.ink, "font-size": 15, "font-weight": 700 });
        TX(box, 90, 348, "DUSt3R-GA:   0.76 FPS", {}, box);
        TX(box, 90, 372, "MASt3R-GA:   0.31 FPS", {}, box);
        TX(box, 90, 396, "MonST3R-GA: 0.35 FPS", {}, box);
        TX(box, 90, 422, "(KITTI-res video, one A100)", { fill: C.dim, "font-size": 13 }, box);
        var idea = S("g", { opacity: 0 }, g);
        S("rect", { x: 490, y: 290, width: 400, height: 150, rx: 10, fill: C.bg, stroke: C.teal }, idea);
        TX(idea, 510, 320, "CUT3R's answer: one persistent state", { fill: C.teal, "font-size": 15, "font-weight": 700 }, idea);
        TX(idea, 510, 348, "Stream frames in, one pass each.", {}, idea);
        TX(idea, 510, 372, "State accumulates the whole scene.", {}, idea);
        TX(idea, 510, 396, "Pointmaps + pose at metric scale,", {}, idea);
        TX(idea, 510, 420, "online at 16.58 FPS.", { fill: C.ink }, idea);
        return {
          update: function (t) {
            for (var i = 0; i < 6; i++) {
              var o = ease(t * 6 - i * 0.7);
              fr[i].setAttribute("opacity", o);
              frT[i].setAttribute("opacity", o);
            }
            links.setAttribute("opacity", ease(t * 2 - 0.8));
            box.setAttribute("opacity", ease(t * 2 - 1));
            idea.setAttribute("opacity", ease(t * 2 - 1.4));
            pairTx.setAttribute("opacity", ease(t * 2 - 1.2));
          }
        };
      });

  // ---- Scene 2: architecture ----
  step("One encoder, two decoders, one shared state",
    "Everything shares a single 768-token state.",
    function (g) {
      var enc = S("rect", { x: 70, y: 170, width: 170, height: 130, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var encT = TX(g, 155, 215, "ViT-L encoder", { "text-anchor": "middle", fill: C.blue, "font-size": 16, "font-weight": 700, opacity: 0 });
      var encT2 = TX(g, 155, 242, "DUSt3R-init", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var encT3 = TX(g, 155, 266, "16x16 patches", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });

      var dec = S("rect", { x: 620, y: 150, width: 190, height: 170, rx: 10, fill: C.bg, stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g);
      var decT = TX(g, 715, 195, "2x ViT-B decoders", { "text-anchor": "middle", fill: C.purple, "font-size": 15, "font-weight": 700, opacity: 0 });
      var decT2 = TX(g, 715, 222, "cross-attend to", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var decT3 = TX(g, 715, 244, "previous state", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var decT4 = TX(g, 715, 272, "update + readout", { "text-anchor": "middle", fill: C.teal, "font-size": 13, opacity: 0 });

      var st = S("rect", { x: 340, y: 380, width: 240, height: 70, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var stT = TX(g, 460, 410, "persistent state", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700, opacity: 0 });
      var stT2 = TX(g, 460, 434, "768 tokens x 768-dim", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });

      var a1 = S("path", { d: "M 240 220 L 620 220", stroke: C.blue, "stroke-width": 2, fill: "none", "marker-end": "url(#arrB)", opacity: 0 }, g);
      var a1T = TX(g, 430, 210, "patch tokens", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var a2 = S("path", { d: "M 380 380 L 640 320", stroke: C.teal, "stroke-width": 2, fill: "none", "marker-end": "url(#arrT)", opacity: 0 }, g);
      var a2T = TX(g, 470, 362, "state out (readout)", { fill: C.teal, "font-size": 13, opacity: 0 });
      var a3 = S("path", { d: "M 700 320 L 500 380", stroke: C.purple, "stroke-width": 2, fill: "none", "marker-end": "url(#arrP)", opacity: 0 }, g);
      var a3T = TX(g, 545, 362, "new state (update)", { fill: C.purple, "font-size": 13, opacity: 0 });

      var h1 = S("rect", { x: 60, y: 360, width: 150, height: 56, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var h1T = TX(g, 135, 383, "DPT head: self", { "text-anchor": "middle", fill: C.ink, "font-size": 13, opacity: 0 });
      var h1T2 = TX(g, 135, 403, "pointmap + conf", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var h2 = S("rect", { x: 60, y: 426, width: 150, height: 56, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var h2T = TX(g, 135, 449, "DPT head: world", { "text-anchor": "middle", fill: C.ink, "font-size": 13, opacity: 0 });
      var h2T2 = TX(g, 135, 469, "pointmap + conf", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var h3 = S("rect", { x: 860, y: 360, width: 150, height: 56, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var h3T = TX(g, 935, 383, "pose token z", { "text-anchor": "middle", fill: C.orange, "font-size": 13, opacity: 0 });
      var h3T2 = TX(g, 935, 403, "z -> MLP", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var a4 = S("path", { d: "M 620 300 L 230 380", stroke: C.line, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var a5 = S("path", { d: "M 810 290 L 900 360", stroke: C.orange, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);

      var all = [enc, encT, encT2, encT3, dec, decT, decT2, decT3, decT4, st, stT, stT2, a1, a1T, a2, a2T, a3, a3T, h1, h1T, h1T2, h2, h2T, h2T2, h3, h3T, h3T2, a4, a5];
      return {
        update: function (t) {
          var seq = [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
          for (var i = 0; i < all.length; i++) {
            var pos = seq.indexOf(i);
            all[i].setAttribute("opacity", ease(t * 3 - pos * 0.18));
          }
        }
      };
    });

  // ---- Scene 3: streaming update/readout ----
  step("Each frame: read state, update state",
    "One pass per frame, forever. No pairs, no global optimization.",
    function (g) {
      TX(g, 480, 130, "Streaming inference over one shared state", { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
      var cells = [], cellT = [], cellRects = [];
      for (var i = 0; i < 5; i++) {
        var x = 70 + i * 172;
        var rc = S("rect", { x: x, y: 170, width: 150, height: 110, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
        cells.push(rc); cellRects.push(rc);
        cellT.push(TX(g, x + 75, 215, "Frame t+" + (i + 1), { "text-anchor": "middle", fill: C.blue, "font-size": 14, opacity: 0 }));
        cellT.push(TX(g, x + 75, 240, "state t+" + i, { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 }));
        cellT.push(TX(g, x + 75, 262, "-> 3D + pose", { "text-anchor": "middle", fill: C.teal, "font-size": 12, opacity: 0 }));
        if (i > 0) {
          var ar = S("path", { d: "M " + (x - 22) + " 225 L " + (x - 4) + " 225", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arrG)", opacity: 0 }, g);
          cells.push(ar);
        }
      }
      var st = S("rect", { x: 70, y: 330, width: 820, height: 60, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var stT = TX(g, 480, 356, "state: 768 tokens, updated in place every frame", { "text-anchor": "middle", fill: C.teal, "font-size": 14, opacity: 0 });
      var stT2 = TX(g, 480, 378, "carries the whole history of the video", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var d1 = S("path", { d: "M 220 330 L 220 280", stroke: C.purple, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrP)", "stroke-dasharray": "4 3", opacity: 0 }, g);
      var d2 = S("path", { d: "M 730 280 L 730 330", stroke: C.teal, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrT)", "stroke-dasharray": "4 3", opacity: 0 }, g);
      var d1T = TX(g, 230, 310, "update", { fill: C.purple, "font-size": 12, opacity: 0 });
      var d2T = TX(g, 640, 310, "readout", { fill: C.teal, "font-size": 12, opacity: 0 });
      var cost = S("rect", { x: 70, y: 415, width: 820, height: 52, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var costT = TX(g, 480, 437, "Cost: O(T) instead of O(T^2) pairs. KITTI, 512x144, A100:", { "text-anchor": "middle", fill: C.ink, "font-size": 14, opacity: 0 });
      var costT2 = TX(g, 480, 458, "CUT3R 16.58 FPS  vs  MonST3R-GA 0.35 FPS  vs  DUSt3R-GA 0.76 FPS", { "text-anchor": "middle", fill: C.teal, "font-size": 13, opacity: 0 });
      var els = g.querySelectorAll("rect, path");
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", ease(t * 4 - i * 0.12));
          stT.setAttribute("opacity", ease(t * 2 - 0.6));
          stT2.setAttribute("opacity", ease(t * 2 - 0.8));
          d1T.setAttribute("opacity", ease(t * 2 - 1));
          d2T.setAttribute("opacity", ease(t * 2 - 1));
          costT.setAttribute("opacity", ease(t * 2 - 1.2));
          costT2.setAttribute("opacity", ease(t * 2 - 1.4));
          for (var j = 0; j < 5; j++) {
            cellRects[j].setAttribute("stroke", t * 4 > 1 + j * 0.8 ? C.teal : C.blue);
            for (var k2 = 0; k2 < cellT.length; k2++) cellT[k2].setAttribute("opacity", ease(t * 4 - 1 - Math.floor(k2 / 3) * 0.8));
          }
        }
      };
    });

  // ---- Scene 4: two frames + pose token ----
  step("Two output frames and a pose token",
    "Self frame = current camera. World frame = first camera.",
    function (g) {
      TX(g, 480, 130, "DPT heads output two pointmaps per frame", { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
      var self = S("rect", { x: 80, y: 160, width: 250, height: 150, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var sT = TX(g, 205, 195, "Self frame", { "text-anchor": "middle", fill: C.blue, "font-size": 17, "font-weight": 700, opacity: 0 });
      var sT2 = TX(g, 205, 222, "X_self , C_self", { "text-anchor": "middle", fill: C.ink, "font-size": 15, opacity: 0 });
      var sT3 = TX(g, 205, 248, "relative to the CURRENT camera", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var sT4 = TX(g, 205, 274, "(as in DUSt3R / MASt3R)", { "text-anchor": "middle", fill: C.dim, "font-size": 12, opacity: 0 });
      var wld = S("rect", { x: 380, y: 160, width: 250, height: 150, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var wT = TX(g, 505, 195, "World frame", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": 700, opacity: 0 });
      var wT2 = TX(g, 505, 222, "X_world , C_world", { "text-anchor": "middle", fill: C.ink, "font-size": 15, opacity: 0 });
      var wT3 = TX(g, 505, 248, "relative to the FIRST image", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var wT4 = TX(g, 505, 274, "the whole video in one map", { "text-anchor": "middle", fill: C.dim, "font-size": 12, opacity: 0 });
      var pose = S("rect", { x: 690, y: 160, width: 200, height: 150, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      var pT = TX(g, 790, 195, "Pose token z", { "text-anchor": "middle", fill: C.orange, "font-size": 17, "font-weight": 700, opacity: 0 });
      var pT2 = TX(g, 790, 226, "z -> MLP", { "text-anchor": "middle", fill: C.ink, "font-size": 14, opacity: 0 });
      var pT3 = TX(g, 790, 252, "camera-to-world pose", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var pT4 = TX(g, 790, 278, "quaternion + translation", { "text-anchor": "middle", fill: C.dim, "font-size": 12, opacity: 0 });
      var loss = S("rect", { x: 80, y: 350, width: 810, height: 100, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var lT = TX(g, 480, 380, "Confidence-aware loss (MASt3R): penalize error / confidence, reward confidence", { "text-anchor": "middle", fill: C.ink, "font-size": 14, opacity: 0 });
      var lT2 = TX(g, 480, 408, "L = sum_c ( ||x_hat/s_hat - x/s||^2 - alpha * log c )", { "text-anchor": "middle", fill: C.teal, "font-size": 15, opacity: 0 });
      var lT3 = TX(g, 480, 434, "s_hat := s trick lets the model also learn METRIC scale (meters) from metric datasets", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var seq2 = [self, sT, sT2, sT3, sT4, wld, wT, wT2, wT3, wT4, pose, pT, pT2, pT3, pT4, loss, lT, lT2, lT3];
      return {
        update: function (t) {
          for (var i = 0; i < seq2.length; i++) seq2[i].setAttribute("opacity", ease(t * 3 - i * 0.16));
        }
      };
    });

  // ---- Scene 5: raymap virtual query ----
  step("Query a view the state never saw",
    "Raymap head: read-only query -> RGB of any virtual viewpoint.",
    function (g) {
      TX(g, 480, 130, "Inference on unseen regions, at metric scale", { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
      var inp = S("rect", { x: 70, y: 170, width: 150, height: 90, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var iT = TX(g, 145, 205, "1 input image", { "text-anchor": "middle", fill: C.blue, "font-size": 14, opacity: 0 });
      var iT2 = TX(g, 145, 228, "-> state", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var ray = S("rect", { x: 70, y: 300, width: 150, height: 90, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var rT = TX(g, 145, 330, "raymap query", { "text-anchor": "middle", fill: C.orange, "font-size": 14, opacity: 0 });
      var rT2 = TX(g, 145, 352, "6 channels:", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var rT3 = TX(g, 145, 370, "origin + direction", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var enc = S("rect", { x: 330, y: 235, width: 190, height: 90, rx: 8, fill: C.bg, stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g);
      var eT = TX(g, 425, 268, "Encoder_r", { "text-anchor": "middle", fill: C.purple, "font-size": 15, "font-weight": 700, opacity: 0 });
      var eT2 = TX(g, 425, 292, "read-only, 2 blocks", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var dec = S("rect", { x: 610, y: 235, width: 150, height: 90, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var dT = TX(g, 685, 268, "decoders", { "text-anchor": "middle", fill: C.teal, "font-size": 14, "font-weight": 700, opacity: 0 });
      var dT2 = TX(g, 685, 292, "state unchanged", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var out = S("rect", { x: 810, y: 235, width: 100, height: 90, rx: 8, fill: C.bg, stroke: C.ink, "stroke-width": 1.5, opacity: 0 }, g);
      var oT = TX(g, 860, 268, "Head", { "text-anchor": "middle", fill: C.ink, "font-size": 13, opacity: 0 });
      var oT2 = TX(g, 860, 288, "_color", { "text-anchor": "middle", fill: C.ink, "font-size": 13, opacity: 0 });
      var oT3 = TX(g, 860, 312, "-> RGB", { "text-anchor": "middle", fill: C.sub, "font-size": 12, opacity: 0 });
      var ar1 = S("path", { d: "M 220 215 L 330 265", stroke: C.line, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrG)", opacity: 0 }, g);
      var ar2 = S("path", { d: "M 220 345 L 330 295", stroke: C.orange, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrO)", opacity: 0 }, g);
      var ar3 = S("path", { d: "M 520 280 L 610 280", stroke: C.purple, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrP)", opacity: 0 }, g);
      var ar4 = S("path", { d: "M 760 280 L 810 280", stroke: C.teal, "stroke-width": 1.5, fill: "none", "marker-end": "url(#arrT)", opacity: 0 }, g);
      var note = S("rect", { x: 70, y: 420, width: 840, height: 56, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var nT = TX(g, 480, 442, "State hallucinates structure it never saw - bushes, ground, an oven, a stool", { "text-anchor": "middle", fill: C.ink, "font-size": 14, opacity: 0 });
      var nT2 = TX(g, 480, 464, "smooth (deterministic) but follows the viewpoint, in metric scale", { "text-anchor": "middle", fill: C.sub, "font-size": 13, opacity: 0 });
      var els2 = [inp, iT, iT2, ray, rT, rT2, rT3, enc, eT, eT2, dec, dT, dT2, out, oT, oT2, oT3, ar1, ar2, ar3, ar4, note, nT, nT2];
      return {
        update: function (t) {
          for (var i = 0; i < els2.length; i++) els2[i].setAttribute("opacity", ease(t * 3 - i * 0.13));
        }
      };
    });

  // ---- Scene 6: headline results ----
  step("Headline: ~50x faster, metric-scale accurate",
    "KITTI video depth, A100, 512x144.",
    function (g) {
      TX(g, 480, 130, "Zero-shot video depth (Abs Rel, lower better)", { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
      var rows = [
        { name: "CUT3R", val: 0.118, fps: "16.58 FPS", col: C.teal },
        { name: "MonST3R-GA", val: 0.168, fps: "0.35 FPS", col: C.red },
        { name: "Spann3R", val: 0.198, fps: "13.55 FPS", col: C.grey }
      ];
      var bars = [], barT = [];
      var maxV = 0.2;
      for (var i = 0; i < rows.length; i++) {
        var y = 165 + i * 78;
        var lab = TX(g, 70, y + 26, rows[i].name, { fill: C.ink, "font-size": 15, "font-weight": 700 });
        barT.push(lab);
        var w = Math.max(4, (rows[i].val / maxV) * 430);
        var b = S("rect", { x: 260, y: y, width: w, height: 40, rx: 6, fill: rows[i].col, opacity: 0.9 }, g);
        bars.push(b);
        var vT = TX(g, 260 + w + 12, y + 26, rows[i].val.toFixed(3) + "   |   " + rows[i].fps, { fill: rows[i].col, "font-size": 14, "font-weight": 700 });
        barT.push(vT);
      }
      var chips = [
        { x: 70, t: "Single-frame depth, zero-shot", l2: "Bonn 0.063 - NYU-v2 0.086 - KITTI 0.092" },
        { x: 520, t: "Metric pose scale holds", l2: "KITTI 0.122 vs 0.467 (MASt3R-GA)" }
      ];
      var chipEls = [];
      for (var j = 0; j < chips.length; j++) {
        var c = chips[j];
        chipEls.push(S("rect", { x: c.x, y: 425, width: 410, height: 60, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
        chipEls.push(TX(g, c.x + 205, 448, c.t, { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 700, opacity: 0 }));
        chipEls.push(TX(g, c.x + 205, 470, c.l2, { "text-anchor": "middle", fill: C.teal, "font-size": 12, opacity: 0 }));
      }
      var star = TX(g, 480, 106, "Revisiting the video once more: 7-Scenes acc 0.126 -> 0.113", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) bars[i].setAttribute("opacity", ease(t * 3 - i * 0.3) * 0.9);
          for (var k = 0; k < barT.length; k++) barT[k].setAttribute("opacity", ease(t * 3 - k * 0.3));
          for (var m = 0; m < chipEls.length; m++) chipEls[m].setAttribute("opacity", ease(t * 2 - 0.9));
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    [["arrB", C.blue], ["arrT", C.teal], ["arrP", C.purple], ["arrO", C.orange], ["arrG", C.sub]].forEach(function (m) {
      var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
    });
    TX(svg, 40, 54, "CUT3R: 3D Perception with a Persistent State", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One persistent state updated per frame: pointmaps, pose, metric scale. CVPR 2025 - arXiv 2501.12387", { "font-size": 17, fill: C.sub });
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
