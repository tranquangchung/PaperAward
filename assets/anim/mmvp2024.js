(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, "font-size": 16, fill: C.sub, "font-family": "system-ui, sans-serif" };
    for (var k in (attrs || {})) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, f) { return a + (b - a) * f; }
  function ease(f) { return f * f * (3 - 2 * f); }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  function heading(g, str) {
    TX(g, 480, 118, str, { "text-anchor": "middle", "font-size": 17, "font-weight": 600, fill: C.ink });
  }
  function panel(g, x, y, w, h, title, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 1.2 }, g);
    TX(g, x + w / 2, y + 26, title, { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: col });
  }
  function frame(g, x, y, w, h, stroke, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: col || "#131a22", stroke: stroke, "stroke-width": 1.5 }, g);
  }
  function hbar(g, x, y, wFull, h, col) {
    S("rect", { x: x, y: y, width: wFull, height: h, rx: h / 2, fill: C.line }, g);
    var el = S("rect", { x: x, y: y, width: 0, height: h, rx: h / 2, fill: col }, g);
    return { el: el, set: function (frac) { el.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, "marker-end": "url(#pwaArr)" };
    if (dash) a["stroke-dasharray"] = dash;
    return S("line", a, g);
  }
  function chip(g, cx, cy, w, h, label, col, fs) {
    var el = S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col, "stroke-width": 1.2 }, g);
    var tx = TX(g, cx, cy + (fs || 13) * 0.35, label, { "text-anchor": "middle", "font-size": fs || 13, fill: col, "font-weight": 600 });
    return { el: el, tx: tx };
  }

  // Stylized photo: dog lying down; carpet under head (A) or moved behind (B).
  function dogPhoto(g, x, y, headOnCarpet) {
    frame(g, x, y, 280, 190, C.line, "#161e28");
    S("rect", { x: x + 1, y: y + 140, width: 278, height: 48, fill: "#1b2531" }, g);
    var cx0 = headOnCarpet ? x + 22 : x + 150;
    S("rect", { x: cx0, y: y + 138, width: 118, height: 40, rx: 4, fill: C.orange, opacity: 0.25 }, g);
    S("rect", { x: cx0, y: y + 138, width: 118, height: 40, rx: 4, fill: "none", stroke: C.orange, "stroke-dasharray": "5 4", opacity: 0.7 }, g);
    TX(g, cx0 + 59, y + 172, "carpet", { "text-anchor": "middle", "font-size": 12, fill: C.orange });
    S("ellipse", { cx: x + 168, cy: y + 120, rx: 76, ry: 26, fill: "#7d8a99" }, g);
    S("path", { d: "M" + (x + 234) + " " + (y + 108) + " q 24 -16 30 -34", stroke: "#7d8a99", "stroke-width": 8, fill: "none", "stroke-linecap": "round" }, g);
    S("rect", { x: x + 118, y: y + 134, width: 12, height: 24, rx: 5, fill: "#7d8a99" }, g);
    S("rect", { x: x + 198, y: y + 134, width: 12, height: 24, rx: 5, fill: "#7d8a99" }, g);
    var hx = headOnCarpet ? x + 92 : x + 80;
    var hy = y + 130;
    S("path", { d: "M" + (hx - 15) + " " + (hy - 15) + " l -9 -14 l 17 4 z", fill: "#5d6a78" }, g);
    S("path", { d: "M" + (hx + 9) + " " + (hy - 17) + " l 3 -15 l 13 9 z", fill: "#5d6a78" }, g);
    S("circle", { cx: hx, cy: hy, r: 21, fill: "#8a97a5" }, g);
    S("circle", { cx: hx - 7, cy: hy - 4, r: 2.6, fill: "#10151b" }, g);
    S("circle", { cx: hx + 7, cy: hy - 4, r: 2.6, fill: "#10151b" }, g);
    S("ellipse", { cx: hx, cy: hy + 9, rx: 9, ry: 6, fill: "#5d6a78" }, g);
    S("circle", { cx: hx, cy: hy + 6, r: 3, fill: "#10151b" }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ---- Scene 1: the toy pair + similarity meters ----
  step(
    "Dog head on carpet vs bare floor. CLIP: 0.95 (same). DINOv2: 0.58 (different).",
    "Only where the head rests differs - yet CLIP calls the two photos identical.",
    function (g) {
      heading(g, "One real difference, invisible to CLIP");
      dogPhoto(g, 70, 150, true);
      dogPhoto(g, 610, 150, false);
      TX(g, 210, 368, "A: head on the carpet", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      TX(g, 750, 368, "B: head on bare floor", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      TX(g, 480, 258, "vs", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.dim });
      TX(g, 290, 414, "CLIP cosine", { "text-anchor": "end", "font-size": 15, fill: C.sub });
      TX(g, 290, 459, "DINOv2 cosine", { "text-anchor": "end", "font-size": 15, fill: C.sub });
      var b1 = hbar(g, 305, 400, 460, 18, C.teal);
      var b2 = hbar(g, 305, 445, 460, 18, C.orange);
      var v1 = TX(g, 780, 414, "0.00", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var v2 = TX(g, 780, 459, "0.00", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var thr = 305 + 0.6 * 460;
      S("line", { x1: thr, y1: 440, x2: thr, y2: 468, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
      TX(g, thr, 484, "0.6 rule", { "text-anchor": "middle", "font-size": 11, fill: C.red });
      return {
        update: function (t) {
          var f = ease(seg(t, 0.15, 0.75));
          b1.set(0.95 * f); v1.textContent = (0.95 * f).toFixed(2);
          var f2 = ease(seg(t, 0.3, 0.85));
          b2.set(0.58 * f2); v2.textContent = (0.58 * f2).toFixed(2);
        }
      };
    }
  );

  // ---- Scene 2: same pair in two embedding spaces ----
  step(
    "In CLIP space the pair collapses to one point; DINOv2 space keeps them far apart.",
    "Mining rule: keep pairs with CLIP cos > 0.95 and DINOv2 cos < 0.6.",
    function (g) {
      heading(g, "The same pair in two embedding spaces");
      panel(g, 90, 150, 340, 280, "CLIP space", C.teal);
      panel(g, 530, 150, 340, 280, "DINOv2 space (vision-only)", C.orange);
      var pA = S("circle", { cx: 140, cy: 390, r: 9, fill: C.teal }, g);
      var pB = S("circle", { cx: 380, cy: 210, r: 9, fill: C.blue }, g);
      var lA = TX(g, 140, 415, "img A", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      var lB = TX(g, 380, 198, "img B", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      var ring = S("circle", { cx: 262, cy: 294, r: 26, fill: "none", stroke: C.teal, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var vL = TX(g, 262, 348, "cos = 0.95", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      S("circle", { cx: 620, cy: 250, r: 9, fill: C.teal }, g);
      S("circle", { cx: 800, cy: 380, r: 9, fill: C.blue }, g);
      TX(g, 620, 275, "img A", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      TX(g, 800, 405, "img B", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      S("line", { x1: 620, y1: 250, x2: 800, y2: 380, stroke: C.dim, "stroke-dasharray": "4 4" }, g);
      TX(g, 722, 306, "cos = 0.58", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g, 480, 468, "Language-trained CLIP blurs what pixels show DINOv2 clearly.", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var f = ease(seg(t, 0.15, 0.75));
          var ax = lerp(140, 254, f), ay = lerp(390, 296, f);
          var bx = lerp(380, 272, f), by = lerp(210, 300, f);
          pA.setAttribute("cx", ax); pA.setAttribute("cy", ay);
          pB.setAttribute("cx", bx); pB.setAttribute("cy", by);
          lA.setAttribute("x", ax); lA.setAttribute("y", ay + 25);
          lB.setAttribute("x", bx); lB.setAttribute("y", by - 14);
          var o = seg(t, 0.78, 0.92);
          ring.setAttribute("opacity", o);
          vL.setAttribute("opacity", o);
        }
      };
    }
  );

  // ---- Scene 3: pair scoring, one wrong answer zeroes it ----
  step(
    "One wrong answer zeroes the pair. Guessing two options caps the score at 25%.",
    "MMVP scores the pair, so 150 pairs x 2 questions gives a 25% random-guess floor.",
    function (g) {
      heading(g, "A pair scores 1 only if both answers are right");
      dogPhoto(g, 55, 140, true);
      dogPhoto(g, 625, 140, false);
      TX(g, 195, 356, "A: head on carpet", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      TX(g, 765, 356, "B: head on floor", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      TX(g, 480, 148, "Same question for both images:", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      S("rect", { x: 368, y: 160, width: 224, height: 58, rx: 10, fill: "#1a2330", stroke: C.line }, g);
      TX(g, 480, 184, "Is the dog's head", { "text-anchor": "middle", "font-size": 13, fill: C.ink });
      TX(g, 480, 204, "resting on the carpet?", { "text-anchor": "middle", "font-size": 13, fill: C.ink });
      var gA = S("g", {}, g);
      chip(gA, 195, 388, 160, 34, "model says: Yes", C.teal, 13);
      TX(gA, 195, 426, "correct", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.teal });
      arrow(gA, 278, 380, 384, 340, C.dim, "4 4");
      var gB = S("g", {}, g);
      chip(gB, 765, 388, 160, 34, "model says: Yes", C.red, 13);
      TX(gB, 765, 426, "wrong - head is on floor", { "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: C.red });
      arrow(gB, 682, 380, 576, 340, C.dim, "4 4");
      S("rect", { x: 390, y: 262, width: 180, height: 112, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 480, 288, "PAIR SCORE", { "text-anchor": "middle", "font-size": 12, "font-weight": 600, fill: C.dim });
      var sc1 = TX(g, 480, 340, "1", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.dim });
      var sc0 = TX(g, 480, 340, "0", { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 480, 362, "both must be right", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      var gC = S("g", { opacity: 0 }, g);
      chip(gC, 480, 452, 340, 32, "random guessing caps at 25%", C.orange, 13);
      return {
        update: function (t) {
          gA.setAttribute("opacity", seg(t, 0.1, 0.22));
          gB.setAttribute("opacity", seg(t, 0.35, 0.47));
          var flip = seg(t, 0.6, 0.72);
          sc0.setAttribute("opacity", flip);
          sc1.setAttribute("opacity", 1 - flip);
          gC.setAttribute("opacity", seg(t, 0.8, 0.95));
        }
      };
    }
  );

  // ---- Scene 4: MMVP leaderboard ----
  step(
    "MMVP leaderboard: GPT-4V 38.7 vs 95.7 human; open models hover at the 25% floor.",
    "Scaling CLIP fixes only 2 of the 9 patterns; humans stay at 95.7%.",
    function (g) {
      heading(g, "MMVP leaderboard: 150 pairs, both answers required");
      var rows = [
        ["Human", 95.7, C.teal],
        ["Gemini Pro Vision", 40.7, C.blue],
        ["GPT-4V", 38.7, C.blue],
        ["Random (floor)", 25.0, C.dim],
        ["LLaVA-1.5", 24.7, C.orange],
        ["MiniGPT-4", 12.7, C.orange],
        ["LLaVA", 6.0, C.red]
      ];
      var bx = 280, bw = 480, bh = 20;
      var thr = bx + 0.25 * bw;
      S("line", { x1: thr, y1: 140, x2: thr, y2: 468, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0.8 }, g);
      TX(g, thr, 486, "25% chance floor", { "text-anchor": "middle", "font-size": 11, fill: C.red });
      var bars = [];
      rows.forEach(function (r, i) {
        var y = 148 + i * 44;
        TX(g, bx - 14, y + 15, r[0], { "text-anchor": "end", "font-size": 14, fill: i === 0 ? C.ink : C.sub });
        var bar = hbar(g, bx, y, bw, bh, r[2]);
        var vt = TX(g, bx + 12, y + 15, "0.0%", { "font-size": 14, "font-weight": 700, fill: r[2] });
        bars.push({ bar: bar, vt: vt, v: r[1] });
      });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = ease(seg(t, 0.05 + 0.09 * i, 0.4 + 0.09 * i));
            b.bar.set((b.v / 100) * f);
            b.vt.textContent = (b.v * f).toFixed(1) + "%";
            b.vt.setAttribute("x", bx + bw * (b.v / 100) * f + 12);
          });
        }
      };
    }
  );

  // ---- Scene 5: A-MoF tradeoff vs I-MoF ----
  step(
    "Blending DINOv2 features trades instruction following away; interleaving tokens keeps both.",
    "I-MoF: MMVP 5.5 to 16.7 while LLaVA-bench stays 81.8 to 82.8.",
    function (g) {
      heading(g, "Two fixes: blending trades ability away, interleaving keeps it");
      panel(g, 70, 150, 390, 300, "A-MoF: blend features (x0.5)", C.orange);
      panel(g, 500, 150, 390, 300, "I-MoF: interleave tokens", C.teal);

      function metricRow(parent, px, py, label, ghost, fill, scale, col) {
        var gr = S("g", { opacity: 0 }, parent);
        TX(gr, px + 22, py, label, { "font-size": 13, fill: C.sub });
        var gw = 300 * ghost / scale;
        S("rect", { x: px + 22, y: py + 8, width: gw, height: 12, rx: 6, fill: "none", stroke: C.dim, "stroke-dasharray": "4 3" }, gr);
        TX(gr, px + 30 + gw, py + 18, String(ghost), { "font-size": 11, fill: C.dim });
        var fw = 300 * fill / scale;
        var el = S("rect", { x: px + 22, y: py + 26, width: 0, height: 14, rx: 7, fill: col }, parent);
        var vt = TX(parent, px + 30, py + 38, "0.0", { "font-size": 12, "font-weight": 700, fill: col });
        return {
          gr: gr, el: el, vt: vt, fw: fw, fill: fill,
          show: function (o) { gr.setAttribute("opacity", o); },
          set: function (f) {
            el.setAttribute("width", Math.max(0, fw * f));
            vt.textContent = (fill * f).toFixed(1);
            vt.setAttribute("x", px + 30 + fw * f);
          }
        };
      }

      var mL = [
        metricRow(g, 70, 210, "MMVP (higher = better grounding)", 5.5, 12.0, 20, C.orange),
        metricRow(g, 70, 292, "LLaVA-bench (higher = better following)", 81.8, 78.6, 100, C.red)
      ];
      var mR = [
        metricRow(g, 500, 210, "MMVP (higher = better grounding)", 5.5, 16.7, 20, C.teal),
        metricRow(g, 500, 292, "LLaVA-bench (higher = better following)", 81.8, 82.8, 100, C.teal)
      ];
      var cL = S("g", { opacity: 0 }, g);
      chip(cL, 265, 408, 330, 32, "MMVP +6.5 but bench -3.2", C.red, 13);
      var cR = S("g", { opacity: 0 }, g);
      chip(cR, 695, 408, 340, 32, "grounding up, instructions intact", C.teal, 13);
      TX(g, 480, 478, "MMVP-VLM pinpoints the blind spots; I-MoF gives the LLM a second, honest pair of eyes.", { "text-anchor": "middle", "font-size": 13, fill: C.sub });

      return {
        update: function (t) {
          var go = seg(t, 0.05, 0.2);
          mL.concat(mR).forEach(function (m) { m.show(go); });
          var fL = ease(seg(t, 0.2, 0.55));
          var fR = ease(seg(t, 0.35, 0.7));
          mL.forEach(function (m) { m.set(fL); });
          mR.forEach(function (m) { m.set(fR); });
          cL.setAttribute("opacity", seg(t, 0.8, 0.95));
          cR.setAttribute("opacity", seg(t, 0.8, 0.95));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var css = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px}.pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}.pwa-ctl button:hover{background:#232f3f}.pwa-cap{font-size:13px;color:#9aa8b6;flex:1}.pwa-ind{font-size:13px;color:#66737f;font-variant-numeric:tabular-nums}";
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    el.style.cssText = "color:#eef3f8;font-family:system-ui,sans-serif";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" });
    svg.style.display = "block";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    TX(svg, 40, 54, "MMVP: Eyes Wide Shut?", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tong et al. - CVPR 2024 - a benchmark for what MLLMs cannot see", { "font-size": 17, fill: C.sub });
    var scenes = STEPS.map(function (st) {
      var g = S("g", {}, svg);
      g.style.display = "none";
      st._api = st.build(g);
      return g;
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    el.appendChild(ctl);
    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var DUR = 2600, HOLD = 500;
    var qs = new URLSearchParams(location.search);
    if (qs.has("step")) {
      var n = parseInt(qs.get("step"), 10);
      if (n >= 1 && n <= STEPS.length) { idx = n - 1; t = 1; playing = false; }
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.addEventListener("click", fn);
      ctl.appendChild(b);
      return b;
    }
    function toggle() { playing = !playing; last = 0; }
    function go(i) { idx = ((i % STEPS.length) + STEPS.length) % STEPS.length; t = 0; }
    btn("Prev", function () { go(idx - 1); });
    var bPlay = btn(playing ? "Pause" : "Play", toggle);
    btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("span");
    capTx.className = "pwa-cap";
    ctl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.className = "pwa-ind";
    ctl.appendChild(indTx);
    function render() {
      scenes.forEach(function (sg, i) { sg.style.display = i === idx ? "" : "none"; });
      var st = STEPS[idx];
      st._api.update(clamp(t, 0, 1));
      footerTx.textContent = st.footer;
      footerTx.setAttribute("font-size", st.footer.length > 100 ? 14 : 16);
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + STEPS.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { idx = (idx + 1) % STEPS.length; t = 0; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = destroy;
    return { destroy: destroy };
  }

  window.PaperAnim = { mount: mount };
})();