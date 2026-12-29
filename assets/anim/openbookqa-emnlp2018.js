/* openbookqa-emnlp2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/openbookqa-emnlp2018.js"></script>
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

  /* ============ scene 1: the open-book exam ============ */
  step("An open-book exam for machines: 1,329 facts plus common knowledge", "Mihaylov et al. 2018 · OpenBookQA", function (g) {
    TX(g, 60, 130, "Question: Which of these would let the most heat travel through?", { "font-size": 16, fill: C.ink, opacity: 0 });
    S("rect", { x: 60, y: 144, width: 520, height: 116, rx: 8, fill: "none", stroke: C.line, opacity: 0 }, g);
    var ch = [["A) a new pair of jeans", 80, 190], ["B) a steel spoon", 330, 190], ["C) a cotton candy", 80, 222], ["D) a cotton hat", 330, 222]];
    for (var i = 0; i < 4; i++) {
      TX(g, ch[i][1], ch[i][2] + 24, ch[i][0], { "font-size": 14, fill: i === 1 ? C.teal : C.sub, "font-weight": i === 1 ? 700 : 400, opacity: 0 });
    }
    TX(g, 620, 166, "The book (F):", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 620, 190, "Metal is a thermal conductor.", { "font-size": 14, fill: C.ink, opacity: 0 });
    TX(g, 620, 222, "Your common knowledge:", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 620, 246, "Steel is made of metal.", { "font-size": 14, fill: C.teal, opacity: 0 });
    var chips = [["Humans ~92%", C.teal], ["Random guess 25.0", C.grey], ["Best 2018 model 50.2", C.blue]];
    for (var c = 0; c < 3; c++) {
      S("rect", { x: 60 + c * 290, y: 296, width: 260, height: 42, rx: 8, fill: chips[c][1], opacity: 0 }, g);
      TX(g, 190 + c * 290, 322, chips[c][0], { "font-size": 14, fill: c === 0 ? C.bg : C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    }
    TX(g, 60, 384, "Answer: B. The book fact alone is not enough - you must also know steel is metal.", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 60, 412, "5,957 questions, 4 choices each, every item tied to one core fact f.", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 60, 438, "8,140 questions collected, 2,183 dropped at answerability; splits 4957/500/500.", { "font-size": 14, fill: C.dim, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 2: crowdsourcing pipeline ============ */
  step("Nine-step crowdsourcing pipeline, condensed to six boxes", "Mihaylov et al. 2018 · Sec. 3.1, Fig. 2", function (g) {
    var boxes = [["Core facts", "F,", "1329 facts"], ["Write q", "+ 3 wrong", "choices"], ["Verify", "hardness:", "IR fails"], ["Verify", "answerable:", "4 of 5"], ["Shuffle", "choices", "(de-bias)"], ["OpenBook", "QA", "5957 items"]];
    for (var i = 0; i < 6; i++) {
      var x = 40 + i * 152;
      S("rect", { x: x, y: 160, width: 128, height: 96, rx: 8, fill: i === 5 ? C.teal : C.grey, opacity: 0 }, g);
      for (var r = 0; r < 3; r++) {
        TX(g, x + 64, 188 + r * 26, boxes[i][r], { "font-size": 12, fill: i === 5 ? C.bg : C.ink, "text-anchor": "middle", "font-weight": r === 2 ? 700 : 400, opacity: 0 });
      }
      if (i < 5) {
        S("path", { d: "M " + (x + 130) + " 208 L " + (x + 150) + " 208 L " + (x + 142) + " 202 M " + (x + 150) + " 208 L " + (x + 142) + " 214", stroke: C.teal, fill: "none", opacity: 0 }, g);
      }
    }
    TX(g, 60, 132, "Every question is built from one fact f plus one author fact k, then filtered so solvers cannot cheat.", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 60, 300, "Hygiene checks: exactly 4 choices, no negation words, uniform choice length (<=3 or >=4 words).", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 60, 326, "Hardness: an IR solver and a word-association solver must both fail, and top-3 sentences must be insufficient.", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 60, 352, "Answerability: 5 new MTurk workers, at least 4 correct; Dev and Test further expert-filtered.", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 60, 386, "Each kept question ships with (f, k) as intermediate supervision - a partial explanation.", { "font-size": 14, fill: C.teal, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 3: max-out question match ============ */
  step("Trained baseline: BiLSTM + max-out, then attention over choices", "Mihaylov et al. 2018 · Sec. 4.3, Eq. 1", function (g) {
    var rows = ["q", "c1", "c2", "c3", "c4"];
    for (var i = 0; i < 5; i++) {
      var y = 148 + i * 46;
      TX(g, 70, y + 20, rows[i], { "font-size": 14, fill: i === 0 ? C.ink : C.sub, "text-anchor": "end", opacity: 0 });
      S("rect", { x: 90, y: y, width: 190, height: 30, rx: 6, fill: C.grey, opacity: 0 }, g);
      TX(g, 185, y + 20, "BiLSTM + max-out", { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      S("path", { d: "M 286 " + (y + 15) + " L 316 " + (y + 15) + " L 308 " + (y + 9) + " M 316 " + (y + 15) + " L 308 " + (y + 21), stroke: C.teal, fill: "none", opacity: 0 }, g);
      S("rect", { x: 324, y: y, width: 76, height: 30, rx: 6, fill: "none", stroke: C.teal, opacity: 0 }, g);
      TX(g, 362, y + 20, "r_ctx", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    }
    TX(g, 440, 168, "Att(u,v) =", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 440, 192, "W^T[u; v;", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 440, 214, "u*v;", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 440, 236, "|u-v|]", { "font-size": 14, fill: C.sub, opacity: 0 });
    S("path", { d: "M 410 250 L 470 250 L 470 262 L 464 256 M 470 262 L 476 256", stroke: C.teal, fill: "none", opacity: 0 }, g);
    var bars = [36, 84, 30, 28];
    for (var b = 0; b < 4; b++) {
      S("rect", { x: 600 + b * 70, y: 430 - bars[b], width: 52, height: bars[b], rx: 4, fill: b === 1 ? C.teal : C.grey, opacity: 0 }, g);
      TX(g, 626 + b * 70, 420 - bars[b], String(bars[b]), { "font-size": 12, fill: b === 1 ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 626 + b * 70, 450, ["A", "B", "C", "D"][b], { "font-size": 13, fill: b === 1 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": b === 1 ? 700 : 400, opacity: 0 });
    }
    TX(g, 60, 132, "alpha_q,ci = Att(r_ctx_q, r_ctx_ci), then argmax softmax over the 4 choices.", { "font-size": 13, fill: C.ink, opacity: 0 });
    TX(g, 60, 476, "Bias alert: a question-blind plausible-answer detector still scores 49.6; odd-one-out 50.2.", { "font-size": 14, fill: C.orange, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 4: knowledge-enhanced reader ============ */
  step("Knowledge-enhanced reader: retrieve facts into a per-instance memory", "Mihaylov et al. 2018 · Sec. 4.4", function (g) {
    TX(g, 60, 130, "Retrieved facts k1..kNk (ConceptNet / WordNet), encoded by the same BiLSTM:", { "font-size": 15, fill: C.ink, opacity: 0 });
    for (var i = 0; i < 4; i++) {
      S("rect", { x: 80, y: 148 + i * 34, width: 150, height: 26, rx: 4, fill: i === 1 ? C.teal : C.grey, opacity: 0 }, g);
      TX(g, 92, 166 + i * 34, "k" + (i + 1) + ": " + ["steel is metal", "metal conducts", "heat travels", "..."][i], { "font-size": 12, fill: C.ink, opacity: 0 });
    }
    TX(g, 80, 306, "M_k  (N_k x 2h)", { "font-size": 14, fill: C.sub, opacity: 0 });
    S("path", { d: "M 240 200 L 300 200 L 300 236 L 294 230 M 300 236 L 306 230", stroke: C.teal, fill: "none", opacity: 0 }, g);
    TX(g, 320, 180, "r_kn_s =", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 320, 204, "softmax(M_k^T r_ctx_s) M_k", { "font-size": 14, fill: C.teal, opacity: 0 });
    TX(g, 320, 240, "r_ctx+kn_s =", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 320, 264, "(r_ctx_s + r_kn_s) / 2", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 320, 306, "alpha_q,ci = W^T [9 Att terms]", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 620, 180, "Oracle runs:", { "font-size": 14, fill: C.sub, opacity: 0 });
    TX(g, 620, 204, "f alone: 55.8 test", { "font-size": 14, fill: C.ink, opacity: 0 });
    TX(g, 620, 228, "f + WordNet: 56.3", { "font-size": 14, fill: C.ink, opacity: 0 });
    TX(g, 620, 252, "f + ConceptNet: 53.7 (hurts)", { "font-size": 14, fill: C.red, opacity: 0 });
    TX(g, 620, 276, "f + author k: 76.9", { "font-size": 14, fill: C.teal, opacity: 0 });
    TX(g, 60, 380, "Retrieval is the bottleneck; the last gap to 91.7 human is reasoning, not lookup.", { "font-size": 15, fill: C.ink, opacity: 0 });
    TX(g, 60, 408, "ConceptNet distraction shows noisy retrieval can swamp the gold fact.", { "font-size": 14, fill: C.sub, opacity: 0 });
    return { update: fadeAll(g) };
  });

  /* ============ scene 5: results ============ */
  step("Test accuracy: 2018 systems under an oracle ceiling and a human ceiling", "Mihaylov et al. 2018 · Table 4", function (g) {
    TX(g, 60, 140, "76.9% oracle vs 91.7% human: reasoning is the missing piece.", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
    var names = ["Random", "DGEM", "QuestMatch", "Oracle f", "Oracle f+k", "Human"];
    var vals = [25.0, 24.4, 50.2, 55.8, 76.9, 91.7];
    var cols = [C.grey, C.grey, C.blue, C.purple, C.teal, C.orange];
    for (var i = 0; i < 6; i++) {
      var h = vals[i] * 3.2;
      S("rect", { x: 80 + i * 140, y: 462 - h, width: 92, height: h, rx: 4, fill: cols[i], opacity: 0 }, g);
      TX(g, 126 + i * 140, 452 - h, String(vals[i]), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      TX(g, 126 + i * 140, 484, names[i], { "font-size": 12, fill: cols[i], "text-anchor": "middle", opacity: 0 });
    }
    TX(g, 60, 470, "", { "font-size": 10, fill: C.dim, opacity: 0 });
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
    TX(svg, 40, 54, "Can a Suit of Armor Conduct Electricity? A New Dataset for Open Book Question Answering", { "font-size": 15, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Todor Mihaylov, Peter Clark, Tushar Khot, Ashish Sabharwal · Allen Institute for AI · EMNLP 2018", { "font-size": 17, fill: C.sub });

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