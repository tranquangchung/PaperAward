/* Fast-dLLM (ICLR 2026) — Wu et al. (NVIDIA). Training-free acceleration of diffusion LLMs:
 * block-wise KV caching (PrefixCache, DualCache) + confidence-gated parallel decoding.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/discrete-resynthesis-interspeech2021.js.
 * Usage: <script src="assets/anim/fast-dllm-iclr2026.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }  /* ---------- scene 1: baseline — one slow pass per token ---------- */
  step("Baseline: one slow pass per token",
    "Each step re-runs the full sequence — 0.7 tok/s on GSM8K before acceleration",
    function (gr) {
      var p1 = panel(gr, 60, 108, 840, 150, { title: "Diffusion LLM decoding (LLaDA)" });
      var labels = ["Q:", "3", "+", "4", "=", "?", "?", "?", "?", "?", "?"];
      var reveal = { 5: "7" };
      var boxes = [];
      for (var i = 0; i < 11; i++) {
        var x = 100 + i * 70;
        var isPrompt = i < 5;
        var rect = S("rect", { x: x, y: 156, width: 60, height: 44, rx: 6,
          fill: isPrompt ? "#16283c" : "#151b22",
          stroke: isPrompt ? C.blue : C.line, "stroke-width": 1.5 }, p1);
        var tx = TX(p1, x + 30, 185, labels[i], { "font-size": 20, "font-weight": 700,
          "text-anchor": "middle", fill: isPrompt ? C.ink : C.dim });
        boxes.push({ rect: rect, tx: tx, prompt: isPrompt });
      }
      TX(p1, 480, 236, "every pass reveals exactly one token", { "font-size": 15,
        "text-anchor": "middle", fill: C.dim });

      var passes = [];
      for (var k = 0; k < 3; k++) {
        var y = 300 + k * 46;
        TX(gr, 80, y + 5, "pass " + (k + 1), { "font-size": 15, fill: C.sub });
        var bar = S("rect", { x: 150, y: y - 13, width: 0, height: 26, rx: 5,
          fill: C.red, opacity: 0.16, stroke: C.red, "stroke-width": 1.5 }, gr);
        var bt = TX(gr, 165, y + 5, "full forward over all 11 tokens", { "font-size": 15, fill: C.sub });
        bt.setAttribute("opacity", 0);
        passes.push({ bar: bar, bt: bt });
      }
      TX(gr, 480, 466, "0.7 tok/s on GSM8K — every pass re-encodes the whole sequence",
        { "font-size": 17, "text-anchor": "middle", fill: C.sub });

      return {
        update: function (t) {
          if (t > 0.35) {
            boxes[5].rect.setAttribute("fill", "#123528");
            boxes[5].rect.setAttribute("stroke", C.teal);
            boxes[5].tx.textContent = "7";
            boxes[5].tx.setAttribute("fill", C.teal);
          } else {
            boxes[5].rect.setAttribute("fill", "#151b22");
            boxes[5].rect.setAttribute("stroke", C.line);
            boxes[5].tx.textContent = "?";
            boxes[5].tx.setAttribute("fill", C.dim);
          }
          for (var k = 0; k < 3; k++) {
            var e = ease((t - (0.12 + 0.24 * k)) / 0.18);
            passes[k].bar.setAttribute("width", 700 * e);
            passes[k].bt.setAttribute("opacity", e > 0.5 ? 1 : 0);
          }
        }
      };
    });

  /* ---------- scene 2: block-wise prefix KV cache ---------- */
  step("Prefix KV cache: compute once, reuse",
    "Cache the fixed prefix of each block; recompute only what is new",
    function (gr) {
      var p1 = panel(gr, 60, 108, 840, 196, { title: "Block-wise prefix KV cache" });
      var labels = ["Q:", "3", "+", "4", "=", "7", "?", "?", "?", "?", "?"];
      for (var i = 0; i < 11; i++) {
        var x = 100 + i * 70;
        var isPrompt = i < 5;
        var isDec = i === 5;
        S("rect", { x: x, y: 152, width: 60, height: 42, rx: 6,
          fill: isPrompt ? "#16283c" : (isDec ? "#123528" : "#151b22"),
          stroke: isPrompt ? C.blue : (isDec ? C.teal : C.line), "stroke-width": 1.5 }, p1);
        TX(p1, x + 30, 180, labels[i], { "font-size": 19, "font-weight": 700,
          "text-anchor": "middle", fill: isPrompt ? C.ink : (isDec ? C.teal : C.dim) });
      }
      /* block brackets */
      function bracket(x0, x1, label, color) {
        S("line", { x1: x0, y1: 204, x2: x1, y2: 204, stroke: color, "stroke-width": 2 }, p1);
        S("line", { x1: x0, y1: 204, x2: x0, y2: 210, stroke: color, "stroke-width": 2 }, p1);
        S("line", { x1: x1, y1: 204, x2: x1, y2: 210, stroke: color, "stroke-width": 2 }, p1);
        TX(p1, (x0 + x1) / 2, 230, label, { "font-size": 14, "text-anchor": "middle", fill: color });
      }
      bracket(100, 440, "block 0: prompt", C.blue);
      bracket(450, 720, "block 1: decoding now", C.teal);
      bracket(730, 860, "block 2: later", C.dim);
      /* cache chip + reuse arrow */
      var chip = S("rect", { x: 130, y: 252, width: 280, height: 36, rx: 8,
        fill: "#16283c", stroke: C.blue, "stroke-width": 1.5 }, p1);
      var chipTx = TX(p1, 270, 276, "KV cache — computed once", { "font-size": 15,
        "text-anchor": "middle", fill: C.ink });
      var ar = sarr(gr, 420, 268, 520, 200, C.teal, 2.5);
      var arTx = TX(gr, 482, 254, "reuse", { "font-size": 14, fill: C.teal });
      arTx.setAttribute("opacity", 0);

      TX(gr, 80, 350, "Within a block the prefix never changes — its KV is computed once,", { "font-size": 16, fill: C.sub });
      TX(gr, 80, 380, "then reused for every later step of that block.", { "font-size": 16, fill: C.sub });
      TX(gr, 480, 466, "PrefixCache: fewer tokens per forward — accuracy untouched",
        { "font-size": 17, "text-anchor": "middle", fill: C.sub });

      return {
        update: function (t) {
          var e = ease((t - 0.3) / 0.3);
          ar.grow(e);
          arTx.setAttribute("opacity", e > 0.6 ? 1 : 0);
          chip.setAttribute("stroke-width", 1.5 + ease((t - 0.55) / 0.2) * 1.5);
        }
      };
    });

  /* ---------- scene 3: DualCache — cache the suffix too ---------- */
  step("DualCache: cache the suffix too",
    "Suffix KV of masked tokens is nearly stable too — cache it, refresh when needed",
    function (gr) {
      var p1 = panel(gr, 60, 108, 840, 196, { title: "DualCache: prefix + suffix" });
      var labels = ["Q:", "3", "+", "4", "=", "7", "5", "2", "?", "?", "?"];
      for (var i = 0; i < 11; i++) {
        var x = 100 + i * 70;
        var isPrompt = i < 5;
        var isDec = i >= 5 && i < 8;
        S("rect", { x: x, y: 152, width: 60, height: 42, rx: 6,
          fill: isPrompt ? "#16283c" : (isDec ? "#123528" : "#151b22"),
          stroke: isPrompt ? C.blue : (isDec ? C.teal : C.line), "stroke-width": 1.5 }, p1);
        TX(p1, x + 30, 180, labels[i], { "font-size": 19, "font-weight": 700,
          "text-anchor": "middle", fill: isPrompt ? C.ink : (isDec ? C.teal : C.dim) });
      }
      /* prefix + suffix chips */
      S("rect", { x: 100, y: 226, width: 620, height: 34, rx: 8,
        fill: "#16283c", stroke: C.blue, "stroke-width": 1.5 }, p1);
      TX(p1, 410, 249, "prefix KV — cached", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var suf = S("rect", { x: 730, y: 226, width: 130, height: 34, rx: 8,
        fill: "#2b2114", stroke: C.orange, "stroke-width": 1.5 }, p1);
      TX(p1, 795, 249, "suffix KV", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      TX(p1, 480, 290, "masked tokens keep useful KV too — don't throw it away",
        { "font-size": 14, "text-anchor": "middle", fill: C.dim });

      TX(gr, 80, 350, "Bidirectional attention: a token's KV shifts when later tokens decode,", { "font-size": 16, fill: C.sub });
      TX(gr, 80, 380, "so DualCache caches both halves and refreshes only what changed.", { "font-size": 16, fill: C.sub });
      TX(gr, 480, 466, "Cache both halves — refresh only where tokens actually changed",
        { "font-size": 17, "text-anchor": "middle", fill: C.sub });

      return {
        update: function (t) {
          /* suffix chip pulses as the "refresh" idea lands */
          var pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
          suf.setAttribute("stroke-width", 1.5 + pulse * ease((t - 0.4) / 0.3) * 1.5);
        }
      };
    });  /* ---------- scene 4: confidence-gated parallel decoding ---------- */
  step("Unmask only where the model is confident",
    "Confidence gating + the factor rule keep parallel unmasking close to greedy decoding",
    function (gr) {
      var conf = [0.99, 0.97, 0.95, 0.62, 0.44, 0.31, 0.88, 0.71];
      var tok = ["7", "2", "5"];
      var baseY = 390, maxH = 180, thr = 0.9;
      var boxes = [], bars = [], vals = [];
      for (var i = 0; i < 8; i++) {
        var x = 110 + i * 95;
        var pass = conf[i] >= thr;
        var rect = S("rect", { x: x, y: 128, width: 56, height: 40, rx: 6,
          fill: "#151b22", stroke: C.line, "stroke-width": 1.5 }, gr);
        var tx = TX(gr, x + 28, 155, "?", { "font-size": 19, "font-weight": 700,
          "text-anchor": "middle", fill: C.dim });
        var h = conf[i] * maxH;
        var bar = S("rect", { x: x, y: baseY, width: 56, height: 0, rx: 3,
          fill: pass ? C.teal : C.red, opacity: pass ? 0.7 : 0.28,
          stroke: pass ? C.teal : C.red, "stroke-width": 1 }, gr);
        var vt = TX(gr, x + 28, 412, conf[i].toFixed(2), { "font-size": 14,
          "text-anchor": "middle", fill: pass ? C.teal : C.sub });
        boxes.push({ rect: rect, tx: tx, pass: pass, i: i });
        bars.push({ bar: bar, h: h });
        vals.push(vt);
      }
      var thrY = baseY - thr * maxH;
      var thrLn = S("line", { x1: 90, y1: thrY, x2: 850, y2: thrY, stroke: C.orange,
        "stroke-width": 1.5, "stroke-dasharray": "6 5", opacity: 0 }, gr);
      var thrTx = TX(gr, 846, thrY - 8, "τ = 0.90", { "font-size": 14,
        "text-anchor": "end", fill: C.orange });
      thrTx.setAttribute("opacity", 0);
      TX(gr, 480, 448, "c = max token probability — unmask a position only when c ≥ τ",
        { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      TX(gr, 480, 474, "", { "font-size": 1 });

      return {
        update: function (t) {
          for (var i = 0; i < 8; i++) {
            var e = ease((t - (0.08 + 0.06 * i)) / 0.2);
            var h = bars[i].h * e;
            bars[i].bar.setAttribute("height", h);
            bars[i].bar.setAttribute("y", baseY - h);
            vals[i].setAttribute("opacity", e > 0.4 ? 1 : 0);
          }
          var te = ease((t - 0.5) / 0.15);
          thrLn.setAttribute("opacity", te);
          thrTx.setAttribute("opacity", te);
          var fe = t > 0.68;
          for (var j = 0; j < boxes.length; j++) {
            var b = boxes[j];
            if (b.pass && fe) {
              b.rect.setAttribute("fill", "#123528");
              b.rect.setAttribute("stroke", C.teal);
              b.tx.textContent = tok[j];
              b.tx.setAttribute("fill", C.teal);
            } else if (!b.pass && fe) {
              b.rect.setAttribute("fill", "#151b22");
              b.rect.setAttribute("stroke", C.line);
              b.tx.textContent = "?";
              b.tx.setAttribute("fill", C.dim);
            }
          }
        }
      };
    });

  /* ---------- scene 5: headline result ---------- */
  step("27.6× faster — no training, same accuracy",
    "Table 4: LLaDA-8B, GSM8K 8-shot — 0.7 → 19.3 tok/s, accuracy unchanged",
    function (gr) {
      var p1 = panel(gr, 60, 108, 840, 288, { title: "Tokens per second — LLaDA-8B on GSM8K" });
      var rows = [
        ["LLaDA baseline", 0.7, "0.7 tok/s (1×)", "#3d4652", C.sub],
        ["+ Parallel", 9.3, "9.3 tok/s (13.3×)", C.blue, C.ink],
        ["+ PrefixCache", 13.0, "13.0 tok/s (18.6×)", C.orange, C.ink],
        ["+ DualCache", 19.3, "19.3 tok/s (27.6×)", C.teal, C.ink]
      ];
      var bars = [], vts = [];
      for (var k = 0; k < 4; k++) {
        var y = 176 + k * 62;
        TX(p1, 250, y + 5, rows[k][0], { "font-size": 16, "text-anchor": "end", fill: rows[k][4] });
        var w = rows[k][1] / 19.3 * 430;
        var bar = S("rect", { x: 270, y: y - 14, width: 0, height: 28, rx: 5, fill: rows[k][3] }, p1);
        var vt = TX(p1, 270 + w + 12, y + 5, rows[k][2], { "font-size": 16, "font-weight": 700, fill: rows[k][4] });
        vt.setAttribute("opacity", 0);
        bars.push({ bar: bar, w: w });
        vts.push(vt);
      }
      var note = TX(gr, 480, 432, "Accuracy stays put: 76.0 vs 77.3 — same model, same weights, no training",
        { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      note.setAttribute("opacity", 0);
      var take = TX(gr, 480, 468, "27.6× faster — training-free",
        { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      take.setAttribute("opacity", 0);

      return {
        update: function (t) {
          for (var k = 0; k < 4; k++) {
            var e = ease((t - (0.06 + 0.18 * k)) / 0.2);
            bars[k].bar.setAttribute("width", bars[k].w * e);
            vts[k].setAttribute("opacity", e > 0.7 ? 1 : 0);
          }
          note.setAttribute("opacity", ease((t - 0.72) / 0.12));
          take.setAttribute("opacity", ease((t - 0.84) / 0.12));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Fast-dLLM: Training-Free Diffusion LLM Speedup", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wu et al. (NVIDIA): block-wise KV caching + confidence gating — training-free, same accuracy", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();