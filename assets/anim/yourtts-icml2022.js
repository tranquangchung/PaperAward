/* YourTTS — Towards Zero-Shot Multi-Speaker TTS and Zero-Shot Voice Conversion (ICML 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/yourtts-icml2022.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the challenge: one model, three languages ============ */
  step("YourTTS trains one VITS model on English, Portuguese and French — then speaks voices it never saw.",
    "VCTK: 44 h / 109 speakers (EN) · TTS-Portuguese: ~10 h / 1 speaker · M-AILABS French: 2F 104 h + 3M 71 h",
    function (g) {
      var cards = [
        { x: 40, c: C.blue, t: "English — VCTK", l: ["44 h studio speech,", "109 speakers, many accents"] },
        { x: 350, c: C.teal, t: "Portuguese — MLS", l: ["Brazilian read speech;", "all of PT comes from", "a single speaker"] },
        { x: 660, c: C.orange, t: "French — M-AILABS", l: ["2 female (104 h) +", "3 male (71 h) readers"] }
      ];
      var groups = [], i, j;
      for (i = 0; i < cards.length; i++) {
        var col = cards[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: col.x, y: 124, width: 260, height: 132, rx: 10, fill: "#121820", stroke: col.c, "stroke-width": 1.5 }, gg);
        TX(gg, col.x + 20, 158, col.t, { "font-size": 17, "font-weight": 800, fill: col.c });
        for (j = 0; j < col.l.length; j++) {
          TX(gg, col.x + 20, 190 + j * 24, col.l[j], { "font-size": 14, fill: C.sub });
        }
        groups.push(gg);
      }
      S("line", { x1: 40, y1: 316, x2: 470, y2: 316, stroke: C.line, "stroke-width": 1 }, g);
      var d = "", x;
      for (x = 0; x <= 430; x += 2) d += (x === 0 ? "M" : "L") + (40 + x) + " " + (316 - waveY(x * 2) * 26).toFixed(1);
      var wave = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 500, 300, "zero-shot = a held-out speaker needs zero", { "font-size": 15, fill: C.sub, opacity: 0 });
      TX(g, 500, 324, "training data — only a reference clip at inference.", { "font-size": 15, fill: C.teal, opacity: 0 });
      var notes = g.lastChild, noteA = g.childNodes[g.childNodes.length - 2];
      var t2 = TX(g, 40, 384, "One checkpoint · 4 languages of voices · no per-speaker training.", { "font-size": 16, fill: C.sub });
      t2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 3; i++) {
            var a = clamp(e * 2.4 - i * 0.4, 0, 1);
            groups[i].setAttribute("opacity", a);
            groups[i].setAttribute("transform", "translate(0 " + ((1 - a) * 12).toFixed(1) + ")");
          }
          var w = clamp(e * 2 - 0.6, 0, 1);
          wave.setAttribute("opacity", w);
          noteA.setAttribute("opacity", w);
          notes.setAttribute("opacity", w);
          t2.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 2 — the pipeline: a VITS engine with 4 upgrades ============ */
  step("Text + language ID flow through a transformer encoder, stochastic durations and a flow decoder — plus a posterior encoder for training.",
    "VITS base, changed in 4 places: transformer encoder (10 blocks, 196 ch), MAS layers, flow decoder, speaker conditioning everywhere",
    function (g) {
      var boxes = [
        { x: 40, w: 140, t: "Text", l: ["phonemes +", "language ID"] },
        { x: 225, w: 165, t: "Encoder", l: ["transformer, 10", "blocks · 196 ch,", "MAS layers"] },
        { x: 435, w: 165, t: "Durations", l: ["stochastic duration", "predictor"] },
        { x: 645, w: 170, t: "Decoder", l: ["flow decoder: 4", "couplings × 4", "WaveNet layers"] }
      ];
      var gs = [], i, j;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: 140, width: b.w, height: 118, rx: 10, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, gg);
        TX(gg, b.x + 16, 172, b.t, { "font-size": 17, "font-weight": 800, fill: C.blue });
        for (j = 0; j < b.l.length; j++) {
          TX(gg, b.x + 16, 200 + j * 23, b.l[j], { "font-size": 13, fill: C.sub });
        }
        gs.push(gg);
      }
      var waveG = S("g", { opacity: 0 }, g);
      S("rect", { x: 858, y: 140, width: 62, height: 118, rx: 10, fill: "#121820", stroke: C.teal, "stroke-width": 1.5 }, waveG);
      var wd = "", xx;
      for (xx = 0; xx <= 46; xx += 2) {
        var yy = 199 - Math.sin(xx * 0.55) * 34 * (0.3 + 0.7 * Math.sin(xx / 46 * Math.PI));
        wd += (xx === 0 ? "M" : "L") + (866 + xx) + " " + yy.toFixed(1);
      }
      S("path", { d: wd, fill: "none", stroke: C.teal, "stroke-width": 2 }, waveG);
      TX(g, 889, 278, "22.05 kHz", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var arrows = [];
      var pairs = [[180, 225], [390, 435], [600, 645], [815, 858]];
      for (i = 0; i < pairs.length; i++) {
        var ar = S("g", { opacity: 0 }, g);
        S("line", { x1: pairs[i][0] + 4, y1: 199, x2: pairs[i][1] - 8, y2: 199, stroke: C.dim, "stroke-width": 2 }, ar);
        S("path", { d: "M" + (pairs[i][1] - 8) + " 194 L" + (pairs[i][1] + 2) + " 199 L" + (pairs[i][1] - 8) + " 204 Z", fill: C.dim }, ar);
        arrows.push(ar);
      }
      S("line", { x1: 40, y1: 306, x2: 920, y2: 306, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 342, "Training only:", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var pe = TX(g, 175, 342, "linear spectrogram → posterior encoder (16 WaveNet blocks) → latent z  — inference skips it", { "font-size": 15, fill: C.sub });
      var peOp = pe;
      TX(g, 40, 378, "Every component from VITS stays; the upgrades are what the encoder sees (language + speaker) and how it is trained.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp(e * 3 - i * 0.55, 0, 1));
          for (i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp(e * 3 - 0.5 - i * 0.55, 0, 1));
          waveG.setAttribute("opacity", clamp(e * 3 - 2.6, 0, 1));
          peOp.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — speaker conditioning: one vector, everywhere ============ */
  step("A H/ASP speaker encoder turns a reference clip into one vector — injected into the encoder, durations and decoder.",
    "H/ASP speaker-verification EER: 1.967% on MLS vs 5.244% for SC-GlowTTS",
    function (g) {
      var refG = S("g", { opacity: 0 }, g);
      var rd = "", x;
      for (x = 0; x <= 200; x += 2) rd += (x === 0 ? "M" : "L") + (40 + x) + " " + (150 - waveY(x * 3.5) * 18).toFixed(1);
      S("path", { d: rd, fill: "none", stroke: C.blue, "stroke-width": 2 }, refG);
      TX(g, 40, 128, "reference clip (a few seconds)", { "font-size": 14, fill: C.dim });
      var encG = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 178, width: 260, height: 96, rx: 10, fill: "#121820", stroke: C.orange, "stroke-width": 1.5 }, encG);
      TX(g, 60, 210, "H/ASP speaker encoder", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(g, 60, 238, "EER 1.967% (MLS) vs", { "font-size": 14, fill: C.sub });
      TX(g, 60, 260, "5.244% SC-GlowTTS", { "font-size": 14, fill: C.sub });
      var embG = S("g", { opacity: 0 }, g);
      S("circle", { cx: 170, cy: 320, r: 16, fill: "#1c2a38", stroke: C.orange, "stroke-width": 2 }, embG);
      TX(g, 170, 326, "x", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.orange });
      TX(g, 200, 326, "one speaker vector", { "font-size": 14, fill: C.sub });

      var inject = [
        { y: 140, t: "text encoder", s: "added to input + MAS layers" },
        { y: 216, t: "duration predictor", s: "how long each phoneme lasts" },
        { y: 292, t: "flow decoder", s: "the voice itself: pitch, timbre" }
      ];
      var ins = [], i;
      for (i = 0; i < inject.length; i++) {
        var it = inject[i], gg = S("g", { opacity: 0 }, g);
        S("line", { x1: 190, y1: 320, x2: 330, y2: it.y + 32, stroke: C.line, "stroke-width": 1.5 }, gg);
        S("rect", { x: 340, y: it.y, width: 330, height: 64, rx: 10, fill: "#121820", stroke: C.blue, "stroke-width": 1.5 }, gg);
        TX(gg, 360, it.y + 28, it.t, { "font-size": 16, "font-weight": 700, fill: C.blue });
        TX(gg, 360, it.y + 52, it.s, { "font-size": 14, fill: C.sub });
        ins.push(gg);
      }
      var note = TX(g, 40, 388, "Conditioning is global — not one model per voice, and no speaker labels needed at inference.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          refG.setAttribute("opacity", clamp(e * 3, 0, 1));
          encG.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          embG.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          for (i = 0; i < ins.length; i++) {
            var a = clamp(e * 2.4 - 1.1 - i * 0.4, 0, 1);
            ins[i].setAttribute("opacity", a);
            ins[i].setAttribute("transform", "translate(" + ((1 - a) * 14).toFixed(1) + " 0)");
          }
          note.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 4 — the Speaker Consistency Loss ============ */
  step("Speaker Consistency Loss (SCL): after normal training, 50 k more steps pull same-speaker embeddings together.",
    "L_SCL = −(α/n) Σ cos_sim(φ(gᵢ), φ(hᵢ)) with α = 9 — pairs from the same speaker attract, different speakers repel",
    function (g) {
      TX(g, 40, 142, "L_SCL = −(α/n) Σ cos_sim(φ(gᵢ), φ(hᵢ)),   α = 9", { "font-size": 21, "font-weight": 700, fill: C.ink });
      TX(g, 40, 176, "50 k fine-tune steps after the main training — the only stage where SCL is active.", { "font-size": 15, fill: C.sub });

      function gauge(x, label, sub, color) {
        var gg = S("g", {}, g);
        S("rect", { x: x, y: 210, width: 380, height: 150, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1 }, gg);
        TX(gg, x + 24, 244, label, { "font-size": 16, "font-weight": 700, fill: color });
        TX(gg, x + 24, 270, sub, { "font-size": 14, fill: C.sub });
        var val = TX(gg, x + 24, 336, "", { "font-size": 38, "font-weight": 800, fill: color });
        return { g: gg, val: val };
      }
      var same = gauge(40, "same speaker: g, h", "cos_sim(φ(g), φ(h)) → 1", C.teal);
      var diff = gauge(520, "different speakers: g ≠ h", "cos_sim pushed → −1", C.red);

      var barS = S("rect", { x: 170, y: 314, width: 0, height: 14, rx: 4, fill: C.teal }, same.g);
      var barD = S("rect", { x: 690, y: 314, width: 0, height: 14, rx: 4, fill: C.red }, diff.g);
      TX(g, 170, 306, "0 … 1", { "font-size": 12, fill: C.dim });
      var note = TX(g, 40, 392, "SECS (speaker similarity) improves on 3 of 4 test languages; VITS-style training alone never sees this signal.", { "font-size": 14, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.15) / 0.8, 0, 1));
          var s = lerp(0.24, 0.98, e), dv = lerp(0.2, -0.62, e);
          same.val.textContent = s.toFixed(2);
          diff.val.textContent = dv.toFixed(2);
          barS.setAttribute("width", (s * 250).toFixed(1));
          barD.setAttribute("width", Math.max(0, (dv + 1) * 125).toFixed(1));
          note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — adopting a brand-new voice: Table 3 ============ */
  step("Stuck? Fine-tune 1500 steps on 20 s of the target speaker — Sim-MOS rises from 2.77 (zero-shot) to 4.43 (Table 3).",
    "Table 3 — MLS-PT, female target speaker; the adapted speaker joins ¼ of every batch during fine-tuning",
    function (g) {
      TX(g, 40, 138, "20 seconds of audio, 1500 fine-tuning steps:", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var metrics = [
        { y: 190, t: "Sim-MOS (voice similarity, 1–5)", a: 2.77, b: 4.43, scale: 5 },
        { y: 290, t: "SECS (speaker similarity, 0–1)", a: 0.743, b: 0.930, scale: 1 }
      ];
      var parts = [], i;
      for (i = 0; i < metrics.length; i++) {
        var m = metrics[i], gg = S("g", { opacity: 0 }, g);
        TX(gg, 40, m.y, m.t, { "font-size": 15, fill: C.sub });
        S("rect", { x: 460, y: m.y - 16, width: (m.a / m.scale) * 320, height: 18, rx: 4, fill: C.dim }, gg);
        TX(gg, 460 + (m.a / m.scale) * 320 + 12, m.y - 2, m.a.toFixed(m.scale === 5 ? 2 : 3) + "  zero-shot", { "font-size": 14, fill: C.dim });
        S("rect", { x: 460, y: m.y + 12, width: (m.b / m.scale) * 320, height: 18, rx: 4, fill: C.teal }, gg);
        TX(gg, 460 + (m.b / m.scale) * 320 + 12, m.y + 26, m.b.toFixed(m.scale === 5 ? 2 : 3) + "  fine-tuned", { "font-size": 14, "font-weight": 700, fill: C.teal });
        parts.push(gg);
      }
      var note = TX(g, 40, 388, "Zero-shot PT already works (MOS 4.11 from one training speaker) — fine-tuning just closes the last gap.", { "font-size": 15, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < parts.length; i++) parts[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.5, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline: zero-shot SECS on VCTK beats the real speakers — 0.864 vs 0.824 for ground truth.",
    "Table 1 & 3 — YourTTS ≥ ground truth on VCTK speaker similarity, and PT works from a single 10 h speaker",
    function (g) {
      var rows = [
        { t: "VCTK · zero-shot English", v: "0.864", m: "SECS ↑", r: "beats real speakers" },
        { t: "MLS-PT · single-speaker PT", v: "4.11", m: "MOS ↑", r: "from 10 h" },
        { t: "New voice · 20 s fine-tune", v: "4.43", m: "Sim-MOS ↑", r: "Table 3" }
      ];
      var rowsG = [], i;
      for (i = 0; i < rows.length; i++) {
        var rw = rows[i], gg = S("g", { opacity: 0 }, g);
        var y = 132 + i * 80;
        S("rect", { x: 60, y: y, width: 840, height: 62, rx: 10, fill: "#121820", stroke: C.line, "stroke-width": 1 }, gg);
        TX(gg, 84, y + 38, rw.t, { "font-size": 18, "font-weight": 700, fill: C.ink });
        TX(gg, 462, y + 39, rw.v, { "font-size": 29, "font-weight": 800, fill: C.teal });
        TX(gg, 590, y + 38, rw.m, { "font-size": 14, fill: C.dim });
        TX(gg, 700, y + 38, rw.r, { "font-size": 15, "font-weight": 700, fill: C.orange });
        rowsG.push(gg);
      }
      TX(g, 60, 388, "One checkpoint · English + Portuguese + French · unseen voices at inference — and open code in Coqui TTS.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "VCTK SECS ↑ (GT 0.824)" },
        { x: 500, c: C.blue, label: "MLS-PT MOS ↑" },
        { x: 790, c: C.orange, label: "Sim-MOS after 20 s ft" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < rowsG.length; i++) {
            rowsG[i].setAttribute("opacity", clamp(e * 2.2 - i * 0.35, 0, 1));
          }
          var c = ease(clamp((t - 0.45) / 0.5, 0, 1));
          cnt.set([(0.864 * c).toFixed(3), (4.11 * c).toFixed(2), (4.43 * c).toFixed(2)]);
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
    TX(svg, 40, 54, "How YourTTS speaks every voice", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Multilingual VITS + H/ASP speaker embedding + a speaker-consistency loss",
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