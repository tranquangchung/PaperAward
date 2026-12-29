/* Video-LLaMA (EMNLP 2023) - Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/zhang-emnlp2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* rounded chip with centered label (cx,cy = center) */
  function chip(g, cx, cy, w, h, label, col, fs) {
    var grp = S("g", null, g);
    S("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2,
      fill: "none", stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, cx, cy + (fs || 14) * 0.36, label, { "font-size": fs || 14, fill: col,
      "text-anchor": "middle", "font-weight": "600" });
    return grp;
  }

  /* panel with title inside a rounded rect */
  function panel(g, x, y, w, h, title, col) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22",
      stroke: col, "stroke-width": 1.6 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": "700",
      fill: col, "text-anchor": "middle" });
    return grp;
  }

  /* arrow with marker */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim,
      "stroke-width": 2.2, "marker-end": "url(#pwaArr)" }, g);
    if (dash) a.setAttribute("stroke-dasharray", dash);
    return a;
  }

  /* horizontal bar; width animates via set(frac) */
  function hbar(g, x, y, wFull, h, col) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
    return { el: r, set: function (frac) { r.setAttribute("width", Math.max(0, wFull * clamp(frac, 0, 1))); } };
  }

  /* fade a list of [element, from, to] windows */
  function fades(list, t) {
    for (var i = 0; i < list.length; i++)
      list[i][0].setAttribute("opacity", seg(t, list[i][1], list[i][2]));
  }

  /* a dot that travels (x1,y1)->(x2,y2) as f goes 0->1 */
  function mover(g, x1, y1, x2, y2, col) {
    var c = S("circle", { r: 5, fill: col }, g);
    return function (f) {
      c.setAttribute("cx", lerp(x1, x2, f));
      c.setAttribute("cy", lerp(y1, y2, f));
      c.setAttribute("opacity", f <= 0.02 || f >= 0.98 ? 0 : 1);
    };
  }

  /* ============ step 1 - whole pipeline at a glance ============ */
  step("Two frozen encoders digest video frames and audio clips; two trainable Q-Formers compress each stream to a few tokens; the frozen LLM reads them all as one soft prompt.",
    "Both streams pass frozen encoders; only Q-Formers + projections train; the LLM reads one soft prompt.",
    function (g) {
      heading(g, "One model, two senses: video and audio fused into one prompt");
      var vis = S("g", null, g), aud = S("g", null, g), mid = S("g", null, g), out = S("g", null, g);
      /* vision row, y = 185 */
      chip(vis, 92, 185, 110, 42, "video frames", C.blue);
      arrow(vis, 150, 185, 192, 185, C.dim);
      chip(vis, 258, 185, 128, 42, "frozen BLIP-2", C.dim);
      arrow(vis, 324, 185, 352, 185, C.dim);
      chip(vis, 420, 185, 132, 42, "Video Q-Former", C.teal);
      arrow(vis, 488, 185, 532, 185, C.teal);
      chip(vis, 578, 185, 88, 42, "v tokens", C.teal);
      /* audio row, y = 330 */
      chip(aud, 92, 330, 110, 42, "audio clips", C.orange);
      arrow(aud, 150, 330, 192, 330, C.dim);
      chip(aud, 270, 330, 152, 42, "frozen ImageBind", C.dim);
      arrow(aud, 348, 330, 364, 330, C.dim);
      chip(aud, 432, 330, 132, 42, "Audio Q-Former", C.teal);
      arrow(aud, 500, 330, 544, 330, C.teal);
      chip(aud, 590, 330, 88, 42, "A tokens", C.teal);
      /* soft prompt panel collecting both */
      var sp = panel(mid, 662, 218, 118, 140, "soft prompt", C.ink);
      arrow(mid, 624, 185, 660, 250, C.teal);
      arrow(mid, 636, 330, 660, 328, C.teal);
      /* frozen LLM + answer */
      arrow(mid, 782, 288, 806, 288, C.dim);
      var llm = chip(out, 874, 288, 128, 54, "frozen LLM", C.dim, 15);
      arrow(out, 874, 316, 874, 372, C.dim);
      chip(out, 874, 396, 118, 44, "answer", C.ink, 15);
      TX(mid, 721, 388, "teal = trainable", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(mid, 721, 410, "grey = frozen", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var mv = mover(g, 150, 185, 618, 185, C.blue);
      var ma = mover(g, 150, 330, 634, 330, C.orange);
      var ml = mover(g, 782, 288, 806, 288, C.ink);
      return {
        update: function (t) {
          fades([[vis, 0.03, 0.18], [aud, 0.08, 0.23], [mid, 0.55, 0.7], [out, 0.75, 0.9]], t);
          mv(seg(t, 0.2, 0.55)); ma(seg(t, 0.25, 0.6)); ml(seg(t, 0.8, 0.92));
        }
      };
    });

  /* ============ step 2 - vision branch in detail ============ */
  step("The frozen image encoder sees each frame as an isolated photo, so learnable position embeddings add the missing sense of order before the Video Q-Former compresses everything to a fixed token budget.",
    "Frames -> frozen BLIP-2 encoder -> +t^v positions -> Video Q-Former -> k_V fixed tokens in LLM space.",
    function (g) {
      heading(g, "Vision branch: give the frozen image encoder a sense of time");
      var fr = S("g", null, g), enc = S("g", null, g), pos = S("g", null, g),
          qf = S("g", null, g), outp = S("g", null, g);
      /* frame strip */
      var labels = ["f1", "f2", "f3", "f4", "...", "fN"];
      for (var i = 0; i < 6; i++) {
        var x = 118 + i * 92;
        S("rect", { x: x, y: 148, width: 76, height: 52, rx: 6, fill: "#131a22",
          stroke: C.blue, "stroke-width": 1.6 }, fr);
        TX(fr, x + 38, 180, labels[i], { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      }
      TX(fr, 390, 224, "N uniformly sampled frames", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(enc, 390, 234, 390, 254, C.dim);
      var p1 = panel(enc, 235, 254, 310, 62, "frozen BLIP-2 visual encoder", C.dim);
      TX(enc, 390, 300, "EVA-CLIP ViT-G/14 + pretrained Q-Former", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      arrow(pos, 390, 316, 390, 336, C.dim);
      chip(pos, 390, 356, 240, 40, "+ learnable positions  t^v", C.orange);
      arrow(qf, 390, 376, 390, 396, C.dim);
      var p2 = panel(qf, 235, 396, 310, 62, "Video Q-Former  (TRAINABLE)", C.teal);
      var dots = [];
      for (var j = 0; j < 7; j++)
        dots.push(S("circle", { cx: 290 + j * 33, cy: 436, r: 5, fill: C.teal }, qf));
      /* right column outputs */
      arrow(outp, 545, 427, 640, 400, C.teal);
      chip(outp, 726, 393, 158, 42, "linear projection", C.teal);
      arrow(outp, 726, 372, 726, 320, C.teal);
      chip(outp, 726, 300, 170, 44, "video soft prompt", C.blue);
      TX(outp, 726, 250, "k_V tokens for ANY", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(outp, 726, 268, "video length", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          fades([[fr, 0.03, 0.2], [enc, 0.22, 0.38], [pos, 0.4, 0.52], [qf, 0.54, 0.7], [outp, 0.72, 0.88]], t);
          for (var j = 0; j < dots.length; j++)
            dots[j].setAttribute("opacity", 0.35 + 0.65 * Math.abs(Math.sin(t * 14 + j * 0.9)));
        }
      };
    });

  /* ============ step 3 - audio branch in detail ============ */
  step("The soundtrack is sliced into uniform 2-second clips, each turned into a 128-bin mel spectrogram and encoded by the frozen ImageBind audio encoder — the same recipe as vision, different modality.",
    "2s clips -> 128-bin mel -> frozen ImageBind -> +t^a -> Audio Q-Former -> K_a tokens in LLM space.",
    function (g) {
      heading(g, "Audio branch: fixed-length clips, fixed token budget");
      var clips = S("g", null, g), mel = S("g", null, g), bind = S("g", null, g),
          pos = S("g", null, g), qf = S("g", null, g), outp = S("g", null, g);
      /* clip chips with mini waveforms */
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var x = 70 + i * 90;
        S("rect", { x: x, y: 150, width: 74, height: 52, rx: 6, fill: "#131a22",
          stroke: C.orange, "stroke-width": 1.6 }, clips);
        for (var b = 0; b < 8; b++) {
          var h = 8 + ((i * 7 + b * 13) % 5) * 6;
          bars.push(S("rect", { x: x + 8 + b * 8, y: 176 - h / 2, width: 4, height: h,
            rx: 2, fill: C.orange, opacity: 0.85 }, clips));
        }
        TX(clips, x + 37, 222, (i + 1) + ": 2s", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(clips, 220, 248, "M uniform 2-second clips", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* row 1 continues right */
      arrow(mel, 434, 176, 468, 176, C.dim);
      chip(mel, 545, 176, 148, 48, "128-bin mel", C.blue);
      arrow(bind, 622, 176, 656, 176, C.dim);
      chip(bind, 762, 176, 184, 48, "frozen ImageBind enc.", C.dim);
      /* serpentine down + left */
      arrow(pos, 762, 202, 762, 252, C.dim);
      chip(pos, 762, 272, 168, 40, "+ learnable t^a", C.orange);
      arrow(qf, 676, 272, 610, 272, C.teal);
      chip(qf, 492, 272, 232, 46, "Audio Q-Former (TRAINABLE)", C.teal);
      arrow(outp, 374, 272, 314, 272, C.teal);
      chip(outp, 222, 272, 156, 42, "linear projection", C.teal);
      arrow(outp, 222, 294, 222, 338, C.teal);
      chip(outp, 222, 360, 168, 44, "audio soft prompt", C.blue);
      TX(g, 480, 430, "M clips -> K_a tokens, bounded no matter how long the track is", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          fades([[clips, 0.03, 0.2], [mel, 0.2, 0.32], [bind, 0.32, 0.45], [pos, 0.45, 0.56],
                 [qf, 0.56, 0.7], [outp, 0.7, 0.85]], t);
          for (var b = 0; b < bars.length; b++)
            bars[b].setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(t * 16 + b * 0.7)));
        }
      };
    });

  /* ============ step 4 - two-stage training ============ */
  step("Stage 1 pretrains vision-language on Webvid-2M plus CC595k; stage 2 instruction-tunes on a MiniGPT-4/LLaVA/Video-Chat mix. The audio branch trains on this visual-text data only.",
    "Stage 1: Webvid-2M + CC595k pretraining. Stage 2: MiniGPT-4 + LLaVA + Video-Chat instruction tuning.",
    function (g) {
      heading(g, "Two-stage training — and one bold omission");
      var s1 = S("g", null, g), s2 = S("g", null, g), leg = S("g", null, g), omit = S("g", null, g);
      panel(s1, 80, 148, 800, 92, "Stage 1 · Vision-Language Pretraining", C.blue);
      var b1 = hbar(s1, 112, 196, 736, 14, C.blue);
      TX(s1, 480, 230, "Webvid-2M (video-caption)  +  CC595k (image-text, CC3M filtered)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      arrow(s1, 480, 240, 480, 262, C.dim);
      panel(s2, 80, 264, 800, 92, "Stage 2 · Instruction Tuning", C.teal);
      var b2 = hbar(s2, 112, 312, 736, 14, C.teal);
      TX(s2, 480, 346, "MiniGPT-4 + LLaVA + Video-Chat data  ->  follow open-ended questions", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      chip(leg, 252, 404, 330, 42, "frozen: BLIP-2 · ImageBind · LLM", C.dim);
      chip(leg, 660, 404, 380, 42, "trainable: Q-Formers · projections · positions", C.teal);
      TX(omit, 480, 462, "The audio branch trains on visual-text data only — no audio-text pairs anywhere.", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": "600" });
      return {
        update: function (t) {
          fades([[s1, 0.03, 0.15], [s2, 0.4, 0.52], [leg, 0.72, 0.84], [omit, 0.84, 0.94]], t);
          b1.set(seg(t, 0.12, 0.42));
          b2.set(seg(t, 0.5, 0.78));
        }
      };
    });

  /* ============ step 5 - zero-shot audio via shared space ============ */
  step("ImageBind already maps sounds and images into one shared embedding space, so vision-driven training lands acoustic patterns in the right coordinates — audio understanding appears zero-shot.",
    "Audio branch never saw audio-text pairs — ImageBind's shared space transfers vision training to sound.",
    function (g) {
      heading(g, "Zero-shot sound: training on vision transfers to audio");
      var tr = S("g", null, g), sp = S("g", null, g), inf = S("g", null, g), caps = S("g", null, g);
      /* training data panel */
      panel(tr, 70, 148, 250, 176, "Training data", C.dim);
      TX(tr, 195, 212, "video + captions", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(tr, 195, 240, "image + captions", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(tr, 195, 268, "instructions", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(tr, 195, 302, "audio-text pairs: NONE", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": "700" });
      /* ImageBind shared space: two overlapping circles */
      var c1 = S("circle", { cx: 462, cy: 224, r: 56, fill: "none", stroke: C.blue, "stroke-width": 2.2 }, sp);
      var c2 = S("circle", { cx: 546, cy: 224, r: 56, fill: "none", stroke: C.orange, "stroke-width": 2.2 }, sp);
      TX(sp, 440, 230, "vision", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": "600" });
      TX(sp, 568, 230, "audio", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": "600" });
      TX(sp, 504, 316, "ImageBind shared space", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(sp, 320, 236, 398, 230, C.dim);
      arrow(sp, 610, 226, 668, 220, C.teal);
      /* inference panel */
      panel(inf, 670, 148, 230, 176, "At inference", C.teal);
      var ln = [];
      ln.push(TX(inf, 785, 208, "a concert clip:", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      ln.push(TX(inf, 785, 230, "audience clapped loudly", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      ln.push(TX(inf, 785, 252, "...a man is playing", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      ln.push(TX(inf, 785, 274, "saxophone on stage", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      ln.push(TX(inf, 785, 302, "(Fig. 3 — sound AND visuals)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* capability row */
      var xs = [252, 408, 564, 720], labs = ["image  ✓", "video  ✓", "audio  ✓", "text  ✓"];
      for (var i = 0; i < 4; i++) chip(caps, xs[i], 396, 130, 42, labs[i], i === 2 ? C.orange : C.teal);
      TX(caps, 480, 452, "Table 1: the only compared model covering all four streams at once", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          fades([[tr, 0.03, 0.18], [sp, 0.2, 0.4], [inf, 0.45, 0.6], [caps, 0.75, 0.9]], t);
          var m = seg(t, 0.2, 0.45);
          c1.setAttribute("cx", lerp(430, 462, m));
          c2.setAttribute("cx", lerp(578, 546, m));
          for (var i = 0; i < ln.length; i++)
            ln[i].setAttribute("opacity", seg(t, 0.5 + i * 0.06, 0.56 + i * 0.06));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "Video-LLaMA", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang, Li & Bing, EMNLP 2023 - frozen encoders + trainable Q-Formers fuse audio, video and text.",
      { "font-size": 17, fill: C.sub });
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
    var qStep = parseInt(qs.get("step"), 1, 10) || parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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