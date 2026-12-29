/* AutoVC: Zero-Shot Voice Style Transfer with Only Autoencoder Loss (ICML 2019)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/autovc-icml2019.js"></script>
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

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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

  /* ============ scene 1 — the problem: many speakers, no pairs ============ */
  step("Zero-shot voice conversion: say speaker A's words in speaker B's voice — with zero paired training data.",
    "Old VC needs aligned pairs from the same sentence; AutoVC trains on each speaker's data separately",
    function (g) {
      TX(g, 40, 126, "Classic voice conversion needs parallel data — the SAME sentence from every speaker",
        { "font-size": 16, fill: C.sub });
      /* two rows of spectrogram-ish strips */
      var rows = [
        { y: 150, name: "speaker A", c: C.blue, txt: "\"the weather is nice today\"" },
        { y: 214, name: "speaker B", c: C.violet, txt: "\"the weather is nice today\"" }
      ];
      var strips = [], i, j;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, rows[i].y + 22, rows[i].name, { "font-size": 15, "font-weight": 700, fill: rows[i].c });
        for (j = 0; j < 14; j++) {
          strips.push(S("rect", {
            x: 190 + j * 44, y: rows[i].y, width: 38, height: 30, rx: 3,
            fill: rows[i].c, opacity: 0
          }, g));
        }
      }
      var pair = TX(g, 40, 276, "aligned pairs:  (A's utterance, B's identical utterance)  — expensive to collect",
        { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var goal = TX(g, 40, 322, "AutoVC's goal:  A's words  +  B's timbre  →  speech nobody ever recorded",
        { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      var note = TX(g, 40, 362, "each speaker only needs their OWN recordings — many-to-many, zero-shot to new voices",
        { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "speakers (train)" },
        { x: 470, c: C.violet, label: "utterance pairs needed" },
        { x: 770, c: C.teal, label: "conversion directions at test" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 2.2, 0, 1)), j2;
          for (j2 = 0; j2 < strips.length; j2++)
            strips[j2].setAttribute("opacity", clamp(e * strips.length - j2, 0, 1) * 0.85);
          pair.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)));
          goal.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.78) * 4, 0, 1)));
          ctr.set(["40+", "0", "any → any"]);
        }
      };
    });

  /* ============ scene 2 — the framework: two encoders, one bottleneck ============ */
  step("Two encoders split speech: Ec extracts content, Es extracts speaker. A decoder recombines them.",
    "AutoVC = autoencoder:  ħ = D( Ec(x1), Es(x2) ) — content from utterance 1, voice from utterance 2",
    function (g) {
      TX(g, 40, 122, "One autoencoder, two content paths and one speaker path", { "font-size": 16, fill: C.sub });
      /* boxes */
      function box(x, y, w, h, label, col, fs) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.6 }, g);
        return TX(g, x + w / 2, y + h / 2 + 6, label, { "font-size": fs || 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
      }
      function arrow(x1, y1, x2, y2, col) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
        S("path", { d: "M " + (x2 - 8) + " " + (y2 - 5) + " L " + x2 + " " + y2 + " L " + (x2 - 8) + " " + (y2 + 5) + " Z", fill: col }, g);
      }
      var e1 = box(40, 150, 170, 56, "x₁  source speech", C.blue, 15);
      var e2 = box(40, 250, 170, 56, "x₂  target voice", C.violet, 15);
      var ec = box(280, 150, 130, 56, "Ec  content", C.blue, 15);
      var es = box(280, 250, 130, 56, "Es  speaker", C.violet, 15);
      box(480, 196, 150, 60, "", C.orange, 15);
      TX(g, 555, 221, "bottleneck", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 555, 241, "32 dims", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var dec = box(700, 196, 150, 60, "Decoder D", C.teal, 16);
      arrow(210, 178, 276, 178, C.blue);
      arrow(210, 278, 276, 278, C.violet);
      arrow(410, 178, 476, 220, C.blue);
      arrow(410, 278, 476, 232, C.violet);
      arrow(630, 226, 696, 226, C.orange);
      var out = TX(g, 775, 288, "→  x₁ in x₂'s voice", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 40, 356, "Es is a GE2E speaker encoder (pretrained); Ec keeps linguistic content only",
        { "font-size": 15, fill: C.dim, opacity: 0 });
      var eq = TX(g, 40, 396, "loss = reconstruction  +  λ · content consistency   —   no adversarial terms, no pairs",
        { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          out.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.65) * 4, 0, 1)));
          eq.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — bottleneck: the whole trick ============ */
  step("A narrow information bottleneck (32 dims) is what forces disentanglement — no GAN needed.",
    "Bottleneck sweep: 256 dims → 70.5% speaker leaks; 16 dims → 34.6 error; 32 dims → 12.0% leaks, 8.59 error",
    function (g) {
      TX(g, 40, 122, "Widening the bottleneck lets speaker identity leak into the content code",
        { "font-size": 16, fill: C.sub });
      var cases = [
        { name: "Narrow — 16 dims", leak: 0.10, err: 0.55, cls: "34.6 error, 7.50% leaks", c: C.red, verdict: "too tight: content is lost" },
        { name: "AutoVC — 32 dims", leak: 0.16, err: 0.18, cls: "8.59 error, 12.0% leaks", c: C.teal, verdict: "just right" },
        { name: "Wide — 256 dims", leak: 0.95, err: 0.62, cls: "3.85 error, 70.5% leaks", c: C.orange, verdict: "too loose: speaker leaks" }
      ];
      var rows = [], i;
      for (i = 0; i < cases.length; i++) {
        var y = 156 + i * 78;
        rows.push({
          bg: S("rect", { x: 40, y: y, width: 880, height: 62, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1, opacity: 0 }, g),
          nm: TX(g, 58, y + 26, cases[i].name, { "font-size": 16, "font-weight": 800, fill: cases[i].c, opacity: 0 }),
          vd: TX(g, 58, y + 50, cases[i].verdict, { "font-size": 14, fill: C.dim, opacity: 0 }),
          bar: S("rect", { x: 430, y: y + 12, width: 0, height: 22, rx: 4, fill: cases[i].c, opacity: 0.9 }, g),
          cls: TX(g, 902, y + 40, cases[i].cls, { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "end", opacity: 0 })
        });
      }
      TX(g, 430, 150, "speaker-classifier accuracy on the bottleneck (lower = more disentangled)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var hint = TX(g, 40, 400, "Chou et al. needed adversarial training for 45.1% accuracy on 20 speakers;",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var hint2 = TX(g, 40, 424, "AutoVC's bottleneck alone reaches 14.2% — and needs no discriminator at all.",
        { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var j, e;
          for (j = 0; j < rows.length; j++) {
            e = ease(clamp(t * 2.4 - j * 0.22, 0, 1));
            rows[j].bg.setAttribute("opacity", e);
            rows[j].nm.setAttribute("opacity", e);
            rows[j].vd.setAttribute("opacity", e);
            rows[j].cls.setAttribute("opacity", ease(clamp(t * 2.4 - j * 0.22 - 0.2, 0, 1)));
            rows[j].bar.setAttribute("width", 230 * cases[j].leak * e);
          }
          hint.setAttribute("opacity", ease(clamp((t - 0.82) * 5, 0, 1)));
          hint2.setAttribute("opacity", ease(clamp((t - 0.9) * 5, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — architecture: copy up/down-sample ×32 ============ */
  step("The decoder downsamples content 32× by copying, then upsamples by repeating — no strided convs.",
    "Mel content at 62.5 Hz ×32 copy-downsample → decoder → waveform; frozen WaveNet vocoder renders 16 kHz",
    function (g) {
      TX(g, 40, 122, "Frame-rate juggling: 80-bin mel at 62.5 Hz, waveform at 16 kHz",
        { "font-size": 16, fill: C.sub });
      /* mel strip */
      TX(g, 40, 158, "content C₁  (T/32 frames × 512)", { "font-size": 14, fill: C.blue });
      var mel = [], i;
      for (i = 0; i < 10; i++)
        mel.push(S("rect", { x: 40 + i * 26, y: 168, width: 22, height: 26, rx: 3, fill: C.blue, opacity: 0.85 }, g));
      /* waveform strip */
      TX(g, 340, 158, "target waveform  (T frames × 1)", { "font-size": 14, fill: C.teal });
      var wave = [];
      for (i = 0; i < 320; i++)
        wave.push(S("rect", { x: 340 + i * 1.8, y: 181 - 13 * Math.abs(Math.sin(i * 0.7)), width: 1.2, height: 26 * Math.abs(Math.sin(i * 0.7)) + 2, fill: C.teal, opacity: 0.8 }, g));
      /* arrows down/up */
      var dn = TX(g, 168, 246, "copy-upsample ×32:  each mel frame repeats 32× into a T-frame track",
        { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var strip2 = [], up;
      up = S("rect", { x: 40, y: 262, width: 0, height: 26, rx: 3, fill: C.orange, opacity: 0.85 }, g);
      var dec = S("rect", { x: 40, y: 316, width: 580, height: 44, rx: 8, fill: "none", stroke: C.violet, "stroke-width": 1.6, opacity: 0 }, g);
      var decTx = TX(g, 330, 344, "concatenate  →  3 conv layers  →  3-layer BiLSTM (1024)  →  1×1 conv", { "font-size": 15, "font-weight": 700, fill: C.violet, "text-anchor": "middle", opacity: 0 });
      var post = TX(g, 40, 392, "+ 5-layer conv post-net adds the residual  →  X̃  →  frozen WaveNet vocoder → 16 kHz audio",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 520, c: C.blue, label: "mel frames" },
        { x: 700, c: C.orange, label: "repeat factor" },
        { x: 880, c: C.teal, label: "audio rate" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.4, 0, 1)), j;
          for (j = 0; j < mel.length; j++)
            mel[j].setAttribute("opacity", clamp(e * 12 - j, 0, 1) * 0.85);
          dn.setAttribute("opacity", ease(clamp((t - 0.42) * 4, 0, 1)));
          var u = ease(clamp((t - 0.5) * 3, 0, 1));
          up.setAttribute("width", 580 * u);
          dec.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)));
          decTx.setAttribute("opacity", ease(clamp((t - 0.68) * 4, 0, 1)));
          post.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)));
          ctr.set(["T/32", "×32", "16 kHz"]);
        }
      };
    });

  /* ============ scene 5 — training: self-reconstruction ============ */
  step("No pairs needed for training: convert a utterance to ITS OWN speaker embedding, reconstruct it.",
    "Self-reconstruction: D(Ec(x), Es(x)) ≈ x, plus content re-encode consistency — that loss is enough",
    function (g) {
      TX(g, 40, 122, "Training a speaker on their own recordings only — the data never needs a partner",
        { "font-size": 16, fill: C.sub });
      /* loop diagram */
      function box(x, y, w, h, label, col, fs) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.6 }, g);
        return TX(g, x + w / 2, y + h / 2 + 6, label, { "font-size": fs || 15, "font-weight": 700, fill: col, "text-anchor": "middle" });
      }
      box(60, 160, 150, 52, "x  (utterance)", C.blue, 15);
      box(270, 160, 130, 52, "Ec(x) → C₁", C.blue, 14);
      box(270, 250, 130, 52, "Es(x) → S₁", C.violet, 14);
      box(470, 200, 150, 56, "Decoder D", C.teal, 15);
      box(690, 200, 170, 56, "x′  reconstruction", C.orange, 14);
      S("line", { x1: 210, y1: 186, x2: 266, y2: 186, stroke: C.blue, "stroke-width": 2 }, g);
      S("line", { x1: 210, y1: 196, x2: 266, y2: 262, stroke: C.violet, "stroke-width": 2 }, g);
      S("line", { x1: 400, y1: 186, x2: 466, y2: 218, stroke: C.blue, "stroke-width": 2 }, g);
      S("line", { x1: 400, y1: 276, x2: 466, y2: 240, stroke: C.violet, "stroke-width": 2 }, g);
      S("line", { x1: 620, y1: 228, x2: 686, y2: 228, stroke: C.teal, "stroke-width": 2 }, g);
      var loop = S("path", { d: "M 775 256 Q 775 330 480 330 Q 130 330 130 216", stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 5" }, g);
      var loopTx = TX(g, 480, 308, "compare x′ back to x", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var l1 = TX(g, 60, 364, "L_recon = ‖x − x′‖²",
        { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 });
      var l1b = TX(g, 380, 364, "L_content = ‖x − D(Ec(x′), Es(x′))‖₁",
        { "font-size": 17, "font-weight": 800, fill: C.ink, opacity: 0 });
      var l2 = TX(g, 60, 392, "Theorem 1: if content and speaker are truly disentangled, the autoencoder loss ALONE cannot cheat —",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var l3 = TX(g, 60, 414, "a low-rank content code plus speaker-vector identity is the only way to reduce it.",
        { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          loopTx.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)));
          l1.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
          l1b.setAttribute("opacity", ease(clamp((t - 0.64) * 4, 0, 1)));
          l2.setAttribute("opacity", ease(clamp((t - 0.74) * 4, 0, 1)));
          l3.setAttribute("opacity", ease(clamp((t - 0.85) * 4, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: Table 1 + MOS ============ */
  step("Headline: a 32-dim bottleneck cuts speaker leaks to 12.0%; MOS > 3 in every zero-shot direction.",
    "VCTK many-to-many: AutoVC MOS > 3 in all 90 speaker pairs; narrow/wide bottlenecks: 7.50% / 70.5% leaks",
    function (g) {
      TX(g, 40, 122, "Table 1 — bottleneck width vs. quality (VCTK, 40 seen speakers)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* mini table */
      var cols = ["variant", "recon err ↓", "speaker-cls acc ↓", "dims"];
      var rowsT = [
        ["Narrow", "34.6", "7.50%", "16"],
        ["AutoVC", "8.59", "12.0%", "32"],
        ["Wide", "3.85", "70.5%", "256"]
      ];
      var hdr = [], body = [], i, j;
      for (j = 0; j < cols.length; j++)
        hdr.push(TX(g, 60 + j * 190, 162, cols[j], { "font-size": 14, "font-weight": 700, fill: C.dim, opacity: 0 }));
      for (i = 0; i < rowsT.length; i++)
        for (j = 0; j < cols.length; j++)
          body.push({
            el: TX(g, 60 + j * 190, 196 + i * 30, rowsT[i][j], {
              "font-size": 16, "font-weight": i === 1 ? 800 : 400,
              fill: i === 1 ? C.teal : C.sub, opacity: 0
            }),
            k: i * 4 + j
          });
      var hi = TX(g, 40, 316, "Zero-shot MOS (MTurk, 1–5): AutoVC > 3 in all 90 train→eval directions",
        { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      var bars = [], names = ["VCC 2016", "AutoVC", "SOTA TTS"];
      var vals = [0.72, 0.86, 0.92];
      for (i = 0; i < bars.length; i++) bars.push(0);
      var bEls = [];
      for (i = 0; i < 3; i++) {
        bEls.push(S("rect", { x: 300, y: 340 + i * 26, width: 0, height: 18, rx: 4, fill: i === 1 ? C.teal : C.blue, opacity: 0.85 }, g));
        TX(g, 60, 354 + i * 26, names[i], { "font-size": 14, fill: C.sub });
      }
      var note = TX(g, 620, 354, "naturalness MOS ≈ 4.5 — close to studio TTS;",
        { "font-size": 14, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 620, 378, "similarity gap remains on UNSEEN voices.",
        { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 700, c: C.teal, label: "leaks @ 32 dims" },
        { x: 880, c: C.orange, label: "leaks @ 256 dims" },
        { x: 520, c: C.blue, label: "MOS all groups" }
      ]);
      return {
        update: function (t) {
          var j2;
          for (j2 = 0; j2 < hdr.length; j2++) hdr[j2].setAttribute("opacity", ease(clamp(t * 4 - j2 * 0.1, 0, 1)));
          for (j2 = 0; j2 < body.length; j2++)
            body[j2].el.setAttribute("opacity", ease(clamp(t * 3 - body[j2].k * 0.05, 0, 1)));
          hi.setAttribute("opacity", ease(clamp((t - 0.4) * 4, 0, 1)));
          var e = ease(clamp((t - 0.5) * 3, 0, 1)), i2;
          for (i2 = 0; i2 < 3; i2++) bEls[i2].setAttribute("width", 280 * vals[i2] * clamp(e * 3 - i2, 0, 1));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)));
          note2.setAttribute("opacity", ease(clamp((t - 0.85) * 4, 0, 1)));
          ctr.set(["12.0%", "70.5%", "> 3"]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "AutoVC: swap any voice with one autoencoder",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Split speech into content + speaker, recombine through a 32-dim bottleneck — trained without any pairs.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();
