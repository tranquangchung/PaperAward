/* Asynchronous Methods for Deep Reinforcement Learning (ICML 2016) — Mnih, Badia, Mirza, Graves,
 * Harley, Lillicrap, Silver, Kavukcuoglu (Google DeepMind).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpg-icml2014.js.
 * Usage: <script src="assets/anim/a3c-icml2016.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ================= Scene 1: the problem ================= */
  step("One stream of experience is highly correlated",
       "DQN patches correlation with replay + target net + GPU batches — three mechanisms for one problem",
       function (g) {
    var pL = panel(g, 60, 116, 420, 290, { title: "One agent, one stream" });
    /* timeline axis */
    S("line", { x1: 90, y1: 300, x2: 450, y2: 300, stroke: C.line, "stroke-width": 2 }, pL);
    S("path", { d: "M450 300 l-9 -5 v10 z", fill: C.line }, pL);
    TX(pL, 90, 330, "older", { "font-size": 13, fill: C.dim });
    TX(pL, 450, 330, "now", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
    /* dots: sparse old on left, dense recent cluster on right */
    var dots = [];
    var oldX = [100, 140, 185, 235, 290, 345];
    for (var i = 0; i < oldX.length; i++) {
      dots.push(S("circle", { cx: oldX[i], cy: 300, r: 5, fill: C.dim, opacity: 0 }, pL));
    }
    for (var j = 0; j < 16; j++) {
      var dx = 360 + j * 5.6 + pr(j) * 3;
      dots.push(S("circle", { cx: dx, cy: 300 + (pr(j + 40) - 0.5) * 14, r: 5,
        fill: j > 11 ? C.teal : C.sub, opacity: 0 }, pL));
    }
    TX(pL, 270, 372, "consecutive samples ≈ same states, same policy", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var chase = TX(pL, 270, 250, "updates chase their own tail", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    /* right panel: DQN's fixes */
    var pR = panel(g, 520, 116, 380, 290, { title: "DQN's three fixes" });
    var fixes = [
      TX(pR, 545, 190, "1.  experience replay buffer", { "font-size": 16, fill: C.ink, opacity: 0 }),
      TX(pR, 545, 230, "2.  target network (slow copy)", { "font-size": 16, fill: C.ink, opacity: 0 }),
      TX(pR, 545, 270, "3.  large GPU minibatches", { "font-size": 16, fill: C.ink, opacity: 0 }),
      TX(pR, 545, 330, "…all to fix one problem:", { "font-size": 14, fill: C.dim, opacity: 0 }),
      TX(pR, 545, 356, "correlated online updates", { "font-size": 14, fill: C.dim, opacity: 0 })
    ];
    var take = TX(g, 480, 466, "SGD assumes independent samples — an online RL stream violates this", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        var nDots = dots.length;
        for (var i = 0; i < nDots; i++) {
          dots[i].setAttribute("opacity", clamp(e * nDots - i, 0, 1));
        }
        chase.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
        for (var f = 0; f < fixes.length; f++) {
          fixes[f].setAttribute("opacity", clamp((e - 0.25 - f * 0.12) / 0.15, 0, 1));
        }
        take.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
      }
    };
  });  /* ================= Scene 2: the framework ================= */
  step("K threads, one shared parameter vector",
       "No locks, no replay, no ordering: diverse threads decorrelate the shared gradients",
       function (g) {
    var pS = panel(g, 300, 116, 360, 64, { title: "Shared parameters θ, θv", tcolor: C.teal });
    TX(pS, 480, 166, "one machine — no parameter server", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var xs = [50, 270, 490, 710];
    var boxes = [];
    for (var b = 0; b < 4; b++) {
      var p = panel(g, xs[b], 280, 200, 118, { title: b < 3 ? "Thread " + (b + 1) : "Thread K" });
      TX(p, xs[b] + 100, 332, "own env copy", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(p, xs[b] + 100, 354, "rollout ≤ tmax steps", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(p, xs[b] + 100, 376, "local Δθ buffer", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      boxes.push(p);
    }
    /* arrows: copy θ down (blue), push Δθ up (teal) */
    var downs = [], ups = [];
    for (var c = 0; c < 4; c++) {
      var cx = xs[c] + 100;
      downs.push(sarr(g, cx - 40, 188, cx - 40, 272, C.blue, 2.5));
      ups.push(sarr(g, cx + 40, 272, cx + 40, 188, C.teal, 2.5));
    }
    TX(g, 102, 236, "copy θ", { "font-size": 12, fill: C.blue, "text-anchor": "end" });
    TX(g, 198, 236, "push Δθ", { "font-size": 12, fill: C.teal });
    var take = TX(g, 480, 466, "Diverse parallel exploration replaces experience replay", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        pS.setAttribute("opacity", clamp(e * 3, 0, 1));
        for (var i = 0; i < 4; i++) {
          var local = clamp((e - 0.15 - i * 0.15) / 0.2, 0, 1);
          boxes[i].setAttribute("opacity", local);
          downs[i].grow(local);
          ups[i].grow(local);
        }
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });

  /* ================= Scene 3: inside one thread ================= */
  step("Inside a thread: rollout → advantage",
       "n-step advantage with value bootstrap; entropy bonus β keeps threads exploring",
       function (g) {
    var pL = panel(g, 60, 116, 560, 250, { title: "One thread's rollout" });
    var cx = [110, 215, 320, 425, 530];
    var labels = ["s_t", "s_t+1", "s_t+2", "…", "s_t+k"];
    var nodes = [], arrows = [], rlabels = [], nlabs = [];
    for (var i = 0; i < 5; i++) {
      nodes.push(S("circle", { cx: cx[i], cy: 230, r: 16, fill: "#141b23", stroke: i === 4 ? C.teal : C.sub, "stroke-width": 2, opacity: 0 }, pL));
      nlabs.push(TX(pL, cx[i], 268, labels[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      if (i < 4) {
        arrows.push(sarr(pL, cx[i] + 18, 230, cx[i + 1] - 18, 230, C.orange, 2.5));
        rlabels.push(TX(pL, (cx[i] + cx[i + 1]) / 2, 212, "r", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      }
    }
    /* bracket under timeline */
    var brk = S("path", { d: "M110 300 v10 H530 v-10", fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, pL);
    var brkLab = TX(pL, 320, 336, "k ≤ tmax real steps, then bootstrap V(s_t+k)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    /* right panel: one conv net, two heads */
    var pR = panel(g, 650, 116, 250, 250, { title: "One conv net" });
    var trunk = S("g", { opacity: 0 }, pR);
    S("rect", { x: 670, y: 160, width: 210, height: 42, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, trunk);
    TX(trunk, 775, 186, "shared conv trunk", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    var h1 = S("g", { opacity: 0 }, pR);
    S("rect", { x: 670, y: 232, width: 210, height: 42, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, h1);
    TX(h1, 775, 258, "policy head — softmax π(a|s)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    var h2 = S("g", { opacity: 0 }, pR);
    S("rect", { x: 670, y: 292, width: 210, height: 42, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, h2);
    TX(h2, 775, 318, "value head — linear V(s)", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
    sarr(pR, 775, 202, 775, 230, C.dim, 2).grow(1);
    /* elbow from trunk right edge around the policy head to the value head */
    S("path", { d: "M880 195 H892 V313 H886", fill: "none", stroke: C.dim, "stroke-width": 2 }, pR);
    S("path", { d: "M886 313 l8 -4.5 v9 z", fill: C.dim }, pR);
    /* equations */
    var eq1 = eqLine(g, 60, 412, [
      { t: "A = Σ γ" }, { t: "i", m: "sup" }, { t: " r + γ" }, { t: "k", m: "sup" },
      { t: " V(s') − V(s)      " }, { t: "grad:  ∇log π · A + β∇H(π)", m: "sub" }
    ], { "font-size": 17, opacity: 0 });
    var take = TX(g, 480, 466, "Advantage = return − value baseline; entropy bonus keeps threads exploring", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < 5; i++) {
          var local = clamp((e - i * 0.1) / 0.15, 0, 1);
          nodes[i].setAttribute("opacity", local);
          nlabs[i].setAttribute("opacity", local);
        }
        for (var a = 0; a < arrows.length; a++) arrows[a].grow(clamp((e - 0.15 - a * 0.1) / 0.15, 0, 1));
        for (var r = 0; r < rlabels.length; r++) rlabels[r].setAttribute("opacity", clamp((e - 0.2 - r * 0.1) / 0.15, 0, 1));
        brk.setAttribute("opacity", clamp((e - 0.55) / 0.15, 0, 1));
        brkLab.setAttribute("opacity", clamp((e - 0.6) / 0.15, 0, 1));
        trunk.setAttribute("opacity", clamp((e - 0.3) / 0.15, 0, 1));
        h1.setAttribute("opacity", clamp((e - 0.45) / 0.15, 0, 1));
        h2.setAttribute("opacity", clamp((e - 0.55) / 0.15, 0, 1));
        eq1.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });  /* ================= Scene 4: scalability ================= */
  step("Speedups scale with actors, not just cores",
       "Table 2: time to a reference score, 1 thread ÷ 16 threads, averaged over 7 Atari games",
       function (g) {
    var p = panel(g, 60, 124, 840, 260, { title: "Training speedup with 16 threads (Table 2)" });
    var rows = [
      { name: "1-step Q-learning", val: 24.1, color: C.blue },
      { name: "1-step Sarsa", val: 22.1, color: C.blue },
      { name: "n-step Q-learning", val: 17.2, color: C.blue },
      { name: "A3C", val: 12.5, color: C.teal }
    ];
    var bars = [], vals = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 190 + i * 42;
      TX(p, 80, y + 18, rows[i].name, { "font-size": 15, fill: C.sub });
      bars.push(S("rect", { x: 330, y: y, width: 0, height: 26, rx: 4, fill: rows[i].color, opacity: 0.9 }, p));
      vals.push(TX(p, 340 + rows[i].val * 21.58, y + 18, rows[i].val.toFixed(1) + "×", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
    }
    var take = TX(g, 480, 462, "Every method scales; at 16 threads A3C reaches 12.5x vs 24.1x for 1-step Q-learning", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < rows.length; i++) {
          var local = clamp((e - i * 0.15) / 0.25, 0, 1);
          bars[i].setAttribute("width", rows[i].val * 21.58 * local);
          vals[i].setAttribute("opacity", clamp((local - 0.8) / 0.2, 0, 1));
        }
        take.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
      }
    };
  });

  /* ================= Scene 5: headline result ================= */
  step("Headline: state of the art on 16 CPU cores",
       "Table 1: mean human-normalized score on 57 Atari games; A3C trains in half the time of GPU DQN",
       function (g) {
    var p = panel(g, 60, 110, 840, 320, { title: "Mean human-normalized score — 57 Atari games (Table 1)" });
    var rows = [
      { name: "DQN — 8d GPU", val: 121.9, color: C.orange },
      { name: "Gorila — 4d, 100 mach.", val: 215.2, color: C.blue },
      { name: "D-DQN — 8d GPU", val: 332.9, color: C.sub },
      { name: "Dueling D-DQN — 8d", val: 343.8, color: C.sub },
      { name: "Prioritized DQN — 8d", val: 463.6, color: C.sub },
      { name: "A3C FF — 1d CPU", val: 344.1, color: C.teal },
      { name: "A3C FF — 4d CPU", val: 496.8, color: C.teal },
      { name: "A3C LSTM — 4d CPU", val: 623.0, color: C.teal }
    ];
    var bars = [], vals = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 168 + i * 33;
      TX(p, 80, y + 15, rows[i].name, { "font-size": 13, fill: rows[i].color === C.sub ? C.sub : C.ink });
      bars.push(S("rect", { x: 300, y: y, width: 0, height: 20, rx: 3, fill: rows[i].color, opacity: rows[i].color === C.sub ? 0.55 : 0.9 }, p));
      vals.push(TX(p, 308 + rows[i].val * 0.82, y + 15, rows[i].val.toFixed(1) + "%", { "font-size": 13, "font-weight": 700, fill: C.ink, opacity: 0 }));
    }
    var take = TX(g, 480, 462, "A3C LSTM: 623.0% in 4 days on 16 CPU cores — half the time of GPU DQN", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < rows.length; i++) {
          var local = clamp((e - i * 0.09) / 0.2, 0, 1);
          bars[i].setAttribute("width", rows[i].val * 0.82 * local);
          vals[i].setAttribute("opacity", clamp((local - 0.8) / 0.2, 0, 1));
        }
        take.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
      }
    };
  });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Asynchronous Methods for Deep RL (ICML 2016)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mnih et al.: parallel actor-learners on one machine replace replay buffers and GPUs", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();