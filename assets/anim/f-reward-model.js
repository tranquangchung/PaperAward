/* Reward models & Bradley-Terry — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-in-context-learning.js.
 * Usage: <script src="assets/anim/f-reward-model.js"></script>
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

  /* ============ scene 1 — humans supply pairs, not scores ============ */
  step("Two answers, one click: the human supplies a preference pair, never a number.",
    "humans rank pairs; the reward model will learn only from margins",
    function (g) {
      var note = TX(g, 480, 116, "toy: the human sees two answers and picks one; scores are never asked for", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var pg = S("g", { opacity: 0 }, g);
      S("rect", { x: 370, y: 132, width: 220, height: 44, rx: 10, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, pg);
      TX(pg, 480, 160, "prompt x", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ag = S("g", { opacity: 0 }, g);
      S("rect", { x: 200, y: 210, width: 220, height: 60, rx: 10, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 1.5 }, ag);
      TX(ag, 310, 236, "answer A", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(ag, 310, 258, "short, correct", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var bg = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 210, width: 220, height: 60, rx: 10, fill: C.red, opacity: 0.12, stroke: C.red, "stroke-width": 1.5 }, bg);
      TX(bg, 650, 236, "answer B", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(bg, 650, 258, "long, rambling", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var wg = S("g", { opacity: 0 }, g);
      makeArrow(wg, C.teal, 2.5).set(310, 274, 430, 304);
      makeArrow(wg, C.red, 2.5).set(650, 274, 530, 304);
      var hg = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 306, width: 240, height: 64, rx: 10, fill: C.purple, opacity: 0.13, stroke: C.purple, "stroke-width": 1.5 }, hg);
      TX(hg, 480, 332, "human: A wins", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(hg, 480, 354, "stored pair (x, A > B)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "answers shown" },
        { x: 480, c: C.purple, label: "human choices" },
        { x: 780, c: C.red, label: "scores asked" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          pg.setAttribute("opacity", ap(e, 0.1));
          ag.setAttribute("opacity", ap(e, 0.2));
          bg.setAttribute("opacity", ap(e, 0.28));
          wg.setAttribute("opacity", ap(e, 0.4));
          hg.setAttribute("opacity", ap(e, 0.52));
          ctr.set(e > 0.6 ? ["2", "1", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — rewards become win probabilities ============ */
  step("Fitted rewards become win probabilities through the sigmoid; the loss is just the negative log of them.",
    "the margin is everything: one unit of reward gap means a 73% win chance",
    function (g) {
      var note = TX(g, 480, 116, "toy: fitted rewards r = (2.0, 1.0, 0.0); margins 1, 1, 2 give win chances 0.73, 0.73, 0.88", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bars = [], labs = [], i;
      var rs = [2.0, 1.0, 0.0], hs = [122, 67, 12], cols = [C.teal, C.blue, C.grey];
      for (i = 0; i < 3; i++) {
        var b = S("rect", { x: 160 + i * 120, y: 320, width: 80, height: 0, rx: 4, fill: cols[i], opacity: i === 0 ? 0.9 : 0.65 }, g);
        bars.push(b);
        labs.push(TX(g, 200 + i * 120, 342, "y" + (i + 1), { "font-size": 15, fill: C.sub, "text-anchor": "middle" }));
        labs.push(TX(g, 200 + i * 120, 320 - hs[i] - 8, "r=" + rs[i].toFixed(1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      var rows = [], pv = [0.73, 0.73, 0.88], rl = ["P(y1 > y2)", "P(y2 > y3)", "P(y1 > y3)"];
      for (i = 0; i < 3; i++) {
        var rg = S("g", { opacity: 0 }, g);
        TX(rg, 560, 186 + i * 52, rl[i], { "font-size": 15, fill: C.sub });
        S("rect", { x: 700, y: 172 + i * 52, width: pv[i] * 180, height: 18, rx: 4, fill: C.teal, opacity: 0.55 }, rg);
        TX(rg, 700 + pv[i] * 180 + 10, 186 + i * 52, pv[i].toFixed(2), { "font-size": 14, fill: C.ink, "font-weight": 700 });
        rows.push(rg);
      }
      var loss = TX(g, 560, 342, "loss on pair 1: -ln 0.73 = 0.31", { "font-size": 14, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "margin 1 → p" },
        { x: 480, c: C.orange, label: "loss, pair 1" },
        { x: 780, c: C.purple, label: "grad weight" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 3; i++) {
            var h = hs[i] * ease((e - 0.12 - i * 0.08) * 3);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 320 - h);
            labs[2 * i + 1].setAttribute("opacity", ap(e, 0.35 + i * 0.1));
            rows[i].setAttribute("opacity", ap(e, 0.5 + i * 0.08));
          }
          loss.setAttribute("opacity", ap(e, 0.72));
          ctr.set(["0.73", "0.31", "0.27"]);
        }
      };
    });

  /* ============ scene 3 — disagreement reweights every pair ============ */
  step("The same logistic loss reweights itself: disagreement scales every pair's gradient.",
    "wrong pairs push hardest; already-correct pairs fade out of the loss",
    function (g) {
      var note = TX(g, 480, 116, "toy: gradient weight = 1 - P(correct): the surer the model, the quieter the pair", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ws = [0.73, 0.5, 0.27, 0.12], hs = [175, 120, 65, 29];
      var ms = ["margin -1", "margin 0", "margin +1", "margin +2"];
      var cols = [C.red, C.orange, C.blue, C.teal];
      var bars = [], vls = [], i;
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 180 + i * 160, y: 340, width: 90, height: 0, rx: 4, fill: cols[i], opacity: 0.8 }, g));
        TX(g, 225 + i * 160, 364, ms[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        vls.push(TX(g, 225 + i * 160, 340 - hs[i] - 8, ws[i].toFixed(2), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "weight, margin -1" },
        { x: 480, c: C.teal, label: "weight, margin +2" },
        { x: 780, c: C.orange, label: "loss, margin +1" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 4; i++) {
            var h = hs[i] * ease((e - 0.15 - i * 0.1) * 3);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 340 - h);
            vls[i].setAttribute("opacity", ap(e, 0.4 + i * 0.1));
          }
          ctr.set(["0.73", "0.12", "0.31"]);
        }
      };
    });

  /* ============ scene 4 — the frozen head inside the RLHF loop ============ */
  step("RLHF spends the frozen reward at scale; the KL leash and the head's errors are the price.",
    "one frozen oracle, millions of queries: reward is spendable, but only inside the leash",
    function (g) {
      var note = TX(g, 480, 116, "after training the head is frozen; PPO queries it freely, a KL term keeps the policy near the reference", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var pg = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 190, width: 200, height: 64, rx: 10, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, pg);
      TX(pg, 220, 218, "policy π", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(pg, 220, 240, "PPO-updated", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var rg = S("g", { opacity: 0 }, g);
      S("rect", { x: 400, y: 140, width: 200, height: 44, rx: 10, fill: C.orange, opacity: 0.13, stroke: C.orange, "stroke-width": 1.5 }, rg);
      TX(rg, 500, 168, "rollout y", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var hg = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 190, width: 200, height: 64, rx: 10, fill: C.teal, opacity: 0.12, stroke: C.teal, "stroke-width": 1.5 }, hg);
      TX(hg, 760, 218, "frozen r", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(hg, 760, 240, "reward head", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ag = S("g", { opacity: 0 }, g);
      makeArrow(ag, C.blue, 2.5).set(324, 204, 396, 170);
      makeArrow(ag, C.orange, 2.5).set(604, 170, 656, 204);
      makeArrow(ag, C.teal, 2.5).set(656, 222, 328, 222);
      TX(ag, 492, 210, "score r(y)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var fg = S("g", { opacity: 0 }, g);
      S("rect", { x: 400, y: 300, width: 200, height: 52, rx: 10, fill: C.grey, opacity: 0.35, stroke: C.line, "stroke-width": 1.5 }, fg);
      TX(fg, 500, 332, "π_ref", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var lg = S("g", { opacity: 0 }, g);
      S("line", { x1: 400, y1: 326, x2: 310, y2: 258, stroke: C.line, "stroke-width": 2, "stroke-dasharray": "5 4" }, lg);
      TX(lg, 368, 292, "KL ≤ β", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var warn = TX(g, 480, 388, "push the margin too far and the policy games the head, not the truth", { "font-size": 13.5, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "KL budget" },
        { x: 480, c: C.teal, label: "reward queries" },
        { x: 780, c: C.purple, label: "head weight updates" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          pg.setAttribute("opacity", ap(e, 0.12));
          rg.setAttribute("opacity", ap(e, 0.2));
          hg.setAttribute("opacity", ap(e, 0.3));
          ag.setAttribute("opacity", ap(e, 0.45));
          fg.setAttribute("opacity", ap(e, 0.55));
          lg.setAttribute("opacity", ap(e, 0.62));
          warn.setAttribute("opacity", ap(e, 0.7));
          ctr.set(["β", "1M", "0"]);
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
    TX(svg, 40, 54, "Reward models: clicks become one number", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen head, Bradley–Terry margins — toy numbers: rewards 2.0 / 1.0 / 0.0 and a KL leash.", { "font-size": 17, fill: C.sub });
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