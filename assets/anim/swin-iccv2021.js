/* swin-iccv2021 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTswin-iccv2021.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

    /* ============ scene 1 — patch split ============ */
  step("A 224×224 image becomes 56×56 tokens of 4×4 pixels, projected to C dims.",
    "4×4 patches → 48-d raw tokens → linear embed to C = 96 (Swin-T); 3,136 tokens",
    function (g) {
      S("rect", { x: 50, y: 160, width: 150, height: 150, rx: 6, fill: "#1a222c", stroke: C.line }, g);
      var i;
      for (i = 1; i < 4; i++) {
        S("line", { x1: 50 + i * 37.5, y1: 160, x2: 50 + i * 37.5, y2: 310, stroke: C.dim, "stroke-width": 1 }, g);
        S("line", { x1: 50, y1: 160 + i * 37.5, x2: 200, y2: 160 + i * 37.5, stroke: C.dim, "stroke-width": 1 }, g);
      }
      TX(g, 125, 335, "224×224 image", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M205 235 L245 235 M237 229 L247 235 L237 241", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var t1 = [];
      for (i = 0; i < 196; i++)
        t1.push(S("rect", { x: 255 + (i % 14) * 8, y: 165 + Math.floor(i / 14) * 8, width: 7, height: 7, rx: 1, fill: C.teal, opacity: 0 }, g));
      TX(g, 311, 335, "56×56 = 3,136 tokens", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M375 235 L415 235 M407 229 L417 235 L407 241", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var t2 = [];
      for (i = 0; i < 196; i++)
        t2.push(S("rect", { x: 425 + (i % 14) * 8, y: 165 + Math.floor(i / 14) * 8, width: 7, height: 7, rx: 1, fill: C.blue, opacity: 0 }, g));
      TX(g, 481, 335, "linear embed → C = 96", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "patch size" },
        { x: 480, c: C.teal, label: "tokens at stage 1" },
        { x: 780, c: C.blue, label: "token dim C (Swin-T)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 196; i++) {
            t1[i].setAttribute("opacity", clamp(e * 2.4 * 196 - i, 0, 1));
            t2[i].setAttribute("opacity", clamp(e * 2.4 * 196 - 40 - i, 0, 1));
          }
          ctr.set(["4×4", fmt(3136), "96"]);
        }
      };
    });

  /* ============ scene 2 — window attention ============ */
  step("Attention only inside each 7×7 window — cost grows linearly with pixels.",
    "W-MSA: M = 7 windows, 49 tokens attend to window-mates only; cost 2M²hwC vs ViT's 2(hw)²C",
    function (g) {
      var i;
      for (i = 0; i < 196; i++)
        S("rect", { x: 60 + (i % 14) * 10, y: 150 + Math.floor(i / 14) * 10, width: 9, height: 9, rx: 1, fill: C.teal, opacity: 0.5 }, g);
      for (i = 0; i <= 2; i++) {
        S("line", { x1: 60 + i * 70, y1: 150, x2: 60 + i * 70, y2: 290, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
        S("line", { x1: 60, y1: 150 + i * 70, x2: 200, y2: 150 + i * 70, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      }
      S("rect", { x: 60, y: 150, width: 70, height: 70, fill: C.orange, opacity: 0.15 }, g);
      var arrows = [];
      for (i = 0; i < 8; i++) {
        var ax = 66 + (i % 4) * 16, ay = 156 + Math.floor(i / 4) * 40;
        arrows.push(S("path", { d: "M" + ax + " " + ay + " L95 185", stroke: C.orange, "stroke-width": 1.4, fill: "none" }, g));
      }
      TX(g, 130, 320, "one 7×7 window", { "font-size": 15, fill: C.dim });
      TX(g, 300, 170, "inside a window:", { "font-size": 17, fill: C.sub });
      TX(g, 300, 205, "49 tokens attend to 49 tokens", { "font-size": 17, fill: C.ink });
      TX(g, 300, 245, "cost  2·M²·hw·C   → linear in pixels", { "font-size": 17, fill: C.teal });
      TX(g, 300, 285, "ViT global:  2·(hw)²·C  → quadratic", { "font-size": 17, fill: C.red });
      TX(g, 300, 330, "windows never talk to each other… yet", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "window size M" },
        { x: 480, c: C.teal, label: "tokens per window" },
        { x: 780, c: C.blue, label: "head dim d" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp(e * 9 - i, 0, 1));
          ctr.set([fmt(7), fmt(49), fmt(32)]);
        }
      };
    });

  /* ============ scene 3 — shifted windows ============ */
  step("Every other layer shifts the partition by (3,3) — windows straddle old borders.",
    "SW-MSA: cyclic shift by ⌊M/2⌋ = 3 reconnects neighbours; masked attention keeps sub-windows apart",
    function (g) {
      var i;
      for (i = 0; i < 196; i++)
        S("rect", { x: 60 + (i % 14) * 10, y: 150 + Math.floor(i / 14) * 10, width: 9, height: 9, rx: 1, fill: C.teal, opacity: 0.35 }, g);
      for (i = 0; i <= 2; i++) {
        S("line", { x1: 60 + i * 70, y1: 150, x2: 60 + i * 70, y2: 290, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
        S("line", { x1: 60, y1: 150 + i * 70, x2: 200, y2: 150 + i * 70, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      }
      TX(g, 130, 320, "old window borders (dashed)", { "font-size": 15, fill: C.dim });
      var sw = S("rect", { x: 90, y: 180, width: 70, height: 70, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var swf = S("rect", { x: 90, y: 180, width: 70, height: 70, fill: C.orange, opacity: 0 }, g);
      TX(g, 215, 195, "shifted window straddles", { "font-size": 16, fill: C.orange });
      TX(g, 215, 219, "four old windows at once", { "font-size": 16, fill: C.orange });
      S("path", { d: "M206 160 L206 275 M200 267 L206 277 L212 267", stroke: C.blue, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 215, 262, "cyclic shift (3,3): top rows", { "font-size": 15, fill: C.blue });
      TX(g, 215, 284, "wrap to the bottom", { "font-size": 15, fill: C.blue });
      TX(g, 560, 170, "the cheap trick:", { "font-size": 17, fill: C.sub });
      TX(g, 560, 205, "shift features, not the network", { "font-size": 17, fill: C.ink });
      TX(g, 560, 245, "mask attention between", { "font-size": 16, fill: C.dim });
      TX(g, 560, 270, "non-adjacent sub-windows", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "shift (⌊M/2⌋, ⌊M/2⌋)" },
        { x: 480, c: C.blue, label: "old windows reconnecting" },
        { x: 780, c: C.teal, label: "layers per stage (Swin-T)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          swf.setAttribute("opacity", 0.15 * e);
          sw.setAttribute("opacity", clamp(e * 2, 0, 1));
          ctr.set(["(3, 3)", fmt(4), fmt(2)]);
        }
      };
    });

  /* ============ scene 4 — patch merging ============ */
  step("Between stages, 2×2 tokens merge: half the resolution, double the channels.",
    "patch merging: concat 2×2 → 4C, project → 2C; 56×56 → 28×28 tokens, C 96 → 192 → 384 → 768",
    function (g) {
      var i;
      var sq = [];
      for (i = 0; i < 4; i++)
        sq.push(S("rect", { x: 70 + (i % 2) * 40, y: 170 + Math.floor(i / 2) * 40, width: 36, height: 36, rx: 4, fill: C.teal, opacity: 0 }, g));
      S("path", { d: "M160 230 L200 230 M192 224 L202 230 L192 236", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var big = S("rect", { x: 210, y: 190, width: 80, height: 80, rx: 6, fill: C.purple, opacity: 0 }, g);
      TX(g, 250, 300, "concat 2×2 → 4C", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M300 230 L340 230 M332 224 L342 230 L332 236", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var merged = [];
      for (i = 0; i < 49; i++)
        merged.push(S("rect", { x: 350 + (i % 7) * 14, y: 170 + Math.floor(i / 7) * 14, width: 12, height: 12, rx: 2, fill: C.purple, opacity: 0 }, g));
      TX(g, 400, 285, "28×28 tokens · 2C = 192", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var stages = [["H/4", "96", "56×56"], ["H/8", "192", "28×28"], ["H/16", "384", "14×14"], ["H/32", "768", "7×7"]];
      for (i = 0; i < 4; i++) {
        TX(g, 560, 170 + i * 52, stages[i][0], { "font-size": 17, fill: C.sub });
        TX(g, 660, 170 + i * 52, "C = " + stages[i][1], { "font-size": 17, fill: C.purple });
        TX(g, 800, 170 + i * 52, stages[i][2], { "font-size": 17, fill: C.dim });
      }
      TX(g, 560, 380, "the pyramid dense prediction tasks expect", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "tokens merged" },
        { x: 480, c: C.purple, label: "next-stage dim" },
        { x: 780, c: C.blue, label: "resolution" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) sq[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
          big.setAttribute("opacity", clamp(e * 5 - 4, 0, 1));
          for (i = 0; i < 49; i++) merged[i].setAttribute("opacity", clamp(e * 53 - 5 - i, 0, 1) * 0.9);
          ctr.set(["2×2", "192", "28×28"]);
        }
      };
    });

  /* ============ scene 5 — results ============ */
  step("Cascade Mask R-CNN: Swin beats same-size CNNs and DeiT at better speed (COCO box AP).",
    "COCO val2017 box AP: Swin-T 50.5 @ 15.3 FPS vs ResNet-50 46.3; Swin-B 51.9",
    function (g) {
      var rows = [
        ["ResNet-50", 46.3, C.grey], ["DeiT-S", 48.0, C.grey], ["ResNeXt-101", 48.3, C.grey],
        ["Swin-T", 50.5, C.teal], ["Swin-S", 51.8, C.teal], ["Swin-B", 51.9, C.orange]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 152 + i * 42, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 250, y: 138 + i * 42, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 260, 154 + i * 42, rows[i][1].toFixed(1), { "font-size": 17, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 40, 400, "box AP, COCO val2017 — Cascade Mask R-CNN backbones", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "best box AP (Swin-B)" },
        { x: 480, c: C.teal, label: "Swin-T box AP" },
        { x: 780, c: C.blue, label: "Swin-T FPS" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var w = (rows[i][1] - 44) * 26 * clamp(e * 7 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 260 + w);
            labs[i].setAttribute("opacity", clamp(e * 7 - i - 0.4, 0, 1));
          }
          ctr.set(["51.9", "50.5", "15.3"]);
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
    TX(svg, 40, 54, "How the Swin Transformer sees", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Attention inside 7\u00d77 windows, shifted every other layer \u2014 linear cost, hierarchical features.", { "font-size": 17, fill: C.sub });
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