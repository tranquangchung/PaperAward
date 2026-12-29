(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, "font-size": 16, fill: "#9aa8b6", "font-family": "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif" };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- Scene 1: six separate spaces ---------- */
  step(
    "Today, each modality pair needs its own trained space: image-text, video-audio. Depth, thermal and IMU have no space that talks to text.",
    "Pairwise training covers only the pairs you collected.",
    function (svg) {
      var mods = [
        { n: "Image", c: C.blue }, { n: "Text", c: C.teal }, { n: "Audio", c: C.orange },
        { n: "Depth", c: C.purple }, { n: "Thermal", c: C.red }, { n: "IMU", c: C.grey }
      ];
      var pos = [[130, 190], [360, 150], [600, 190], [220, 330], [480, 340], [730, 320]];
      var nodes = mods.map(function (m, i) {
        var g = S("g", {}, svg);
        S("circle", { cx: pos[i][0], cy: pos[i][1], r: 34, fill: "none", stroke: m.c, "stroke-width": 2 }, g);
        TX(g, pos[i][0], pos[i][1] + 5, m.n, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        return g;
      });
      var cap = TX(svg, 70, 430, "Six spaces, no shared vocabulary - text cannot ask a question about depth.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t * 1.4);
          cap.setAttribute("opacity", e);
          nodes.forEach(function (g, i) {
            g.setAttribute("opacity", ease(t * 2 - i * 0.12));
          });
        }
      };
    }
  );

  /* ---------- Scene 2: bind everything to images ---------- */
  step(
    "ImageBind picks images as the hub. Every sensor is contrastively aligned to images only: Audioset, SUN RGB-D, LLVIP, Ego4D - plus frozen OpenCLIP text.",
    "Data where images co-occur with sensors is everywhere.",
    function (svg) {
      var hub = [480, 250];
      var spokes = [
        { n: "Text", l: "OpenCLIP (frozen)", c: C.teal, p: [200, 160] },
        { n: "Audio", l: "Audioset video-audio", c: C.orange, p: [760, 160] },
        { n: "Depth", l: "SUN RGB-D x50", c: C.purple, p: [180, 340] },
        { n: "Thermal", l: "LLVIP x50", c: C.red, p: [480, 400] },
        { n: "IMU", l: "Ego4D video-IMU", c: C.blue, p: [780, 340] }
      ];
      var lines = spokes.map(function (s) {
        return S("line", { x1: hub[0], y1: hub[1], x2: s.p[0], y2: s.p[1], stroke: s.c, "stroke-width": 2, "stroke-dasharray": "6 5" }, svg);
      });
      var labs = spokes.map(function (s, i) {
        var g = S("g", { opacity: 0 }, svg);
        S("circle", { cx: s.p[0], cy: s.p[1], r: 26, fill: C.bg, stroke: s.c, "stroke-width": 2 }, g);
        TX(g, s.p[0], s.p[1] + 5, s.n, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, s.p[0], s.p[1] + 48, s.l, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        return g;
      });
      var hg = S("g", {}, svg);
      S("circle", { cx: hub[0], cy: hub[1], r: 40, fill: C.bg, stroke: C.blue, "stroke-width": 3 }, hg);
      TX(hg, hub[0], hub[1] + 5, "Image", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(hg, hub[0], hub[1] + 66, "frozen ViT-H hub", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          lines.forEach(function (ln, i) {
            ln.setAttribute("opacity", ease(t * 2.2 - i * 0.25));
          });
          labs.forEach(function (g, i) {
            g.setAttribute("opacity", ease(t * 2.2 - 0.4 - i * 0.25));
          });
        }
      };
    }
  );

  /* ---------- Scene 3: contrastive training ---------- */
  step(
    "Per step: frozen OpenCLIP embeds the image; a trained encoder embeds the sensor; a linear head projects both; InfoNCE at fixed temperature pulls the pair together.",
    "Loss is symmetrized: both sides anchor against the other.",
    function (svg) {
      function box(x, y, w, h, col, label, sub) {
        var g = S("g", { opacity: 0 }, svg);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.bg, stroke: col, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + h / 2 - 2, label, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (sub) TX(g, x + w / 2, y + h / 2 + 18, sub, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        return g;
      }
      function arrow(x1, y1, x2, y2) {
        var a = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: C.dim, "stroke-width": 2 }, svg);
        return { el: a, x2: x2, y2: y2,
          set: function (e) { a.setAttribute("x2", x1 + (x2 - x1) * e); a.setAttribute("y2", y1 + (y2 - y1) * e); } };
      }
      var bImg = box(70, 140, 190, 62, C.blue, "Image", "frozen ViT-H, 630M");
      var bAud = box(70, 250, 190, 62, C.orange, "Sensor clip", "mel / depth / IMU encoder");
      var bLin = box(330, 140, 150, 62, C.grey, "Linear head", "beats MLP head");
      var bLin2 = box(330, 250, 150, 62, C.grey, "Linear head", "");
      var bLoss = box(560, 195, 220, 62, C.teal, "InfoNCE", "fixed tau, symmetrized");
      var a1 = arrow(260, 171, 330, 171), a2 = arrow(260, 281, 330, 281);
      var a3 = arrow(480, 171, 560, 210), a4 = arrow(480, 281, 560, 242);
      var neg = TX(svg, 560, 310, "negatives = all other batch items", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note = TX(svg, 70, 380, "Batch 2048 was the sweet spot; depth/IMU prefer higher tau, audio lower.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          bImg.setAttribute("opacity", ease(t * 4));
          bAud.setAttribute("opacity", ease(t * 4 - 0.5));
          bLin.setAttribute("opacity", ease(t * 3 - 0.8));
          bLin2.setAttribute("opacity", ease(t * 3 - 0.8));
          bLoss.setAttribute("opacity", ease(t * 3 - 1.4));
          var e = ease(t * 2 - 0.6); a1.set(e); a2.set(e);
          var e2 = ease(t * 2 - 1.2); a3.set(e2); a4.set(e2);
          neg.setAttribute("opacity", ease(t * 2 - 1.6));
          note.setAttribute("opacity", ease(t * 2 - 1.8));
        }
      };
    }
  );

  /* ---------- Scene 4: emergent alignment ---------- */
  step(
    "Text and audio were never paired, yet both bind to the image hub - so they align with each other for free. That is the emergent property.",
    "Transitivity of similarity: A near hub, B near hub, so A near B.",
    function (svg) {
      var hub = [480, 260];
      var pts = [
        { n: "Text", c: C.teal, p: [230, 170] },
        { n: "Image", c: C.blue, p: [480, 260] },
        { n: "Audio", c: C.orange, p: [730, 170] },
        { n: "Depth", c: C.purple, p: [300, 380] },
        { n: "IMU", c: C.grey, p: [660, 380] }
      ];
      pts.forEach(function (m) {
        var g = S("g", {}, svg);
        S("circle", { cx: m.p[0], cy: m.p[1], r: 28, fill: C.bg, stroke: m.c, "stroke-width": 2 }, g);
        TX(g, m.p[0], m.p[1] + 5, m.n, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      });
      function spoke(a, b, col, dash) {
        return S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col, "stroke-width": 2, "stroke-dasharray": dash || "0" }, svg);
      }
      spoke(pts[0].p, hub, C.teal);
      spoke(pts[2].p, hub, C.orange);
      spoke(pts[3].p, hub, C.purple);
      spoke(pts[4].p, hub, C.grey);
      var em = spoke(pts[0].p, pts[2].p, C.red, "7 6");
      em.setAttribute("stroke-width", 3);
      var emL = TX(svg, 480, 150, "never trained together", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var q = TX(svg, 70, 445, "Query: retrieve a dog bark from a photo of a dog - or a caption from the bark alone.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t * 2 - 0.8);
          em.setAttribute("opacity", e);
          emL.setAttribute("opacity", e);
          q.setAttribute("opacity", ease(t * 2 - 1.5));
        }
      };
    }
  );

  /* ---------- Scene 5: new abilities ---------- */
  step(
    "The bound space unlocks abilities no pairwise model has: vector arithmetic across modalities, audio-prompted detection with Detic, and audio prompts for DALL-E 2.",
    "One space, many downstream tricks - no retraining of the detector or generator.",
    function (svg) {
      function card(x, y, col, title, lines) {
        var g = S("g", { opacity: 0 }, svg);
        S("rect", { x: x, y: y, width: 270, height: 200, rx: 12, fill: C.bg, stroke: col, "stroke-width": 2 }, g);
        TX(g, x + 135, y + 34, title, { "font-size": 16, fill: col, "text-anchor": "middle", "font-weight": 800 });
        lines.forEach(function (l, i) {
          TX(g, x + 20, y + 70 + i * 26, l, { "font-size": 13.5, fill: C.sub });
        });
        return g;
      }
      var c1 = card(60, 140, C.teal, "Embedding arithmetic", [
        "fruit image vector",
        "+ birdsong audio vector",
        "= retrieves fruits on trees",
        "  with birds (Figure 4)"
      ]);
      var c2 = card(345, 140, C.orange, "Audio-prompted detection", [
        "Detic detector + ImageBind",
        "audio embeddings",
        "= detect sounds in images",
        "with no retraining (Fig 5)"
      ]);
      var c3 = card(630, 140, C.purple, "Audio-to-image", [
        "audio prompt embedding",
        "steers DALL-E 2",
        "= generated images matching",
        "the sound (Figure 1)"
      ]);
      return {
        update: function (t) {
          c1.setAttribute("opacity", ease(t * 3));
          c2.setAttribute("opacity", ease(t * 3 - 0.7));
          c3.setAttribute("opacity", ease(t * 3 - 1.4));
        }
      };
    }
  );

  /* ---------- Scene 6: headline result ---------- */
  step(
    "Headline: trained only on image pairs, ImageBind beats AVFIC - which trained on audio-text pairs - on Clotho retrieval (R@1 6.0 vs 3.0), and hits 66.9 top-1 zero-shot on ESC-50.",
    "Emergent alignment is real: unseen pairs beat supervised-on-pair baselines.",
    function (svg) {
      TX(svg, 70, 140, "Clotho text-to-audio retrieval, R@1", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var bars = [
        { l: "ImageBind (no audio-text training)", v: 6.0, c: C.teal, w: 300 },
        { l: "AVFIC (trained on audio-text)", v: 3.0, c: C.grey, w: 150 }
      ];
      bars.forEach(function (b, i) {
        var y = 170 + i * 64;
        TX(svg, 70, y + 20, b.l, { "font-size": 14, fill: C.sub });
        var r = S("rect", { x: 70, y: y + 30, width: 0, height: 26, rx: 5, fill: b.c }, svg);
        var v = TX(svg, 80, y + 49, "", { "font-size": 15, fill: C.ink, "font-weight": 800 });
        b.rect = r; b.vt = v; b.target = b.w;
      });
      var stats = [
        { l: "ESC-50 zero-shot", v: "66.9", c: C.orange },
        { l: "LLVIP thermal", v: "63.4", c: C.red },
        { l: "NYU depth", v: "54.0", c: C.purple }
      ];
      var sg = stats.map(function (s, i) {
        var x = 70 + i * 290;
        var g = S("g", { opacity: 0 }, svg);
        S("rect", { x: x, y: 330, width: 260, height: 84, rx: 12, fill: C.bg, stroke: s.c, "stroke-width": 2 }, g);
        TX(g, x + 130, 366, s.v, { "font-size": 30, fill: s.c, "text-anchor": "middle", "font-weight": 800 });
        TX(g, x + 130, 396, s.l + " (unseen task)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        return g;
      });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var e = ease(t * 2 - i * 0.3);
            b.rect.setAttribute("width", b.target * e);
            b.vt.setAttribute("x", 80 + b.target * e);
            b.vt.textContent = e > 0.95 ? b.v.toFixed(1) : "";
          });
          sg.forEach(function (g, i) {
            g.setAttribute("opacity", ease(t * 2.2 - 0.8 - i * 0.25));
          });
        }
      };
    }
  );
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
    TX(svg, 40, 54, "ImageBind: one space to bind them all", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Six modalities, one embedding space - trained only against images.", { "font-size": 17, fill: C.sub });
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