/* Transformer-XL (ACL 2019, arXiv 1901.02860) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/transformer-xl-acl2019.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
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

  /* ============ scene 1 — the vanilla fixed-context problem ============ */
  step("The vanilla recipe: train on fixed segments, attend only inside one — dependencies cap at L, sentences get chopped, and evaluation recomputes everything.",
    "Section 3.1 and Figure 1: the two failures Transformer-XL sets out to fix.",
    function (g) {
      TX(g, 60, 132, "Vanilla: train on fixed segments of length L", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var cells = [], i;
      for (i = 0; i < 12; i++) {
        cells.push(S("rect", { x: 60 + i * 44, y: 190, width: 36, height: 32, rx: 6, fill: "#131a22", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      }
      TX(g, 188, 244, "segment τ", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 452, 244, "segment τ+1", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var border = S("line", { x1: 320, y1: 182, x2: 320, y2: 288, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var cut = TX(g, 332, 284, "sentence cut mid-thought", { "font-size": 13, fill: C.red, opacity: 0 });
      var dep = S("path", { d: "M474 188 C 420 150, 190 150, 126 188", stroke: C.red, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4", opacity: 0 }, g);
      var x1 = S("path", { d: "M297 153 L311 167 M311 153 L297 167", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var dl1 = TX(g, 610, 198, "max dependency = L", { "font-size": 14, fill: C.sub, opacity: 0 });
      var dl2 = TX(g, 610, 220, "longer: impossible", { "font-size": 13.5, fill: C.red, opacity: 0 });
      TX(g, 60, 320, "Evaluation slides the window right by one token —", { "font-size": 15.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      var ev1 = g.lastChild;
      TX(g, 60, 344, "and re-runs the whole segment for each prediction:", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ev2 = g.lastChild;
      var wins = [], wtxt = [], wi = [60, 250, 440];
      for (i = 0; i < 3; i++) {
        wins.push(S("rect", { x: wi[i], y: 364, width: 170, height: 30, rx: 6, fill: "#131a22", stroke: i === 2 ? C.teal : C.dim, "stroke-width": 1.5, opacity: 0 }, g));
        wtxt.push(TX(g, wi[i] + 85, 384, i === 2 ? "new token" : "recompute all", { "font-size": 12, fill: i === 2 ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 }));
        if (i < 2) wtxt.push(TX(g, wi[i] + 172, 384, "→", { "font-size": 16, fill: C.dim, opacity: 0 }));
      }
      TX(g, 650, 378, "…for every single token", { "font-size": 14, fill: C.red, opacity: 0 });
      var ev3 = g.lastChild;
      TX(g, 60, 424, "no state is kept between steps: all of it is recomputed", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var ev4 = g.lastChild;
      TX(g, 60, 456, "Two failures: a hard dependency cap + context fragmentation — and evaluation that recomputes everything.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var summ = g.lastChild;
      return {
        update: function (t) {
          for (var i = 0; i < 12; i++) cells[i].setAttribute("opacity", clamp((t - i * 0.02) * 8, 0, 1));
          var e1 = ease(clamp((t - 0.4) / 0.15, 0, 1));
          border.setAttribute("opacity", e1); cut.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.5) / 0.15, 0, 1));
          dep.setAttribute("opacity", e2); x1.setAttribute("opacity", e2); dl1.setAttribute("opacity", e2); dl2.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.62) / 0.12, 0, 1));
          ev1.setAttribute("opacity", e3); ev2.setAttribute("opacity", e3);
          var e4 = ease(clamp((t - 0.68) / 0.18, 0, 1));
          for (var j = 0; j < wins.length; j++) wins[j].setAttribute("opacity", e4);
          for (var k = 0; k < wtxt.length; k++) wtxt[k].setAttribute("opacity", e4);
          ev3.setAttribute("opacity", e4);
          var e5 = ease(clamp((t - 0.85) / 0.12, 0, 1));
          ev4.setAttribute("opacity", e5); summ.setAttribute("opacity", e5);
        }
      };
    });

  /* ============ scene 2 — segment recurrence with stop-gradient ============ */
  step("Cached hidden states of the previous segment join the new one as extended context, frozen by stop-gradient; queries stay per-segment, keys and values span the memory.",
    "One layer down per segment: after N layers the dependency reaches O(N × L) tokens (Section 3.2).",
    function (g) {
      TX(g, 60, 132, "Segment recurrence: reuse cached states, one layer down", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 192, "layer n", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var top = [], i;
      for (i = 0; i < 6; i++) top.push(S("rect", { x: 364 + i * 44, y: 170, width: 36, height: 30, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      TX(g, 496, 158, "q — from the current segment only", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var qlab = g.lastChild;
      var kv1 = S("path", { d: "M372 282 L372 206 M366 214 L372 204 L378 214", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var kv2 = S("path", { d: "M588 282 L588 206 M582 214 L588 204 L594 214", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      TX(g, 480, 250, "k, v from extended context", { "font-size": 13, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var kvlab = g.lastChild;
      TX(g, 60, 270, "layer n−1", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var bar = S("rect", { x: 92, y: 282, width: 536, height: 46, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var cached = [], fresh = [];
      for (i = 0; i < 6; i++) cached.push(S("rect", { x: 100 + i * 44, y: 290, width: 36, height: 30, rx: 6, fill: "#171d24", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i < 6; i++) fresh.push(S("rect", { x: 364 + i * 44, y: 290, width: 36, height: 30, rx: 6, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      var sg = S("rect", { x: 170, y: 234, width: 122, height: 26, rx: 6, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var sgt = TX(g, 231, 252, "SG — frozen", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var sga = S("path", { d: "M231 260 L231 286 M225 278 L231 288 L237 278", stroke: C.orange, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      TX(g, 228, 352, "segment τ — cached", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var sl1 = g.lastChild;
      TX(g, 474, 352, "segment τ+1 — new", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var sl2 = g.lastChild;
      var r1 = TX(g, 640, 170, "stop-gradient: values flow, grads don't", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var r2 = TX(g, 640, 194, "no cross-segment backprop in training", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var r3 = TX(g, 640, 240, "the cache enters one layer lower,", { "font-size": 14, fill: C.sub, opacity: 0 });
      var r4 = TX(g, 640, 264, "so after N layers the dependency reaches", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var r5 = TX(g, 640, 290, "O(N × L) tokens", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
      var r6 = TX(g, 640, 336, "queries stay per-segment; keys and", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var r7 = TX(g, 640, 356, "values span the whole memory", { "font-size": 13.5, fill: C.dim, opacity:0 });
      var note2 = TX(g, 60, 420, "truncated BPTT over sequences of hidden states, not one last state", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            cached[i].setAttribute("opacity", clamp((t - i * 0.02) * 8, 0, 1));
            fresh[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.02) * 8, 0, 1));
            top[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.015) * 8, 0, 1));
          }
          bar.setAttribute("opacity", ease(clamp((t - 0.3) / 0.12, 0, 1)));
          sl1.setAttribute("opacity", ease(clamp((t - 0.3) / 0.12, 0, 1)));
          sl2.setAttribute("opacity", ease(clamp((t - 0.4) / 0.12, 0, 1)));
          var esg = ease(clamp((t - 0.2) / 0.12, 0, 1));
          sg.setAttribute("opacity", esg); sgt.setAttribute("opacity", esg); sga.setAttribute("opacity", esg);
          qlab.setAttribute("opacity", ease(clamp((t - 0.55) / 0.1, 0, 1)));
          var ekv = ease(clamp((t - 0.55) / 0.12, 0, 1));
          kv1.setAttribute("opacity", ekv); kv2.setAttribute("opacity", ekv); kvlab.setAttribute("opacity", ekv);
          r1.setAttribute("opacity", ease(clamp((t - 0.62) / 0.1, 0, 1)));
          r2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.1, 0, 1)));
          r3.setAttribute("opacity", ease(clamp((t - 0.78) / 0.1, 0, 1)));
          r4.setAttribute("opacity", ease(clamp((t - 0.84) / 0.1, 0, 1)));
          r5.setAttribute("opacity", ease(clamp((t - 0.9) / 0.1, 0, 1)));
          r6.setAttribute("opacity", ease(clamp((t - 0.93) / 0.07, 0, 1)));
          r7.setAttribute("opacity", ease(clamp((t - 0.95) / 0.05, 0, 1)));
          note2.setAttribute("opacity", ease(clamp((t - 0.62) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the four-term relative score ============ */
  step("Position enters the score as a relative bias: a content term, a content × distance term, and two global bias terms built from sinusoidal R(i−j).",
    "Section 3.3 — keep R non-trainable and the model generalizes to memories longer than training.",
    function (g) {
      TX(g, 60, 132, "Relative position: four terms in every attention score", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var eq = [
        TX(g, 60, 192, "A(i,j) = ", { "font-size": 20, "font-weight": 700, fill: C.ink }),
        TX(g, 150, 192, "q·k", { "font-size": 20, "font-weight": 700, fill: C.teal, opacity: 0 }),
        TX(g, 198, 192, "+", { "font-size": 20, fill: C.dim, opacity: 0 }),
        TX(g, 238, 192, "q·WR·R(i−j)", { "font-size": 20, "font-weight": 700, fill: C.blue, opacity: 0 }),
        TX(g, 376, 192, "+", { "font-size": 20, fill: C.dim, opacity: 0 }),
        TX(g, 412, 192, "u·k", { "font-size": 20, "font-weight": 700, fill: C.orange, opacity: 0 }),
        TX(g, 460, 192, "+", { "font-size": 20, fill: C.dim, opacity: 0 }),
        TX(g, 498, 192, "v·WR·R(i−j)", { "font-size": 20, "font-weight": 700, fill: C.red, opacity: 0 })
      ];
      var chips = [], ci = [[60, C.teal, "(a) content"], [190, C.blue, "(b) content × distance"], [400, C.orange, "(c) global content"], [590, C.red, "(d) global distance"]];
      for (var i = 0; i < 4; i++) {
        chips.push(S("rect", { x: ci[i][0], y: 219, width: 13, height: 13, rx: 3, fill: ci[i][1], opacity: 0 }, g));
        chips.push(TX(g, ci[i][0] + 19, 231, ci[i][2], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      TX(g, 60, 302, "segment τ", { "font-size": 13, fill: C.dim });
      TX(g, 60, 362, "segment τ+1", { "font-size": 13, fill: C.dim });
      var rowA = [], rowB = [], j;
      for (j = 0; j < 6; j++) {
        rowA.push(S("rect", { x: 150 + j * 40, y: 284, width: 32, height: 26, rx: 5, fill: "#131a22", stroke: j === 3 ? C.orange : C.line, "stroke-width": 1.5, opacity: 0 }, g));
        rowB.push(S("rect", { x: 150 + j * 40, y: 344, width: 32, height: 26, rx: 5, fill: "#131a22", stroke: j === 3 ? C.blue : C.line, "stroke-width": 1.5, opacity: 0 }, g));
      }
      var gap = S("path", { d: "M286 312 L286 342", stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 3", fill: "none", opacity: 0 }, g);
      TX(g, 310, 332, "same index 3 — true distance ≠ 0", { "font-size": 13, fill: C.orange, opacity: 0 });
      var glab = g.lastChild;
      var rt1 = TX(g, 620, 300, "R(i−j) reads the true gap", { "font-size": 14, fill: C.sub, opacity: 0 });
      var rt2 = TX(g, 620, 324, "absolute U would say 'position 3' twice", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      TX(g, 60, 420, "R is sinusoidal and non-trainable — a model trained at one memory length generalizes to several times longer.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var bot = g.lastChild;
      return {
        update: function (t) {
          var terms = [0.05, 0.15, 0.22, 0.3, 0.37, 0.45, 0.52, 0.6];
          for (var i = 1; i < eq.length; i++) eq[i].setAttribute("opacity", ease(clamp((t - terms[i]) / 0.08, 0, 1)));
          for (var c = 0; c < chips.length; c++) chips[c].setAttribute("opacity", ease(clamp((t - 0.2 - (c >> 1) * 0.12) / 0.1, 0, 1)));
          for (var j = 0; j < 6; j++) {
            rowA[j].setAttribute("opacity", clamp((t - 0.55 - j * 0.015) * 8, 0, 1));
            rowB[j].setAttribute("opacity", clamp((t - 0.6 - j * 0.015) * 8, 0, 1));
          }
          var eg = ease(clamp((t - 0.72) / 0.1, 0, 1));
          gap.setAttribute("opacity", eg); glab.setAttribute("opacity", eg);
          rt1.setAttribute("opacity", ease(clamp((t - 0.78) / 0.1, 0, 1)));
          rt2.setAttribute("opacity", ease(clamp((t - 0.84) / 0.1, 0, 1)));
          bot.setAttribute("opacity", ease(clamp((t - 0.9) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — memory grows at evaluation ============ */
  step("Training keeps memory M equal to one segment; evaluation inflates it several-fold and reuses cached states instead of recomputing.",
    "WikiText-103: 384 → 1,600.  enwik8: 784 → 3,800 (Sections 4.1 and 4.5).",
    function (g) {
      TX(g, 60, 132, "Memory M: one segment in training, several at evaluation", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 170, "Training — M = L", { "font-size": 15, "font-weight": 700, fill: C.sub });
      S("rect", { x: 60, y: 190, width: 90, height: 36, rx: 6, fill: "#171d24", stroke: C.dim, "stroke-width": 1.5 }, g);
      S("rect", { x: 160, y: 190, width: 90, height: 36, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 105, 213, "cached", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 205, 213, "new", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
      TX(g, 60, 256, "WikiText-103: attention 384", { "font-size": 13.5, fill: C.dim });
      TX(g, 60, 278, "enwik8: attention 784", { "font-size": 13.5, fill: C.dim });
      var grow = S("path", { d: "M380 208 L462 208 M454 200 L466 208 L454 216", stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      TX(g, 396, 194, "grow M", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
      var glab = g.lastChild;
      TX(g, 520, 170, "Evaluation — M several times L", { "font-size": 15, "font-weight": 700, fill: C.sub });
      S("rect", { x: 520, y: 190, width: 90, height: 36, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5 }, g);
      var extra = [];
      for (var i = 0; i < 3; i++) {
        extra.push(S("rect", { x: 620 + i * 100, y: 190, width: 90, height: 36, rx: 6, fill: "#171d24", stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      }
      TX(g, 520, 256, "WikiText-103: attention 1,600", { "font-size": 13.5, fill: C.dim });
      TX(g, 520, 278, "enwik8: attention 3,800", { "font-size": 13.5, fill: C.dim });
      TX(g, 60, 330, "each evaluation step processes only the new positions —", { "font-size": 14.5, fill: C.sub });
      TX(g, 60, 354, "cached states are reused, never recomputed", { "font-size": 14.5, fill: C.sub });
      TX(g, 520, 330, "vanilla would recompute", { "font-size": 14, fill: C.red });
      TX(g, 520, 352, "the whole window per token", { "font-size": 14, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "enwik8 attention length" },
        { x: 660, c: C.orange, label: "vanilla slowdown avoided" }
      ]);
      return {
        update: function (t) {
          var eg = ease(clamp((t - 0.35) / 0.1, 0, 1));
          grow.setAttribute("opacity", eg); glab.setAttribute("opacity", eg);
          for (var i = 0; i < 3; i++) extra[i].setAttribute("opacity", ease(clamp((t - 0.45 - i * 0.1) / 0.1, 0, 1)));
          var e = ease(clamp((t - 0.4) / 0.45, 0, 1));
          if (t > 0.95) ctr.set(["3,800", "1,874x"]);
          else ctr.set([String(Math.round(784 + (3800 - 784) * e)), Math.round(363 + (1874 - 363) * e) + "x"]);
        }
      };
    });

  /* ============ scene 5 — RECL ============ */
  step("RECL measures the context span where widening attention still pays: Transformer-XL reaches 900 tokens versus 500 for QRNN and 128 for vanilla.",
    "Table 8 at r = 0.1 — both the recurrence and the new encoding contribute.",
    function (g) {
      TX(g, 60, 132, "RECL: how much context actually pays off (Table 8, r = 0.1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        ["Transformer-XL (151M)", 900, C.teal],
        ["QRNN", 500, C.blue],
        ["LSTM", 400, C.blue],
        ["Transformer-XL, no recurrence", 300, C.orange],
        ["Transformer (Shaw et al.)", 128, C.red]
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, 188 + i * 46, rows[i][0], { "font-size": 13.5, fill: C.sub });
        bars.push(S("rect", { x: 300, y: 170 + i * 46, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g));
        vals.push(TX(g, 308, 188 + i * 46, String(rows[i][1]), { "font-size": 13.5, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 60, 400, "context span over which widening attention still cuts perplexity on the top-10% hardest examples", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "RECL — Transformer-XL tokens" }]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.12) / 0.2, 0, 1));
            bars[i].setAttribute("width", 558 * rows[i][1] / 900 * e);
            vals[i].setAttribute("x", 308 + 558 * rows[i][1] / 900 * e);
            vals[i].setAttribute("opacity", e > 0.85 ? 1 : 0);
          }
          var e = ease(clamp((t - 0.2) / 0.5, 0, 1));
          if (t > 0.95) ctr.set(["900"]);
          else ctr.set([String(Math.round(900 * e))]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline results: 18.3 perplexity on WikiText-103, the first sub-1.0 bits-per-character on enwik8, and evaluation up to 1,874x faster.",
    "Tables 1, 2, 7, 8 and 9 — state of the art at the time, at manageable cost.",
    function (g) {
      TX(g, 60, 130, "WikiText-103 perplexity (Table 1)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var ppl = [["QRNN", 33.0, C.red], ["Adaptive Input", 20.5, C.blue], ["TXL Std", 24.0, C.blue], ["TXL Large", 18.3, C.teal]];
      var bars = [], vals = [], i;
      for (i = 0; i < 4; i++) {
        var yPix = 380 - (ppl[i][1] - 15) * 12;
        bars.push(S("rect", { x: 80 + i * 90, y: 380, width: 56, height: 0, rx: 4, fill: ppl[i][2] }, g));
        vals.push(TX(g, 108 + i * 90, yPix - 8, ppl[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: ppl[i][2], "text-anchor": "middle", opacity: 0 }));
        TX(g, 108 + i * 90, 398, ppl[i][0], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 500, 130, "And it does not stop there", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var lines = [
        "✓ enwik8: first model below 1.0 bpc — 0.99 (24L, 277M)",
        "✓ 12L TXL (41M) beats 12L Transformer (44M): 1.06 vs 1.11",
        "✓ One Billion Word: removing recurrence raises PPL 25.2 → 27.1",
        "✓ RECL 900 tokens — 80% longer than RNNs, 450% than vanilla (paper's figure)"
      ];
      var ltx = [];
      for (i = 0; i < 4; i++) {
        ltx.push(TX(g, 500, 170 + i * 30, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      }
      TX(g, 500, 316, "up to 1,874x faster evaluation", { "font-size": 20, "font-weight": 800, fill: C.teal, opacity: 0 });
      var big = g.lastChild;
      TX(g, 500, 342, "than vanilla recompute-per-token inference (Table 9)", { "font-size": 13.5, fill: C.dim, opacity: 0 });
      var sub = g.lastChild;
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "WikiText-103 PPL (TXL Large)" },
        { x: 480, c: C.teal, label: "enwik8 bpc" },
        { x: 740, c: C.orange, label: "eval speedup ×" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.08) / 0.25, 0, 1));
            var yPix = 380 - (ppl[i][1] - 15) * 12;
            bars[i].setAttribute("y", lerp(380, yPix, e));
            bars[i].setAttribute("height", (380 - yPix) * e);
            vals[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
            ltx[i].setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.08) / 0.1, 0, 1)));
          }
          var eb = ease(clamp((t - 0.65) / 0.15, 0, 1));
          big.setAttribute("opacity", eb); sub.setAttribute("opacity", eb);
          var e3 = ease(clamp((t - 0.2) / 0.5, 0, 1));
          if (t > 0.95) ctr.set(["18.3", "0.99", "1,874"]);
          else ctr.set([(18.3 * e3).toFixed(1), (0.99 * e3).toFixed(2), String(Math.round(1874 * e3))]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Transformer-XL: memory across segments", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "State reuse + relative positions let a Transformer attend far past its training segment.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();