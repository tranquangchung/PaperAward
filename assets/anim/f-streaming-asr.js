/* Streaming ASR & latency — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention-asr.js.
 * Usage: <script src="assets/anim/f-streaming-asr.js"></script>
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

  /* ============ scene 1 — two clocks: stream vs offline ============ */
  step("Streaming emits a partial at 200 ms and a final 500 ms after speech ends; an offline model waits for all 3000 ms.",
    "latency is the whole point of streaming",
    function (g) {
      var note = TX(g, 480, 122, "toy: 3 s audio = 300 frames; chunk 16 + lookahead 4; endpointer waits 500 ms silence", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var X = function (ms) { return 140 + 720 * ms / 3500; };
      var axG = S("g", { opacity: 0 }, g);
      S("line", { x1: 140, y1: 330, x2: 860, y2: 330, stroke: C.line, "stroke-width": 1.5 }, axG);
      var tks = [0, 1000, 2000, 3000], i;
      for (i = 0; i < 4; i++) {
        S("line", { x1: X(tks[i]), y1: 326, x2: X(tks[i]), y2: 334, stroke: C.dim, "stroke-width": 1.5 }, axG);
        TX(axG, X(tks[i]), 354, i === 0 ? "0" : (tks[i] / 1000) + " s", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(axG, 500, 384, "time since speech onset (ms)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var sG = S("g", { opacity: 0 }, g);
      TX(sG, 140, 164, "streaming", { "font-size": 14, fill: C.teal, "font-weight": 700, "text-anchor": "start" });
      S("rect", { x: 140, y: 182, width: X(200) - 140, height: 16, rx: 4, fill: C.teal, opacity: 0.55 }, sG);
      S("circle", { cx: X(200), cy: 190, r: 6, fill: C.teal }, sG);
      TX(sG, X(200) + 12, 218, "partial @ 200 ms", { "font-size": 12.5, fill: C.teal, "text-anchor": "start" });
      var dots = [360, 520, 680, 840], dG = S("g", { opacity: 0 }, g);
      for (i = 0; i < 4; i++) S("circle", { cx: X(dots[i]), cy: 190, r: 4.5, fill: C.teal, opacity: 0.8 }, dG);
      TX(dG, X(900), 195, "… then one every 160 ms", { "font-size": 12.5, fill: C.dim, "text-anchor": "start" });
      var oG = S("g", { opacity: 0 }, g);
      TX(oG, 140, 254, "offline", { "font-size": 14, fill: C.grey, "font-weight": 700, "text-anchor": "start" });
      S("rect", { x: 140, y: 268, width: X(3000) - 140, height: 16, rx: 4, fill: C.grey, opacity: 0.7 }, oG);
      S("circle", { cx: X(3000), cy: 276, r: 6, fill: C.blue }, oG);
      TX(oG, X(3000) - 12, 300, "one text @ 3000 ms", { "font-size": 12.5, fill: C.blue, "text-anchor": "end" });
      var fG = S("g", { opacity: 0 }, g);
      S("circle", { cx: X(3500), cy: 190, r: 6, fill: C.orange }, fG);
      TX(fG, 856, 164, "final @ 3500 ms", { "font-size": 12.5, fill: C.orange, "text-anchor": "end" });
      TX(fG, 856, 224, "(500 ms silence)", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "ms to first partial" },
        { x: 480, c: C.blue, label: "ms to offline text" },
        { x: 760, c: C.orange, label: "ms silence to finalize" }
      ]);
      ctr.set(["200", "3000", "500"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        axG.setAttribute("opacity", ap(e, 0.06));
        sG.setAttribute("opacity", ap(e, 0.12));
        dG.setAttribute("opacity", ap(e, 0.26));
        oG.setAttribute("opacity", ap(e, 0.42));
        fG.setAttribute("opacity", ap(e, 0.6));
      }
      return { update: update };
    });

  /* ============ scene 2 — chunked causal + lookahead mask ============ */
  step("The mask lets output frame i attend to its own chunk, all past chunks, and two lookahead frames — never more.",
    "bounded future: that is what keeps it streaming",
    function (g) {
      var note = TX(g, 480, 112, "toy: 8 frames, chunk C=4, lookahead 2 — chunk 0 outputs may attend cols 0-5", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var X0 = 352, Y0 = 140, CS = 32, CW = 30, i, j;
      var chG = S("g", { opacity: 0 }, g);
      TX(chG, X0 + 2 * CS - 1, 132, "chunk 0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(chG, X0 + 6 * CS - 1, 132, "chunk 1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ownG = S("g", { opacity: 0 }, g);   /* rows 0-3, cols 0-3 */
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++)
        S("rect", { x: X0 + j * CS, y: Y0 + i * CS, width: CW, height: CW, rx: 4, fill: C.teal, opacity: 0.4 }, ownG);
      var ownB = S("g", { opacity: 0 }, g);   /* rows 4-7, cols 0-7 */
      for (i = 4; i < 8; i++) for (j = 0; j < 8; j++)
        S("rect", { x: X0 + j * CS, y: Y0 + i * CS, width: CW, height: CW, rx: 4, fill: C.teal, opacity: 0.4 }, ownB);
      var laG = S("g", { opacity: 0 }, g);    /* rows 0-3, cols 4-5 = lookahead */
      for (i = 0; i < 4; i++) for (j = 4; j < 6; j++)
        S("rect", { x: X0 + j * CS, y: Y0 + i * CS, width: CW, height: CW, rx: 4, fill: C.orange, opacity: 0.45 }, laG);
      var dashG = S("g", { opacity: 0 }, g);
      S("line", { x1: X0 + 4 * CS - 1, y1: Y0 - 4, x2: X0 + 4 * CS - 1, y2: Y0 + 8 * CS - 2, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, dashG);
      S("line", { x1: X0 - 4, y1: Y0 + 4 * CS - 1, x2: X0 + 8 * CS - 2, y2: Y0 + 4 * CS - 1, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, dashG);
      var lbG = S("g", { opacity: 0 }, g);
      for (i = 0; i < 8; i++) TX(lbG, X0 - 8, Y0 + i * CS + 20, "i=" + i, { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(lbG, X0, Y0 + 8 * CS + 16, "attended frame j →", { "font-size": 11.5, fill: C.dim, "text-anchor": "start" });
      var lgG = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 176, width: 12, height: 12, rx: 3, fill: C.teal, opacity: 0.4 }, lgG);
      TX(lgG, 678, 186, "own chunk + past", { "font-size": 12, fill: C.sub, "text-anchor": "start" });
      S("rect", { x: 660, y: 206, width: 12, height: 12, rx: 3, fill: C.orange, opacity: 0.45 }, lgG);
      TX(lgG, 678, 216, "+ lookahead (cols 4-5 in chunk 0)", { "font-size": 12, fill: C.sub, "text-anchor": "start" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "chunk C (frames)" },
        { x: 480, c: C.orange, label: "lookahead (frames)" },
        { x: 760, c: C.blue, label: "cols seen in chunk 0" }
      ]);
      ctr.set(["4", "2", "6"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        chG.setAttribute("opacity", ap(e, 0.08));
        ownG.setAttribute("opacity", ap(e, 0.14));
        ownB.setAttribute("opacity", ap(e, 0.3));
        laG.setAttribute("opacity", ap(e, 0.46));
        dashG.setAttribute("opacity", ap(e, 0.6));
        lbG.setAttribute("opacity", ap(e, 0.68));
        lgG.setAttribute("opacity", ap(e, 0.76));
      }
      return { update: update };
    });

  /* ============ scene 3 — KV cache keeps cost per chunk flat ============ */
  step("With a KV cache chunk 1 encodes only its 16 new frames; without one it re-encodes all 32 every chunk.",
    "cache turns quadratic history into constant work",
    function (g) {
      var note = TX(g, 480, 112, "toy: 32-frame utterance; chunk 1 covers frames 16-31", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var cG = S("g", { opacity: 0 }, g);
      TX(cG, 140, 152, "with cache", { "font-size": 14, fill: C.teal, "font-weight": 700, "text-anchor": "start" });
      S("rect", { x: 140, y: 164, width: 280, height: 26, rx: 5, fill: C.grey, opacity: 0.55 }, cG);
      TX(cG, 280, 181, "past 16 — from cache", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 420, y: 164, width: 280, height: 26, rx: 5, fill: C.teal, opacity: 0.5 }, cG);
      TX(cG, 560, 181, "new 16 — encode", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(cG, 708, 152, "cost: 16 frames", { "font-size": 12.5, fill: C.teal, "text-anchor": "end" });
      var boxG = S("g", { opacity: 0 }, g);
      S("rect", { x: 200, y: 214, width: 130, height: 34, rx: 8, fill: C.blue, opacity: 0.12, stroke: C.blue, "stroke-width": 1.5 }, boxG);
      TX(boxG, 265, 236, "KV cache", { "font-size": 13, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      makeArrow(boxG, C.blue, 2).set(265, 214, 275, 194);
      var nG = S("g", { opacity: 0 }, g);
      TX(nG, 140, 288, "no cache", { "font-size": 14, fill: C.red, "font-weight": 700, "text-anchor": "start" });
      S("rect", { x: 140, y: 300, width: 560, height: 26, rx: 5, fill: C.red, opacity: 0.45 }, nG);
      TX(nG, 420, 317, "re-encode all 32 frames", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(nG, 708, 288, "cost: 32 frames", { "font-size": 12.5, fill: C.red, "text-anchor": "end" });
      var tk = TX(g, 480, 372, "cache makes per-chunk cost constant: O(1) new frames, not O(n) history", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "new frames per chunk" },
        { x: 480, c: C.blue, label: "past frames recomputed" },
        { x: 760, c: C.purple, label: "per-chunk cost with cache" }
      ]);
      ctr.set(["16", "0", "O(1)"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        cG.setAttribute("opacity", ap(e, 0.1));
        boxG.setAttribute("opacity", ap(e, 0.26));
        nG.setAttribute("opacity", ap(e, 0.44));
        tk.setAttribute("opacity", ap(e, 0.62));
      }
      return { update: update };
    });

  /* ============ scene 4 — stable partials, append-only ============ */
  step("Streaming partials only grow: 'I', 'I read', 'I read the', 'I read the book' — an offline rescorer may rewrite earlier words.",
    "monotonic text is the streaming contract",
    function (g) {
      var note = TX(g, 480, 112, "toy utterance: \"I read the book\"; one partial per chunk", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var rows = ["I", "I read", "I read the", "I read the book"];
      var wdt = [10, 52, 86, 126];
      var rGs = [], i;
      for (i = 0; i < 4; i++) {
        var y = 160 + i * 40;
        var rg = S("g", { opacity: 0 }, g);
        TX(rg, 150, y + 5, "chunk " + i, { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        TX(rg, 210, y, rows[i], { "font-size": 15, fill: C.ink, "text-anchor": "start", "font-weight": 600 });
        S("line", { x1: 210, y1: y + 7, x2: 210 + wdt[i], y2: y + 7, stroke: C.teal, "stroke-width": 2.5 }, rg);
        rGs.push(rg);
      }
      var dvG = S("g", { opacity: 0 }, g);
      S("line", { x1: 490, y1: 140, x2: 490, y2: 300, stroke: C.line, "stroke-width": 1.5 }, dvG);
      var arG = S("g", { opacity: 0 }, g);
      makeArrow(arG, C.teal, 2).set(360, 168, 360, 288);
      TX(arG, 372, 232, "append-only", { "font-size": 13, fill: C.teal, "text-anchor": "start" });
      var ofG = S("g", { opacity: 0 }, g);
      TX(ofG, 530, 165, "offline:", { "font-size": 13, fill: C.grey, "text-anchor": "start", "font-weight": 700 });
      TX(ofG, 530, 200, "I read the book", { "font-size": 15, fill: C.blue, "text-anchor": "start" });
      TX(ofG, 530, 240, "I red the book", { "font-size": 15, fill: C.red, "text-anchor": "start" });
      S("line", { x1: 547, y1: 234, x2: 581, y2: 234, stroke: C.red, "stroke-width": 2 }, ofG);
      TX(ofG, 530, 272, "rescore rewrites 'read' → 'red'", { "font-size": 12.5, fill: C.red, "text-anchor": "start" });
      var tk = TX(g, 480, 340, "streaming promises monotonic text: what left the screen never changes", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "partials emitted" },
        { x: 480, c: C.blue, label: "retractions in streaming" },
        { x: 760, c: C.purple, label: "prefix stability" }
      ]);
      ctr.set(["4", "0", "100%"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        dvG.setAttribute("opacity", ap(e, 0.08));
        for (i = 0; i < 4; i++) rGs[i].setAttribute("opacity", ap(e, 0.12 + i * 0.11));
        arG.setAttribute("opacity", ap(e, 0.56));
        ofG.setAttribute("opacity", ap(e, 0.66));
        tk.setAttribute("opacity", ap(e, 0.78));
      }
      return { update: update };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Streaming ASR: talk now, text now", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: 300 frames, chunk 16 + lookahead 4; first partial 200 ms; mask admits +2 frames.", { "font-size": 17, fill: C.sub });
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