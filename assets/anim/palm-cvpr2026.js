/* Adversarial Discriminative Domain Adaptation (CVPR 2017)
 * — Tzeng, Hoffman, Saenko, Darrell. UC Berkeley / TTIC.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adda-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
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
  /* ================= Scene 1: the long-horizon problem ================= */
  step("One sentence, six subtasks. Baselines cannot tell which stage they are in - so they stall.",
    "real-world six-subtask task: average length completed over 20 rollouts", function (g) {
      var pl = panel(g, 40, 112, 560, 360, { title: "One instruction, six subtasks" });
      var pr = panel(g, 620, 112, 300, 360, { title: "Why policies stall" });
      var q1 = TX(pl, 70, 160, "\"Put the pineapple on the white plate, the grape", { "font-size": 13, fill: C.sub });
      var q2 = TX(pl, 70, 178, "on the white bowl, and the orange on the blue bowl.\"", { "font-size": 13, fill: C.sub });
      var chips = ["1 pick pineapple", "2 onto white plate", "3 pick grape", "4 onto white bowl", "5 pick orange", "6 onto blue bowl"];
      var chipEls = chips.map(function (s, i) {
        var cx = 70 + (i % 3) * 172, cy = 200 + Math.floor(i / 3) * 46;
        var cp = S("g", { opacity: 0 }, pl);
        S("rect", { x: cx, y: cy, width: 160, height: 34, rx: 8, fill: "#1a2430", stroke: C.line }, cp);
        TX(cp, cx + 12, cy + 22, s, { "font-size": 12.5, fill: C.ink });
        return cp;
      });
      var frames = S("g", { opacity: 0 }, pl);
      for (var f = 0; f < 3; f++) {
        var fx = 84 + f * 120;
        S("rect", { x: fx, y: 316, width: 96, height: 64, rx: 8, fill: "#101820", stroke: C.line }, frames);
        S("circle", { cx: fx + 48, cy: 348, r: 9, fill: C.teal, opacity: 0.75 }, frames);
        S("ellipse", { cx: fx + 48, cy: 366, rx: 20, ry: 5, fill: "none", stroke: C.dim }, frames);
      }
      TX(frames, 440, 336, "same pixels,", { "font-size": 13, fill: C.sub });
      TX(frames, 440, 354, "different stage", { "font-size": 13, fill: C.red });
      TX(frames, 440, 372, "mid-subtask?", { "font-size": 13, fill: C.dim });
      var bl = [["OpenVLA", 0.95, C.dim], ["Octo", 0.65, C.dim]];
      var bars = bl.map(function (b, i) {
        var by = 190 + i * 56;
        var grp = S("g", { opacity: 0 }, pr);
        TX(grp, 650, by, b[0], { "font-size": 13, fill: C.sub });
        S("rect", { x: 650, y: by + 8, width: 240, height: 14, rx: 4, fill: "#1a2430" }, grp);
        var bar = S("rect", { x: 650, y: by + 8, width: 1, height: 14, rx: 4, fill: b[2] }, grp);
        var val = TX(grp, 650 + 240, by + 20, b[1].toFixed(2), { "font-size": 13, fill: C.ink, "text-anchor": "end" });
        return { grp: grp, bar: bar, val: val, w: b[1] / 6 * 240 };
      });
      TX(pr, 650, 158, "AvgLen completed (of 6):", { "font-size": 13, fill: C.dim });
      var pal = S("g", { opacity: 0 }, pr);
      S("rect", { x: 650, y: 306, width: 240, height: 14, rx: 4, fill: "#1a2430" }, pal);
      var pbar = S("rect", { x: 650, y: 306, width: 1, height: 14, rx: 4, fill: C.teal }, pal);
      TX(pal, 650, 298, "PALM", { "font-size": 13, "font-weight": 700, fill: C.teal });
      var pval = TX(pal, 890, 318, "", { "font-size": 13, fill: C.teal, "text-anchor": "end" });
      TX(pr, 650, 356, "no progress state:", { "font-size": 13, fill: C.dim });
      TX(pr, 650, 374, "stale actions, skipped steps,", { "font-size": 13, fill: C.dim });
      TX(pr, 650, 392, "compounding errors down the chain", { "font-size": 13, fill: C.dim });
      return {
        update: function (e) {
          q1.setAttribute("opacity", clamp(e / 0.08, 0, 1));
          q2.setAttribute("opacity", clamp((e - 0.05) / 0.08, 0, 1));
          chipEls.forEach(function (cp, i) { cp.setAttribute("opacity", clamp((e - 0.1 - 0.06 * i) / 0.08, 0, 1)); });
          frames.setAttribute("opacity", clamp((e - 0.52) / 0.1, 0, 1));
          bars.forEach(function (b, i) {
            var k = clamp((e - 0.62 - 0.1 * i) / 0.12, 0, 1);
            b.grp.setAttribute("opacity", k);
            b.bar.setAttribute("width", Math.max(1, b.w * ease(k)));
            b.val.setAttribute("opacity", k > 0.9 ? 1 : 0);
          });
          var pk = clamp((e - 0.85) / 0.12, 0, 1);
          pal.setAttribute("opacity", pk);
          pbar.setAttribute("width", Math.max(1, 3.05 / 6 * 240 * ease(pk)));
          pval.textContent = (3.05 * ease(pk)).toFixed(2);
        }
      };
    });

  /* ================= Scene 2: architecture ================= */
  step("PALM: frozen encoders feed one causal backbone; two query sets read from a shared context.",
    "affordance heads exist only during training - deployment is one backbone pass plus the decoder", function (g) {
      var pl = panel(g, 40, 112, 880, 360, { title: "One backbone, two query sets" });
      function box(x, y, w, h, lines, col, dash) {
        var grp = S("g", { opacity: 0 }, pl);
        S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "#1a2430", stroke: col || C.line,
          "stroke-width": 1.5, "stroke-dasharray": dash ? "5 4" : "none" }, grp);
        lines.forEach(function (L, i) {
          TX(grp, x + w / 2, y + (lines.length > 1 ? 20 + i * 17 : h / 2 + 5), L,
            { "font-size": i === 0 ? 13 : 11.5, "font-weight": i === 0 ? 700 : 400,
              "text-anchor": "middle", fill: i === 0 ? C.ink : C.sub });
        });
        return grp;
      }
      var e1 = box(70, 150, 160, 50, ["CLIP text", "instruction l"]);
      var e2 = box(70, 230, 160, 50, ["MAE + Resampler", "image observation"]);
      var e3 = box(70, 310, 160, 50, ["MLP", "robot state"]);
      var bb = box(300, 200, 170, 120, ["GPT-2-style", "backbone", "unidirectional attention"], C.blue);
      var aq = box(545, 150, 175, 50, ["affordance queries", "predict the future"], C.teal);
      var hd = box(545, 218, 175, 66, ["4 heads - train only", "global · local", "spatial · dynamic"], C.orange, true);
      var lat = box(752, 152, 148, 46, ["affordance latent", "at time t+n"], C.teal);
      var pq = box(545, 330, 175, 50, ["action-progress queries"], C.teal);
      var dit = box(762, 330, 128, 50, ["DiT decoder", "denoising"], C.blue);
      var out = S("g", { opacity: 0 }, pl);
      TX(out, 826, 420, "actions + progress", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(out, 826, 438, "chunk, n steps", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var a1 = sarr(pl, 230, 175, 300, 230, C.dim, 2);
      var a2 = sarr(pl, 230, 255, 300, 258, C.dim, 2);
      var a3 = sarr(pl, 230, 335, 300, 290, C.dim, 2);
      var a4 = sarr(pl, 470, 230, 545, 180, C.teal, 2);
      var a5 = sarr(pl, 470, 290, 545, 350, C.teal, 2);
      var a6 = sarr(pl, 632, 200, 632, 218, C.orange, 2);
      var a7 = sarr(pl, 720, 175, 752, 175, C.teal, 2);
      var a8 = sarr(pl, 826, 198, 826, 330, C.teal, 2);
      var a9 = sarr(pl, 720, 355, 762, 355, C.blue, 2);
      var a10 = sarr(pl, 826, 380, 826, 402, C.teal, 2);
      var arrows = [a1, a2, a3, a4, a5, a6, a7, a8, a9, a10];
      return {
        update: function (e) {
          [[e1, 0.0], [e2, 0.05], [e3, 0.1], [bb, 0.18]].forEach(function (p) {
            p[0].setAttribute("opacity", clamp((e - p[1]) / 0.1, 0, 1));
          });
          [a1, a2, a3].forEach(function (a, i) { a.grow(clamp((e - 0.22 - 0.03 * i) / 0.08, 0, 1)); });
          aq.setAttribute("opacity", clamp((e - 0.32) / 0.08, 0, 1));
          hd.setAttribute("opacity", clamp((e - 0.4) / 0.08, 0, 1));
          a4.grow(clamp((e - 0.3) / 0.08, 0, 1));
          a6.grow(clamp((e - 0.42) / 0.06, 0, 1));
          lat.setAttribute("opacity", clamp((e - 0.5) / 0.08, 0, 1));
          a7.grow(clamp((e - 0.52) / 0.06, 0, 1));
          pq.setAttribute("opacity", clamp((e - 0.6) / 0.08, 0, 1));
          a5.grow(clamp((e - 0.58) / 0.08, 0, 1));
          a8.grow(clamp((e - 0.64) / 0.08, 0, 1));
          dit.setAttribute("opacity", clamp((e - 0.72) / 0.08, 0, 1));
          a9.grow(clamp((e - 0.76) / 0.06, 0, 1));
          out.setAttribute("opacity", clamp((e - 0.82) / 0.08, 0, 1));
          a10.grow(clamp((e - 0.84) / 0.06, 0, 1));
        }
      };
    });

  /* ================= Scene 3: four affordance types ================= */
  step("During training, four heads force the latent to mean something: masks, contact, placement, motion.",
    "targets are manufactured by frozen foundation models - no human annotation needed", function (g) {
      var p1 = panel(g, 40, 112, 430, 168, { title: "Global - what matters" });
      var p2 = panel(g, 490, 112, 430, 168, { title: "Local - where to touch" });
      var p3 = panel(g, 40, 296, 430, 168, { title: "Spatial - where to place" });
      var p4 = panel(g, 490, 296, 430, 168, { title: "Dynamic - how things move" });
      function sceneBase(p, x, y) {
        S("rect", { x: x, y: y, width: 380, height: 96, rx: 8, fill: "#101820", stroke: C.line }, p);
      }
      sceneBase(p1, 70, 156);
      var mask = S("path", { d: "M 100 232 Q 100 176 150 172 L 260 168 Q 316 170 320 210 Q 318 234 268 236 Z",
        fill: C.teal, opacity: 0 }, p1);
      S("rect", { x: 130, y: 186, width: 34, height: 40, rx: 8, fill: C.orange, opacity: 0.85 }, p1);
      S("ellipse", { cx: 250, cy: 222, rx: 52, ry: 12, fill: "#22303e", stroke: C.dim }, p1);
      TX(p1, 330, 180, "mask:", { "font-size": 12, fill: C.sub });
      TX(p1, 330, 196, "objects +", { "font-size": 12, fill: C.sub });
      TX(p1, 330, 212, "goals", { "font-size": 12, fill: C.sub });
      sceneBase(p2, 520, 156);
      S("circle", { cx: 660, cy: 204, r: 16, fill: C.blue, opacity: 0.85 }, p2);
      var hot = S("circle", { cx: 660, cy: 186, r: 7, fill: C.red, opacity: 0 }, p2);
      var hot2 = S("circle", { cx: 660, cy: 186, r: 14, fill: "none", stroke: C.red, opacity: 0 }, p2);
      TX(p2, 720, 180, "contact", { "font-size": 12, fill: C.sub });
      TX(p2, 720, 196, "heatmap at", { "font-size": 12, fill: C.sub });
      TX(p2, 720, 212, "the stem end", { "font-size": 12, fill: C.sub });
      sceneBase(p3, 70, 340);
      S("ellipse", { cx: 320, cy: 404, rx: 44, ry: 12, fill: "#22303e", stroke: C.dim }, p3);
      var dots = [[250, 380], [300, 372], [352, 388]].map(function (d) {
        return S("circle", { cx: d[0], cy: d[1], r: 4, fill: C.orange, opacity: 0 }, p3);
      });
      var tgt = S("circle", { cx: 322, cy: 402, r: 6, fill: C.teal, opacity: 0 }, p3);
      TX(p3, 90, 372, "placement", { "font-size": 12, fill: C.sub });
      TX(p3, 90, 388, "candidates", { "font-size": 12, fill: C.sub });
      TX(p3, 90, 404, "set-matched", { "font-size": 12, fill: C.dim });
      sceneBase(p4, 520, 340);
      var mot = S("path", { d: "M 560 416 C 620 416 660 380 740 372", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, p4);
      S("circle", { cx: 560, cy: 416, r: 8, fill: C.orange, opacity: 0.85 }, p4);
      var mob = S("circle", { cx: 740, cy: 372, r: 8, fill: C.orange, opacity: 0 }, p4);
      var grid = S("g", { opacity: 0 }, p4);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) {
        S("circle", { cx: 548 + c * 44, cy: 366 + r * 26, r: 1.6, fill: C.dim }, grid);
      }
      TX(p4, 800, 372, "CoTracker", { "font-size": 12, fill: C.sub });
      TX(p4, 800, 388, "grid tracks", { "font-size": 12, fill: C.sub });
      var strip = TX(g, 480, 486, "auto-labels: Grounding-DINO+SAM · GLOVER++ · SpatialVLM+RoboPoint · CoTracker",
        { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (e) {
          var k1 = clamp(e / 0.15, 0, 1), k2 = clamp((e - 0.25) / 0.15, 0, 1),
              k3 = clamp((e - 0.5) / 0.15, 0, 1), k4 = clamp((e - 0.75) / 0.15, 0, 1);
          mask.setAttribute("opacity", 0.28 * ease(k1));
          hot.setAttribute("opacity", ease(k2));
          hot2.setAttribute("opacity", 0.6 * ease(k2));
          hot2.setAttribute("r", 8 + 8 * ease(k2));
          dots.forEach(function (d, i) { d.setAttribute("opacity", clamp((k3 - 0.1 * i) / 0.3, 0, 1)); });
          tgt.setAttribute("opacity", ease(k3));
          mot.setAttribute("opacity", ease(k4));
          mot.setAttribute("stroke-dasharray", "6 5");
          mob.setAttribute("opacity", ease(k4));
          grid.setAttribute("opacity", 0.8 * ease(k4));
          strip.setAttribute("opacity", clamp((e - 0.9) / 0.08, 0, 1));
        }
      };
    });  /* ================= Scene 4: the progress scalar ================= */
  step("A scalar in [0,1] says how done the current subtask is - and where the next one starts.",
    "predicted progress re-tracks after a mid-subtask disturbance: the subtask is not done", function (g) {
      var pl = panel(g, 40, 112, 560, 360, { title: "Progress across subtasks" });
      var pr = panel(g, 620, 112, 300, 360, { title: "How it is used" });
      S("line", { x1: 90, y1: 420, x2: 570, y2: 420, stroke: C.dim }, pl);
      S("line", { x1: 90, y1: 420, x2: 90, y2: 160, stroke: C.dim }, pl);
      TX(pl, 78, 424, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(pl, 78, 186, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var segs = [["pineapple", 90, 270], ["grape", 280, 460], ["orange", 470, 565]];
      segs.forEach(function (s) {
        TX(pl, (s[1] + s[2]) / 2, 442, s[0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      });
      var pts = [[90, 420], [270, 190], [280, 420], [350, 280], [372, 340], [398, 268], [455, 188], [470, 420], [560, 300]];
      var d = "M" + pts[0][0] + " " + pts[0][1];
      pts.slice(1).forEach(function (p) { d += " L" + p[0] + " " + p[1]; });
      var curve = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3 }, pl);
      var len = 900;
      curve.setAttribute("stroke-dasharray", "" + len);
      var dip = S("g", { opacity: 0 }, pl);
      S("line", { x1: 372, y1: 340, x2: 372, y2: 150, stroke: C.red, "stroke-dasharray": "4 4" }, dip);
      TX(dip, 380, 160, "grape relocated", { "font-size": 12, fill: C.red });
      TX(dip, 380, 176, "progress dips, then re-tracks", { "font-size": 11.5, fill: C.sub });
      var trans = S("g", { opacity: 0 }, pl);
      [280, 470].forEach(function (x) {
        S("line", { x1: x, y1: 420, x2: x, y2: 170, stroke: C.line }, trans);
      });
      TX(trans, 272, 330, "next", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      TX(trans, 272, 344, "subtask", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var bullets = [
        "stage embedding built from",
        "the affordance latent",
        "",
        "removes phase ambiguity:",
        "similar frames, different stage",
        "",
        "p complete -> next subtask's",
        "actions take over",
        "",
        "no separate planner,",
        "no hierarchical controller"
      ];
      var bEls = bullets.map(function (b, i) {
        return TX(pr, 650, 170 + i * 24, b, { "font-size": 13.5, fill: b === "" ? C.sub : (i < 2 ? C.ink : C.sub), opacity: 0 });
      });
      return {
        update: function (e) {
          var k = clamp(e / 0.55, 0, 1);
          curve.setAttribute("stroke-dashoffset", "" + (len * (1 - ease(k))));
          trans.setAttribute("opacity", clamp((e - 0.2) / 0.1, 0, 1));
          dip.setAttribute("opacity", clamp((e - 0.45) / 0.1, 0, 1));
          bEls.forEach(function (b, i) { b.setAttribute("opacity", clamp((e - 0.55 - 0.02 * i) / 0.06, 0, 1)); });
        }
      };
    });

  /* ================= Scene 5: joint diffusion decoding ================= */
  step("One diffusion pass denoises actions and progress together - neither can drift from the other.",
    "the four affordance heads are dropped at inference; only the latent conditions the decoder", function (g) {
      var pl = panel(g, 40, 112, 430, 360, { title: "The objective" });
      var eq = eqLine(pl, 70, 190, [
        { t: "L" }, { t: "DiT", m: "sub" }, { t: " = E‖ε − ε" }, { t: "θ", m: "sub" },
        { t: "(ỹ | l, o, s, F, t" }, { t: "d", m: "sub" }, { t: ")‖²" }
      ], { "font-size": 17 });
      var lines = [
        [70, 240, "one vector y holds the action chunk", C.ink],
        [70, 262, "and the progress values together", C.ink],
        [70, 296, "conditioned on instruction, image,", C.sub],
        [70, 314, "state, and the affordance latent F", C.sub],
        [70, 348, "noise it with a cumulative schedule,", C.sub],
        [70, 366, "predict the injected noise", C.sub]
      ].map(function (L) { return TX(pl, L[0], L[1], L[2], { "font-size": 13.5, fill: L[3] }); });
      var chip = S("g", { opacity: 0 }, pl);
      S("rect", { x: 70, y: 396, width: 300, height: 40, rx: 9, fill: "#12241f", stroke: C.teal }, chip);
      TX(chip, 220, 421, "heads removed at inference", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var pr = panel(g, 490, 112, 430, 360, { title: "Denoising the chunk" });
      var rows = [];
      for (var r = 0; r < 5; r++) {
        var y0 = 170 + r * 52;
        var grp = S("g", {}, pr);
        var ln = S("path", { d: "", fill: "none", stroke: r < 4 ? C.blue : C.teal, "stroke-width": 2.5 }, grp);
        rows.push({ ln: ln, y0: y0, seed: r });
      }
      TX(pr, 520, 150, "noisy", { "font-size": 12, fill: C.dim });
      TX(pr, 850, 150, "clean actions + progress", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var jit = [];
      for (var s = 0; s < 40; s++) jit.push(Math.sin(s * 12.9898 + 4.1) * 0.5 + Math.sin(s * 78.233) * 0.5);
      return {
        update: function (e) {
          eq.setAttribute("opacity", clamp(e / 0.12, 0, 1));
          chip.setAttribute("opacity", clamp((e - 0.75) / 0.1, 0, 1));
          var k = ease(clamp((e - 0.1) / 0.7, 0, 1));
          rows.forEach(function (row, ri) {
            var d = "";
            for (var i = 0; i < 24; i++) {
              var x = 530 + i * 14;
              var base = row.y0 + Math.sin(i * 0.5 + ri) * 6;
              var n = jit[(ri * 24 + i) % 40] * 16 * (1 - k);
              d += (i === 0 ? "M" : " L") + x + " " + (base + n).toFixed(1);
            }
            row.ln.setAttribute("d", d);
          });
        }
      };
    });

  /* ================= Scene 6: headline results ================= */
  step("Foresight plus progress pays off everywhere it was tested - simulation and the real robot.",
    "CALVIN AvgLen · LIBERO-LONG success · real-world AvgLen under disturbance", function (g) {
      function barsPanel(x, title, rows, scale, fmt) {
        var p = panel(g, x, 112, 280, 360, { title: title });
        return rows.map(function (r, i) {
          var by = 180 + i * 78;
          var grp = S("g", { opacity: 0 }, p);
          TX(grp, x + 22, by, r[0], { "font-size": 13, fill: r[2] ? C.teal : C.sub, "font-weight": r[2] ? 700 : 400 });
          S("rect", { x: x + 22, y: by + 8, width: 236, height: 16, rx: 5, fill: "#1a2430" }, grp);
          var bar = S("rect", { x: x + 22, y: by + 8, width: 1, height: 16, rx: 5, fill: r[2] ? C.teal : C.dim }, grp);
          var val = TX(grp, x + 258, by, fmt(r[1]), { "font-size": 13, "font-weight": r[2] ? 700 : 400, fill: r[2] ? C.teal : C.ink, "text-anchor": "end" });
          return { grp: grp, bar: bar, val: val, w: r[1] / scale * 236 };
        });
      }
      var b1 = barsPanel(40, "CALVIN AvgLen (of 5)", [["OpenVLA", 3.27], ["Seer", 3.98], ["PALM", 4.48, true]], 5, function (v) { return v.toFixed(2); });
      var b2 = barsPanel(340, "LIBERO-LONG success", [["CoT-VLA", 69.0], ["PALM", 91.8, true]], 100, function (v) { return v.toFixed(1) + "%"; });
      var b3 = barsPanel(640, "Real-world AvgLen (of 6)", [["Octo", 0.65], ["OpenVLA", 0.95], ["PALM", 3.05, true]], 6, function (v) { return v.toFixed(2); });
      var all = b1.concat(b2, b3);
      var big = TX(g, 480, 486, "five-task CALVIN chains: 82.0% success vs 64.3% for Seer", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          all.forEach(function (b, i) {
            var k = clamp((e - 0.05 - 0.05 * i) / 0.2, 0, 1);
            b.grp.setAttribute("opacity", k);
            b.bar.setAttribute("width", Math.max(1, b.w * ease(k)));
            b.val.setAttribute("opacity", k > 0.9 ? 1 : 0);
          });
          big.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "PALM: Foresight + Progress for Long-Horizon Manipulation", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Liu et al. - UPenn · UIUC · Oxford · MIT · CVPR 2026 - affordance foresight + progress in one VLA", { "font-size": 14, fill: C.sub });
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
