/* dualprompt-eccv2022.js - step-by-step animation.
 * Paper: "Complementary Prompting for Rehearsal-free Continual Learning"
 * (Wang, Zhang, Su, Zhu) arXiv:2204.04799. ECCV 2022.
 * Freeze a pre-trained ViT; add one shared G-Prompt at shallow layers and
 * per-task E-Prompts at deeper layers; route with the free [class] token
 * cosine-matched against task keys. 86.51% on Split CIFAR-100 with zero
 * stored images - beats rehearsal buffers of 5,000.
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with the paper animations.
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    p.push([x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  /* ---- Scene 1: the problem - sequential fine-tuning forgets ---- */
  step(
    "Step 1: The problem. Ten class-incremental tasks arrive one after another, each with new classes, and no past images may be stored. Naive sequential fine-tuning overwrites the shared weights: on Split CIFAR-100 the pre-trained ViT collapses to 33.61% average accuracy with 86.87% forgetting - even though it started from ImageNet pre-training.",
    "Step 1 of 5 - the problem: shared weights, sequential tasks, catastrophic forgetting",
    function (g) {
      var tasks = S("g", {}, g);
      TX(tasks, 165, 132, "10 tasks, one at a time", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var chips = [];
      for (var i = 0; i < 10; i++) {
        var cx = 70 + (i % 5) * 42, cy = 150 + Math.floor(i / 5) * 44;
        chips.push(CARD(tasks, cx, cy, 36, 32, C.line));
        TX(tasks, cx + 18, cy + 21, "T" + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      var flow = ARR(tasks, 285, 190, 355, 190, C.orange);

      var w = S("g", {}, g);
      var wcard = CARD(w, 360, 140, 190, 150, C.red);
      TX(w, 455, 170, "shared ViT weights", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(w, 455, 194, "fine-tuned on every task", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var erase = TX(w, 455, 235, "T10 erases", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var erase2 = TX(w, 455, 258, "T1 - T9", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });

      var res = S("g", {}, g);
      TX(res, 60, 340, "Split CIFAR-100, 10 tasks (avg accuracy, higher better)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(res, 60, 384, "Sequential fine-tune", { "font-size": 15, fill: C.ink });
      var b1 = BAR(res, 300, 370, 420, 20, C.red);
      var v1 = TX(res, 300 + 420 * 0.3361 + 10, 385, "33.61", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(res, 60, 434, "Joint upper-bound", { "font-size": 15, fill: C.ink });
      var b2 = BAR(res, 300, 420, 420, 20, C.grey);
      var v2 = TX(res, 300 + 420 * 0.9085 + 10, 435, "90.85", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var f = TX(res, 60, 474, "Forgetting: 86.87 - and ImageNet pre-training does not save you", { "font-size": 15, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          chips.forEach(function (c, i) { op(c, ph(t, i * 0.05, i * 0.05 + 0.12)); });
          op(flow, ph(t, 0.5, 0.7));
          op(wcard, ph(t, 0.3, 0.5)); op(erase, ph(t, 0.55, 0.7)); op(erase2, ph(t, 0.6, 0.72));
          b1.set(0.3361 * ph(t, 0.35, 0.65)); op(v1, ph(t, 0.6, 0.72));
          b2.set(0.9085 * ph(t, 0.45, 0.75)); op(v2, ph(t, 0.7, 0.8));
          op(f, ph(t, 0.75, 0.9));
        }
      };
    }
  );

  /* ---- Scene 2: the fix - frozen backbone + G-Prompt / E-Prompt ---- */
  step(
    "Step 2: Complementary prompting. Freeze the whole pre-trained ViT - nothing that stored old knowledge is ever edited. Adaptation goes into prompts: one task-invariant G-Prompt shared by all tasks, attached to shallow MSA layers 1-2, and one task-specific E-Prompt per task at deeper layers 3-5. Prompts attach via Prefix Tuning - prepended to attention keys and values only - so the sequence length never changes.",
    "Step 2 of 5 - the fix: frozen backbone, shared G-Prompt (shallow), frozen per-task E-Prompts (deep)",
    function (g) {
      /* layer stack */
      var stack = S("g", {}, g);
      TX(stack, 300, 132, "frozen ViT-B/16 (86M params)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var names = ["L5  MSA", "L4  MSA", "L3  MSA", "L2  MSA", "L1  MSA"];
      var ly = [];
      for (var i = 0; i < 5; i++) {
        var y = 148 + i * 58;
        ly.push(CARD(stack, 180, y, 240, 46, C.line));
        TX(stack, 300, y + 29, names[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }

      /* G-Prompt on shallow layers (bottom two of the stack) */
      var gp = S("g", {}, g);
      var gc = CARD(gp, 30, 330, 120, 112, C.teal);
      TX(gp, 90, 356, "G-Prompt g", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(gp, 90, 378, "shared by", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(gp, 90, 394, "ALL tasks", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gp, 90, 418, "trained on every task", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      ARR(gp, 152, 345, 176, 345, C.teal);
      ARR(gp, 152, 403, 176, 403, C.teal);

      /* E-Prompts on deep layers (top three) */
      var ep = S("g", {}, g);
      var e1 = CARD(ep, 450, 148, 150, 46, C.grey);
      TX(ep, 525, 177, "e1  (task 1, frozen)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var et = CARD(ep, 450, 206, 150, 46, C.orange);
      TX(ep, 525, 235, "et  (task t, ACTIVE)", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var eT = CARD(ep, 450, 264, 150, 46, C.grey);
      TX(ep, 525, 293, "eT  (task T, frozen)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      ARR(ep, 448, 171, 424, 171, C.grey);
      ARR(ep, 448, 229, 424, 229, C.orange);
      ARR(ep, 448, 287, 424, 287, C.grey);
      var eNote = TX(ep, 640, 235, "only the current", { "font-size": 12, fill: C.dim });
      var eNote2 = TX(ep, 640, 251, "task's E-Prompt runs", { "font-size": 12, fill: C.dim });

      var note = S("g", {}, g);
      var n1 = CARD(note, 180, 442, 520, 40, C.line);
      TX(note, 440, 467, "Prefix Tuning: MSA(h_Q, [p_k; h_K], [p_v; h_V]) - prepend to K,V only", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          ly.forEach(function (c, i) { op(c, ph(t, i * 0.06, i * 0.06 + 0.15)); });
          op(gc, ph(t, 0.25, 0.45));
          [e1, et, eT].forEach(function (c, i) { op(c, ph(t, 0.4 + i * 0.08, 0.55 + i * 0.08)); });
          op(eNote, ph(t, 0.6, 0.72)); op(eNote2, ph(t, 0.62, 0.74));
          op(n1, ph(t, 0.75, 0.9));
        }
      };
    }
  );
  /* ---- Scene 3: task keys + free [class]-token routing ---- */
  step(
    "Step 3: How the right prompt is found - for free. Each task t owns a key k_t. During training, the loss L = L_CE + lambda*L_match pulls the image's [class] token q(x) toward its task's key by cosine similarity. At test time no task ID is needed: argmax over cos(q, k_t) picks the task and only its E-Prompt runs. The [class] token is already computed by the frozen model, so - unlike L2P - DualPrompt needs no extra query network.",
    "Step 3 of 5 - routing: the [class] token cosine-matches the task keys",
    function (g) {
      /* left: free query */
      var q = S("g", {}, g);
      CARD(q, 60, 150, 240, 130, C.blue);
      TX(q, 180, 180, "frozen ViT forward", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(q, 180, 204, "-> [class] token q(x)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(q, 180, 238, "no extra query net", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(q, 180, 258, "(L2P has to train one)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      ARR(q, 302, 215, 340, 215, C.blue);

      /* center: cosine match */
      var m = S("g", {}, g);
      CARD(m, 344, 150, 272, 130, C.teal);
      TX(m, 480, 180, "cosine match", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(m, 480, 208, "gamma(q, k_t) = cos(q, k_t)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(m, 480, 236, "train:  L = L_CE + lambda * L_match", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(m, 480, 258, "pulls q toward its task's key", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      ARR(m, 618, 215, 654, 215, C.teal);

      /* right: task keys with similarity bars (illustrative) */
      var k = S("g", {}, g);
      CARD(k, 658, 130, 252, 180, C.line);
      TX(k, 784, 156, "task keys k_t", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var fr = [0.18, 0.82, 0.28, 0.12], rows = [], tick = null;
      for (var i = 0; i < 4; i++) {
        var y = 172 + i * 30, win = i === 1;
        TX(k, 674, y + 14, win ? "k_t" : "k_" + (i + 1), { "font-size": 13, "font-weight": win ? 700 : 400, fill: win ? C.orange : C.sub });
        rows.push(BAR(k, 716, y + 2, 120, 12, win ? C.orange : C.grey));
        if (win) tick = TX(k, 848, y + 14, "\u2713", { "font-size": 15, "font-weight": 700, fill: C.orange });
      }
      TX(k, 784, 298, "similarity (illustrative)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

      /* bottom banner */
      var b = S("g", {}, g);
      CARD(b, 60, 380, 850, 80, C.line);
      TX(b, 485, 410, "Test time (no task ID needed): argmax_t cos(q(x), k_t) picks the task - only its E-Prompt runs.", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(b, 485, 438, "G-Prompt carries class-invariant knowledge; E-Prompts carry task-specific knowledge - complementary.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          op(q, ph(t, 0.05, 0.2)); op(m, ph(t, 0.25, 0.4));
          op(k, ph(t, 0.45, 0.6));
          rows.forEach(function (r, i) { r.set(fr[i] * ph(t, 0.5 + i * 0.05, 0.62 + i * 0.05)); });
          op(tick, ph(t, 0.72, 0.82));
          op(b, ph(t, 0.8, 0.92));
        }
      };
    }
  );

  /* ---- Scene 4: Split CIFAR-100 numbers ---- */
  step(
    "Step 4: Split CIFAR-100 - ten tasks of ten classes, class-incremental. Sequential fine-tuning of the same backbone scores 33.61. Replay buffers help but pay in memory: ER with 5,000 images reaches 82.53, DER++ 83.94. DualPrompt - zero stored images - reaches 86.51 average accuracy with 5.16 forgetting, within 4.34 points of the joint upper-bound.",
    "Step 4 of 5 - Split CIFAR-100: average accuracy, zero stored images beats every buffer",
    function (g) {
      TX(g, 60, 132, "Split CIFAR-100: 10 tasks x 10 classes - average accuracy (higher is better)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        ["Sequential fine-tune", 0.3361, "33.61", C.red],
        ["ER (buffer 1,000)", 0.6787, "67.87", C.grey],
        ["L2P", 0.8386, "83.86", C.blue],
        ["DER++ (buffer 5,000)", 0.8394, "83.94", C.grey],
        ["DualPrompt (buffer 0)", 0.8651, "86.51", C.teal],
        ["Joint upper-bound", 0.9085, "90.85", C.dim]
      ];
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 162 + i * 46, r = rows[i], win = i === 4;
        labs.push(TX(g, 60, y + 16, r[0], { "font-size": 15, "font-weight": win ? 700 : 400, fill: win ? C.ink : C.sub }));
        bars.push(BAR(g, 300, y, 440, 22, r[3]));
        vals.push(TX(g, 300 + 440 * r[1] + 10, y + 16, r[2], { "font-size": 15, "font-weight": 700, fill: r[3] === C.grey || r[3] === C.dim ? C.sub : r[3] }));
      }
      var note = TX(g, 60, 462, "Buffers store up to 5,000 past images; DualPrompt stores none.", { "font-size": 15, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          rows.forEach(function (r, i) {
            var p = ph(t, 0.08 + i * 0.09, 0.3 + i * 0.09);
            bars[i].set(r[1] * p);
            op(vals[i], ph(t, 0.25 + i * 0.09, 0.4 + i * 0.09));
            op(labs[i], ph(t, 0.05 + i * 0.09, 0.2 + i * 0.09));
          });
          op(note, ph(t, 0.75, 0.9));
        }
      };
    }
  );

  /* ---- Scene 5: headline - ImageNet-R + cost ---- */
  step(
    "Step 5: The headline. The same recipe on the far harder Split ImageNet-R (200 classes, 10 tasks x 20) lifts DualPrompt to 68.13 average accuracy - above every rehearsal buffer and L2P, within 11 points of the joint upper-bound. Cost: 1.90 MB of extra parameters, 0.55% of the frozen ViT-B/16, and zero past images stored. The backbone is frozen and prompt-based, so the method is architecture-agnostic.",
    "Step 5 of 5 - headline: rehearsal-free prompting wins on ImageNet-R too, for 0.55% extra params",
    function (g) {
      var h = S("g", {}, g);
      TX(h, 40, 140, "86.51% CIFAR-100 - 68.13% ImageNet-R, zero replay", { "font-size": 25, "font-weight": 800, fill: C.teal });
      TX(h, 40, 168, "Rehearsal-free continual learning on a frozen ViT-B/16 - beats every replay buffer.", { "font-size": 15, fill: C.sub });

      TX(g, 60, 208, "Split ImageNet-R: 10 tasks x 20 classes - average accuracy", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [
        ["Sequential fine-tune", 0.2887, "28.87", C.red],
        ["ER (buffer 1,000)", 0.5513, "55.13", C.grey],
        ["L2P", 0.6157, "61.57", C.blue],
        ["DER++ (buffer 5,000)", 0.6673, "66.73", C.grey],
        ["DualPrompt (buffer 0)", 0.6813, "68.13", C.teal],
        ["Joint upper-bound", 0.7913, "79.13", C.dim]
      ];
      var bars = [], vals = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 226 + i * 38, r = rows[i], win = i === 4;
        labs.push(TX(g, 60, y + 15, r[0], { "font-size": 14, "font-weight": win ? 700 : 400, fill: win ? C.ink : C.sub }));
        bars.push(BAR(g, 300, y, 440, 19, r[3]));
        vals.push(TX(g, 300 + 440 * r[1] + 10, y + 15, r[2], { "font-size": 14, "font-weight": 700, fill: r[3] === C.grey || r[3] === C.dim ? C.sub : r[3] }));
      }
      var cost = TX(g, 60, 470, "Cost: 1.90 MB extra params (0.55% of the backbone) - 0 past images stored.", { "font-size": 15, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          op(h, ph(t, 0.02, 0.15));
          rows.forEach(function (r, i) {
            var p = ph(t, 0.12 + i * 0.08, 0.32 + i * 0.08);
            bars[i].set(r[1] * p);
            op(vals[i], ph(t, 0.28 + i * 0.08, 0.42 + i * 0.08));
            op(labs[i], ph(t, 0.1 + i * 0.08, 0.22 + i * 0.08));
          });
          op(cost, ph(t, 0.72, 0.88));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DualPrompt: complementary prompts, no replay", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze the ViT, prompt shallow + deep layers, route with the free [class] token - no stored images.", { "font-size": 17, fill: C.sub });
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