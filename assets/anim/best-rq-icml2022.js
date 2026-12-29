/* BEST-RQ (Chiu et al., ICML 2022): self-supervised speech with a random-projection quantizer — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/ipl-interspeech2020.js.
 * Usage: <script src="assets/anim/best-rq-icml2022.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: the frozen random-projection quantizer (Eq 1) ---- */
  step("Eq 1: project the stacked frames with a frozen random matrix A, L2-normalize both sides, and snap to the nearest of 8192 random codes. The index is the label — nothing here is ever trained.",
    "A: Xavier-init, frozen · C: 8192 codes ~ N(0,1), frozen · input normalized to 0 mean / 1 std first",
    function (g) {
      var rnd = mulberry32(11);
      /* left: stacked frames */
      var frames = [];
      for (var i = 0; i < 4; i++) {
        frames.push(S("rect", { x: 56, y: 196 + i * 30, width: 76, height: 24, rx: 4, fill: "#1b2430", stroke: C.blue, "stroke-width": 1.2 }, g));
      }
      TX(g, 94, 330, "4 stacked frames", { "text-anchor": "middle", "font-size": 14 });
      TX(g, 94, 350, "(3 to the left → 4x↓)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      /* projection box */
      var pbox = S("rect", { x: 190, y: 226, width: 150, height: 64, rx: 10, fill: "#131f2e", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 265, 252, "× A  (random)", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 265, 274, "frozen · Xavier", { "text-anchor": "middle", "font-size": 13 });
      var a1 = arrow(g, 140, 258, 44, C.blue);
      var a2 = arrow(g, 346, 258, 60, C.blue);
      /* right: 2-D code scatter */
      var px = 470, py = 150, pw = 250, ph = 220;
      S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#10161d", stroke: C.line }, g);
      S("line", { x1: px + 16, y1: py + ph - 18, x2: px + pw - 12, y2: py + ph - 18, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: px + 16, y1: py + 12, x2: px + 16, y2: py + ph - 18, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, px + pw / 2, py + ph + 24, "projected space (L2-normalized)", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      /* code dots */
      var codes = [], ci;
      for (ci = 0; ci < 14; ci++) {
        codes.push({ x: px + 30 + rnd() * (pw - 60), y: py + 26 + rnd() * (ph - 70) });
      }
      var tgt = { x: px + 150, y: py + 92 };
      /* nearest code = the one closest to tgt; force one near it */
      codes[3] = { x: tgt.x + 26, y: tgt.y - 18 };
      var dots = codes.map(function (c) {
        return S("circle", { cx: c.x, cy: c.y, r: 5, fill: C.dim }, g);
      });
      var ring = S("circle", { cx: codes[3].x, cy: codes[3].y, r: 11, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var link = S("line", { x1: tgt.x, y1: tgt.y, x2: codes[3].x, y2: codes[3].y, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      var dot = S("circle", { cx: 380, cy: 258, r: 7, fill: C.orange, opacity: 0 }, g);
      TX(g, tgt.x - 8, tgt.y + 34, "nearest code", { "text-anchor": "end", "font-size": 13, fill: C.teal, opacity: 0 }).setAttribute("class", "s1note");
      var note = g.lastChild;
      /* label chip */
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: 770, y: 226, width: 140, height: 64, rx: 10, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, chip);
      TX(chip, 840, 252, "label  y = 897", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(chip, 840, 276, "argmin over 8192 codes", { "text-anchor": "middle", "font-size": 12.5 });
      var a3 = arrow(g, 726, 258, 38, C.teal);
      TX(g, 480, 430, "❄ nothing in this scene receives a gradient", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(g, 480, 456, "Normalizing the input to 0 mean / 1 std keeps the projection from collapsing onto a few of the 8192 codes.", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim });
      return {
        update: function (e) {
          var i;
          for (i = 0; i < 4; i++) frames[i].setAttribute("opacity", ease(clamp(e * 6 - i, 0, 1)));
          a1.grow(ease(clamp(e * 5 - 0.8, 0, 1)));
          a2.grow(ease(clamp(e * 5 - 1.6, 0, 1)));
          var pm = ease(clamp((e - 0.3) / 0.3, 0, 1));
          dot.setAttribute("opacity", pm > 0 ? 1 : 0);
          dot.setAttribute("cx", lerp(380, tgt.x, pm));
          dot.setAttribute("cy", lerp(258, tgt.y, pm));
          var hl = ease(clamp((e - 0.65) / 0.15, 0, 1));
          ring.setAttribute("opacity", hl);
          link.setAttribute("opacity", hl);
          note.setAttribute("opacity", hl);
          dots.forEach(function (d, k) { d.setAttribute("fill", k === 3 && hl > 0.5 ? C.teal : C.dim); });
          a3.grow(ease(clamp((e - 0.75) / 0.12, 0, 1)));
          chip.setAttribute("opacity", ease(clamp((e - 0.85) / 0.15, 0, 1)));
        }
      };
    });
  /* ---- Scene 2: masked-label pre-training ---- */
  step("Pre-training is fill-in-the-blank: mask 300-400 ms spans, replace them with Gaussian noise, and train the Conformer (softmax over 8192 codes) to predict the frozen labels at the masked frames.",
    "mask prob 0.01-0.02 · span 400 ms non-streaming / 300 ms streaming · noise ~ N(0, 0.1) · cross-entropy on masked frames only",
    function (g) {
      var rnd = mulberry32(23);
      var NF = 22, fw = 34, x0 = 52, y0 = 130;
      var cells = [], k;
      for (k = 0; k < NF; k++) {
        cells.push(S("rect", { x: x0 + k * (fw + 4), y: y0, width: fw, height: 34, rx: 5, fill: "#1b2430", stroke: C.line, "stroke-width": 1 }, g));
      }
      TX(g, x0, y0 - 12, "input frames (10 ms stride, 80-dim log-mel)", { "font-size": 14, fill: C.dim });
      var M0 = 7, M1 = 13; /* masked span */
      var noise = [];
      for (k = M0; k <= M1; k++) {
        var cx = x0 + k * (fw + 4) + fw / 2;
        noise.push(S("circle", { cx: cx + (rnd() - 0.5) * 16, cy: y0 + 17 + (rnd() - 0.5) * 16, r: 2.2, fill: C.red, opacity: 0 }, g));
      }
      var spanTx = TX(g, x0 + M0 * (fw + 4) + (M1 - M0 + 1) * (fw + 4) / 2, y0 + 62, "masked span → noise", { "text-anchor": "middle", "font-size": 14, fill: C.red, opacity: 0 });
      /* encoder box */
      var enc = S("rect", { x: 150, y: 260, width: 300, height: 76, rx: 12, fill: "#1b2430", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 300, 292, "Conformer encoder 0.6B", { "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: C.orange });
      TX(g, 300, 318, "the only part that learns", { "text-anchor": "middle", "font-size": 14 });
      var ea = S("path", { d: "M300 230 V252", fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var eah = S("path", { d: "M300 260 l-6 -10 h12 z", fill: C.orange, opacity: 0 }, g);
      /* prediction chips for masked frames */
      TX(g, 520, 250, "predict labels at masked frames:", { "font-size": 15, fill: C.sub });
      var chips = [];
      var labs = [897, 139, 23, 4981, 2750, 6079, 44];
      for (k = 0; k < labs.length; k++) {
        var cg = S("g", { opacity: 0 }, g);
        var cxx = 520 + (k % 4) * 100, cyy = 268 + Math.floor(k / 4) * 56;
        S("rect", { x: cxx, y: cyy, width: 88, height: 44, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 1.5 }, cg);
        TX(cg, cxx + 44, cyy + 20, "y = " + labs[k], { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
        TX(cg, cxx + 44, cyy + 37, "softmax hit ✓", { "text-anchor": "middle", "font-size": 11.5, fill: C.dim });
        chips.push(cg);
      }
      /* loss meter */
      var lossTx = TX(g, 520, 410, "cross-entropy on masked frames:  6.9", { "font-size": 16, fill: C.ink });
      var barBg = S("rect", { x: 520, y: 424, width: 380, height: 12, rx: 6, fill: "#1b2430" }, g);
      var barFg = S("rect", { x: 520, y: 424, width: 380, height: 12, rx: 6, fill: C.red }, g);
      var frozen = TX(g, 150, 380, "❄ A and C frozen — labels never change", { "font-size": 15, fill: C.sub });
      var frozen2 = TX(g, 150, 406, "targets come from scene 1; gradients flow to θ only", { "font-size": 14, fill: C.dim });
      return {
        update: function (e) {
          var i;
          for (i = 0; i < NF; i++) cells[i].setAttribute("opacity", ease(clamp(e * 8 - i * 0.25, 0, 1)));
          var mk = ease(clamp((e - 0.25) / 0.15, 0, 1));
          for (i = M0; i <= M1; i++) {
            cells[i].setAttribute("fill", mk > 0.5 ? "#241a20" : "#1b2430");
            cells[i].setAttribute("stroke", mk > 0.5 ? C.red : C.line);
          }
          noise.forEach(function (n) { n.setAttribute("opacity", mk); });
          spanTx.setAttribute("opacity", mk);
          ea.setAttribute("opacity", ease(clamp((e - 0.4) / 0.1, 0, 1)));
          eah.setAttribute("opacity", ease(clamp((e - 0.4) / 0.1, 0, 1)));
          enc.setAttribute("stroke-width", 2 + Math.sin(e * 20) * (e > 0.4 && e < 0.95 ? 1 : 0));
          frozen.setAttribute("opacity", ease(clamp((e - 0.45) / 0.1, 0, 1)));
          frozen2.setAttribute("opacity", ease(clamp((e - 0.5) / 0.1, 0, 1)));
          chips.forEach(function (c, j) { c.setAttribute("opacity", ease(clamp((e - 0.55 - j * 0.04) / 0.08, 0, 1))); });
          var lm = ease(clamp((e - 0.6) / 0.35, 0, 1));
          lossTx.textContent = "cross-entropy on masked frames:  " + lerp(6.9, 0.4, lm).toFixed(1);
          barFg.setAttribute("width", 380 * lerp(1, 0.06, lm));
          barFg.setAttribute("fill", lm > 0.6 ? C.teal : C.red);
        }
      };
    });
  /* ---- Scene 3: streaming-safe pre-training ---- */
  step("Because the quantizer is detached, pre-training can use exactly the context the deployment model gets: streaming BEST-RQ pre-trains past-only (attention: current + 64 past frames) and still wins on WER and latency.",
    "Table 2: non-streaming pre-train → rel. latency −16.3 ms · streaming pre-train → −130.9 ms, same WERs 2.5 / 6.9 / 2.8 / 6.6",
    function (g) {
      function timeline(y, label, sub) {
        TX(g, 60, y - 34, label, { "font-size": 17, "font-weight": 800, fill: C.ink });
        TX(g, 60, y - 14, sub, { "font-size": 13.5, fill: C.dim });
        S("line", { x1: 120, y1: y, x2: 880, y2: y, stroke: C.line, "stroke-width": 2 }, g);
        var i;
        for (i = 0; i <= 38; i++) {
          S("line", { x1: 120 + i * 20, y1: y - 5, x2: 120 + i * 20, y2: y + 5, stroke: C.dim, "stroke-width": 1 }, g);
        }
        TX(g, 890, y + 5, "t", { "font-size": 14, fill: C.dim });
      }
      /* panel 1: non-streaming pre-train */
      timeline(170, "Non-streaming pre-train", "conv sees 3 future frames · attention stays past-only");
      var w1 = S("rect", { x: 640, y: 158, width: 8, height: 24, rx: 4, fill: C.teal, opacity: 0.22 }, g);
      var f1 = S("rect", { x: 640, y: 158, width: 8, height: 24, rx: 4, fill: C.blue, opacity: 0.35 }, g);
      S("line", { x1: 640, y1: 138, x2: 640, y2: 202, stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 640, 132, "now", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      var l1 = TX(g, 400, 216, "self-attention: current + previous 64 frames", { "text-anchor": "middle", "font-size": 13.5, fill: C.teal, opacity: 0 });
      var l1b = TX(g, 762, 160, "conv: +3 future", { "font-size": 13, fill: C.blue, opacity: 0 });
      /* panel 2: streaming pre-train */
      timeline(330, "Streaming pre-train", "strictly causal — what the deployed model may ever see");
      var w2 = S("rect", { x: 640, y: 318, width: 8, height: 24, rx: 4, fill: C.teal, opacity: 0.22 }, g);
      S("line", { x1: 640, y1: 298, x2: 640, y2: 362, stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 640, 292, "now", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      var l2 = TX(g, 400, 376, "self-attention: current + previous 64 frames", { "text-anchor": "middle", "font-size": 13.5, fill: C.teal, opacity: 0 });
      var xf = S("g", { opacity: 0 }, g);
      S("line", { x1: 652, y1: 316, x2: 692, y2: 352, stroke: C.red, "stroke-width": 3 }, xf);
      S("line", { x1: 692, y1: 316, x2: 652, y2: 352, stroke: C.red, "stroke-width": 3 }, xf);
      TX(g, 712, 340, "no future context", { "font-size": 13.5, fill: C.red });
      /* notes */
      var n1 = TX(g, 60, 430, "Streaming Conformer 0.6B: 3 layers bottom → 2x stack → 20 layers top · 1024 dim · FFN 4096", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 458, "Fine-tune from non-streaming weights: keep only the past-facing convolution kernels.", { "font-size": 14.5, fill: C.dim, opacity: 0 });
      return {
        update: function (e) {
          var m1 = ease(clamp((e - 0.1) / 0.25, 0, 1));
          w1.setAttribute("x", 640 - 368 * m1); w1.setAttribute("width", 8 + 368 * m1);
          f1.setAttribute("width", 8 + 60 * ease(clamp((e - 0.3) / 0.15, 0, 1)));
          l1.setAttribute("opacity", ease(clamp((e - 0.35) / 0.1, 0, 1)));
          l1b.setAttribute("opacity", ease(clamp((e - 0.4) / 0.1, 0, 1)));
          var m2 = ease(clamp((e - 0.5) / 0.25, 0, 1));
          w2.setAttribute("x", 640 - 368 * m2); w2.setAttribute("width", 8 + 368 * m2);
          l2.setAttribute("opacity", ease(clamp((e - 0.7) / 0.1, 0, 1)));
          xf.setAttribute("opacity", ease(clamp((e - 0.75) / 0.1, 0, 1)));
          n1.setAttribute("opacity", ease(clamp((e - 0.82) / 0.1, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((e - 0.88) / 0.1, 0, 1)));
        }
      };
    });

  /* ---- Scene 4: quantizer quality ≠ SSL quality (Table 5) ---- */
  step("Table 5's negative result: as direct ASR input the Transformer VQ-VAE quantizer beats the random one by ~37 WER points — but after self-supervised pre-training and fine-tuning, all three quantizers land within 0.2 points.",
    "direct ASR: 25M Conformer+CTC fed quantized labels only · SSL: 0.6B non-streaming, LibriLight pre-train → LibriSpeech 960h fine-tune",
    function (g) {
      var base = 430, sc = 3.8;
      var groups = [
        { cx: 190, name: "Random 1M (BEST-RQ)", direct: 72.8, ssl: 2.9 },
        { cx: 480, name: "Projection VQ-VAE 1M", direct: 75.2, ssl: 2.9 },
        { cx: 770, name: "Transformer VQ-VAE 10M", direct: 36.1, ssl: 3.1 }
      ];
      S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 74, base + 5, "0", { "text-anchor": "end", "font-size": 13, fill: C.dim });
      var bars = [], vals = [], i;
      for (i = 0; i < groups.length; i++) {
        var gd = groups[i];
        var bd = S("rect", { x: gd.cx - 58, y: base, width: 52, height: 0, rx: 4, fill: C.orange }, g);
        var bs = S("rect", { x: gd.cx + 6, y: base, width: 52, height: 0, rx: 4, fill: C.teal }, g);
        bars.push([bd, bs]);
        vals.push([
          TX(g, gd.cx - 32, base - 8, gd.direct.toFixed(1), { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 }),
          TX(g, gd.cx + 32, base - 8, gd.ssl.toFixed(1), { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 })
        ]);
        TX(g, gd.cx, base + 28, gd.name, { "text-anchor": "middle", "font-size": 14.5, fill: C.sub });
        TX(g, gd.cx, base + 48, "test-other WER (%)", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      }
      legend(g, [{ c: C.orange, label: "direct ASR input (25M)" }, { c: C.teal, label: "SSL pre-train → fine-tune (0.6B)" }], 128);
      var ann = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 96, width: 360, height: 64, rx: 10, fill: "#131f2e", stroke: C.blue, "stroke-width": 1.5 }, ann);
      TX(ann, 740, 122, "37-point gap as direct input", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(ann, 740, 146, "→ 0.2-point gap after fine-tuning", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      return {
        update: function (e) {
          var j;
          for (j = 0; j < 3; j++) {
            var t1 = ease(clamp((e - 0.08 - j * 0.12) / 0.2, 0, 1));
            var t2 = ease(clamp((e - 0.2 - j * 0.12) / 0.2, 0, 1));
            var hd = groups[j].direct * sc * t1, hs = groups[j].ssl * sc * t2;
            bars[j][0].setAttribute("height", hd); bars[j][0].setAttribute("y", base - hd);
            bars[j][1].setAttribute("height", hs); bars[j][1].setAttribute("y", base - hs);
            vals[j][0].setAttribute("opacity", t1 > 0.95 ? 1 : 0);
            vals[j][0].setAttribute("y", base - hd - 8);
            vals[j][1].setAttribute("opacity", t2 > 0.95 ? 1 : 0);
            vals[j][1].setAttribute("y", base - hs - 8);
          }
          ann.setAttribute("opacity", ease(clamp((e - 0.72) / 0.15, 0, 1)));
        }
      };
    });  /* ---- Scene 5: headline — streaming wins on WER and latency (Table 2) ---- */
  step("Headline (Table 2): with the same 0.6B streaming Conformer and streaming pre-training, BEST-RQ posts the best test-other WER (6.6) and the largest latency cut (−130.9 ms, 0.3 ms ahead of wav2vec 2.0) — the accuracy is not bought by delaying output.",
    "LibriLight pre-train → LibriSpeech 960h fine-tune · relative latency vs Conformer 0.1B baseline (negative = earlier words)",
    function (g) {
      TX(g, 60, 130, "test-other WER (%)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var rows = [
        { n: "Conformer 0.1B", v: 9.8, c: C.dim },
        { n: "Conformer 0.6B", v: 9.4, c: C.dim },
        { n: "w2v-BERT", v: 8.1, c: C.blue },
        { n: "wav2vec 2.0", v: 7.9, c: C.blue },
        { n: "BEST-RQ", v: 6.6, c: C.teal }
      ];
      var bars = [], vts = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 160 + i * 46;
        TX(g, 250, y + 17, rows[i].n, { "text-anchor": "end", "font-size": 15, fill: rows[i].c === C.dim ? C.sub : C.ink, "font-weight": rows[i].c === C.teal ? 800 : 400 });
        bars.push(S("rect", { x: 262, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c, opacity: rows[i].c === C.dim ? 0.55 : 1 }, g));
        vts.push(TX(g, 272, y + 18, "", { "font-size": 15, "font-weight": 700, fill: rows[i].c === C.teal ? C.teal : C.sub, opacity: 0 }));
      }
      var glow = S("rect", { x: 44, y: 336, width: 620, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      /* right: latency panel */
      TX(g, 700, 130, "relative latency (ms)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var zy = 210;
      S("line", { x1: 690, y1: zy, x2: 920, y2: zy, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 682, zy + 5, "0", { "text-anchor": "end", "font-size": 13, fill: C.dim });
      var lb1 = S("rect", { x: 730, y: zy, width: 56, height: 0, rx: 4, fill: C.red }, g);
      var lv1 = TX(g, 758, zy - 30, "+15.3", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      TX(g, 758, zy + 26, "Conformer 0.6B", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      var lb2 = S("rect", { x: 830, y: zy, width: 56, height: 0, rx: 4, fill: C.teal }, g);
      var lv2 = TX(g, 858, zy + 210, "−130.9", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 858, zy + 262, "BEST-RQ (streaming)", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      var lnote = TX(g, 805, 154, "w2v2 −130.6 · w2v-BERT −117.1", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim, opacity: 0 });
      var kick = TX(g, 480, 452, "Lower WER and earlier words than both SSL baselines — at the same model size.", { "text-anchor": "middle", "font-size": 16.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      return {
        update: function (e) {
          for (i = 0; i < rows.length; i++) {
            var t = ease(clamp((e - 0.05 - i * 0.09) / 0.2, 0, 1));
            var w = rows[i].v * 34 * t;
            bars[i].setAttribute("width", w);
            vts[i].setAttribute("opacity", t > 0.95 ? 1 : 0);
            vts[i].setAttribute("x", 272 + w);
            vts[i].textContent = rows[i].v.toFixed(1);
          }
          glow.setAttribute("opacity", ease(clamp((e - 0.55) / 0.1, 0, 1)));
          var t1 = ease(clamp((e - 0.5) / 0.15, 0, 1));
          lb1.setAttribute("height", 15.3 * 1.5 * t1);
          lb1.setAttribute("y", zy - 15.3 * 1.5 * t1);
          lv1.setAttribute("opacity", t1 > 0.95 ? 1 : 0);
          lv1.setAttribute("y", zy - 15.3 * 1.5 - 10);
          var t2 = ease(clamp((e - 0.65) / 0.2, 0, 1));
          lb2.setAttribute("height", 130.9 * 1.5 * t2);
          lv2.setAttribute("opacity", t2 > 0.95 ? 1 : 0);
          lv2.setAttribute("y", zy + 130.9 * 1.5 * t2 + 20);
          lnote.setAttribute("opacity", ease(clamp((e - 0.8) / 0.1, 0, 1)));
          kick.setAttribute("opacity", ease(clamp((e - 0.85) / 0.12, 0, 1)));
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
    TX(svg, 40, 54, "BEST-RQ 2022: frozen random labels for speech", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "No learned quantizer — a random matrix and codebook train the encoder; streaming wins on WER and latency.", { "font-size": 14.5, fill: C.sub });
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