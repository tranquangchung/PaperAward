/* HMM-GMM classic ASR — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-hmm-gmm.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — GMM emissions score one frame ---------- */
  step("Scene 1 — each HMM state owns a Gaussian mixture; at frame o = 0.2 the middle one claims it.",
    "b_j(o) is the only place audio meets the model — a mixture of bells per state.",
    function (g) {
      var X = function (v) { return 480 + 180 * v; };
      var baseY = 330, H = 150, sg = 0.3;
      S("line", { x1: X(-1.7), y1: baseY, x2: X(1.7), y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
      var comps = [
        { m: -1, c: C.blue, n: "state s0  (μ = −1)" },
        { m: 0, c: C.teal, n: "state s1  (μ = 0)" },
        { m: 1, c: C.orange, n: "state s2  (μ = +1)" }
      ];
      var curves = [];
      for (var ci = 0; ci < comps.length; ci++) {
        var pts = [];
        for (var v = -1.7; v <= 1.7; v += 0.02) {
          var d = Math.exp(-0.5 * Math.pow((v - comps[ci].m) / sg, 2));
          pts.push(X(v).toFixed(1) + "," + (baseY - H * d).toFixed(1));
        }
        curves.push(S("polyline", {
          points: pts.join(" "), fill: "none", stroke: comps[ci].c,
          "stroke-width": 2.5, opacity: 0
        }, g));
        TX(g, X(comps[ci].m), baseY + 26, comps[ci].n, {
          "font-size": 14, "font-family": MONO, fill: comps[ci].c,
          "text-anchor": "middle", opacity: 0
        });
      }
      var mk = S("line", {
        x1: X(0.2), y1: baseY, x2: X(0.2), y2: baseY - 170,
        stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0
      }, g);
      var mkl = TX(g, X(0.2), baseY - 180, "o = 0.2", {
        "font-size": 15, "font-family": MONO, "font-weight": 700, fill: C.red,
        "text-anchor": "middle", opacity: 0
      });
      var resp = [
        TX(g, X(0.2) + 16, 176, "γ(left)  = 0.0004", { "font-size": 15, "font-family": MONO, fill: C.blue, opacity: 0 }),
        TX(g, X(0.2) + 16, 200, "γ(mid)  = 0.9652", { "font-size": 15, "font-family": MONO, "font-weight": 700, fill: C.teal, opacity: 0 }),
        TX(g, X(0.2) + 16, 224, "γ(right) = 0.0344", { "font-size": 15, "font-family": MONO, fill: C.orange, opacity: 0 })
      ];
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "γ of left Gaussian", fs: 30 },
        { x: 480, c: C.teal, label: "γ of middle Gaussian", fs: 30 },
        { x: 780, c: C.orange, label: "γ of right Gaussian", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < curves.length; i++) {
            curves[i].setAttribute("opacity", clamp((t - i * 0.15) * 5, 0, 0.95));
          }
          mk.setAttribute("opacity", clamp((t - 0.55) * 6, 0, 1));
          mkl.setAttribute("opacity", clamp((t - 0.6) * 6, 0, 1));
          for (var j = 0; j < resp.length; j++) resp[j].setAttribute("opacity", clamp((t - 0.68 - j * 0.07) * 6, 0, 1));
          counters.set(["0.0004", "0.9652", "0.0344"]);
        }
      };
    });

  /* ---------- scene 2 — the HMM chains the states ---------- */
  step("Scene 2 — states sit in a left-to-right chain; each frame hops right or stays put.",
    "π starts at s0; transition probabilities a_ij shape how fast speech moves through phones.",
    function (g) {
      var pos = [[180, 250], [480, 250], [780, 250]];
      var names = ["s0", "s1", "s2"];
      var nodes = [], i;
      for (i = 0; i < 3; i++) {
        S("circle", { cx: pos[i][0], cy: pos[i][1], r: 44, fill: C.bg, stroke: C.teal, "stroke-width": 2.5 }, g);
        TX(g, pos[i][0], pos[i][1] + 7, names[i], {
          "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle"
        });
        TX(g, pos[i][0], pos[i][1] + 74, "μ = " + ["−1", "0", "+1"][i], {
          "font-size": 14, "font-family": MONO, fill: C.dim, "text-anchor": "middle"
        });
      }
      /* forward arrows */
      var edges = [
        { x1: 224, y1: 236, x2: 428, y2: 236, lab: "a = 0.5", lx: 328, ly: 222 },
        { x1: 524, y1: 236, x2: 728, y2: 236, lab: "a = 0.4", lx: 628, ly: 222 }
      ];
      for (i = 0; i < edges.length; i++) {
        var e = edges[i];
        S("line", { x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, stroke: C.blue, "stroke-width": 2.5 }, g);
        S("polygon", {
          points: (e.x2) + "," + e.y2 + " " + (e.x2 - 12) + "," + (e.y2 - 6) + " " + (e.x2 - 12) + "," + (e.y2 + 6),
          fill: C.blue
        }, g);
        TX(g, e.lx, e.ly, e.lab, { "font-size": 15, "font-family": MONO, fill: C.blue, "text-anchor": "middle" });
      }
      /* self-loops: small arc above each node */
      var loops = [
        { x: 180, lab: "0.5" }, { x: 480, lab: "0.6" }, { x: 780, lab: "1.0" }
      ];
      for (i = 0; i < loops.length; i++) {
        S("path", {
          d: "M " + (loops[i].x - 18) + " 198 A 26 26 0 1 1 " + (loops[i].x + 18) + " 198",
          fill: "none", stroke: C.grey, "stroke-width": 2.5
        }, g);
        S("polygon", {
          points: (loops[i].x + 18) + ",203 " + (loops[i].x + 11) + ",191 " + (loops[i].x + 25) + ",192",
          fill: C.grey
        }, g);
        TX(g, loops[i].x, 140, "a = " + loops[i].lab, {
          "font-size": 15, "font-family": MONO, fill: C.sub, "text-anchor": "middle"
        });
      }
      var note = TX(g, 60, 380, "left-to-right: the chain never goes back — one pass through phones per utterance.", {
        "font-size": 15, fill: C.dim, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "hidden states", fs: 34 },
        { x: 480, c: C.blue, label: "nonzero transitions", fs: 34 },
        { x: 780, c: C.orange, label: "frames in the toy utterance", fs: 34 }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", clamp((t - 0.5) * 5, 0, 1));
          counters.set(["3", "5", "T = 4"]);
        }
      };
    });

  /* ---------- scene 3 — Viterbi walks the trellis ---------- */
  step("Scene 3 — the trellis: δ grows column by column; the teal arrows are the winning path.",
    "Best path 0 → 1 → 1 → 2 with log P = −1.37; forward instead sums ALL paths: P(O|λ) = 0.2765.",
    function (g) {
      var X = function (t) { return 170 + 190 * t; };
      var Y = function (j) { return 170 + 75 * j; };
      var delta = [
        ["0.23", "-inf", "-inf"],
        ["-4.68", "-0.23", "-inf"],
        ["-13.09", "-0.68", "-4.42"],
        ["-33.55", "-5.41", "-1.37"]
      ];
      var path = [[0, 0], [1, 1], [2, 1], [3, 2]];
      var t, j;
      for (t = 0; t < 4; t++) {
        TX(g, X(t), 120, "t=" + t, { "font-size": 14, "font-family": MONO, fill: C.dim, "text-anchor": "middle" });
      }
      for (j = 0; j < 3; j++) {
        TX(g, 108, Y(j) + 5, "s" + j, { "font-size": 15, "font-family": MONO, fill: C.dim, "text-anchor": "end" });
      }
      /* winning-path arrows first (under the nodes) */
      var arrows = [];
      for (var k = 0; k < path.length - 1; k++) {
        var a = path[k], b = path[k + 1];
        arrows.push(S("line", {
          x1: X(a[0]) + 16, y1: Y(a[1]), x2: X(b[0]) - 18, y2: Y(b[1]),
          stroke: C.teal, "stroke-width": 3.5, opacity: 0
        }, g));
      }
      /* nodes + delta labels */
      var nodes = [], labs = [];
      for (t = 0; t < 4; t++) {
        for (j = 0; j < 3; j++) {
          var dead = delta[t][j] === "-inf";
          nodes.push(S("circle", {
            cx: X(t), cy: Y(j), r: dead ? 5 : 9,
            fill: dead ? C.grey : C.ink, opacity: dead ? 0.25 : 0, stroke: dead ? "none" : C.teal, "stroke-width": 2
          }, g));
          labs.push(TX(g, X(t), Y(j) - 16, dead ? "-inf" : delta[t][j], {
            "font-size": 13, "font-family": MONO, fill: dead ? C.dim : C.sub,
            "text-anchor": "middle", opacity: 0
          }));
        }
      }
      var win = TX(g, X(3) + 34, Y(2) + 5, "log P = -1.37", {
        "font-size": 16, "font-family": MONO, "font-weight": 700, fill: C.teal,
        "text-anchor": "start", opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "log P of the best path", fs: 28 },
        { x: 480, c: C.ink, label: "viterbi path (states)", fs: 28 },
        { x: 780, c: C.orange, label: "forward: P(O|λ), all paths", fs: 28 }
      ]);
      return {
        update: function (t) {
          var col = Math.floor(t * 4.5);
          for (var i = 0; i < nodes.length; i++) {
            var tt = Math.floor(i / 3);
            var dead = delta[tt][i % 3] === "-inf";
            nodes[i].setAttribute("opacity", tt <= col ? (dead ? 0.25 : 1) : 0);
            labs[i].setAttribute("opacity", tt <= col ? (dead ? 0.4 : 1) : 0);
          }
          for (var k = 0; k < arrows.length; k++) {
            arrows[k].setAttribute("opacity", clamp((t - 0.35 - k * 0.09) * 6, 0, 1));
          }
          win.setAttribute("opacity", clamp((t - 0.85) * 7, 0, 1));
          counters.set(["-1.37", "0→1→1→2", "0.2765"]);
        }
      };
    });

  /* ---------- scene 4 — Baum–Welch trains it ---------- */
  step("Scene 4 — Baum–Welch is EM: align the frames, refit each Gaussian, repeat until likelihood stops rising.",
    "Every pass raises P(O|λ) — that is the whole training loop of classic ASR.",
    function (g) {
      var cards = [
        { x: 60, c: C.blue, n: "1 · ALIGN", l: "forward–backward gives γ:", l2: "each frame's share per component" },
        { x: 370, c: C.orange, n: "2 · REFIT", l: "μₖ ← weighted mean", l2: "of the frames it owns" },
        { x: 680, c: C.teal, n: "3 · REPEAT", l: "P(O|λ) can only rise", l2: "stop when it plateaus" }
      ];
      var gs = [];
      for (var i = 0; i < cards.length; i++) {
        var cc = cards[i];
        gs.push(S("rect", { x: cc.x, y: 130, width: 250, height: 120, rx: 10, fill: C.bg, stroke: cc.c, "stroke-width": 2, opacity: 0 }, g));
        gs.push(TX(g, cc.x + 125, 162, cc.n, { "font-size": 18, "font-weight": 800, fill: cc.c, "text-anchor": "middle", opacity: 0 }));
        gs.push(TX(g, cc.x + 125, 194, cc.l, { "font-size": 14, "font-family": MONO, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        gs.push(TX(g, cc.x + 125, 220, cc.l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      /* loop-back arrow */
      var back = S("path", {
        d: "M 805 250 L 805 285 L 185 285 L 185 258", fill: "none",
        stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0
      }, g);
      gs.push(back);
      /* strip: frames owned by the middle component */
      var sx = function (v) { return 480 + 150 * v; };
      S("line", { x1: sx(-0.4), y1: 350, x2: sx(0.8), y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      var pts = [0.15, 0.25, -0.05, 0.3];
      for (var p = 0; p < pts.length; p++) {
        gs.push(S("circle", { cx: sx(pts[p]), cy: 344, r: 5, fill: C.teal, opacity: 0 }, g));
      }
      gs.push(S("circle", { cx: sx(0), cy: 366, r: 6, fill: C.grey, opacity: 0 }, g));
      gs.push(TX(g, sx(0) - 12, 372, "old μ = 0", { "font-size": 13, "font-family": MONO, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      var newm = S("circle", { cx: sx(0.1625), cy: 366, r: 6, fill: C.orange, opacity: 0 }, g);
      var newl = TX(g, sx(0.1625) + 14, 372, "new μ = 0.16", { "font-size": 13, "font-family": MONO, "font-weight": 700, fill: C.orange, opacity: 0 });
      gs.push(newm, newl);
      var counters = makeCounters(g, [
        { x: 180, c: C.orange, label: "middle mean after one M-step", fs: 30 },
        { x: 480, c: C.teal, label: "frames it pulled the mean to", fs: 30 },
        { x: 780, c: C.purple, label: "likelihood every pass", fs: 30 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp((t - i * 0.035) * 5, 0, 1));
          counters.set(["0.16", "4", "↑"]);
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HMM-GMM: the classic ASR engine", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gaussians score frames, an HMM chains hidden states — trained by EM, decoded by Viterbi.", { "font-size": 17, fill: C.sub });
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