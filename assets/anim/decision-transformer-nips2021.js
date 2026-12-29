/* PaperAward animation — Decision Transformer: RL via Sequence Modeling,
   id: decision-transformer-nips2021. Engine: vanilla JS + inline SVG, 5 scenes. */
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

  /* Scene 1 — delete the critic */
  step("Value-based RL closes a bootstrapped loop (state, action, reward, critic); Decision Transformer replaces the loop with one supervised next-token loss.",
    "TD bootstraps values one backup at a time; sequence modeling assigns credit in one attention hop.",
    function (g) {
      TX(g, 40, 128, "Delete the critic: predict actions, not values", { "font-size": 22, "font-weight": 800, fill: C.ink });
      chip(g, 70, 200, 110, 40, "state s_t", C.blue);
      chip(g, 270, 200, 110, 40, "action a_t", C.orange);
      chip(g, 270, 320, 110, 40, "reward r_t", C.sub);
      chip(g, 70, 320, 110, 40, "critic V(s)", C.purple);
      arrow(g, 182, 220, 268, 220, C.teal);
      arrow(g, 325, 242, 325, 318, C.teal);
      arrow(g, 268, 340, 182, 340, C.teal);
      arrow(g, 125, 318, 125, 242, C.blue);
      var boot = arrow(g, 182, 336, 268, 244, C.red);
      TX(g, 196, 300, "bootstrap", { "font-size": 13, fill: C.red });
      TX(g, 70, 420, "TD learning: bootstrapped value loop", { fill: C.sub });
      chip(g, 540, 240, 130, 40, "fixed dataset", C.sub);
      chip(g, 700, 240, 110, 40, "causal GPT", C.teal);
      chip(g, 840, 240, 80, 40, "actions", C.orange);
      var r1 = arrow(g, 672, 260, 698, 260, C.teal);
      var r2 = arrow(g, 812, 260, 838, 260, C.teal);
      TX(g, 540, 420, "Sequence modeling: one supervised loss", { fill: C.sub });
      return {
        update: function (t) {
          var pulse = 0.3 + 0.7 * Math.abs(Math.sin(t * Math.PI * 4));
          boot.setAttribute("opacity", pulse.toFixed(3));
          r1.setAttribute("opacity", clamp((t - 0.45) / 0.2, 0, 1).toFixed(3));
          r2.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1).toFixed(3));
        }
      };
    });

  /* Scene 2 — trajectory becomes tokens */
  step("Each timestep contributes three tokens: return-to-go (purple), state (blue), action (orange); the return is the prompt for the skill level.",
    "Eq. (2): tau = (R-hat_1, s_1, a_1, ..., R-hat_T, s_T, a_T) - return before cause.",
    function (g) {
      TX(g, 40, 128, "One trajectory becomes three tokens per step", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var rtg = [12, 9, 5, 1];
      var scan = S("rect", { x: 74, y: 168, width: 172, height: 52, rx: 8, fill: C.teal, opacity: 0.12, stroke: C.teal }, g);
      for (var i = 0; i < 4; i++) {
        var x = 80 + i * 200;
        TX(g, x + 60, 160, "R̂=" + rtg[i], { "font-size": 14, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
        chip(g, x, 180, 54, 34, "s" + i, C.dim);
        chip(g, x + 60, 180, 54, 34, "a" + i, C.dim);
        chip(g, x + 120, 180, 54, 34, "r" + i, C.dim);
      }
      TX(g, 80, 262, "token sequence (last K steps):", { "font-size": 14, fill: C.dim });
      var cols = [C.purple, C.blue, C.orange];
      var labs = ["R̂", "s", "a"];
      var toks = [];
      for (var j = 0; j < 12; j++) {
        var tri = Math.floor(j / 3), m = j % 3;
        toks.push(chip(g, 70 + j * 66, 280, 56, 36, labs[m] + tri, cols[m]));
      }
      return {
        update: function (t) {
          var idx = Math.floor(clamp(t, 0, 0.999) * 4);
          scan.setAttribute("x", 74 + idx * 200);
          for (var j = 0; j < 12; j++) toks[j].setAttribute("opacity", clamp(t * 12 - j, 0, 1).toFixed(3));
        }
      };
    });

  /* Scene 3 — causal attention at the state token */
  step("At the current state token, causal attention attends to earlier tokens - especially high-return ones - and the linear head decodes the next action.",
    "Causal mask keeps prediction honest: the head at s_t sees only earlier tokens.",
    function (g) {
      TX(g, 40, 128, "Causal attention links a state to the returns that followed", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var labs = ["R̂1", "s1", "a1", "R̂2", "s2", "a2", "R̂3"];
      var cols = [C.purple, C.blue, C.orange, C.purple, C.blue, C.orange, C.purple];
      for (var i = 0; i < 7; i++) chip(g, 70 + i * 64, 200, 56, 36, labs[i], cols[i]);
      S("rect", { x: 518, y: 196, width: 64, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 550, 222, "s3", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 252, 184, "high return", { "font-size": 13, fill: C.purple });
      var at = [arrow(g, 546, 196, 258, 196, C.teal), arrow(g, 546, 196, 386, 196, C.teal), arrow(g, 546, 196, 450, 196, C.teal)];
      chip(g, 640, 300, 180, 44, "linear head at s_t", C.ink);
      var h1 = arrow(g, 550, 240, 700, 298, C.sub);
      var h2 = arrow(g, 730, 344, 730, 378, C.teal);
      chip(g, 660, 380, 140, 40, "â_t  (right skill)", C.teal);
      chip(g, 440, 380, 150, 40, "â_t'  (wrong skill)", C.red);
      TX(g, 440, 450, "prompt = target return picks the skill", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) at[i].setAttribute("opacity", clamp((t - i * 0.18) / 0.15, 0, 1).toFixed(3));
          var hv = clamp((t - 0.6) / 0.2, 0, 1).toFixed(3);
          h1.setAttribute("opacity", hv); h2.setAttribute("opacity", hv);
        }
      };
    });
  /* Scene 4 — test-time loop */
  step("Evaluation loop: execute the predicted action, observe reward, subtract it from the target return, append the new triple, keep the last K.",
    "Algorithm 1: decrement the target return by the realized reward each step.",
    function (g) {
      TX(g, 40, 128, "Test time: prompt a return, then spend it", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var cols = [C.purple, C.blue, C.orange];
      var labs = ["R̂", "s", "a"];
      for (var i = 0; i < 9; i++) chip(g, 60 + i * 44, 180, 40, 36, labs[i % 3], cols[i % 3]);
      var rval = TX(g, 80, 172, "R̂=10", { "font-size": 14, fill: C.purple, "font-weight": 700, "text-anchor": "middle" });
      chip(g, 500, 170, 120, 50, "causal GPT", C.teal);
      arrow(g, 458, 198, 498, 198, C.sub);
      chip(g, 680, 175, 70, 40, "a_t", C.orange);
      arrow(g, 622, 195, 678, 195, C.teal);
      chip(g, 660, 280, 160, 44, "env: r_t, s_t+1", C.sub);
      arrow(g, 715, 217, 730, 278, C.sub);
      chip(g, 420, 320, 180, 44, "R̂ ← R̂ − r_t", C.purple);
      arrow(g, 700, 326, 602, 336, C.purple);
      arrow(g, 420, 336, 120, 220, C.purple);
      TX(g, 60, 420, "window keeps the last K triples; the prompt is a running budget", { fill: C.sub });
      return {
        update: function (t) {
          var v = 10 - 2 * Math.floor(clamp(t, 0, 0.999) * 4);
          rval.textContent = "R̂=" + v;
        }
      };
    });

  /* Scene 5 — context ablation */
  step("Context ablation on Atari (Table 5): dropping to K=1 collapses Breakout and Pong, showing the window carries the policy identity.",
    "Table 5: K=30 (Pong K=50) vs K=1 - the window identifies the generating policy.",
    function (g) {
      TX(g, 40, 128, "Ablation: without context, Atari collapses", { "font-size": 22, "font-weight": 800, fill: C.ink });
      TX(g, 60, 162, "gamer-normalized score (Table 5)", { "font-size": 14, fill: C.dim });
      var games = [["Breakout", 267.5, 73.9], ["Pong", 106.1, 2.5], ["Seaquest", 2.5, 0.6]];
      var base = 440, maxH = 250, scale = 280;
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var gx = 120 + i * 300;
        bars.push(S("rect", { x: gx, y: base, width: 64, height: 0, fill: C.teal }, g));
        bars.push(S("rect", { x: gx + 80, y: base, width: 64, height: 0, fill: C.red }, g));
        TX(g, gx + 32, base - 8, String(games[i][1]), { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
        TX(g, gx + 112, base - 8, String(games[i][2]), { "font-size": 14, fill: C.red, "text-anchor": "middle" });
        TX(g, gx + 72, 466, games[i][0], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 700, 162, "teal: K=30/50   red: K=1", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var h1 = games[i][1] / scale * maxH * e, h2 = games[i][2] / scale * maxH * e;
            bars[i * 2].setAttribute("height", h1); bars[i * 2].setAttribute("y", base - h1);
            bars[i * 2 + 1].setAttribute("height", h2); bars[i * 2 + 1].setAttribute("y", base - h2);
          }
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
    TX(svg, 40, 54, "Decision Transformer: RL via Sequence Modeling", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Returns, states and actions as tokens - a GPT prompted with the return it should achieve.", { "font-size": 16, fill: C.sub });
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