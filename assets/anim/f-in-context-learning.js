/* In-context learning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-transfer-learning.js.
 * Usage: <script src="assets/anim/f-in-context-learning.js"></script>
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }

  /* ============ scene 1 — shots define the function ============ */
  step("Three shots and a query enter one frozen forward pass; the examples pin down the function, and the answer falls out: 8.",
    "the shots choose the task; no gradient ever touches the weights",
    function (g) {
      var note = TX(g, 480, 116, "toy: least-squares slope through the shots is 28/14 = 2, so x = 4 maps to 8", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var chips = [], i;
      var labs = ["(1, 2)", "(2, 4)", "(3, 6)"];
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 140 + i * 180, y: 140, width: 150, height: 54, rx: 10, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, cg);
        TX(cg, 215 + i * 180, 174, labs[i], { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        chips.push(cg);
      }
      var qg = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 140, width: 140, height: 54, rx: 10, fill: C.orange, opacity: 0.13, stroke: C.orange, "stroke-width": 1.5 }, qg);
      TX(qg, 750, 174, "(4, ?)", { "font-size": 18, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var ag = S("g", { opacity: 0 }, g);
      var ends = [[380, 248], [430, 248], [520, 248], [600, 248]];
      var starts = [[215, 196], [395, 196], [575, 196], [750, 196]];
      for (i = 0; i < 4; i++) makeArrow(ag, C.teal, 2.5).set(starts[i][0], starts[i][1], ends[i][0], ends[i][1]);
      var mg = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 250, width: 360, height: 64, rx: 10, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 1.5 }, mg);
      TX(mg, 480, 280, "one frozen forward pass", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(mg, 480, 302, "attention infers the rule from the prompt", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ag2 = S("g", { opacity: 0 }, g);
      makeArrow(ag2, C.purple, 3).set(480, 316, 480, 346);
      var og = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 350, width: 200, height: 56, rx: 10, fill: C.purple, opacity: 0.14, stroke: C.purple, "stroke-width": 1.5 }, og);
      TX(og, 480, 386, "answer: 8", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "shots in the prompt" },
        { x: 480, c: C.purple, label: "answer for x = 4" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 3; i++) chips[i].setAttribute("opacity", ap(e, 0.08 + i * 0.08));
          qg.setAttribute("opacity", ap(e, 0.32));
          ag.setAttribute("opacity", ap(e, 0.44));
          mg.setAttribute("opacity", ap(e, 0.52));
          ag2.setAttribute("opacity", ap(e, 0.64));
          og.setAttribute("opacity", ap(e, 0.72));
          ctr.set([e > 0.3 ? "3" : "…", e > 0.78 ? "8" : "…", e > 0.5 ? "0" : "…"]);
        }
      };
    });

  /* ============ scene 2 — the induction head copies ============ */
  step("The induction head at '?' matches the earlier 'a' through t1 and copies: attention 0.53 on the successor, so 'b' is predicted.",
    "match the earlier occurrence, copy its successor",
    function (g) {
      var toks = ["a", "b", "c", "a", "?"], i;
      var vals = [0.03, 0.53, 0.12, 0.32], bars = [], vlab = [];
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 145 + i * 110, y: 250, width: 80, height: 0, fill: i === 1 ? C.teal : C.grey, opacity: i === 1 ? 0.85 : 0.6 }, g));
        vlab.push(TX(g, 185 + i * 110, 242, "" + vals[i].toFixed(2), { "font-size": 13, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      var og = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 140, width: 180, height: 56, rx: 10, fill: C.purple, opacity: 0.14, stroke: C.purple, "stroke-width": 1.5 }, og);
      TX(og, 790, 176, "predict: b", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var ag = S("g", { opacity: 0 }, g);
      makeArrow(ag, C.purple, 2.5).set(565, 168, 696, 168);
      for (i = 0; i < 5; i++) {
        var q = i === 4;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 140 + i * 110, y: 300, width: 90, height: 52, rx: 8, fill: q ? C.red : C.blue, opacity: 0.13, stroke: q ? C.red : C.blue, "stroke-width": 1.5 }, cg);
        TX(cg, 185 + i * 110, 334, toks[i], { "font-size": 20, fill: q ? C.red : C.ink, "text-anchor": "middle", "font-weight": 700 });
        cg.setAttribute("data-i", i);
      }
      var cellG = g.querySelectorAll("g[data-i]");
      var note = TX(g, 480, 384, "scores [−1.0, 2.0, 0.5, 1.5] → softmax [0.03, 0.53, 0.12, 0.32]", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "weight on the successor" },
        { x: 480, c: C.purple, label: "tokens copied" },
        { x: 780, c: C.orange, label: "attention layers at work" }
      ]);
      return {
        update: function (e) {
          for (i = 0; i < 5; i++) cellG[i].setAttribute("opacity", ap(e, 0.04 + i * 0.05));
          for (i = 0; i < 4; i++) {
            var q = ease(clamp((e - 0.3 - i * 0.07) * 3, 0, 1));
            var h = vals[i] * 260 * q;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 250 - h);
            vlab[i].setAttribute("y", 250 - h - 8);
            vlab[i].setAttribute("opacity", ap(e, 0.4 + i * 0.07));
          }
          ag.setAttribute("opacity", ap(e, 0.62));
          og.setAttribute("opacity", ap(e, 0.68));
          note.setAttribute("opacity", ap(e, 0.84));
          ctr.set([e > 0.45 ? "0.53" : "…", e > 0.72 ? "1" : "…", e > 0.55 ? "2" : "…"]);
        }
      };
    });

  /* ============ scene 3 — shots buy confidence ============ */
  step("Every added shot widens the logit gap and confidence rises 62 → 96% (toy), while the weights stay exactly where pretraining left them.",
    "confidence grows with shots; weights do not move",
    function (g) {
      var ms = ["0 shots", "1 shot", "4 shots", "8 shots"], ps = [0.62, 0.70, 0.87, 0.96], i;
      var bars = [], vlab = [];
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 180 + i * 160, y: 340, width: 90, height: 0, rx: 4, fill: i === 0 ? C.grey : C.blue, opacity: i === 0 ? 0.6 : 0.8 }, g));
        vlab.push(TX(g, 225 + i * 160, 330, Math.round(ps[i] * 100) + "%", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
        TX(g, 225 + i * 160, 364, ms[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      var note = TX(g, 480, 398, "toy: logit gap 0.5 + 0.35 per shot, then a logistic link", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "shots used" },
        { x: 480, c: C.teal, label: "gap gained per shot (toy)" },
        { x: 780, c: C.red, label: "weight updates" }
      ]);
      return {
        update: function (e) {
          for (i = 0; i < 4; i++) {
            var q = ease(clamp((e - 0.08 - i * 0.1) * 3, 0, 1));
            var h = ps[i] * 220 * q;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 340 - h);
            vlab[i].setAttribute("y", 340 - h - 10);
            vlab[i].setAttribute("opacity", ap(e, 0.16 + i * 0.1));
          }
          note.setAttribute("opacity", ap(e, 0.62));
          ctr.set([e > 0.45 ? "8" : "…", e > 0.6 ? "0.35" : "…", e > 0.3 ? "0" : "…"]);
        }
      };
    });

  /* ============ scene 4 — training edits weights, inference edits none ============ */
  step("Training edits the weights thousands of times; inference edits none — the context only conditions a single frozen pass.",
    "training moves weights; in-context learning moves context",
    function (g) {
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 100, y: 140, width: 340, height: 210, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5 }, lg);
      TX(lg, 270, 170, "training time", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: 130 + i * 100, y: 200, width: 80, height: 44, rx: 8, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, lg);
        TX(lg, 170 + i * 100, 228, "W", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      makeArrow(lg, C.red, 2.5).set(212, 222, 226, 222);
      makeArrow(lg, C.red, 2.5).set(312, 222, 326, 222);
      S("line", { x1: 370, y1: 262, x2: 170, y2: 262, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0.7 }, lg);
      TX(lg, 270, 288, "thousands of edits", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(lg, 270, 320, "every epoch rewrites θ", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rg = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 140, width: 340, height: 210, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5 }, rg);
      TX(rg, 690, 170, "inference time", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("path", { d: "M 612 200 v -6 a 8 8 0 0 1 16 0 v 6", fill: "none", stroke: C.orange, "stroke-width": 2 }, rg);
      S("rect", { x: 560, y: 200, width: 120, height: 44, rx: 8, fill: C.orange, opacity: 0.12, stroke: C.orange, "stroke-width": 1.5 }, rg);
      TX(rg, 620, 228, "θ frozen", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 560, y: 280, width: 260, height: 44, rx: 8, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 1.5 }, rg);
      TX(rg, 690, 308, "prompt: shots + query", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var ag = S("g", { opacity: 0 }, rg);
      makeArrow(ag, C.teal, 2.5).set(690, 276, 626, 250);
      TX(rg, 706, 268, "conditions only", { "font-size": 12.5, fill: C.sub });
      TX(rg, 690, 340, "one pass, zero edits", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "weight edits, training" },
        { x: 480, c: C.teal, label: "weight edits, inference" },
        { x: 780, c: C.purple, label: "forward passes per task" }
      ]);
      return {
        update: function (e) {
          lg.setAttribute("opacity", ap(e, 0.05));
          rg.setAttribute("opacity", ap(e, 0.44));
          ag.setAttribute("opacity", ap(e, 0.66));
          ctr.set([e > 0.25 ? "100k" : "…", e > 0.55 ? "0" : "…", e > 0.75 ? "1" : "…"]);
        }
      };
    });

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
    TX(svg, 40, 54, "In-context learning: prompt = training set", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen weights; worked examples in the prompt — toy numbers: regression shots, one token strip.", { "font-size": 17, fill: C.sub });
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