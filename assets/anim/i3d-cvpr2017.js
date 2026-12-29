/* I3D / Two-Stream Inflated 3D ConvNet (CVPR 2017) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/i3d-cvpr2017.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — inflation: square filter becomes a cube ============ */
  step("1. Inflation: every k x k 2D filter becomes a k x k x k cube, weights copied over time.",
    "ImageNet knowledge transfers for free: the cube starts as N copies of the pre-trained square filter",
    function (g) {
      TX(g, 40, 132, "Pre-trained on 1000 ImageNet classes:", { "font-size": 16, fill: C.sub });
      /* 2D filter — square */
      var sq = S("g", {}, g);
      S("rect", { x: 70, y: 160, width: 120, height: 120, rx: 6, fill: "#151c25", stroke: C.blue, "stroke-width": 2 }, sq);
      S("rect", { x: 100, y: 190, width: 60, height: 60, fill: C.blue, opacity: 0.35 }, sq);
      TX(sq, 130, 316, "2D filter  W[x,y]", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      /* arrow with label */
      S("path", { d: "M230 220 L330 220 M320 212 L332 220 L320 228", stroke: C.sub, fill: "none", "stroke-width": 3 }, g);
      TX(g, 280, 200, "inflate", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 280, 250, "copy + ÷N", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* 3D cube — drawn as offset squares */
      var cb = S("g", { opacity: 0 }, g);
      S("path", { d: "M470 190 L560 150 L560 250 L470 290 Z", fill: "#151c25", stroke: C.teal, "stroke-width": 2 }, cb);
      S("path", { d: "M470 190 L560 150 L650 190 L560 230 Z", fill: "none", stroke: C.teal, opacity: 0.55, "stroke-width": 2 }, cb);
      S("path", { d: "M650 190 L650 290 L560 330 L560 230 Z", fill: "#12181f", stroke: C.teal, opacity: 0.8, "stroke-width": 2 }, cb);
      S("rect", { x: 528, y: 205, width: 56, height: 40, fill: C.teal, opacity: 0.3 }, cb);
      TX(cb, 560, 368, "cubic filter  W~[x,y,t]", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      /* the rule */
      var rule = TX(g, 700, 200, "W~[x,y,t] = W[x,y] / N", { "font-size": 17, fill: C.ink, "font-family": "monospace", opacity: 0 });
      var rNote = TX(g, 700, 230, "same weights in every time slice,", { "font-size": 14, fill: C.dim, opacity: 0 });
      var rNote2 = TX(g, 700, 250, "scaled so the layer is not blown up", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "ImageNet 2D filters reused" },
        { x: 500, c: C.teal, label: "spatial size unchanged 3x3" },
        { x: 800, c: C.orange, label: "time axis added by copying" }
      ]);
      return {
        update: function (t) {
          cb.setAttribute("opacity", ease(clamp((t - 0.2) / 0.3, 0, 1)));
          rule.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          rNote.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          rNote2.setAttribute("opacity", ease(clamp((t - 0.68) / 0.2, 0, 1)));
          ctr.set(["✓", "3x3", "x N"]);
        }
      };
    });

  /* ============ scene 2 — the boring-video fixed point ============ */
  step("2. The design check: a boring video must score exactly like its image.",
    "Repeat one frame N times with weights ÷N and the 3D net's output equals the 2D net's output",
    function (g) {
      TX(g, 40, 130, "The still-image video (all N frames identical):", { "font-size": 16, fill: C.sub });
      var i;
      for (i = 0; i < 6; i++) {
        var fx = 60 + i * 78;
        S("rect", { x: fx, y: 150, width: 62, height: 46, rx: 5, fill: "#151c25", stroke: C.blue }, g);
        S("path", { d: "M" + (fx + 8) + " 188 L" + (fx + 30) + " 166 L" + (fx + 42) + " 176 L" + (fx + 54) + " 160", stroke: C.blue, fill: "none", "stroke-width": 2 }, g);
      }
      TX(g, 552, 178, "... x N", { "font-size": 17, fill: C.dim });
      TX(g, 680, 178, "= one image", { "font-size": 15, fill: C.dim });
      /* down into the net */
      S("path", { d: "M280 210 L280 244 M272 236 L280 246 L288 236", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 300, 238, "3D conv, weights ÷ N", { "font-size": 15, fill: C.sub });
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 258, width: 420, height: 64, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 2 }, eq);
      TX(eq, 270, 286, "I3D(boring video)  =  Inception(image)", { "font-size": 19, fill: C.teal, "text-anchor": "middle", "font-weight": 700, "font-family": "monospace" });
      TX(eq, 270, 310, "the fixed point of inflation", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var why = TX(g, 520, 282, "Why it matters: initialization is never wrong —", { "font-size": 15, fill: C.dim, opacity: 0 });
      var why2 = TX(g, 520, 306, "the net starts life behaving like the good", { "font-size": 15, fill: C.dim, opacity: 0 });
      var why3 = TX(g, 520, 330, "2D net it was inflated from.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "identical frames per snippet" },
        { x: 500, c: C.teal, label: "weight scaling factor" },
        { x: 800, c: C.orange, label: "output equals the 2D net's" }
      ]);
      return {
        update: function (t) {
          eq.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          why.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          why2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          why3.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
          ctr.set(["N", "1 / N", "✓"]);
        }
      };
    });

  /* ============ scene 3 — pacing the receptive field over 64 frames ============ */
  step("3. Pacing the receptive field so it can actually see the whole snippet.",
    "Slow pooling in space and time keeps 64 frames (2.56 s at 25 fps) in view without exploding compute",
    function (g) {
      TX(g, 40, 126, "A training snippet: 64 consecutive frames — 2.56 s of action at 25 fps:", { "font-size": 16, fill: C.sub });
      /* 64-frame strip */
      var strip = S("g", {}, g);
      var i, fr = [];
      for (i = 0; i < 64; i++) {
        var fx = 44 + i * 13.4;
        fr.push(S("rect", { x: fx, y: 148, width: 11, height: 34, rx: 2, fill: "#1a222c", stroke: C.line }, strip));
      }
      TX(g, 44, 204, "frame 1", { "font-size": 13, fill: C.dim });
      TX(g, 900, 204, "frame 64", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      /* sweep window that grows to cover the strip */
      var win = S("rect", { x: 44, y: 144, width: 20, height: 42, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var winTx = TX(g, 470, 236, "effective receptive field after all pooling stages", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* comparison bars */
      var rows = [
        { lab: "typical 2D action nets", frames: 10, c: C.red },
        { lab: "I3D (paced 1x3x3 pools, 2x7x7 final)", frames: 64, c: C.teal }
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 268 + i * 42;
        TX(g, 40, y + 18, rows[i].lab, { "font-size": 15, fill: rows[i].c });
        S("rect", { x: 400, y: y + 2, width: 400, height: 24, rx: 6, fill: "#151c25" }, g);
        var bar = S("rect", { x: 400, y: y + 2, width: 0, height: 24, rx: 6, fill: rows[i].c }, g);
        var val = TX(g, 812, y + 19, "", { "font-size": 15, fill: rows[i].c, "font-weight": 700 });
        rows[i].bar = bar; rows[i].val = val;
      }
      TX(g, 400, 366, "frames covered — in seconds: 0.4 s vs 2.56 s", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "frames per snippet" },
        { x: 500, c: C.teal, label: "seconds of action seen" },
        { x: 800, c: C.orange, label: "frame rate" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t / 0.55, 0, 1));
          win.setAttribute("width", 20 + p * 836);
          winTx.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          var q = ease(clamp((t - 0.45) / 0.4, 0, 1));
          rows[0].bar.setAttribute("width", 400 * (10 / 64) * q);
          rows[1].bar.setAttribute("width", 400 * q);
          rows[0].val.textContent = Math.round(10 * q) + " fr";
          rows[1].val.textContent = Math.round(64 * q) + " fr";
          ctr.set([fmt(64 * ease(clamp(t / 0.4, 0, 1))), (2.56 * ease(clamp((t - 0.2) / 0.5, 0, 1))).toFixed(2), "25"]);
        }
      };
    });

  /* ============ scene 4 — two streams, trained separately ============ */
  step("4. Two streams: one I3D for RGB, a second I3D for optical flow.",
    "The nets never share weights or gradients; their scores are simply averaged at test time",
    function (g) {
      function row(y, title, col, sub) {
        var gg = S("g", {}, g);
        S("rect", { x: 40, y: y, width: 150, height: 74, rx: 10, fill: "#151c25", stroke: C.line }, gg);
        TX(gg, 115, y + 32, title, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(gg, 115, y + 56, sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        S("path", { d: "M194 " + (y + 37) + " L244 " + (y + 37) + " M236 " + (y + 31) + " L246 " + (y + 37) + " L236 " + (y + 43) + "", stroke: C.sub, fill: "none", "stroke-width": 2 }, gg);
        S("rect", { x: 248, y: y, width: 210, height: 74, rx: 10, fill: "#151c25", stroke: col, "stroke-width": 2 }, gg);
        TX(gg, 353, y + 30, "I3D ConvNet", { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
        TX(gg, 353, y + 54, "inflated + trained from scratch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        S("path", { d: "M462 " + (y + 37) + " L512 " + (y + 37) + " M504 " + (y + 31) + " L514 " + (y + 37) + " L504 " + (y + 43) + "", stroke: C.sub, fill: "none", "stroke-width": 2 }, gg);
        return gg;
      }
      /* input visuals */
      var rgbG = S("g", {}, g);
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 56 + i * 40, y: 168, width: 34, height: 26, rx: 4, fill: "#1a222c", stroke: C.blue }, rgbG);
        S("path", { d: "M" + (60 + i * 40) + " 190 L" + (72 + i * 40) + " 176 L" + (84 + i * 40) + " 186", stroke: C.blue, fill: "none", "stroke-width": 2 }, rgbG);
      }
      TX(g, 40, 220, "RGB frames", { "font-size": 14, fill: C.dim });
      var flG = S("g", {}, g);
      for (i = 0; i < 6; i++) {
        var ax = 56 + (i % 3) * 42, ay = 288 + Math.floor(i / 3) * 30;
        S("path", { d: "M" + ax + " " + (ay + 20) + " L" + (ax + 26) + " " + ay + " M" + (ax + 18) + " " + ay + " L" + (ax + 26) + " " + ay + " L" + (ax + 22) + " " + (ay + 8), stroke: C.orange, fill: "none", "stroke-width": 2 }, flG);
      }
      TX(g, 40, 352, "TV-L1 flow maps", { "font-size": 14, fill: C.dim });
      row(164, "video", C.blue, "appearance");
      row(284, "motion", C.orange, "where things move");
      /* fusion note + bars */
      var fus = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 150, width: 380, height: 224, rx: 12, fill: "#12181f", stroke: C.line }, fus);
      TX(fus, 730, 180, "UCF-101 split 1, top-1 (Table 2)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var bb = [
        { lab: "RGB only", v: 84.5, c: C.blue },
        { lab: "Flow only", v: 90.6, c: C.orange },
        { lab: "RGB + Flow", v: 93.4, c: C.teal }
      ];
      for (i = 0; i < 3; i++) {
        var y = 204 + i * 48;
        TX(fus, 560, y + 16, bb[i].lab, { "font-size": 15, fill: bb[i].c });
        S("rect", { x: 680, y: y, width: 140, height: 22, rx: 6, fill: "#1a222c" }, fus);
        bb[i].bar = S("rect", { x: 680, y: y, width: 0, height: 22, rx: 6, fill: bb[i].c }, fus);
        bb[i].val = TX(fus, 828, y + 16, "", { "font-size": 14, fill: bb[i].c, "font-weight": 700 });
      }
      TX(fus, 730, 356, "late fusion: average the two softmaxes", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "separate nets" },
        { x: 500, c: C.orange, label: "shared weights" },
        { x: 800, c: C.teal, label: "best single model, Kinetics" }
      ]);
      return {
        update: function (t) {
          fus.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          for (var i = 0; i < bb.length; i++) {
            var p = ease(clamp((t - 0.4 - i * 0.1) / 0.35, 0, 1));
            bb[i].bar.setAttribute("width", 140 * (bb[i].v / 100) * p);
            bb[i].val.textContent = (bb[i].v * p).toFixed(1) + "%";
          }
          ctr.set(["2", "0", "93.4%"]);
        }
      };
    });

  /* ============ scene 5 — test time: one pass over the whole video ============ */
  step("5. Testing: convolve once over the whole video and average the outputs.",
    "Fully convolutional in time: every window is one forward pass, no fixed clip selection needed",
    function (g) {
      TX(g, 40, 132, "A test video (here, 250 frames) slides through the net:", { "font-size": 16, fill: C.sub });
      /* long strip */
      var i;
      S("rect", { x: 44, y: 152, width: 872, height: 40, rx: 6, fill: "#1a222c", stroke: C.line }, g);
      for (i = 0; i <= 10; i++) {
        S("line", { x1: 44 + i * 87.2, y1: 152, x2: 44 + i * 87.2, y2: 192, stroke: C.line }, g);
      }
      TX(g, 44, 216, "frame 1", { "font-size": 13, fill: C.dim });
      TX(g, 916, 216, "frame 250", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      /* sliding window */
      var win = S("rect", { x: 44, y: 148, width: 222, height: 48, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var winTx = TX(g, 40, 248, "", { "font-size": 15, fill: C.teal });
      /* emitted scores */
      var scores = [0.2, 0.5, 0.3, 0.8, 0.6, 0.9, 0.7, 0.4];
      var pT = [];
      TX(g, 40, 292, "softmax score of each window:", { "font-size": 15, fill: C.sub });
      for (i = 0; i < scores.length; i++) {
        pT.push(S("rect", { x: 44 + i * 60, y: 306, width: 40, height: 0, rx: 4, fill: C.blue, opacity: 0.85 }, g));
      }
      var eq = TX(g, 560, 330, "p = (1/T) Σ p_t", { "font-size": 20, fill: C.ink, "font-family": "monospace", opacity: 0 });
      var eqNote = TX(g, 560, 358, "one number for the whole video", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "forward passes over the video" },
        { x: 500, c: C.teal, label: "window length (frames)" },
        { x: 800, c: C.orange, label: "final score" }
      ]);
      return {
        update: function (t) {
          var p = clamp((t - 0.05) / 0.6, 0, 1);
          var wx = 44 + p * (872 - 222);
          win.setAttribute("x", wx);
          winTx.textContent = "window at frames " + Math.round(1 + p * 186) + " ... " + Math.round(64 + p * 186);
          for (var i = 0; i < pT.length; i++) {
            var q = ease(clamp((p * (scores.length + 1) - i) / 1, 0, 1));
            pT[i].setAttribute("height", 66 * scores[i] * q);
            pT[i].setAttribute("y", 372 - 66 * scores[i] * q);
          }
          eq.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          eqNote.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
          ctr.set(["1", "64", (0.59 * ease(clamp((t - 0.7) / 0.2, 0, 1))).toFixed(2)]);
        }
      };
    });

  /* ============ scene 6 — the headline: new state of the art ============ */
  step("6. The result: every benchmark record at the time, by a wide margin.",
    "Mean of 3 splits (Table 5): two-stream I3D tops UCF-101 and HMDB-51, cutting error by 63% and 35%",
    function (g) {
      TX(g, 40, 126, "Three-split mean top-1 accuracy (Table 5):", { "font-size": 16, fill: C.sub });
      var sets = [
        { name: "UCF-101", rows: [
          { lab: "Two-Stream Fusion", v: 88.0, c: C.dim },
          { lab: "ST-ResNet + IDT", v: 94.6, c: C.sub },
          { lab: "Two-Stream I3D", v: 98.0, c: C.teal } ] },
        { name: "HMDB-51", rows: [
          { lab: "Two-Stream Fusion", v: 59.4, c: C.dim },
          { lab: "ST-ResNet + IDT", v: 70.3, c: C.sub },
          { lab: "Two-Stream I3D", v: 80.9, c: C.teal } ] }
      ];
      var j, i;
      for (j = 0; j < 2; j++) {
        var x0 = 40 + j * 470;
        TX(g, x0, 160, sets[j].name, { "font-size": 18, "font-weight": 800, fill: C.ink });
        for (i = 0; i < 3; i++) {
          var y = 178 + i * 44;
          var r = sets[j].rows[i];
          TX(g, x0, y + 16, r.lab, { "font-size": 14, fill: r.c });
          S("rect", { x: x0 + 190, y: y, width: 210, height: 22, rx: 6, fill: "#151c25" }, g);
          r.bar = S("rect", { x: x0 + 190, y: y, width: 0, height: 22, rx: 6, fill: r.c }, g);
          r.val = TX(g, x0 + 408, y + 16, "", { "font-size": 14, fill: r.c, "font-weight": 700 });
        }
      }
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 322, width: 880, height: 56, rx: 10, fill: "#12181f", stroke: C.teal }, note);
      TX(note, 480, 346, "Error cut vs the best prior result: 63% on UCF-101, 35% on HMDB-51", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(note, 480, 368, "the I3D rows use Kinetics-400 pretraining (~240K training videos, 400 classes)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "UCF-101 top-1" },
        { x: 500, c: C.orange, label: "HMDB-51 top-1" },
        { x: 800, c: C.blue, label: "Kinetics classes" }
      ]);
      return {
        update: function (t) {
          var all = [];
          for (j = 0; j < 2; j++) for (i = 0; i < 3; i++) all.push(sets[j].rows[i]);
          for (i = 0; i < all.length; i++) {
            var p = ease(clamp((t - i * 0.06) / 0.4, 0, 1));
            all[i].bar.setAttribute("width", 210 * (all[i].v / 100) * p);
            all[i].val.textContent = (all[i].v * p).toFixed(1) + "%";
          }
          note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctr.set([(98.0 * ease(clamp(t / 0.5, 0, 1))).toFixed(1) + "%", (80.9 * ease(clamp((t - 0.1) / 0.5, 0, 1))).toFixed(1) + "%", "400"]);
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
    TX(svg, 40, 54, "How I3D turns images into video experts", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Inflate 2D nets trained on images into 3D convolutions, then train on video action data.",
      { "font-size": 17, fill: C.sub });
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