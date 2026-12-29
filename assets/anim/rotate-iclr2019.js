/* assets/anim/rotate-iclr2019.js - animated explainer for
   RotatE: Knowledge Graph Embedding by Relational Rotation
   in Complex Space (ICLR 2019, Sun et al.). Shared engine lineage.
 * Usage: <script src="assets/anim/rotate-iclr2019.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ---------- local helpers (all defined here; the engine only gives S/TX/arrow/dot/makeCounters) ---------- */
  function ring(g, x, y, R, col) {
    return S("circle", { cx: x, cy: y, r: R, fill: "none", stroke: col, "stroke-width": 1.5 }, g);
  }
  function pt(cx, cy, R, a) { return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; }
  function arc(g, cx, cy, R, a1, a2, col) {
    var pts = [], n = 26, i, p;
    for (i = 0; i <= n; i++) {
      p = pt(cx, cy, R, a1 + (a2 - a1) * i / n);
      pts.push(p[0].toFixed(1) + "," + p[1].toFixed(1));
    }
    S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 2 }, g);
    var pa = pt(cx, cy, R, a2), pb = pt(cx, cy, R * 0.94, a2 + 0.12), pc = pt(cx, cy, R * 0.94, a2 - 0.12);
    S("polygon", { points: pa + " " + pb + " " + pc, fill: col }, g);
  }
  function hbar(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: Math.max(2, w), height: h, rx: 4, fill: col }, g);
  }

  /* ================= scene 1 — the incomplete graph ================= */
  step(
    "A knowledge graph is facts as triples (head, relation, tail). FB15k alone has 14,951 entities and 1,345 relations, but the graph is missing links - the job is to score which entity plausibly completes a query.",
    "Link prediction = rank all candidate tails for a query (h, r, ?)",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "FB15k entities" },
        { x: 480, c: C.purple, label: "relations" },
        { x: 760, c: C.teal, label: "train triples" }
      ]);
      var nodes = [
        [150, 160, "Paris", C.blue], [300, 120, "France", C.blue], [430, 180, "Europe", C.blue],
        [300, 250, "Berlin", C.blue], [150, 300, "Obama", C.blue], [430, 320, "USA", C.blue]
      ];
      var edges = [[0, 1, "capital_of"], [1, 2, "locatedIn"], [4, 5, "nationality"], [3, 1, "capital_of"]];
      var i, a, b;
      for (i = 0; i < edges.length; i++) {
        a = nodes[edges[i][0]]; b = nodes[edges[i][1]];
        S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.gray, "stroke-width": 2 }, g);
        if (i !== 3) TX(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8, edges[i][2], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 290, 218, "capital_of", { "font-size": 13, "text-anchor": "end", fill: C.dim });
      S("line", { x1: nodes[0][0], y1: nodes[0][1], x2: nodes[2][0], y2: nodes[2][1], stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 288, 200, "?", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      for (i = 0; i < nodes.length; i++) {
        dot(g, nodes[i][0], nodes[i][1], 7, nodes[i][3]);
        TX(g, nodes[i][0], nodes[i][1] + 26, nodes[i][2], { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      }
      var chips = ["(Obama, nationality, USA)", "(France, locatedIn, Europe)", "(Paris, capital_of, ?)"];
      for (i = 0; i < chips.length; i++) {
        var y = 140 + i * 52, hi = i === 2;
        S("rect", { x: 560, y: y, width: 360, height: 40, rx: 8, fill: hi ? "rgba(45,212,167,0.14)" : "rgba(39,49,61,0.5)", stroke: hi ? C.teal : C.line }, g);
        TX(g, 580, y + 26, chips[i], { "font-size": 17, fill: hi ? C.teal : C.sub });
      }
      TX(g, 560, 330, "The query: rotate Paris by capital_of,", { "font-size": 15, fill: C.dim });
      TX(g, 560, 352, "rank every entity, France should top the list.", { "font-size": 15, fill: C.dim });
      ctr.set(["14,951", "1,345", "483,142"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 2 — translation vs rotation ================= */
  step(
    "TransE scores by translation: t lands at h + r. RotatE scores by rotation: t lands at h rotated by r. Same score shape (negative distance), but only rotation can be its own inverse, which symmetry demands.",
    "A symmetric translation must be zero - it collapses entities. A rotation by pi is its own inverse.",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 220, c: C.orange, label: "TransE moves" },
        { x: 480, c: C.teal, label: "RotatE turns" },
        { x: 740, c: C.purple, label: "modulus of r_i" }
      ]);
      /* left: real line */
      S("line", { x1: 70, y1: 250, x2: 420, y2: 250, stroke: C.gray, "stroke-width": 2 }, g);
      dot(g, 150, 250, 7, C.blue); TX(g, 150, 282, "h", { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      arrow(g, 150, 244, 265, 244, C.orange); TX(g, 208, 228, "r", { "font-size": 17, fill: C.orange });
      dot(g, 320, 250, 7, C.teal); TX(g, 320, 282, "t", { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      arrow(g, 270, 268, 315, 268, C.red); TX(g, 293, 296, "|h+r-t|", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      TX(g, 70, 150, "TransE:  t = h + r", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 70, 176, "translation on a real line", { "font-size": 14, fill: C.dim });
      /* right: unit circle */
      ring(g, 690, 245, 95, C.gray);
      var ph = pt(690, 245, 95, 0.9), ptq = pt(690, 245, 95, -0.5);
      arc(g, 690, 245, 95, 0.9, -0.5, C.orange);
      dot(g, ph[0], ph[1], 7, C.blue); TX(g, ph[0] + 10, ph[1] - 8, "h", { "font-size": 17, fill: C.ink });
      dot(g, ptq[0], ptq[1], 7, C.teal); TX(g, ptq[0] + 8, ptq[1] + 22, "t", { "font-size": 17, fill: C.ink });
      TX(g, 620, 120, "RotatE:  t = h o r", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 620, 146, "rotation on the unit circle", { "font-size": 14, fill: C.dim });
      TX(g, 70, 350, "Symmetric relation  ->  r = -1 (half-turn, does it twice and you are back)", { "font-size": 15, fill: C.sub });
      TX(g, 70, 376, "TransE would need r = 0 for symmetry: every entity would collapse to one point.", { "font-size": 15, fill: C.red });
      ctr.set(["+ r", "h o r", "1"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 3 — k dials ================= */
  step(
    "Entities are k-dimensional complex vectors; a relation holds one unit-modulus rotation per coordinate. Applying it turns each coordinate's phase independently - the relation can never change an entity's magnitude.",
    "Each relation is a bank of k phase dials: t_i = h_i * e^(i*theta_r,i)",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 220, c: C.blue, label: "coordinates k" },
        { x: 480, c: C.teal, label: "modulus of r_i" },
        { x: 740, c: C.orange, label: "what r changes" }
      ]);
      var cxs = [200, 480, 760], angles = [[0.6, -0.4], [1.8, 0.7], [2.6, 1.4]], names = ["theta_r,1", "theta_r,2", "theta_r,3"], i;
      for (i = 0; i < 3; i++) {
        ring(g, cxs[i], 200, 72, C.gray);
        var a1 = angles[i][0], a2 = angles[i][1];
        var p1 = pt(cxs[i], 200, 72, a1), p2 = pt(cxs[i], 200, 72, a2);
        arc(g, cxs[i], 200, 72, a1, a2, C.orange);
        dot(g, p1[0], p1[1], 6, C.blue);
        dot(g, p2[0], p2[1], 6, C.teal);
        TX(g, cxs[i], 300, names[i], { "font-size": 16, "text-anchor": "middle", fill: C.orange });
        TX(g, cxs[i], 326, "h_i  ->  t_i", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 200, 108, "coordinate 1", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 108, "coordinate 2", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 760, 108, "coordinate 3", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 368, "Rotation only turns phase - magnitudes |h_i| and |t_i| stay equal along the path.", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      ctr.set(["125-1000", "1", "phase"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 4 — patterns = phase arithmetic ================= */
  step(
    "All three relation patterns become one-line phase facts: symmetry forces r = +/-1, inversion flips the sign of every angle, composition adds them. Figure 2 of the paper shows learned phases landing exactly on these values.",
    "Symmetry, inversion and composition are arithmetic on phases - no separate machinery",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 190, c: C.teal, label: "symmetry" },
        { x: 480, c: C.purple, label: "inversion" },
        { x: 770, c: C.orange, label: "composition" }
      ]);
      var cxs = [190, 480, 770], i;
      for (i = 0; i < 3; i++) ring(g, cxs[i], 195, 62, C.gray);
      /* symmetry: half-turn */
      var h1 = pt(cxs[0], 195, 62, 0.5), t1 = pt(cxs[0], 195, 62, 0.5 + Math.PI);
      arc(g, cxs[0], 195, 62, 0.5, 0.5 + Math.PI, C.teal);
      dot(g, h1[0], h1[1], 6, C.blue); dot(g, t1[0], t1[1], 6, C.teal);
      TX(g, cxs[0], 290, "r = -1", { "font-size": 16, "text-anchor": "middle", fill: C.teal });
      TX(g, cxs[0], 314, "phases 0 or pi", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* inversion: conjugate */
      var h2 = pt(cxs[1], 195, 62, 0.7), t2 = pt(cxs[1], 195, 62, -0.7);
      dot(g, h2[0], h2[1], 6, C.blue); dot(g, t2[0], t2[1], 6, C.purple);
      S("line", { x1: cxs[1] - 70, y1: 195, x2: cxs[1] + 70, y2: 195, stroke: C.line }, g);
      TX(g, cxs[1], 290, "r2 = conj(r1)", { "font-size": 16, "text-anchor": "middle", fill: C.purple });
      TX(g, cxs[1], 314, "angles flip: -theta", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* composition: angles add */
      arc(g, cxs[2], 195, 62, 0.2, 1.4, C.orange);
      arc(g, cxs[2], 195, 48, 1.4, 2.6, C.red);
      var h3 = pt(cxs[2], 195, 62, 0.2), t3 = pt(cxs[2], 195, 62, 2.6);
      dot(g, h3[0], h3[1], 6, C.blue); dot(g, t3[0], t3[1], 6, C.red);
      TX(g, cxs[2], 290, "r3 = r1 o r2", { "font-size": 16, "text-anchor": "middle", fill: C.orange });
      TX(g, cxs[2], 314, "angles add: t1 + t2", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* mini learned histogram: spikes at 0, pi, 2pi */
      var hs = [34, 30, 34], hxs = [330, 470, 610], labs = ["0", "pi", "2pi"];
      TX(g, 60, 356, "learned phases of", { "font-size": 14, fill: C.dim });
      TX(g, 60, 376, "similar_to (WN18):", { "font-size": 14, fill: C.dim });
      for (i = 0; i < 3; i++) {
        hbar(g, hxs[i], 388 - hs[i], 10, hs[i], C.teal);
        TX(g, hxs[i] + 5, 401, labs[i], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      ctr.set(["0, pi", "-theta", "t1 + t2"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 5 — margin loss + hard negatives ================= */
  step(
    "Training corrupts triples and enforces a margin: the true triple's rotation distance must sit below gamma, negatives above. Self-adversarial sampling weights each negative by a softmax of its own score, so triples that currently fool the model get the most gradient.",
    "No generator network (unlike KBGAN): the embedding model itself grades its own negatives",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "true triple" },
        { x: 480, c: C.red, label: "negatives" },
        { x: 760, c: C.orange, label: "weights" }
      ]);
      /* number line */
      S("line", { x1: 80, y1: 210, x2: 460, y2: 210, stroke: C.gray, "stroke-width": 2 }, g);
      S("rect", { x: 80, y: 196, width: 180, height: 28, fill: "rgba(45,212,167,0.12)" }, g);
      S("line", { x1: 260, y1: 186, x2: 260, y2: 234, stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 260, 176, "gamma", { "font-size": 17, "text-anchor": "middle", fill: C.orange });
      dot(g, 150, 210, 7, C.teal); TX(g, 150, 252, "d(h,r,t)", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      TX(g, 150, 274, "inside: good", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var nx = [320, 380, 440];
      for (var i = 0; i < 3; i++) {
        dot(g, nx[i], 210, 7, C.red);
        TX(g, nx[i], 252, "d'", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      }
      TX(g, 380, 274, "outside: pushed away", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 80, 320, "loss:  -log s(gamma - d)  -  sum  p_i * log s(d_i' - gamma)", { "font-size": 16, fill: C.sub });
      /* softmax weights */
      var ws = [0.12, 0.30, 0.58], wl = ["easy", "tricky", "hard"], i2;
      for (i2 = 0; i2 < 3; i2++) {
        var bx = 580 + i2 * 110, bh = ws[i2] * 260;
        hbar(g, bx, 330 - bh, 64, bh, i2 === 2 ? C.orange : C.gray);
        TX(g, bx + 32, 352, wl[i2], { "font-size": 14, "text-anchor": "middle", fill: C.dim });
        TX(g, bx + 32, 330 - bh - 10, ws[i2].toFixed(2), { "font-size": 14, "text-anchor": "middle", fill: i2 === 2 ? C.orange : C.sub });
      }
      TX(g, 580, 130, "p = softmax(alpha * score)", { "font-size": 16, fill: C.ink });
      TX(g, 580, 156, "of the sampled negatives", { "font-size": 14, fill: C.dim });
      ctr.set(["d < gamma", "d' > gamma", "hard > easy"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 6 — headline ================= */
  step(
    "RotatE posts the best MRR on all four benchmarks - 0.797 on FB15k, 0.949 on WN18, 0.338 on FB15k-237, 0.476 on WN18RR - and on the composition-designed Countries benchmark it infers multi-hop chains where baselines stall.",
    "FB15k-237 MRR 0.338 (best) and Countries S3 AUC-PR 0.95 (best) - rotation wins",
    function (g) {
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "FB15k-237 MRR" },
        { x: 500, c: C.orange, label: "WN18RR MRR" },
        { x: 800, c: C.blue, label: "benchmarks won" }
      ]);
      /* left: FB15k-237 MRR bars */
      var rows = [["ComplEx", 0.247], ["TransE", 0.294], ["ConvE", 0.325], ["pRotatE", 0.328], ["RotatE", 0.338]];
      TX(g, 60, 118, "FB15k-237 MRR", { "font-size": 16, "font-weight": 700, fill: C.ink });
      for (var i = 0; i < 5; i++) {
        var y = 140 + i * 46, v = rows[i][1], ours = rows[i][0] === "RotatE";
        TX(g, 60, y + 20, rows[i][0], { "font-size": 15, fill: ours ? C.ink : C.sub });
        hbar(g, 170, y, (v - 0.20) * 1900, 26, ours ? C.teal : C.gray);
        TX(g, 178 + (v - 0.20) * 1900, y + 19, v.toFixed(3), { "font-size": 15, "font-weight": ours ? 800 : 400, fill: ours ? C.teal : C.sub });
      }
      TX(g, 60, 385, "pRotatE fixes entity moduli; the free moduli matter for composition.", { "font-size": 14, fill: C.dim });
      /* right: WN18RR MRR bars */
      var rows2 = [["TransE", 0.226], ["DistMult", 0.43], ["ConvE", 0.43], ["pRotatE", 0.462], ["RotatE", 0.476]];
      TX(g, 560, 118, "WN18RR MRR", { "font-size": 16, "font-weight": 700, fill: C.ink });
      for (var j = 0; j < 5; j++) {
        var y2 = 140 + j * 46, v2 = rows2[j][1], ours2 = rows2[j][0] === "RotatE";
        TX(g, 560, y2 + 20, rows2[j][0], { "font-size": 15, fill: ours2 ? C.ink : C.sub });
        hbar(g, 660, y2, (v2 - 0.15) * 600, 26, ours2 ? C.teal : C.gray);
        TX(g, 668 + (v2 - 0.15) * 600, y2 + 19, v2.toFixed(3), { "font-size": 15, "font-weight": ours2 ? 800 : 400, fill: ours2 ? C.teal : C.sub });
      }
      TX(g, 560, 385, "Countries S3: RotatE 0.95 vs 0.52 DistMult (AUC-PR).", { "font-size": 14, fill: C.dim });
      ctr.set(["0.338", "0.476", "4 / 4"]);
      return { update: function () {} };
    }
  );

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
    TX(svg, 40, 54, "ROTATE: RELATIONS AS ROTATIONS IN COMPLEX SPACE", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "From translation to rotation: one score function that models symmetry, inversion and composition", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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