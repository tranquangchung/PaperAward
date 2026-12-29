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

  // ---- Scene 1: three frozen tokenizers ----
  step(
    "Three pretrained models, frozen, turn audio and text into token streams — MusicLM only trains the transformers that predict them.",
    "SoundStream 50 tok/s · w2v-BERT 25 tok/s · MuLan 12 conditioning tokens",
    function (g) {
      var waveG = S("g", {}, g);
      for (var i = 0; i < 40; i++) S("rect", { x: 60 + i * 6, y: 100, width: 3, height: 8 + (i * 37) % 22, fill: C.blue, rx: 1 }, waveG);
      TX(g, 60, 88, "24 kHz music waveform", { "font-size": 12, fill: C.sub });

      var specs = [
        ["SoundStream", "acoustic tokens  A", "RVQ 12 × 1024 codebooks · 50 tokens/s · 6 kbps", C.teal],
        ["w2v-BERT", "semantic tokens  S", "MLM layer 7 + k-means 1024 · 25 tokens/s", C.blue],
        ["MuLan", "conditioning tokens  M", "10-s windows, 1-s stride · 12 tokens · text side M_T", C.orange]
      ];
      var boxes = [], strips = [];
      specs.forEach(function (sp, j) {
        var y = 140 + j * 92;
        var bg = S("g", {}, g);
        S("rect", { x: 340, y: y, width: 330, height: 72, rx: 10, fill: "#151c25", stroke: sp[3], "stroke-width": 1.5 }, bg);
        TX(bg, 360, y + 28, sp[0], { "font-size": 17, "font-weight": 800, fill: sp[3] });
        TX(bg, 360, y + 48, sp[1], { "font-size": 13, "font-weight": 700, fill: C.ink });
        TX(bg, 360, y + 64, sp[2], { "font-size": 11, fill: C.sub });
        boxes.push(bg);
        S("line", { x1: 306, y1: 116, x2: 336, y2: y + 36, stroke: C.line, "stroke-width": 1.5 }, g);
        var st = S("g", {}, g);
        for (var k = 0; k < 16; k++) {
          S("rect", { x: 700 + k * 14, y: y + 26, width: 10, height: 20, rx: 2, fill: sp[3], opacity: 0.35 + 0.65 * ((k * 7 + j * 3) % 9) / 9 }, st);
        }
        TX(st, 700, y + 16, j === 2 ? "M_A  (train)  /  M_T  (text prompt)" : (j === 0 ? "12 token levels per frame" : "one token per 40 ms"), { "font-size": 11, fill: C.dim });
        strips.push(st);
      });

      var frozen = TX(g, 60, 440, "All three are frozen — pretrained separately on FMA / web audio, never jointly trained.", { "font-size": 14, fill: C.red });
      var frozen2 = TX(g, 60, 462, "MusicLM trains only the three transformers that predict these tokens.", { "font-size": 13, fill: C.sub });

      return {
        update: function (t) {
          waveG.setAttribute("opacity", clamp(t * 3, 0, 1));
          boxes.forEach(function (bg, j) { bg.setAttribute("opacity", clamp(t * 2.6 - 0.4 - j * 0.45, 0, 1)); });
          strips.forEach(function (st, j) { st.setAttribute("opacity", clamp(t * 2.6 - 0.9 - j * 0.45, 0, 1)); });
          frozen.setAttribute("opacity", clamp((t - 0.65) / 0.15, 0, 1));
          frozen2.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
        }
      };
    }
  );

  // ---- Scene 2: hierarchical three-stage generation ----
  step(
    "Three decoder-only transformers fill in the token hierarchy in order — coarse structure first, fine texture last.",
    "24 layers · 16 heads · 430 M params per stage · temperature sampling 1.0 / 0.95 / 0.4",
    function (g) {
      var cond = S("g", {}, g);
      S("rect", { x: 50, y: 150, width: 190, height: 64, rx: 10, fill: "#151c25", stroke: C.orange, "stroke-width": 1.5 }, cond);
      TX(cond, 145, 176, "MuLan text tokens M_T", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.orange });
      TX(cond, 145, 196, "from the prompt: “calming violin…”", { "text-anchor": "middle", "font-size": 10, fill: C.sub });

      var stages = [
        ["Stage 1 · Semantic", "predict S from M_T", "30-s crops · T = 1.0", C.blue],
        ["Stage 2 · Coarse acoustic", "first 4 RVQ levels of A", "10-s crops · T = 0.95", C.teal],
        ["Stage 3 · Fine acoustic", "remaining 8 RVQ levels", "3-s crops · T = 0.4", C.orange]
      ];
      var sbs = [], toks = [];
      stages.forEach(function (sp, j) {
        var y = 96 + j * 108;
        var bg = S("g", {}, g);
        S("rect", { x: 320, y: y, width: 280, height: 84, rx: 10, fill: "#151c25", stroke: sp[3], "stroke-width": 1.5 }, bg);
        TX(bg, 340, y + 26, sp[0], { "font-size": 15, "font-weight": 800, fill: sp[3] });
        TX(bg, 340, y + 46, sp[1], { "font-size": 12, fill: C.ink });
        TX(bg, 340, y + 64, sp[2], { "font-size": 11, fill: C.sub });
        sbs.push(bg);
        var tk = S("g", {}, g);
        for (var k = 0; k < 12; k++) S("rect", { x: 622 + k * 12, y: y + 30, width: 8, height: 24, rx: 2, fill: sp[3], opacity: 0.3 + 0.7 * ((k * 5 + j) % 7) / 7 }, tk);
        TX(tk, 622, y + 20, j === 0 ? "S  (25 tok/s)" : (j === 1 ? "A levels 1–4  (50 tok/s each)" : "A levels 5–12"), { "font-size": 11, fill: C.dim });
        toks.push(tk);
        S("line", { x1: 244, y1: 182, x2: 316, y2: y + 42, stroke: C.line, "stroke-width": 1.5 }, g);
        if (j > 0) S("line", { x1: 460, y1: y - 24, x2: 460, y2: y - 2, stroke: C.dim, "stroke-width": 1.5 }, g);
      });

      var dec = S("g", {}, g);
      S("rect", { x: 800, y: 150, width: 130, height: 130, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.5 }, dec);
      TX(dec, 865, 190, "SoundStream", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(dec, 865, 210, "decoder", { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(dec, 865, 234, "frozen", { "text-anchor": "middle", "font-size": 11, fill: C.sub });
      var wave = S("g", {}, g);
      for (var i = 0; i < 30; i++) S("rect", { x: 790 + i * 5, y: 306, width: 3, height: 6 + (i * 53) % 30, fill: C.teal, rx: 1 }, wave);
      TX(wave, 790, 356, "24 kHz waveform", { "font-size": 12, fill: C.sub });
      sbs.forEach(function (bg, j) { S("line", { x1: 776, y1: 138 + j * 108, x2: 796, y2: 215, stroke: C.line, "stroke-width": 1.5 }, g); });

      var note = TX(g, 50, 440, "Each stage conditions on the previous one: M_T → S → coarse A → fine A. Autoregressive within a stage, hierarchical across stages.", { "font-size": 13, fill: C.sub });

      return {
        update: function (t) {
          cond.setAttribute("opacity", clamp(t * 3, 0, 1));
          sbs.forEach(function (bg, j) { bg.setAttribute("opacity", clamp(t * 2.4 - 0.4 - j * 0.5, 0, 1)); });
          toks.forEach(function (tk, j) { tk.setAttribute("opacity", clamp(t * 2.4 - 0.6 - j * 0.5, 0, 1)); });
          dec.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          wave.setAttribute("opacity", clamp((t - 0.72) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.84) / 0.15, 0, 1));
        }
      };
    }
  );

  // ---- Scene 3: conditioning is a swappable interface ----
  step(
    "The conditioning input is a swappable interface — swap what the stage-1 model sees and the same weights change behaviour.",
    "Melody conditioning trains a separate model; story mode re-switches the prompt every 15 s",
    function (g) {
      var cards = [
        ["Full MuLan", "M_T from text tags — the default conditioning; 12 tokens per 10-s window", C.teal],
        ["Semantic only", "replace M_T with S of a conditioning track — follow its style without its exact timbre", C.blue],
        ["Melody", "melody embeddings RVQ-quantized (24 levels × 512) and concatenated with M_T", C.orange],
        ["Story mode", "switch M_T mid-track; 15-s stride generation stays coherent for minutes", C.red]
      ];
      var gs = [];
      cards.forEach(function (cd, j) {
        var x = 55 + (j % 2) * 440, y = 110 + Math.floor(j / 2) * 165;
        var c = S("g", {}, g);
        S("rect", { x: x, y: y, width: 410, height: 138, rx: 12, fill: "#151c25", stroke: cd[2], "stroke-width": 1.5 }, c);
        TX(c, x + 22, y + 34, cd[0], { "font-size": 18, "font-weight": 800, fill: cd[2] });
        var words = cd[1].split(" "), line = "", ly = y + 62;
        words.forEach(function (w) {
          if ((line + " " + w).trim().length > 46) { TX(c, x + 22, ly, line.trim(), { "font-size": 12.5, fill: C.sub }); ly += 20; line = w; }
          else line += " " + w;
        });
        if (line.trim()) TX(c, x + 22, ly, line.trim(), { "font-size": 12.5, fill: C.sub });
        gs.push(c);
      });
      var note = TX(g, 55, 462, "Melody pairs (covers, instrumentals, vocals + humming) train a joint melody–text embedding model.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          gs.forEach(function (c, j) { c.setAttribute("opacity", clamp(t * 2.6 - 0.3 - j * 0.4, 0, 1)); });
          note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
        }
      };
    }
  );

  // ---- Scene 4: Table 1 — MusicCaps results ----
  step(
    "On MusicCaps, token-based language modeling beats diffusion-on-spectrograms (Riffusion) and tag APIs (Mubert) on both automatic metrics and human preference.",
    "Table 1 of the paper · lower FAD is better · wins = pairwise human preference over 600 comparisons",
    function (g) {
      TX(g, 60, 100, "FAD (Trill)  ↓  lower is better", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var fadBars = [];
      [["Riffusion", 0.76, C.red], ["Mubert", 0.45, C.blue], ["MusicLM", 0.44, C.teal]].forEach(function (f, j) {
        var x = 90 + j * 120;
        var r = S("rect", { x: x, y: 400, width: 76, height: 0, fill: f[2], rx: 3 }, g);
        var lb = TX(g, x + 38, 392, f[1].toFixed(2), { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: f[2], opacity: 0 });
        TX(g, x + 38, 424, f[0], { "text-anchor": "middle", "font-size": 12, fill: C.sub });
        fadBars.push({ r: r, lb: lb, v: f[1] });
      });
      S("line", { x1: 60, y1: 400, x2: 450, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);

      TX(g, 540, 100, "Pairwise wins ↑  (600 comparisons)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var winBars = [];
      [["Riffusion", 158, C.red], ["Mubert", 97, C.blue], ["MusicLM", 312, C.teal], ["Ground truth", 472, C.orange]].forEach(function (w, j) {
        var x = 530 + j * 98;
        var r = S("rect", { x: x, y: 400, width: 62, height: 0, fill: w[2], rx: 3 }, g);
        var lb = TX(g, x + 31, 392, String(w[1]), { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: w[2], opacity: 0 });
        TX(g, x + 31, 424, w[0], { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        winBars.push({ r: r, lb: lb, v: w[1] });
      });
      S("line", { x1: 510, y1: 400, x2: 930, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);

      var note = TX(g, 60, 466, "MusicLM: best FAD (0.44) and 312 wins — nearly 2× Riffusion, 3× Mubert. MCC (MuLan-based) also favors it.", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          fadBars.forEach(function (b, j) {
            var h = b.v * 300 * ease(clamp(t * 2.2 - 0.2 - j * 0.25, 0, 1));
            b.r.setAttribute("y", 400 - h);
            b.r.setAttribute("height", h);
            b.lb.setAttribute("y", 400 - h - 8);
            b.lb.setAttribute("opacity", clamp((t - 0.45 - j * 0.1) / 0.2, 0, 1));
          });
          winBars.forEach(function (b, j) {
            var h = b.v * 0.56 * ease(clamp(t * 2.2 - 0.4 - j * 0.22, 0, 1));
            b.r.setAttribute("y", 400 - h);
            b.r.setAttribute("height", h);
            b.lb.setAttribute("y", 400 - h - 8);
            b.lb.setAttribute("opacity", clamp((t - 0.5 - j * 0.1) / 0.2, 0, 1));
          });
          note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
        }
      };
    }
  );

  // ---- Scene 5: headline result ----
  step(
    "Headline: MusicLM shows text-to-music works as plain language modeling over frozen token streams — and memorization of training music stays minimal.",
    "All numbers from the paper · 2301.11325",
    function (g) {
      var stats = [
        ["0.44", "FAD (Trill)", "best of all evaluated systems on MusicCaps", C.teal],
        ["312", "pairwise wins", "vs 158 Riffusion, 97 Mubert (GT: 472)", C.teal],
        ["4.6 bits", "free-generation entropy", "vs 1.0 bits for approximate memorized matches", C.blue]
      ];
      var gs = [];
      stats.forEach(function (st, j) {
        var x = 55 + j * 300;
        var c = S("g", {}, g);
        S("rect", { x: x, y: 110, width: 270, height: 170, rx: 12, fill: "#151c25", stroke: C.line, "stroke-width": 1.5 }, c);
        TX(c, x + 135, 176, st[0], { "text-anchor": "middle", "font-size": 42, "font-weight": 800, fill: st[3] });
        TX(c, x + 135, 208, st[1], { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.ink });
        var words = st[2].split(" "), line = "", ly = 232;
        words.forEach(function (w) {
          if ((line + " " + w).trim().length > 34) { TX(c, x + 135, ly, line.trim(), { "text-anchor": "middle", "font-size": 11.5, fill: C.sub }); ly += 17; line = w; }
          else line += " " + w;
        });
        if (line.trim()) TX(c, x + 135, ly, line.trim(), { "text-anchor": "middle", "font-size": 11.5, fill: C.sub });
        gs.push(c);
      });
      var head = TX(g, 480, 380, "Text-to-music = language modeling over audio tokens.", { "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: C.ink });
      var head2 = TX(g, 480, 414, "No diffusion. No spectrogram regression. Three frozen tokenizers + three transformers.", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          gs.forEach(function (c, j) { c.setAttribute("opacity", clamp(t * 2.6 - 0.3 - j * 0.4, 0, 1)); });
          head.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1));
          head2.setAttribute("opacity", clamp((t - 0.75) / 0.2, 0, 1));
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
    btn("◀ Prev", function () { idx = (idx - 1 + STEPS.length) % STEPS.length; show(); });
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; t0 = performance.now(); });
    btn("Next ▶", function () { idx = (idx + 1) % STEPS.length; show(); });

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show() {
      sceneG.innerHTML = "";
      titleTx.textContent = "MusicLM: text-to-music as a language model";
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