/* Data augmentation — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-data-augmentation.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* 3x3 pixel grid helper: values v[9] at top-left (cx, cy), cell size s */
  function drawGrid(g, v, cx, cy, s, opts) {
    opts = opts || {};
    var grp = S("g", {}, g), i, cols = opts.cols || 3;
    for (i = 0; i < v.length; i++) {
      var r = Math.floor(i / cols), c = i % cols;
      var dead = opts.dead && opts.dead.indexOf(i) >= 0;
      S("rect", {
        x: cx + c * s, y: cy + r * s, width: s - 3, height: s - 3, rx: 6,
        fill: dead ? "#1a2129" : (opts.fill || "#151b22"),
        stroke: dead ? C.line : (opts.stroke || C.grey), "stroke-width": 2
      }, grp);
      TX(grp, cx + c * s + (s - 3) / 2, cy + r * s + s * 0.62, String(v[i]), {
        "font-size": s * (opts.fs || 0.42), "font-weight": 700,
        fill: dead ? C.dim : (opts.ink || C.ink), "text-anchor": "middle"
      });
    }
    return grp;
  }

  /* ============ scene 1 — flip: a free new example ============ */
  step("Flip: mirror the image. The pixels move, the label does not — one example became two.",
    "x = 1..9 mirrored column-wise → same cat, second training example, zero labelling cost",
    function (g) {
      TX(g, 250, 150, "original x", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 710, 150, "flipped x̃", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      drawGrid(g, [1, 2, 3, 4, 5, 6, 7, 8, 9], 158, 170, 62, {});
      drawGrid(g, [3, 2, 1, 6, 5, 4, 9, 8, 7], 618, 170, 62, { stroke: C.teal, ink: C.teal });
      var arrow = S("line", { x1: 380, y1: 265, x2: 580, y2: 265, stroke: C.orange, "stroke-width": 4, opacity: 0 }, g);
      var alab = TX(g, 480, 245, "flip  ⇄", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 366, width: 300, height: 36, rx: 18, fill: "#12241e", stroke: C.teal, "stroke-width": 2 }, chip);
      TX(chip, 480, 390, "label: cat — unchanged", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "training images" },
        { x: 480, c: C.teal, label: "labels needed" },
        { x: 780, c: C.orange, label: "labelling cost" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          arrow.setAttribute("opacity", clamp(e * 2.5 - 0.6, 0, 1));
          alab.setAttribute("opacity", clamp(e * 2.5 - 0.6, 0, 1));
          chip.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          ctr.set([e > 0.4 ? "1 → 2" : "…", e > 0.7 ? "0 new" : "…", e > 0.9 ? "$0" : "…"]);
        }
      };
    });

  /* ============ scene 2 — crop and cutout ============ */
  step("Crop keeps a random window; cutout blanks a random square. Both hide parts, forcing robustness.",
    "crop: top-left 2×2 of x → [1 2 / 4 5] · cutout: centre pixel 5 → 0 · labels untouched",
    function (g) {
      TX(g, 250, 140, "random crop", { "font-size": 17, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      drawGrid(g, [1, 2, 3, 4, 5, 6, 7, 8, 9], 158, 158, 52, {});
      var dash = S("rect", {
        x: 155, y: 155, width: 107, height: 107, rx: 8, fill: "none",
        stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 5", opacity: 0
      }, g);
      var ar1 = S("line", { x1: 330, y1: 230, x2: 420, y2: 230, stroke: C.blue, "stroke-width": 3, opacity: 0 }, g);
      drawGrid(g, [1, 2, 4, 5], 430, 180, 52, { stroke: C.blue, ink: C.blue, cols: 2 });
      TX(g, 482, 310, "resize back up", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      TX(g, 730, 140, "cutout (centre blanked)", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      drawGrid(g, [1, 2, 3, 4, 0, 6, 7, 8, 9], 638, 158, 52, { dead: [4], stroke: C.red });
      var note = TX(g, 480, 388, "the model can no longer cheat with one patch or one corner", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "crop keeps" },
        { x: 480, c: C.red, label: "pixels erased" },
        { x: 780, c: C.ink, label: "labels needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          dash.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          ar1.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set([e > 0.5 ? "4 / 9 px" : "…", e > 0.7 ? "1" : "…", e > 0.9 ? "0 new" : "…"]);
        }
      };
    });

  /* ============ scene 3 — color jitter ============ */
  step("Color jitter: rescale and shift every pixel — the object stays, the lighting changes.",
    "x̃ = 0.5·x + 10 · e.g. 5 → 12.5, 9 → 14.5 · random (α, β) each epoch",
    function (g) {
      TX(g, 220, 150, "x", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      drawGrid(g, [1, 2, 3, 4, 5, 6, 7, 8, 9], 128, 168, 52, {});
      var arrow = S("line", { x1: 330, y1: 245, x2: 470, y2: 245, stroke: C.purple, "stroke-width": 4, opacity: 0 }, g);
      var op = TX(g, 400, 220, "0.5·x + 10", { "font-size": 21, "font-weight": 800, fill: C.purple, "text-anchor": "middle", opacity: 0 });
      TX(g, 606, 150, "x̃ = α x + β", { "font-size": 18, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      drawGrid(g, [10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5], 510, 168, 64, { stroke: C.purple, ink: C.purple, fs: 0.3 });
      var ex = TX(g, 480, 392, "one pixel:  5 → 0.5 · 5 + 10 = 12.5", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "contrast α" },
        { x: 480, c: C.orange, label: "brightness β" },
        { x: 780, c: C.teal, label: "pixel 5 becomes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          arrow.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          op.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          ex.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set([e > 0.4 ? "0.5" : "…", e > 0.65 ? "+10" : "…", e > 0.9 ? "12.5" : "…"]);
        }
      };
    });

  /* ============ scene 4 — Mixup ============ */
  step("Mixup: draw a straight line between two samples in input space — and carry the labels along.",
    "x̃ = 0.4·[1, 2] + 0.6·[3, 4] = [2.2, 3.2] · ỹ = 0.4·0.6 + 0.6·0.3 = 0.42",
    function (g) {
      /* axis: 0..1 mapped to x 240..720, two source rows and blend row */
      function px(v) { return 220 + v * 80; }
      var rows = [
        { y: 180, lab: "cat xᵢ = [1, 2]", labv: 0.6, col: C.teal, vals: [1, 2] },
        { y: 250, lab: "dog xⱼ = [3, 4]", labv: 0.3, col: C.orange, vals: [3, 4] },
        { y: 320, lab: "mix  x̃ = [2.2, 3.2]", labv: 0.42, col: C.purple, vals: [2.2, 3.2] }
      ];
      var groups = rows.map(function (r) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 195, r.y + 24, r.lab, { "font-size": 16, "font-weight": 700, fill: r.col, "text-anchor": "end" });
        /* label bar: width proportional to labv, aligned with the circles */
        S("rect", { x: 580, y: r.y + 10, width: 140, height: 16, rx: 8, fill: "#151b22", stroke: C.grey }, grp);
        S("rect", { x: 580, y: r.y + 10, width: Math.min(140, 140 * r.labv / 0.7), height: 16, rx: 8, fill: r.col, opacity: 0.85 }, grp);
        TX(grp, 732, r.y + 23, "y = " + r.labv, { "font-size": 15, fill: C.sub });
        r.vals.forEach(function (v, k) {
          S("circle", { cx: px(v), cy: r.y + 18, r: 11, fill: r.col }, grp);
          if (r.y !== 320) TX(grp, px(v), r.y + 48, String(v), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        });
        return grp;
      });
      /* mixing lines from sources to blend */
      var l1 = S("line", { x1: px(1), y1: 205, x2: px(2.2), y2: 330, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var l2 = S("line", { x1: px(3), y1: 275, x2: px(2.2), y2: 330, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var lam = TX(g, 480, 132, "λ = 0.4  (random per batch)", { "font-size": 17, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var s4cap = TX(g, 480, 394, "soft label ỹ = 0.42 sits between classes — the boundary gets smooth", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "mix weight λ" },
        { x: 480, c: C.teal, label: "blended input x̃" },
        { x: 780, c: C.orange, label: "soft label ỹ" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          groups[0].setAttribute("opacity", clamp(e * 5, 0, 1));
          groups[1].setAttribute("opacity", clamp(e * 5 - 1, 0, 1));
          l1.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          groups[2].setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          s4cap.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set([e > 0.4 ? "0.4" : "…", e > 0.7 ? "[2.2, 3.2]" : "…", e > 0.9 ? "0.42" : "…"]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Data augmentation: free training examples", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Altered copies, same labels — the model learns invariances instead of memorising pixels.", { "font-size": 17, fill: C.sub });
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