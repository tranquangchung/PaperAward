/* Cross-entropy loss — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-image-generation-metrics.js.
 * Usage: <script src="assets/anim/f-cross-entropy.js"></script>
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

  /* ============ scene 1 — three probabilities, one true bar ============ */
  step("Three probabilities on the board; the loss reads only the true bar.",
    "bar height is the probability softmax handed out",
    function (g) {
      var note = TX(g, 480, 112, "bar height = the probability softmax handed out; the truth is bar A", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bG = S("g", { opacity: 0 }, g);
      S("line", { x1: 170, y1: 360, x2: 830, y2: 360, stroke: C.line, "stroke-width": 2 }, bG);
      var bars = [
        S("rect", { x: 210, y: 360, width: 90, height: 0, rx: 4, fill: C.teal }, bG),
        S("rect", { x: 435, y: 360, width: 90, height: 0, rx: 4, fill: C.grey }, bG),
        S("rect", { x: 660, y: 360, width: 90, height: 0, rx: 4, fill: C.grey }, bG)
      ];
      var targets = [182, 52, 26];
      var cx = [255, 480, 705];
      var i;
      for (i = 0; i < 3; i++) {
        TX(bG, cx[i], 388, "ABC".charAt(i), { "font-size": 16, fill: i === 0 ? C.teal : C.dim, "text-anchor": "middle" });
      }
      var tG = S("g", { opacity: 0 }, g);
      TX(tG, 255, 158, "true class", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 255, y1: 166, x2: 255, y2: 174, stroke: C.teal, "stroke-width": 2 }, tG);
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "p given to the truth" },
        { x: 500, c: C.purple, label: "loss = -ln p" },
        { x: 760, c: C.orange, label: "classes competing" }
      ]);
      ctr.set(["0.70", "0.357", "3"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        var gr = ease(ap(e, 0.12));
        bG.setAttribute("opacity", gr);
        for (var i = 0; i < 3; i++) {
          bars[i].setAttribute("height", targets[i] * gr);
          bars[i].setAttribute("y", 360 - targets[i] * gr);
        }
        tG.setAttribute("opacity", ap(e, 0.5));
      }
      return { update: update };
    });

  /* ============ scene 2 — the log curve ============ */
  step("The log curve turns small probabilities into enormous losses.",
    "halving p always adds the same constant to the loss",
    function (g) {
      var note = TX(g, 480, 112, "the log curve: as p shrinks, the loss climbs without bound", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var aG = S("g", { opacity: 0 }, g);
      S("line", { x1: 140, y1: 360, x2: 700, y2: 360, stroke: C.line, "stroke-width": 2 }, aG);
      S("line", { x1: 140, y1: 360, x2: 140, y2: 140, stroke: C.line, "stroke-width": 2 }, aG);
      TX(aG, 420, 392, "p given to the truth", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(aG, 128, 150, "loss", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var cG = S("g", { opacity: 0 }, g);
      var pts = [], i;
      for (i = 0; i <= 60; i++) {
        var p = Math.pow(10, -3 + 3 * i / 60);
        var x = 140 + 560 * p;
        var y = 360 - 220 * (-Math.log(p)) / 7;
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      S("path", { d: "M" + pts.join(" L"), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, cG);
      var dG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 532, cy: 348.8, r: 6, fill: C.teal }, dG);
      S("circle", { cx: 196, cy: 287.6, r: 6, fill: C.orange }, dG);
      S("circle", { cx: 141, cy: 143, r: 6, fill: C.red }, dG);
      var lG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 570, cy: 150, r: 5, fill: C.teal }, lG);
      TX(lG, 584, 155, "confident & right", { "font-size": 14, fill: C.sub });
      S("circle", { cx: 570, cy: 180, r: 5, fill: C.orange }, lG);
      TX(lG, 584, 185, "shrug", { "font-size": 14, fill: C.sub });
      S("circle", { cx: 570, cy: 210, r: 5, fill: C.red }, lG);
      TX(lG, 584, 215, "confident & wrong", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "loss if p was 0.10" },
        { x: 500, c: C.red, label: "loss if p was 0.001" },
        { x: 760, c: C.blue, label: "added by every halving" }
      ]);
      ctr.set(["2.303", "6.9", "0.69"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        aG.setAttribute("opacity", ap(e, 0.12));
        cG.setAttribute("opacity", ap(e, 0.3));
        dG.setAttribute("opacity", ap(e, 0.55));
        lG.setAttribute("opacity", ap(e, 0.7));
      }
      return { update: update };
    });

  /* ============ scene 3 — the gradient is prediction minus target ============ */
  step("Softmax plus cross-entropy: gradients are prediction minus target.",
    "the true logit is pushed up, the wrong ones down",
    function (g) {
      var note = TX(g, 480, 112, "after softmax, the gradient of the loss is just prediction minus target", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var zG = S("g", { opacity: 0 }, g);
      S("line", { x1: 180, y1: 250, x2: 780, y2: 250, stroke: C.dim, "stroke-width": 2 }, zG);
      TX(zG, 185, 234, "gradient = pred - target", { "font-size": 14, fill: C.sub });
      var gG = S("g", { opacity: 0 }, g);
      S("rect", { x: 265, y: 250, width: 70, height: 36, rx: 4, fill: C.teal }, gG);
      S("rect", { x: 445, y: 226, width: 70, height: 24, rx: 4, fill: C.orange }, gG);
      S("rect", { x: 625, y: 238, width: 70, height: 12, rx: 4, fill: C.orange }, gG);
      TX(gG, 300, 330, "A (true)", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(gG, 480, 330, "B", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(gG, 660, 330, "C", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(gG, 300, 356, "logit pushed up", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(gG, 480, 356, "pushed down", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(gG, 660, 356, "pushed down", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "push on A (up)" },
        { x: 500, c: C.orange, label: "push on B (down)" },
        { x: 760, c: C.purple, label: "push on C (down)" }
      ]);
      ctr.set(["-0.3", "+0.2", "+0.1"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        zG.setAttribute("opacity", ap(e, 0.14));
        gG.setAttribute("opacity", ap(e, 0.3));
      }
      return { update: update };
    });

  /* ============ scene 4 — binary cross-entropy, label by label ============ */
  step("Binary cross-entropy scores every label on its own sigmoid.",
    "no competition between labels: three sigmoids, three penalties",
    function (g) {
      var note = TX(g, 480, 112, "multi-label truth: every label gets its own sigmoid and its own penalty", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var rows = [
        { y: 170, name: "label A", p: 450, fill: C.teal, truth: "truth 1", verdict: "ok", vc: C.teal },
        { y: 240, name: "label B", p: 200, fill: C.red, truth: "truth 0", verdict: "miss", vc: C.red },
        { y: 310, name: "label C", p: 400, fill: C.teal, truth: "truth 1", verdict: "ok", vc: C.teal }
      ];
      var groups = [], i;
      for (i = 0; i < rows.length; i++) {
        (function (r) {
          var rG = S("g", { opacity: 0 }, g);
          TX(rG, 170, r.y + 5, r.name, { "font-size": 15, fill: C.sub });
          S("rect", { x: 260, y: r.y - 3, width: 500, height: 6, rx: 3, fill: C.line }, rG);
          S("rect", { x: 260, y: r.y - 3, width: r.p, height: 6, rx: 3, fill: r.fill }, rG);
          TX(rG, 775, r.y + 5, r.truth, { "font-size": 14, fill: C.sub });
          TX(rG, 860, r.y + 5, r.verdict, { "font-size": 14, fill: r.vc });
          groups.push(rG);
        })(rows[i]);
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.purple, label: "total BCE over labels" },
        { x: 500, c: C.red, label: "cost of the single miss" },
        { x: 760, c: C.teal, label: "independent sigmoids" }
      ]);
      ctr.set(["0.839", "0.511", "3"]);
      function update(e) {
        note.setAttribute("opacity", ap(e, 0.02));
        groups[0].setAttribute("opacity", ap(e, 0.16));
        groups[1].setAttribute("opacity", ap(e, 0.32));
        groups[2].setAttribute("opacity", ap(e, 0.48));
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
    TX(svg, 40, 54, "Cross-entropy: the price of surprise", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: probs [0.7, 0.2, 0.1], truth A: loss -ln(0.7) = 0.357; BCE over 3 labels totals 0.839.", { "font-size": 17, fill: C.sub });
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