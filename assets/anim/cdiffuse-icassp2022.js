/* Conditional Diffusion Probabilistic Model for Speech Enhancement (ICASSP 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/cdiffuse-icassp2022.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i, n = 90;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var v = Math.sin(u * 19 + seed) * 0.55 + Math.sin(u * 47 + seed * 2) * 0.3 + Math.sin(u * 7 + seed) * 0.35;
      var burst = (u > 0.55 && u < 0.75) ? 1.6 : 0.75;
      pts.push((x + u * w).toFixed(1) + "," + (y - v * h * 0.5 * burst).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 1.6 }, g);
  }

  /* ---------- scene 1: unconditional vs conditional ---------- */
  step("Vanilla diffusion enhances unconditionally: the chain destroys clean speech into pure Gaussian noise and the noisy recording is only an extra input. CDiffuSE changes the forward process itself - the interpolation weight m_t slides the mean from clean speech toward the noisy recording, so the chain runs between x0 and y instead of between x0 and nothing.",
    "Two designs: noise-only prior vs input-anchored prior",
    function (g) {
      var gu = S("g", { opacity: 0 }, g);
      panel(gu, 40, 108, 880, 104, "Unconditional (DiffuSE)", C.dim);
      box(gu, 70, 146, 150, 44, "clean x0", C.dim, 13);
      arrow(gu, 224, 168, 268, 168, C.dim);
      box(gu, 272, 146, 190, 44, "pure Gaussian noise", C.dim, 13);
      arrow(gu, 466, 168, 510, 168, C.dim);
      box(gu, 514, 146, 170, 44, "reverse chain", C.dim, 13);
      TX(gu, 700, 172, "y only at the input", { "font-size": 13, fill: C.dim });

      var gc = S("g", { opacity: 0 }, g);
      panel(gc, 40, 232, 880, 128, "Conditional (CDiffuSE, Eq. 8)", C.teal);
      wave(gc, 70, 288, 130, 30, C.teal, 1.2, 1.5);
      TX(gc, 70, 322, "x0", { "font-size": 13, fill: C.teal });
      arrow(gc, 210, 288, 262, 288, C.teal);
      wave(gc, 266, 288, 130, 30, C.orange, 2.6, 1.5);
      TX(gc, 266, 322, "(1-m_t)x0 + m_t*y", { "font-size": 13, fill: C.orange });
      arrow(gc, 406, 288, 458, 288, C.orange);
      wave(gc, 462, 288, 130, 30, C.red, 4.1, 1.5);
      TX(gc, 462, 322, "noisy y", { "font-size": 13, fill: C.red });
      arrow(gc, 596, 288, 648, 288, C.blue);
      box(gc, 652, 266, 190, 44, "prior at T centred on y", C.blue, 13);
      TX(gc, 70, 348, "m_t = 0 at t=0, m_t about 1 at t=T: the chain ends where the input lives", { "font-size": 12.5, fill: C.sub });

      var gv = S("g", { opacity: 0 }, g);
      TX(gv, 40, 408, "Same network, different prior: conditioning is worth +0.09 PESQ at the Large size", { "font-size": 14.5, fill: C.ink });
      TX(gv, 40, 434, "Table 1: DiffuSE (Large) 2.43 vs CDiffuSE (Large) 2.52; Base 2.41 vs 2.44", { "font-size": 13.5, fill: C.sub });
      TX(gv, 40, 458, "and the gain grows exactly where generalization is tested: CHiME-4, mismatched", { "font-size": 13, fill: C.dim });

      return function (t) {
        gu.setAttribute("opacity", ease(t / 0.25));
        gc.setAttribute("opacity", ease((t - 0.3) / 0.3));
        gv.setAttribute("opacity", ease((t - 0.65) / 0.3));
      };
    });

  /* ---------- scene 2: topology (Fig. 1) ---------- */
  step("Figure 1 of the paper, rebuilt: solid arrows add Gaussian noise, moving clean speech through the mixed state to the noisy recording; dashed arrows run the reverse process. At every state the loss is the residual (y - x0) plus Gaussian noise, which is exactly what the network learns to predict under the conditional ELBO.",
    "Forward adds noise toward y; reverse runs back to clean",
    function (g) {
      wave(g, 60, 190, 180, 44, C.teal, 1.2, 1.6);
      TX(g, 60, 232, "clean speech  x0", { "font-size": 13, fill: C.teal });
      arrow(g, 248, 190, 306, 190, C.teal);
      wave(g, 310, 190, 180, 44, C.orange, 2.6, 1.6);
      TX(g, 310, 232, "mixed speech", { "font-size": 13, fill: C.orange });
      arrow(g, 498, 190, 556, 190, C.orange);
      wave(g, 560, 190, 180, 44, C.red, 4.1, 1.6);
      TX(g, 560, 232, "noisy speech  y", { "font-size": 13, fill: C.red });
      arrow(g, 306, 214, 248, 214, C.blue);
      arrow(g, 556, 214, 498, 214, C.blue);
      TX(g, 252, 254, "reverse (dashed)", { "font-size": 12, fill: C.blue });
      TX(g, 372, 254, "+ Gaussian noise", { "font-size": 12, fill: C.dim });
      TX(g, 622, 254, "+ Gaussian noise", { "font-size": 12, fill: C.dim });
      arrow(g, 748, 190, 792, 190, C.purple);
      box(g, 796, 166, 124, 48, "(y - x_0) + ε", C.purple, 14);
      TX(g, 796, 232, "the residual target", { "font-size": 12, fill: C.dim });

      var ge = S("g", { opacity: 0 }, g);
      panel(ge, 40, 312, 880, 100, "Conditional forward process (Eqs. 8-9)", C.teal);
      TX(ge, 70, 366, "q(x_t | x_0, y) = N( (1-m_t)√ᾱ_t x_0 + m_t√ᾱ_t y ,  δ_t I )", { "font-size": 19, fill: C.orange, "font-family": "monospace" });
      TX(ge, 70, 394, "δ_t = (1 - ᾱ_t) - m_t² ᾱ_t ,   m_0 = 0,  m_T ≈ 1", { "font-size": 15, fill: C.sub, "font-family": "monospace" });

      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 40, 448, "At t = T the prior is N(√ᾱ_T y , δ_T I): sampling starts from the input, not from nothing", { "font-size": 14, fill: C.ink });
      return function (t) {
        ge.setAttribute("opacity", ease((t - 0.45) / 0.3));
        gn.setAttribute("opacity", ease((t - 0.75) / 0.25));
      };
    });

  /* ---------- scene 3: training target and reverse mean ---------- */
  step("Training is one regression, but the target changes. Vanilla diffusion (Eq. 5) asks the network to predict the injected noise. The conditional ELBO (Eq. 21) asks it to predict that noise PLUS the clean-noisy residual scaled by the interpolation - so the residual lives inside the weights. At sampling time every reverse mean (Eq. 12) blends the state, the noisy signal and the noise estimate.",
    "The residual becomes part of the noise target",
    function (g) {
      var gv = S("g", { opacity: 0 }, g);
      panel(gv, 40, 112, 430, 150, "Vanilla target (Eq. 5)", C.dim);
      TX(gv, 70, 168, "predict:   ε", { "font-size": 20, fill: C.dim, "font-family": "monospace" });
      TX(gv, 70, 204, "the network sees pure noise it", { "font-size": 13, fill: C.sub });
      TX(gv, 70, 224, "was given; the input y is only", { "font-size": 13, fill: C.sub });
      TX(gv, 70, 244, "an extra conditioning input.", { "font-size": 13, fill: C.sub });

      var gc = S("g", { opacity: 0 }, g);
      panel(gc, 490, 112, 430, 150, "Conditional target (Eq. 21)", C.teal);
      TX(gc, 515, 162, "predict:", { "font-size": 15, fill: C.sub });
      TX(gc, 515, 190, "(m_t√ᾱ_t / √(1-ᾱ_t)) (y - x_0)", { "font-size": 16, fill: C.orange, "font-family": "monospace" });
      TX(gc, 515, 214, "+ (√δ_t / √(1-ᾱ_t)) ε", { "font-size": 16, fill: C.orange, "font-family": "monospace" });
      TX(gc, 515, 244, "residual inside the target:", { "font-size": 13, fill: C.sub });
      TX(gc, 515, 262, "conditioning lives in the weights", { "font-size": 13, fill: C.sub });

      var gr = S("g", { opacity: 0 }, g);
      panel(gr, 40, 286, 880, 96, "Reverse mean of every step (Eq. 12)", C.blue);
      TX(gr, 70, 340, "µ_θ(x_t, y, t) = c_xt·x_t + c_y·y − c_ε·ε_θ(x_t, y, t)", { "font-size": 19, fill: C.blue, "font-family": "monospace" });
      TX(gr, 70, 368, "coefficients c_xt, c_y, c_eps derived from the ELBO (Eqs. 18-20)", { "font-size": 13, fill: C.sub });

      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 40, 424, "300,000 training iterations with early stopping; batch 16 (Base, 50 steps) / 15 (Large, 200 steps)", { "font-size": 13.5, fill: C.ink });
      TX(gn, 40, 448, "beta_t in [1e-4, 0.035] for Base, [1e-4, 0.0095] for Large; VoiceBank SNRs 0/5/10/15 dB", { "font-size": 13, fill: C.sub });
      return function (t) {
        gv.setAttribute("opacity", ease(t / 0.25));
        gc.setAttribute("opacity", ease((t - 0.25) / 0.3));
        gr.setAttribute("opacity", ease((t - 0.55) / 0.25));
        gn.setAttribute("opacity", ease((t - 0.8) / 0.2));
      };
    });

  /* ---------- scene 4: sampling ---------- */
  step("Sampling follows Algorithm 2: draw x_T from the conditional prior centred on the noisy recording, then walk the reverse Gaussian chain from T to 1. A fast schedule gamma_t = [0.0001, 0.001, 0.01, 0.05, 0.2, 0.35] skips most steps, and a post-hoc combine with the noisy signal at ratio 0.2 repairs the high frequencies the time-domain model under-produces.",
    "Sampling: informed prior, few steps, one post-filter",
    function (g) {
      box(g, 60, 140, 200, 52, "x_T ~ N(√ᾱ_T y, δ_T I)", C.blue, 13);
      arrow(g, 264, 166, 312, 166, C.teal);
      box(g, 316, 140, 220, 52, "reverse steps, Eq. 11-12", C.teal, 13);
      arrow(g, 540, 166, 588, 166, C.teal);
      box(g, 592, 140, 150, 52, "estimate x0", C.teal, 13);
      arrow(g, 746, 166, 794, 166, C.orange);
      box(g, 798, 140, 122, 52, "post-filter", C.orange, 13);
      TX(g, 798, 214, "combine with y, ratio 0.2", { "font-size": 12, fill: C.dim });

      var gs = S("g", { opacity: 0 }, g);
      TX(gs, 60, 262, "steps per utterance", { "font-size": 14, fill: C.sub });
      var rows = [["Base, 50 steps", 50, C.dim], ["Large, 200 steps", 200, C.dim], ["fast gamma_t, 6 nodes", 6, C.teal]];
      rows.forEach(function (r, i) {
        var y = 284 + i * 40;
        TX(gs, 60, y + 16, r[0], { "font-size": 14, fill: C.sub, "text-anchor": "start" });
        var w = r[1] / 200 * 420;
        S("rect", { x: 280, y: y, width: w, height: 22, rx: 5, fill: r[2] }, gs);
        TX(gs, 280 + w + 10, y + 16, String(r[1]), { "font-size": 14, fill: r[2], "font-weight": 700 });
      });
      TX(gs, 280, 414, "gamma_t = [0.0001, 0.001, 0.01, 0.05, 0.2, 0.35]", { "font-size": 14, fill: C.teal, "font-family": "monospace" });

      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 40, 452, "Everything after training is inference: prior, chain, post-filter - no retraining per condition", { "font-size": 13.5, fill: C.ink });
      return function (t) {
        gs.setAttribute("opacity", ease((t - 0.35) / 0.3));
        gn.setAttribute("opacity", ease((t - 0.75) / 0.25));
      };
    });

  /* ---------- scene 5: Table 1 bars ---------- */
  step("Table 1, PESQ on the VoiceBank test set. The unconditional DiffuSE reaches 2.41 (Base) and 2.43 (Large); adding the conditional forward process lifts the same networks to 2.44 and 2.52, with CSIG 3.72 and COVL 3.10 at the Large size. The gap is small on matched data and large where it matters: mismatched testing.",
    "PESQ on VoiceBank: conditioning wins at both sizes",
    function (g) {
      TX(g, 40, 118, "VoiceBank test PESQ (Table 1)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var rows = [
        ["CDiffuSE (Large)", 2.52, C.teal],
        ["CDiffuSE (Base)", 2.44, C.teal],
        ["DiffuSE (Large)", 2.43, C.dim],
        ["DiffuSE (Base)", 2.41, C.dim],
        ["Unprocessed", 1.97, C.dim]
      ];
      var x0 = 300, maxW = 430, maxV = 3.0, base = 140, rh = 42;
      var bars = S("g", {}, g);
      rows.forEach(function (r, i) {
        var y = base + i * rh;
        TX(bars, x0 - 14, y + 17, r[0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        var w = r[1] / maxV * maxW;
        S("rect", { x: x0, y: y, width: w, height: 25, rx: 5, fill: r[2] }, bars);
        TX(bars, x0 + w + 10, y + 18, r[1].toFixed(2), { "font-size": 14, fill: r[2], "font-weight": 700 });
      });
      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 40, 400, "Large size also tops the time-domain generative row of Table 2:", { "font-size": 14, fill: C.sub });
      TX(gn, 40, 426, "SEGAN 2.16, DSEGAN 2.39, SE-Flow 2.28 - CDiffuSE 2.52 PESQ", { "font-size": 14.5, fill: C.ink });
      TX(gn, 40, 452, "CSIG 3.72 and COVL 3.10: every metric moves the right way", { "font-size": 13.5, fill: C.dim });
      return function (t) {
        gn.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 6: headline, Table 3 ---------- */
  step("The payoff is robustness. Trained only on VoiceBank and tested on CHiME-4's real environments, CDiffuSE scores 1.66 PESQ and 2.98 CSIG, while Demucs falls to 1.38, WaveCRN to 1.43 and Conv-TasNet - best on matched data at 2.84 - collapses to 1.63 with CSIG 1.70. Conditional diffusion trades a little matched quality for a prior that survives the domain shift.",
    "Mismatched CHiME-4: 1.66 PESQ, 2.98 CSIG",
    function (g) {
      var gp = S("g", {}, g);
      panel(gp, 40, 108, 880, 244, "Why this paper mattered", C.teal);
      TX(gp, 70, 166, "1.  The noisy input anchors the diffusion prior through m_t (Eq. 8)", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 202, "2.  Training target embeds the residual (y - x0) (Eq. 21)", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 238, "3.  Beats DiffuSE, SEGAN, DSEGAN and SE-Flow on VoiceBank", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 274, "4.  Mismatched CHiME-4: beats WaveCRN, Demucs, Conv-TasNet", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 310, "5.  333 citations: the reference conditional-diffusion enhancer", { "font-size": 16, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "PESQ matched (Large)" },
        { x: 480, c: C.blue, label: "PESQ CHiME-4 mismatched" },
        { x: 760, c: C.orange, label: "Semantic Scholar cites" }
      ]);
      return function (t) {
        var e = ease(t);
        ctr.set([
          lerp(1.97, 2.52, e).toFixed(2),
          lerp(1.38, 1.66, e).toFixed(2),
          (333 * e).toFixed(0)
        ]);
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var header = TX(svg, 40, 54, "CDiffuSE: conditional diffusion enhancer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subtitle = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var controls = document.createElement("div");
    controls.setAttribute("style", "display:flex;gap:10px;align-items:center;margin-top:10px;font-family:inherit;");
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:14px;");
      controls.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPlay = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;color:#9aa8b6;font-size:14px;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "color:#66737f;font-size:13px;min-width:90px;text-align:right;");
    controls.appendChild(capTx); controls.appendChild(indTx);
    el.appendChild(controls);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(ts) {
      var st = STEPS[cur];
      header.textContent = headerText;
      subtitle.textContent = st.footer;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  CDiffuSE (Lu, Wang, Watanabe, Richard, Yu & Tsao, ICASSP 2022)";
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      if (cleanup) { cleanup(); cleanup = null; }
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var r = st.build(sceneG) || null;
      cleanup = r;
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (r) r(t);
      if (!reduced && !urlStep) {
        if (t >= 1 && playing) {
          if (ts - t0 > DUR + HOLD) { go((cur + 1) % STEPS.length); return; }
        }
        requestAnimationFrame(render);
      }
    }
    var headerText = header.textContent;
    function go(i) { cur = i; t0 = null; requestAnimationFrame(render); }
    bPrev.onclick = function () { go((cur + STEPS.length - 1) % STEPS.length); };
    bNext.onclick = function () { go((cur + 1) % STEPS.length); };
    bPlay.onclick = function () {
      playing = !playing;
      urlStep = false;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) { t0 = null; requestAnimationFrame(render); }
    };
    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; }
    requestAnimationFrame(render);
    if (reduced || urlStep) bPlay.textContent = "Play";
  }

  window.PaperAnim = { mount: mount };
})();