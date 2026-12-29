/* Tool use & LLM agents — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-in-context-learning.js.
 * Usage: <script src="assets/anim/f-tool-use-agents.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }

  /* ============ scene 1 — the loop around the sampler ============ */
  step("One loop: the model's call becomes the environment's input, and the observation becomes the model's next input.",
    "weights never move; the context is the agent's memory",
    function (g) {
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 220, width: 180, height: 80, rx: 10, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, cg);
      TX(cg, 210, 252, "context", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(cg, 210, 276, "prompt + trace so far", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var mg = S("g", { opacity: 0 }, g);
      S("rect", { x: 400, y: 120, width: 200, height: 60, rx: 10, fill: C.purple, opacity: 0.13, stroke: C.purple, "stroke-width": 1.5 }, mg);
      TX(mg, 500, 146, "model π", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(mg, 500, 166, "frozen sampler", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var fg = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 110, width: 180, height: 52, rx: 10, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 1.5 }, fg);
      TX(fg, 770, 142, "final answer", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ag = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 220, width: 180, height: 80, rx: 10, fill: C.orange, opacity: 0.13, stroke: C.orange, "stroke-width": 1.5 }, ag);
      TX(ag, 770, 252, "tool call", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(ag, 770, 276, "JSON: name + args", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var eg = S("g", { opacity: 0 }, g);
      S("rect", { x: 400, y: 320, width: 200, height: 60, rx: 10, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 1.5 }, eg);
      TX(eg, 500, 346, "environment", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(eg, 500, 366, "tools run for real", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var wg = S("g", { opacity: 0 }, g);
      makeArrow(wg, C.blue, 2.5).set(280, 224, 396, 158);
      makeArrow(wg, C.purple, 2.5).set(604, 140, 676, 138);
      makeArrow(wg, C.orange, 2.5).set(604, 168, 700, 216);
      makeArrow(wg, C.teal, 2.5).set(770, 304, 604, 344);
      makeArrow(wg, C.teal, 2.5).set(396, 352, 214, 304);
      var ll = TX(g, 480, 258, "each pass appends call + observation", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "weight updates" },
        { x: 480, c: C.teal, label: "tool calls" },
        { x: 780, c: C.purple, label: "observations in context" }
      ]);
      return {
        update: function (e) {
          cg.setAttribute("opacity", ap(e, 0.06));
          mg.setAttribute("opacity", ap(e, 0.16));
          fg.setAttribute("opacity", ap(e, 0.26));
          ag.setAttribute("opacity", ap(e, 0.34));
          eg.setAttribute("opacity", ap(e, 0.42));
          wg.setAttribute("opacity", ap(e, 0.5));
          ll.setAttribute("opacity", ap(e, 0.62));
          ctr.set(["0", "2", "2"]);
        }
      };
    });

  /* ============ scene 2 — a ReAct trace with real numbers ============ */
  step("A ReAct trace: two calculator calls carry 17*23+100 from prompt to 491.",
    "thought picks the call; the observation picks the next thought",
    function (g) {
      var note = TX(g, 480, 116, "toy: 17*23 = 391, +100 = 491; the loop stops when no JSON call parses", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var rows = [], i;
      var th = ["need the product", "add 100 to it", "done, answer ready"];
      var ac = ['{"tool":"calc","args":"17*23"}', '{"tool":"calc","args":"391+100"}', "no call parsed → stop"];
      var ob = ["391", "491", "final: 491"];
      for (i = 0; i < 3; i++) {
        var y = 150 + i * 80;
        var rg = S("g", { opacity: 0 }, g);
        TX(rg, 90, y + 6, "step " + (i + 1), { "font-size": 14, fill: C.dim });
        TX(rg, 150, y + 6, th[i], { "font-size": 15, fill: C.sub });
        var fill = i === 2 ? C.grey : C.orange;
        S("rect", { x: 400, y: y - 22, width: 260, height: 44, rx: 8, fill: fill, opacity: i === 2 ? 0.3 : 0.13, stroke: i === 2 ? C.line : C.orange, "stroke-width": 1.5 }, rg);
        TX(rg, 530, y + 5, ac[i], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        var ofill = i === 2 ? C.teal : C.teal;
        S("rect", { x: 700, y: y - 22, width: 140, height: 44, rx: 8, fill: ofill, opacity: 0.12, stroke: C.teal, "stroke-width": 1.5 }, rg);
        TX(rg, 770, y + 5, ob[i], { "font-size": i === 2 ? 13 : 16, fill: i === 2 ? C.ink : C.teal, "text-anchor": "middle", "font-weight": 700 });
        rows.push(rg);
      }
      var wg = S("g", { opacity: 0 }, g);
      makeArrow(wg, C.teal, 2.5).set(530, 176, 530, 202);
      makeArrow(wg, C.teal, 2.5).set(530, 256, 530, 282);
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "tool calls run" },
        { x: 480, c: C.purple, label: "observations fed back" },
        { x: 780, c: C.orange, label: "answer" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 3; i++) rows[i].setAttribute("opacity", ap(e, 0.08 + i * 0.18));
          wg.setAttribute("opacity", ap(e, 0.5));
          ctr.set(["2", "2", "491"]);
        }
      };
    });

  /* ============ scene 3 — the action softmax ============ */
  step("The action head is one softmax over the action set: which tool to call, or stop.",
    "one softmax decides talk, call, or stop at every step",
    function (g) {
      var note = TX(g, 620, 116, "toy: the head softmaxes over the action set; 0.70 says call the calculator now", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 150, width: 240, height: 48, rx: 10, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, cg);
      TX(cg, 240, 172, "context h_t", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(cg, 240, 190, "prompt + observations so far", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var aw = S("g", { opacity: 0 }, g);
      makeArrow(aw, C.blue, 2.5).set(364, 174, 414, 196);
      var names = ["calc", "search", "stop"];
      var ps = [0.7, 0.2, 0.1];
      var cols = [C.teal, C.blue, C.orange];
      var groups = [];
      for (var i = 0; i < 3; i++) {
        var cx = 465 + i * 180;
        var bg = S("g", { opacity: 0 }, g);
        var h = ps[i] * 220, top = 340 - h;
        S("rect", { x: cx - 45, y: top, width: 90, height: h, rx: 4, fill: cols[i], opacity: 0.75 }, bg);
        TX(bg, cx, top - 8, ps[i].toFixed(2), { "font-size": 17, fill: cols[i], "text-anchor": "middle", "font-weight": 700 });
        TX(bg, cx, 364, names[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        groups.push(bg);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Σ P(action)" },
        { x: 480, c: C.blue, label: "actions in the set" },
        { x: 780, c: C.orange, label: "weight updates" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          cg.setAttribute("opacity", ap(e, 0.08));
          aw.setAttribute("opacity", ap(e, 0.18));
          for (i = 0; i < 3; i++) groups[i].setAttribute("opacity", ap(e, 0.28 + i * 0.12));
          ctr.set(["1.00", "3", "0"]);
        }
      };
    });

  /* ============ scene 4 — budget and retry ============ */
  step("Retry lifts success; a budget and a stop rule keep the loop finite.",
    "the loop is cheap per pass and endless without a budget",
    function (g) {
      var note = TX(g, 480, 116, "toy: each call fails with p=0.2; retrying once lifts success to 0.96, thrice to 0.992", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var l1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 160, width: 300, height: 36, rx: 8, fill: C.grey, opacity: 0.35, stroke: C.line, "stroke-width": 1 }, l1);
      S("rect", { x: 140, y: 160, width: 100, height: 36, rx: 8, fill: C.orange, opacity: 0.8 }, l1);
      TX(l1, 290, 220, "steps used: 2 of max_steps 6", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var l2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 250, width: 300, height: 36, rx: 8, fill: C.grey, opacity: 0.35, stroke: C.line, "stroke-width": 1 }, l2);
      S("rect", { x: 140, y: 250, width: 165, height: 36, rx: 8, fill: C.red, opacity: 0.8 }, l2);
      TX(l2, 290, 310, "context grows: +64 tokens per pass", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ps = [0.8, 0.96, 0.992];
      var names = ["1 try", "2 tries", "3 tries"];
      var cols = [C.orange, C.teal, C.teal];
      var groups = [];
      for (var i = 0; i < 3; i++) {
        var cx = 632 + i * 100;
        var bg = S("g", { opacity: 0 }, g);
        var h = ps[i] * 200, top = 340 - h;
        S("rect", { x: cx - 32, y: top, width: 64, height: h, rx: 4, fill: cols[i], opacity: 0.75 }, bg);
        TX(bg, cx, top - 8, ps[i].toFixed(2), { "font-size": 16, fill: cols[i], "text-anchor": "middle", "font-weight": 700 });
        TX(bg, cx, 364, names[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        groups.push(bg);
      }
      var warn = TX(g, 480, 392, "no budget, no stop: the loop can run forever burning tokens", { "font-size": 13.5, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "tokens burned (2 passes)" },
        { x: 480, c: C.red, label: "weight updates" },
        { x: 780, c: C.teal, label: "steps left in budget" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          l1.setAttribute("opacity", ap(e, 0.08));
          l2.setAttribute("opacity", ap(e, 0.2));
          for (i = 0; i < 3; i++) groups[i].setAttribute("opacity", ap(e, 0.32 + i * 0.12));
          warn.setAttribute("opacity", ap(e, 0.64));
          ctr.set(["128", "0", "4"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Tool use & agents: a loop, not a leap", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Model writes a call, environment runs it, result re-enters — toy: 17*23+100 = 491.", { "font-size": 17, fill: C.sub });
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