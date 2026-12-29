/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

    /* ============ scene 1: 10B-only trick ============ */
    step("Prompt tuning only worked at 10B scale", "Lester et al. 2021 · Fig. 1 of this paper", function (g) {
      TX(g, 60, 140, "Average of RTE / BoolQ / CB (SuperGLUE dev)", { "font-size": 17, fill: C.sub });
      var scales = ["330M", "2B", "10B"];
      var ft = [90, 91, 93], pt = [64, 81, 91.5];
      for (var i = 0; i < 3; i++) {
        var x = 120 + i * 130;
        var hF = (ft[i] - 50) * 4.4, hP = (pt[i] - 50) * 4.4;
        S("rect", { x: x, y: 420 - hF, width: 34, height: hF, fill: C.red, opacity: 0 }, g);
        S("rect", { x: x + 40, y: 420 - hP, width: 34, height: hP, fill: C.blue, opacity: 0 }, g);
        TX(g, x + 6, 444, scales[i], { "font-size": 15, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 92, y: 420, width: 400, height: 2, fill: C.line, opacity: 0 }, g);
      TX(g, 560, 190, "Input-only prompts", { "font-size": 17, fill: C.ink, opacity: 0 });
      TX(g, 560, 220, "collapse below 10B", { "font-size": 17, fill: C.red, opacity: 0 });
      TX(g, 560, 260, "and on hard tasks:", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 560, 290, "SQuAD 2.0 stuck at 50.2", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 560, 340, "This paper: put learnable", { "font-size": 16, fill: C.teal, opacity: 0 });
      TX(g, 560, 366, "prompts at EVERY layer", { "font-size": 18, fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 2: deep prompts ============ */
    step("Deep prompt tuning: a learnable prefix at every layer", "P-Tuning v2 · Fig. 2(b)", function (g) {
      TX(g, 330, 470, "input tokens (frozen embeddings)", { "font-size": 15, fill: C.sub, opacity: 0 });
      for (var i = 0; i < 5; i++) {
        var y = 380 - i * 62;
        S("rect", { x: 300, y: y, width: 260, height: 44, rx: 6, fill: C.blue, opacity: 0.18 }, g);
        S("rect", { x: 300, y: y, width: 260, height: 44, rx: 6, fill: "none", stroke: C.blue, opacity: 0 }, g);
        TX(g, 316, y + 28, "layer " + (i + 1) + "  (frozen)", { "font-size": 15, fill: C.sub, opacity: 0 });
        S("rect", { x: 180, y: y + 8, width: 100, height: 28, rx: 5, fill: C.orange, opacity: 0 }, g);
        TX(g, 190, y + 27, "prompts", { "font-size": 14, fill: C.bg, opacity: 0 });
        S("line", { x1: 284, y1: y + 22, x2: 298, y2: y + 22, stroke: C.orange, opacity: 0 }, g);
      }
      TX(g, 620, 180, "only these orange", { "font-size": 17, fill: C.orange, opacity: 0 });
      TX(g, 620, 206, "vectors are trained", { "font-size": 17, fill: C.orange, opacity: 0 });
      TX(g, 620, 250, "= 0.1-3% of parameters", { "font-size": 16, fill: C.ink, opacity: 0 });
      TX(g, 620, 294, "gradients still flow", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 620, 320, "through all frozen layers", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 620, 370, "deeper placement beats", { "font-size": 16, fill: C.teal, opacity: 0 });
      TX(g, 620, 396, "input-only prefixes", { "font-size": 16, fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 3: linear head ============ */
    step("Drop the verbalizer: a linear head is enough", "Table 4 · RoBERTa-large", function (g) {
      TX(g, 70, 150, "before", { "font-size": 16, fill: C.sub, opacity: 0 });
      S("rect", { x: 70, y: 170, width: 380, height: 60, rx: 8, fill: "none", stroke: C.grey, opacity: 0 }, g);
      TX(g, 90, 206, "hidden states → LM head → verbalizer", { "font-size": 16, fill: C.sub, opacity: 0 });
      S("line", { x1: 80, y1: 200, x2: 440, y2: 200, stroke: C.red, opacity: 0 }, g);
      TX(g, 70, 290, "after", { "font-size": 16, fill: C.sub, opacity: 0 });
      S("rect", { x: 70, y: 310, width: 380, height: 60, rx: 8, fill: "none", stroke: C.teal, opacity: 0 }, g);
      TX(g, 90, 346, "h[CLS] → random linear head → softmax", { "font-size": 16, fill: C.teal, opacity: 0 });
      var rows = [["RTE", "88.4", "86.6"], ["CB", "96.4", "94.6"], ["BoolQ", "84.8", "84.6"]];
      TX(g, 540, 150, "task", { "font-size": 14, fill: C.dim, opacity: 0 });
      TX(g, 660, 150, "linear", { "font-size": 14, fill: C.teal, opacity: 0 });
      TX(g, 780, 150, "verbalizer", { "font-size": 14, fill: C.dim, opacity: 0 });
      for (var i = 0; i < 3; i++) {
        var y = 190 + i * 52;
        TX(g, 540, y + 22, rows[i][0], { "font-size": 16, fill: C.ink, opacity: 0 });
        TX(g, 660, y + 22, rows[i][1], { "font-size": 16, fill: C.teal, opacity: 0 });
        TX(g, 780, y + 22, rows[i][2], { "font-size": 16, fill: C.sub, opacity: 0 });
      }
      TX(g, 540, 380, "linear head wins every task", { "font-size": 16, fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 4: ablations ============ */
    step("Ablations: depth beats length tricks", "Fig. 3 · Fig. 4 · BERT/RoBERTa-large", function (g) {
      TX(g, 80, 400, "RTE: same prompts, placed differently", { "font-size": 16, fill: C.sub, opacity: 0 });
      S("rect", { x: 120, y: 241, width: 60, height: 99, fill: C.grey, opacity: 0 }, g);
      S("rect", { x: 220, y: 131, width: 60, height: 209, fill: C.teal, opacity: 0 }, g);
      TX(g, 108, 360, "shallow 1-4", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 208, 360, "deep 21-24", { "font-size": 14, fill: C.sub, opacity: 0 });
      TX(g, 138, 231, "58", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 238, 121, "78", { "font-size": 15, fill: C.teal, opacity: 0 });
      S("line", { x1: 420, y1: 120, x2: 420, y2: 360, stroke: C.line, opacity: 0 }, g);
      TX(g, 470, 140, "prompt length", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 470, 180, "classification: k < 20 best", { "font-size": 16, fill: C.ink, opacity: 0 });
      TX(g, 470, 212, "sequence labeling: k ≈ 100", { "font-size": 16, fill: C.ink, opacity: 0 });
      TX(g, 470, 260, "reparameterization (MLP):", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 470, 292, "helps RTE, hurts BoolQ → optional", { "font-size": 16, fill: C.orange, opacity: 0 });
      TX(g, 470, 340, "multi-task prompts: free lunch,", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 470, 366, "except on QA", { "font-size": 16, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

    /* ============ scene 5: headline ============ */
    step("0.1-3% of the parameters match 100% fine-tuning", "Tables 2-3 · RoBERTa-large 355M", function (g) {
      TX(g, 80, 140, "tuned parameters", { "font-size": 16, fill: C.sub, opacity: 0 });
      S("rect", { x: 80, y: 160, width: 340, height: 26, fill: C.red, opacity: 0 }, g);
      TX(g, 430, 180, "fine-tuning: 100%", { "font-size": 16, fill: C.red, opacity: 0 });
      S("rect", { x: 80, y: 200, width: 10, height: 26, fill: C.teal, opacity: 0 }, g);
      TX(g, 430, 220, "PT-2: 0.1-3%", { "font-size": 16, fill: C.teal, opacity: 0 });
      var rows = [["CB", "98.2", "100"], ["RTE", "86.6", "89.5"], ["CoNLL03", "92.6", "92.8"]];
      TX(g, 80, 280, "score", { "font-size": 16, fill: C.sub, opacity: 0 });
      TX(g, 200, 280, "FT", { "font-size": 14, fill: C.red, opacity: 0 });
      TX(g, 300, 280, "PT-2", { "font-size": 14, fill: C.teal, opacity: 0 });
      for (var i = 0; i < 3; i++) {
        var y = 310 + i * 46;
        TX(g, 80, y + 20, rows[i][0], { "font-size": 16, fill: C.ink, opacity: 0 });
        TX(g, 200, y + 20, rows[i][1], { "font-size": 16, fill: C.sub, opacity: 0 });
        TX(g, 300, y + 20, rows[i][2], { "font-size": 16, fill: C.teal, opacity: 0 });
      }
      TX(g, 560, 200, "matches fine-tuning", { "font-size": 22, fill: C.teal, opacity: 0 });
      TX(g, 560, 232, "from 335M to 10B,", { "font-size": 18, fill: C.ink, opacity: 0 });
      TX(g, 560, 262, "on classification AND", { "font-size": 18, fill: C.ink, opacity: 0 });
      TX(g, 560, 292, "sequence labeling", { "font-size": 18, fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "P-Tuning: Prompt Tuning Can Be Comparable to Fine-tuning Across Scales and Tasks", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xiao Liu, Kaixuan Ji, Yicheng Fu, et al. · Tsinghua / Zhipu AI · ACL 2022", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();