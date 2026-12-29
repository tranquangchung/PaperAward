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
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  step("Video, still images and text are all converted into discrete tokens; one vocabulary holds them all.", "Text uses the Qwen tokenizer; vision uses the MoVQGAN-based tokenizer with a 32,768-entry codebook.", function (g) {
    head(g, "Everything Becomes Tokens");
    var rows = [
      ["video 2s @ 24FPS", C.purple, "T/4 token rows"],
      ["image 512 x 512", C.blue, "4,096 tokens"],
      ["text: a red cube", C.teal, "text tokens"]
    ];
    var cells = [];
    for (var i = 0; i < 3; i++) {
      var y = 160 + i * 66;
      TX(g, 60, y + 22, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
      var bx = S("rect", { x: 60, y: y + 30, width: 170, height: 10, rx: 5, fill: rows[i][1] }, g);
      cells.push(bx);
      cells.push(arrow(g, 240, y + 24, 320, y + 24, C.line));
      TX(g, 330, y + 30, rows[i][2], { "font-size": 14, fill: C.sub });
    }
    var strip = [];
    for (var j = 0; j < 18; j++) {
      var col = (j >= 3 && j <= 12) ? C.teal : C.blue;
      strip.push(S("rect", { x: 60 + j * 26, y: 372, width: 20, height: 20, rx: 4, fill: col }, g));
    }
    TX(g, 60, 360, "[BOS]", { "font-size": 12, fill: C.dim });
    TX(g, 540, 360, "[SOV][SOT] ... [EOV]", { "font-size": 12, fill: C.dim });
    TX(g, 800, 388, "one sequence", { "font-size": 14, fill: C.sub });
    chip(g, 40, 430, 880, 44, "PIXELS, FRAMES AND WORDS SHARE ONE VOCABULARY", C.orange);
    return {
      update: function (tt) {
        for (var i = 0; i < 3; i++) {
          cells[i * 2].setAttribute("width", 170 * ease(clamp((tt - i * 0.1) / 0.3, 0, 1)));
          cells[i * 2 + 1].setAttribute("opacity", clamp((tt - 0.25) / 0.3, 0, 1));
        }
        for (var j = 0; j < 18; j++) {
          strip[j].setAttribute("opacity", clamp((tt - 0.45 - j * 0.02) / 0.15, 0, 1));
        }
      }
    };
  });
  step("The vision tokenizer compresses a 512x512 image 8x8 in space and 4x along time into 4,096 codebook tokens.", "Trained on LAION-High-Resolution; dense text and diagrams reconstruct nearly intact.", function (g) {
    head(g, "The 4,096-Token Bottleneck");
    S("rect", { x: 70, y: 165, width: 180, height: 180, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 3 }, g);
    TX(g, 160, 250, "512 x 512", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 160, 275, "image", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 260, 255, 350, 255, C.line);
    TX(g, 305, 240, "8 x 8", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
    var grid = [];
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        grid.push(S("rect", { x: 370 + c * 26, y: 159 + r * 26, width: 20, height: 20, rx: 3, fill: C.teal }, g));
      }
    }
    TX(g, 472, 390, "64 patches x 64 tokens each = 4,096 vision tokens", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    TX(g, 750, 200, "codebook", { "font-size": 14, fill: C.sub });
    TX(g, 750, 224, "32,768 codes", { "font-size": 17, "font-weight": 800, fill: C.teal });
    TX(g, 750, 260, "video: 4x", { "font-size": 14, fill: C.sub });
    TX(g, 750, 284, "temporal", { "font-size": 14, fill: C.sub });
    chip(g, 40, 430, 880, 44, "ONE IMAGE PASSES THROUGH 4,096 TOKENS", C.teal);
    return {
      update: function (tt) {
        for (var i = 0; i < 64; i++) {
          grid[i].setAttribute("opacity", clamp((tt - i * 0.008) / 0.2, 0, 1));
        }
      }
    };
  });
  step("Training is ordinary next-token prediction over the mixed sequence; vision tokens simply count half as much.", "Vision tokens carry weight 0.5 so the language backbone stays healthy early in training.", function (g) {
    head(g, "One Loss, Two Weights");
    var seq = [];
    var pattern = [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0];
    for (var i = 0; i < 16; i++) {
      var col = pattern[i] ? C.blue : C.teal;
      seq.push(S("rect", { x: 60 + i * 53, y: 210, width: 44, height: 44, rx: 6, fill: col, opacity: 0.85 }, g));
    }
    var wT = chip(g, 90, 168, 90, 32, "w = 1.0", C.blue);
    var wV = chip(g, 330, 168, 90, 32, "w = 0.5", C.teal);
    var cur = S("rect", { x: 56, y: 202, width: 52, height: 60, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
    TX(g, 60, 300, "predict  x(next)  from  x(1) ... x(next-1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 60, 336, "blue = text tokens, teal = vision tokens inside [SOV] ... [EOV] spans", { "font-size": 14, fill: C.sub });
    chip(g, 40, 430, 880, 44, "ONE CROSS-ENTROPY TRAINS EVERY MODALITY", C.orange);
    return {
      update: function (tt) {
        var pos = clamp(tt / 0.85, 0, 1) * 15;
        cur.setAttribute("x", 56 + pos * 53);
        wT.setAttribute("opacity", clamp((tt - 0.1) / 0.2, 0, 1));
        wV.setAttribute("opacity", clamp((tt - 0.3) / 0.2, 0, 1));
      }
    };
  });
  step("Stage one trains text and images at context 5,120; stage two adds video and stretches context to 131,072.", "Learning rate 5e-5 with cosine decay to zero; tensor, context and data parallelism fit the long video sequences.", function (g) {
    head(g, "Two Stages of Pretraining");
    TX(g, 60, 186, "stage 1  text + image", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 60, 208, "context 5,120", { "font-size": 13, fill: C.sub });
    var b1 = S("rect", { x: 60, y: 222, width: 0, height: 34, rx: 4, fill: C.blue }, g);
    TX(g, 60, 288, "stage 2  + video", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 60, 310, "context 131,072  (25x longer)", { "font-size": 13, fill: C.sub });
    var b2 = S("rect", { x: 60, y: 324, width: 0, height: 34, rx: 4, fill: C.purple }, g);
    var pts = "";
    for (var i = 0; i <= 40; i++) {
      var x = 480 + i * 9;
      var y = 230 + 75 * (1 - Math.cos(Math.PI * i / 40));
      pts += (i ? " L " : "M ") + x + " " + y.toFixed(1);
    }
    var curve = S("path", { d: pts, fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-linecap": "round" }, g);
    TX(g, 480, 210, "lr 5e-5, cosine to 0", { "font-size": 14, fill: C.orange });
    chip(g, 40, 430, 880, 44, "SHORT CONTEXT FIRST, THEN 25x FOR VIDEO", C.purple);
    return {
      update: function (tt) {
        b1.setAttribute("width", 15 * ease(clamp(tt / 0.3, 0, 1)));
        b2.setAttribute("width", 380 * ease(clamp((tt - 0.2) / 0.4, 0, 1)));
        curve.setAttribute("opacity", clamp((tt - 0.6) / 0.3, 0, 1));
      }
    };
  });
  step("QFT retrains on aesthetically filtered 720px data with vision-only loss; DPO then learns from human rankings.", "Each DPO prompt gets 8-10 images; 3 voters pick chosen vs rejected, no reward model.", function (g) {
    head(g, "Polish, Then Prefer");
    var sc = ["HPSv2.1", "MPS", "LAION"];
    for (var i = 0; i < 3; i++) {
      chip(g, 60, 160 + i * 44, 110, 34, sc[i], C.blue);
    }
    arrow(g, 180, 204, 250, 204, C.line);
    S("rect", { x: 255, y: 165, width: 150, height: 78, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 330, 195, "QFT data", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 330, 218, "720px, filtered", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 60, 300, "loss on vision tokens only", { "font-size": 14, fill: C.teal });
    arrow(g, 415, 204, 480, 204, C.line);
    TX(g, 490, 180, "prompt", { "font-size": 14, fill: C.sub });
    var cand = [];
    for (var j = 0; j < 8; j++) {
      cand.push(S("rect", { x: 490 + (j % 4) * 52, y: 192 + Math.floor(j / 4) * 52, width: 42, height: 42, rx: 6, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g));
    }
    chip(g, 710, 192, 120, 34, "3 voters", C.orange);
    arrow(g, 698, 232, 706, 215, C.line);
    S("rect", { x: 490, y: 310, width: 150, height: 52, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 565, 341, "chosen", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 660, y: 310, width: 150, height: 52, rx: 8, fill: C.bg, stroke: C.red, "stroke-width": 3 }, g);
    TX(g, 735, 341, "rejected", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 490, 392, "DPO loss + next-token loss", { "font-size": 14, fill: C.sub });
    chip(g, 40, 430, 880, 44, "QFT POLISHES, DPO ALIGNS, NO REWARD MODEL", C.teal);
    return {
      update: function (tt) {
        for (var j = 0; j < 8; j++) {
          var win = (j === 1 || j === 6);
          var o = clamp((tt - 0.35 - j * 0.05) / 0.2, 0, 1);
          cand[j].setAttribute("stroke", win ? (j === 1 ? C.teal : C.red) : C.line);
          cand[j].setAttribute("stroke-width", win ? 3 : 2);
          cand[j].setAttribute("opacity", o);
        }
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Emu3: Next-Token Prediction is All You Need", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One transformer, one loss: discrete tokens for text, image and video.", { "font-size": 16, fill: C.sub });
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

