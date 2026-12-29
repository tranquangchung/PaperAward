/* KV cache — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-transfer-learning.js.
 * Usage: <script src="assets/anim/f-kv-cache.js"></script>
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

  /* ============ scene 1 — recomputation vs reading the cache ============ */
  step("Same four decode steps, two ways: without a cache every step redoes a t-by-t attention matrix; with a cache each step only reads t stored slots.",
    "total work 30 units recomputed vs 10 units read — and the gap widens with length",
    function (g) {
      var base = 380, sc = 12;
      var h1 = TX(g, 285, 150, "without cache: recompute the prefix, t² per step", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var h2 = TX(g, 695, 150, "with cache: read it, t per step", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var nxs = [150, 220, 290, 360], nvals = [1, 4, 9, 16];
      var cxs = [560, 630, 700, 770], cvals = [1, 2, 3, 4];
      var nrects = [], nlabs = [], crects = [], clabs = [], i;
      for (i = 0; i < 4; i++) {
        nrects.push(S("rect", { x: nxs[i], y: base, width: 50, height: 0, fill: C.red, opacity: 0.75, rx: 3 }, g));
        nlabs.push(TX(g, nxs[i] + 25, base - 10, "" + nvals[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        crects.push(S("rect", { x: cxs[i], y: base, width: 50, height: 0, fill: C.teal, opacity: 0.75, rx: 3 }, g));
        clabs.push(TX(g, cxs[i] + 25, base - 10, "" + cvals[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, nxs[i] + 25, base + 24, "t=" + (i + 1), { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        TX(g, cxs[i] + 25, base + 24, "t=" + (i + 1), { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "total units, no cache" },
        { x: 480, c: C.teal, label: "total units, cached" },
        { x: 780, c: C.orange, label: "per-step saving at t=4" }
      ]);
      return {
        update: function (e) {
          h1.setAttribute("opacity", ap(e, 0.04));
          h2.setAttribute("opacity", ap(e, 0.42));
          for (i = 0; i < 4; i++) {
            var q1 = ease(clamp((e - 0.1 - i * 0.07) * 3, 0, 1));
            nrects[i].setAttribute("height", nvals[i] * sc * q1);
            nrects[i].setAttribute("y", base - nvals[i] * sc * q1);
            nlabs[i].setAttribute("y", base - nvals[i] * sc * q1 - 8);
            nlabs[i].setAttribute("opacity", ap(e, 0.16 + i * 0.07));
            var q2 = ease(clamp((e - 0.46 - i * 0.06) * 3, 0, 1));
            crects[i].setAttribute("height", cvals[i] * sc * q2);
            crects[i].setAttribute("y", base - cvals[i] * sc * q2);
            clabs[i].setAttribute("y", base - cvals[i] * sc * q2 - 8);
            clabs[i].setAttribute("opacity", ap(e, 0.52 + i * 0.06));
          }
          ctr.set([e > 0.35 ? "30" : "…", e > 0.7 ? "10" : "…", e > 0.85 ? "4×" : "…"]);
        }
      };
    });

  /* ============ scene 2 — the cache grows one slot per token ============ */
  step("Prefill writes the five prompt tokens' K and V in one parallel pass; every decode step then reads all slots and appends exactly one new K/V slot.",
    "nothing is recomputed — the new query attends over cached slots plus itself",
    function (g) {
      var x0 = 180, cw = 76, r, c;
      TX(g, 160, 188, "K", { "font-size": 18, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      TX(g, 160, 248, "V", { "font-size": 18, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      for (c = 0; c < 8; c++) TX(g, x0 + c * cw + 35, 140, "t=" + c, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var cells = [];
      for (r = 0; r < 2; r++) {
        for (c = 0; c < 8; c++) {
          var pre = c < 5;
          var col = S("rect", {
            x: x0 + c * cw, y: 160 + r * 60, width: 70, height: 44, rx: 5,
            fill: pre ? C.blue : C.teal, opacity: 0
          }, g);
          cells.push({ el: col, pre: pre, c: c, r: r });
        }
      }
      var cur = S("line", { x1: 630, y1: 150, x2: 630, y2: 296, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g);
      S("line", { x1: 180, y1: 302, x2: 554, y2: 302, stroke: C.blue, "stroke-width": 2 }, g);
      var lb1 = TX(g, 367, 326, "prefill: 5 tokens in one pass", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var ln2 = S("line", { x1: 560, y1: 302, x2: 784, y2: 302, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var lb2 = TX(g, 672, 326, "decode: +1 slot per step", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 366, "each decode step reads every stored slot — 2 rows × s of them", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "prompt tokens prefilled" },
        { x: 480, c: C.teal, label: "new slots per step" },
        { x: 780, c: C.orange, label: "slots stored at the end" }
      ]);
      return {
        update: function (e) {
          for (var i = 0; i < cells.length; i++) {
            var it = cells[i];
            var s = it.pre ? 0.1 + it.c * 0.03 : 0.46 + (it.c - 5) * 0.15;
            it.el.setAttribute("opacity", (it.pre ? 0.5 : 0.6) * ap(e, s));
          }
          cur.setAttribute("opacity", 0.9 * ap(e, 0.44));
          var mv = ease(clamp((e - 0.46) / 0.14, 0, 1)) + ease(clamp((e - 0.61) / 0.14, 0, 1)) + ease(clamp((e - 0.76) / 0.14, 0, 1));
          cur.setAttribute("x1", 630 + 76 * mv);
          cur.setAttribute("x2", 630 + 76 * mv);
          lb1.setAttribute("opacity", ap(e, 0.3));
          ln2.setAttribute("opacity", ap(e, 0.8));
          lb2.setAttribute("opacity", ap(e, 0.8));
          note.setAttribute("opacity", ap(e, 0.88));
          ctr.set([e > 0.3 ? "5" : "…", e > 0.5 ? "+1" : "…", e > 0.85 ? "16" : "…"]);
        }
      };
    });

  /* ============ scene 3 — memory: MHA vs GQA vs MQA ============ */
  step("The cache is a memory bill: 32 key/value heads cost 1 GiB per sequence; grouped-query attention shares 8 heads, multi-query shares one.",
    "bytes scale linearly with the number of key/value heads",
    function (g) {
      var fml = TX(g, 480, 118, "M = 2·L·n_kv·d·s·b·β", { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var rows = [
        { y: 165, lab: "MHA · 32 kv heads", w: 560, val: "1 GiB", c: C.orange, at: 0.12 },
        { y: 225, lab: "GQA · 8 kv heads", w: 140, val: "256 MiB", c: C.blue, at: 0.4 },
        { y: 285, lab: "MQA · 1 kv head", w: 18, val: "32 MiB", c: C.purple, at: 0.6 }
      ];
      var rects = [], vals = [], i;
      for (i = 0; i < 3; i++) {
        TX(g, 205, rows[i].y + 24, rows[i].lab, { "font-size": 14.5, fill: C.sub, "text-anchor": "end" });
        rects.push(S("rect", { x: 220, y: rows[i].y, width: 0, height: 36, rx: 4, fill: rows[i].c, opacity: 0.8 }, g));
        vals.push(TX(g, 232, rows[i].y + 24, rows[i].val, { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
      }
      var note = TX(g, 220, 366, "toy: 32 layers, 32 heads, d=128, fp16, s=2048, batch 1", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var fade = function (e, at) { return clamp((e - at - 0.18) * 5, 0, 1); };
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "kv heads, MHA" },
        { x: 480, c: C.purple, label: "kv head, MQA" },
        { x: 780, c: C.teal, label: "shrink MHA → MQA" }
      ]);
      return {
        update: function (e) {
          fml.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 3; i++) {
            var q = ease(clamp((e - rows[i].at) * 3, 0, 1));
            rects[i].setAttribute("width", rows[i].w * q);
            vals[i].setAttribute("x", 220 + rows[i].w * q + 12);
            vals[i].setAttribute("opacity", fade(e, rows[i].at));
          }
          note.setAttribute("opacity", ap(e, 0.78));
          ctr.set([e > 0.15 ? "32" : "…", e > 0.65 ? "1" : "…", e > 0.85 ? "32×" : "…"]);
        }
      };
    });

  /* ============ scene 4 — prefill vs decode, two different bottlenecks ============ */
  step("Two phases, two bottlenecks: prefill burns compute on the whole prompt at once; decode is a long line of tiny steps, each streaming the whole cache.",
    "prefill is compute-bound; decode is memory-bandwidth-bound",
    function (g) {
      var pf = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 150, width: 310, height: 60, rx: 10, fill: C.teal, opacity: 0.15, stroke: C.teal, "stroke-width": 1.5 }, pf);
      TX(pf, 275, 176, "PREFILL", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(pf, 275, 198, "512 tokens, one parallel pass", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ag = S("g", { opacity: 0 }, g);
      var a1 = makeArrow(ag, C.teal, 3);
      a1.set(432, 180, 466, 180);
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: 470, y: 150, width: 160, height: 60, rx: 10, fill: C.blue, opacity: 0.14, stroke: C.blue, "stroke-width": 1.5 }, cg);
      TX(cg, 550, 186, "K, V cache", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ag2 = S("g", { opacity: 0 }, g);
      var a2 = makeArrow(ag2, C.blue, 3);
      a2.set(550, 214, 550, 250);
      var fl = TX(g, 566, 238, "feeds every step", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var strip = [], i;
      for (i = 0; i < 12; i++) {
        strip.push(S("rect", { x: 120 + i * 64, y: 256, width: 58, height: 56, rx: 5, fill: C.red, opacity: 0 }, g));
      }
      var sl = TX(g, 500, 348, "decode: 1 token per step, each reads all s slots", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "prompt tokens at once" },
        { x: 480, c: C.red, label: "token per decode step" },
        { x: 780, c: C.orange, label: "cache streamed per step" }
      ]);
      return {
        update: function (e) {
          pf.setAttribute("opacity", ap(e, 0.06));
          ag.setAttribute("opacity", ap(e, 0.22));
          cg.setAttribute("opacity", ap(e, 0.3));
          ag2.setAttribute("opacity", ap(e, 0.4));
          fl.setAttribute("opacity", ap(e, 0.44));
          for (i = 0; i < 12; i++) strip[i].setAttribute("opacity", 0.55 * ap(e, 0.48 + i * 0.03));
          sl.setAttribute("opacity", ap(e, 0.86));
          ctr.set([e > 0.15 ? "512" : "…", e > 0.5 ? "1" : "…", e > 0.8 ? "1 GiB" : "…"]);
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
    TX(svg, 40, 54, "The KV cache: remember, don't recompute", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One pass to fill it, one slot per token, and a memory bill that scales with heads and context.", { "font-size": 17, fill: C.sub });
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