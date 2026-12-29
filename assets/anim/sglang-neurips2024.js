(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, "font-size": 16, fill: C.sub, "font-family": "system-ui,sans-serif" }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  function fadeIn(parts, t, a, b) {
    var p = clamp((t - a) / (b - a), 0, 1);
    parts.forEach(function (el) { el.setAttribute("opacity", p); });
    return p;
  }
  function arrow(g, x1, y1, x2, y2, col, w) {
    var line = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), hl = 9;
    var head = S("polygon", {
      points: x2 + "," + y2 + " " + (x2 - hl * Math.cos(ang - 0.4)) + "," + (y2 - hl * Math.sin(ang - 0.4)) + " " + (x2 - hl * Math.cos(ang + 0.4)) + "," + (y2 - hl * Math.sin(ang + 0.4)),
      fill: col
    }, g);
    return [line, head];
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ---- Scene 1: the problem — recomputing shared prefixes ----
  step("100 benchmark questions share the same 500-token prefix; without a cache every one recomputes it.",
    "5-shot MMLU, 100 questions, 500-token shared prefix + 20-token question (toy accounting of prefill tokens).",
    function (g) {
      var wasted = [], notes = [];
      var x0 = 120, sc = 0.011;
      var rows = [
        { v: 52000, lab: "No cache: 100 x (500 + 20)", col: C.red, sub: "52,000 prefill tokens" },
        { v: 2480, lab: "RadixAttention: prefix computed once", col: C.teal, sub: "~2,480 prefill tokens" }
      ];
      rows.forEach(function (r, i) {
        var y = 200 + i * 110;
        TX(g, x0, y - 12, r.lab, { fill: C.ink, "font-size": 16 });
        var bar = S("rect", { x: x0, y: y, width: 0, height: 34, rx: 5, fill: r.col }, g);
        var val = TX(g, x0 + 14, y + 43, "", { "font-size": 14, fill: C.dim });
        wasted.push({ bar: bar, val: val, r: r, y: y });
      });
      var note = TX(g, x0, 452, "21x more prefill work for the same answers", { fill: C.orange, "font-size": 18, "font-weight": 700 });
      return {
        update: function (t) {
          wasted.forEach(function (w, i) {
            var p = ease(clamp((t - i * 0.15) / 0.5, 0, 1));
            w.bar.setAttribute("width", w.r.v * sc * p);
            w.val.textContent = p > 0.5 ? w.r.sub : "";
          });
          fadeIn([note], t, 0.65, 0.9);
        }
      };
    });

  // ---- Scene 2: RadixAttention tree ----
  step("RadixAttention stores KV caches in a radix tree: one shared trunk, one branch per question.",
    "Few-shot examples form the trunk; each question forks its own branch. Matching tokens cost zero prefill.",
    function (g) {
      var trunk = S("rect", { x: 90, y: 250, width: 250, height: 46, rx: 8, fill: "#123a30", stroke: C.teal, "stroke-width": 1.5 }, g);
      var trunkTx = TX(g, 215, 279, "5-shot examples  (500 tok)", { fill: C.teal, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      var root = S("circle", { cx: 60, cy: 273, r: 7, fill: C.dim }, g);
      var ln0 = S("line", { x1: 67, y1: 273, x2: 90, y2: 273, stroke: C.line, "stroke-width": 2 }, g);
      var branches = [];
      for (var i = 0; i < 4; i++) {
        var y = 190 + i * 60;
        var e = S("line", { x1: 340, y1: 273, x2: 340, y2: 273, stroke: C.line, "stroke-width": 2 }, g);
        var node = S("rect", { x: 470, y: y - 21, width: 300, height: 42, rx: 8, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5 }, g);
        var tx = TX(g, 620, y + 6, "Question " + (i + 1) + "  (20 tok)", { fill: C.blue, "font-size": 14, "text-anchor": "middle", opacity: 0 });
        branches.push({ e: e, node: node, tx: tx, y: y });
      }
      var cap1 = TX(g, 90, 150, "Q1 prefills trunk + branch; Q2-Q100 match the trunk for free", { fill: C.sub, "font-size": 15 });
      var cap2 = TX(g, 90, 470, "LRU eviction frees cold leaves first; the hot trunk stays", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          branches.forEach(function (b, i) {
            var p = ease(clamp((t - 0.15 - i * 0.12) / 0.35, 0, 1));
            b.e.setAttribute("x2", 340 + 130 * p);
            b.node.setAttribute("opacity", p);
            b.tx.setAttribute("opacity", p);
          });
          fadeIn([cap1], t, 0.05, 0.3);
          fadeIn([cap2], t, 0.7, 0.9);
        }
      };
    });

  // ---- Scene 3: cache-aware scheduling ----
  step("Serving longest-shared-prefix-first (DFS order) keeps hot prefixes alive: ~96% of optimal hit rate.",
    "Cache-aware scheduling reaches ~96% of optimal hit rate; hit rate = cached prompt tokens / prompt tokens.",
    function (g) {
      var orders = [
        { lab: "FCFS (arrival order)", v: 74, col: C.red },
        { lab: "Cache-aware DFS order", v: 96, col: C.teal }
      ];
      var x0 = 310, sc = 5.2, bars = [];
      orders.forEach(function (r, i) {
        var y = 200 + i * 100;
        TX(g, 60, y + 24, r.lab, { fill: C.ink, "font-size": 16 });
        var bar = S("rect", { x: x0, y: y, width: 0, height: 34, rx: 5, fill: r.col }, g);
        var val = TX(g, x0 + r.v * sc + 12, y + 24, "", { fill: C.ink, "font-size": 16, "font-weight": 700 });
        bars.push({ bar: bar, val: val, r: r });
      });
      var opt = S("line", { x1: x0 + 100 * sc, y1: 170, x2: x0 + 100 * sc, y2: 330, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5,5" }, g);
      var optTx = TX(g, x0 + 100 * sc - 30, 160, "optimal", { fill: C.orange, "font-size": 13 });
      var note = TX(g, 60, 440, "Higher hit rate -> bigger batches, more throughput, lower latency (Fig. 8a-b)", { fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var p = ease(clamp((t - i * 0.15) / 0.5, 0, 1));
            b.bar.setAttribute("width", b.r.v * sc * p);
            b.val.textContent = p > 0.5 ? b.r.v + "%" : "";
          });
          fadeIn([opt, optTx], t, 0.5, 0.7);
          fadeIn([note], t, 0.7, 0.9);
        }
      };
    });

  // ---- Scene 4: compressed FSM ----
  step("A compressed FSM merges deterministic regex edges, so JSON decodes many tokens in one forward pass.",
    "Constrained JSON: merged edges = tokens known ahead of time = one forward pass per run (1.6x throughput).",
    function (g) {
      function chain(y, col, merged) {
        var n = 7, gap = 96, x = 300;
        for (var i = 0; i < n; i++) {
          S("circle", { cx: x + i * gap, cy: y, r: 13, fill: "#16202b", stroke: col, "stroke-width": 1.5 }, g);
          if (i < n - 1) S("line", { x1: x + i * gap + 13, y1: y, x2: x + (i + 1) * gap - 13, y2: y, stroke: C.line, "stroke-width": 2 }, g);
        }
        var runs = merged ? [[0, 3], [3, 6]] : [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]];
        var rs = runs.map(function (rg) {
          return S("line", { x1: x + rg[0] * gap + 13, y1: y - 20, x2: x + rg[0] * gap + 13, y2: y - 20, stroke: col, "stroke-width": 3 }, g);
          ;
        });
        return { rs: rs, runs: runs, x: x, gap: gap, y: y };
      }
      var a = chain(190, C.red, false);
      var b = chain(330, C.teal, true);
      var l1 = TX(g, 60, 186, "Normal FSM", { fill: C.ink, "font-size": 15 });
      var l1b = TX(g, 60, 206, "(1 token / pass)", { fill: C.dim, "font-size": 13 });
      var l2 = TX(g, 60, 326, "Compressed FSM", { fill: C.ink, "font-size": 15 });
      var l2b = TX(g, 60, 346, "(whole run / pass)", { fill: C.dim, "font-size": 13 });
      var res = TX(g, 60, 440, "JSON decoding: 1.6x throughput; per-request preprocessing would cost 2.4x — reuse it per batch", { fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          [a, b].forEach(function (ch, ci) {
            ch.rs.forEach(function (ln, j) {
              var rg = ch.runs[j];
              var p = ease(clamp((t - 0.1 - ci * 0.15 - j * 0.06) / 0.3, 0, 1));
              ln.setAttribute("x2", ch.x + rg[0] * ch.gap + 13 + (rg[1] - rg[0]) * ch.gap * 0.9 * p - 26 * p);
            });
          });
          fadeIn([res], t, 0.7, 0.9);
        }
      };
    });



  // ---- Scene 5: multimodal + production ----
  step("Images cache too: LLaVA image serving gets ~6.4x faster; Arena chat reaches 74.1% cache hits.",
    "LLaVA-v1.5-7B: 0.18 -> 1.15 image/s. Arena after one month: 74.1% hits (Vicuna-33B), 52.4% (LLaVA-NeXT-34B).",
    function (g) {
      var rows = [
        { lab: "LLaVA-v1.5-7B image (orig)", v: 0.18, col: C.red, max: 1.15 },
        { lab: "LLaVA-v1.5-7B image (SGLang)", v: 1.15, col: C.teal, max: 1.15 },
        { lab: "LLaVA-NeXT-34B video (orig)", v: 0.02, col: C.red, max: 0.10, scale2: true },
        { lab: "LLaVA-NeXT-34B video (SGLang)", v: 0.10, col: C.teal, max: 0.10, scale2: true }
      ];
      var x0 = 330, bars = [];
      rows.forEach(function (r, i) {
        var y = 160 + i * 62;
        TX(g, 60, y + 22, r.lab, { fill: C.ink, "font-size": 14 });
        var sc = r.scale2 ? 1400 : 220;
        var bar = S("rect", { x: x0, y: y, width: 0, height: 30, rx: 5, fill: r.col }, g);
        var val = TX(g, 0, y + 21, "", { fill: C.ink, "font-size": 14, "font-weight": 700 });
        bars.push({ bar: bar, val: val, r: r, sc: sc, y: y });
      });
      var n1 = TX(g, 60, 430, "6.4x image throughput, 5x video throughput (Table 2)", { fill: C.sub, "font-size": 15 });
      var n2 = TX(g, 60, 458, "Image hashes act as radix keys, so repeated example images cache like text.", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var p = ease(clamp((t - i * 0.12) / 0.45, 0, 1));
            b.bar.setAttribute("width", b.r.v * b.sc * p);
            b.val.setAttribute("x", x0 + b.r.v * b.sc * p + 10);
            b.val.textContent = p > 0.5 ? (b.r.v < 1 ? b.r.v.toFixed(2) : b.r.v.toFixed(2)) + (b.r.lab.indexOf("image") >= 0 ? " img/s" : " frame/s") : "";
          });
          fadeIn([n1], t, 0.65, 0.85);
          fadeIn([n2], t, 0.8, 1);
        }
      };
    });

  // ---- Scene 6: headline ----
  step("Headline: up to 6.4x throughput and 3.7x lower latency over vLLM, Guidance, and LMQL.",
    "Llama-7B workloads (Figs. 5-6); tree overhead is <0.3% even with zero reuse.",
    function (g) {
      var cards = [];
      function card(x, big, small, col) {
        var rct = S("rect", { x: x, y: 190, width: 260, height: 150, rx: 12, fill: "#141b23", stroke: col, "stroke-width": 1.5 }, g);
        var bigTx = TX(g, x + 130, 265, "", { "font-size": 44, "font-weight": 800, fill: col, "text-anchor": "middle" });
        var smallTx = TX(g, x + 130, 305, small, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        cards.push({ rct: rct, bigTx: bigTx, smallTx: smallTx });
      }
      card(80, 6.4, "throughput (higher)", C.teal);
      card(370, 3.7, "latency (lower)", C.blue);
      card(660, 74.1, "% Arena cache hit rate", C.purple);
      var sub = TX(g, 480, 395, "vs vLLM v0.2.5, Guidance v0.1.8, LMQL v0.7.3 — Llama-7B, A10G GPU", { fill: C.dim, "font-size": 15, "text-anchor": "middle" });
      var sub2 = TX(g, 480, 425, "Cache hit rates 50-99% across eight program-style benchmarks", { fill: C.dim, "font-size": 15, "text-anchor": "middle" });
      return {
        update: function (t) {
          var p = ease(clamp(t / 0.6, 0, 1));
          cards.forEach(function (c, i) {
            var target = [6.4, 3.7, 74.1][i];
            c.bigTx.textContent = (target * p).toFixed(1) + (i === 2 ? "" : "x");
            c.bigTx.setAttribute("opacity", clamp(t * 4, 0, 1));
          });
          fadeIn([sub, sub2], t, 0.6, 0.85);
        }
      };
    });

  var TITLE = "SGLang: RadixAttention + Compressed FSM";
  var SUBTITLE = "Reuse shared KV prefixes and decode structured output faster — up to 6.4x throughput.";

  // ── Mount / control loop ──────────────────────────────────────────────────
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;font-family:system-ui,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      TX(g, 40, 118, st.caption, { "font-size": 17, fill: C.ink });
      var api = st.build(g);
      return { st: st, g: g, api: api };
    });
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    root.appendChild(bar);
    function btn(label, cls, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "cursor:pointer;border:none;border-radius:8px;padding:7px 14px;color:#fff;background:" + cls + ";font-size:14px;";
      b.addEventListener("click", fn);
      bar.appendChild(b);
      return b;
    }
    btn("◀ Prev", "#3b82f6", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; render(); });
    var bPlay = btn("Pause", "#2dd4bf", function () { playing = !playing; render(); });
    btn("Next ▶", "#3b82f6", function () { idx = (idx + 1) % scenes.length; t = 0; render(); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13px;margin-left:8px;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    if (qs.has("step")) { idx = clamp(parseInt(qs.get("step"), 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "" : "none"); });
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    return { destroy: el._pwaDestroy };
  }
  var DUR = 2600, HOLD = 500;
  window.PaperAnim = { mount: mount };
})();
