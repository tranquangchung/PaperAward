/* 1-Bit SGD — Interspeech 2014 (Seide, Fu, Droppo, Li, Yu; ISCA, DOI 10.21437/Interspeech.2014-274).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/clotho-icassp2020.js.
 * Usage: <script src="assets/anim/1bitsgd-interspeech2014.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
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
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var ts = S("tspan", {}, t);
      if (p.m === "sub") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", 5); }
      else if (p.m === "sup") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", -8); }
      ts.textContent = p.t;
      if (p.m === "sub") { var gap = S("tspan", { dy: -5 }, t); gap.textContent = ""; }
      if (p.m === "sup") { var gap2 = S("tspan", { dy: 8 }, t); gap2.textContent = ""; }
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- scene 1: the bottleneck ---------- */
  step("GPUs got fast; the wire did not",
    "Each node holds a shard of the data; every step must exchange full 184-MB gradients.",
    function (g) {
      var lp = panel(g, 50, 120, 420, 250, { title: "the plan: data parallelism" });
      var nodes = [];
      for (var i = 0; i < 3; i++) {
        var y = 175 + i * 62;
        S("rect", { x: 80, y: y, width: 150, height: 44, rx: 8, fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, lp);
        TX(lp, 155, y + 20, "node " + (i + 1) + " — GPU", { "text-anchor": "middle", "font-size": 13.5, fill: C.ink });
        TX(lp, 155, y + 37, "sub-minibatch gradients", { "text-anchor": "middle", "font-size": 11.5, fill: C.dim });
        nodes.push(lp);
      }
      TX(lp, 350, 230, "then SUM", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(lp, 350, 252, "and redistribute", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      var s1 = sarr(lp, 240, 200, 300, 230, C.dim, 2);
      var s2 = sarr(lp, 240, 324, 300, 250, C.dim, 2);
      var rp = panel(g, 500, 120, 420, 250, { title: "the wall (2014 hardware)", tcolor: C.red });
      var facts = [
        "46M params × 32 bits = 184 MB per gradient",
        "1,600-core cluster ≈ one recent GPU",
        "naive quantization → training diverges"
      ];
      var fEls = [];
      for (var k = 0; k < facts.length; k++) {
        var fg = S("g", {}, rp);
        TX(fg, 525, 190 + k * 56, "✗", { "font-size": 17, "font-weight": 700, fill: C.red });
        TX(fg, 555, 190 + k * 56, facts[k], { "font-size": 14.5, fill: C.ink });
        fEls.push(fg);
      }
      var band = panel(g, 50, 395, 870, 62, { rx: 8 });
      TX(band, 485, 423, "Fix: exchange 1 bit per gradient value instead of 32 —", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(band, 485, 445, "a 32× compression of the only thing that matters", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.15));
          s1.grow(ease((t - 0.15) / 0.12));
          s2.grow(ease((t - 0.25) / 0.12));
          rp.setAttribute("opacity", ease((t - 0.35) / 0.15));
          for (var i = 0; i < fEls.length; i++) fEls[i].setAttribute("opacity", ease((t - 0.45 - i * 0.1) / 0.1));
          band.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- scene 2: the parallelizability model ---------- */
  step("When is adding nodes worth it?",
    "Eq. 4: optimal nodes K̂ balance computation against communication; 1-bit gradients make Z = 32.",
    function (g) {
      var lp = panel(g, 50, 120, 430, 210, { title: "Eq. 4 — optimal number of nodes" });
      var eq = S("g", {}, lp);
      TX(eq, 80, 240, "K̂ =", { "font-size": 21, "font-weight": 700, fill: C.teal });
      eqLine(eq, 145, 200, [
        { t: "N/2 · T" }, { t: "calc", m: "sub" }, { t: "  +  C · T" }, { t: "post", m: "sub" }
      ], { "font-size": 18 });
      S("line", { x1: 145, y1: 216, x2: 420, y2: 216, stroke: C.sub, "stroke-width": 2 }, eq);
      eqLine(eq, 145, 255, [
        { t: "Z · T" }, { t: "float", m: "sub" }, { t: "  −  T" }, { t: "upd", m: "sub" }
      ], { "font-size": 18 });
      var notes = panel(g, 50, 355, 430, 105, { title: "" });
      TX(notes, 75, 390, "N/2: double buffering halves the batch", { "font-size": 13.5, fill: C.sub });
      TX(notes, 75, 414, "C: post-processing steps (momentum + 2× AdaGrad)", { "font-size": 13.5, fill: C.sub });
      TX(notes, 75, 438, "Z = 32 for 1-bit values → denominator ÷32", { "font-size": 13.5, fill: C.teal });
      var rp = panel(g, 510, 120, 410, 340, { title: "time per minibatch vs nodes" });
      var ax = 570, ay = 420, aw = 300, ah = 240;
      S("line", { x1: ax, y1: ay, x2: ax + aw, y2: ay, stroke: C.dim, "stroke-width": 1.5 }, rp);
      S("line", { x1: ax, y1: ay, x2: ax, y2: ay - ah, stroke: C.dim, "stroke-width": 1.5 }, rp);
      TX(rp, ax + aw / 2, ay + 24, "number of nodes K", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      TX(rp, ax - 26, ay - ah / 2, "time", { "font-size": 13, fill: C.dim, transform: "rotate(-90 " + (ax - 26) + " " + (ay - ah / 2) + ")" });
      var calcP = S("path", { d: "M" + ax + " " + (ay - ah) + " C " + (ax + 120) + " " + (ay - ah + 30) + ", " + (ax + 170) + " " + (ay - 120) + ", " + (ax + aw) + " " + (ay - 100), fill: "none", stroke: C.blue, "stroke-width": 3 }, rp);
      var commP = S("path", { d: "M" + (ax + aw) + " " + (ay - ah + 20) + " C " + (ax + 180) + " " + (ay - ah + 40) + ", " + (ax + 130) + " " + (ay - 120) + ", " + ax + " " + (ay - 100), fill: "none", stroke: C.orange, "stroke-width": 3 }, rp);
      var dot = S("circle", { cx: ax + 150, cy: ay - 163, r: 6, fill: C.teal, opacity: 0 }, rp);
      var leg1 = TX(rp, ax + 110, ay - 82, "variable calc ↓ with K", { "font-size": 12.5, fill: C.blue, opacity: 0 });
      var leg2 = TX(rp, ax + 110, ay - 60, "comm. cost stays flat ↑", { "font-size": 12.5, fill: C.orange, opacity: 0 });
      var leg3 = TX(rp, ax + 110, ay - 38, "crossing = optimum K̂", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.15));
          eq.setAttribute("opacity", ease((t - 0.1) / 0.15));
          notes.setAttribute("opacity", ease((t - 0.3) / 0.15));
          rp.setAttribute("opacity", ease((t - 0.15) / 0.15));
          var e1 = ease((t - 0.35) / 0.25);
          calcP.setAttribute("stroke-dasharray", "600");
          calcP.setAttribute("stroke-dashoffset", String(600 * (1 - e1)));
          var e2 = ease((t - 0.5) / 0.25);
          commP.setAttribute("stroke-dasharray", "600");
          commP.setAttribute("stroke-dashoffset", String(600 * (1 - e2)));
          leg1.setAttribute("opacity", ease((t - 0.4) / 0.12));
          leg2.setAttribute("opacity", ease((t - 0.55) / 0.12));
          leg3.setAttribute("opacity", ease((t - 0.65) / 0.12));
          dot.setAttribute("opacity", ease((t - 0.78) / 0.1));
        }
      };
    });  /* ---------- scene 3: the 1-bit pipeline ---------- */
  step("Send one sign bit, carry the error",
    "Quantize before AND after AdaGrad; every node sends 1 bit per value each way — O(1) communication.",
    function (g) {
      var stages = [
        { x: 50, t: "1 · raw grads", l1: "node k trains its", l2: "sub-minibatch shard" },
        { x: 285, t: "2 · quantize", l1: "each float → 1 bit", l2: "the sign (+/−) only" },
        { x: 520, t: "3 · all-reduce", l1: "O(1): each node sums", l2: "its own 1/K shard" },
        { x: 755, t: "4 · update", l1: "momentum + AdaGrad,", l2: "then new weights" }
      ];
      var boxes = [];
      for (var i = 0; i < stages.length; i++) {
        var st = stages[i];
        var bp = panel(g, st.x, 140, 190, 110, { title: st.t, tcolor: i === 1 ? C.teal : C.ink });
        TX(bp, st.x + 95, 200, st.l1, { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
        TX(bp, st.x + 95, 222, st.l2, { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
        boxes.push(bp);
      }
      var a1 = arrow(g, 244, 195, 36, C.dim, 2.5);
      var a2 = arrow(g, 479, 195, 36, C.dim, 2.5);
      var a3 = arrow(g, 714, 195, 36, C.dim, 2.5);
      var fb = S("path", {
        d: "M850 250 L850 305 L380 305 L380 258", fill: "none",
        stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 5", opacity: 0
      }, g);
      var fbHd = S("path", { d: "M380 250 l-5 10 h10 z", fill: C.red, opacity: 0 }, g);
      var fbTx = TX(g, 615, 296, "Δ error feedback: quantize (G + Δ), carry the rest", {
        "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.red, opacity: 0
      });
      var band = panel(g, 50, 340, 870, 60, { rx: 8 });
      TX(band, 485, 366, "Each exchange quantizes twice: before AND after AdaGrad", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(band, 485, 388, "a node only ships its 1/K slice each round — the sum still lands on everyone", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      var warn = TX(g, 485, 440, "Alone, rounding kills training: the paper's naive runs diverge.", {
        "text-anchor": "middle", "font-size": 14, fill: C.red, opacity: 0
      });
      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", ease((t - 0.05 - i * 0.08) / 0.12));
          a1.grow(ease((t - 0.15) / 0.08));
          a2.grow(ease((t - 0.25) / 0.08));
          a3.grow(ease((t - 0.35) / 0.08));
          var fe = ease((t - 0.5) / 0.15);
          fb.setAttribute("opacity", fe);
          fbHd.setAttribute("opacity", ease((t - 0.62) / 0.06));
          fbTx.setAttribute("opacity", ease((t - 0.58) / 0.1));
          band.setAttribute("opacity", ease((t - 0.7) / 0.12));
          warn.setAttribute("opacity", ease((t - 0.85) / 0.1));
        }
      };
    });

  /* ---------- scene 4: error feedback worked example ---------- */
  step("Error feedback: nothing is lost",
    "Sigma-delta style: round now, correct next step — carried errors keep gradients exact in the limit.",
    function (g) {
      var lp = panel(g, 50, 120, 530, 285, { title: "two rounds, one parameter column" });
      /* number line: v in [-0.4, 1.0] -> x = 90 + (v+0.4)/1.4 * 440 */
      function vx(v) { return 90 + (v + 0.4) / 1.4 * 440; }
      var ly = 265;
      S("line", { x1: 80, y1: ly, x2: 550, y2: ly, stroke: C.dim, "stroke-width": 1.5 }, lp);
      /* reconstruction values */
      S("circle", { cx: vx(-0.2), cy: ly, r: 7, fill: C.teal }, lp);
      S("circle", { cx: vx(0.8), cy: ly, r: 7, fill: C.teal }, lp);
      TX(lp, vx(-0.2), ly + 30, "r₋ = −0.2", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(lp, vx(0.8), ly + 30, "r₊ = +0.8", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
      /* round 1: g = +0.62 -> r+ ; Δ = -0.18 */
      var g1 = S("g", { opacity: 0 }, lp);
      S("circle", { cx: vx(0.62), cy: ly, r: 6, fill: C.blue }, g1);
      TX(g1, vx(0.62), ly - 16, "g = +0.62", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.blue });
      var d1 = sarr(g1, vx(0.8), ly - 40, vx(0.62), ly - 40, C.red, 2);
      TX(g1, (vx(0.8) + vx(0.62)) / 2, ly - 50, "Δ = −0.18 carried", { "text-anchor": "middle", "font-size": 13, fill: C.red });
      /* round 2: sees 0.62-0.18+... = 0.30 + (-0.18) = 0.12 -> r- ; Δ' = +0.32 */
      var g2 = S("g", { opacity: 0 }, lp);
      S("circle", { cx: vx(0.12), cy: ly, r: 6, fill: C.orange }, g2);
      TX(g2, vx(0.12), ly - 70, "g′ + Δ = 0.30 − 0.18 = +0.12", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(g2, vx(0.12), ly - 52, "now nearest to r₋ → send bit −", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      var d2 = sarr(g2, vx(-0.2), ly + 55, vx(0.12), ly + 55, C.teal, 2);
      TX(g2, (vx(-0.2) + vx(0.12)) / 2, ly + 75, "Δ′ = +0.32 carried", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      var rp = panel(g, 610, 120, 310, 285, { title: "two-round accounting" });
      var rows = [
        { t: "true grads:", v: "0.62 + 0.30 = 0.92", c: C.ink },
        { t: "delivered:", v: "+0.80 − 0.20 = 0.60", c: C.ink },
        { t: "carried Δ′:", v: "+0.32", c: C.orange },
        { t: "0.60 + 0.32 =", v: "0.92 ✓", c: C.teal }
      ];
      var rEls = [];
      for (var i = 0; i < rows.length; i++) {
        var rg = S("g", { opacity: 0 }, rp);
        TX(rg, 635, 190 + i * 44, rows[i].t, { "font-size": 14.5, fill: C.sub });
        TX(rg, 635, 212 + i * 44, rows[i].v, { "font-size": 16, "font-weight": 700, fill: rows[i].c });
        rEls.push(rg);
      }
      TX(rp, 635, 385, "error deferred, never dropped", { "font-size": 13, "font-style": "italic", fill: C.dim });
      var band = panel(g, 50, 425, 870, 55, { rx: 8 });
      TX(band, 485, 450, "Quantizer per column: threshold 0, two reconstruction values —", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(band, 485, 470, "recomputed and re-sent at every exchange (sigma-delta inspired)", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.12));
          rp.setAttribute("opacity", ease((t - 0.1) / 0.12));
          g1.setAttribute("opacity", ease((t - 0.2) / 0.12));
          d1.grow(ease((t - 0.3) / 0.1));
          g2.setAttribute("opacity", ease((t - 0.45) / 0.12));
          d2.grow(ease((t - 0.55) / 0.1));
          for (var i = 0; i < rEls.length; i++) rEls[i].setAttribute("opacity", ease((t - 0.62 - i * 0.07) / 0.08));
          band.setAttribute("opacity", ease((t - 0.9) / 0.1));
        }
      };
    });  /* ---------- scene 5: AdaGrad order + overlap ---------- */
  step("Where AdaGrad goes matters",
    "Table 3: 41 h → 6.3 h on 8 GPUs — a 5.5× speed-up at the same WER ≈ 15.9.",
    function (g) {
      var lp = panel(g, 50, 120, 420, 270, { title: "double buffering (half batches)" });
      function dbox(par, x, y, w, label, fill) {
        S("rect", { x: x, y: y, width: w, height: 40, rx: 7, fill: fill, stroke: C.line, "stroke-width": 1.5 }, par);
        TX(par, x + w / 2, y + 25, label, { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.ink });
      }
      var rowA = S("g", { opacity: 0 }, lp);
      dbox(rowA, 70, 180, 140, "compute A", "#1b2530");
      dbox(rowA, 225, 180, 140, "exchange A", "#233242");
      var rowB = S("g", { opacity: 0 }, lp);
      dbox(rowB, 140, 250, 140, "compute B", "#1b2530");
      dbox(rowB, 295, 250, 140, "exchange B", "#233242");
      var ov = TX(lp, 260, 335, "while A exchanges, B computes", { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ov2 = TX(lp, 260, 358, "— communication latency disappears", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub, opacity: 0 });
      var rp = panel(g, 500, 120, 420, 270, { title: "end-to-end time (Table 3)" });
      var bars = [
        { l: "AdaGrad after mom.", h: 41, v: "41 h", c: C.dim },
        { l: "AdaGrad on raw grads", h: 35, v: "35 h", c: C.dim },
        { l: "aggregate (4×2)", h: 8.1, v: "8.1 h", c: C.blue },
        { l: "+ MB-size tuning", h: 7.3, v: "7.3 h", c: C.blue },
        { l: "+ DB (no-DB MB sel)", h: 6.3, v: "6.3 h", c: C.teal }
      ];
      var bEls = [];
      for (var i = 0; i < bars.length; i++) {
        var bg = S("g", { opacity: 0 }, rp);
        var y = 172 + i * 38;
        TX(bg, 514, y + 15, bars[i].l, { "font-size": 11.5, fill: C.sub });
        var wpx = bars[i].h / 41 * 235;
        S("rect", { x: 655, y: y, width: Math.max(6, wpx), height: 20, rx: 4, fill: bars[i].c }, bg);
        TX(bg, 655 + Math.max(6, wpx) + 8, y + 15, bars[i].v, { "font-size": 12.5, "font-weight": 700, fill: bars[i].c });
        bEls.push(bg);
      }
      var band = panel(g, 50, 410, 870, 62, { rx: 8 });
      TX(band, 485, 436, "AdaGrad AFTER aggregation: frame acc +1.7, WER −0.3 —", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(band, 485, 458, "quantization spreads outliers, so the variance estimate gets healthier", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.12));
          rowA.setAttribute("opacity", ease((t - 0.1) / 0.12));
          rowB.setAttribute("opacity", ease((t - 0.25) / 0.12));
          ov.setAttribute("opacity", ease((t - 0.4) / 0.1));
          ov2.setAttribute("opacity", ease((t - 0.45) / 0.1));
          rp.setAttribute("opacity", ease((t - 0.15) / 0.12));
          for (var i = 0; i < bEls.length; i++) bEls[i].setAttribute("opacity", ease((t - 0.3 - i * 0.09) / 0.1));
          band.setAttribute("opacity", ease((t - 0.82) / 0.12));
        }
      };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: quality kept, 6× faster",
    "Same WER on 8 GPUs at 6.3× throughput; a 160M-parameter model: 157 h → 15.6 h.",
    function (g) {
      var p1 = panel(g, 50, 120, 280, 250, { title: "quality held (Table 2)", tcolor: C.teal });
      var r1 = [
        ["float grads: 16.5 WER", C.ink], ["(55.6 frame acc)", C.dim],
        ["+ 1-bit quant: 16.3", C.teal], ["(55.5) — slightly better", C.dim],
        ["+ double buffering: 16.5", C.ink], ["(55.3)", C.dim]
      ];
      var e1 = [];
      for (var i = 0; i < r1.length; i++) {
        var t1 = TX(p1, 72, 190 + i * 26, r1[i][0], { "font-size": 13.5, fill: r1[i][1], "font-weight": i % 2 === 0 ? 700 : 400, opacity: 0 });
        e1.push(t1);
      }
      var p2 = panel(g, 355, 120, 280, 250, { title: "speed, 8× K20Xm (Table 5)" });
      var r2 = [
        ["N = 2,880: 27k fps", C.ink], ["3.6× one GPU", C.dim],
        ["N = 16,384: 51k fps", C.ink], ["6.3× one GPU", C.dim],
        ["309 h corpus in < 7 h", C.teal]
      ];
      var e2 = [];
      for (var j = 0; j < r2.length; j++) {
        var t2 = TX(p2, 377, 190 + j * 30, r2[j][0], { "font-size": 13.5, fill: r2[j][1], "font-weight": j % 2 === 0 ? 700 : 400, opacity: 0 });
        e2.push(t2);
      }
      var p3 = panel(g, 660, 120, 260, 250, { title: "scale: 160M params (T6)" });
      var r3 = [
        ["1 node: 157 h", C.ink],
        ["20×2 nodes: 15.6 h", C.teal],
        [">10× speed-up", C.orange]
      ];
      var e3 = [];
      for (var k = 0; k < r3.length; k++) {
        var t3 = TX(p3, 682, 200 + k * 42, r3[k][0], { "font-size": k === 2 ? 17 : 14.5, "font-weight": 700, fill: r3[k][1], opacity: 0 });
        e3.push(t3);
      }
      var t3b = TX(p3, 682, 330, "(aggressive MB control,", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var t3c = TX(p3, 682, 348, "some accuracy loss)", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var band = panel(g, 50, 400, 870, 60, { rx: 8 });
      TX(band, 485, 426, "One sign bit + carried error made data-parallel", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(band, 485, 448, "speech training finally pay off — the recipe behind later 1-bit optimizers", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          p1.setAttribute("opacity", ease(t / 0.12));
          p2.setAttribute("opacity", ease((t - 0.15) / 0.12));
          p3.setAttribute("opacity", ease((t - 0.3) / 0.12));
          for (var i = 0; i < e1.length; i++) e1[i].setAttribute("opacity", ease((t - 0.1 - i * 0.04) / 0.06));
          for (var j = 0; j < e2.length; j++) e2[j].setAttribute("opacity", ease((t - 0.25 - j * 0.04) / 0.06));
          for (var k = 0; k < e3.length; k++) e3[k].setAttribute("opacity", ease((t - 0.4 - k * 0.06) / 0.06));
          t3b.setAttribute("opacity", ease((t - 0.62) / 0.08));
          t3c.setAttribute("opacity", ease((t - 0.66) / 0.08));
          band.setAttribute("opacity", ease((t - 0.75) / 0.15));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "1-bit SGD (Interspeech 2014)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Seide et al.: one sign bit per gradient + error feedback — data parallelism finally pays off", { "font-size": 16, fill: C.sub });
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