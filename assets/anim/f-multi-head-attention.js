/* Multi-head & self vs cross attention — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-cosine-similarity.js.
 * Usage: <script src="assets/anim/f-multi-head-attention.js"></script>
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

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

  /* ============ scene 1 — split the model dim into heads ============ */
  step("One input, several heads: each head gets its own slice of the dimensions and its own Q, K, V weights.",
    "d_model = 4  →  h = 2 heads of d_k = 2  →  concat  →  W_O  →  output",
    function (g) {
      TX(g, 60, 145, "input X  (3 tokens × 4 dims)", { "font-size": 15, fill: C.dim });
      var toks = [["t1", "[1, 0, 1, 0]"], ["t2", "[0, 1, 0, 1]"], ["t3", "[0.5, −0.5, 1, 1]"]];
      var chips = [], i;
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: 160 + i * 38, width: 215, height: 30, rx: 7, fill: "#131a22", stroke: C.grey }, cg);
        TX(cg, 72, 181 + i * 38, toks[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(cg, 104, 181 + i * 38, toks[i][1], { "font-size": 14, fill: C.sub });
        chips.push(cg);
      }
      function headBox(y, color, name, dims) {
        var hg = S("g", { opacity: 0 }, g);
        S("rect", { x: 350, y: y, width: 235, height: 88, rx: 10, fill: "#101820", stroke: color, "stroke-width": 2 }, hg);
        TX(hg, 366, y + 27, name + "  ·  dims " + dims, { "font-size": 16, "font-weight": 800, fill: color });
        TX(hg, 366, y + 51, "own W_Q, W_K, W_V", { "font-size": 14, fill: C.sub });
        TX(hg, 366, y + 74, "softmax(QKᵀ/√2) · V", { "font-size": 14, fill: C.ink });
        return hg;
      }
      var h1 = headBox(152, C.teal, "head 1", "0–1");
      var h2 = headBox(268, C.orange, "head 2", "2–3");
      var aIn1 = makeArrow(g, C.grey, 2), aIn2 = makeArrow(g, C.grey, 2);
      var aC1 = makeArrow(g, C.teal, 2), aC2 = makeArrow(g, C.orange, 2);
      var cc = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 222, width: 118, height: 64, rx: 10, fill: "#101820", stroke: C.grey, "stroke-width": 2 }, cc);
      TX(cc, 699, 250, "Concat", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(cc, 699, 272, "3 × 4", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var aW = makeArrow(g, C.grey, 2);
      var wo = S("g", { opacity: 0 }, g);
      S("rect", { x: 792, y: 222, width: 88, height: 64, rx: 10, fill: "#101820", stroke: C.purple, "stroke-width": 2 }, wo);
      TX(wo, 836, 250, "W_O", { "font-size": 17, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(wo, 836, 272, "mix heads", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var outTx = TX(g, 836, 320, "output: 3 × 4", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "heads (h)" },
        { x: 480, c: C.orange, label: "dims per head" },
        { x: 780, c: C.purple, label: "output width" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) chips[i2].setAttribute("opacity", clamp(e * 4 - i2 * 0.5, 0, 1));
          var p1 = clamp(e * 2.6 - 0.9, 0, 1), p2 = clamp(e * 2.6 - 1.1, 0, 1);
          aIn1.set(277, 181, 277 + 68 * p1, 181 + 15 * p1);
          aIn2.set(277, 219, 277 + 68 * p2, 219 + 91 * p2);
          h1.setAttribute("opacity", ap(e, 0.35));
          h2.setAttribute("opacity", ap(e, 0.45));
          var p3 = clamp((e - 0.55) * 4, 0, 1);
          aC1.set(587, 196, 587 + 49 * p3, 196 + 46 * p3);
          aC2.set(587, 312, 587 + 49 * p3, 312 - 44 * p3);
          cc.setAttribute("opacity", ap(e, 0.55));
          var p4 = clamp((e - 0.68) * 4, 0, 1);
          aW.set(760, 254, 760 + 30 * p4, 254);
          wo.setAttribute("opacity", ap(e, 0.65));
          outTx.setAttribute("opacity", ap(e, 0.78));
          ctr.set([e > 0.5 ? "2" : "…", e > 0.7 ? "2" : "…", e > 0.9 ? "4" : "…"]);
        }
      };
    });

  /* ============ scene 2 — two heads, two different attention maps ============ */
  step("Same input, different subspaces: head 1 locks onto t1, head 2 splits its weight evenly across t1 and t3.",
    "softmax weights for query t1 — head 1: [0.46, 0.22, 0.32]    head 2: [0.40, 0.20, 0.40]",
    function (g) {
      var H1 = [[0.46, 0.22, 0.32], [0.27, 0.54, 0.19], [0.40, 0.20, 0.40]];
      var H2 = [[0.40, 0.20, 0.40], [0.20, 0.40, 0.40], [0.25, 0.25, 0.50]];
      var names = ["t1", "t2", "t3"];
      function grid(gx, gy, data, color, title) {
        TX(g, gx + 102, gy - 34, title, { "font-size": 17, "font-weight": 800, fill: color, "text-anchor": "middle" });
        var r, c, cells = [];
        for (c = 0; c < 3; c++) {
          TX(g, gx + c * 70 + 32, gy - 10, names[c], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        }
        for (r = 0; r < 3; r++) {
          TX(g, gx - 12, gy + r * 50 + 27, names[r], {
            "font-size": 14, "font-weight": r === 0 ? 800 : 400,
            fill: r === 0 ? color : C.dim, "text-anchor": "end"
          });
          for (c = 0; c < 3; c++) {
            var cg = S("g", { opacity: 0 }, g);
            var x = gx + c * 70, y = gy + r * 50;
            S("rect", { x: x, y: y, width: 64, height: 42, rx: 6, fill: "#131a22", stroke: C.line }, cg);
            S("rect", { x: x, y: y, width: 64, height: 42, rx: 6, fill: color, opacity: clamp(0.1 + data[r][c] * 1.3, 0, 0.8) }, cg);
            TX(cg, x + 32, y + 27, data[r][c].toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
            if (r === 0) S("rect", { x: x, y: y, width: 64, height: 42, rx: 6, fill: "none", stroke: color, "stroke-width": 2.5 }, cg);
            cells.push(cg);
          }
        }
        return cells;
      }
      var c1 = grid(150, 190, H1, C.teal, "head 1 — dims 0–1");
      var c2 = grid(600, 190, H2, C.orange, "head 2 — dims 2–3");
      var mid = S("g", { opacity: 0 }, g);
      TX(mid, 477, 238, "same input X", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(mid, 477, 264, "different slices", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(mid, 477, 296, "→ different maps", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var note = TX(g, 477, 380, "rows = query token · columns = key token · each row sums to 1", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "head 1 → t1" },
        { x: 480, c: C.orange, label: "head 2 → t1" },
        { x: 780, c: C.ink, label: "row sum" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 9; i++) {
            c1[i].setAttribute("opacity", ap(e, i * 0.06));
            c2[i].setAttribute("opacity", ap(e, 0.1 + i * 0.06));
          }
          mid.setAttribute("opacity", ap(e, 0.6));
          note.setAttribute("opacity", ap(e, 0.8));
          ctr.set([e > 0.7 ? "0.46" : "…", e > 0.85 ? "0.40" : "…", e > 0.95 ? "1.00" : "…"]);
        }
      };
    });

  /* ============ scene 3 — self vs cross attention ============ */
  step("Self-attention reads a sequence against itself; cross-attention lets the decoder query the encoder.",
    "self: Q = K = V = X      cross: Q from the decoder, K and V from the encoder",
    function (g) {
      /* ---- left panel: self-attention ---- */
      TX(g, 250, 140, "self-attention", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var toks = ["t1", "t2", "t3"], i;
      var sChips = [];
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var cx = 130 + i * 120;
        S("rect", { x: cx - 46, y: 168, width: 92, height: 34, rx: 8, fill: "#101820", stroke: C.teal, "stroke-width": 1.5 }, cg);
        TX(cg, cx, 191, toks[i], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        sChips.push(cg);
      }
      var sArrows = [];
      for (i = 0; i < 3; i++) sArrows.push(makeArrow(g, C.grey, 2));
      var sBar = S("g", { opacity: 0 }, g);
      S("rect", { x: 85, y: 258, width: 330, height: 40, rx: 9, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, sBar);
      TX(sBar, 250, 284, "Q = K = V = X", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var sNote = TX(g, 250, 336, "every token attends to every token", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });

      /* ---- right panel: cross-attention ---- */
      TX(g, 710, 140, "cross-attention", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      var dec = ["y1", "y2", "y3"], enc = ["x1", "x2", "x3"];
      var dChips = [], eChips = [];
      for (i = 0; i < 3; i++) {
        var dcx = 590 + i * 120;
        var dg = S("g", { opacity: 0 }, g);
        S("rect", { x: dcx - 46, y: 168, width: 92, height: 34, rx: 8, fill: "#101820", stroke: C.blue, "stroke-width": 1.5 }, dg);
        TX(dg, dcx, 191, dec[i], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        dChips.push(dg);
        var eg = S("g", { opacity: 0 }, g);
        S("rect", { x: dcx - 46, y: 330, width: 92, height: 34, rx: 8, fill: "#101820", stroke: C.teal, "stroke-width": 1.5 }, eg);
        TX(eg, dcx, 353, enc[i], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        eChips.push(eg);
      }
      TX(g, 908, 160, "decoder", { "font-size": 13, fill: C.blue, "text-anchor": "end" });
      TX(g, 908, 322, "encoder", { "font-size": 13, fill: C.teal, "text-anchor": "end" });
      var dArrows = [], cArrows = [];
      for (i = 0; i < 3; i++) { dArrows.push(makeArrow(g, C.grey, 2)); cArrows.push(makeArrow(g, C.blue, 2)); }
      var cBar = S("g", { opacity: 0 }, g);
      S("rect", { x: 545, y: 240, width: 330, height: 36, rx: 9, fill: "#101820", stroke: C.blue, "stroke-width": 2 }, cBar);
      TX(cBar, 710, 263, "queries Q  (from decoder)", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var eNote = TX(g, 710, 392, "keys K, values V  (from encoder)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bNote = TX(g, 250, 392, "same Attention(Q, K, V) — only the sources change", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "sequences — self" },
        { x: 480, c: C.blue, label: "sequences — cross" },
        { x: 780, c: C.ink, label: "formula" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            sChips[i2].setAttribute("opacity", ap(e, i2 * 0.08));
            dChips[i2].setAttribute("opacity", ap(e, i2 * 0.08));
          }
          var pa = clamp(e * 2.2, 0, 1);
          for (i2 = 0; i2 < 3; i2++) {
            var cx = 130 + i2 * 120;
            sArrows[i2].set(cx, 204, cx, 204 + 50 * pa);
          }
          sBar.setAttribute("opacity", ap(e, 0.4));
          sNote.setAttribute("opacity", ap(e, 0.62));
          var pb = clamp(e * 2.2 - 0.2, 0, 1);
          for (i2 = 0; i2 < 3; i2++) {
            var dcx = 590 + i2 * 120;
            dArrows[i2].set(dcx, 204, dcx, 204 + 32 * pb);
          }
          cBar.setAttribute("opacity", ap(e, 0.45));
          var pc = clamp(e * 2.2 - 0.5, 0, 1);
          for (i2 = 0; i2 < 3; i2++) {
            var ecx = 590 + i2 * 120;
            cArrows[i2].set(ecx, 278, ecx, 278 + 48 * pc);
            eChips[i2].setAttribute("opacity", ap(e, 0.66));
          }
          eNote.setAttribute("opacity", ap(e, 0.78));
          bNote.setAttribute("opacity", ap(e, 0.85));
          ctr.set([e > 0.6 ? "1" : "…", e > 0.8 ? "2" : "…", e > 0.95 ? "same" : "…"]);
        }
      };
    });

  /* ============ scene 4 — the full recipe for one row ============ */
  step("The whole recipe for one row of head 1: dot-product scores, scale by √d_k, softmax to weights summing to 1.",
    "scores [1.00, 0.00, 0.50]  →  ÷√2  →  [0.71, 0.00, 0.35]  →  softmax  →  [0.46, 0.22, 0.32]",
    function (g) {
      var colX = [380, 500, 620], names = ["t1", "t2", "t3"], i;
      TX(g, 120, 124, "query: t1", { "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, 250, 154, "weights over keys", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      for (i = 0; i < 3; i++) {
        TX(g, colX[i], 154, names[i], { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      }
      var rowY = [204, 268, 332];
      var rowLab = ["scores  q·k", "scaled  ÷√2", "softmax"];
      var rowVal = [[1.00, 0.00, 0.50], [0.71, 0.00, 0.35], [0.46, 0.22, 0.32]];
      var rowCol = [C.sub, C.orange, C.teal];
      var labs = [], vals = [], r, c;
      for (r = 0; r < 3; r++) {
        labs.push(TX(g, 250, rowY[r], rowLab[r], {
          "font-size": 15, "font-weight": r === 2 ? 800 : 400,
          fill: r === 2 ? C.teal : C.sub, "text-anchor": "end", opacity: 0
        }));
        for (c = 0; c < 3; c++) {
          vals.push(TX(g, colX[c], rowY[r], rowVal[r][c].toFixed(2), {
            "font-size": r === 2 ? 20 : 19, "font-weight": 700,
            fill: rowCol[r], "text-anchor": "middle", opacity: 0
          }));
        }
      }
      var d1 = TX(g, 300, 240, "↓", { "font-size": 17, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var d2 = TX(g, 300, 304, "↓", { "font-size": 17, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bars = [];
      for (c = 0; c < 3; c++) {
        bars.push(S("rect", { x: colX[c], y: 346, width: 0, height: 8, rx: 4, fill: C.teal }, g));
      }
      var sumTx = TX(g, 500, 386, "0.46 + 0.22 + 0.32 = 1.00", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* right panel: head 1's slice */
      var rp = [
        TX(g, 665, 132, "head 1's 2-dim slice", { "font-size": 16, "font-weight": 800, fill: C.teal, opacity: 0 }),
        TX(g, 665, 164, "q(t1) = [1, 0]", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 665, 192, "k = [1, 0], [0, 1], [0.5, −0.5]", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 665, 220, "q·k = 1.00, 0.00, 0.50", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 665, 248, "÷ √2  →  0.71, 0.00, 0.35", { "font-size": 14, fill: C.sub, opacity: 0 })
      ];
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "top weight" },
        { x: 480, c: C.ink, label: "on key" },
        { x: 780, c: C.sub, label: "row sum" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, r2, c2;
          for (r2 = 0; r2 < 3; r2++) {
            labs[r2].setAttribute("opacity", ap(e, r2 * 0.22));
            for (c2 = 0; c2 < 3; c2++) {
              vals[r2 * 3 + c2].setAttribute("opacity", ap(e, r2 * 0.22 + 0.05));
            }
          }
          d1.setAttribute("opacity", ap(e, 0.35));
          d2.setAttribute("opacity", ap(e, 0.5));
          var pb = ap(e, 0.62);
          for (c2 = 0; c2 < 3; c2++) {
            var w = rowVal[2][c2] * 160 * pb;
            bars[c2].setAttribute("width", w);
            bars[c2].setAttribute("x", colX[c2] - w / 2);
          }
          sumTx.setAttribute("opacity", ap(e, 0.75));
          for (i2 = 0; i2 < rp.length; i2++) rp[i2].setAttribute("opacity", ap(e, 0.15 + i2 * 0.12));
          ctr.set([e > 0.85 ? "0.46" : "…", e > 0.9 ? "t1" : "…", e > 0.95 ? "1.00" : "…"]);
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
    TX(svg, 40, 54, "Multi-head attention: several lenses at once", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same formula, different lenses: split dims into heads, attend, concatenate, project.", { "font-size": 17, fill: C.sub });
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