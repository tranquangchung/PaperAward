/* E(n) Equivariant Graph Neural Networks (ICML 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/egnn-icml2021.js"></script>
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

  /* ---------- palette (same dark card as the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", node: "#8fbc8f"
  };

  /* ---------- the verified toy configuration (two particles, 2-D) ----------
   * x_i = (0,0), x_j = (3,4)  →  d² = 25, d = 5
   * invented gate φ_x = −0.3, C = 1:
   *   x_i' = x_i + C (x_i − x_j) φ_x = (0,0) + (−3,−4)·(−0.3) = (0.9, 1.2)
   *   new d² = (0−0.9)² + (0−1.2)² … wait: x_i' − x_j = (0.9−3, 1.2−4) = (−2.1,−2.8), d² = 4.41+7.84 = 12.25, d = 3.5
   * 90° rotation R(x,y) = (−y,x): x_j → (−4,3), x_i' → (−1.2,0.9); all d² unchanged.
   */
  var TOY = {
    xi: [0, 0], xj: [3, 4], phi: -0.3, Cc: 1,
    get xi2() { return [this.xi[0] + this.Cc * (this.xi[0] - this.xj[0]) * this.phi,
                        this.xi[1] + this.Cc * (this.xi[1] - this.xj[1]) * this.phi]; }
  };
  function rot90(p) { return [-p[1], p[0]]; }
  function d2(a, b) { var dx = a[0] - b[0], dy = a[1] - b[1]; return dx * dx + dy * dy; }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* small graph-node drawing helper: circle + label */
  function node(g, x, y, label, fill, r) {
    r = r || 17;
    var c = S("circle", { cx: x, cy: y, r: r, fill: fill || C.node, stroke: "#1c2530", "stroke-width": 2 }, g);
    c._pwaLabel = TX(g, x, y + 5, label, { "font-size": 14, "font-weight": 700, fill: "#12212a", "text-anchor": "middle" });
    return c;
  }
  function arrow(g, x1, y1, x2, y2, color, w, dash) {
    var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 2.5, fill: "none" };
    if (dash) a["stroke-dasharray"] = dash;
    var ln = S("line", a, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    S("path", {
      d: "M" + x2 + " " + y2 +
        " L" + (x2 - L * Math.cos(ang - 0.42)) + " " + (y2 - L * Math.sin(ang - 0.42)) +
        " L" + (x2 - L * Math.cos(ang + 0.42)) + " " + (y2 - L * Math.sin(ang + 0.42)) + " Z",
      fill: color, stroke: "none"
    }, g);
    return ln;
  }

  /* ============ scene 1 — the symmetry trap ============ */
  step("A featureless cycle graph hides a symmetry trap.",
    "identical node features → every node embeds to the same point → the decoder cannot see the edges",
    function (g) {
      /* left: 4-node cycle graph */
      var cx = 150, cy = 250, R = 85, i;
      var pos = [];
      for (i = 0; i < 4; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 2;
        pos.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
      }
      for (i = 0; i < 4; i++) {
        var p = pos[i], q = pos[(i + 1) % 4];
        S("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: C.sub, "stroke-width": 2 }, g);
      }
      for (i = 0; i < 4; i++) node(g, pos[i][0], pos[i][1], "x" + (i + 1));
      TX(g, cx, 375, "4-node cycle graph", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      TX(g, cx, 397, "no features attached", { "text-anchor": "middle", "font-size": 14, fill: C.dim });

      /* middle: encoder → identical embeddings */
      S("path", { d: "M268 210 L268 290 L330 272 L330 228 Z", fill: "#1a232e", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 299, 255, "q", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.sub });
      arrow(g, 245, 250, 262, 250, C.dim, 2);
      var dots = [];
      for (i = 0; i < 4; i++) dots.push(S("circle", { cx: 400, cy: 250, r: 7, fill: C.orange }, g));
      TX(g, 400, 320, "embeddings", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      var eqTx = TX(g, 400, 348, "", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.red });

      /* right: decoder recovers a WRONG fully-connected graph */
      arrow(g, 430, 250, 470, 250, C.dim, 2);
      S("path", { d: "M470 215 L470 285 L532 268 L532 232 Z", fill: "#1a232e", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 501, 255, "g", { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.sub });
      var rcx = 640, rcy = 250, RR = 78, j;
      var rpos = [];
      for (i = 0; i < 4; i++) {
        var b = -Math.PI / 2 + i * Math.PI / 2;
        rpos.push([rcx + RR * Math.cos(b), rcy + RR * Math.sin(b)]);
      }
      var wrong = [];
      for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) {
        wrong.push(S("line", {
          x1: rpos[i][0], y1: rpos[i][1], x2: rpos[j][0], y2: rpos[j][1],
          stroke: C.red, "stroke-width": 1.8, "stroke-dasharray": "5 5", opacity: 0
        }, g));
      }
      for (i = 0; i < 4; i++) node(g, rpos[i][0], rpos[i][1], "x" + (i + 1));
      TX(g, rcx, 368, "decoder says: all 6 edges?", { "text-anchor": "middle", "font-size": 15, fill: C.red });
      TX(g, rcx, 390, "(truth: only the 4 cycle edges)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });

      /* fix: noise */
      var fixTx = TX(g, 780, 250, "", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 780, 276, "add noise h⁰ ~ N(0, σ·I)", { "font-size": 14, fill: C.dim });
      TX(g, 780, 296, "→ symmetry breaks,", { "font-size": 14, fill: C.dim });
      TX(g, 780, 316, "edges recover (F1 .999)", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            dots[i].setAttribute("cx", lerp(370 + i * 16, 400, e));
          }
          eqTx.textContent = e > 0.85 ? "4 nodes → 1 point" : "";
          var wOp = clamp((e - 0.5) * 2.4, 0, 1) * 0.9;
          for (i = 0; i < wrong.length; i++) wrong[i].setAttribute("opacity", wOp);
          fixTx.textContent = e > 0.9 ? "fix: noise" : "";
        }
      };
    });

  /* ============ scene 2 — one EGCL layer ============ */
  step("One EGCL layer: invariant distances in, relative directions out.",
    "m_ij = φ_e(h_i, h_j, ‖x_i − x_j‖², a_ij)  ·  x_i ← x_i + C Σ_{j≠i} (x_i − x_j)·φ_x(m_ij),  C = 1/(M−1)",
    function (g) {
      var iX = 140, jX = 360, y0 = 210;
      node(g, iX, y0, "i");
      node(g, jX, y0, "j");
      S("line", { x1: iX + 17, y1: y0, x2: jX - 17, y2: y0, stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, (iX + jX) / 2, y0 - 14, "‖x_i − x_j‖² = 25  (invariant!)",
        { "text-anchor": "middle", "font-size": 15, fill: C.orange });
      TX(g, iX, y0 + 42, "h_i", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      TX(g, jX, y0 + 42, "h_j, a_ij", { "text-anchor": "middle", "font-size": 15, fill: C.dim });

      /* message packet travels i→j→i */
      var pkt = S("circle", { cx: iX, cy: y0 - 30, r: 8, fill: C.blue }, g);
      TX(g, 250, 130, "message  m_ij = φ_e(h_i, h_j, d², a_ij)",
        { "text-anchor": "middle", "font-size": 16, fill: C.blue, "font-weight": 700 });

      /* gate box */
      S("rect", { x: 470, y: 150, width: 150, height: 56, rx: 10, fill: "#1a232e", stroke: C.line }, g);
      TX(g, 545, 176, "φ_x(m_ij)", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.sub });
      TX(g, 545, 198, "scalar gate", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      arrow(g, 400, 195, 462, 182, C.dim, 2);
      var gateTx = TX(g, 660, 185, "", { "font-size": 17, "font-weight": 700, fill: C.teal });

      /* update: node i slides along (x_i − x_j) */
      var moving = node(g, iX, y0 + 150, "i");
      S("circle", { cx: iX, cy: y0 + 150, r: 17, fill: "none", stroke: C.dim, "stroke-dasharray": "4 4", "stroke-width": 1.5 }, g);
      node(g, jX, y0 + 150, "j");
      S("line", { x1: iX + 17, y1: y0 + 150, x2: jX - 17, y2: y0 + 150, stroke: C.line, "stroke-width": 1.5 }, g);
      arrow(g, iX + 30, y0 + 126, iX + 74, y0 + 126, C.teal, 3);
      TX(g, 250, y0 + 205, "x_i ← x_i + C·(x_i − x_j)·φ_x(m_ij)",
        { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      TX(g, 700, y0 + 136, "only scalar type-0 features", { "font-size": 14, fill: C.dim });
      TX(g, 700, y0 + 156, "and vector type-1 directions:", { "font-size": 14, fill: C.dim });
      TX(g, 700, y0 + 176, "no expensive higher-order tensors", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t), i;
          pkt.setAttribute("cx", lerp(iX, jX, clamp(e * 2, 0, 1)));
          pkt.setAttribute("cy", y0 - 30);
          if (e > 0.5) pkt.setAttribute("cx", lerp(jX, 500, clamp((e - 0.5) * 2, 0, 1)));
          gateTx.textContent = e > 0.55 ? "→ −0.3 (toy)" : "";
          var dx = 34 * clamp((e - 0.6) / 0.4, 0, 1);
          moving.setAttribute("cx", iX + dx);
          moving._pwaLabel.setAttribute("x", iX + dx);
        }
      };
    });

  /* ============ scene 3 — verified toy update ============ */
  step("Toy update, verified by hand: distance 5 becomes 3.5.",
    "x_i = (0,0), x_j = (3,4): d² = 25. With φ_x = −0.3 (made-up gate) and C = 1: x_i → (0.9, 1.2), d² = 12.25",
    function (g) {
      var ox = 250, oy = 400, sc = 58;
      function P(p) { return [ox + sc * p[0], oy - sc * p[1]]; }
      /* axes */
      S("line", { x1: ox - 60, y1: oy, x2: ox + 300, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy + 40, x2: ox, y2: oy - 260, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, ox + 296, oy + 22, "x", { "font-size": 14, fill: C.dim });
      TX(g, ox - 22, oy - 250, "y", { "font-size": 14, fill: C.dim });

      var xi = P(TOY.xi), xj = P(TOY.xj), xi2 = P(TOY.xi2);
      /* trail + moving node */
      var trail = S("line", { x1: xi[0], y1: xi[1], x2: xi[0], y2: xi[1], stroke: C.teal, "stroke-width": 3 }, g);
      var mv = node(g, xi[0], xi[1], "i", C.teal);
      node(g, xj[0], xj[1], "j", C.orange);
      var link = S("line", { x1: xi[0], y1: xi[1], x2: xj[0], y2: xj[1], stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      TX(g, xj[0] + 26, xj[1] - 6, "x_j = (3, 4)", { "font-size": 15, fill: C.orange });
      var dTx = TX(g, (xi[0] + xj[0]) / 2 + 22, (xi[1] + xj[1]) / 2, "d = 5", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var lab2 = TX(g, xi2[0] - 130, xi2[1] + 6, "x_i → (0.9, 1.2)", { "font-size": 15, fill: C.teal, opacity: 0 });

      /* counters */
      var big1 = TX(g, 700, 220, "25", { "font-size": 52, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 700, 250, "d² before", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var big2 = TX(g, 850, 220, "25", { "font-size": 52, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 850, 250, "d² after", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      var big3 = TX(g, 775, 350, "5 → 5", { "font-size": 30, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      TX(g, 775, 378, "distance d", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      TX(g, 775, 430, "φ_x = −0.3 is a made-up gate —", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(g, 775, 450, "only the arithmetic is from the rules", { "font-size": 13, "text-anchor": "middle", fill: C.dim });

      return {
        update: function (t) {
          var e = ease(clamp((t - 0.15) / 0.7, 0, 1)), i;
          var cx = lerp(xi[0], xi2[0], e), cy = lerp(xi[1], xi2[1], e);
          mv.setAttribute("cx", cx); mv.setAttribute("cy", cy);
          mv._pwaLabel.setAttribute("x", cx); mv._pwaLabel.setAttribute("y", cy + 5);
          trail.setAttribute("x2", cx); trail.setAttribute("y2", cy);
          link.setAttribute("x1", cx); link.setAttribute("y1", cy);
          var cur = Math.sqrt(d2([lerp(0, 0.9, e), lerp(0, 1.2, e)], TOY.xj));
          big2.textContent = (cur * cur).toFixed(2);
          big3.textContent = "5 → " + cur.toFixed(1);
          dTx.textContent = e > 0.8 ? "d = 3.5" : "d = 5";
          lab2.setAttribute("opacity", e > 0.85 ? 1 : 0);
        }
      };
    });

  /* ============ scene 4 — rotation equivariance check ============ */
  step("Equivariance check: rotate the world 90°, watch the answer rotate with it.",
    "R(x, y) = (−y, x):  x_i' (0.9, 1.2) → (−1.2, 0.9),  x_j (3, 4) → (−4, 3),  d² = 12.25 before and after",
    function (g) {
      var ox = 460, oy = 320, sc = 45;
      /* both points share polar angle because (0.9,1.2) = 0.3·(3,4) */
      var rj = 5 * sc, ri = 1.5 * sc, th0 = Math.atan2(4, 3);
      function pos(r, th) { return [ox + r * Math.cos(th), oy - r * Math.sin(th)]; }
      var p0i = pos(ri, th0), p0j = pos(rj, th0);

      /* ghosts = configuration before rotation */
      var gh = S("g", { opacity: 0.22 }, g);
      S("circle", { cx: p0i[0], cy: p0i[1], r: 17, fill: C.teal }, gh);
      S("circle", { cx: p0j[0], cy: p0j[1], r: 17, fill: C.orange }, gh);
      S("line", { x1: p0i[0], y1: p0i[1], x2: p0j[0], y2: p0j[1], stroke: C.sub, "stroke-dasharray": "5 5" }, gh);
      TX(gh, p0i[0] + 24, p0i[1] + 6, "before: (0.9, 1.2)", { "font-size": 14, fill: C.sub });
      TX(gh, p0j[0] - 10, p0j[1] - 26, "before: (3, 4)", { "font-size": 14, "text-anchor": "end", fill: C.sub });

      /* live pair */
      var link = S("line", { x1: p0i[0], y1: p0i[1], x2: p0j[0], y2: p0j[1], stroke: C.sub, "stroke-width": 1.5 }, g);
      var li = node(g, p0i[0], p0i[1], "i", C.teal);
      var lj = node(g, p0j[0], p0j[1], "j", C.orange);
      var liTx = TX(g, p0i[0] + 24, p0i[1] + 6, "", { "font-size": 14, fill: C.teal });
      var ljTx = TX(g, p0j[0] + 24, p0j[1] + 6, "", { "font-size": 14, fill: C.orange });

      TX(g, 60, 132, "Rotate every coordinate 90°:", { "font-size": 18, fill: C.sub });
      TX(g, 60, 166, "R(x, y) = (−y, x)", { "font-size": 26, "font-weight": 800, fill: C.orange });
      TX(g, 60, 430, "An equivariant network rotates its predictions", { "font-size": 15, fill: C.dim });
      TX(g, 60, 450, "exactly the same way — no augmentation,", { "font-size": 15, fill: C.dim });
      TX(g, 60, 470, "no retraining, geometry preserved.", { "font-size": 15, fill: C.dim });

      /* right panel */
      TX(g, 700, 150, "after the 90° rotation:", { "font-size": 16, fill: C.sub });
      TX(g, 700, 182, "x_i'  (0.9, 1.2) → (−1.2, 0.9)", { "font-size": 16, fill: C.ink });
      TX(g, 700, 210, "x_j    (3, 4)    → (−4, 3)", { "font-size": 16, fill: C.ink });
      var keep = TX(g, 700, 268, "d² = 12.25", { "font-size": 34, "font-weight": 800, fill: C.teal });
      TX(g, 700, 296, "d = 3.5 — unchanged", { "font-size": 16, fill: C.sub });
      TX(g, 700, 348, "Distances are invariant, so the", { "font-size": 13, fill: C.dim });
      TX(g, 700, 366, "inputs never change — only the", { "font-size": 13, fill: C.dim });
      TX(g, 700, 384, "output coordinates rotate. That", { "font-size": 13, fill: C.dim });
      TX(g, 700, 402, "is E(n)-equivariance.", { "font-size": 13, fill: C.dim });

      return {
        update: function (t) {
          var e = ease(t);
          var th = th0 + (Math.PI / 2) * e;
          var pi = pos(ri, th), pj = pos(rj, th);
          li.setAttribute("cx", pi[0]); li.setAttribute("cy", pi[1]);
          lj.setAttribute("cx", pj[0]); lj.setAttribute("cy", pj[1]);
          li._pwaLabel.setAttribute("x", pi[0]); li._pwaLabel.setAttribute("y", pi[1] + 5);
          lj._pwaLabel.setAttribute("x", pj[0]); lj._pwaLabel.setAttribute("y", pj[1] + 5);
          link.setAttribute("x1", pi[0]); link.setAttribute("y1", pi[1]);
          link.setAttribute("x2", pj[0]); link.setAttribute("y2", pj[1]);
          liTx.setAttribute("x", pi[0] + 24); liTx.setAttribute("y", pi[1] + 6);
          ljTx.setAttribute("x", pj[0] + 24); ljTx.setAttribute("y", pj[1] + 6);
          if (e > 0.9) {
            liTx.textContent = "(−1.2, 0.9)";
            ljTx.textContent = "(−4, 3)";
          } else {
            liTx.textContent = ""; ljTx.textContent = "";
          }
        }
      };
    });

  /* ============ scene 5 — headline ============ */
  step("Headline: equivariance that costs less than the alternatives.",
    "Table 2 (N-body): EGNN MSE .0071 (SE(3)-Tr .0244) at .0062 s/step vs .1346 s — about 20× cheaper",
    function (g) {
      var rows = [
        ["Linear", 0.0819, C.dim],
        ["SE(3)-Transformer", 0.0244, C.red],
        ["TFN", 0.0155, C.dim],
        ["GNN", 0.0107, C.dim],
        ["Radial Field", 0.0104, C.dim],
        ["EGNN", 0.0071, C.teal]
      ];
      var x0 = 230, wMax = 280, vmax = 0.0819, y0 = 150, dy = 46;
      TX(g, 60, 118, "N-body test — MSE (Table 2, lower is better)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * dy;
        TX(g, x0 - 12, y + 5, rows[i][0], { "font-size": 15, "text-anchor": "end", fill: rows[i][2] === C.dim ? C.sub : rows[i][2], "font-weight": rows[i][2] === C.teal ? 700 : 400 });
        var b = S("rect", { x: x0, y: y - 11, width: 0, height: 22, rx: 5, fill: rows[i][2] }, g);
        var v = TX(g, x0 + 8, y + 5, "", { "font-size": 14, fill: C.sub });
        bars.push({ b: b, v: v, val: rows[i][1] });
      }
      /* forward-time panel */
      TX(g, 620, 118, "Forward time per step (s)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var tRows = [["SE(3)-Transformer", 0.1346, C.red], ["EGNN", 0.0062, C.teal]];
      var tx0 = 760, twMax = 100, tMax = 0.1346, tbars = [];
      for (i = 0; i < tRows.length; i++) {
        var ty = y0 + 40 + i * 70;
        TX(g, tx0 - 12, ty + 5, tRows[i][0], { "font-size": 14, "text-anchor": "end", fill: tRows[i][2] });
        var tb = S("rect", { x: tx0, y: ty - 11, width: 0, height: 22, rx: 5, fill: tRows[i][2] }, g);
        var tv = TX(g, tx0 + 8, ty + 5, "", { "font-size": 14, fill: C.sub });
        tbars.push({ b: tb, v: tv, val: tRows[i][1] });
      }
      var punch = TX(g, 620, 340, "", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(g, 60, 440, "3.4× lower MSE than SE(3)-Transformer,", { "font-size": 15, fill: C.sub });
      TX(g, 60, 460, "with a plain MLP-based layer —", { "font-size": 15, fill: C.sub });
      TX(g, 60, 480, "at ≈1/20 of its forward time.", { "font-size": 15, fill: C.sub });

      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < bars.length; i++) {
            var w = wMax * (bars[i].val / vmax) * clamp(e * 1.6 - i * 0.09, 0, 1);
            bars[i].b.setAttribute("width", w);
            bars[i].v.setAttribute("x", x0 + w + 8);
            bars[i].v.textContent = e * 1.6 - i * 0.09 > 0.25 ? bars[i].val.toFixed(4) : "";
          }
          for (i = 0; i < tbars.length; i++) {
            var tw = twMax * (tbars[i].val / tMax) * clamp(e * 1.6 - 0.3 - i * 0.15, 0, 1);
            tbars[i].b.setAttribute("width", tw);
            tbars[i].v.setAttribute("x", tx0 + tw + 8);
            tbars[i].v.textContent = e * 1.6 - 0.3 - i * 0.15 > 0.25 ? tbars[i].val.toFixed(4) : "";
          }
          punch.textContent = e > 0.75 ? "≈20× faster" : "";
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
    TX(svg, 40, 54, "How EGNN keeps geometry honest", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "E(n)-equivariant message passing: squared distances in, relative directions out — for molecules.",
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