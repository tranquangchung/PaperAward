/* DistilBERT (arXiv 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/distilbert-arxiv2019.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* ---------- scene 1: the parameter race ---------- */
  step("Between April 2018 and mid-2019 the field raced from ELMo's 180M parameters (Table 3) to much larger models (Figure 1), while on-device use needs smaller ones. DistilBERT answers at 66M: the same transformer skeleton, half the layers, distilled from BERT-base during pre-training.",
    "Model sizes raced from 94M to 8300M params in 18 months",
    function (g) {
      panel(g, 40, 110, 880, 320, "Parameter counts of recent pre-trained models (Figure 1)", C.orange);
      var vals = [94, 340, 1500, 8300, 66];
      var names = ["ELMo", "BERT-Large", "GPT-2", "MegatronLM", "DistilBERT"];
      var subs = ["Apr 2018", "Oct 2018", "Feb 2019", "Jul 2019", "Oct 2019"];
      var els = [], i;
      for (i = 0; i < vals.length; i++) {
        var x = 110 + i * 170, h = Math.sqrt(vals[i] / 8300) * 195;
        var col = i === 4 ? C.teal : C.orange;
        var r = S("rect", { x: x, y: 380, width: 80, height: 0, rx: 5, fill: col, opacity: 0.85 }, g);
        var vt = TX(g, x + 40, 372, vals[i] + "M", { "font-size": 15, fill: col, "text-anchor": "middle", opacity: 0 });
        TX(g, x + 40, 402, names[i], { "font-size": 13, fill: i === 4 ? C.teal : C.sub, "text-anchor": "middle" });
        TX(g, x + 40, 420, subs[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        els.push({ r: r, vt: vt, h: h });
      }
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var e = ease(clamp(t * 1.6 - i * 0.1, 0, 1));
            els[i].r.setAttribute("height", els[i].h * e);
            els[i].r.setAttribute("y", 380 - els[i].h * e);
            els[i].vt.setAttribute("y", 372 - els[i].h * e);
            els[i].vt.setAttribute("opacity", e);
          }
        }
      };
    });

  /* ---------- scene 2: shrink depth, not width ---------- */
  step("The student keeps BERT's skeleton but drops the token-type embeddings and the pooler (next-sentence prediction is gone), halves the depth from twelve layers to six, and keeps hidden size - at a fixed budget, depth is what buys latency. It then initializes from the teacher by taking one layer out of two.",
    "Depth is the knob: 12 layers -> 6, width untouched",
    function (g) {
      panel(g, 40, 110, 880, 320, "Teacher to student in three cuts", C.blue);
      var i;
      for (i = 0; i < 12; i++) {
        S("rect", { x: 100, y: 140 + i * 19, width: 130, height: 15, rx: 3, fill: C.blue, opacity: 0.55 }, g);
      }
      TX(g, 165, 385, "BERT-base: 12 layers", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, 165, 405, "110M params", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 250, 250, 350, 250, C.teal);
      TX(g, 300, 236, "halve", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      for (i = 0; i < 6; i++) {
        S("rect", { x: 370, y: 140 + i * 19, width: 130, height: 15, rx: 3, fill: C.teal, opacity: 0.75 }, g);
      }
      TX(g, 435, 290, "DistilBERT: 6 layers", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 435, 310, "66M params", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var notes = [
        "token-type embeddings: removed",
        "pooler: removed",
        "init: one layer out of two",
        "hidden size: unchanged",
        "random init would cost 3.69 GLUE pts"
      ];
      for (i = 0; i < notes.length; i++) {
        TX(g, 580, 170 + i * 34, notes[i], { "font-size": 15, fill: i === 4 ? C.orange : C.sub });
      }
      return { update: function (t) { return; } };
    });

  /* ---------- scene 3: the triple loss ---------- */
  step("Three signals supervise the student at once: cross-entropy against the teacher's temperature-softmaxed soft targets, BERT's masked language modeling loss on raw text, and a cosine loss aligning student and teacher hidden-state directions. The objective is a linear combination of the three; the paper prints no weights.",
    "One loss, three teachers: soft answers, raw text, inner geometry",
    function (g) {
      panel(g, 40, 110, 880, 320, "Triple loss (pre-training)", C.teal);
      box(g, 80, 160, 240, 60, "Lce  teacher cross-entropy", C.orange, 14);
      box(g, 360, 160, 240, 60, "Lmlm  masked language model", C.blue, 14);
      box(g, 640, 160, 240, 60, "Lcos  cosine alignment", C.purple, 14);
      TX(g, 200, 246, "soft targets at temperature T", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 246, "dynamic masking, no NSP", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 246, "align hidden-state directions", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 200, 220, 400, 296, C.orange);
      arrow(g, 480, 220, 480, 296, C.blue);
      arrow(g, 760, 220, 560, 296, C.purple);
      box(g, 330, 300, 300, 56, "L = a*Lce + b*Lmlm + g*Lcos", C.teal, 15);
      TX(g, 480, 386, "linear combination; weights not printed in the paper", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 408, "student initialized from teacher, trained 8 V100s x ~90 h", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) { return; } };
    });
  /* ---------- scene 4: ablation ---------- */
  step("Table 4 attributes the gains by removing one piece at a time. Keeping only the distillation cross-entropy costs 2.96 GLUE macro points, dropping the cosine loss costs 1.46, dropping masked language modeling only 0.31 - and throwing away the teacher initialization costs 3.69, more than any loss term.",
    "Distillation losses + teacher init carry the gains (Table 4)",
    function (g) {
      panel(g, 40, 110, 880, 320, "Ablation: GLUE macro-score delta (Table 4)", C.red);
      var vals = [-2.96, -1.46, -0.31, -3.69];
      var names = ["no Lcos, no MLM", "no Lcos", "no MLM", "random init"];
      var subs = ["keep only Lce", "Lce + Lmlm", "Lce + Lcos", "triple loss kept"];
      var cols = [C.red, C.orange, C.teal, C.red];
      var els = [], i;
      for (i = 0; i < vals.length; i++) {
        var x = 110 + i * 200, h = Math.abs(vals[i]) * 55;
        var r = S("rect", { x: x, y: 150, width: 90, height: 0, rx: 5, fill: cols[i], opacity: 0.85 }, g);
        var vt = TX(g, x + 45, 150 + h + 20, vals[i].toFixed(2), { "font-size": 15, fill: cols[i], "text-anchor": "middle", opacity: 0 });
        TX(g, x + 45, 388, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + 45, 406, subs[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        els.push({ r: r, vt: vt, h: h });
      }
      S("line", { x1: 80, y1: 150, x2: 880, y2: 150, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 880, 140, "full triple loss + teacher init = 0", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var e = ease(clamp(t * 1.6 - i * 0.1, 0, 1));
            els[i].r.setAttribute("height", els[i].h * e);
            els[i].vt.setAttribute("y", 150 + els[i].h * e + 20);
            els[i].vt.setAttribute("opacity", e);
          }
        }
      };
    });

  /* ---------- scene 5: what survives ---------- */
  step("What the compression keeps: GLUE macro 77.0 against 79.5, 97% of BERT; 66M parameters against 110M; a 410-second CPU pass of STS-B against 668. On an iPhone 7 Plus question-answering app the student is 71% faster than BERT at 207 MB, before quantization.",
    "77.0 vs 79.5 GLUE, 66M vs 110M, 410 s vs 668 s",
    function (g) {
      function pair(px, title, tc, b, d, unit) {
        panel(g, px, 110, 280, 320, title, tc);
        var mx = Math.max(b, d);
        var els = [], i;
        var vals = [b, d], names = ["BERT-base", "DistilBERT"], cols = [C.blue, C.teal];
        for (i = 0; i < 2; i++) {
          var x = px + 50 + i * 110, h = vals[i] / mx * 200;
          var r = S("rect", { x: x, y: 370, width: 60, height: 0, rx: 5, fill: cols[i], opacity: 0.85 }, g);
          var vt = TX(g, x + 30, 362, vals[i] + unit, { "font-size": 15, fill: cols[i], "text-anchor": "middle", opacity: 0 });
          TX(g, x + 30, 392, names[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          TX(g, x + 30, 410, i === 0 ? "teacher" : "student", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
          els.push({ r: r, vt: vt, h: h });
        }
        return els;
      }
      var A = pair(40, "GLUE macro (T1)", C.blue, 79.5, 77.0, "");
      var B = pair(340, "params, millions (T3)", C.orange, 110, 66, "");
      var D = pair(640, "CPU secs, STS-B (T3)", C.purple, 668, 410, "");
      var all = A.concat(B).concat(D);
      return {
        update: function (t) {
          for (var i = 0; i < all.length; i++) {
            var e = ease(clamp(t * 1.6 - i * 0.08, 0, 1));
            all[i].r.setAttribute("height", all[i].h * e);
            all[i].r.setAttribute("y", 370 - all[i].h * e);
            all[i].vt.setAttribute("y", 362 - all[i].h * e);
            all[i].vt.setAttribute("opacity", e);
          }
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The recipe: halve the depth, initialize from the teacher, and pre-train with a triple loss instead of fine-tuning a task model. One run on 8 V100 GPUs (about 90 hours) produces a general-purpose encoder that fine-tunes almost as well as BERT, and it runs in a phone QA prototype.",
    "Distillation at pre-training: a general-purpose model that fits a phone",
    function (g) {
      panel(g, 40, 110, 880, 200, "What the numbers say", C.teal);
      var lines = [
        "GLUE macro 77.0 vs 79.5: 97% of BERT with 40% fewer parameters",
        "CPU STS-B pass 410 s vs 668 s: 60% faster at inference",
        "iPhone 7 Plus QA app: 71% faster than BERT, 207 MB total",
        "Pre-training cost: 8 V100s x ~90 h, vs RoBERTa 1024 V100s x 1 day"
      ];
      var els = [], i;
      for (i = 0; i < lines.length; i++) {
        els.push(TX(g, 70, 165 + i * 36, lines[i], { "font-size": 16, fill: C.sub, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "smaller (110M -> 66M)" },
        { x: 480, c: C.blue, label: "of GLUE performance kept" },
        { x: 760, c: C.orange, label: "faster at inference" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.15, 0, 1)));
          if (t > 0.4) { ctr.hide(1); ctr.set(["40%", "97%", "60%"]); } else ctr.hide(0);
        }
      };
    });

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "DistilBERT: distill BERT during pre-training", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 6-layer student, a triple loss and teacher initialization keep 97% of the teacher at 40% less compute", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
