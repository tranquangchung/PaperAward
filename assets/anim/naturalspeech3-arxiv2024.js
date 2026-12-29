(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.fill = (attrs && attrs.fill) || "#eef3f8";
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Scene 1: FACodec disentanglement ----
  step(
    "FACodec compresses speech into three disentangled token streams plus one global timbre vector.",
    "FACodec: 8-dim bottlenecks + supervision + gradient reversal",
    function (g) {
      var waveG = S("g", {}, g);
      for (var i = 0; i < 46; i++) S("rect", { x: 70 + i * 5, y: 96, width: 3, height: 5, fill: C.blue, rx: 1 }, waveG);
      TX(g, 70, 86, "16 kHz speech waveform", { "font-size": 12, fill: C.sub });

      var enc = S("g", {}, g);
      S("rect", { x: 60, y: 130, width: 190, height: 64, rx: 10, fill: "#151c25", stroke: C.blue, "stroke-width": 1.5 }, enc);
      TX(enc, 155, 158, "Speech encoder", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(enc, 155, 180, "200x downsample, 12.5 ms/frame", { "text-anchor": "middle", "font-size": 11, fill: C.sub });

      var hNode = TX(g, 290, 170, "h", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var a1 = TX(g, 252, 170, "\u2192", { "font-size": 20, fill: C.dim });

      var fvq = [];
      var specs = [
        ["FVQ  Prosody  z_p", "supervised by z-scored F0", C.teal, 108],
        ["FVQ  Content  z_c", "supervised by phoneme labels", C.blue, 186],
        ["FVQ  Detail  z_d", "dropout with prob. p", C.orange, 264]
      ];
      specs.forEach(function (sp) {
        var bg = S("g", {}, g);
        S("rect", { x: 380, y: sp[3], width: 210, height: 56, rx: 9, fill: "#151c25", stroke: sp[2], "stroke-width": 1.5 }, bg);
        TX(bg, 485, sp[3] + 24, sp[0], { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: sp[2] });
        TX(bg, 485, sp[3] + 44, sp[1], { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        S("line", { x1: 310, y1: 162, x2: 376, y2: sp[3] + 28, stroke: C.line, "stroke-width": 1.5 }, bg);
        fvq.push(bg);
      });
      var bn = TX(g, 620, 250, "8-dim", { "font-size": 13, "font-weight": 700, fill: C.red });
      var bn2 = TX(g, 620, 268, "bottleneck", { "font-size": 12, fill: C.sub });

      var grl = TX(g, 380, 350, "gradient reversal:  phone-GRL on z_p,  F0-GRL on z_c,  both on z_d", { "font-size": 13, fill: C.red });
      var grl2 = TX(g, 380, 372, "so each subspace cannot carry what another one already explains", { "font-size": 12, fill: C.dim });

      var tim = S("g", {}, g);
      S("rect", { x: 60, y: 300, width: 190, height: 64, rx: 10, fill: "#151c25", stroke: C.orange, "stroke-width": 1.5 }, tim);
      TX(tim, 155, 328, "Timbre extractor", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(tim, 155, 350, "speaker-ID supervision", { "text-anchor": "middle", "font-size": 11, fill: C.sub });
      var ht = TX(g, 290, 340, "h_t  (global)", { "font-size": 16, "font-weight": 700, fill: C.orange });

      var dec = S("g", {}, g);
      S("rect", { x: 660, y: 186, width: 240, height: 64, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.5 }, dec);
      TX(dec, 780, 214, "Decoder", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(dec, 780, 236, "timbre via conditional LayerNorm", { "text-anchor": "middle", "font-size": 11, fill: C.sub });
      fvq.forEach(function (bg, j) {
        S("line", { x1: 594, y1: 136 + j * 78, x2: 656, y2: 210, stroke: C.line, "stroke-width": 1.5 }, g);
      });

      return {
        update: function (t) {
          enc.setAttribute("opacity", clamp(t * 3, 0, 1));
          a1.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1));
          hNode.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          fvq.forEach(function (bg, j) { bg.setAttribute("opacity", clamp(t * 3 - 0.8 - j * 0.4, 0, 1)); });
          bn.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          bn2.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          grl.setAttribute("opacity", clamp(t * 2.5 - 1.8, 0, 1));
          grl2.setAttribute("opacity", clamp(t * 2.5 - 2.0, 0, 1));
          tim.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1));
          ht.setAttribute("opacity", clamp(t * 2.5 - 1.5, 0, 1));
          dec.setAttribute("opacity", clamp(t * 2.5 - 2.2, 0, 1));
        }
      };
    }
  );

  // ---- Scene 2: factorized diffusion pipeline ----
  step(
    "One diffusion model per subspace, run in order: duration, prosody, content, detail - all masked, then filled in.",
    "Sequential mask diffusion: 4 iterations per stage, 60 passes total",
    function (g) {
      var cond = S("g", {}, g);
      S("rect", { x: 60, y: 84, width: 260, height: 44, rx: 8, fill: "#12181f", stroke: C.line }, cond);
      TX(cond, 76, 111, "text \u2192 phonemes C_ph   +   3 s prompt", { "font-size": 13, fill: C.sub });

      var stages = [
        ["1  Duration", "frame counts", C.blue],
        ["2  Prosody", "z_p codes", C.teal],
        ["3  Content", "z_c codes", C.orange],
        ["4  Detail", "z_d codes", C.red]
      ];
      var boxes = [], cellRows = [];
      stages.forEach(function (st, i) {
        var x = 60 + i * 225;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 160, width: 195, height: 60, rx: 10, fill: "#151c25", stroke: st[2], "stroke-width": 1.5 }, bg);
        TX(bg, x + 97, 186, st[0], { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: st[2] });
        TX(bg, x + 97, 208, st[1], { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        boxes.push(bg);
        if (i < 3) TX(g, x + 202, 196, "\u2192", { "font-size": 20, fill: C.dim });

        var row = S("g", {}, g);
        var cells = [];
        for (var k = 0; k < 12; k++) {
          cells.push(S("rect", { x: x + 8 + k * 15, y: 246, width: 12, height: 18, rx: 3, fill: "#1a222c", stroke: C.red, "stroke-width": 1, "stroke-dasharray": "2 2" }, row));
        }
        cellRows.push(cells);
        TX(row, x + 97, 286, "masked \u2192 tokens", { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      });

      var lr = TX(g, 60, 330, "duration \u2192 length regulator expands per-frame phoneme condition for the next stages", { "font-size": 13, fill: C.sub });
      var sig = TX(g, 60, 360, "schedule  \u03c3(t) = sin(\u03c0t / 2T)", { "font-size": 15, "font-weight": 600, fill: C.ink });
      var loss = TX(g, 60, 388, "train:  predict every masked token at once   L_mask = \u2212\u03a3 m\u00b7log p_\u03b8(x \u2223 X_t, X^p, C)", { "font-size": 14, fill: C.sub });
      var inf = TX(g, 60, 420, "infer:  4 unmask iterations per stage, re-masking the lowest-confidence \u230a N\u03c3(t\u2212\u0394t) \u230b tokens", { "font-size": 13, fill: C.dim });

      return {
        update: function (t) {
          cond.setAttribute("opacity", clamp(t * 3, 0, 1));
          boxes.forEach(function (bg, i) { bg.setAttribute("opacity", clamp(t * 3 - 0.3 - i * 0.5, 0, 1)); });
          cellRows.forEach(function (cells, i) {
            var fill = clamp(t * 3 - 1.0 - i * 0.55, 0, 1);
            cells.forEach(function (cell, k) {
              var done = (k + 0.5) / cells.length <= fill;
              if (done) {
                cell.setAttribute("fill", stages[i][2]);
                cell.setAttribute("stroke", "none");
                cell.removeAttribute("stroke-dasharray");
              } else {
                cell.setAttribute("fill", "#1a222c");
                cell.setAttribute("stroke", C.red);
                cell.setAttribute("stroke-dasharray", "2 2");
              }
            });
          });
          lr.setAttribute("opacity", clamp(t * 2.5 - 2.0, 0, 1));
          sig.setAttribute("opacity", clamp(t * 2.5 - 2.2, 0, 1));
          loss.setAttribute("opacity", clamp(t * 2.5 - 2.4, 0, 1));
          inf.setAttribute("opacity", clamp(t * 2.5 - 2.6, 0, 1));
        }
      };
    }
  );

  // ---- Scene 3: timbre bypass + classifier-free guidance ----
  step(
    "Timbre is never generated - it is lifted straight from the prompt. The diffusion scores are mixed with CFG.",
    "CFG: g = g_cond + 0.15 (g_cond - g_uncond), rescaled",
    function (g) {
      var prompt = S("g", {}, g);
      S("rect", { x: 60, y: 110, width: 200, height: 56, rx: 10, fill: "#151c25", stroke: C.blue, "stroke-width": 1.5 }, prompt);
      TX(prompt, 160, 136, "3 s prompt speech", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(prompt, 160, 156, "identity source", { "text-anchor": "middle", "font-size": 11, fill: C.sub });

      var bypass = S("g", {}, g);
      S("line", { x1: 264, y1: 128, x2: 430, y2: 128, stroke: C.orange, "stroke-width": 2.5 }, bypass);
      TX(bypass, 348, 116, "timbre extractor", { "text-anchor": "middle", "font-size": 12, fill: C.orange });
      var ht2 = TX(bypass, 442, 134, "h_t  (bypass)", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var never = TX(bypass, 348, 152, "never generated, copied", { "text-anchor": "middle", "font-size": 11, fill: C.dim });

      var dec = S("g", {}, g);
      S("rect", { x: 470, y: 190, width: 220, height: 70, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.5 }, dec);
      TX(dec, 580, 218, "Decoder", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(dec, 580, 240, "conditional LayerNorm", { "text-anchor": "middle", "font-size": 11, fill: C.sub });
      S("path", { d: "M 500 140 Q 560 150 570 186", stroke: C.orange, "stroke-width": 2, fill: "none" }, bypass);
      var gen = S("g", {}, g);
      S("line", { x1: 264, y1: 225, x2: 466, y2: 225, stroke: C.teal, "stroke-width": 2.5 }, gen);
      TX(gen, 365, 212, "generated  z_p, z_c, z_d", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      S("rect", { x: 60, y: 200, width: 200, height: 50, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.5 }, gen);
      TX(gen, 160, 230, "factorized diffusion", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });

      var cfg = S("g", {}, g);
      S("rect", { x: 60, y: 300, width: 380, height: 128, rx: 10, fill: "#12181f", stroke: C.line }, cfg);
      TX(cfg, 80, 328, "classifier-free guidance", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(cfg, 80, 356, "g_cfg = g_cond + \u03b1\u00b7(g_cond \u2212 g_uncond)", { "font-size": 15, fill: C.blue });
      TX(cfg, 80, 384, "\u03b1 = 0.15, then rescale to std(g_cond)", { "font-size": 13, fill: C.sub });
      TX(cfg, 80, 410, "applied to prosody / content / detail - not duration", { "font-size": 12, fill: C.dim });

      var stat = S("g", {}, g);
      S("rect", { x: 470, y: 300, width: 430, height: 128, rx: 10, fill: "#12181f", stroke: C.line }, stat);
      TX(stat, 490, 328, "why it works", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(stat, 490, 356, "content and prosody follow the text and prompt;", { "font-size": 13, fill: C.sub });
      TX(stat, 490, 378, "timbre rides in untouched, so similarity to the", { "font-size": 13, fill: C.sub });
      TX(stat, 490, 400, "prompt speaker jumps:  SIM-R 0.76 vs 0.68 best baseline.", { "font-size": 13, fill: C.sub });

      return {
        update: function (t) {
          prompt.setAttribute("opacity", clamp(t * 3, 0, 1));
          bypass.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          gen.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          dec.setAttribute("opacity", clamp(t * 3 - 1.3, 0, 1));
          cfg.setAttribute("opacity", clamp(t * 2.5 - 1.8, 0, 1));
          stat.setAttribute("opacity", clamp(t * 2.5 - 2.2, 0, 1));
        }
      };
    }
  );

  // ---- Scene 4: Table 1 WER bars ----
  step(
    "LibriSpeech test-clean intelligibility: NS3 hears fewer words wrong than the ground-truth recording itself.",
    "Table 1: WER %, lower is better",
    function (g) {
      var title = TX(g, 60, 100, "Word error rate (HuBERT CTC + Conformer ASR), %", { "font-size": 15, fill: C.ink });
      var base = 400, hmax = 240, scale = hmax / 6.5;
      var bars = [
        ["GT", 1.94, C.dim],
        ["VALL-E", 6.11, C.red],
        ["NS2", 1.94, C.blue],
        ["Voicebox", 2.03, C.blue],
        ["MegaTTS2", 2.32, C.blue],
        ["UniAudio", 2.49, C.blue],
        ["StyleTTS2", 2.49, C.blue],
        ["NS3", 1.81, C.teal]
      ];
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line }, g);
      var gtLine = S("line", { x1: 60, y1: base - 1.94 * scale, x2: 920, y2: base - 1.94 * scale, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 4" }, g);
      var gtLbl = TX(g, 924, base - 1.94 * scale + 4, "GT", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var els = [];
      bars.forEach(function (b, i) {
        var x = 90 + i * 104;
        var h = b[1] * scale;
        var r = S("rect", { x: x, y: base, width: 62, height: 0, rx: 3, fill: b[2] }, g);
        var v = TX(g, x + 31, base - 8, "", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: b[2] });
        var n = TX(g, x + 31, base + 22, b[0], { "text-anchor": "middle", "font-size": 12, fill: i === 7 ? C.teal : C.sub });
        els.push({ r: r, v: v, n: n, h: h, b: b });
      });
      var note = TX(g, 60, 458, "NS3 1.81 % beats GT 1.94 % - the generated speech is more intelligible than the recording.", { "font-size": 14, fill: C.ink });

      return {
        update: function (t) {
          title.setAttribute("opacity", clamp(t * 3, 0, 1));
          gtLine.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          gtLbl.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          els.forEach(function (e, i) {
            var p = ease(clamp(t * 2.2 - i * 0.12, 0, 1));
            var h = e.h * p;
            e.r.setAttribute("height", h);
            e.r.setAttribute("y", base - h);
            e.v.setAttribute("y", base - h - 8);
            e.v.textContent = p > 0.05 ? e.b[1].toFixed(2) : "";
            e.v.setAttribute("opacity", p);
            e.n.setAttribute("opacity", clamp(t * 2.2 - i * 0.12, 0, 1));
          });
          note.setAttribute("opacity", clamp(t * 2 - 1.6, 0, 1));
        }
      };
    }
  );

  // ---- Scene 5: headline - human parity + scaling ----
  step(
    "With 1B parameters and 200K hours of training data, NS3 reaches human parity on zero-shot TTS.",
    "Scaling both data and model keeps improving similarity and intelligibility",
    function (g) {
      var tiles = [
        ["0.00", "\u0394CMOS vs ground truth", C.teal],
        ["4.01", "SMOS  (GT 3.85)", C.teal],
        ["1.81", "WER %  (GT 1.94)", C.teal]
      ];
      var tg = [];
      tiles.forEach(function (tl, i) {
        var x = 60 + i * 290;
        var bg = S("g", {}, g);
        S("rect", { x: x, y: 96, width: 260, height: 108, rx: 12, fill: "#12181f", stroke: C.line }, bg);
        TX(bg, x + 130, 152, tl[0], { "text-anchor": "middle", "font-size": 42, "font-weight": 800, fill: tl[2] });
        TX(bg, x + 130, 184, tl[1], { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        tg.push(bg);
      });

      var chart = S("g", {}, g);
      TX(chart, 60, 250, "Speaker similarity SIM-O keeps climbing with scale (Tables 7-8):", { "font-size": 14, fill: C.ink });
      var base = 452, hmax = 140, scale = hmax / 0.85;
      S("line", { x1: 60, y1: base, x2: 640, y2: base, stroke: C.line }, chart);
      var cols = [
        ["500M / 1K h", 0.64, C.dim],
        ["500M / 60K h", 0.72, C.blue],
        ["500M / 200K h", 0.73, C.blue],
        ["1B / 200K h", 0.78, C.teal]
      ];
      var bars = [];
      cols.forEach(function (c, i) {
        var x = 90 + i * 140;
        var r = S("rect", { x: x, y: base, width: 70, height: 0, rx: 3, fill: c[2] }, chart);
        var v = TX(chart, x + 35, base - 8, "", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: c[2] });
        var n = TX(chart, x + 35, base + 22, c[0], { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        bars.push({ r: r, v: v, n: n, h: c[1] * scale, c: c });
      });
      var side = S("g", {}, chart);
      TX(side, 700, 290, "WER keeps falling too:", { "font-size": 14, fill: C.ink });
      TX(side, 700, 316, "2.11 %  at 500M / 200K h", { "font-size": 13, fill: C.sub });
      TX(side, 700, 340, "1.71 %  at 1B / 200K h", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(side, 700, 378, "60K h training data,", { "font-size": 12, fill: C.dim });
      TX(side, 700, 398, "~7000 speakers, 16 kHz", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          tg.forEach(function (bg, j) { bg.setAttribute("opacity", clamp(t * 3 - j * 0.4, 0, 1)); });
          chart.setAttribute("opacity", clamp(t * 2.5 - 0.8, 0, 1));
          bars.forEach(function (b, i) {
            var p = ease(clamp(t * 2 - 1.2 - i * 0.15, 0, 1));
            var h = b.h * p;
            b.r.setAttribute("height", h);
            b.r.setAttribute("y", base - h);
            b.v.setAttribute("y", base - h - 6);
            b.v.textContent = p > 0.05 ? b.c[1].toFixed(2) : "";
          });
          side.setAttribute("opacity", clamp(t * 2 - 1.6, 0, 1));
        }
      };
    }
  );

  // ---- mount ----
  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    el.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    el.appendChild(wrap);
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    wrap.appendChild(svg);

    var idx = 0, t0 = 0, playing = true, raf = 0, cur = null;
    var params = new URLSearchParams(location.search);
    var stepParam = parseInt(params.get("step"), 10);
    if (stepParam >= 1 && stepParam <= STEPS.length) idx = stepParam - 1;

    var titleTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800 });
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.sub });
    var sceneG = S("g", {}, svg);

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:13px;";
      b.onclick = fn;
      bar.appendChild(b);
      return b;
    }
    btn("\u25c0 Prev", function () { idx = (idx - 1 + STEPS.length) % STEPS.length; show(); });
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; t0 = performance.now(); });
    btn("Next \u25b6", function () { idx = (idx + 1) % STEPS.length; show(); });

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show() {
      sceneG.innerHTML = "";
      titleTx.textContent = "NaturalSpeech 3: factorized zero-shot TTS";
      var s = STEPS[idx];
      footerTx.textContent = s.footer;
      cur = s.build(sceneG);
      if (reduced) { cur.update(1); playing = false; playBtn.textContent = "Play"; }
      else cur.update(0);
      t0 = performance.now();
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (playing && cur) {
        var t = (now - t0) / DUR;
        if (t >= 1) {
          cur.update(1);
          if (now - t0 > DUR + HOLD) { idx = (idx + 1) % STEPS.length; show(); }
        } else cur.update(t);
      }
    }
    wrap.appendChild(bar);
    show();
    if (!reduced) raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();