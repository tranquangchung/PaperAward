/* PaperAward animation — CyCADA: Cycle-Consistent Adversarial Domain Adaptation (ICML 2017), id: cycada-icml2017
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var vy = d.y !== undefined ? d.y : 442;
      var ly = d.ly !== undefined ? d.ly : 468;
      var v = TX(parent, d.x, vy, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, ly, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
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

  /* ---- Scene 1: labeled source, unlabeled target ---- */
  step("CyCADA trains a vision model when labels exist only in a synthetic source domain - the real target arrives unlabeled.",
    "Source: labels free (GTA5, SVHN). Target: labels expensive (Cityscapes, MNIST). Naive training collapses.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · labeled source, unlabeled target", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 150, width: 360, height: 180, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 60, 184, "SOURCE · labels free", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 60, 216, "GTA5: synthetic driving scenes", { "font-size": 15, fill: C.ink });
      TX(g, 60, 244, "SVHN: house-number photos", { "font-size": 15, fill: C.ink });
      TX(g, 60, 282, "segmentation / digit labels included", { "font-size": 13, fill: C.sub });
      S("rect", { x: 560, y: 150, width: 360, height: 180, rx: 12, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 580, 184, "TARGET · no labels", { "font-size": 18, "font-weight": 700, fill: C.red });
      TX(g, 580, 216, "Cityscapes: real street photos", { "font-size": 15, fill: C.ink });
      TX(g, 580, 244, "MNIST: real handwriting", { "font-size": 15, fill: C.ink });
      TX(g, 580, 282, "pixel labels would take weeks", { "font-size": 13, fill: C.sub });
      S("line", { x1: 408, y1: 222, x2: 552, y2: 222, stroke: C.orange, "stroke-width": 2.5 }, g);
      S("line", { x1: 552, y1: 282, x2: 408, y2: 282, stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 480, 258, "domain shift", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var fail = S("g", { opacity: 0 }, g);
      S("rect", { x: 230, y: 396, width: 500, height: 46, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, fail);
      TX(fail, 480, 425, "train on source alone -> model fails on target", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var goal = TX(g, 480, 366, "goal: a model that runs on TARGET without ever seeing its labels", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      goal.setAttribute("opacity", 0);
      return {
        update: function (t) {
          goal.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
          fail.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 2: fool the target discriminator ---- */
  step("A generator turns source images into target-looking ones; the target discriminator tries - and fails - to tell them apart.",
    "Adversarial pixel loss: translated images must be indistinguishable from real target images.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · fool the target discriminator", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 170, width: 150, height: 110, rx: 6, fill: "#1c242e", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 80, y: 185, width: 40, height: 35, fill: "#2a3542" }, g);
      S("rect", { x: 140, y: 190, width: 50, height: 30, fill: "#26303c" }, g);
      S("rect", { x: 60, y: 225, width: 150, height: 55, fill: "#171e26" }, g);
      TX(g, 60, 306, "source image  x", { "font-size": 14, fill: C.sub });
      S("line", { x1: 215, y1: 225, x2: 275, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 280, y: 185, width: 110, height: 70, rx: 10, fill: "#182029", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 335, 218, "G", { "font-size": 20, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 335, 242, "translate", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 395, y1: 225, x2: 465, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 470, y: 170, width: 150, height: 110, rx: 6, fill: "#1d2c3d", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 470, y: 170, width: 150, height: 55, fill: "#2b4258" }, g);
      S("rect", { x: 490, y: 183, width: 40, height: 38, fill: "#31517a" }, g);
      S("rect", { x: 550, y: 188, width: 50, height: 33, fill: "#2c4870" }, g);
      S("rect", { x: 470, y: 225, width: 150, height: 55, fill: "#20293a" }, g);
      TX(g, 470, 306, "translated  G(x)", { "font-size": 14, fill: C.sub });
      S("line", { x1: 625, y1: 225, x2: 695, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 700, y: 185, width: 180, height: 70, rx: 10, fill: "#182029", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 790, 214, "D_T", { "font-size": 18, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 790, 240, "real or fake?", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var fooled = TX(g, 790, 296, "fooled: says REAL", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      fooled.setAttribute("opacity", 0);
      var l1 = TX(g, 480, 366, "adversarial pixel loss: D_T(G(x)) must say 1 - real target image", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var l2 = TX(g, 480, 398, "the same generator runs in reverse to map target y back to x", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      l1.setAttribute("opacity", 0); l2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          fooled.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          l1.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
          l2.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 3: cycle + semantic guards ---- */
  step("Translation alone can cheat - it can repaint a car as a tree. Two guards stop it: cycle back, and a frozen labeler.",
    "Cycle loss: x -> G(x) -> back equals x. Semantic loss: frozen labeler M_S reads the same label in both domains.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · two guards against cheating", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 164, "cycle guard", { "font-size": 14, "font-weight": 700, fill: C.teal });
      S("rect", { x: 60, y: 180, width: 100, height: 58, rx: 6, fill: "#1c242e", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 110, 214, "x", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 165, y1: 209, x2: 185, y2: 209, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 190, y: 187, width: 70, height: 44, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 225, 214, "G", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 265, y1: 209, x2: 285, y2: 209, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 290, y: 180, width: 100, height: 58, rx: 6, fill: "#1d2c3d", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 340, 214, "x'", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 395, y1: 209, x2: 415, y2: 209, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 420, y: 187, width: 70, height: 44, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 455, 214, "G'", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 495, y1: 209, x2: 515, y2: 209, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 520, y: 180, width: 100, height: 58, rx: 6, fill: "#1c242e", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 570, 214, "x''", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 760, 196, "penalty", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 760, 222, "||x - x''||_1", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 60, 300, "semantic guard: a frozen labeler watches", { "font-size": 14, "font-weight": 700, fill: C.teal });
      S("rect", { x: 160, y: 320, width: 120, height: 56, rx: 6, fill: "#1c242e", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 220, 353, "x : car", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 680, y: 320, width: 120, height: 56, rx: 6, fill: "#1d2c3d", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 740, 353, "G(x) : car ?", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var guard = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 330, width: 240, height: 40, rx: 8, fill: "#182029", stroke: C.teal, "stroke-width": 1.5 }, guard);
      TX(guard, 480, 355, "frozen labeler M_S", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 284, y1: 348, x2: 356, y2: 348, stroke: C.teal, "stroke-width": 2 }, guard);
      S("line", { x1: 676, y1: 348, x2: 604, y2: 348, stroke: C.teal, "stroke-width": 2 }, guard);
      var warn = TX(g, 480, 412, "labels must agree - if the paint job flips car into tree, loss fires", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      warn.setAttribute("opacity", 0);
      return {
        update: function (t) {
          guard.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          warn.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 4: feature adaptation + gating ---- */
  step("Pixels are not enough: CyCADA also matches features. A gate feeds the discriminator translated features 60% of the time.",
    "Feature discriminator D_F judges encoder features; losses weighted 0.1 each; gate probability 0.6.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · adapt features too, gate 60%", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 160, width: 90, height: 52, rx: 6, fill: "#1c242e", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 105, 191, "x", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 152, y1: 186, x2: 185, y2: 186, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 190, y: 164, width: 110, height: 44, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 245, 191, "encoder E", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 302, y1: 186, x2: 335, y2: 186, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 340, y: 160, width: 130, height: 52, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 405, 191, "features f_x", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 60, y: 240, width: 90, height: 52, rx: 6, fill: "#1d2c3d", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 105, 271, "y = G(x)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      S("line", { x1: 152, y1: 266, x2: 185, y2: 266, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 190, y: 244, width: 110, height: 44, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 245, 271, "encoder E", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 302, y1: 266, x2: 335, y2: 266, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 340, y: 240, width: 130, height: 52, rx: 6, fill: "#1d2c3d", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 405, 271, "features f_y", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 560, y: 190, width: 170, height: 80, rx: 10, fill: "#182029", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 645, 222, "D_F", { "font-size": 18, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 645, 248, "feature discriminator", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 474, y1: 186, x2: 556, y2: 210, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 474, y1: 266, x2: 556, y2: 240, stroke: C.sub, "stroke-width": 2 }, g);
      S("rect", { x: 560, y: 310, width: 320, height: 26, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 560, y: 310, width: 192, height: 26, rx: 6, fill: "#1d5a4a" }, g);
      TX(g, 656, 328, "f_y  60%", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 848, 328, "f_x 40%", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 720, 360, "gate picks translated features 60% of the time", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var l1 = TX(g, 60, 400, "discriminator now judges FEATURES, not pixels - style leaks out", { "font-size": 15, fill: C.ink });
      var l2 = TX(g, 60, 428, "loss weights: cycle 0.1, style 0.1, semantic 0.1", { "font-size": 14, fill: C.sub });
      l1.setAttribute("opacity", 0); l2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          l1.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
          l2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 5: digit accuracy bars ---- */
  step("On digit recognition the guards matter most: pixel-only adaptation gains almost nothing, full CyCADA gains 23 points.",
    "SVHN -> MNIST: source only 67.1, pixel only 70.3, pixel + feature 90.4, target-trained upper bound 99.2.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · SVHN -> MNIST digits", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 158, "MNIST test accuracy after training on each setup (%)", { "font-size": 14, fill: C.sub });
      S("line", { x1: 80, y1: 410, x2: 900, y2: 410, stroke: C.line, "stroke-width": 2 }, g);
      var vals = [67.1, 70.3, 90.4, 99.2];
      var cols = [C.red, C.blue, C.teal, C.sub];
      var names = [["Source", "only"], ["CyCADA", "pixel only"], ["CyCADA", "pixel + feature"], ["Target only", "upper bound"]];
      var cx = [190, 390, 590, 790];
      var bars = [], labels = [];
      for (var i = 0; i < 4; i++) {
        var h = vals[i] * 2.6;
        var at = { x: cx[i] - 55, y: 410, width: 110, height: 0, rx: 4 };
        if (i === 3) { at.fill = "none"; at.stroke = cols[i]; at["stroke-width"] = 2; at["stroke-dasharray"] = "6 5"; }
        else { at.fill = cols[i]; at.stroke = "none"; }
        bars.push(S("rect", at, g));
        labels.push(TX(g, cx[i], 410 - h - 8, vals[i].toFixed(1), { "font-size": 17, "font-weight": 800, fill: cols[i], "text-anchor": "middle" }));
        labels[i].setAttribute("opacity", 0);
        TX(g, cx[i], 430, names[i][0], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(g, cx[i], 448, names[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      var note = TX(g, 80, 478, "pixel-only adaptation barely helps on digits - semantic + feature losses do the heavy lifting", { "font-size": 13, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var p = clamp((t - i * 0.15) / 0.5, 0, 1);
            var h = vals[i] * 2.6 * ease(p);
            bars[i].setAttribute("y", 410 - h);
            bars[i].setAttribute("height", h);
            labels[i].setAttribute("opacity", clamp((p - 0.7) * 4, 0, 1));
          }
          note.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
        }
      };
    });

  /* ---- Scene 6: headline counters ---- */
  step("On GTA5-to-Cityscapes segmentation, CyCADA more than doubles the source-only score - closing much of the oracle gap.",
    "mIoU 17.9 -> 35.4 and pixel accuracy 54.0% -> 83.6% with the VGG16-FCN8s segmenter.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · GTA5 -> Cityscapes headline", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 150, width: 380, height: 200, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 250, 182, "mIoU (VGG16-FCN8s)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 520, y: 150, width: 380, height: 200, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 710, 182, "pixel accuracy", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var counters = makeCounters(g, [
        { x: 250, y: 250, to: 35.4, from: 0, fmt: function (v) { return v.toFixed(1); }, label: "CyCADA   (source only: 17.9)", c: C.teal, ly: 282 },
        { x: 710, y: 250, to: 83.6, from: 0, fmt: function (v) { return v.toFixed(1); }, label: "CyCADA   (source only: 54.0)", c: C.blue, ly: 282 }
      ]);
      var l1 = TX(g, 480, 390, "oracle target-supervised model: mIoU 60.3, pixel acc 93.1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var l2 = TX(g, 480, 418, "deeper DRN-26 net: mIoU 21.7 -> 39.5 with the same recipe", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      l1.setAttribute("opacity", 0); l2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          updateCounters(counters, t);
          l1.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          l2.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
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
    TX(svg, 40, 54, "How CyCADA adapts vision across domains", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "pixel + semantic + feature adaptation · ICML 2017 · GTA5 pixel acc 54.0% -> 83.6%", { "font-size": 17, fill: C.sub });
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