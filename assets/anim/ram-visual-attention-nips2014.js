/*
 * PaperAward animation - Recurrent Models of Visual Attention
 * (Mnih, Heess, Graves, Kavukcuoglu, NIPS 2014)
 * Host contract: window.PaperAnim.mount(containerEl)
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. */
  function barRow(parent, x, y, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: row.lc || C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || (row.v + "%");
      }
    };
  }

  /* deterministic pseudo-random */
  function lcg(seed) {
    var s = seed;
    return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  }

  /* ============ scene 1 - the problem: reading everything vs looking ============ */
  step("A 60x60 cluttered MNIST image hides one digit among random noise patches. Full-image networks (FC, convolutional) read every pixel and their cost grows with image area. RAM instead reads a few 12x12 glimpses chosen by a learned gaze policy: 6 glimpses read 864 pixels total, and the cost does not grow when the image grows.",
    "Sec 1: attention makes computation independent of input size - read where it matters",
    function (g) {
      var els = [];
      /* left: cluttered image */
      els.push(TX(g, 70, 132, "Cluttered MNIST, 60 x 60", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      els.push(S("rect", { x: 70, y: 144, width: 140, height: 140, fill: "#131a22", stroke: C.line, rx: 4 }, g));
      var rnd = lcg(42), i, noise = [];
      for (i = 0; i < 26; i++) {
        noise.push(S("rect", {
          x: (76 + rnd() * 124).toFixed(1), y: (150 + rnd() * 124).toFixed(1),
          width: 10, height: 10, fill: C.dim, opacity: 0.35 + rnd() * 0.3
        }, g));
      }
      els.push(TX(g, 140, 245, "3", { "font-size": 84, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0.9 }));
      /* glimpse window */
      var gw = S("rect", { x: 104, y: 158, width: 44, height: 44, fill: "none", stroke: C.orange, "stroke-width": 2, rx: 2 }, g);
      els.push(gw);
      els.push(TX(g, 70, 312, "3600 pixels total", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 70, 334, "one glimpse: 12 x 12", { "font-size": 14, fill: C.orange }));

      /* right: the two strategies */
      els.push(TX(g, 320, 148, "Full-image nets", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 320, 172, "FC / convolutional read every pixel;", { "font-size": 14.5, fill: C.sub }));
      els.push(TX(g, 320, 192, "cost grows with image area", { "font-size": 14.5, fill: C.red }));
      els.push(TX(g, 320, 232, "Recurrent attention model (RAM)", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 320, 256, "Learns WHERE to look, reads a few patches;", { "font-size": 14.5, fill: C.sub }));
      els.push(TX(g, 320, 276, "6 glimpses = 864 px, cost constant in size", { "font-size": 14.5, fill: C.teal }));
      /* glimpse path mini-diagram */
      var px = 320, py = 330;
      els.push(TX(g, px, py - 8, "learned gaze path:", { "font-size": 13.5, fill: C.dim }));
      for (i = 0; i < 4; i++) {
        els.push(S("rect", { x: px + i * 46, y: py, width: 22, height: 22, fill: "none", stroke: C.orange, "stroke-width": 1.5, rx: 2 }, g));
        if (i < 3) els.push(ARW(g, px + i * 46 + 25, py + 11, px + i * 46 + 42, py + 11, C.dim));
      }
      els.push(TX(g, px + 4 * 46 + 6, py + 16, "... x N", { "font-size": 13.5, fill: C.dim }));

      var ctr = makeCounters(g, [
        { x: 200, c: C.sub, label: "image size" },
        { x: 480, c: C.orange, label: "pixels actually read" },
        { x: 760, c: C.teal, label: "glimpses (steps)" }
      ]);
      ctr.set(["60x60", "864", "6"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          gw.setAttribute("x", (104 + 60 * ease(clamp(t * 1.4 - 0.4, 0, 1))).toFixed(1));
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ scene 2 - architecture: one RNN iteration ============ */
  step("One iteration of the model. The retina sensor rho extracts a multi-resolution patch around the previous gaze location; the glimpse network f_g encodes patch and position into g_t (three linear layers, trainable). The LSTM core combines g_t with the previous state into h_t. Two heads read h_t: f_l samples the next location l_t (looping back to the sensor), and f_a outputs the action - a softmax over classes for classification.",
    "Fig 1C: glimpse -> core LSTM -> (next location | action), repeated for N steps",
    function (g) {
      var els = [];
      function box(x, y, w, h, title, sub, col) {
        els.push(S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 1.5 }, g));
        els.push(TX(g, x + w / 2, y + 21, title, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        if (sub) els.push(TX(g, x + w / 2, y + 41, sub, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      }
      box(30, 130, 120, 52, "x_t   image", null, C.line);
      box(200, 130, 130, 52, "retina  rho", "rho(x_t, l_{t-1})", C.orange);
      box(200, 230, 130, 52, "glimpse net f_g", "theta_g = {0, 1, 2}", C.orange);
      box(420, 230, 170, 52, "core LSTM f_h", "h_t = f_h(h_{t-1}, g_t)", C.teal);
      box(680, 130, 150, 52, "location net f_l", "samples l_t", C.blue);
      box(680, 320, 150, 52, "action net f_a", "softmax / control", C.blue);

      els = els.concat(ARW(g, 150, 156, 196, 156, C.sub));
      els = els.concat(ARW(g, 265, 182, 265, 226, C.sub));
      els = els.concat(ARW(g, 330, 256, 416, 256, C.teal));
      els.push(TX(g, 373, 246, "g_t", { "font-size": 14, "font-weight": 700, fill: C.teal }));
      els = els.concat(ARW(g, 590, 244, 676, 165, C.blue));
      els.push(TX(g, 640, 218, "h_t", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      els = els.concat(ARW(g, 590, 268, 676, 338, C.blue));
      els = els.concat(ARW(g, 755, 182, 755, 316, C.blue));
      els.push(TX(g, 765, 252, "h_t", { "font-size": 14, "font-weight": 700, fill: C.blue }));
      /* location loop back */
      els = els.concat(ARW(g, 680, 156, 400, 120, C.orange, true));
      els = els.concat(ARW(g, 400, 120, 270, 126, C.orange, true));
      els.push(TX(g, 452, 110, "l_t  (next gaze location)", { "font-size": 13.5, fill: C.orange }));
      /* action out */
      els = els.concat(ARW(g, 830, 346, 900, 346, C.blue));
      els.push(TX(g, 838, 378, "class / action", { "font-size": 13.5, fill: C.blue }));
      /* state carry */
      els.push(S("path", { d: "M 440 282 C 430 320, 460 320, 470 282", fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.8 }, g));
      els.push(TX(g, 428, 336, "h_{t-1} carries the evidence", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 30, 396, "Reward only at the final step: 1 if the label is right, else 0.", { "font-size": 14.5, fill: C.sub }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "LSTM units in core" },
        { x: 500, c: C.orange, label: "glimpse steps N" },
        { x: 760, c: C.blue, label: "policy heads" }
      ]);
      ctr.set(["256", "6", "2"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ scene 3 - training: REINFORCE + baseline + supervised head ============ */
  step("Two training signals in one model. The action head gets ordinary cross-entropy: maximise log pi(a*_T | s_1:T), backpropagated through core and glimpse nets. The gaze head never gets labels - nobody knows the right fixation sequence - so it is trained with REINFORCE: replay M episodes and nudge every action's log-probability by its reward-to-go minus a learned baseline b_t = E[R_t], fit by squared-error regression. Same expectation as plain REINFORCE, far less variance.",
    "Sec 3: Eq 1 plain REINFORCE, Eq 2 baseline-corrected; supervised loss for actions only",
    function (g) {
      var els = [];
      function card(x, title, col) {
        els.push(S("rect", { x: x, y: 116, width: 290, height: 210, rx: 10, fill: "#141b23", stroke: col, "stroke-width": 1.5 }, g));
        els.push(TX(g, x + 16, 146, title, { "font-size": 16, "font-weight": 700, fill: col }));
      }
      card(24, "1. REINFORCE  (Eq 1)", C.red);
      els.push(TX(g, 40, 178, "grad J ~ (1/M) sum_i sum_t", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 40, 200, "grad log pi(u_t | s_1:t) * R", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 40, 234, "unbiased, but high variance:", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 40, 254, "R says nothing about WHICH", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 40, 272, "actions earned the reward", { "font-size": 13.5, fill: C.sub }));

      card(335, "2. + learned baseline  (Eq 2)", C.orange);
      els.push(TX(g, 351, 178, "weight actions by (R_t - b_t)", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 351, 200, "b_t = E[R_t], fit by squared error", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 351, 234, "same expectation as Eq 1,", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 351, 254, "only above-average behaviour", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 351, 272, "gets reinforced", { "font-size": 13.5, fill: C.sub }));

      card(646, "3. supervised head", C.teal);
      els.push(TX(g, 662, 178, "maximise log pi(a*_T | s_1:T)", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 662, 200, "cross-entropy, backprop through", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 662, 218, "core + glimpse networks", { "font-size": 13.5, fill: C.ink }));
      els.push(TX(g, 662, 252, "gaze locations: never", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 662, 270, "supervised - always REINFORCE", { "font-size": 13.5, fill: C.sub }));

      els.push(TX(g, 24, 362, "Reward: one bit per image - 1 at the final step if the label is correct.", { "font-size": 14.5, fill: C.sub }));
      els.push(TX(g, 24, 386, "SGD with momentum 0.9; architecture and hyperparameters by random search.", { "font-size": 14.5, fill: C.dim }));

      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "plain REINFORCE variance" },
        { x: 480, c: C.orange, label: "reward baseline b_t" },
        { x: 760, c: C.teal, label: "SGD momentum" }
      ]);
      ctr.set(["high", "learned", "0.9"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ scene 4 - MNIST: error falls as glimpses grow ============ */
  step("Table 1a, MNIST 28x28, 8x8 glimpses at one scale. One RANDOM glimpse gives 42.85% error - location matters more than content. Each learned look helps: 6.27% at two, 2.7% at three, 1.29% at six. Six learned glimpses beat the 256-unit fully connected net that sees the whole image (1.35%), using 6 x 64 = 384 pixels instead of 784.",
    "Table 1a: RAM(6 glimpses) 1.29% vs FC-256 full image 1.35% on MNIST",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 128, "MNIST 28x28 - test error vs number of glimpses", { "font-size": 17, "font-weight": 700, fill: C.ink }));
      var rows = [
        { lab: "RAM, 1 (random)", v: 42.85, lc: C.red },
        { lab: "RAM, 2", v: 6.27 },
        { lab: "RAM, 3", v: 2.7 },
        { lab: "RAM, 4", v: 1.73 },
        { lab: "RAM, 5", v: 1.55 },
        { lab: "RAM, 6", v: 1.29, lc: C.teal },
        { lab: "RAM, 7", v: 1.47 },
        { lab: "FC 256, full image", v: 1.35, lc: C.orange }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 190, 164 + i * 30, rows[i], 7.4,
          i === 0 ? C.red : (i === 5 ? C.teal : (i === 7 ? C.orange : C.blue))));
      }
      els.push(TX(g, 620, 164, "learning WHERE to look", { "font-size": 14.5, fill: C.teal }));
      els.push(TX(g, 620, 186, "is what turns 42.85% into 1.29%", { "font-size": 14.5, fill: C.teal }));
      els.push(TX(g, 620, 226, "6 glimpses: 384 px read", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 620, 246, "FC 256: all 784 px", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 620, 286, "Headline: fewer pixels,", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 620, 306, "better accuracy.", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));

      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "random glimpse error" },
        { x: 520, c: C.teal, label: "6 learned glimpses" },
        { x: 780, c: C.orange, label: "full-image FC-256" }
      ]);
      ctr.set(["42.85%", "1.29%", "1.35%"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(clamp(t * 1.5 - 0.3, 0, 1));
          for (var k = 0; k < bars.length; k++) bars[k].set(e);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ scene 5 - clutter: where attention pays off ============ */
  step("On clean Translated MNIST, RAM merely edges the convolutional baseline (1.84% vs 2.31%). With noise clutter the gap widens: 8 glimpses reach 5.23% vs 7.83% for conv and 13.2% for FC-256 - the gaze policy learns to skip the noise. At 100x100 with 8 clutter pieces, RAM gets 10.83% vs 16.51% conv at constant compute. Same machinery on a 24x24 Catch game: 20M frames of catch-only reward, and the agent catches the ball about 85% of the time - it learned to track without being told.",
    "Tables 2a/2b + Sec 4: clutter punishes full-image nets; attention skips it",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 128, "Cluttered Translated MNIST 60x60 - test error", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var left = [
        { lab: "FC 64", v: 28.96 },
        { lab: "FC 256", v: 13.2 },
        { lab: "Conv 2-layer", v: 7.83, lc: C.orange },
        { lab: "RAM, 8 glimpses", v: 5.23, lc: C.teal }
      ];
      var bars = [], i;
      for (i = 0; i < left.length; i++) {
        bars.push(barRow(g, 210, 162 + i * 30, left[i], 9.2,
          left[i].lc || C.blue));
      }
      els.push(TX(g, 560, 128, "100x100, 8 clutter pieces", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      var right = [
        { lab: "Conv 2-layer", v: 16.51, lc: C.orange },
        { lab: "RAM, 8", v: 10.83, lc: C.teal }
      ];
      for (i = 0; i < right.length; i++) {
        bars.push(barRow(g, 700, 162 + i * 30, right[i], 9.2, right[i].lc));
      }
      els.push(TX(g, 560, 240, "cost is constant as the image grows", { "font-size": 13.5, fill: C.dim }));
      /* catch game card */
      els.push(S("rect", { x: 24, y: 296, width: 912, height: 76, rx: 10, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 44, 326, "Catch game (Sec 4):", { "font-size": 15, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 44, 352, "24x24 screen, 20M frames, reward only on a catch. The agent catches ~85% - and learns to track the ball on its own.", { "font-size": 14.5, fill: C.sub }));
      els.push(TX(g, 24, 402, "Attention wins exactly where full-image models fail: clutter.", { "font-size": 15, "font-weight": 700, fill: C.teal }));

      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "RAM vs conv 7.83%" },
        { x: 500, c: C.teal, label: "RAM vs conv 16.51%" },
        { x: 780, c: C.blue, label: "catch rate, sparse reward" }
      ]);
      ctr.set(["5.23%", "10.83%", "85%"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(clamp(t * 1.5 - 0.3, 0, 1));
          for (var k = 0; k < bars.length; k++) bars[k].set(e);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "Recurrent Models of Visual Attention", {
      "font-size": 28, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Mnih et al. (NIPS 2014) - learn where to look: glimpses + LSTM beat full-image nets at constant compute", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();