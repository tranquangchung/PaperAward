/* Gated DeltaNet (ICLR 2025, arXiv 2412.06464)
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/gated-delta-net-iclr2025.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - y2 + (y2 - y1));
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* small n x n state-matrix grid; returns cell rects row-major */
  function grid(g, x, y, n, cell, gap, strokeCol) {
    var cells = [], r, c;
    for (r = 0; r < n; r++) {
      for (c = 0; c < n; c++) {
        cells.push(S("rect", {
          x: x + c * (cell + gap), y: y + r * (cell + gap), width: cell, height: cell,
          rx: 3, fill: "#131a22", stroke: strokeCol || C.line, "stroke-width": 1
        }, g));
      }
    }
    return cells;
  }

  /* ============ scene 1 — memory is a key-value matrix ============ */
  step("Scene 1: the recurrent state is a matrix - every token writes an outer product v k^T into it.",
    "Vanilla linear attention: S_t = S_(t-1) + v_t k_t^T - accumulate only, never forget.",
    function (g) {
      TX(g, 480, 130, "One fixed-size memory: S_t in R^(dv x dk)", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var chips = [], arrows = [], i;
      var toks = [["t=1  (k1, v1)", C.teal], ["t=2  (k2, v2)", C.blue], ["t=3  (k3, v3)", C.orange]];
      for (i = 0; i < 3; i++) {
        chips.push(box(g, 70, 168 + i * 84, 180, 56, toks[i][0], toks[i][1], 15));
        arrows.push(arrow(g, 255, 196 + i * 84, 408, 236, toks[i][1]));
      }
      var cells = grid(g, 412, 168, 4, 34, 4);
      var writes = [
        [[0, 1, 5], C.teal],
        [[2, 6, 10], C.blue],
        [[4, 9, 13], C.orange]
      ];
      var qarr = arrow(g, 700, 252, 580, 252, C.sub);
      var qlab = TX(g, 712, 258, "q_t", { "font-size": 16, "font-weight": 700, fill: C.sub, opacity: 0 });
      var oarr = arrow(g, 580, 320, 700, 320, C.teal);
      var olab = TX(g, 712, 326, "o_t = S_t q_t", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var eq = TX(g, 480, 420, "write:   S_t = S_(t-1) + v_t k_t^T", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 452, "Only about dk nearly-orthogonal keys fit - long sequences cause memory collisions.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(g.children[0], ease(clamp(t / 0.1, 0, 1)));
          for (i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.12 - i * 0.14) / 0.1, 0, 1));
            show(chips[i], e);
            show(arrows[i], ease(clamp((t - 0.18 - i * 0.14) / 0.08, 0, 1)));
            var wset = writes[i][0], wc = writes[i][1];
            for (var j = 0; j < wset.length; j++) {
              var cell = cells[wset[j]];
              var ce = ease(clamp((t - 0.22 - i * 0.14 - j * 0.02) / 0.08, 0, 1));
              cell.setAttribute("fill", wc);
              cell.setAttribute("opacity", 0.25 + 0.75 * ce);
            }
          }
          show([qarr, qlab], ease(clamp((t - 0.62) / 0.08, 0, 1)));
          show([oarr, olab], ease(clamp((t - 0.7) / 0.08, 0, 1)));
          show(eq, ease(clamp((t - 0.78) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.88) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — three update rules side by side ============ */
  step("Scene 2: three ways to edit the memory - write, decay, delta - each with one failure mode.",
    "Accumulate-only collides; uniform decay forgets facts you still need; delta overwrites the matched slot.",
    function (g) {
      var panels = [
        { x: 55, name: "WRITE  (linear attention)", col: C.teal,
          eq: "S_t = S_(t-1) + v_t k_t^T",
          desc: "adds every token, never forgets" },
        { x: 355, name: "DECAY  (Mamba2)", col: C.orange,
          eq: "S_t = a_t * S_(t-1) + v_t k_t^T",
          desc: "fades everything at once" },
        { x: 655, name: "DELTA  (DeltaNet)", col: C.blue,
          eq: "S_t = S_(t-1)(I - b k k^T) + b v k^T",
          desc: "regression: overwrite slot k_t" }
      ];
      var i, p, frames = [], titles = [], eqs = [], descs = [], grids = [];
      for (i = 0; i < 3; i++) {
        p = panels[i];
        frames.push(S("rect", { x: p.x, y: 118, width: 250, height: 300, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
        titles.push(TX(g, p.x + 125, 148, p.name, { "font-size": 14.5, "font-weight": 800, fill: p.col, "text-anchor": "middle", opacity: 0 }));
        eqs.push(TX(g, p.x + 125, 176, p.eq, { "font-size": i === 2 ? 11 : 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        grids.push(grid(g, p.x + 75, 196, 4, 22, 3));
        descs.push(TX(g, p.x + 125, 396, p.desc, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var clash = TX(g, 180, 372, "keys overlap -> retrieval fails", { "font-size": 12.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var lost = TX(g, 480, 372, "old facts fade away", { "font-size": 12.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var fixed = TX(g, 780, 372, "only the matched slot changes", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 452, "Write alone cannot prune; decay alone cannot target. The paper combines them.", { "font-size": 14.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var litA = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14];
      var slotC = [2, 6, 10];
      return {
        update: function (t) {
          for (i = 0; i < 3; i++) {
            show([frames[i], titles[i], eqs[i]], ease(clamp((t - 0.02 - i * 0.05) / 0.1, 0, 1)));
            show(descs[i], ease(clamp((t - 0.8) / 0.1, 0, 1)));
            var cells = grids[i], j, cell, e;
            for (j = 0; j < 16; j++) {
              cell = cells[j];
              if (i === 0) {
                e = ease(clamp((t - 0.15 - litA.indexOf(j) * 0.035) / 0.08, 0, 1));
                if (e > 0) { cell.setAttribute("fill", C.teal); cell.setAttribute("opacity", 0.2 + 0.7 * e); }
                else cell.setAttribute("opacity", 1);
              } else if (i === 1) {
                e = ease(clamp((t - 0.15 - j * 0.025) / 0.06, 0, 1));
                var fade = 1 - 0.85 * ease(clamp((t - 0.5) / 0.3, 0, 1));
                if (e > 0) { cell.setAttribute("fill", C.orange); cell.setAttribute("opacity", (0.2 + 0.7 * e) * fade); }
                else cell.setAttribute("opacity", 1);
              } else {
                e = ease(clamp((t - 0.15 - j * 0.025) / 0.06, 0, 1));
                if (e > 0) {
                  var isSlot = slotC.indexOf(j) >= 0;
                  var re = isSlot ? ease(clamp((t - 0.55) / 0.15, 0, 1)) : 0;
                  cell.setAttribute("fill", re > 0.5 ? C.blue : C.teal);
                  cell.setAttribute("opacity", 0.2 + 0.7 * e);
                } else cell.setAttribute("opacity", 1);
              }
            }
          }
          show(clash, ease(clamp((t - 0.68) / 0.08, 0, 1)));
          show(lost, ease(clamp((t - 0.72) / 0.08, 0, 1)));
          show(fixed, ease(clamp((t - 0.76) / 0.08, 0, 1)));
          show(note, ease(clamp((t - 0.88) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the gated delta rule ============ */
  step("Scene 3: the gated delta rule unifies both mechanisms - gate alpha erases, beta steers the edit.",
    "Eq. 10: S_t = S_(t-1) ( a_t (I - b_t k_t k_t^T) ) + b_t v_t k_t^T - one rule, two useful extremes.",
    function (g) {
      var eq = TX(g, 480, 150, "S_t = S_(t-1) ( a_t (I - b_t k_t k_t^T) ) + b_t v_t k_t^T", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var eqlab = TX(g, 480, 176, "(Eq. 10 - the gated delta rule)", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bL = box(g, 80, 216, 370, 128, "", C.teal);
      var bL1 = TX(g, 265, 252, "a_t -> 0 :  erase, then write", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var bL2 = TX(g, 265, 282, "the gate wipes the state and stores the", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bL3 = TX(g, 265, 302, "new token fresh - fast forgetting, like Mamba2", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bR = box(g, 510, 216, 370, 128, "", C.blue);
      var bR1 = TX(g, 695, 252, "a_t -> 1 :  pure delta rule", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var bR2 = TX(g, 695, 282, "nothing decays; the edit touches only the", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bR3 = TX(g, 695, 302, "slot matched by k_t - targeted, like DeltaNet", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var aL = arrow(g, 380, 168, 280, 212, C.teal);
      var aR = arrow(g, 580, 168, 680, 212, C.blue);
      var reg = TX(g, 480, 392, "Viewed as optimization: each step is one gradient step on  1/2 ||S_t k_t - v_t||^2 ,  with b_t as the step size.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 440, "Training keeps it hardware-efficient: a chunkwise triangular solve, same matmul machinery as DeltaNet.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([eq, eqlab], ease(clamp(t / 0.14, 0, 1)));
          show(aL, ease(clamp((t - 0.18) / 0.08, 0, 1)));
          show([bL, bL1, bL2, bL3], ease(clamp((t - 0.24) / 0.12, 0, 1)));
          show(aR, ease(clamp((t - 0.42) / 0.08, 0, 1)));
          show([bR, bR1, bR2, bR3], ease(clamp((t - 0.48) / 0.12, 0, 1)));
          show(reg, ease(clamp((t - 0.68) / 0.12, 0, 1)));
          show(note, ease(clamp((t - 0.84) / 0.12, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — block design ============ */
  step("Scene 4: a Llama-style block where only the token mixer changes - attention becomes the gated delta rule.",
    "q/k: lin proj, short conv, SiLU, L2 norm - v: lin proj, short conv, SiLU - alpha/beta: plain lin proj.",
    function (g) {
      TX(g, 480, 126, "Anatomy of one Gated DeltaNet block (Figure 1, right)", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var xin = box(g, 55, 246, 76, 52, "x_t", C.ink, 16);
      var p1 = box(g, 190, 148, 225, 66, "q, k path", C.teal, 14.5);
      var p1s = TX(g, 302, 196, "lin proj, short conv, SiLU, L2 norm", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var p2 = box(g, 190, 232, 225, 56, "v path", C.blue, 14.5);
      var p2s = TX(g, 302, 272, "lin proj, short conv, SiLU", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var p3 = box(g, 190, 306, 225, 48, "alpha, beta path", C.orange, 14.5);
      var p3s = TX(g, 302, 340, "plain linear projection", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var mix = box(g, 480, 176, 185, 192, "gated delta", C.teal, 15);
      var mix2 = TX(g, 572, 286, "rule mixer", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var mix3 = TX(g, 572, 312, "(chunkwise,", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var mix4 = TX(g, 572, 330, "hardware-efficient)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var og = box(g, 715, 226, 130, 92, "output gate", C.orange, 14);
      var ogs = TX(g, 780, 292, "lin proj + SiLU", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var yout = box(g, 878, 248, 58, 48, "y_t", C.ink, 15);
      p1[1].setAttribute("y", 170);
      p2[1].setAttribute("y", 252);
      p3[1].setAttribute("y", 324);
      mix[1].setAttribute("y", 250);
      mix2.setAttribute("y", 274);
      mix3.setAttribute("y", 300);
      mix4.setAttribute("y", 318);
      og[1].setAttribute("y", 260);
      ogs.setAttribute("y", 286);
      var a1 = arrow(g, 135, 258, 186, 186, C.dim);
      var a2 = arrow(g, 135, 268, 186, 260, C.dim);
      var a3 = arrow(g, 135, 282, 186, 326, C.dim);
      var a4 = arrow(g, 419, 186, 476, 220, C.teal);
      var a5 = arrow(g, 419, 260, 476, 268, C.blue);
      var a6 = arrow(g, 419, 326, 476, 320, C.orange);
      var a7 = arrow(g, 669, 272, 711, 272, C.dim);
      var a8 = arrow(g, 849, 272, 874, 272, C.dim);
      var note = TX(g, 480, 428, "SwiGLU MLP and norms stay exactly as in Llama - drop-in replacement for self-attention.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 456, "Gates come from cheap projections, so overhead over plain attention is small.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(g.children[0], ease(clamp(t / 0.08, 0, 1)));
          show(xin, ease(clamp((t - 0.04) / 0.08, 0, 1)));
          show([a1, p1, p1s], ease(clamp((t - 0.1) / 0.1, 0, 1)));
          show([a2, p2, p2s], ease(clamp((t - 0.2) / 0.1, 0, 1)));
          show([a3, p3, p3s], ease(clamp((t - 0.3) / 0.1, 0, 1)));
          show([a4, a5, a6, mix, mix2, mix3, mix4], ease(clamp((t - 0.42) / 0.14, 0, 1)));
          show([a7, og, ogs], ease(clamp((t - 0.6) / 0.12, 0, 1)));
          show([a8, yout], ease(clamp((t - 0.7) / 0.1, 0, 1)));
          show(note, ease(clamp((t - 0.8) / 0.1, 0, 1)));
          show(note2, ease(clamp((t - 0.9) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — hybrid stacks ============ */
  step("Scene 5: hybrids interleave the mixer with sliding-window attention (and Mamba2) for exact local retrieval.",
    "H1 = Gated DeltaNet + SWA;  H2 = Mamba2 + Gated DeltaNet + SWA;  SWA window is 2K tokens.",
    function (g) {
      var leg = [
        [C.teal, "Gated DeltaNet"], [C.blue, "SWA (2K window)"], [C.orange, "Mamba2"]
      ];
      var lx = 170, i, legN = [];
      for (i = 0; i < 3; i++) {
        S("rect", { x: lx, y: 112, width: 14, height: 14, rx: 3, fill: leg[i][0] }, g);
        legN.push(TX(g, lx + 22, 124, leg[i][1], { "font-size": 13, fill: C.sub }));
        lx += 22 + leg[i][1].length * 7.2 + 40;
      }
      function stack(cx, name, cols) {
        var h1 = TX(g, cx, 160, name, { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var bs = [], j;
        for (j = 0; j < cols.length; j++) {
          var col = cols[j] === "G" ? C.teal : cols[j] === "S" ? C.blue : C.orange;
          var lab = cols[j] === "G" ? "Gated DeltaNet" : cols[j] === "S" ? "SWA" : "Mamba2";
          bs.push(box(g, cx - 105, 176 + j * 46, 210, 40, lab, col, 13.5));
        }
        return { head: h1, blocks: bs };
      }
      var h1s = stack(300, "Gated DeltaNet-H1", ["G", "S", "G", "S", "G", "S"]);
      var h2s = stack(680, "Gated DeltaNet-H2", ["M", "G", "S", "M", "G", "S"]);
      var note = TX(g, 480, 468, "Attention handles exact local recall; the recurrent state carries long range - quality up, throughput still high (Figure 3).", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < 3; i++) show(legN[i], ease(clamp((t - 0.02 + i * 0.03) / 0.08, 0, 1)));
          show(h1s.head, ease(clamp((t - 0.08) / 0.08, 0, 1)));
          for (i = 0; i < 6; i++) show(h1s.blocks[i], ease(clamp((t - 0.12 - i * 0.05) / 0.08, 0, 1)));
          show(h2s.head, ease(clamp((t - 0.42) / 0.08, 0, 1)));
          for (i = 0; i < 6; i++) show(h2s.blocks[i], ease(clamp((t - 0.46 - i * 0.05) / 0.08, 0, 1)));
          show(note, ease(clamp((t - 0.86) / 0.12, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Scene 6: headline - the gated rule is the only one that holds on both retrieval tasks and both lengths.",
    "Table 2: Mamba2 collapses with length; DeltaNet fails on numbers; the gated rule holds both.",
    function (g) {
      TX(g, 480, 128, "Zero-shot S-NIAH recall accuracy (Table 2, 1.3B models)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var models = ["Mamba2", "DeltaNet", "Gated DeltaNet"];
      var cols = [C.orange, C.blue, C.teal];
      var charts = [
        { cx: 270, title: "S-NIAH-1  pass-key @ 8K", vals: [30.4, 98.8, 91.8] },
        { cx: 690, title: "S-NIAH-2  number-in-haystack @ 4K", vals: [56.2, 18.6, 92.2] }
      ];
      var base = 386, scale = 2.0, i, j, bars = [], vls = [], heads = [];
      for (i = 0; i < 2; i++) {
        heads.push(TX(g, charts[i].cx, 152, charts[i].title, { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        for (j = 0; j < 3; j++) {
          var cx = charts[i].cx - 125 + j * 90 + 35;
          var h = charts[i].vals[j] * scale;
          bars.push({ r: S("rect", { x: cx - 33, y: base, width: 66, height: 0, rx: 4, fill: cols[j], opacity: 0 }, g),
            h: h, cx: cx, v: charts[i].vals[j],
            lab: TX(g, cx, base - h - 8, charts[i].vals[j].toFixed(1), { "font-size": 14, "font-weight": 800, fill: cols[j], "text-anchor": "middle", opacity: 0 }) });
          TX(g, cx, base + 20, models[j], { "font-size": 12, "font-weight": 700, fill: j === 2 ? cols[j] : C.sub, "text-anchor": "middle" });
        }
      }
      var ax = S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctrs = makeCounters(g, [
        { x: 170, c: C.teal, label: "GDN  S-NIAH-1 @ 8K" },
        { x: 790, c: C.teal, label: "GDN  S-NIAH-2 @ 4K" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(ax, ease(clamp(t / 0.08, 0, 1)));
          show(heads, ease(clamp((t - 0.06) / 0.1, 0, 1)));
          for (i = 0; i < bars.length; i++) {
            var b = bars[i];
            var e = ease(clamp((t - 0.14 - i * 0.05) / 0.22, 0, 1));
            var h = b.h * e;
            b.r.setAttribute("height", h);
            b.r.setAttribute("y", base - h);
            b.r.setAttribute("opacity", 0.9 * e);
            b.lab.setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.05) / 0.1, 0, 1)));
          }
          var ce = ease(clamp((t - 0.66) / 0.28, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([(91.8 * ce).toFixed(1), (92.2 * ce).toFixed(1)]);
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var W = 960, H = 540;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "Gated DeltaNet animated explainer" });
    el.innerHTML = "";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    TX(svg, 40, 54, "Gated DeltaNet: attention that edits its memory", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A gate erases, the delta rule targets - combined into one hardware-efficient update.", { "font-size": 17 });

    var groups = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: i === 0 ? "inline" : "none" }, svg);
      groups.push(g);
    }
    var insts = STEPS.map(function (s, i2) { return s.build(groups[i2]); });

    S("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    /* control bar (HTML) */
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px/1.4 sans-serif;color:#9aa8b6;";
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPause = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#eef3f8;";
    var stepTx = document.createElement("span");
    stepTx.style.cssText = "color:#66737f;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(stepTx);
    el.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = parseInt(new URLSearchParams(location.search).get("step"), 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    } catch (e) { /* no location */ }
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia */ }
    if (reduced) { playing = false; t = 1; }

    function renderScene() {
      for (var i3 = 0; i3 < groups.length; i3++) groups[i3].setAttribute("display", i3 === idx ? "inline" : "none");
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPause.textContent = playing ? "Pause" : "Play";
      insts[idx].update(clamp(t, 0, 1));
    }
    function frame(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === STEPS.length - 1) { t = 1; playing = false; renderScene(); bPause.textContent = "Replay"; return; }
          idx++; t = 0;
        }
        insts[idx].update(clamp(t, 0, 1));
        footerTx.textContent = STEPS[idx].footer;
        capTx.textContent = STEPS[idx].caption;
        stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function goto(i2) {
      idx = clamp(i2, 0, STEPS.length - 1);
      t = 0; last = 0; playing = true;
      if (reduced) { playing = false; t = 1; }
      renderScene();
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPause.addEventListener("click", function () {
      if (bPause.textContent === "Replay") { idx = 0; }
      playing = !playing; last = 0;
      if (!playing && t >= 1) t = 1;
      renderScene();
    });
    renderScene();
    return { destroy: function () { cancelAnimationFrame(raf); el.innerHTML = ""; } };
  }

  window.PaperAnim = { mount: mount };
})();