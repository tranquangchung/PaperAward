/* fedavg-convergence-iclr2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/gin-iclr2019.js.
 * Usage: <script src="assets/anim/fedavg-convergence-iclr2020.js"></script>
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

  /* ---------- palette ---------- */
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: theory covered neither reality ============ */
  step("Step 1 - The gap (Sections 1 and 5): FedAvg - E local SGD steps per device between broadcasts - trains federated models everywhere, but the theory did not cover real deployments. Stich (2018) proved local SGD converges only with i.i.d. data; Sattler et al. (2019) handled non-iid data but gave no rate. Reality: hundreds of devices, each with different data, and only some answer each round. This paper closes the gap - and finds a twist: the learning rate must decay.",
    "iid data or nothing · full participation or nothing · no rate for reality.",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 176, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 12.5, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 182 + i * 26, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, "THEORY BEFORE 2019", C.orange, [
        "Stich 2018: local SGD",
        "converges - but needs",
        "i.i.d. data partitions",
        "Sattler 2019: non-iid,",
        "no convergence rate"
      ]);
      card(348, "FEDERATED LEARNING TODAY", C.blue, [
        "hundreds of devices,",
        "each with different",
        "data (2 MNIST digits",
        "per phone!) - and some",
        "are silent every round"
      ]);
      card(641, "THIS PAPER", C.teal, [
        "first O(1/T) for FedAvg",
        "no iid, no full part.,",
        "two sampling schemes -",
        "and the twist: with",
        "E > 1, eta must decay"
      ]);
      a.push(TX(g, 55, 342, "FedAvg trades communication for bias: E local steps per broadcast, then an average.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 366, "Open question: does it still converge on non-iid data with only K of N devices?", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "the data assumption" },
        { x: 480, c: C.orange, label: "the participation one" },
        { x: 760, c: C.red, label: "a rate for both" }
      ]);
      cnt.set(["iid", "K = N", "?"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the algorithm: one round ============ */
  step("Step 2 - The algorithm (Section 2, Eqs. 2-3): the server broadcasts w_t. K sampled devices each run E local SGD steps alone; the server then averages the returns. Scheme I samples devices with probability p_k and averages plainly; Scheme II samples uniformly and weights each return by (N/K)p_k - the weights do not sum to 1 for a given round, but in expectation every device contributes exactly p_k, so the average is an unbiased step of full gradient descent. T SGD steps cost only T/E communication rounds.",
    "E local steps per broadcast · weighted average = unbiased · T/E rounds total.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      a.push(S("circle", { cx: 95, cy: 225, r: 16, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 95, 265, "server", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      a.push(TX(g, 340, 122, "N devices, data share p_k each", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      var rows = [145, 190, 235, 280], i, y;
      for (i = 0; i < rows.length; i++) {
        y = rows[i];
        arrow(113, 218, 283, y, C.blue, g);
        a.push(S("circle", { cx: 300, cy: y, r: 9, fill: C.orange, opacity: 0 }, g));
        a.push(S("circle", { cx: 355, cy: y, r: 5, fill: C.teal, opacity: 0 }, g));
        a.push(S("circle", { cx: 405, cy: y, r: 5, fill: C.teal, opacity: 0 }, g));
        arrow(311, y, 347, y, C.grey, g);
        arrow(362, y, 397, y, C.grey, g);
        arrow(418, y, 612, 205 + i * 12, C.teal, g);
      }
      a.push(TX(g, 455, 240, "x E steps", { "font-size": 13, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 620, y: 160, width: 290, height: 130, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 640, 190, "server average - Scheme II:", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 640, 218, "w(t+E) = (N/K) * sum p_k w_k", { "font-size": 15.5, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 640, 244, "in expectation each device", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 262, "contributes exactly p_k", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 340, "T SGD steps  =>  only T/E broadcast-and-average rounds", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 366, "Scheme I: sample with prob p_k, plain average - also O(1/T)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 392, "partial participation: only K of N devices answer each round", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 170, c: C.teal, fs: 36, label: "local steps per device" },
        { x: 480, c: C.orange, fs: 36, label: "participants per round" },
        { x: 790, c: C.blue, fs: 36, label: "comm. rounds for T steps" }
      ]);
      cnt.set(["E", "K", "T/E"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — Theorem 1: B = three bills ============ */
  step("Step 3 - The guarantee (Theorems 1-3): with the decaying schedule eta_t = 2/(mu(gamma+t)), the expected loss gap falls as O(1/T) - and ALL the difficulty sits in the constant B. B collects three bills: sampling noise sum p_k^2 sigma_k^2, data heterogeneity 6L*Gamma (Gamma = F* minus the weighted average of local optima), and the new enemy: drift 8(E-1)^2 G^2 from the E-1 steps taken alone between synchronizations. Partial participation adds C = (4/K)E^2 G^2 - mild in K.",
    "O(1/T) rate · B = noise + heterogeneity + drift · drift grows as (E-1)^2.",
    function (g) {
      var a = [];
      function bill(x, head, color, latex, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 168, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 13.5, "font-weight": 800, fill: color, opacity: 0 }));
        a.push(TX(g, x + 18, 186, latex, { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 216 + i * 24, lines[i], { "font-size": 13, fill: C.sub, opacity: 0 }));
        }
      }
      bill(55, "BILL 1: SAMPLING NOISE", C.blue, "sum p_k^2 sigma_k^2", [
        "stochastic gradients",
        "differ from full ones;",
        "p_k^2 favours big devices"
      ]);
      bill(348, "BILL 2: HETEROGENEITY", C.purple, "6 L Gamma", [
        "Gamma = F* - sum p_k F_k*:",
        "local optima disagree with",
        "the global optimum"
      ]);
      bill(641, "BILL 3: LOCAL DRIFT", C.red, "8 (E-1)^2 G^2", [
        "the E-1 solo steps pull",
        "devices toward their own",
        "minima - quadratic in E"
      ]);
      a.push(TX(g, 55, 336, "Theorem 1:  E[F(w_T)] - F*  <=  kappa/(gamma+T-1) * ( 2B/mu + (mu*gamma/2)*||w^1 - w*||^2 )", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 362, "Scheme I (sample by p_k):  same rate with B + C.   Scheme II (uniform):  B + ((N-K)/(N-1))C.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 388, "C = (4/K) E^2 G^2  -  the participation penalty shrinks with more devices, mildly.", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 170, c: C.teal, fs: 32, label: "the rate, both schemes" },
        { x: 480, c: C.orange, fs: 32, label: "bills packed in B" },
        { x: 790, c: C.red, fs: 32, label: "the new one: drift" }
      ]);
      cnt.set(["O(1/T)", "3", "(E-1)^2"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — Eq. 8: the U-shaped trade-off in E ============ */
  step("Step 4 - The central knob (Eq. 8): rounds-to-accuracy scale like (1+1/K)(E G^2 + sum p_k^2 sigma_k^2 + L Gamma + kappa G^2/E + G^2) over epsilon. The E G^2 term grows with local steps while kappa G^2/E shrinks - so total communication cost is U-shaped in E. Small E is communication-bound; huge E lets devices drift to their local minimizers and one-shot averaging fails. An optimal E exists in between - and Figure 1a draws exactly that U on the three unbalanced datasets.",
    "rounds vs E: down, then up · pick E* · Figure 1a confirms the U.",
    function (g) {
      var a = [];
      a.push(TX(g, 55, 126, "rounds to accuracy eps  ∝  (1 + 1/K) ( E G^2 + sum p_k^2 sigma_k^2 + L Gamma + kappa G^2 / E + G^2 )", { "font-size": 14, fill: C.sub, opacity: 0 }));
      /* axes */
      a.push(S("line", { x1: 160, y1: 370, x2: 880, y2: 370, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 160, y1: 370, x2: 160, y2: 140, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 838, 392, "local steps E", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 168, 152, "rounds", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      /* U-curve */
      var pts = [[190,168],[260,225],[330,272],[400,305],[470,322],[540,326],[610,315],[680,288],[750,242],[820,185]];
      var d = "M " + pts[0][0] + " " + pts[0][1];
      for (var i = 1; i < pts.length; i++) d += " L " + pts[i][0] + " " + pts[i][1];
      a.push(S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g));
      /* optimum marker */
      a.push(S("circle", { cx: 540, cy: 326, r: 6, fill: C.orange, opacity: 0 }, g));
      a.push(S("line", { x1: 540, y1: 326, x2: 540, y2: 370, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      a.push(TX(g, 552, 350, "E*", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 232, 190, "E small:", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 232, 210, "communication-bound", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 640, 200, "E large: devices drift,", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 640, 220, "rate-bound (Fig. 1a: the U)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 412, "under non-iid data E must also stay well below ~sqrt(T) - Stich's iid budget does not carry over.", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 170, c: C.orange, fs: 36, label: "the optimal local steps" },
        { x: 480, c: C.teal, fs: 36, label: "shape of the cost curve" },
        { x: 790, c: C.blue, fs: 32, label: "confirmed on 3 datasets" }
      ]);
      cnt.set(["E*", "U-shape", "Figure 1a"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — partial participation: no linear speedup ============ */
  step("Step 5 - Partial participation (Theorems 2-3, Section 3.4): only K of N devices answer each round - stragglers, dropouts, battery. The bound reveals good news: under non-iid data the dominant terms barely depend on K, so there is NO linear speedup to lose - K/N can be small without hurting the rate. Stich's linear speedup needs i.i.d. partitions. Experiments agree: K = 10, 30, 50, 70, 100 give nearly identical curves (Figure 3), and on unbalanced MNIST Scheme I is the most stable while plain Scheme II oscillates (Figure 1d).",
    "non-iid ⇒ K buys almost nothing · K/N can be small · Scheme I wins.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      /* device grid: 5 cols x 4 rows, 5 highlighted */
      var gx = 75, gy = 150, i, j, x, y, hot = [2, 6, 11, 15, 18];
      for (i = 0; i < 20; i++) {
        x = gx + (i % 5) * 44; y = gy + Math.floor(i / 5) * 44;
        var on = hot.indexOf(i) >= 0;
        a.push(S("circle", { cx: x, cy: y, r: on ? 10 : 7, fill: on ? C.teal : C.grey, opacity: 0 }, g));
        if (on) a.push(S("circle", { cx: x, cy: y, r: 14, fill: "none", stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 }, g));
      }
      a.push(TX(g, 163, 350, "N = 20 devices", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
      a.push(TX(g, 163, 372, "K = 5 answer this round", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
      /* scheme cards */
      a.push(S("rect", { x: 340, y: 124, width: 285, height: 150, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 358, 152, "SCHEME I", { "font-size": 13.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 358, 180, "sample each device with prob p_k", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 358, 202, "plain average of the K returns", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 358, 230, "penalty  C = (4/K) E^2 G^2", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 358, 254, "fastest when p_k are uneven", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 645, y: 124, width: 265, height: 150, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 663, 152, "SCHEME II", { "font-size": 13.5, "font-weight": 800, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 663, 180, "uniform sample, no replacement", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 663, 202, "weighted average by (N/K) p_k", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 663, 230, "C = ((N-K)/(N-1)) (4/K) E^2 G^2", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 663, 254, "= Scheme I on balanced data", { "font-size": 13, fill: C.dim, opacity: 0 }));
      arrow(200, 216, 332, 190, C.grey, g);
      a.push(TX(g, 340, 320, "the rate barely depends on K  =>  no linear speedup under non-iid data", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 340, 346, "=> systems can keep K/N small to dodge stragglers, at no rate cost", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 340, 372, "Fig. 3: K in {10,...,100} give nearly identical curves on all 4 datasets", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 170, c: C.red, fs: 32, label: "linear speedup available" },
        { x: 480, c: C.teal, fs: 32, label: "K/N may go" },
        { x: 790, c: C.blue, fs: 32, label: "best on unbalanced data" }
      ]);
      cnt.set(["none", "far down", "Scheme I"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — Theorem 4 + headline: eta must decay ============ */
  step("Step 6 - The twist (Theorem 4, Figure 2): for a constructed ridge-regression problem with full participation, any FIXED step size and E > 1, FedAvg provably stalls at distance Omega((E-1) eta) from the optimum - while E = 1 is exactly full-batch gradient descent, which converges. So learning-rate decay is not an artifact of the analysis: it is required by the algorithm. With a decaying rate, Theorems 1-3 deliver the O(1/T) rate again - and Figure 2b shows every E, even 100, reaching the optimum.",
    "fixed eta + E > 1  =>  provable stall · decay eta  =>  O(1/T) returns.",
    function (g) {
      var a = [];
      function panel(px, head, hcolor, curves, reach) {
        a.push(S("rect", { x: px, y: 124, width: 250, height: 176, rx: 10, fill: "rgba(90,167,240,0.03)", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, px + 14, 148, head, { "font-size": 13.5, "font-weight": 800, fill: hcolor, opacity: 0 }));
        a.push(S("line", { x1: px + 14, y1: 280, x2: px + 236, y2: 280, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
        a.push(TX(g, px + 14, 274, "optimal", { "font-size": 11, fill: C.purple, opacity: 0 }));
        for (var c = 0; c < curves.length; c++) {
          var cv = curves[c], d = "M " + cv.p[0][0] + " " + cv.p[0][1];
          for (var p = 1; p < cv.p.length; p++) d += " L " + cv.p[p][0] + " " + cv.p[p][1];
          a.push(S("path", { d: d, fill: "none", stroke: cv.col, "stroke-width": 2, opacity: 0 }, g));
        }
        a.push(TX(g, px + 14, 296, reach, { "font-size": 12, fill: C.dim, opacity: 0 }));
      }
      panel(55, "FIXED eta  (Fig. 2a)", C.red, [
        { col: C.blue, p: [[70,170],[120,225],[180,262],[280,277]] },
        { col: C.orange, p: [[70,185],[115,240],[170,262],[280,268]] },
        { col: C.red, p: [[70,200],[110,252],[160,262],[280,264]] }
      ], "E = 1 reaches; E > 1 plateaus");
      panel(325, "DECAYED eta  (Fig. 2b)", C.teal, [
        { col: C.blue, p: [[340,170],[400,230],[470,268],[555,278]] },
        { col: C.orange, p: [[340,185],[395,240],[465,270],[555,279]] },
        { col: C.red, p: [[340,200],[390,250],[460,272],[555,279]] }
      ], "every E - even 100 - converges");
      /* gap marker on panel A */
      a.push(S("line", { x1: 262, y1: 264, x2: 262, y2: 278, stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 195, 256, "stall gap", { "font-size": 12, fill: C.red, opacity: 0 }));
      /* right column */
      a.push(TX(g, 615, 148, "Theorem 4 (constructed ridge regression):", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 615, 180, "||w~* - w*|| = Omega((E-1) eta) * ||w*||", { "font-size": 13.5, "font-weight": 700, fill: C.red, opacity: 0 }));
      a.push(TX(g, 615, 216, "-  E = 1: exactly full-batch GD, converges", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 615, 240, "-  E > 1, fixed eta: provably sub-optimal", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 615, 264, "-  decaying eta: O(1/T) returns (Thms 1-3)", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 615, 300, "constant steps + biased local updates =", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 615, 320, "a floor on the error; only decay cancels it", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 180, c: C.red, fs: 30, label: "stall floor, fixed eta" },
        { x: 480, c: C.teal, fs: 34, label: "the cure" },
        { x: 780, c: C.blue, fs: 34, label: "rate with decay" }
      ]);
      cnt.set(["Omega((E-1)eta)", "eta_t -> 0", "O(1/T)"]);
      var fade = makeFader(a);
      return { update: fade };
    });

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
    TX(svg, 40, 54, "FedAvg on non-IID data: when does it converge?", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xiang Li, Kaixuan Huang, Wenhao Yang, Shusen Wang, Zhihua Zhang (PKU / Stevens) · ICLR 2020", { "font-size": 17, fill: C.sub });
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