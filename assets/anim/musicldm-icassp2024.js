/* MusicLDM — ICASSP 2024 (Chen, Wu, Liu, Nezhurina, Berg-Kirkpatrick, Dubnov; arXiv 2308.01546).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/clotho-icassp2020.js.
 * Usage: <script src="assets/anim/musicldm-icassp2024.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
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
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var ts = S("tspan", {}, t);
      if (p.m === "sub") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", 5); }
      else if (p.m === "sup") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", -8); }
      ts.textContent = p.t;
      if (p.m === "sub") { var gap = S("tspan", { dy: -5 }, t); gap.textContent = ""; }
      if (p.m === "sup") { var gap2 = S("tspan", { dy: 8 }, t); gap2.textContent = ""; }
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- scene 1: the problem ---------- */
  step("Little data, real copying risk",
    "9,000 tracks (455.6 h) only — diffusion memorizes, so outputs can copy training songs.",
    function (g) {
      var lp = panel(g, 50, 120, 420, 290, { title: "The recipe: AudioLDM" });
      var rows = [
        ["CLAP", "text-audio embeddings — mostly on sound events"],
        ["VAE", "mel ↔ latent compression — tuned on general audio"],
        ["HiFi-GAN", "vocoder — never trained on music"]
      ];
      var rowEls = [];
      for (var i = 0; i < rows.length; i++) {
        var rg = S("g", {}, lp);
        TX(rg, 75, 190 + i * 70, rows[i][0], { "font-size": 16, "font-weight": 700, fill: C.teal });
        TX(rg, 75, 212 + i * 70, rows[i][1], { "font-size": 13.5, fill: C.sub });
        rowEls.push(rg);
      }
      var rp = panel(g, 500, 120, 420, 290, { title: "For music, that breaks", tcolor: C.red });
      var probs = [
        "9,000-track dataset → memorization risk",
        "naive mixup of random pairs → chaotic blend",
        "text↔audio embedding gap → weak text control"
      ];
      var probEls = [];
      for (var k = 0; k < probs.length; k++) {
        var pg = S("g", {}, rp);
        TX(pg, 525, 196 + k * 66, String(k + 1), { "font-size": 15, "font-weight": 700, fill: C.orange });
        TX(pg, 549, 196 + k * 66, probs[k], { "font-size": 13.5, fill: C.ink });
        probEls.push(pg);
      }
      var band = panel(g, 50, 430, 870, 46, { rx: 8 });
      TX(band, 485, 459, "Audiostock: 9,000 train + 1,000 test tracks · 455.6 h · 10.24 s clips · 16 kHz", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.15));
          for (var i = 0; i < rowEls.length; i++) rowEls[i].setAttribute("opacity", ease((t - 0.1 - i * 0.1) / 0.12));
          rp.setAttribute("opacity", ease((t - 0.35) / 0.15));
          for (var k = 0; k < probEls.length; k++) probEls[k].setAttribute("opacity", ease((t - 0.45 - k * 0.12) / 0.12));
          band.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- scene 2: rebuilt architecture ---------- */
  step("Every component rebuilt for music",
    "CLAP, VAE, HiFi-GAN all retrained on music; latent 16×128×16; DDIM 200 steps, CFG w = 2.0.",
    function (g) {
      var chain = [
        ["waveform", 90], ["mel-spec", 90], ["VAE Enc", 90], ["latent y", 90],
        ["U-Net diffusion", 120], ["VAE Dec", 90], ["HiFi-GAN", 90], ["music", 84
        ]
      ];
      var xs = [43, 155, 267, 379, 491, 633, 745, 857];
      var boxEls = [], arrows = [], i;
      for (i = 0; i < chain.length; i++) {
        var isUnet = i === 4;
        var bx = S("rect", { x: xs[i], y: 148, width: chain[i][1], height: 46, rx: 8,
          fill: isUnet ? "#12312a" : "#1b2530", stroke: isUnet ? C.teal : C.line, "stroke-width": isUnet ? 2 : 1.5 }, g);
        var bt = TX(g, xs[i] + chain[i][1] / 2, 176, chain[i][0], { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: isUnet ? C.teal : C.ink });
        boxEls.push(bx); boxEls.push(bt);
        if (i < chain.length - 1) {
          arrows.push(sarr(g, xs[i] + chain[i][1] + 2, 171, xs[i + 1] - 3, 171, C.dim, 2));
        }
      }
      TX(g, 485, 224, "training: x → mel (1024×128) → VAE latent y (16×128×16, P = 8) → UNet denoises → decode → HiFi-GAN waveform",
        { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var lp = panel(g, 43, 250, 420, 150, { title: "CLAP: one condition, two sources" });
      var crows = [
        "audio  →  CLAP Audio Enc  →  E",
        "text  →  CLAP Text Enc  →  E"
      ];
      var cg = S("g", {}, lp);
      eqLine(cg, 65, 312, [{ t: "audio → CLAP Audio Enc → E" }, { t: "a", m: "sub" }], { "font-size": 14.5, fill: C.ink });
      eqLine(cg, 65, 344, [{ t: "text → CLAP Text Enc → E" }, { t: "t", m: "sub" }], { "font-size": 14.5, fill: C.ink });
      TX(cg, 65, 376, "OR switch: exactly one embedding conditions the UNet", { "font-size": 13, fill: C.sub });
      var rp = panel(g, 495, 250, 422, 150, { title: "FiLM conditioning" });
      TX(rp, 517, 310, "the embedding rescales + shifts every UNet block:", { "font-size": 14, fill: C.ink });
      eqLine(rp, 517, 348, [{ t: "h′ = γ(E)·h + β(E)" }], { "font-size": 17, fill: C.teal });
      TX(rp, 517, 380, "CLAP retrained on 2.8M music pairs (~20,000 h)", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < boxEls.length; i++) {
            boxEls[i].setAttribute("opacity", ease((t - i * 0.02) / 0.12));
          }
          for (var a = 0; a < arrows.length; a++) {
            arrows[a].grow(ease((t - 0.06 - a * 0.05) / 0.15));
          }
          lp.setAttribute("opacity", ease((t - 0.45) / 0.15));
          cg.setAttribute("opacity", ease((t - 0.55) / 0.15));
          rp.setAttribute("opacity", ease((t - 0.65) / 0.15));
        }
      };
    });  /* ---------- scene 3: beat alignment ---------- */
  step("Beat Transformer aligns the pairs",
    "Tracks are bucketed by tempo and shifted onto matching downbeats; p = 0.5, λ ~ B(5,5).",
    function (g) {
      var lwp = panel(g, 55, 125, 300, 210, { title: "before: random pairing" });
      function beats(parent, x0, y, n, gap, color) {
        for (var i = 0; i < n; i++) {
          S("line", { x1: x0 + i * gap, y1: y - 12 - pr(i * 3 + gap) * 26, x2: x0 + i * gap, y2: y,
            stroke: color, "stroke-width": 3 }, parent);
        }
        S("line", { x1: x0 - 8, y1: y, x2: x0 + n * gap, y2: y, stroke: C.line, "stroke-width": 1.5 }, parent);
      }
      beats(lwp, 80, 210, 6, 24, C.sub);
      beats(lwp, 80, 280, 6, 38, C.orange);
      TX(lwp, 205, 235, "72 BPM", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(lwp, 205, 308, "96 BPM", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      TX(lwp, 205, 322, "mixing them → chaotic blend", { "font-size": 12.5, fill: C.red, "text-anchor": "middle" });
      var bt = panel(g, 395, 165, 170, 130, { title: "Beat Transformer", tcolor: C.blue });
      TX(bt, 480, 232, "tempo +", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(bt, 480, 252, "downbeat map", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var a1 = sarr(g, 357, 205, 393, 205, C.dim, 2);
      var a2 = sarr(g, 357, 260, 393, 260, C.dim, 2);
      var rwp = panel(g, 605, 125, 300, 210, { title: "after: same bucket" });
      beats(rwp, 630, 210, 6, 30, C.teal);
      beats(rwp, 630, 280, 6, 30, C.blue);
      S("line", { x1: 630, y1: 160, x2: 630, y2: 300, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, rwp);
      TX(rwp, 645, 172, "downbeat", { "font-size": 12, fill: C.red });
      TX(rwp, 755, 235, "same tempo", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(rwp, 755, 308, "same tempo", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      var band = panel(g, 55, 365, 850, 95, { rx: 8 });
      TX(band, 480, 398, "mix pairs only within a tempo group · start points snapped to a shared downbeat", { "text-anchor": "middle", "font-size": 14.5, fill: C.ink });
      eqLine(band, 300, 434, [{ t: "mixup rate  p = 0.5" }, { t: "      ratio  λ ~ B(5,5)" }], { "font-size": 15.5, fill: C.teal });
      return {
        update: function (t) {
          lwp.setAttribute("opacity", ease(t / 0.15));
          bt.setAttribute("opacity", ease((t - 0.2) / 0.15));
          a1.grow(ease((t - 0.25) / 0.12));
          a2.grow(ease((t - 0.3) / 0.12));
          rwp.setAttribute("opacity", ease((t - 0.4) / 0.15));
          band.setAttribute("opacity", ease((t - 0.7) / 0.15));
        }
      };
    });

  /* ---------- scene 4: BAM vs BLM ---------- */
  step("Two places to mix: audio or latent",
    "BAM mixes waveforms — cheap, off-manifold risk; BLM mixes latents — on-manifold, costs a decode.",
    function (g) {
      var lp = panel(g, 50, 120, 420, 265, { title: "BAM — mix in audio space", tcolor: C.red });
      eqLine(lp, 75, 180, [
        { t: "x = λx" }, { t: "1", m: "sub" }, { t: " + (1 − λ)x" }, { t: "2", m: "sub" }
      ], { "font-size": 19, fill: C.red });
      var flowL = S("g", {}, lp);
      TX(flowL, 75, 226, "x₁, x₂ aligned → mix waveform x", { "font-size": 13.5, fill: C.ink });
      TX(flowL, 75, 250, "→ CLAP embedding + VAE latent", { "font-size": 13.5, fill: C.ink });
      TX(flowL, 75, 274, "→ standard diffusion training", { "font-size": 13.5, fill: C.ink });
      TX(flowL, 75, 312, "+ cheap, smooth interpolation", { "font-size": 13.5, fill: C.teal });
      TX(flowL, 75, 336, "− mixture may leave the music manifold", { "font-size": 13.5, fill: C.sub });
      var rp = panel(g, 490, 120, 420, 265, { title: "BLM — mix in latent space", tcolor: C.teal });
      eqLine(rp, 515, 180, [
        { t: "y = λy" }, { t: "1", m: "sub" }, { t: " + (1 − λ)y" }, { t: "2", m: "sub" }
      ], { "font-size": 19, fill: C.teal });
      var flowR = S("g", {}, rp);
      TX(flowR, 515, 226, "x₁, x₂ → VAE Enc → y₁, y₂ → mix y", { "font-size": 13.5, fill: C.ink });
      TX(flowR, 515, 250, "→ VAE Dec → mel → HiFi-GAN → x", { "font-size": 13.5, fill: C.ink });
      TX(flowR, 515, 274, "→ both y and x feed diffusion training", { "font-size": 13.5, fill: C.ink });
      TX(flowR, 515, 312, "+ blend stays on the music manifold", { "font-size": 13.5, fill: C.teal });
      TX(flowR, 515, 336, "− costs a decoder + vocoder pass", { "font-size": 13.5, fill: C.sub });
      var band = panel(g, 50, 405, 860, 70, { rx: 8 });
      TX(band, 480, 435, "geometry: music points sit on a low-dim manifold; other sounds float off it", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      TX(band, 480, 460, "BAM draws a chord between two points (may exit the manifold) · BLM blends inside it", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.15));
          flowL.setAttribute("opacity", ease((t - 0.15) / 0.15));
          rp.setAttribute("opacity", ease((t - 0.4) / 0.15));
          flowR.setAttribute("opacity", ease((t - 0.55) / 0.15));
          band.setAttribute("opacity", ease((t - 0.75) / 0.15));
        }
      };
    });  /* ---------- scene 5: conditioning schedule ---------- */
  step("Train on audio, fine-tune on text",
    "Audio embeddings reconstruct well early; the text fine-tune matches the test-time condition.",
    function (g) {
      var lp = panel(g, 50, 120, 860, 130, { title: "the conditioning schedule" });
      var b1 = S("g", {}, lp);
      S("rect", { x: 80, y: 175, width: 220, height: 50, rx: 8, fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, b1);
      TX(b1, 190, 197, "audio embedding E", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      TX(b1, 262, 197, "a", { "font-size": 10, fill: C.ink });
      TX(b1, 190, 215, "pretraining phase", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var b2 = S("g", {}, lp);
      S("rect", { x: 370, y: 175, width: 220, height: 50, rx: 8, fill: "#12312a", stroke: C.teal, "stroke-width": 2 }, b2);
      TX(b2, 480, 205, "U-Net diffusion model", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      var b3 = S("g", {}, lp);
      S("rect", { x: 660, y: 175, width: 220, height: 50, rx: 8, fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, b3);
      TX(b3, 770, 197, "text embedding E", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      TX(b3, 842, 197, "t", { "font-size": 10, fill: C.ink });
      TX(b3, 770, 215, "fine-tune phase", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var a1 = sarr(g, 302, 200, 366, 200, C.dim, 2.5);
      var a2 = sarr(g, 592, 200, 656, 200, C.orange, 3);
      TX(g, 624, 186, "fine-tune", { "text-anchor": "middle", "font-size": 12.5, fill: C.orange });
      var lp2 = panel(g, 50, 275, 420, 175, { title: "why both phases?" });
      TX(lp2, 75, 330, "audio embeddings leak low-level signal:", { "font-size": 13.5, fill: C.ink });
      TX(lp2, 75, 354, "good reconstruction early in training", { "font-size": 13.5, fill: C.sub });
      TX(lp2, 75, 390, "but text and audio embeddings are not", { "font-size": 13.5, fill: C.ink });
      TX(lp2, 75, 414, "identically distributed → gap at test time", { "font-size": 13.5, fill: C.sub });
      var rp = panel(g, 490, 275, 420, 175, { title: "the payoff", tcolor: C.teal });
      TX(rp, 515, 330, "FDvgg without mixup:", { "font-size": 14, fill: C.ink });
      TX(rp, 515, 362, "2.40  →  1.75", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(rp, 515, 396, "with BLM:  1.68  (best of all 11 variants)", { "font-size": 13.5, fill: C.sub });
      TX(rp, 515, 424, "pure text training? worse: 32.40 FDpann", { "font-size": 13.5, fill: C.red });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.12));
          b1.setAttribute("opacity", ease((t - 0.1) / 0.12));
          a1.grow(ease((t - 0.2) / 0.12));
          b2.setAttribute("opacity", ease((t - 0.25) / 0.12));
          a2.grow(ease((t - 0.45) / 0.12));
          b3.setAttribute("opacity", ease((t - 0.55) / 0.12));
          lp2.setAttribute("opacity", ease((t - 0.65) / 0.15));
          rp.setAttribute("opacity", ease((t - 0.78) / 0.15));
        }
      };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: BLM + text fine-tune wins",
    "Table 1 + Table 2: best FDvgg 1.68 and IS 1.82, while SIMAA@95 halves from 0.047 to 0.020.",
    function (g) {
      var tp = panel(g, 50, 120, 520, 250, { title: "Table 1 — quality (subset)" });
      var cols = [70, 265, 330, 395, 460, 525];
      var heads = ["Model", "FDpann", "FDvgg", "IS", "KL"];
      var hx = [70, 300, 365, 430, 495];
      var i;
      for (i = 0; i < heads.length; i++) {
        TX(tp, hx[i], 172, heads[i], { "font-size": 13.5, "font-weight": 700, fill: C.sub, "text-anchor": i === 0 ? "start" : "end" });
      }
      var rows = [
        ["AudioLDM (retrained)", "38.92", "3.08", "1.67", "3.65", false],
        ["MusicLDM", "26.67", "2.40", "1.81", "3.80", false],
        ["BLM & Text-Finetune", "26.34", "1.68", "1.82", "3.47", true]
      ];
      var rowEls = [];
      for (i = 0; i < rows.length; i++) {
        var rg = S("g", {}, tp);
        var y = 215 + i * 42;
        if (rows[i][5]) {
          S("rect", { x: 62, y: y - 22, width: 476, height: 34, rx: 6, fill: "#12312a" }, rg);
        }
        TX(rg, 70, y, rows[i][0], { "font-size": 13.5, fill: rows[i][5] ? C.teal : C.ink, "font-weight": rows[i][5] ? 700 : 400 });
        for (var c = 0; c < 4; c++) {
          TX(rg, hx[c + 1], y, rows[i][c + 1], { "font-size": 14, fill: rows[i][5] ? C.teal : C.sub, "text-anchor": "end" });
        }
        rowEls.push(rg);
      }
      S("line", { x1: 70, y1: 238, x2: 540, y2: 238, stroke: C.line, "stroke-width": 1 }, tp);
      TX(tp, 310, 350, "music-CLAP alone already beats AudioLDM", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var np = panel(g, 600, 120, 320, 250, { title: "novelty: SIMAA@95", tcolor: C.teal });
      var v1 = TX(np, 760, 200, "0.047", { "text-anchor": "middle", "font-size": 30, "font-weight": 800, fill: C.red });
      TX(np, 760, 226, "no mixup", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var ar = sarr(np, 760, 240, 760, 285, C.teal, 3);
      var v2 = TX(np, 760, 320, "0.020", { "text-anchor": "middle", "font-size": 30, "font-weight": 800, fill: C.teal });
      TX(np, 760, 346, "with BLM", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var band = panel(g, 50, 395, 870, 62, { rx: 8 });
      TX(band, 485, 424, "listening test (15 subjects): BLM top on quality 2.13 and relevance 2.31;", { "text-anchor": "middle", "font-size": 14.5, fill: C.ink });
      TX(band, 485, 446, "more novelty, better music — from the same 9,000 tracks", { "text-anchor": "middle", "font-size": 13.5, fill: C.teal });
      return {
        update: function (t) {
          tp.setAttribute("opacity", ease(t / 0.12));
          for (var i = 0; i < rowEls.length; i++) rowEls[i].setAttribute("opacity", ease((t - 0.15 - i * 0.12) / 0.12));
          np.setAttribute("opacity", ease((t - 0.45) / 0.12));
          v1.setAttribute("opacity", ease((t - 0.5) / 0.12));
          ar.grow(ease((t - 0.6) / 0.15));
          v2.setAttribute("opacity", ease((t - 0.68) / 0.12));
          band.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "MusicLDM (ICASSP 2024)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen, Wu, Liu et al.: beat-synchronous mixup for text-to-music diffusion — more novelty, less copying", { "font-size": 16, fill: C.sub });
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
      b.textContent = label;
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