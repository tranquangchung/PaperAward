/* Cosine similarity (dot product & cosine) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-cosine-similarity.js"></script>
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }
  /* arc between two math angles (radians, y-up) around (ox,oy) */
  function arcPath(ox, oy, r, a1, a2) {
    var x1 = ox + r * Math.cos(a1), y1 = oy - r * Math.sin(a1);
    var x2 = ox + r * Math.cos(a2), y2 = oy - r * Math.sin(a2);
    var large = Math.abs(a2 - a1) > Math.PI ? 1 : 0;
    var sweep = a2 > a1 ? 0 : 1;
    return "M" + x1 + " " + y1 + " A" + r + " " + r + " 0 " + large + " " + sweep + " " + x2 + " " + y2;
  }

  /* ============ scene 1 — same direction, different length ============ */
  step("b is twice as long as a but points the same way — the cosine is still 1.00.",
    "a = [3, 4], b = [6, 8]:  a·b = 50,  |a|·|b| = 5·10 = 50,  cos = 1.00",
    function (g) {
      var O = { x: 250, y: 330 }, sc = 22;
      var A = { x: O.x + 3 * sc, y: O.y - 4 * sc };   /* [3,4] → (316,242) */
      var B = { x: O.x + 6 * sc, y: O.y - 8 * sc };   /* [6,8] → (382,154) */
      S("line", { x1: 150, y1: O.y, x2: 540, y2: O.y, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: O.x, y1: O.y, x2: O.x, y2: 120, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 548, O.y + 5, "x", { "font-size": 14, fill: C.dim });
      TX(g, O.x - 6, 114, "y", { "font-size": 14, fill: C.dim });
      var arA = makeArrow(g, C.teal, 4), arB = makeArrow(g, C.orange, 4);
      arB.el.setAttribute("stroke-dasharray", "12 7"); /* b lies on a's ray — keep a visible under it */
      var la = TX(g, A.x + 14, A.y - 2, "a = [3, 4]", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var lb = TX(g, B.x + 14, B.y + 2, "b = [6, 8] = 2a", { "font-size": 16, "font-weight": 700, fill: C.orange, opacity: 0 });
      var t1 = TX(g, 590, 176, "a·b = 3·6 + 4·8 = 50", { "font-size": 17, fill: C.sub, opacity: 0 });
      var t2 = TX(g, 590, 208, "‖a‖ = 5,   ‖b‖ = 10", { "font-size": 17, fill: C.sub, opacity: 0 });
      var t3 = TX(g, 590, 252, "cos θ = 50 / (5·10) = 1.00", { "font-size": 22, "font-weight": 800, fill: C.teal, opacity: 0 });
      var t4 = TX(g, 590, 286, "twice as long — same direction", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "cos(a, b)" },
        { x: 480, c: C.orange, label: "a·b" },
        { x: 780, c: C.blue, label: "‖a‖·‖b‖" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var pa = clamp(e * 2.6, 0, 1), pb = clamp(e * 2.6 - 0.6, 0, 1);
          arA.set(O.x, O.y, O.x + (A.x - O.x) * pa, O.y + (A.y - O.y) * pa);
          arB.set(O.x, O.y, O.x + (B.x - O.x) * pb, O.y + (B.y - O.y) * pb);
          la.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          lb.setAttribute("opacity", clamp(e * 3 - 1.1, 0, 1));
          t1.setAttribute("opacity", clamp(e * 2.4 - 0.7, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
          t3.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          t4.setAttribute("opacity", clamp(e * 2.4 - 1.7, 0, 1));
          ctr.set([e > 0.8 ? "1.00" : "…", e > 0.5 ? "50" : "…", e > 0.6 ? "50" : "…"]);
        }
      };
    });

  /* ============ scene 2 — tilt and the score drops ============ */
  step("Tilt a by 16° and the cosine slips to 0.96; turn it a full 90° and nothing is shared.",
    "a vs c = [4, 3]:  cos = 24/25 = 0.96      a vs d = [−4, 3]:  dot = −12 + 12 = 0 → cos = 0.00",
    function (g) {
      var sc = 24;
      function panel(ox, oy, vec, color, title) {
        TX(g, ox + 40, 136, title, { "font-size": 17, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
        var O = { x: ox, y: oy };
        var A = { x: O.x + 3 * sc, y: O.y - 4 * sc };
        var V = { x: O.x + vec[0] * sc, y: O.y - vec[1] * sc };
        var arA = makeArrow(g, C.teal, 4), arV = makeArrow(g, color, 4);
        return { O: O, A: A, V: V, arA: arA, arV: arV };
      }
      var pA = panel(230, 330, [4, 3], C.blue, "tilted a little");
      var pB = panel(690, 330, [-4, 3], C.red, "turned all the way");
      var angA = Math.atan2(4, 3), angC = Math.atan2(3, 4), angD = Math.atan2(3, -4);
      var arcA = S("path", { d: arcPath(pA.O.x, pA.O.y, 70, angC, angA), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var arcB = S("path", { d: arcPath(pB.O.x, pB.O.y, 70, angA, angD), fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 316, 254, "16°", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var degA = g.lastChild;
      TX(g, 676, 234, "90°", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var degB = g.lastChild;
      TX(g, 150, 372, "a vs c = [4, 3]", { "font-size": 16, fill: C.sub, opacity: 0 });
      var labA1 = g.lastChild;
      TX(g, 150, 398, "cos = 24/25 = 0.96", { "font-size": 18, "font-weight": 800, fill: C.blue, opacity: 0 });
      var labA2 = g.lastChild;
      TX(g, 610, 372, "a vs d = [−4, 3]", { "font-size": 16, fill: C.sub, opacity: 0 });
      var labB1 = g.lastChild;
      TX(g, 610, 398, "dot = −12 + 12 = 0  →  cos = 0.00", { "font-size": 18, "font-weight": 800, fill: C.red, opacity: 0 });
      var labB2 = g.lastChild;
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "a vs c" },
        { x: 480, c: C.red, label: "angle a→d" },
        { x: 780, c: C.teal, label: "a vs d" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var pa = clamp(e * 3, 0, 1), pv = clamp(e * 3 - 0.7, 0, 1);
          pA.arA.set(pA.O.x, pA.O.y, pA.O.x + (pA.A.x - pA.O.x) * pa, pA.O.y + (pA.A.y - pA.O.y) * pa);
          pA.arV.set(pA.O.x, pA.O.y, pA.O.x + (pA.V.x - pA.O.x) * pv, pA.O.y + (pA.V.y - pA.O.y) * pv);
          pB.arA.set(pB.O.x, pB.O.y, pB.O.x + (pB.A.x - pB.O.x) * pa, pB.O.y + (pB.A.y - pB.O.y) * pa);
          pB.arV.set(pB.O.x, pB.O.y, pB.O.x + (pB.V.x - pB.O.x) * pv, pB.O.y + (pB.V.y - pB.O.y) * pv);
          var po = clamp(e * 2.4 - 1.2, 0, 1);
          arcA.setAttribute("opacity", po); degA.setAttribute("opacity", po);
          arcB.setAttribute("opacity", po); degB.setAttribute("opacity", po);
          var pl = clamp(e * 2.2 - 1.5, 0, 1);
          labA1.setAttribute("opacity", pl); labA2.setAttribute("opacity", pl);
          labB1.setAttribute("opacity", pl); labB2.setAttribute("opacity", pl);
          ctr.set([e > 0.8 ? "0.96" : "…", e > 0.9 ? "90°" : "…", e > 0.9 ? "0.00" : "…"]);
        }
      };
    });

  /* ============ scene 3 — equal lengths land on one circle ============ */
  step("a, c and d all have length 5, so their tips land on the same circle — only angles differ.",
    "‖a‖ = ‖c‖ = ‖d‖ = 5:  tips on one circle;  cos θ = dot product of the landing points",
    function (g) {
      var O = { x: 300, y: 270 }, R = 100, sc = 20;
      var circle = S("circle", { cx: O.x, cy: O.y, r: R, fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      S("line", { x1: O.x - R - 16, y1: O.y, x2: O.x + R + 16, y2: O.y, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: O.x, y1: O.y - R - 16, x2: O.x, y2: O.y + R + 16, stroke: C.line, "stroke-width": 1 }, g);
      function tip(v) { return { x: O.x + v[0] * sc, y: O.y - v[1] * sc }; }
      var ta = tip([3, 4]), tc = tip([4, 3]), td = tip([-4, 3]);
      var arA = makeArrow(g, C.teal, 4), arC = makeArrow(g, C.blue, 4), arD = makeArrow(g, C.red, 4);
      TX(g, ta.x + 10, ta.y - 8, "â", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, tc.x + 12, tc.y + 2, "ĉ", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, td.x - 24, td.y + 2, "d̂", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(g, O.x, O.y + R + 34, "circle of radius 5", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var t1 = TX(g, 590, 180, "‖a‖ = ‖c‖ = ‖d‖ = 5", { "font-size": 17, fill: C.sub, opacity: 0 });
      var t2 = TX(g, 590, 212, "all tips land on this circle", { "font-size": 17, fill: C.sub, opacity: 0 });
      var t3 = TX(g, 590, 256, "same length → only angle decides", { "font-size": 20, "font-weight": 800, fill: C.ink, opacity: 0 });
      var t4 = TX(g, 590, 290, "a·c = 24 → 0.96      a·d = 0 → 0.00", { "font-size": 16, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "shared length" },
        { x: 480, c: C.blue, label: "a vs c" },
        { x: 780, c: C.red, label: "a vs d" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          circle.setAttribute("stroke-dasharray", String(2 * Math.PI * R));
          circle.setAttribute("stroke-dashoffset", String(2 * Math.PI * R * (1 - clamp(e * 2.2, 0, 1))));
          var pa = clamp(e * 2.6 - 0.3, 0, 1), pc = clamp(e * 2.6 - 0.6, 0, 1), pd = clamp(e * 2.6 - 0.9, 0, 1);
          arA.set(O.x, O.y, O.x + (ta.x - O.x) * pa, O.y + (ta.y - O.y) * pa);
          arC.set(O.x, O.y, O.x + (tc.x - O.x) * pc, O.y + (tc.y - O.y) * pc);
          arD.set(O.x, O.y, O.x + (td.x - O.x) * pd, O.y + (td.y - O.y) * pd);
          t1.setAttribute("opacity", clamp(e * 2.4 - 0.8, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
          t3.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          t4.setAttribute("opacity", clamp(e * 2.4 - 1.7, 0, 1));
          ctr.set([e > 0.6 ? "5" : "…", e > 0.85 ? "0.96" : "…", e > 0.95 ? "0.00" : "…"]);
        }
      };
    });

  /* ============ scene 4 — retrieval: rank documents by cosine ============ */
  step("Embedding search: score every document by its cosine with the query and keep the top ones.",
    "q = [1, 0] vs unit docs:  0.96, 0.71, 0.45, −0.20 — rank by score, top-1 wins",
    function (g) {
      var O = { x: 230, y: 340 }, sc = 130;
      function tip(v) { return { x: O.x + v[0] * sc, y: O.y - v[1] * sc }; }
      var q = tip([1, 0]);
      var docs = [
        { v: [0.96, 0.28], c: C.teal, s: 0.96, name: "doc1" },
        { v: [0.71, 0.704], c: C.orange, s: 0.71, name: "doc2" },
        { v: [0.45, 0.893], c: C.purple, s: 0.45, name: "doc3" },
        { v: [-0.2, 0.98], c: C.red, s: -0.20, name: "doc4" }
      ];
      var arQ = makeArrow(g, C.blue, 4);
      TX(g, q.x + 10, q.y + 5, "q", { "font-size": 16, "font-weight": 700, fill: C.blue });
      var i, arrows = [], labels = [];
      for (i = 0; i < 4; i++) {
        var tp = tip(docs[i].v);
        arrows.push(makeArrow(g, docs[i].c, 3));
        var lx = tp.x + (tp.x >= O.x ? 10 : -10), anch = tp.x >= O.x ? "start" : "end";
        labels.push(TX(g, lx, tp.y - 6, docs[i].name, { "font-size": 14, "font-weight": 700, fill: docs[i].c, "text-anchor": anch }));
      }
      /* score bars on the right */
      var zx = 580, rowY = [170, 215, 260, 305], bh = 22, bars = [], slabs = [], i2;
      S("line", { x1: zx, y1: 150, x2: zx, y2: 330, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, zx, 348, "0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, zx + 300, 348, "1.0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      for (i2 = 0; i2 < 4; i2++) {
        TX(g, 455, rowY[i2] + 16, docs[i2].name, { "font-size": 15, "font-weight": 700, fill: docs[i2].c, "text-anchor": "end" });
        bars.push(S("rect", { x: zx, y: rowY[i2], width: 0, height: bh, rx: 4, fill: docs[i2].c }, g));
        slabs.push(TX(g, 0, rowY[i2] + 16, "", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      }
      var chip = S("g", { opacity: 0 }, g);
      S("rect", { x: zx + 4, y: 144, width: 62, height: 20, rx: 10, fill: C.teal }, chip);
      TX(chip, zx + 35, 158, "top-1", { "font-size": 13, "font-weight": 800, fill: "#04231c", "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "top-1 score" },
        { x: 480, c: C.ink, label: "docs scored" },
        { x: 780, c: C.blue, label: "query q" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), pq = clamp(e * 3, 0, 1), i3;
          arQ.set(O.x, O.y, O.x + (q.x - O.x) * pq, O.y + (q.y - O.y) * pq);
          for (i3 = 0; i3 < 4; i3++) {
            var pd = clamp(e * 2.6 - 0.4 - i3 * 0.35, 0, 1);
            var tp = tip(docs[i3].v);
            arrows[i3].set(O.x, O.y, O.x + (tp.x - O.x) * pd, O.y + (tp.y - O.y) * pd);
            labels[i3].setAttribute("opacity", clamp(pd * 2 - 0.6, 0, 1));
            var w = Math.abs(docs[i3].s) * 300 * pd;
            bars[i3].setAttribute("width", w);
            if (docs[i3].s < 0) bars[i3].setAttribute("x", zx - w);
            slabs[i3].textContent = pd > 0.95 ? (docs[i3].s < 0 ? "−0.20" : docs[i3].s.toFixed(2)) : "";
            slabs[i3].setAttribute("x", docs[i3].s < 0 ? zx - w - 8 : zx + w + 8);
            slabs[i3].setAttribute("text-anchor", docs[i3].s < 0 ? "end" : "start");
          }
          chip.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
          ctr.set([e > 0.85 ? "0.96" : "…", e > 0.7 ? "4" : "…", "[1, 0]"]);
        }
      };
    });

  /* ============ MOUNT ============ */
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
    TX(svg, 40, 54, "Cosine similarity: direction, not length", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cosine = dot product ÷ lengths: 1 same direction, 0 unrelated, −1 opposite.", { "font-size": 17, fill: C.sub });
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