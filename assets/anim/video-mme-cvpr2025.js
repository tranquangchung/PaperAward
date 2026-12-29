/* video-mme-cvpr2025 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/video-mme-cvpr2025.js"></script>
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

  /* ============ scene 1 - the corpus ============ */
  step("Video-MME: 900 hand-curated videos, 2,700 questions, durations from 11 seconds to one hour.",
        "Section 3 · Table 1", function (g) {
      var tiles = [["900", "videos · 6 domains", C.teal], ["2,700", "MCQ pairs · 4 options", C.blue], ["30", "subfields · 12 task types", C.purple], ["11s–1h", "video durations", C.orange]];
      for (var i = 0; i < tiles.length; i++) {
        var x = 44 + i * 222;
        S("rect", { x: x, y: 130, width: 204, height: 86, rx: 10, fill: "#151c24", stroke: tiles[i][2], "stroke-opacity": 0.55, opacity: 0 }, g);
        TX(g, x + 102, 168, tiles[i][0], { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: tiles[i][2], opacity: 0 });
        TX(g, x + 102, 196, tiles[i][1], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 60, 262, "EQUAL SPLIT BY DURATION (300 VIDEOS, 900 QA EACH)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var splits = [["Short · <2 min", "avg 80.7s", 60, C.teal], ["Medium · 4-15 min", "avg 515.9s", 340, C.blue], ["Long · 30-60 min", "avg 2466.7s", 620, C.red]];
      for (var j = 0; j < splits.length; j++) {
        var x2 = splits[j][2];
        S("rect", { x: x2, y: 280, width: 260, height: 70, rx: 9, fill: "#151c24", stroke: splits[j][3], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, x2 + 130, 308, splits[j][0], { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: splits[j][3], opacity: 0 });
        TX(g, x2 + 130, 332, splits[j][1], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 40, y: 384, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 412, "All manually collected · subtitles for 744 videos · audio for all 900.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 456, "First benchmark spanning the full spectrum of real video lengths.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - anti-shortcut design ============ */
  step("Questions resist shortcuts: near-uniform answer letters, and subtitles alone get Gemini under 15%.",
        "Section 3.1-3.3 · Table 3", function (g) {
      var base = 300;
      TX(g, 60, 138, "ANSWER LETTERS (A / B / C / D)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var letters = [["A", 25.1], ["B", 27.2], ["C", 25.3], ["D", 22.4]];
      for (var i = 0; i < letters.length; i++) {
        var x = 70 + i * 62, h = letters[i][1] * 4.4;
        S("rect", { x: x, y: base - h, width: 42, height: h, rx: 3, fill: C.teal, "fill-opacity": 0.7, opacity: 0 }, g);
        TX(g, x + 21, base + 18, letters[i][0], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, x + 21, base - h - 7, letters[i][1].toFixed(1), { "font-size": 10, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("line", { x1: 60, y1: base, x2: 340, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      S("rect", { x: 380, y: 140, width: 240, height: 160, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 500, 186, "< 15%", { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 500, 216, "text-only Gemini 1.5 Pro", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 500, 236, "subtitles alone cannot answer", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 500, 256, "the video is required", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 60, 356, "CERTIFICATE LENGTH = SECONDS OF FOOTAGE AN ANSWER TRULY NEEDS (MEDIAN)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var certs = [["EgoSchema", 100, C.grey], ["Short", 26.0, C.teal], ["Medium", 164.7, C.blue], ["Long", 890.7, C.red]];
      for (var k = 0; k < certs.length; k++) {
        var y = 378 + k * 26, w = Math.sqrt(certs[k][1]) * 8.6;
        S("rect", { x: 170, y: y, width: w, height: 16, rx: 3, fill: certs[k][2], "fill-opacity": 0.75, opacity: 0 }, g);
        TX(g, 160, y + 13, certs[k][0], { "font-size": 11.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
        TX(g, 170 + w + 10, y + 13, certs[k][1] + "s", { "font-size": 11, "font-weight": 700, fill: certs[k][2], opacity: 0 });
      }
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - evaluation protocol ============ */
  step("Same protocol for every model: sampled frames, optional matched subtitles or audio, one letter out, regex score.",
        "Section 4 · Appendix prompt", function (g) {
      var ar = arrowFn([]);
      var stages = [
        ["Video", "900 · 11s to 1h", C.blue],
        ["Frames", "384 GPT-4o · 1fps Gemini", C.teal],
        ["+ subs / audio", "timestamp-matched", C.purple],
        ["Answer", "letter A / B / C / D only", C.orange],
        ["Score", "regex vs ground truth", C.red]
      ];
      for (var i = 0; i < stages.length; i++) {
        var x = 44 + i * 178;
        S("rect", { x: x, y: 150, width: 158, height: 78, rx: 9, fill: "#151c24", stroke: stages[i][2], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, x + 79, 180, stages[i][0], { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: stages[i][2], opacity: 0 });
        TX(g, x + 79, 204, stages[i][1], { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 4) ar(x + 158, 189, x + 178, 189, C.dim, g);
      }
      S("rect", { x: 44, y: 262, width: 430, height: 88, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 62, 292, "No LLM judge", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 62, 316, "accuracy = regex letter vs ground truth,", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 62, 334, "identical and deterministic for every model", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 494, y: 262, width: 426, height: 88, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 512, 292, "12 task types, 3 families", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 512, 316, "perception · reasoning · information synthesis,", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 512, 334, "reported per split, with and without subtitles", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 384, width: 880, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 412, "16 MLLMs tested: image-native, open-source video, and closed-source systems.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - the length gradient ============ */
  step("Every model degrades with video length: Gemini 1.5 Pro falls from 81.7 to 67.4 on hour-long videos.",
        "Table 4 · Table 5", function (g) {
      var base = 400;
      TX(g, 60, 138, "GEMINI 1.5 PRO, FRAMES ONLY (%)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var bars = [["Short", 81.7, C.teal], ["Medium", 74.3, C.blue], ["Long", 67.4, C.red]];
      for (var i = 0; i < bars.length; i++) {
        var x = 80 + i * 120, h = bars[i][1] * 2.9;
        S("rect", { x: x, y: base - h, width: 76, height: h, rx: 4, fill: bars[i][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, x + 38, base - h - 8, bars[i][1].toFixed(1), { "font-size": 13, "font-weight": 800, "text-anchor": "middle", fill: bars[i][2], opacity: 0 });
        TX(g, x + 38, base + 20, bars[i][0], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("line", { x1: 60, y1: base, x2: 420, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      S("rect", { x: 480, y: 140, width: 440, height: 82, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 500, 170, "A universal decline", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 500, 194, "Chat-UniVi-V1.5: 45.7 (short) → 35.8 (long);", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 500, 212, "long temporal context is the critical bottleneck", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 480, y: 238, width: 440, height: 82, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 500, 268, "Extra modalities help", { "font-size": 14.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      TX(g, 500, 292, "subtitles +6.2 (75.0 → 81.3) · audio +4.3 (→ 79.4);", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 500, 310, "subs +19.2 on long Sports, audio +11.5 Multilingual", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 440, width: 880, height: 40, rx: 8, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 466, "Counting problems are the joint bottleneck of every model (Figure 3).", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - the leaderboard ============ */
  step("Headline: Gemini 1.5 Pro tops the board at 75.0%; the best open model, VILA-1.5, trails by 16 points.",
        "Table 4 · overall accuracy, frames only", function (g) {
      var base = 420;
      var rows = [["Qwen-VL-Chat", 41.1, C.grey], ["InternVL-Chat", 50.7, C.grey], ["VILA-1.5", 59.0, C.blue], ["GPT-4V", 59.9, C.purple], ["GPT-4o", 71.9, C.orange], ["Gemini 1.5 Pro", 75.0, C.teal]];
      for (var i = 0; i < rows.length; i++) {
        var y = 130 + i * 48, w = rows[i][1] * 8.2;
        S("rect", { x: 220, y: y, width: w, height: 30, rx: 4, fill: rows[i][2], "fill-opacity": 0.8, opacity: 0 }, g);
        TX(g, 210, y + 20, rows[i][0], { "font-size": 12.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
        TX(g, 220 + w + 10, y + 20, rows[i][1].toFixed(1), { "font-size": 13, "font-weight": 800, fill: rows[i][2], opacity: 0 });
      }
      S("rect", { x: 220, y: 130, width: 615, height: 278, rx: 6, fill: "none", stroke: C.teal, "stroke-opacity": 0.35, "stroke-dasharray": "4 4", opacity: 0 }, g);
      S("rect", { x: 40, y: 432, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 460, "75.0% top score - and every model still collapses on hour-long video.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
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
    TX(svg, 40, 54, "Video-MME: Comprehensive Evaluation of MLLMs in Video Analysis", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chaoyou Fu, Yuhan Dai, Yongdong Luo, et al. · NFLLM / Nanjing Univ / CASIA · CVPR 2025", { "font-size": 17, fill: C.sub });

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