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
  // ---- Scene 1: the problem ----
  step("Pooling an image into one vector destroys the layout the question is about.",
    "SMem-VQA keeps a grid of features so attention can point into the picture.",
    (g) => {
      head(g, "The problem: no place to look");
      S("rect", { x: 60, y: 180, width: 230, height: 160, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 2 }, g);
      S("circle", { cx: 140, cy: 250, r: 26, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      S("path", { d: "M 124 236 L 130 222 L 138 234 M 146 234 L 154 222 L 160 236", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      S("rect", { x: 185, y: 275, width: 70, height: 34, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 175, 365, "image: cat inside a basket", { "font-size": 13, "text-anchor": "middle" });
      TX(g, 360, 190, "Q: Is there a cat in the basket?", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var words = ["Is", "there", "a", "cat", "in", "the", "basket?"];
      var wx = 360;
      for (var i = 0; i < words.length; i++) {
        var w = words[i].length * 9 + 14;
        var wc = (words[i] === "cat" || words[i] === "basket?") ? C.teal : C.dim;
        S("rect", { x: wx, y: 205, width: w, height: 26, rx: 6, fill: "none", stroke: wc, "stroke-width": 1.5 }, g);
        TX(g, wx + w / 2, 223, words[i], { "font-size": 13, fill: wc, "text-anchor": "middle" });
        wx += w + 8;
      }
      arrow(g, 290, 300, 400, 300, C.dim);
      chip(g, 405, 285, 240, 32, "pool all pixels -> one vector", C.dim);
      TX(g, 405, 345, "one mean-pooled vector has no locations:", { "font-size": 14, fill: C.sub });
      TX(g, 405, 368, "cat, basket, left, right, top - all erased.", { "font-size": 14, fill: C.red });
      chip(g, 60, 400, 340, 40, "we need a place to look", C.orange);
      return { update: (tt) => {} };
    });

  // ---- Scene 2: memory of regions ----
  step("The fix: keep CNN activations as a grid - a spatial memory.",
    "Each cell is one image region; embeddings project it into the words' space.",
    (g) => {
      head(g, "A memory of image regions");
      var gx = 80, gy = 210, cs = 34;
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 6; c++) {
          S("rect", { x: gx + c * (cs + 4), y: gy + r * (cs + 4), width: cs, height: cs, rx: 5, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, g);
        }
      }
      TX(g, gx + 120, gy + 4 * (cs + 4) + 26, "S: CNN grid, L locations x M dims", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var words = ["Is", "cat", "in", "the", "basket?"];
      for (var i = 0; i < 5; i++) {
        var col = (i === 1 || i === 4) ? C.teal : C.dim;
        S("rect", { x: 460 + i * 62, y: 170, width: 52, height: 30, rx: 6, fill: "none", stroke: col, "stroke-width": 1.5 }, g);
        TX(g, 460 + i * 62 + 26, 190, words[i], { "font-size": 12, fill: col, "text-anchor": "middle" });
      }
      TX(g, 612, 226, "V: word vectors (T x N)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      chip(g, 460, 260, 260, 34, "W_A  attention embedding", C.blue);
      chip(g, 460, 306, 260, 34, "W_E  evidence embedding", C.purple);
      arrow(g, 320, 260, 455, 275, C.blue);
      arrow(g, 320, 300, 455, 320, C.purple);
      TX(g, 460, 375, "same features, two projections:", { "font-size": 14, fill: C.sub });
      TX(g, 460, 397, "W_A decides WHERE to look,", { "font-size": 14, fill: C.blue });
      TX(g, 460, 418, "W_E decides WHAT was found.", { "font-size": 14, fill: C.purple });
      return { update: (tt) => {} };
    });

  // ---- Scene 3: word-guided attention ----
  step("Each location is voted for by its single best-matching word.",
    "Max over words, softmax over locations: a map that stays on the object.",
    (g) => {
      head(g, "Word-guided attention: one word votes per region");
      var words = ["is", "cat", "in", "basket"];
      var m = [[0.2, 0.3, 0.1, 0.2], [0.4, 0.5, 0.3, 0.3], [0.1, 0.2, 0.5, 0.2], [0.2, 0.3, 0.2, 0.9]];
      var x0 = 70, y0 = 185, cw = 52, ch = 30;
      TX(g, x0 + 108, y0 - 8, "C: words x locations", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      for (var r = 0; r < 4; r++) {
        TX(g, x0 - 8, y0 + r * ch + 20, words[r], { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        for (var c = 0; c < 4; c++) {
          var v = m[r][c];
          var col = v > 0.8 ? C.teal : v > 0.4 ? "#2a6a5a" : "#1a2530";
          S("rect", { x: x0 + c * cw, y: y0 + r * ch, width: cw - 4, height: ch - 4, rx: 4, fill: col }, g);
          TX(g, x0 + c * cw + 24, y0 + r * ch + 20, v.toFixed(1), { "font-size": 11, fill: v > 0.8 ? "#0e1217" : C.dim, "text-anchor": "middle" });
        }
      }
      TX(g, x0 + 108, y0 + 4 * ch + 24, "max per column", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var mx = [0.4, 0.5, 0.5, 0.9];
      for (var c2 = 0; c2 < 4; c2++) {
        var h2 = mx[c2] * 60;
        var col2 = mx[c2] === 0.9 ? C.teal : "#2a6a5a";
        S("rect", { x: x0 + c2 * cw, y: y0 + 4 * ch + 100 - h2, width: cw - 4, height: h2, rx: 3, fill: col2 }, g);
      }
      arrow(g, 290, 300, 400, 300, C.dim);
      var hx = 420, hy = 185, hs = 56;
      TX(g, hx + 100, hy - 8, "image regions + W_att", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      for (var r2 = 0; r2 < 4; r2++) {
        for (var c3 = 0; c3 < 4; c3++) {
          var on = (r2 === 2 && c3 === 3) || (r2 === 3 && c3 === 3) || (r2 === 3 && c3 === 2);
          S("rect", { x: hx + c3 * hs, y: hy + r2 * hs, width: hs - 5, height: hs - 5, rx: 6, fill: on ? "rgba(45,212,167,0.55)" : "#16202b", stroke: C.line, "stroke-width": 1.5 }, g);
        }
      }
      S("rect", { x: hx + 2 * hs + 8, y: hy + 3 * hs + 8, width: hs - 20, height: hs - 22, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var wchip = chip(g, hx + 10, hy + 4 * hs + 22, 150, 34, "word: basket", C.teal);
      var pulse = [];
      var cells = g.querySelectorAll("rect");
      return {
        update: (tt) => {
          var a = 0.55 + 0.25 * Math.sin(tt / 300);
          var rs = g.querySelectorAll("rect");
          for (var i = 0; i < rs.length; i++) {
            if (rs[i].getAttribute("fill") === "rgba(45,212,167,0.55)") rs[i].setAttribute("fill", "rgba(45,212,167," + a.toFixed(2) + ")");
          }
        }
      };
    });

  // ---- Scene 4: evidence + two hops ----
  step("Attended evidence joins the question; a second hop re-reads the image.",
    "Hop 1 pools per-word evidence; hop 2 queries with the fused vector.",
    (g) => {
      head(g, "Pool, fuse, then hop again");
      chip(g, 60, 180, 230, 34, "S_att: weighted evidence", C.purple);
      chip(g, 60, 240, 230, 34, "Q: bag-of-words question", C.blue);
      arrow(g, 295, 197, 322, 238, C.dim);
      arrow(g, 295, 257, 322, 252, C.dim);
      chip(g, 325, 220, 170, 40, "O_hop1 = S_att + Q", C.orange);
      arrow(g, 500, 240, 560, 240, C.dim);
      chip(g, 565, 222, 200, 36, "hop 1: classify -> P", C.sub);
      var a2 = arrow(g, 410, 265, 410, 330, C.orange);
      TX(g, 428, 300, "hop 2 query", { "font-size": 13, fill: C.orange });
      chip(g, 300, 335, 220, 36, "W_att2 over the same grid", C.teal);
      arrow(g, 525, 353, 592, 322, C.teal);
      chip(g, 595, 290, 200, 36, "S_att2: more evidence", C.purple);
      arrow(g, 685, 285, 685, 262, C.dim);
      chip(g, 150, 400, 300, 42, "answer: yes - cat evidence found", C.teal);
      return { update: (tt) => {} };
    });

  // ---- Scene 5: synthetic spatial rules ----
  step("On generated tasks the attention maps follow exact spatial rules.",
    "Absolute position 100%, cat-relative 96% - pooling baselines stall near 75%.",
    (g) => {
      head(g, "Can it learn spatial rules?");
      var ix = 70, iy = 180, s = 78;
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 2; c++) {
          var on = (r === 0 && c === 0);
          S("rect", { x: ix + c * s, y: iy + r * s, width: s - 6, height: s - 6, rx: 8, fill: on ? "rgba(45,212,167,0.5)" : "#16202b", stroke: C.line, "stroke-width": 1.5 }, g);
        }
      }
      S("rect", { x: ix + 14, y: iy + 14, width: 30, height: 30, rx: 4, fill: C.red }, g);
      TX(g, ix + s, iy + 2 * s + 22, "red square, top-left", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 260, 205, "Q: Is there a red square", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 260, 228, "on the top?", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      arrow(g, 150, 230, 255, 268, C.teal);
      chip(g, 260, 260, 210, 34, "attention -> top regions", C.teal);
      chip(g, 260, 310, 120, 34, "answer: yes", C.teal);
      var ix2 = 560, iy2 = 185, s2 = 64;
      for (var r2 = 0; r2 < 2; r2++) {
        for (var c2 = 0; c2 < 2; c2++) {
          S("rect", { x: ix2 + c2 * s2, y: iy2 + r2 * s2, width: s2 - 6, height: s2 - 6, rx: 8, fill: "#16202b", stroke: C.line, "stroke-width": 1.5 }, g);
        }
      }
      S("rect", { x: ix2 + s2 + 12, y: iy2 + s2 + 12, width: 26, height: 26, rx: 4, fill: C.red }, g);
      TX(g, 706, 215, "Q: ... on the top?", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      chip(g, 545, 345, 230, 34, "looks at the top: empty", C.blue);
      chip(g, 545, 390, 120, 34, "answer: no", C.red);
      chip(g, 70, 400, 440, 42, "rule learned from attention maps", C.teal);
      return { update: (tt) => {} };
    });

  // ---- Scene 6: results ----
  step("Attention buys real accuracy on DAQUAR and VQA - and fixes hop-one mistakes.",
    "Two-hop SMem-VQA: 40.07 DAQUAR, 58.24 VQA test-standard.",
    (g) => {
      head(g, "Results");
      function bar(x, h, col, label, val) {
        S("rect", { x: x, y: 400 - h, width: 62, height: h, rx: 5, fill: col }, g);
        TX(g, x + 31, 400 - h - 8, val, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 31, 420, label, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 150, 175, "DAQUAR accuracy", { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      bar(70, 155, "#2a6a5a", "best prior", "34.41");
      bar(168, 180, C.teal, "two-hop", "40.07");
      TX(g, 470, 175, "VQA test-standard", { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      bar(390, 152, "#2a6a5a", "iBOWIMG", "55.89");
      bar(488, 158, C.teal, "two-hop", "58.24");
      TX(g, 700, 205, "+2.35 over", { "font-size": 14, fill: C.sub });
      TX(g, 700, 227, "iBOWIMG,", { "font-size": 14, fill: C.sub });
      TX(g, 700, 249, "beats DPPnet", { "font-size": 14, fill: C.sub });
      TX(g, 700, 271, "(57.36)", { "font-size": 14, fill: C.sub });
      chip(g, 200, 445, 560, 40, "word-guided attention grounds questions in pixels", C.teal);
      return { update: (tt) => {} };
    });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Ask, Attend and Answer: Exploring Question-Guided Spatial Attention for VQA", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "SMem-VQA stores a CNN grid as memory, attends word by word, then hops again with the fused question.", { "font-size": 16, fill: C.sub });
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

