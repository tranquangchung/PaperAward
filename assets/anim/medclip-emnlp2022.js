/* medclip-emnlp2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/medclip-emnlp2022.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ---------- local scene helpers ---------- */
  function rw(g, x, y, w, h, fill, stroke, rx) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: (rx == null ? 8 : rx),
      fill: fill, stroke: (stroke || C.line), "stroke-width": 1, opacity: 0 }, g);
  }
  function tx(g, x, y, str, attrs) {
    var a = attrs || {};
    if (a["font-size"] == null) a["font-size"] = 15;
    if (!a.fill) a.fill = C.sub;
    a.opacity = 0;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g);
    S("path", { d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
      " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z", fill: color, opacity: 0 }, g);
  }
  function hl(g, x, y, w, color) {
    return S("rect", { x: x, y: y, width: w, height: 18, rx: 3, fill: color, opacity: 0.35 }, g);
  }

  /* ============ scene 1 - decoupled pools: 2 pairs become 25 samples ============ */
  step("MedCLIP throws away pairing: images and reports come from separate pools, and every combination becomes supervision.",
       "MedCLIP · decoupled image and text pools", function (g) {
    tx(g, 40, 122, "Two independent pools instead of one paired list", { "font-size": 16, fill: C.sub });
    rw(g, 40, 140, 400, 210, "#151c24", C.line);
    tx(g, 60, 168, "Image pool  (n + m)", { "font-size": 14, "font-weight": 700, fill: C.blue });
    tx(g, 60, 198, "X-ray #1 · label Normal", { "font-size": 13, fill: C.ink });
    tx(g, 60, 224, "X-ray #2 · label Pneumonia", { "font-size": 13, fill: C.ink });
    tx(g, 60, 256, "+ m image-only X-rays", { "font-size": 13, fill: C.dim });
    tx(g, 60, 282, "(datasets without usable reports)", { "font-size": 12, fill: C.dim });
    rw(g, 520, 140, 400, 210, "#151c24", C.line);
    tx(g, 540, 168, "Text pool  (n + h)", { "font-size": 14, "font-weight": 700, fill: C.purple });
    tx(g, 540, 198, "report #1 · from X-ray #1", { "font-size": 13, fill: C.ink });
    tx(g, 540, 224, "report #2 · from X-ray #2", { "font-size": 13, fill: C.ink });
    tx(g, 540, 256, "+ h text-only sentences", { "font-size": 13, fill: C.dim });
    tx(g, 540, 282, "(reports without images)", { "font-size": 12, fill: C.dim });
    arrow(g, 445, 245, 512, 245, C.teal);
    tx(g, 40, 402, "5 × 5 = 25", { "font-size": 40, "font-weight": 800, fill: C.teal });
    tx(g, 310, 402, "supervision pairs from 2 paired samples", { "font-size": 16, fill: C.ink });
    tx(g, 40, 440, "In general (n+m)×(n+h) combinations: 9.6× more data from the same two pairs", { "font-size": 13.5, fill: C.sub });
    return { update: fadeAll(g) };
  });

  /* ============ scene 2 - false negatives kill InfoNCE ============ */
  step("InfoNCE pushes away every unpaired report — yet another patient's report can describe the very same symptoms.",
       "MedCLIP · the false-negative problem", function (g) {
    tx(g, 40, 122, "Anchor X-ray report vs an unpaired report from another patient", { "font-size": 16, fill: C.sub });
    rw(g, 40, 140, 420, 150, "#151c24", C.teal);
    tx(g, 60, 166, "Anchor (true positive)", { "font-size": 13, "font-weight": 700, fill: C.teal });
    tx(g, 60, 194, "New left lower lobe opacity", { "font-size": 13, fill: C.ink });
    hl(g, 182, 180, 52, C.teal);
    tx(g, 60, 218, "suggestive of left lower lobe", { "font-size": 13, fill: C.ink });
    tx(g, 60, 242, "pneumonia", { "font-size": 13, fill: C.ink });
    hl(g, 60, 228, 92, C.teal);
    rw(g, 500, 140, 420, 150, "#151c24", C.red);
    tx(g, 520, 166, "Unpaired (treated as negative)", { "font-size": 13, "font-weight": 700, fill: C.red });
    tx(g, 520, 194, "Left rib fractures with adjacent", { "font-size": 13, fill: C.ink });
    tx(g, 520, 218, "opacity concerning for pleural", { "font-size": 13, fill: C.ink });
    hl(g, 518, 204, 56, C.red);
    tx(g, 520, 242, "or extrapleural mass", { "font-size": 13, fill: C.ink });
    arrow(g, 465, 215, 495, 215, C.red);
    rw(g, 40, 320, 420, 120, "#151c24", C.line);
    tx(g, 60, 348, "InfoNCE: one-hot negative", { "font-size": 14, "font-weight": 700, fill: C.red });
    tx(g, 60, 376, "Full gradient push, even though", { "font-size": 13, fill: C.sub });
    tx(g, 60, 398, "opacity appears in both reports.", { "font-size": 13, fill: C.sub });
    rw(g, 500, 320, 420, 120, "#151c24", C.line);
    tx(g, 520, 348, "MedCLIP: soft target mass", { "font-size": 14, "font-weight": 700, fill: C.teal });
    tx(g, 520, 376, "Overlapping report keeps a small", { "font-size": 13, fill: C.sub });
    tx(g, 520, 398, "target weight → gentle push only.", { "font-size": 13, fill: C.sub });
    tx(g, 40, 470, "Same words, same symptoms: the negative is a positive in disguise.", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return { update: fadeAll(g) };
  });

  /* ============ scene 3 - knowledge extractor builds the target matrix ============ */
  step("MetaMap maps reports and image labels to shared UMLS entities; cosine similarity between them fills the target matrix.",
       "MedCLIP · semantic similarity matrix s", function (g) {
    tx(g, 40, 122, "A vocabulary shared by text and labels, even if never seen together", { "font-size": 16, fill: C.sub });
    rw(g, 40, 140, 300, 130, "#151c24", C.purple);
    tx(g, 58, 166, "Report sentence", { "font-size": 13, "font-weight": 700, fill: C.purple });
    tx(g, 58, 192, "“small, nodular opacity in the", { "font-size": 12.5, fill: C.ink });
    tx(g, 58, 212, "right upper lobe”", { "font-size": 12.5, fill: C.ink });
    tx(g, 58, 240, "→ MetaMap entities:", { "font-size": 12.5, fill: C.dim });
    tx(g, 58, 260, "Lung Opacity · Lung Lesion", { "font-size": 12.5, fill: C.ink });
    rw(g, 40, 300, 300, 120, "#151c24", C.blue);
    tx(g, 58, 326, "Image label", { "font-size": 13, "font-weight": 700, fill: C.blue });
    tx(g, 58, 352, "Pneumonia: 1  ·  Normal: 0", { "font-size": 12.5, fill: C.ink });
    tx(g, 58, 380, "→ same UMLS concept space,", { "font-size": 12.5, fill: C.dim });
    tx(g, 58, 400, "14 main entity types", { "font-size": 12.5, fill: C.dim });
    arrow(g, 345, 205, 415, 205, C.teal);
    arrow(g, 345, 360, 415, 300, C.teal);
    var vals = [["0.6", "0.1", "0.3"], ["0.1", "0.7", "0.2"], ["0.3", "0.2", "0.5"]];
    tx(g, 430, 160, "target matrix  s", { "font-size": 14, "font-weight": 700, fill: C.ink });
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        rw(g, 430 + c * 80, 175 + r * 60, 78, 58, "#151c24", C.line, 4);
        tx(g, 469 + c * 80, 210 + r * 60, vals[r][c], { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      }
    }
    tx(g, 430, 385, "rows: image labels  ·  cols: text entities", { "font-size": 12.5, fill: C.dim });
    tx(g, 430, 410, "s_ij = cosine similarity of the two embeddings", { "font-size": 13, fill: C.sub });
    tx(g, 40, 470, "Co-occurrence is replaced by semantics: any image may pair with any report.", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return { update: fadeAll(g) };
  });

  /* ============ scene 4 - soft targets and the matching loss ============ */
  step("Softmax turns s into target distributions; a symmetric soft cross-entropy asks embeddings to reproduce them.",
       "MedCLIP · semantic matching loss", function (g) {
    tx(g, 40, 122, "For one anchor image, targets over three sampled texts", { "font-size": 16, fill: C.sub });
    var names = ["text #1", "text #2", "text #3"];
    var tgt = [0.5, 0.3, 0.2];
    for (var i = 0; i < 3; i++) {
      var y = 160 + i * 62;
      tx(g, 60, y + 20, names[i], { "font-size": 13, fill: C.sub });
      rw(g, 150, y, tgt[i] * 500, 26, "#1f4d40", C.teal, 4);
      tx(g, 150 + tgt[i] * 500 + 12, y + 19, tgt[i].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.teal });
    }
    tx(g, 60, 360, "soft targets  s̃  (softmax of s)", { "font-size": 13.5, fill: C.dim });
    rw(g, 620, 150, 300, 200, "#151c24", C.line);
    tx(g, 640, 180, "Loss", { "font-size": 14, "font-weight": 700, fill: C.ink });
    tx(g, 640, 212, "ŷ = softmax( ŝ / τ )", { "font-size": 15, fill: C.teal });
    tx(g, 640, 240, "τ = 0.07", { "font-size": 13, fill: C.dim });
    tx(g, 640, 272, "L(v→t) = − Σ s̃ · log ŷ", { "font-size": 15, fill: C.teal });
    tx(g, 640, 304, "L = ½ ( L(v→t) + L(t→v) )", { "font-size": 15, fill: C.ink });
    tx(g, 640, 332, "both directions, symmetrized", { "font-size": 12.5, fill: C.dim });
    arrow(g, 560, 250, 612, 250, C.orange);
    tx(g, 40, 420, "Gradient push is proportional to target mass —", { "font-size": 15, "font-weight": 700, fill: C.ink });
    tx(g, 40, 448, "a semantically overlapping “negative” is only pushed a little.", { "font-size": 15, "font-weight": 700, fill: C.teal });
    return { update: fadeAll(g) };
  });

  /* ============ scene 5 - zero-shot accuracy on CheXpert-5x200 ============ */
  step("Zero-shot on CheXpert-5x200: MedCLIP-ViT reaches 0.5942 accuracy against GLoRIA 0.4328 and CLIP 0.2016.",
       "MedCLIP · zero-shot classification", function (g) {
    tx(g, 40, 122, "Top-1 accuracy, no fine-tuning, five runs", { "font-size": 16, fill: C.sub });
    var bars = [["CLIP", 0.2016, C.grey], ["GLoRIA", 0.4328, C.orange], ["MedCLIP-ViT", 0.5942, C.teal]];
    for (var i = 0; i < 3; i++) {
      var x = 140 + i * 260, h = bars[i][1] * 420;
      rw(g, x, 430 - h, 120, h, bars[i][2], bars[i][2], 4);
      tx(g, x + 60, 418 - h, bars[i][1].toFixed(4), { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      tx(g, x + 60, 456, bars[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 100, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    tx(g, 40, 486, "Same win on MIMIC-5x200 (0.5006), CSVID (0.8013) and RSNA (0.7447).", { "font-size": 13.5, fill: C.dim });
    return { update: fadeAll(g) };
  });

  /* ============ scene 6 - headline: 20K beats 191K ============ */
  step("Headline: with 20K paired samples MedCLIP (44.8%) beats GLoRIA at 191K (43.3%) and ConVIRT at 369K (42.2%).",
       "MedCLIP · 9.6× fewer paired data", function (g) {
    tx(g, 40, 130, "44.8%  @  20K", { "font-size": 40, "font-weight": 800, fill: C.teal });
    tx(g, 430, 130, "beats  43.3%  @  191K", { "font-size": 22, "font-weight": 700, fill: C.ink });
    var pts = [["MedCLIP", "20K", "44.8%", C.teal], ["GLoRIA", "191K", "43.3%", C.orange], ["ConVIRT", "369K", "42.2%", C.blue]];
    for (var i = 0; i < 3; i++) {
      var y = 200 + i * 70;
      rw(g, 40, y, 880, 54, "#151c24", C.line);
      S("circle", { cx: 76, cy: y + 27, r: 9, fill: pts[i][3], opacity: 0 }, g);
      tx(g, 100, y + 33, pts[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
      tx(g, 300, y + 33, pts[i][1] + " pre-training pairs", { "font-size": 14, fill: C.sub });
      tx(g, 640, y + 33, pts[i][2] + " zero-shot ACC", { "font-size": 15, "font-weight": 700, fill: pts[i][3] });
    }
    tx(g, 40, 452, "9.6× fewer paired samples than GLoRIA, higher accuracy — pairing was the bottleneck.", { "font-size": 15, "font-weight": 700, fill: C.teal });
    return { update: fadeAll(g) };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "MedCLIP: Contrastive Learning from Unpaired Medical Images and Text", { "font-size": 15, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zifeng Wang, Zhenbang Wu, Dinesh Agarwal, Jimeng Sun · UIUC / Adobe · EMNLP 2022", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();