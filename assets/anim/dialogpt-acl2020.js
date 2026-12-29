/* PaperAward animation — DIALOGPT: Large-Scale Generative Pre-training for
   Conversational Response Generation, id: dialogpt-acl2020. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("Every turn of a Reddit session is appended to one token stream; the model only ever predicts the next token.",
    "Source S = history, target T = response; one next-token objective covers every turn pair.",
    function (g) {
      head(g, "A chat session is one long text");
      var bubs = [];
      var lines = ["A: my package never arrived", "B: did you contact support?", "A: yes, twice, no reply"];
      for (var i = 0; i < 3; i++) {
        var bg = S("g", {}, g);
        S("rect", { x: 40, y: 160 + i * 62, width: 400, height: 52, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, bg);
        TX(bg, 58, 192 + i * 62, lines[i], { "font-size": 15, fill: i === 2 ? C.ink : C.sub });
        bubs.push(bg);
      }
      var ar = arrow(g, 450, 240, 515, 240, C.dim);
      TX(g, 520, 200, "tokens  x1 ... xN", { "font-size": 14, fill: C.dim });
      S("rect", { x: 520, y: 215, width: 400, height: 50, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      var sOv = S("rect", { x: 524, y: 219, width: 0, height: 42, rx: 6, fill: C.blue, opacity: 0.25 }, g);
      var tOv = S("rect", { x: 778, y: 219, width: 0, height: 42, rx: 6, fill: C.teal, opacity: 0.25 }, g);
      var sLb = TX(g, 524, 296, "S (history)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var tLb = TX(g, 778, 296, "T (response)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var note = TX(g, 40, 400, "One next-token objective (Eq. 1) trains every turn pair at once.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) bubs[i].setAttribute("opacity", clamp(e * 3 - i * 0.5, 0, 1));
          ar.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          sOv.setAttribute("width", 250 * clamp(e * 2 - 0.6, 0, 1));
          sLb.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          tOv.setAttribute("width", 138 * clamp(e * 2 - 1.0, 0, 1));
          tLb.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.9, 0, 1));
        }
      };
    });

  step("URLs, repeated words, marker syntax, blocklisted language, and bland tri-grams are filtered out first.",
    "Filters strip noise, abuse, and canned tri-grams before 147M sessions reach the model.",
    function (g) {
      head(g, "147M dialogues, heavily filtered");
      S("rect", { x: 40, y: 180, width: 220, height: 100, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 218, "Reddit comments", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 244, "2005 - 2017", { "font-size": 14, fill: C.sub });
      arrow(g, 265, 230, 320, 230, C.dim);
      var chips = [];
      var fl = ["strip URLs", "drop repeats & markers", "offensive-language blocklist", "blandness filter (tri-grams)"];
      for (var i = 0; i < 4; i++) chips.push(chip(g, 325, 152 + i * 46, 290, 38, fl[i], C.sub));
      arrow(g, 620, 230, 672, 230, C.dim);
      var out = S("g", {}, g);
      S("rect", { x: 677, y: 180, width: 243, height: 100, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, out);
      TX(out, 697, 214, "147,116,725 dialogues", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(out, 697, 240, "~1.8B words", { "font-size": 15, fill: C.teal });
      TX(out, 697, 264, "cap 200 words / pair", { "font-size": 13, fill: C.dim });
      var note = TX(g, 40, 400, "The blandness filter removes ~1% of data, yet canned replies shrink fastest.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) chips[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.35, 0, 1));
          out.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.9, 0, 1));
        }
      };
    });

  step("Three sizes are pre-trained on 1.8B words across 16 V100 machines, then fine-tuned on small datasets in hours.",
    "GPT-2 architecture, 117M to 762M parameters, trained on next-token prediction only.",
    function (g) {
      head(g, "Pre-training: predict the next token");
      S("rect", { x: 40, y: 155, width: 520, height: 36, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 179, "session tokens   x1  x2  x3  ...  xN", { "font-size": 14, fill: C.sub });
      arrow(g, 300, 195, 300, 232, C.dim);
      S("rect", { x: 140, y: 237, width: 320, height: 110, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 160, 267, "GPT-2 transformer", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      for (var L = 0; L < 3; L++) S("line", { x1: 160, y1: 287 + L * 16, x2: 440, y2: 287 + L * 16, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 160, 338, "masked self-attention layers", { "font-size": 13, fill: C.dim });
      arrow(g, 465, 292, 537, 292, C.dim);
      TX(g, 550, 240, "p(x_n | context)", { "font-size": 14, fill: C.dim });
      var bars = [];
      var bh = [20, 35, 90, 30, 45, 25];
      for (var i = 0; i < 6; i++) {
        bars.push(S("rect", { x: 550 + i * 40, y: 350, width: 28, height: 0, rx: 4, fill: i === 2 ? C.teal : C.blue }, g));
      }
      S("line", { x1: 545, y1: 350, x2: 800, y2: 350, stroke: C.line, "stroke-width": 1 }, g);
      var chips = [];
      var sz = ["117M - 12 layers", "345M - 24 layers", "762M - 36 layers"];
      for (var j = 0; j < 3; j++) chips.push(chip(g, 40 + j * 195, 392, 180, 36, sz[j], C.blue));
      var note = TX(g, 40, 466, "16 V100 machines - Noam schedule - 16k warmup steps - 3-5 epochs.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i++) {
            var h = bh[i] * clamp(e * 1.8 - i * 0.08, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 350 - h);
          }
          for (var j = 0; j < 3; j++) chips[j].setAttribute("opacity", clamp(e * 2 - 0.7 - j * 0.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.8, 0, 1));
        }
      };
    });

  step("Top-k sampling proposes 16 replies; the backward model keeps the one most likely to have produced the source.",
    "Generic replies fit any source and score low; the specific reply wins the rerank.",
    function (g) {
      head(g, "MMI: keep the reply that explains the source");
      S("rect", { x: 40, y: 210, width: 290, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 58, 238, "S: 'I would like to report", { "font-size": 15, fill: C.ink });
      TX(g, 58, 260, "a break-in.'", { "font-size": 15, fill: C.ink });
      arrow(g, 335, 242, 372, 242, C.dim);
      TX(g, 680, 145, "P(S | H)", { "font-size": 13, fill: C.dim });
      var cands = ["lol same", "How was your day?", "Did anyone see anything?", "That sounds serious.", "Is everyone okay?"];
      var scores = [0.12, 0.10, 0.95, 0.55, 0.48];
      var rows = [];
      for (var i = 0; i < 5; i++) {
        var y = 152 + i * 42;
        var row = S("g", {}, g);
        S("rect", { x: 380, y: y, width: 280, height: 32, rx: 8, fill: "none", stroke: i === 2 ? C.teal : C.line, "stroke-width": 2 }, row);
        TX(row, 396, y + 21, cands[i], { "font-size": 14, fill: i === 2 ? C.teal : C.sub });
        var bar = S("rect", { x: 680, y: y + 8, width: 0, height: 16, rx: 4, fill: i < 2 ? C.red : (i === 2 ? C.teal : C.blue) }, row);
        rows.push({ row: row, bar: bar });
      }
      var xg = S("g", {}, g);
      S("line", { x1: 388, y1: 158, x2: 652, y2: 178, stroke: C.red, "stroke-width": 3 }, xg);
      S("line", { x1: 388, y1: 178, x2: 652, y2: 158, stroke: C.red, "stroke-width": 3 }, xg);
      S("line", { x1: 388, y1: 200, x2: 652, y2: 220, stroke: C.red, "stroke-width": 3 }, xg);
      S("line", { x1: 388, y1: 220, x2: 652, y2: 200, stroke: C.red, "stroke-width": 3 }, xg);
      var kept = TX(g, 872, 195, "kept", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var note = TX(g, 40, 400, "Top-k sampling (k=10) draws 16 candidates; the lowest backward loss wins.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 5; i++) {
            rows[i].row.setAttribute("opacity", clamp(e * 2.2 - i * 0.15, 0, 1));
            rows[i].bar.setAttribute("width", scores[i] * 175 * clamp(e * 2 - 0.4 - i * 0.1, 0, 1));
          }
          xg.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          kept.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 0.9, 0, 1));
        }
      };
    });

  step("DialoGPT 345M wins 72-77% of pairwise human judgments against a production chatbot, and beats humans on BLEU.",
    "72-77% human votes for DialoGPT over PersonalityChat; beam search still loses to greedy.",
    function (g) {
      head(g, "Humans preferred DialoGPT over a shipped chatbot");
      TX(g, 40, 162, "pairwise human votes: DialoGPT (345M) vs PersonalityChat", { "font-size": 14, fill: C.dim });
      var names = ["Relevance", "Informative", "Human-like"];
      var pcts = [72, 77, 76];
      var bars = [], lbs = [];
      for (var i = 0; i < 3; i++) {
        var y = 182 + i * 42;
        TX(g, 40, y + 16, names[i], { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: 240, y: y, width: 0, height: 22, rx: 5, fill: C.teal }, g));
        lbs.push(TX(g, 240 + pcts[i] * 5.5 + 12, y + 17, pcts[i] + "%", { "font-size": 14, fill: C.teal, "font-weight": 700 }));
      }
      TX(g, 40, 330, "BLEU-4 on DSTC-7:", { "font-size": 14, fill: C.dim });
      TX(g, 40, 360, "DialoGPT + beam", { "font-size": 15, fill: C.sub });
      var b1 = S("rect", { x: 240, y: 344, width: 0, height: 20, rx: 5, fill: C.teal }, g);
      var l1 = TX(g, 494, 360, "6.05%", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 40, 396, "human reference", { "font-size": 15, fill: C.sub });
      var b2 = S("rect", { x: 240, y: 380, width: 0, height: 20, rx: 5, fill: C.blue }, g);
      var l2 = TX(g, 377, 396, "3.13%", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var note = TX(g, 40, 448, "Above-human BLEU reflects one-to-many conversation, not realism.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var w = pcts[i] * 5.5 * clamp(e * 1.7 - i * 0.15, 0, 1);
            bars[i].setAttribute("width", w);
            lbs[i].setAttribute("opacity", clamp(e * 2 - 0.8 - i * 0.15, 0, 1));
          }
          var e2 = clamp(e * 2 - 0.8, 0, 1);
          b1.setAttribute("width", 242 * e2);
          b2.setAttribute("width", 125 * clamp(e2 * 1.3 - 0.3, 0, 1));
          l1.setAttribute("opacity", e2);
          l2.setAttribute("opacity", clamp(e2 * 1.3 - 0.3, 0, 1));
          note.setAttribute("opacity", clamp(e * 1.5 - 1.0, 0, 1));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DialoGPT: Chatbot as Language Model", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "GPT-2 pre-trained on 147M Reddit conversations, with MMI reranking to keep replies specific.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();