/* Guided Policy Search (ICML 2013) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/gps-icml2013.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label + value, returns update(e) */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 1 — two tools, two failure modes ============ */
  step("Policy gradients are high-variance on long horizons; trajectory optimization is precise but local.",
    "REINFORCE's variance grows with the horizon; DDP finds one trajectory, not a policy.",
    function (g) {
      heading(g, "Why not just use one of the two?");
      /* left panel: noisy PG path */
      TX(g, 70, 165, "Policy gradient (REINFORCE)", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(g, 70, 190, "unbiased - but variance grows with a 500-step horizon", { "font-size": 14, fill: C.dim });
      S("rect", { x: 70, y: 205, width: 370, height: 230, rx: 10, fill: "none", stroke: C.line }, g);
      var zig = "M";
      for (var i = 0; i <= 18; i++) {
        var zx = 85 + i * 19;
        var zy = 240 + (i % 2 === 0 ? 55 : -55) * (1 - i / 26) + i * 8;
        zig += zx + "," + zy.toFixed(1) + (i < 18 ? " L" : "");
      }
      var zigP = S("path", { d: zig, fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-linecap": "round" }, g);
      zigP.setAttribute("stroke-dasharray", 1400);
      var zigLab = TX(g, 90, 460, "noisy updates that rarely improve", { "font-size": 14, fill: C.red, opacity: 0 });
      /* right panel: smooth DDP path */
      TX(g, 520, 165, "Trajectory optimization (DDP / iLQR)", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(g, 520, 190, "fast and precise - but one open-loop trajectory per guess", { "font-size": 14, fill: C.dim });
      S("rect", { x: 520, y: 205, width: 370, height: 230, rx: 10, fill: "none", stroke: C.line }, g);
      var smooth = S("path", { d: "M540,240 C640,240 700,300 740,340 C780,380 820,400 870,405", fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g);
      smooth.setAttribute("stroke-dasharray", 800);
      var miss = S("path", { d: "M540,240 C650,250 720,330 770,395 C800,430 840,445 875,450", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 6", opacity: 0 }, g);
      var missLab = TX(g, 640, 460, "change the terrain slightly: it fails", { "font-size": 14, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          zigP.setAttribute("stroke-dashoffset", 1400 * (1 - clamp(e * 1.4, 0, 1)));
          zigLab.setAttribute("opacity", e > 0.55 ? 1 : 0);
          smooth.setAttribute("stroke-dashoffset", 800 * (1 - clamp(e * 1.4 - 0.2, 0, 1)));
          miss.setAttribute("opacity", e > 0.7 ? 1 : 0);
          missLab.setAttribute("opacity", e > 0.7 ? 1 : 0);
        }
      };
    });

  /* ============ scene 2 — guiding distributions ============ */
  step("GPS starts from n initial guesses; DDP turns each into a guiding distribution q_j around its solution.",
    "Rolling each iLQR controller forward turns one optimum into a distribution q_j.",
    function (g) {
      heading(g, "n local optima become n distributions");
      var xs = [150, 360, 570, 780];
      var blobs = [], guesses = [], trajs = [];
      xs.forEach(function (x, j) {
        var dot = S("circle", { cx: x, cy: 175, r: 6, fill: C.ink }, g);
        var gl = TX(g, x, 152, "guess " + (j + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        guesses.push({ dot: dot, lab: gl });
        var col = j % 2 === 0 ? C.blue : C.teal;
        var ell = S("ellipse", { cx: x, cy: 300, rx: 0, ry: 0, fill: col, opacity: 0.16, stroke: col, "stroke-width": 1.5 }, g);
        var traj = S("path", {
          d: "M" + (x - 70) + ",330 C" + (x - 30) + ",270 " + (x + 30) + ",330 " + (x + 70) + ",275",
          fill: "none", stroke: col, "stroke-width": 2.5, opacity: 0
        }, g);
        var lab = TX(g, x, 395, "q" + (j + 1), { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
        blobs.push({ ell: ell, x: x }); trajs.push(traj); blobs[j].lab = lab;
      });
      TX(g, 480, 435, "iLQR: locally optimal solution + linear feedback controller g(x_t) = u_bar + k + K(x - x_bar)",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var fused = S("ellipse", { cx: 480, cy: 300, rx: 0, ry: 0, fill: C.orange, opacity: 0, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
      var fusedLab = TX(g, 480, 465, "fused mixture  q = (1/n) sum q_j   -   sample from it, no rewards needed",
        { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          guesses.forEach(function (gu, j) {
            var f = clamp(e * 2 - j * 0.12, 0, 1);
            gu.lab.setAttribute("opacity", f > 0.2 ? 1 : 0);
            var bf = clamp(e * 1.8 - 0.25 - j * 0.2, 0, 1);
            blobs[j].ell.setAttribute("rx", 95 * bf);
            blobs[j].ell.setAttribute("ry", 62 * bf);
            trajs[j].setAttribute("opacity", bf);
            blobs[j].lab.setAttribute("opacity", bf > 0.8 ? 1 : 0);
          });
          var ff = clamp(e * 2.2 - 1.15, 0, 1);
          fused.setAttribute("rx", 420 * ff);
          fused.setAttribute("ry", 105 * ff);
          fused.setAttribute("opacity", 0.5 * ff);
          fusedLab.setAttribute("opacity", ff > 0.6 ? 1 : 0);
        }
      };
    });

  /* ============ scene 3 — the sample pool & policy step ============ */
  step("The fused mixture q = (1/n) sum q_j supplies the data: 40 guiding samples plus 10 rollouts per iteration.",
    "Importance-weighted fit on at most 100 samples - no reward gradient ever touches the policy.",
    function (g) {
      heading(g, "Fit one neural policy to samples from the mixture");
      /* density curve of q */
      var dens = S("path", { d: "M120,300 C200,300 220,190 300,190 C380,190 380,280 460,280 C540,280 560,170 640,170 C720,170 740,300 840,300", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var densLab = TX(g, 120, 160, "fused guiding mixture q  (multimodal)", { "font-size": 14, fill: C.orange, opacity: 0 });
      /* sample ticks */
      var ticks = [];
      for (var i = 0; i < 50; i++) {
        var tx2 = 130 + i * 14.4;
        var hgt = 14 + (i * 37 % 23);
        var isPolicy = i >= 40;
        var tk = S("line", { x1: tx2, y1: 330, x2: tx2, y2: 330 - hgt, stroke: isPolicy ? C.teal : C.blue, "stroke-width": 3, opacity: 0 }, g);
        ticks.push(tk);
      }
      var leg1 = TX(g, 130, 375, "40 guiding samples from q", { "font-size": 15, fill: C.blue, opacity: 0 });
      var leg2 = TX(g, 400, 375, "10 rollouts of the current policy (active set capped at 100)", { "font-size": 15, fill: C.teal, opacity: 0 });
      /* objective line */
      var obj = TX(g, 480, 425, "policy step:  maximize  Phi(theta) = sum_t [ weighted reward + w_r * log Z_t ]  with L-BFGS",
        { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var obj2 = TX(g, 480, 455, "importance weights pi_theta / q keep the fit unbiased even though samples come from q",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var de = clamp(e * 1.6, 0, 1);
          dens.setAttribute("opacity", de);
          densLab.setAttribute("opacity", de);
          ticks.forEach(function (tk, i) {
            tk.setAttribute("opacity", clamp(e * 2.2 - i * 0.03, 0, 1));
          });
          leg1.setAttribute("opacity", e > 0.5 ? 1 : 0);
          leg2.setAttribute("opacity", e > 0.75 ? 1 : 0);
          obj.setAttribute("opacity", e > 0.85 ? 1 : 0);
          obj2.setAttribute("opacity", e > 0.9 ? 1 : 0);
        }
      };
    });

  /* ============ scene 4 — the log Z regularizer ============ */
  step("Without the w_r log Z_t regularizer the policy can put its mass on the few highest-weight samples; with it, mass spreads across the guiding samples.",
    "The log Z_t term forbids collapsing onto the few highest-weight samples.",
    function (g) {
      heading(g, "Why keep the w_r * log Z_t term in the objective?");
      /* left panel: no regularizer -> collapse */
      TX(g, 105, 170, "without  w_r * log Z_t", { "font-size": 16, "font-weight": 800, fill: C.red });
      S("rect", { x: 80, y: 185, width: 360, height: 250, rx: 10, fill: "none", stroke: C.line }, g);
      /* right panel: with regularizer -> spread */
      TX(g, 545, 170, "with  w_r * log Z_t", { "font-size": 16, "font-weight": 800, fill: C.teal });
      S("rect", { x: 520, y: 185, width: 360, height: 250, rx: 10, fill: "none", stroke: C.line }, g);
      var base = 400;
      var lBars = [], rBars = [];
      var names = ["mode 1", "mode 2", "mode 3", "mode 4"];
      for (var i = 0; i < 4; i++) {
        var lx = 108 + i * 82;
        var rx2 = 548 + i * 82;
        var lb = S("rect", { x: lx, y: base - 80, width: 46, height: 80, rx: 4, fill: C.red }, g);
        var rb = S("rect", { x: rx2, y: base - 80, width: 46, height: 80, rx: 4, fill: C.teal }, g);
        lBars.push(lb); rBars.push(rb);
        TX(g, lx + 23, base + 22, names[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 92, y1: base, x2: 428, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 532, y1: base, x2: 868, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var labL = TX(g, 260, 460, "one tall spike: the policy abandons the other modes", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var labR = TX(g, 700, 460, "all four solutions keep probability mass", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var tgtL = [168, 14, 10, 8]; /* collapse target heights */
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            var hL = lerp(80, tgtL[i], e);
            lBars[i].setAttribute("y", base - hL);
            lBars[i].setAttribute("height", Math.max(2, hL));
            var hR = 80 + 24 * Math.sin(e * Math.PI); /* breathe up, stay even */
            rBars[i].setAttribute("y", base - hR);
            rBars[i].setAttribute("height", hR);
          }
          labL.setAttribute("opacity", e > 0.75 ? 1 : 0);
          labR.setAttribute("opacity", e > 0.75 ? 1 : 0);
        }
      };
    });

  /* ============ scene 5 — the algorithm loop ============ */
  step("Each iteration fits Phi with L-BFGS, rolls out the policy, and adapts w_r; the best policy is kept.",
    "w_r adapts by a factor of 10, clamped to [1e-2, 1e-6]; 80 iterations total.",
    function (g) {
      heading(g, "The full algorithm: a small pool, one fit, one comparison");
      var boxes = [
        { x: 80, y: 175, w: 195, h: 64, t1: "sample set S_k", t2: "at most 100 trajectories" },
        { x: 375, y: 175, w: 195, h: 64, t1: "L-BFGS fit of pi_theta", t2: "maximize Phi(theta)" },
        { x: 665, y: 175, w: 210, h: 64, t1: "rollout pi_theta", t2: "add on-policy samples" },
        { x: 665, y: 330, w: 210, h: 64, t1: "beat best policy?", t2: "compare estimated returns" },
        { x: 375, y: 330, w: 195, h: 64, t1: "adapt w_r", t2: "factor of 10, clamp 1e-2..1e-6" }
      ];
      boxes.forEach(function (b) {
        S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, b.x + b.w / 2, b.y + 26, b.t1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, b.x + b.w / 2, b.y + 48, b.t2, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      });
      function arrow(x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.sub, "stroke-width": 2 }, g);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        var ah = 9;
        var p = S("polygon", {
          points: (x2) + "," + (y2) + " " +
            (x2 - ah * Math.cos(ang - 0.45)) + "," + (y2 - ah * Math.sin(ang - 0.45)) + " " +
            (x2 - ah * Math.cos(ang + 0.45)) + "," + (y2 - ah * Math.sin(ang + 0.45)),
          fill: C.sub
        }, g);
        return p;
      }
      arrow(275, 207, 375, 207);
      arrow(570, 207, 665, 207);
      arrow(770, 239, 770, 330);
      arrow(665, 362, 570, 362);
      arrow(375, 362, 240, 362);
      arrow(177, 362, 177, 239);
      TX(g, 620, 197, "sample", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 792, 290, "evaluate", { "font-size": 13, fill: C.dim });
      var labNo = TX(g, 618, 340, "no: w_r x10", { "font-size": 13.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var labYes = TX(g, 480, 316, "yes: keep best, w_r /10 as progress starts", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* moving dot along the loop */
      var wps = [[177, 207], [472, 207], [770, 207], [770, 362], [472, 362], [177, 362], [177, 207]];
      var lens = [], tot = 0;
      for (var i = 0; i < wps.length - 1; i++) {
        var L2 = Math.hypot(wps[i + 1][0] - wps[i][0], wps[i + 1][1] - wps[i][1]);
        lens.push(L2); tot += L2;
      }
      var dot = S("circle", { cx: wps[0][0], cy: wps[0][1], r: 7, fill: C.orange }, g);
      var iterTx = TX(g, 480, 465, "", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var pos = e * tot, acc = 0;
          for (var i = 0; i < lens.length; i++) {
            if (pos <= acc + lens[i] || i === lens.length - 1) {
              var f = clamp((pos - acc) / lens[i], 0, 1);
              dot.setAttribute("cx", lerp(wps[i][0], wps[i + 1][0], f));
              dot.setAttribute("cy", lerp(wps[i][1], wps[i + 1][1], f));
              break;
            }
            acc += lens[i];
          }
          labYes.setAttribute("opacity", e > 0.35 ? 1 : 0);
          labNo.setAttribute("opacity", e > 0.6 ? 1 : 0);
          iterTx.textContent = "iteration " + (1 + Math.floor(e * 79)) + " / 80";
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("On unseen terrains the learned policy keeps rewards near -800 while DDP collapses near -8000 (Fig 4).",
    "Mean reward on 4 unseen terrains: GPS -828, TBDP -6375, DDP -8016 (Fig 4).",
    function (g) {
      heading(g, "Generalization: one policy, many terrains it never saw");
      var b1 = hbar(g, 190, 195, 520, 34, C.teal, "GPS (80 iterations, 2.5 M params)", "-828");
      var b2 = hbar(g, 190, 275, 520, 34, C.orange, "TBDP (trajectory-opt + regression)", "-6,375");
      var b3 = hbar(g, 190, 355, 520, 34, C.red, "DDP (local trajectory optimizer)", "-8,016");
      TX(g, 190, 165, "mean total reward - higher is better (less negative)", { "font-size": 14, fill: C.sub });
      var note = TX(g, 480, 445, "Humanoid (63-dim): GPS -161 to -184 vs TBDP -3418 to -3787 (Fig 5)",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 472, "The neural policy distills many local optima into one feedback controller.",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var vals = [[b1, 828 / 8016], [b2, 6375 / 8016], [b3, 1]];
      return {
        update: function (t) {
          var e = ease(t);
          vals.forEach(function (v, i) {
            var f = clamp(e * 1.8 - i * 0.28, 0, 1);
            v[0].set(v[1] * f, f >= 0.99);
          });
          note.setAttribute("opacity", e > 0.8 ? 1 : 0);
          note2.setAttribute("opacity", e > 0.9 ? 1 : 0);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Guided Policy Search: many optima, one policy", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Levine & Koltun, ICML 2013 - fit one neural policy to a mixture of iLQR-optimized trajectory distributions.",
      { "font-size": 17, fill: C.sub });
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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