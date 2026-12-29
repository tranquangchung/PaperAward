/* assets/anim/controlnet-iccv2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/llm-judge-neurips2023.js (same scaffold).
 * Usage: <script src="assets/anim/controlnet-iccv2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956", purple: "#a78bfa", pink: "#f472b6"
  };
  var MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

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
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  function chip(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: fill || "#12141a", stroke: col, "stroke-width": 1.4 }, g);
  }
  function tok(g, x, y, label, col, w) {
    w = w || 64;
    chip(g, x, y, w, 26, col);
    TX(g, x + w / 2, y + 18, label, { "font-size": 12.5, "text-anchor": "middle", fill: col, "font-weight": 700, "font-family": MONO });
    return w;
  }
  function bar(g, x, y, w, h, frac, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#12141a", stroke: C.line }, g);
    return S("rect", { x: x, y: y, width: Math.max(2, w * frac), height: h, rx: 4, fill: col, opacity: 0.85 }, g);
  }

  /* ================= scene 1 — the zero-convolution block ================= */
  step(
    "A prompt cannot draw an exact pose, camera angle, or layout, and finetuning the whole diffusion model lets noisy early gradients wreck its visual prior. ControlNet's answer (Fig 2): lock the pretrained block F(x;Theta), add a trainable copy, and join them with 1x1 convolutions initialized to zero - at step 0 they pass nothing, so y_c = y exactly.",
    "the idea · lock the backbone, train a zero-convolution twin",
    function (g) {
      TX(g, 60, 116, "PROMPTS CANNOT DRAW LAYOUTS", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var prob = S("g", { opacity: 0 }, g);
      chip(prob, 60, 130, 390, 180, C.red);
      TX(prob, 78, 156, "THE GAP", { "font-size": 12.5, fill: C.red, "font-weight": 700 });
      tok(prob, 78, 170, "\"a cellist on stage\"", C.sub, 168);
      TX(prob, 78, 222, "same words, different pose every run", { "font-size": 12.5, fill: C.sub });
      TX(prob, 78, 248, "pose, camera, room geometry: words fail", { "font-size": 12.5, fill: C.sub });
      TX(prob, 78, 274, "finetune everything: noisy grads wreck", { "font-size": 12.5, fill: C.sub });
      TX(prob, 78, 294, "the billions-of-images prior", { "font-size": 12.5, fill: C.sub });
      var sol = S("g", { opacity: 0 }, g);
      chip(sol, 510, 130, 390, 180, C.teal);
      TX(sol, 528, 156, "THE FIX · FIGURE 2", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      chip(sol, 535, 175, 150, 44, C.gray);
      TX(sol, 610, 193, "F(x;Theta)", { "font-size": 13, "text-anchor": "middle", fill: C.ink, "font-family": MONO });
      TX(sol, 610, 211, "locked backbone", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      chip(sol, 745, 255, 120, 36, C.blue);
      TX(sol, 805, 277, "copy Theta_c", { "font-size": 12.5, "text-anchor": "middle", fill: C.blue, "font-family": MONO });
      chip(sol, 755, 180, 34, 26, C.ink, "#e8edf2");
      TX(sol, 772, 197, "z2", { "font-size": 11, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700, "font-family": MONO });
      tok(sol, 535, 262, "c", C.orange, 30);
      chip(sol, 580, 262, 34, 26, C.ink, "#e8edf2");
      TX(sol, 597, 279, "z1", { "font-size": 11, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700, "font-family": MONO });
      chip(sol, 850, 180, 34, 26, C.teal);
      TX(sol, 867, 197, "y_c", { "font-size": 11, "text-anchor": "middle", fill: C.teal, "font-weight": 700, "font-family": MONO });
      var ar = S("g", { opacity: 0 }, sol);
      arrow(ar, 567, 275, 578, 275, C.orange);
      arrow(ar, 616, 275, 743, 273, C.orange);
      arrow(ar, 805, 253, 790, 208, C.blue);
      arrow(ar, 687, 195, 753, 193, C.teal);
      arrow(ar, 791, 193, 848, 193, C.teal);
      var note = S("g", { opacity: 0 }, sol);
      TX(note, 535, 232, "white pills: zero convs, w = 0, b = 0", { "font-size": 11, fill: C.dim });
      TX(note, 535, 300, "step 0: z = 0  ->  y_c = y", { "font-size": 13, fill: C.teal, "font-family": MONO, "font-weight": 700 });
      var band = S("g", { opacity: 0 }, g);
      chip(band, 60, 330, 840, 58, C.teal);
      TX(band, 78, 355, "CONTROLNET", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(band, 180, 355, "freeze the backbone · train a zero-conv twin that reads edge maps, poses, depth", { "font-size": 13, fill: C.ink });
      TX(band, 78, 377, "the copy starts as a pretrained backbone too - it only learns to interpret the condition", { "font-size": 12, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "twin's contribution at step 0: bit-identical output" },
        { x: 700, c: C.blue, label: "the link: 1x1 conv, weight and bias start at zero" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.3, 0, 1)), b = ease(clamp((t - 0.25) / 0.3, 0, 1)),
              c = ease(clamp((t - 0.55) / 0.25, 0, 1)), d = ease(clamp((t - 0.75) / 0.25, 0, 1));
          prob.setAttribute("opacity", a);
          sol.setAttribute("opacity", b);
          ar.setAttribute("opacity", c);
          note.setAttribute("opacity", c);
          band.setAttribute("opacity", d);
          ctr.set([d > 0.5 ? "y_c = y" : "-", d > 0.8 ? "1x1, w=0" : "-"]);
        }
      };
    }
  );

  /* ================= scene 2 — wiring Stable Diffusion ================= */
  step(
    "On Stable Diffusion, the trainable copy clones the 12 encoder blocks and the middle block - four resolutions (64/32/16/8) replicated 3 times each. A tiny 4-layer conv encoder E shrinks the 512x512 condition to a 64x64 latent vector, and the twin's outputs are added to the U-net's skip connections through zero convolutions.",
    "the wiring · 13 cloned blocks + a 512-to-64 condition encoder",
    function (g) {
      TX(g, 60, 116, "WIRING STABLE DIFFUSION (FIG 3)", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var net = S("g", { opacity: 0 }, g);
      var i;
      var res = ["64", "32", "16", "8"];
      for (i = 0; i < 4; i++) {
        chip(net, 140 + i * 70, 135, 54, 32, C.gray);
        TX(net, 167 + i * 70, 155, res[i], { "font-size": 11, "text-anchor": "middle", fill: C.sub, "font-family": MONO });
        chip(net, 140 + i * 70, 135, 54, 32, C.blue, "rgba(90,167,240,0.12)");
        TX(net, 167 + i * 70, 181, "x3", { "font-size": 10, "text-anchor": "middle", fill: C.dim });
      }
      chip(net, 430, 135, 54, 32, C.gray);
      TX(net, 457, 155, "mid", { "font-size": 11, "text-anchor": "middle", fill: C.sub, "font-family": MONO });
      chip(net, 430, 135, 54, 32, C.blue, "rgba(90,167,240,0.12)");
      for (i = 0; i < 5; i++) {
        S("line", { x1: 167 + i * 70, y1: 167, x2: 167 + i * 70, y2: 225, stroke: C.line, "stroke-width": 1.4 }, net);
        dot(net, 167 + i * 70, 200, 5, "#e8edf2");
      }
      for (i = 0; i < 4; i++) {
        chip(net, 140 + i * 70, 225, 54, 32, C.gray);
        TX(net, 167 + i * 70, 245, "dec", { "font-size": 10, "text-anchor": "middle", fill: C.dim });
      }
      TX(net, 60, 130, "", {});
      TX(g, 520, 140, "gray = locked SD U-net", { "font-size": 12.5, fill: C.sub });
      TX(g, 520, 164, "blue = trainable clone", { "font-size": 12.5, fill: C.blue });
      TX(g, 520, 188, "white dots = zero convs", { "font-size": 12.5, fill: C.ink });
      TX(g, 520, 212, "on skips + middle block", { "font-size": 12.5, fill: C.dim });
      TX(g, 520, 244, "clone is init'd from the", { "font-size": 12, fill: C.dim });
      TX(g, 520, 262, "same pretrained weights", { "font-size": 12, fill: C.dim });
      var pipe = S("g", { opacity: 0 }, g);
      var px = 60;
      tok(pipe, px, 300, "cond 512x512", C.orange, 130); px += 142;
      arrow(pipe, px - 10, 313, px + 8, 313, C.dim); px += 14;
      tok(pipe, px, 300, "E: 4 conv layers", C.purple, 130); px += 142;
      arrow(pipe, px - 10, 313, px + 8, 313, C.dim); px += 14;
      tok(pipe, px, 300, "c_f 64x64", C.purple, 100); px += 112;
      arrow(pipe, px - 10, 313, px + 8, 313, C.dim); px += 14;
      tok(pipe, px, 300, "z1", C.ink, 34); px += 46;
      arrow(pipe, px - 10, 313, px + 8, 313, C.dim); px += 14;
      tok(pipe, px, 300, "copy blocks x13", C.blue, 140); px += 152;
      arrow(pipe, px - 10, 313, px + 8, 313, C.dim); px += 14;
      tok(pipe, px, 300, "z2", C.ink, 34); px += 46;
      arrow(pipe, px - 10, 313, px + 8, 313, C.dim); px += 14;
      tok(pipe, px, 300, "+ skips & mid", C.teal, 120);
      var n2 = S("g", { opacity: 0 }, g);
      TX(n2, 60, 372, "E: 4x4 kernels, stride 2, channels 16/32/64/128, Gaussian init - the only new weights besides the clone", { "font-size": 12, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "encoder + middle blocks cloned into the trainable twin" },
        { x: 700, c: C.purple, label: "condition encoder shrinks image space to latent space" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.35, 0, 1)), b = ease(clamp((t - 0.3) / 0.35, 0, 1)), c = ease(clamp((t - 0.65) / 0.3, 0, 1));
          net.setAttribute("opacity", a);
          pipe.setAttribute("opacity", b);
          n2.setAttribute("opacity", c);
          ctr.set([a > 0.6 ? "13" : "-", b > 0.6 ? "512 -> 64" : "-"]);
        }
      };
    }
  );

  /* ================= scene 3 — training on one GPU ================= */
  step(
    "Training reuses the standard diffusion loss with the condition vector as one extra input - nothing new is invented. Half the text prompts are replaced by the empty string, forcing the model to read semantics from the condition image. Because the locked backbone needs no gradients, finetuning on one A100 PCIE 40GB costs only +23% memory and +34% time per iteration.",
    "training · same loss, half-empty prompts, +23% memory / +34% time",
    function (g) {
      TX(g, 60, 116, "THE SAME OBJECTIVE, ONE EXTRA INPUT", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var loss = S("g", { opacity: 0 }, g);
      chip(loss, 60, 130, 440, 96, C.line);
      TX(loss, 78, 158, "L = E[ ||eps - eps_theta(z_t, t, c_t, c_f)||^2 ]", { "font-size": 13.5, fill: C.ink, "font-family": MONO, "font-weight": 700 });
      TX(loss, 78, 184, "the usual latent-diffusion noise-prediction loss", { "font-size": 12, fill: C.sub });
      TX(loss, 78, 206, "c_f (the condition) is simply one more input", { "font-size": 12, fill: C.teal });
      var pr = S("g", { opacity: 0 }, g);
      chip(pr, 60, 244, 440, 126, C.line);
      TX(pr, 78, 270, "50% OF PROMPTS -> EMPTY STRING", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var ptx = ["cellist", "kitchen", "astronaut", "library", "garden", "harbor", "studio", "forest"];
      for (var i = 0; i < 8; i++) {
        var x = 78 + (i % 4) * 104, y = 284 + Math.floor(i / 4) * 34;
        tok(pr, x, y, ptx[i], i % 2 === 0 ? C.sub : C.orange, 96);
      }
      TX(pr, 78, 362, "empty ones still need a scene: the model must READ the condition image", { "font-size": 11.5, fill: C.dim });
      var ov = S("g", { opacity: 0 }, g);
      chip(ov, 540, 130, 360, 240, C.line);
      TX(ov, 558, 156, "OVERHEAD · ONE A100 PCIE 40GB", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(ov, 558, 190, "GPU memory", { "font-size": 12, fill: C.sub });
      var m1 = bar(ov, 558, 198, 200, 14, 1 / 1.4, C.gray);
      var m2 = bar(ov, 558, 220, 200, 14, 1.23 / 1.4, C.blue);
      TX(ov, 770, 210, "SD", { "font-size": 11, fill: C.dim });
      TX(ov, 770, 232, "+23%", { "font-size": 11.5, fill: C.blue, "font-family": MONO, "font-weight": 700 });
      TX(ov, 558, 262, "time per iteration", { "font-size": 12, fill: C.sub });
      var t1 = bar(ov, 558, 270, 200, 14, 1 / 1.4, C.gray);
      var t2 = bar(ov, 558, 292, 200, 14, 1.34 / 1.4, C.orange);
      TX(ov, 770, 282, "SD", { "font-size": 11, fill: C.dim });
      TX(ov, 770, 304, "+34%", { "font-size": 11.5, fill: C.orange, "font-family": MONO, "font-weight": 700 });
      TX(ov, 558, 340, "locked backbone: no gradient computation", { "font-size": 11.5, fill: C.dim });
      TX(ov, 558, 358, "through it - that is the saving", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "of prompts blanked so the condition image carries meaning" },
        { x: 700, c: C.blue, label: "more GPU memory per iteration than plain SD" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.3, 0, 1)), b = ease(clamp((t - 0.25) / 0.3, 0, 1)), c = ease(clamp((t - 0.55) / 0.45, 0, 1));
          loss.setAttribute("opacity", a);
          pr.setAttribute("opacity", b);
          ov.setAttribute("opacity", clamp(c * 1.6, 0, 1));
          ctr.set([b > 0.6 ? "50%" : "-", c > 0.7 ? "+23%" : "-"]);
        }
      };
    }
  );

  /* ================= scene 4 — sudden convergence ================= */
  step(
    "Because zero convolutions inject no noise, the model paints high-quality images from step zero - it simply ignores the condition at first. Then control arrives abruptly: usually in fewer than 10K optimization steps, at step 6133 in the paper's run (Fig 4). The authors call it the sudden convergence phenomenon.",
    "the phenomenon · control snaps on at step 6133, not gradually",
    function (g) {
      TX(g, 60, 116, "SUDDEN CONVERGENCE (FIG 4)", { "font-size": 14, fill: C.purple, "font-weight": 700 });
      var q = S("g", { opacity: 0 }, g);
      chip(q, 60, 128, 330, 34, C.teal);
      TX(q, 76, 150, "output quality: HIGH from step 0", { "font-size": 12.5, fill: C.teal, "font-weight": 700, "font-family": MONO });
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 350, x2: 860, y2: 350, stroke: C.line, "stroke-width": 1.5 }, ax);
      S("line", { x1: 120, y1: 350, x2: 120, y2: 178, stroke: C.line, "stroke-width": 1.5 }, ax);
      TX(ax, 84, 354, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(ax, 84, 190, "obey", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(ax, 90, 270, "condition", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(ax, 700, 372, "training steps ->", { "font-size": 11, fill: C.dim });
      var curve = S("polyline", { fill: "none", stroke: C.purple, "stroke-width": 3, "stroke-linejoin": "round", points: "" }, g);
      var mark = S("g", { opacity: 0 }, g);
      S("line", { x1: 552, y1: 350, x2: 552, y2: 200, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "4 4" }, mark);
      TX(mark, 552, 372, "step 6133", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-family": MONO, "font-weight": 700 });
      var side = S("g", { opacity: 0 }, g);
      chip(side, 660, 128, 240, 92, C.line);
      TX(side, 678, 154, "WHY SUDDEN?", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      TX(side, 678, 178, "zero convs shield the backbone", { "font-size": 11.5, fill: C.sub });
      TX(side, 678, 198, "until gradients are meaningful", { "font-size": 11.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.orange, label: "the step marked in Fig 4 where control snaps on" },
        { x: 700, c: C.purple, label: "steps: typical budget for control to fully appear" }
      ]);
      var pts = [[120, 350], [300, 349], [440, 348], [520, 347], [552, 344], [566, 260], [590, 205], [650, 196], [760, 193], [856, 192]];
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.25, 0, 1));
          var n = Math.max(2, Math.floor(lerp(2, pts.length, ease(clamp((t - 0.2) / 0.55, 0, 1)))));
          var s = "";
          for (var i = 0; i < n; i++) s += pts[i][0] + "," + pts[i][1] + " ";
          curve.setAttribute("points", s);
          var m = ease(clamp((t - 0.6) / 0.25, 0, 1)), sd = ease(clamp((t - 0.8) / 0.2, 0, 1));
          ax.setAttribute("opacity", a);
          mark.setAttribute("opacity", m);
          q.setAttribute("opacity", a);
          side.setAttribute("opacity", sd);
          ctr.set([m > 0.5 ? "6133" : "-", sd > 0.5 ? "< 10K" : "-"]);
        }
      };
    }
  );

  /* ================= scene 5 — eight controllers, one backbone ================= */
  step(
    "The same recipe trained controllers for sketch, normal maps, depth, Canny edges, M-LSD lines, HED edges, ADE20K segmentation, and human pose - all on general-domain data, all on the same frozen backbone. At inference they compose for free: add each controller's output straight into the model, no weighting or interpolation. And the ablation is brutal: swap the zero convolutions for Gaussian-initialized ones and quality collapses to lite level (Fig 8).",
    "generality · 8 condition types, composition by simple addition",
    function (g) {
      TX(g, 60, 116, "ONE FROZEN BACKBONE, EIGHT CONTROLLERS", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var grid = S("g", { opacity: 0 }, g);
      var conds = ["sketch", "normal maps", "depth", "canny edges", "M-LSD lines", "HED edges", "ADE20K seg", "human pose"];
      for (var i = 0; i < 8; i++) {
        var x = 60 + (i % 4) * 152, y = 130 + Math.floor(i / 4) * 42;
        chip(grid, x, y, 142, 32, C.blue);
        TX(grid, x + 71, y + 21, conds[i], { "font-size": 12, "text-anchor": "middle", fill: C.ink, "font-family": MONO });
      }
      var mdl = S("g", { opacity: 0 }, g);
      chip(mdl, 700, 128, 200, 76, C.gray);
      TX(mdl, 800, 158, "frozen SD", { "font-size": 13, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      TX(mdl, 800, 180, "+ any ControlNets", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var ar = S("g", { opacity: 0 }, g);
      arrow(ar, 668, 150, 696, 158, C.teal);
      arrow(ar, 668, 192, 696, 178, C.teal);
      var comp = S("g", { opacity: 0 }, g);
      chip(comp, 60, 232, 400, 120, C.line);
      TX(comp, 78, 258, "COMPOSITION IS FREE (FIG 6)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      tok(comp, 78, 272, "depth CN", C.purple, 88);
      tok(comp, 176, 272, "+", C.dim, 24);
      tok(comp, 210, 272, "pose CN", C.pink, 88);
      arrow(comp, 308, 285, 330, 285, C.dim);
      TX(comp, 338, 290, "out", { "font-size": 12, fill: C.dim });
      TX(comp, 78, 322, "outputs are simply added into the", { "font-size": 11.5, fill: C.sub });
      TX(comp, 78, 340, "frozen model - no weighting, no interpolation", { "font-size": 11.5, fill: C.sub });
      var abl = S("g", { opacity: 0 }, g);
      chip(abl, 500, 232, 400, 120, C.line);
      TX(abl, 518, 258, "ABLATION (FIG 8): ZERO CONVS ARE KEY", { "font-size": 12, fill: C.red, "font-weight": 700 });
      TX(abl, 518, 284, "Gaussian init instead of zero:", { "font-size": 11.5, fill: C.sub });
      bar(abl, 518, 292, 300, 12, 0.42, C.gray);
      TX(abl, 826, 302, "collapse", { "font-size": 11, fill: C.dim });
      TX(abl, 518, 328, "to ControlNet-lite quality on sketch tasks", { "font-size": 11.5, fill: C.dim });
      TX(abl, 518, 344, "(user fidelity 4.28 full vs 4.09 lite, Table 1)", { "font-size": 11, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.blue, label: "condition types trained independently on the same model" },
        { x: 700, c: C.teal, label: "backbone they all share - frozen in every case" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.3, 0, 1)), b = ease(clamp((t - 0.3) / 0.25, 0, 1)),
              c = ease(clamp((t - 0.5) / 0.25, 0, 1)), d = ease(clamp((t - 0.72) / 0.28, 0, 1));
          grid.setAttribute("opacity", a);
          mdl.setAttribute("opacity", b);
          ar.setAttribute("opacity", b);
          comp.setAttribute("opacity", c);
          abl.setAttribute("opacity", d);
          ctr.set([a > 0.6 ? "8" : "-", b > 0.6 ? "1" : "-"]);
        }
      };
    }
  );

  /* ================= scene 6 — the punchline ================= */
  step(
    "A depth ControlNet for SD V2 trained on just 200k samples, one RTX 3090Ti, five days - and 12 users shown 200 images could not tell it from the industrial SDv2 Depth-to-Image model trained on 12M images with an A100 cluster: accuracy 0.52, i.e. a coin flip. On segmentation conditioning it also posts the best generation quality (FID 15.27, Table 3).",
    "the punchline · one GPU in days matches an industrial cluster",
    function (g) {
      TX(g, 60, 116, "CONSUMER GPU VS INDUSTRIAL PIPELINE", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var cmp = S("g", { opacity: 0 }, g);
      chip(cmp, 60, 130, 440, 180, C.line);
      TX(cmp, 78, 156, "", { "font-size": 12 });
      TX(cmp, 78, 158, "SDv2-D2I (industrial)", { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
      TX(cmp, 310, 158, "CONTROLNET DEPTH", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      var rows = [["12M images", "200K samples"], ["A100 cluster", "1x RTX 3090Ti"], ["1000s of GPU-hours", "5 days"]];
      for (var i = 0; i < 3; i++) {
        TX(cmp, 78, 190 + i * 32, rows[i][0], { "font-size": 12.5, fill: C.sub, "font-family": MONO });
        TX(cmp, 310, 190 + i * 32, rows[i][1], { "font-size": 12.5, fill: C.teal, "font-family": MONO });
      }
      var verdict = S("g", { opacity: 0 }, g);
      chip(verdict, 60, 326, 440, 62, C.teal);
      TX(verdict, 78, 352, "12 users, 200 images: 0.52 +/- 0.17", { "font-size": 15, fill: C.teal, "font-weight": 700, "font-family": MONO });
      TX(verdict, 78, 376, "coin flip - indistinguishable from the 12M-image model", { "font-size": 12, fill: C.sub });
      var fid = S("g", { opacity: 0 }, g);
      chip(fid, 540, 130, 360, 258, C.line);
      TX(fid, 558, 156, "SEGMENTATION-CONDITIONED FID (TABLE 3)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
      TX(fid, 558, 176, "lower is better", { "font-size": 11, fill: C.dim });
      var meth = [["ControlNet", 15.27, C.teal], ["PITI", 19.74, C.blue], ["LDM (scratch)", 25.35, C.gray], ["VQGAN (scratch)", 26.28, C.gray]];
      var bars = [];
      for (var j = 0; j < 4; j++) {
        var y = 196 + j * 42;
        TX(fid, 558, y + 12, meth[j][0], { "font-size": 12, fill: C.sub, "font-family": MONO });
        bars.push(bar(fid, 558, y + 18, 280, 14, meth[j][1] / 30, meth[j][2]));
        TX(fid, 846, y + 30, String(meth[j][1].toFixed(2)), { "font-size": 11.5, fill: meth[j][2], "font-family": MONO });
      }
      var clip = S("g", { opacity: 0 }, g);
      TX(clip, 558, 374, "CLIP aesthetic 6.31 - on par with plain SD's 6.32", { "font-size": 11.5, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "user accuracy telling the two pipelines apart" },
        { x: 700, c: C.blue, label: "FID on segmentation conditioning: best of all methods" }
      ]);
      return {
        update: function (t) {
          var a = ease(clamp(t / 0.3, 0, 1)), b = ease(clamp((t - 0.35) / 0.25, 0, 1)), c = ease(clamp((t - 0.5) / 0.3, 0, 1));
          cmp.setAttribute("opacity", a);
          verdict.setAttribute("opacity", b);
          fid.setAttribute("opacity", clamp(c * 1.4, 0, 1));
          clip.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
          ctr.set([b > 0.6 ? "0.52" : "-", c > 0.7 ? "15.27" : "-"]);
        }
      };
    }
  );

  /* ================= engine (shared scaffold, see llm-judge-neurips2023.js) ================= */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var qs = new URLSearchParams(window.location.search);
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    (el || document.body).appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CONTROLNET", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang, Rao, Agrawala (Stanford) · ICCV 2023 | zero-convolution control of Stable Diffusion - trainable on one GPU in days", { "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, st: st, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:8px 18px;border-radius:10px;border:1px solid #232c37;background:#161c24;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6!important;border-color:#3b82f6!important;color:#fff!important;font-weight:700}" +
      ".pwa-play{background:#2dd4bf!important;border-color:#2dd4bf!important;color:#04231c!important;font-weight:700}" +
      ".pwa-cap{flex:1 1 320px;font-size:14.5px;line-height:1.45;color:#c6d2dd;min-width:220px}" +
      ".pwa-ind{font-size:13px;color:#66737f;white-space:nowrap}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (cls) b.setAttribute("class", cls);
      if (title) b.setAttribute("title", title);
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("class", "pwa-cap");
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.setAttribute("class", "pwa-ind");
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(qs.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      root.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();