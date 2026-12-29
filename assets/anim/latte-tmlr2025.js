/* Latte: Latent Diffusion Transformer for Video Generation (TMLR 2025)
 * — Ma, Wang, Chen, Jia, Liu, Li, Chen, Qiao. NTU / Shanghai AI Lab.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/latte-tmlr2025.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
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
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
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

  /* ---------- Scene 1 - the pipeline and the open questions ---------- */
  step(
    "Latte denoises video in a frozen SD 1.4 VAE latent space with a Transformer: per-frame patches become tokens, and every layer alternates a spatial block with a temporal block.",
    "A U-Net-free recipe for video diffusion.",
    function (gr) {
      var lp = panel(gr, 40, 112, 430, 360, { title: "The Latte pipeline", tcolor: C.teal });
      var items = [
        ["16-frame clip, 256x256", C.sub],
        ["frozen SD 1.4 VAE -> latents", C.sub],
        ["per-frame patch embed + pos-emb", C.blue],
        ["spatial block, S-AdaLN", C.blue],
        ["temporal block, S-AdaLN", C.teal],
        ["... alternating, N/2 rounds", C.dim],
        ["linear decode -> VAE -> video", C.sub]
      ];
      var rows = [];
      for (var i = 0; i < items.length; i++) {
        var y = 156 + i * 44;
        var g = S("g", { opacity: 0 }, lp);
        S("rect", { x: 64, y: y, width: 382, height: 34, rx: 7, fill: "#1a232e", stroke: C.line }, g);
        TX(g, 80, y + 22, items[i][0], { "font-size": 13.5, fill: items[i][1] });
        rows.push(g);
      }
      var rp = panel(gr, 500, 112, 420, 360, { title: "Questions the paper settles", tcolor: C.orange });
      var qa = [
        ["U-Net or Transformer denoiser?", "Transformer - and it wins"],
        ["2D patches or 3D tubes?", "per-frame 2D patches"],
        ["condition as tokens or AdaLN?", "per-block S-AdaLN"],
        ["absolute or RoPE time encoding?", "absolute (slightly better)"],
        ["space-time blocks: how coupled?", "alternate full blocks"]
      ];
      var qrows = [];
      for (var j = 0; j < qa.length; j++) {
        var qy = 160 + j * 60;
        var qg = S("g", { opacity: 0 }, rp);
        TX(qg, 524, qy, "?  " + qa[j][0], { "font-size": 13.5, fill: C.sub });
        TX(qg, 542, qy + 22, "->  " + qa[j][1], { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
        qrows.push(qg);
      }
      return {
        update: function (e) {
          for (var i = 0; i < rows.length; i++) rows[i].setAttribute("opacity", clamp((e - i * 0.09) * 4, 0, 1));
          for (var j = 0; j < qrows.length; j++) qrows[j].setAttribute("opacity", clamp((e - 0.35 - j * 0.1) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2 - four space-time layouts, equal parameters ---------- */
  step(
    "Four layouts of space-time attention at matched parameter counts (673.68M to 676.44M): alternating full blocks wins; late fusion inverts frame coherence, and parallel heads train worst despite a quarter of the FLOPs.",
    "Layout, not capacity, decides quality.",
    function (gr) {
      var lp = panel(gr, 40, 112, 560, 360, { title: "How space and time are arranged", tcolor: C.blue });
      function col(x, title, seq, verdict, vcolor) {
        var g = S("g", { opacity: 0 }, lp);
        TX(g, x, 168, title, { "font-size": 13.5, "font-weight": 700, fill: C.ink });
        for (var i = 0; i < seq.length; i++) {
          var colr = seq[i] === "S" ? C.blue : C.teal;
          S("rect", { x: x, y: 184 + i * 30, width: 104, height: 24, rx: 5, fill: colr, opacity: 0.75 }, g);
          TX(g, x + 52, 201 + i * 30, seq[i] === "S" ? "spatial" : "temporal", { "font-size": 11.5, fill: "#0e1217", "font-weight": 700, "text-anchor": "middle" });
        }
        TX(g, x, 398, verdict, { "font-size": 12, fill: vcolor, "font-weight": 700 });
        return g;
      }
      var c1 = col(64, "V1 alternate", "STSTST".split(""), "best FVD", C.teal);
      var c2 = col(192, "V2 late fusion", "SSSSTTTT".slice(0, 6).split(""), "coherence flips", C.red);
      var c3 = col(320, "V3 split heads", "STSTST".split(""), "middling", C.sub);
      var c4 = col(448, "V4 parallel + add", "STSTST".split(""), "worst, 1/4 FLOPs", C.red);
      TX(lp, 64, 440, "same params, same data - only the arrangement changes", { "font-size": 12, fill: C.dim });
      var rp = panel(gr, 630, 112, 290, 360, { title: "Why V2 and V4 fail", tcolor: C.red });
      var g1 = S("g", { opacity: 0 }, rp);
      TX(g1, 652, 170, "V2: stacked spatial blocks", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g1, 652, 192, "inter-frame cosine", { "font-size": 12.5, fill: C.sub });
      TX(g1, 652, 210, "similarity decays and", { "font-size": 12.5, fill: C.sub });
      TX(g1, 652, 228, "inverts - frame 1 closer", { "font-size": 12.5, fill: C.sub });
      TX(g1, 652, 246, "to frame 2 than 5.", { "font-size": 12.5, fill: C.sub });
      var g2 = S("g", { opacity: 0 }, rp);
      TX(g2, 652, 284, "V4: adding mismatched", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g2, 652, 306, "spatial + temporal", { "font-size": 12.5, fill: C.sub });
      TX(g2, 652, 324, "features whose similarity", { "font-size": 12.5, fill: C.sub });
      TX(g2, 652, 342, "distributions barely", { "font-size": 12.5, fill: C.sub });
      TX(g2, 652, 360, "overlap.", { "font-size": 12.5, fill: C.sub });
      var g3 = S("g", { opacity: 0 }, rp);
      TX(g3, 652, 400, "FLOPs: 1545.15G vs 5572.69G", { "font-size": 12.5, fill: C.orange });
      TX(g3, 652, 420, "for V4 - cheap but weak.", { "font-size": 12.5, fill: C.orange });
      return {
        update: function (e) {
          var cs = [c1, c2, c3, c4];
          for (var i = 0; i < cs.length; i++) cs[i].setAttribute("opacity", clamp((e - 0.05 - i * 0.1) * 4, 0, 1));
          g1.setAttribute("opacity", clamp((e - 0.5) * 3, 0, 1));
          g2.setAttribute("opacity", clamp((e - 0.62) * 3, 0, 1));
          g3.setAttribute("opacity", clamp((e - 0.74) * 3, 0, 1));
        }
      };
    }
  );
  /* ---------- Scene 3 - the best-practice checklist ---------- */
  step(
    "The ablations pin down four choices: per-frame 2D patches beat 3D tubes, per-block S-AdaLN beats token conditioning, absolute time encoding edges out RoPE, and ImageNet init only buys a fast start it never recovers.",
    "Every knob re-derives its best practice for video generation.",
    function (gr) {
      function cell(x, y, w, h, title, tcolor, lines) {
        var g = S("g", { opacity: 0 }, gr);
        panel(g, x, y, w, h, { title: title, tcolor: tcolor });
        for (var i = 0; i < lines.length; i++) {
          TX(g, x + 20, y + 58 + i * 24, lines[i][0], { "font-size": 12.5, fill: lines[i][1] || C.sub });
        }
        return g;
      }
      var c1 = cell(40, 112, 430, 172, "Patch embedding", C.blue, [
        ["uniform per-frame ViT patches  -  wins", C.teal],
        ["3D tube patches lose spatio-temporal signal", C.sub],
        ["opposite of the ViViT finding for understanding", C.dim]
      ]);
      var c2 = cell(490, 112, 430, 172, "Conditioning", C.teal, [
        ["RCs(h, c) = a(c) h + g(c) LN(h) + b(c)", C.ink],
        ["per-block S-AdaLN  -  significantly better", C.teal],
        ["condition-as-tokens fades with depth", C.dim]
      ]);
      var c3 = cell(40, 300, 430, 172, "Temporal position", C.orange, [
        ["absolute sinusoidal  >=  RoPE on FVD", C.teal],
        ["RoPE's variable-length strength unneeded here", C.sub],
        ["slight edge, simpler choice", C.dim]
      ]);
      var c4 = cell(490, 300, 430, 172, "Learning strategies", C.red, [
        ["ImageNet DiT init: fast, then plateaus", C.orange],
        ["random init ends far better on small data", C.sub],
        ["image-video joint training: next scene", C.teal]
      ]);
      return {
        update: function (e) {
          var cs = [c1, c2, c3, c4];
          for (var i = 0; i < cs.length; i++) cs[i].setAttribute("opacity", clamp((e - i * 0.14) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 4 - image-video joint training with a temporal mask ---------- */
  step(
    "Appending single frames to every clip trains more examples per batch; a temporal mask lets those image tokens also optimize the temporal modules: zero-shot UCF101 FVD drops from 705.72 to 589.86.",
    "Cheap data, big FVD win.",
    function (gr) {
      var lp = panel(gr, 40, 112, 430, 360, { title: "Temporal Mask", tcolor: C.teal });
      var gx = 90, gy = 168, cs2 = 30;
      var f = 6, im = 2;
      for (var r = 0; r < f + im; r++) {
        for (var cc = 0; cc < f + im; cc++) {
          var fill2 = r < f && cc < f ? C.teal : (r >= f && cc >= f ? C.orange : C.line);
          S("rect", { x: gx + cc * cs2, y: gy + r * cs2, width: cs2 - 3, height: cs2 - 3, rx: 4, fill: fill2, opacity: r < f && cc < f ? 0.7 : (r >= f && cc >= f ? 0.8 : 0.35) }, lp);
        }
      }
      TX(lp, 90, 160, "f video frames", { "font-size": 12, fill: C.teal });
      TX(lp, 90 + (f + im) * cs2 + 14, 160, "+i images", { "font-size": 12, fill: C.orange });
      TX(lp, 90, 160 + (f + im) * cs2 + 18, "teal: video-video     orange: image-image", { "font-size": 12, fill: C.sub });
      TX(lp, 90, 160 + (f + im) * cs2 + 40, "images now train the temporal modules too", { "font-size": 12.5, fill: C.ink });
      TX(lp, 90, 160 + (f + im) * cs2 + 60, "('Only Video' excludes them - and loses)", { "font-size": 12, fill: C.dim });
      var rp = panel(gr, 500, 112, 420, 360, { title: "Zero-shot UCF101", tcolor: C.blue });
      function hbar(y, label, v, vmax, color, txt) {
        var g = S("g", { opacity: 0 }, rp);
        TX(g, 524, y, label, { "font-size": 13, fill: C.ink, "font-weight": 700 });
        var w = v / vmax * 330;
        var fg = S("rect", { x: 524, y: y + 8, width: w, height: 22, rx: 5, fill: color, opacity: 0.85 }, g);
        TX(g, 524 + w + 8, y + 24, txt, { "font-size": 12.5, fill: color });
        return { g: g, fg: fg, w: w };
      }
      TX(rp, 524, 170, "FVD (lower better)", { "font-size": 13, fill: C.sub });
      var b1 = hbar(188, "Only Video", 705.72, 705.72, C.red, "705.72");
      var b2 = hbar(238, "Temporal Mask", 589.86, 705.72, C.teal, "589.86");
      TX(rp, 524, 300, "FID (lower better)", { "font-size": 13, fill: C.sub });
      var b3 = hbar(320, "Only Video", 75.98, 75.98, C.red, "75.98");
      var b4 = hbar(370, "Temporal Mask", 63.36, 75.98, C.teal, "63.36");
      TX(rp, 524, 434, "single frames join every clip's batch", { "font-size": 12.5, fill: C.dim });
      var bs = [b1, b2, b3, b4];
      return {
        update: function (e) {
          for (var i = 0; i < bs.length; i++) {
            var p = clamp((e - 0.2 - i * 0.1) * 3, 0, 1);
            bs[i].g.setAttribute("opacity", clamp((e - 0.2 - i * 0.1) * 4, 0, 1));
            bs[i].fg.setAttribute("width", bs[i].w * p);
          }
        }
      };
    }
  );

  /* ---------- Scene 5 - headline: best FVD on the benchmarks ---------- */
  step(
    "With joint training, Latte+IMG posts the best FVD on the four benchmarks - 27.08 on FaceForensics, 42.67 on SkyTimelapse, 202.23 on UCF101, 97.09 on Taichi-HD - plus FID 3.87 and IS 73.31.",
    "Ablation discipline, state-of-the-art video.",
    function (gr) {
      var lp = panel(gr, 40, 112, 880, 360, { title: "FVD vs the best prior method on each benchmark (lower is better)", tcolor: C.teal });
      var rows = [
        ["FaceForensics", 27.08, 39.70, "MoStGAN-V"],
        ["SkyTimelapse", 42.67, 55.41, "PVDM"],
        ["UCF101", 202.23, 225.7, "VDT"],
        ["Taichi-HD", 97.09, 99.0, "LVDM"]
      ];
      var x0 = 340, wmax = 480;
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 170 + i * 68;
        var g = S("g", { opacity: 0 }, lp);
        TX(g, 64, y + 4, rows[i][0], { "font-size": 14, fill: C.ink, "font-weight": 700 });
        S("rect", { x: x0, y: y - 12, width: wmax, height: 24, rx: 5, fill: C.line, opacity: 0.35 }, g);
        var w = rows[i][1] / 250 * wmax;
        var wp = rows[i][2] / 250 * wmax;
        var fg = S("rect", { x: x0, y: y - 12, width: 0, height: 24, rx: 5, fill: C.teal, opacity: 0.85 }, g);
        S("line", { x1: x0 + wp, y1: y - 18, x2: x0 + wp, y2: y + 18, stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "4 3" }, g);
        TX(g, x0 + wp + 6, y - 22, rows[i][2] + " " + rows[i][3], { "font-size": 11.5, fill: C.orange });
        var vt = TX(g, x0 + (w > wp ? w : wp) + 8, y + 5, rows[i][1].toFixed(2), { "font-size": 13.5, fill: C.teal, "font-weight": 700, opacity: 0 });
        bars.push({ g: g, fg: fg, w: w, vt: vt });
      }
      var g2 = S("g", { opacity: 0 }, lp);
      TX(g2, 64, 448, "orange tick = best prior FVD    Latte+IMG (teal) beats it on all four", { "font-size": 12.5, fill: C.sub });
      TX(g2, 560, 448, "frame quality: FID 3.87, IS 73.31", { "font-size": 12.5, fill: C.ink });
      return {
        update: function (e) {
          for (var i = 0; i < bars.length; i++) {
            var p = clamp((e - 0.08 - i * 0.13) * 3, 0, 1);
            bars[i].g.setAttribute("opacity", clamp((e - 0.08 - i * 0.13) * 4, 0, 1));
            bars[i].fg.setAttribute("width", bars[i].w * p);
            bars[i].vt.setAttribute("opacity", p > 0.9 ? 1 : 0);
          }
          g2.setAttribute("opacity", clamp((e - 0.62) * 3, 0, 1));
        }
      };
    }
  );

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Latte", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Ma et al. - TMLR 2025 - the ablation-driven recipe for Transformer video diffusion", { "font-size": 14, fill: C.sub });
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
