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
  step("Three tokenizer families turn video, audio and images into discrete codes; text uses frozen T5 XL embeddings.", "MAGVIT-v2 codes 17-frame clips; SoundStream codes audio; text becomes T5 XL embeddings.", function (g) {
    head(g, "Three Tokenizers, One Sequence");
    var rows = [
      ["video: 17 frames", "MAGVIT-v2", "1,280 tokens  (5,16,16)", C.teal],
      ["audio: 2.1 s", "SoundStream RVQ", "106 frames x 4 levels", C.purple],
      ["image: portrait", "MAGVIT-v2", "2,240 tokens  (5,28,16)", C.blue]
    ];
    var bars = [], toks = [];
    for (var i = 0; i < 3; i++) {
      var y = 168 + i * 62;
      TX(g, 60, y + 16, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
      bars.push(S("rect", { x: 60, y: y + 24, width: 0, height: 9, rx: 4, fill: rows[i][3] }, g));
      toks.push(arrow(g, 300, y + 28, 360, y + 28, C.line));
      TX(g, 370, y + 32, rows[i][1], { "font-size": 14, fill: C.sub });
      toks.push(arrow(g, 530, y + 28, 585, y + 28, C.line));
      toks.push(TX(g, 595, y + 32, rows[i][2], { "font-size": 14, "font-weight": 700, fill: rows[i][3] }));
    }
    S("line", { x1: 60, y1: 352, x2: 900, y2: 352, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 60, 378, "text prompt", { "font-size": 15, "font-weight": 700, fill: C.ink });
    toks.push(arrow(g, 300, 372, 360, 372, C.line));
    TX(g, 370, 378, "T5 XL (frozen)", { "font-size": 14, fill: C.sub });
    toks.push(arrow(g, 530, 372, 585, 372, C.line));
    toks.push(TX(g, 595, 378, "dense embeddings, projected in", { "font-size": 14, "font-weight": 700, fill: C.orange }));
    TX(g, 60, 404, "codes are tokens; embeddings slot into the same sequence", { "font-size": 13, fill: C.dim });
    chip(g, 40, 430, 880, 44, "VIDEO, AUDIO AND TEXT SHARE ONE SEQUENCE SPACE", C.orange);
    return {
      update: function (tt) {
        for (var i = 0; i < 3; i++) {
          bars[i].setAttribute("width", 220 * ease(clamp((tt - i * 0.12) / 0.3, 0, 1)));
          toks[i * 2].setAttribute("opacity", clamp((tt - 0.3 - i * 0.12) / 0.2, 0, 1));
          toks[i * 2 + 1].setAttribute("opacity", clamp((tt - 0.5 - i * 0.12) / 0.2, 0, 1));
        }
      }
    };
  });
  step("Every task is the same prefix-LM: a bidirectional prefix carries conditions and an autoregressive suffix is generated.", "Same next-token loss for every task; only which positions are 'output' changes.", function (g) {
    head(g, "The Prefix Layout Is the Task");
    S("rect", { x: 60, y: 170, width: 340, height: 52, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    S("rect", { x: 404, y: 170, width: 496, height: 52, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 230, 192, "PREFIX", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 230, 212, "bidirectional attention", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 652, 192, "OUTPUT", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g, 652, 212, "causal, next-token only", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var tasks = [
      ["T2V", [[120, C.blue, "text"], [200, C.orange, "video out"]]],
      ["I2V", [[100, C.blue, "text"], [110, C.teal, "img"], [190, C.orange, "video out"]]],
      ["stylize", [[110, C.teal, "video"], [90, C.blue, "text"], [190, C.orange, "video out"]]],
      ["inpaint", [[90, C.teal, "vid"], [80, C.purple, "mask"], [180, C.orange, "video out"]]]
    ];
    var boxes = [];
    for (var i = 0; i < 4; i++) {
      var y = 260 + i * 40;
      TX(g, 60, y + 18, tasks[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
      var x = 160;
      for (var j = 0; j < tasks[i][1].length; j++) {
        var b = S("rect", { x: x, y: y, width: tasks[i][1][j][0], height: 24, rx: 5, fill: tasks[i][1][j][1], opacity: 0 }, g);
        boxes.push(b);
        x += tasks[i][1][j][0] + 6;
      }
    }
    chip(g, 40, 430, 880, 44, "CHANGE THE PREFIX, CHANGE THE TASK", C.teal);
    return {
      update: function (tt) {
        for (var i = 0; i < boxes.length; i++) {
          boxes[i].setAttribute("opacity", clamp((tt - i * 0.03) / 0.25, 0, 1));
        }
      }
    };
  });
  step("Alternating gradient descent drives padding to nearly zero; a two-stage schedule weights images then video.", "AGD groups tasks by length; sampling starts 90% images, then flips to 90% video.", function (g) {
    head(g, "Padding Down, Schedule Up");
    TX(g, 60, 170, "AGD: group tasks by sequence length", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var pad = [], blk = [];
    for (var i = 0; i < 5; i++) {
      var w = 40 + i * 22;
      blk.push(S("rect", { x: 60 + i * 165, y: 190, width: w, height: 22, rx: 4, fill: C.teal }, g));
      var p = S("rect", { x: 60 + i * 165 + w + 3, y: 190, width: 150 - w, height: 22, rx: 4, fill: C.line, opacity: 0.8 }, g);
      pad.push(p);
    }
    TX(g, 60, 236, "AGD groups similar lengths, so padding fades to ~0%", { "font-size": 12, fill: C.dim });
    TX(g, 60, 286, "two-stage sampling of images vs video", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var s1i = S("rect", { x: 60, y: 302, width: 0, height: 26, rx: 5, fill: C.blue }, g);
    var s1v = S("rect", { x: 387, y: 302, width: 0, height: 26, rx: 5, fill: C.orange }, g);
    var s2i = S("rect", { x: 60, y: 344, width: 0, height: 26, rx: 5, fill: C.blue }, g);
    var s2v = S("rect", { x: 99, y: 344, width: 0, height: 26, rx: 5, fill: C.orange }, g);
    TX(g, 440, 320, "90% images / 10% video", { "font-size": 13, fill: C.sub });
    TX(g, 440, 362, "10% images / 90% video", { "font-size": 13, fill: C.sub });
    TX(g, 60, 396, "stage 1 covers the first 25% of iterations", { "font-size": 12, fill: C.dim });
    chip(g, 40, 430, 880, 44, "NEAR-ZERO PADDING, IMAGES FIRST THEN VIDEO", C.orange);
    return {
      update: function (tt) {
        for (var i = 0; i < 5; i++) {
          pad[i].setAttribute("opacity", 0.8 * (1 - clamp((tt - 0.45 - i * 0.05) / 0.3, 0, 1)));
        }
        s1i.setAttribute("width", 297 * ease(clamp(tt / 0.3, 0, 1)));
        s1v.setAttribute("width", 33 * ease(clamp((tt - 0.15) / 0.3, 0, 1)));
        s2i.setAttribute("width", 33 * ease(clamp((tt - 0.35) / 0.3, 0, 1)));
        s2v.setAttribute("width", 297 * ease(clamp((tt - 0.5) / 0.3, 0, 1)));
      }
    };
  });
  step("The SR module upsamples in token space with windowed local attention and k=2 token factorization.", "Coarse 224x128 tokens are refined to 896x512 by a bidirectional windowed transformer.", function (g) {
    head(g, "Super-Resolution in Token Space");
    var small = [];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
      small.push(S("rect", { x: 70 + c * 26, y: 175 + r * 26, width: 20, height: 20, rx: 3, fill: C.teal }, g));
    }
    TX(g, 122, 290, "224 x 128", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 122, 310, "1,280 base tokens", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 220, 230, 300, 230, C.line);
    TX(g, 260, 212, "SR transformer", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
    TX(g, 260, 252, "non-AR", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var big = [];
    for (var r2 = 0; r2 < 6; r2++) for (var c2 = 0; c2 < 8; c2++) {
      big.push(S("rect", { x: 330 + c2 * 22, y: 152 + r2 * 22, width: 17, height: 17, rx: 3, fill: C.blue, opacity: 0 }, g));
    }
    TX(g, 418, 310, "896 x 512  (cascade of two 2x stages)", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 640, 175, "why windows?", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 640, 200, "a 17x896x512 clip = 35,840 tokens;", { "font-size": 13, fill: C.sub });
    TX(g, 640, 220, "full attention is impractical.", { "font-size": 13, fill: C.sub });
    TX(g, 640, 248, "windows along 3 axes:", { "font-size": 13, fill: C.sub });
    TX(g, 640, 270, "time / width / height", { "font-size": 14, "font-weight": 700, fill: C.purple });
    TX(g, 640, 300, "token factorization k=2:", { "font-size": 13, fill: C.sub });
    TX(g, 640, 322, "262,144-way -> two 512-way", { "font-size": 14, "font-weight": 700, fill: C.purple });
    chip(g, 40, 430, 880, 44, "REFINE TOKENS, NOT PIXELS", C.purple);
    return {
      update: function (tt) {
        for (var i = 0; i < big.length; i++) {
          big[i].setAttribute("opacity", clamp((tt - 0.25 - i * 0.006) / 0.2, 0, 1));
        }
      }
    };
  });
  step("Composing tasks and iterating over 1s segments yields stylization chains and 10-second videos.", "Chain tasks zero-shot; extend 1s clips to 10s; human raters preferred VideoPoet.", function (g) {
    head(g, "Zero-Shot Compositions");
    TX(g, 60, 172, "task chaining", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var f1 = S("rect", { x: 60, y: 190, width: 90, height: 62, rx: 6, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    var f2 = S("rect", { x: 230, y: 190, width: 90, height: 62, rx: 6, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g);
    var f3 = S("rect", { x: 400, y: 190, width: 90, height: 62, rx: 6, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 105, 226, "photo", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 275, 220, "animated", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 445, 220, "stylized", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 158, 221, 222, 221, C.line);
    TX(g, 190, 208, "I2V", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
    arrow(g, 328, 221, 392, 221, C.line);
    TX(g, 360, 208, "stylize", { "font-size": 11, fill: C.purple, "text-anchor": "middle" });
    TX(g, 60, 290, "long videos", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var seg = [];
    for (var i = 0; i < 10; i++) {
      seg.push(S("rect", { x: 60 + i * 46, y: 308, width: 40, height: 30, rx: 4, fill: (i === 0) ? C.teal : C.blue, opacity: 0 }, g));
    }
    TX(g, 60, 360, "predict the next 1 s from the last 1 s, repeat", { "font-size": 13, fill: C.sub });
    TX(g, 560, 308, "human eval:", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 560, 332, "preferred over baselines on", { "font-size": 13, fill: C.sub });
    TX(g, 560, 352, "most T2V dimensions", { "font-size": 13, fill: C.teal });
    chip(g, 40, 430, 880, 44, "NEW BEHAVIORS EMERGE FROM COMBINING TASKS", C.teal);
    return {
      update: function (tt) {
        f2.setAttribute("opacity", clamp((tt - 0.2) / 0.25, 0, 1));
        f3.setAttribute("opacity", clamp((tt - 0.4) / 0.25, 0, 1));
        for (var i = 0; i < 10; i++) {
          seg[i].setAttribute("opacity", clamp((tt - 0.5 - i * 0.03) / 0.15, 0, 1));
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
    TX(svg, 40, 54, "VideoPoet: A Large Language Model for Zero-Shot Video Generation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One prefix language model over video, image and audio tokens; the prefix layout picks the task.", { "font-size": 16, fill: C.sub });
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

