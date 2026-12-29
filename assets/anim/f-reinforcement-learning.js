/* Reinforcement learning — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-multi-head-attention.js.
 * Usage: <script src="assets/anim/f-reinforcement-learning.js"></script>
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

  /* ============ scene 1 — the loop and one toy episode ============ */
  step("One episode: the policy picks actions, the environment pays rewards. No labels anywhere — only (state, action, reward) triples.",
    "the loop closes: this episode's returns are what update the policy",
    function (g) {
      var loopG = S("g", { opacity: 0 }, g);
      S("rect", { x: 90, y: 150, width: 170, height: 44, rx: 8, fill: "#101820", stroke: C.purple, "stroke-width": 2 }, loopG);
      TX(loopG, 175, 177, "policy π(a|s)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 700, y: 150, width: 170, height: 44, rx: 8, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, loopG);
      TX(loopG, 785, 177, "environment", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var aF = makeArrow(loopG, C.purple, 2); aF.set(260, 172, 694, 172);
      TX(loopG, 480, 158, "action a", { "font-size": 14, "text-anchor": "middle" });
      var aB = makeArrow(loopG, C.blue, 2); aB.set(700, 215, 266, 215);
      TX(loopG, 480, 240, "reward r · next state s′", { "font-size": 14, "text-anchor": "middle" });

      var xs = [120, 330, 540, 750], labs = ["s0", "s1", "s2", "s3"], i;
      var chips = [], arrows = [], rlab = [];
      var rl = ["push r=+1", "push r=+2", "fix r=−1"];
      for (i = 0; i < 4; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: xs[i], y: 300, width: 110, height: 40, rx: 8, fill: "#101820", stroke: C.dim, "stroke-width": 1.5 }, cg);
        TX(cg, xs[i] + 55, 325, labs[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        chips.push(cg);
      }
      for (i = 0; i < 3; i++) {
        var ag = S("g", { opacity: 0 }, g);
        var ar = makeArrow(ag, C.orange, 2);
        ar.set(xs[i] + 116, 320, xs[i + 1] - 6, 320);
        rlab.push(TX(ag, xs[i] + 165, 306, rl[i], { "font-size": 13, "text-anchor": "middle", fill: C.orange }));
        arrows.push(ag);
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "actions" },
        { x: 480, c: C.teal, label: "episode" },
        { x: 720, c: C.red, label: "labels" }
      ]);
      return {
        update: function (e) {
          loopG.setAttribute("opacity", ap(e, 0));
          for (var j = 0; j < 4; j++) chips[j].setAttribute("opacity", ap(e, 0.15 + j * 0.16));
          for (var k = 0; k < 3; k++) arrows[k].setAttribute("opacity", ap(e, 0.23 + k * 0.16));
          ctr.set([e > 0.3 ? "3" : "…", e > 0.55 ? "1" : "…", "0"]);
        }
      };
    });

  /* ============ scene 2 — discounted return ============ */
  step("Discounting: a reward 2 steps away counts 0.81 of its face value. The return G adds up the discounted pieces.",
    "γ controls patience: at γ = 0.9 a reward 3 steps away still weighs 0.73",
    function (g) {
      TX(g, 480, 122, "G_t = Σ_k γ^k · r_(t+k)", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var base = 340, sc = 80;
      S("line", { x1: 200, y1: base, x2: 720, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var vals = [1.0, 1.8, -0.81], xs = [260, 430, 600], w = 70;
      var names = ["t=0 · push", "t=1 · push", "t=2 · fix"];
      var vl = ["γ⁰·1 = 1.00", "γ¹·2 = 1.80", "γ²·(−1) = −0.81"];
      var bars = [], vls = [], nls = [], i;
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", {
          x: xs[i], y: base - Math.abs(vals[i]) * sc, width: w,
          height: Math.abs(vals[i]) * sc, rx: 4,
          fill: vals[i] >= 0 ? C.teal : C.red, opacity: 0
        }, g));
        vls.push(TX(g, xs[i] + w / 2, base - Math.abs(vals[i]) * sc - 12,
          vl[i], { "font-size": 14, "font-weight": 700, fill: vals[i] >= 0 ? C.teal : C.red, "text-anchor": "middle", opacity: 0 }));
        nls.push(TX(g, xs[i] + w / 2, base + 26, names[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "γ per step" },
        { x: 480, c: C.teal, label: "return G = Σ γ^k r" },
        { x: 720, c: C.blue, label: "γ³: reward 3 steps away" }
      ]);
      return {
        update: function (e) {
          for (var j = 0; j < 3; j++) {
            var p = ap(e, 0.1 + j * 0.2);
            bars[j].setAttribute("opacity", p);
            vls[j].setAttribute("opacity", p);
            nls[j].setAttribute("opacity", ap(e, 0.2 + j * 0.2));
          }
          ctr.set([e > 0.2 ? "0.9" : "…", e > 0.75 ? "1.99" : "…", e > 0.5 ? "0.73" : "…"]);
        }
      };
    });

  /* ============ scene 3 — advantage against a baseline ============ */
  step("Advantage: subtract the baseline b(s) so lucky and unlucky rolls are graded against what this state usually pays.",
    "same direction as raw G, far smaller variance — that is why baselines work",
    function (g) {
      TX(g, 480, 122, "A_t = G_t − b(s_t)", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      function px(v) { return 150 + v * 260; }
      var ay = 300;
      S("line", { x1: 130, y1: ay, x2: 830, y2: ay, stroke: C.line, "stroke-width": 1.5 }, g);
      var bG = S("g", { opacity: 0 }, g);
      S("line", { x1: px(1.2), y1: 240, x2: px(1.2), y2: 360, stroke: C.purple, "stroke-width": 2 }, bG);
      TX(bG, px(1.2), 230, "baseline b(s)", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var rolls = [
        { v: 1.99, c: C.teal, lab: "G=1.99" },
        { v: 0.42, c: C.red, lab: "G=0.42" },
        { v: 1.10, c: C.grey, lab: "G=1.10" },
        { v: 2.30, c: C.orange, lab: "G=2.30" }
      ];
      var dots = [], dl = [], i;
      for (i = 0; i < 4; i++) {
        dots.push(S("circle", { cx: px(rolls[i].v), cy: ay, r: 7, fill: rolls[i].c, opacity: 0 }, g));
        dl.push(TX(g, i === 2 ? px(rolls[i].v) - 10 : px(rolls[i].v), ay - 18, rolls[i].lab, {
          "font-size": 13, "font-weight": 700,
          fill: rolls[i].c === C.grey ? C.sub : rolls[i].c,
          "text-anchor": i === 2 ? "end" : "middle", opacity: 0
        }));
      }
      var aG = S("g", { opacity: 0 }, g);
      var a1 = makeArrow(aG, C.teal, 2); a1.set(px(1.2), 330, px(1.99) - 8, 330);
      var a2 = makeArrow(aG, C.red, 2); a2.set(px(1.2), 330, px(0.42) + 8, 330);
      TX(aG, (px(1.2) + px(1.99)) / 2, 352, "A = +0.79", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      TX(aG, (px(1.2) + px(0.42)) / 2, 352, "A = −0.78", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "advantage of the good roll" },
        { x: 480, c: C.red, label: "advantage of the bad roll" },
        { x: 720, c: C.purple, label: "baseline b(s)" }
      ]);
      return {
        update: function (e) {
          bG.setAttribute("opacity", ap(e, 0.05));
          for (var j = 0; j < 4; j++) {
            dots[j].setAttribute("opacity", ap(e, 0.15 + j * 0.12));
            dl[j].setAttribute("opacity", ap(e, 0.15 + j * 0.12));
          }
          aG.setAttribute("opacity", ap(e, 0.65));
          ctr.set([e > 0.7 ? "+0.79" : "…", e > 0.75 ? "−0.78" : "…", e > 0.2 ? "1.2" : "…"]);
        }
      };
    });

  /* ============ scene 4 — the PPO clip ============ */
  step("PPO clip: once the ratio r = π_new/π_old leaves the band, extra objective is thrown away — one lucky rollout cannot drag the policy.",
    "with A = +2 the raw term wants 2.6 at r = 1.3; PPO accepts only the capped 2.4",
    function (g) {
      function px(r) { return 150 + (r - 0.5) * 350; }
      var AY = 360, SY = 60, A = 2;
      S("line", { x1: 130, y1: AY, x2: 540, y2: AY, stroke: C.line, "stroke-width": 1.5 }, g);
      var band = S("g", { opacity: 0 }, g);
      S("rect", { x: px(0.8), y: 150, width: px(1.2) - px(0.8), height: AY - 150, fill: C.blue, opacity: 0.10 }, band);
      S("line", { x1: px(0.8), y1: 150, x2: px(0.8), y2: AY, stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, band);
      S("line", { x1: px(1.2), y1: 150, x2: px(1.2), y2: AY, stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, band);
      TX(band, (px(0.8) + px(1.2)) / 2, 140, "clip band", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
      var ticks = [0.5, 1.0, 1.5], i;
      for (i = 0; i < 3; i++) {
        TX(g, px(ticks[i]), AY + 24, ticks[i].toFixed(1), { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, (px(0.5) + px(1.5)) / 2, AY + 48, "ratio r = π_new / π_old", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var raw = S("polyline", {
        points: px(0.5) + "," + (AY - 0.5 * A * SY) + " " + px(1.5) + "," + (AY - 1.5 * A * SY),
        fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-linecap": "round"
      }, g);
      var rawLen = Math.sqrt(Math.pow(px(1.5) - px(0.5), 2) + Math.pow(A * SY, 2));
      raw.setAttribute("stroke-dasharray", rawLen);
      var clip = S("polyline", {
        points: px(0.5) + "," + (AY - 0.5 * A * SY) + " " + px(1.2) + "," + (AY - 1.2 * A * SY) + " " + px(1.5) + "," + (AY - 1.2 * A * SY),
        fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-linecap": "round"
      }, g);
      var clipLen = Math.sqrt(Math.pow(px(1.2) - px(0.5), 2) + Math.pow(0.7 * A * SY, 2)) + (px(1.5) - px(1.2));
      TX(g, 680, 122, "L = min(r·A, clip(r, 0.8, 1.2)·A)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var dotG = S("g", { opacity: 0 }, g);
      S("circle", { cx: px(1.3), cy: AY - 1.3 * A * SY, r: 6, fill: C.red }, dotG);
      S("circle", { cx: px(1.3), cy: AY - 1.2 * A * SY, r: 6, fill: C.teal }, dotG);
      TX(dotG, px(1.3) - 8, AY - 1.3 * A * SY - 4, "2.6", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "end" });
      TX(dotG, px(1.3) + 14, AY - 1.2 * A * SY + 18, "capped 2.4", { "font-size": 13, "font-weight": 700, fill: C.teal });
      var leg = S("g", { opacity: 0 }, g);
      S("line", { x1: 620, y1: 180, x2: 650, y2: 180, stroke: C.red, "stroke-width": 2.5 }, leg);
      TX(leg, 660, 185, "raw  r·A", { "font-size": 14, fill: C.sub });
      S("line", { x1: 620, y1: 210, x2: 650, y2: 210, stroke: C.teal, "stroke-width": 2.5 }, leg);
      TX(leg, 660, 215, "clipped  min(r·A, 1.2·A)", { "font-size": 14, fill: C.sub });
      TX(leg, 620, 250, "beyond the band the", { "font-size": 13, fill: C.dim });
      TX(leg, 620, 270, "gradient is exactly zero:", { "font-size": 13, fill: C.dim });
      TX(leg, 620, 290, "no pull back, no push.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "clip ε" },
        { x: 480, c: C.teal, label: "ratio cap 1+ε" },
        { x: 720, c: C.orange, label: "objective accepted" }
      ]);
      return {
        update: function (e) {
          band.setAttribute("opacity", ap(e, 0.05));
          var p1 = ap(e, 0.15), p2 = ap(e, 0.45);
          raw.setAttribute("stroke-dashoffset", rawLen * (1 - p1));
          clip.setAttribute("stroke-dasharray", clipLen);
          clip.setAttribute("stroke-dashoffset", clipLen * (1 - p2));
          dotG.setAttribute("opacity", ap(e, 0.7));
          leg.setAttribute("opacity", ap(e, 0.75));
          ctr.set([e > 0.1 ? "0.2" : "…", e > 0.3 ? "1.2" : "…", e > 0.75 ? "2.4" : "…"]);
        }
      };
    });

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
    TX(svg, 40, 54, "Reinforcement learning: act, discount, clip", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Policy, reward and PPO in one loop — toy numbers: rewards (1, 2, −1), γ = 0.9.", { "font-size": 17, fill: C.sub });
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