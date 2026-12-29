/* Analyzing Multi-Head Self-Attention (ACL 2019)
 * — Voita, Talbot, Moiseev, Sennrich & Titov.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/mha-pruning-acl2019.js"></script>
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
  /* ================= Scene 1: the setup ================= */
  step("A base Transformer encoder has 48 attention heads (6 layers × 8). Are they all needed?",
       "Transformer base: 6+6 layers, 8 heads each, d=512; WMT 2.5m pairs, OpenSubtitles 6m EN-RU pairs.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 460, 350, { title: "The encoder", tcolor: C.teal });
         var rows = [];
         for (var l = 0; l < 6; l++) {
           var y = 160 + l * 46;
           rows.push(TX(p1, 70, y + 22, "layer " + (l + 1), { "font-size": 14, fill: C.sub }));
           for (var hIdx = 0; hIdx < 8; hIdx++) {
             rows.push(S("rect", {
               x: 150 + hIdx * 38, y: y, width: 30, height: 30, rx: 5,
               fill: "#141b23", stroke: C.blue, "stroke-width": 1.5
             }, p1));
             rows.push(TX(p1, 165 + hIdx * 38, y + 20, String(l * 8 + hIdx + 1), { "font-size": 11, "text-anchor": "middle", fill: C.sub }));
           }
         }
         rows.push(TX(p1, 70, 448, "48 encoder heads per attention type", { "font-size": 15, "font-weight": 700, fill: C.ink }));
         var p2 = panel(gr, 540, 110, 380, 350, { title: "Data & baselines", tcolor: C.blue });
         var d1 = TX(p2, 560, 160, "WMT EN→{RU, DE, FR}", { "font-size": 15 });
         var d2 = TX(p2, 560, 184, "2.5m pairs (EN-RU: no UN, no Paracrawl)", { "font-size": 14, fill: C.sub });
         var d3 = TX(p2, 560, 224, "OpenSubtitles2018 EN-RU", { "font-size": 15 });
         var d4 = TX(p2, 560, 248, "≈6m pairs", { "font-size": 14, fill: C.sub });
         var d5 = TX(p2, 560, 288, "Held out: 50k WMT EN-FR sentences", { "font-size": 14 });
         var d6 = TX(p2, 560, 330, "Baseline BLEU: 29.6 (WMT)", { "font-size": 15, fill: C.teal });
         var d7 = TX(p2, 560, 356, "32.4 (OpenSubtitles)", { "font-size": 15, fill: C.teal });
         var q = TX(p2, 560, 412, "Do all 48 heads earn their place?", { "font-size": 15, "font-weight": 700, fill: C.orange });
         var all = rows.concat([d1, d2, d3, d4, d5, d6, d7, q]);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.005) / 0.15, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 2: LRP scores every head ================= */
  step("LRP pushes the top-1 predicted-token score back through the attention weights — a contribution score per head.",
       "LRP: propagate the top-1 logit through attention weights; heads are then ranked inside each layer.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 380, 350, { title: "How LRP scores a head", tcolor: C.teal });
         var t1 = TX(p1, 60, 160, "1. Model predicts next token;", { "font-size": 15 });
         var t2 = TX(p1, 60, 186, "   take its top-1 logit score", { "font-size": 15 });
         var t3 = TX(p1, 60, 226, "2. Propagate that score back", { "font-size": 15 });
         var t4 = TX(p1, 60, 252, "   through attention weights", { "font-size": 15 });
         var t5 = TX(p1, 60, 292, "3. Each head keeps its share —", { "font-size": 15 });
         var t6 = TX(p1, 60, 318, "   the rest gets ≈ 0", { "font-size": 15 });
         var t7 = TX(p1, 60, 370, "Average over held-out sentences", { "font-size": 14, fill: C.sub });
         var t8 = TX(p1, 60, 396, "→ rank heads within each layer", { "font-size": 14, fill: C.sub });
         var p2 = panel(gr, 460, 110, 460, 350, { title: "LRP of heads, layer 3 (one model)", tcolor: C.blue });
         var vals = [0.9, 0.15, 0.08, 0.05, 0.04, 0.03, 0.02, 0.02];
         var bars = [], labels = [];
         for (var i = 0; i < 8; i++) {
           var bh = vals[i] * 240;
           bars.push(S("rect", {
             x: 500 + i * 50, y: 420 - bh, width: 34, height: bh, rx: 3,
             fill: i === 0 ? C.orange : C.blue, opacity: 0.85
           }, p2));
           labels.push(TX(p2, 517 + i * 50, 440, String(i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
         }
         var cap = TX(p2, 690, 170, "Skewed:", { "font-size": 15, "font-weight": 700, fill: C.ink });
         var cap2 = TX(p2, 690, 194, "a few heads", { "font-size": 14, fill: C.sub });
         var cap3 = TX(p2, 690, 216, "carry the", { "font-size": 14, fill: C.sub });
         var cap4 = TX(p2, 690, 238, "signal", { "font-size": 14, fill: C.sub });
         var base = S("line", { x1: 480, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 1.5 }, p2);
         var txts = [t1, t2, t3, t4, t5, t6, t7, t8, cap, cap2, cap3, cap4, base];
         return {
           update: function (t) {
             for (var i = 0; i < txts.length; i++) {
               txts[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
             }
             for (var j = 0; j < bars.length; j++) {
               var e = clamp((t - 0.3 - j * 0.05) / 0.25, 0, 1);
               var bh = vals[j] * 240 * e;
               bars[j].setAttribute("y", 420 - bh);
               bars[j].setAttribute("height", Math.max(0.1, bh));
               labels[j].setAttribute("opacity", e);
             }
           }
         };
       });

  /* ================= Scene 3: three head functions ================= */
  step("Inspecting the high-scoring heads reveals three recurring jobs: positional, syntactic, and rare-words.",
       "Positional heads: ≥90% of mass on the ±1 token. Rare-words head (layer 1): rarest token in 66% of cases.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 280, 350, { title: "Positional", tcolor: C.teal });
         var toks = ["The", "cat", "sat", "on"];
         var boxes = [];
         for (var i = 0; i < 4; i++) {
           boxes.push(S("rect", { x: 60 + i * 62, y: 170, width: 54, height: 30, rx: 5, fill: "#141b23", stroke: C.line }, p1));
           boxes.push(TX(p1, 87 + i * 62, 190, toks[i], { "font-size": 13, "text-anchor": "middle", fill: C.ink }));
         }
         var a1 = sarr(p1, 215, 240, 165, 205, C.teal, 2.5);
         var a2 = sarr(p1, 230, 240, 180, 205, C.teal, 2.5);
         var w1 = TX(p1, 60, 280, "cat → looks at 'sat'", { "font-size": 14, fill: C.sub });
         var w2 = TX(p1, 60, 306, "≥90% of attention on", { "font-size": 14 });
         var w3 = TX(p1, 60, 328, "adjacent tokens (±1)", { "font-size": 14 });
         var w4 = TX(p1, 60, 370, "a local copy operation", { "font-size": 14, fill: C.teal });
         var p2 = panel(gr, 340, 110, 280, 350, { title: "Syntactic", tcolor: C.blue });
         var b1 = S("rect", { x: 360, y: 170, width: 54, height: 30, rx: 5, fill: "#141b23", stroke: C.line }, p2);
         var b1t = TX(p2, 387, 190, "cat", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var b2 = S("rect", { x: 430, y: 170, width: 54, height: 30, rx: 5, fill: "#141b23", stroke: C.line }, p2);
         var b2t = TX(p2, 457, 190, "sat", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var dep = S("path", { d: "M 457 204 C 440 240, 404 240, 387 204", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, p2);
         var s1 = TX(p2, 360, 272, "sat attends back to", { "font-size": 14 });
         var s2 = TX(p2, 360, 294, "its dependency 'cat'", { "font-size": 14 });
         var s3 = TX(p2, 360, 330, "checked against", { "font-size": 14, fill: C.sub });
         var s4 = TX(p2, 360, 352, "dependency scores", { "font-size": 14, fill: C.sub });
         var s5 = TX(p2, 360, 392, "grammar shows up", { "font-size": 14, fill: C.blue });
         var p3 = panel(gr, 640, 110, 280, 350, { title: "Rare-words (layer 1)", tcolor: C.orange });
         var r1 = TX(p3, 660, 170, "One head per model points", { "font-size": 14 });
         var r2 = TX(p3, 660, 192, "at the least frequent", { "font-size": 14 });
         var r3 = TX(p3, 660, 214, "token in the sentence", { "font-size": 14 });
         var r4 = TX(p3, 660, 254, "OpenSubtitles models:", { "font-size": 14, fill: C.sub });
         var r5 = TX(p3, 660, 278, "rarest token: 66%", { "font-size": 14, fill: C.orange });
         var r6 = TX(p3, 660, 300, "one of two rarest: 83%", { "font-size": 14 });
         var r7 = TX(p3, 660, 330, "WMT models: >50% of", { "font-size": 14, fill: C.sub });
         var r8 = TX(p3, 660, 352, "such cases in two rarest", { "font-size": 14, fill: C.sub });
         var r9 = TX(p3, 660, 394, "invisible to attention-max", { "font-size": 14, fill: C.orange });
         var r10 = TX(p3, 660, 416, "heuristics — LRP finds it", { "font-size": 14 });
         var a = [a1, a2];
         var all = boxes.concat([w1, w2, w3, w4, b1, b1t, b2, b2t, dep, s1, s2, s3, s4, s5, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10]);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
             }
             var e = clamp((t - 0.45) / 0.3, 0, 1);
             a[0].grow(e); a[1].grow(e);
           }
         };
       });  /* ================= Scene 4: Hard Concrete gates ================= */
  step("A 0/1 gate in front of every head, relaxed to a Hard Concrete distribution so gradients can close it.",
       "Objective: L = L_xent + λ × expected number of alive heads; gates resampled every batch.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 470, 220, { title: "Gated attention block", tcolor: C.teal });
         var heads = [];
         for (var i = 0; i < 3; i++) {
           var x = 70 + i * 145;
           var gateOpen = i !== 1;
           var g = S("rect", { x: x, y: 160, width: 120, height: 40, rx: 6, fill: "#141b23", stroke: gateOpen ? C.teal : C.red, "stroke-width": 2 }, p1);
           var gl = TX(p1, x + 60, 185, "gate g" + (i + 1) + " = " + (gateOpen ? "1" : "0"), { "font-size": 14, "text-anchor": "middle", fill: gateOpen ? C.teal : C.red });
           var hb = S("rect", { x: x, y: 220, width: 120, height: 36, rx: 6, fill: "#141b23", stroke: C.line }, p1);
           var ht = TX(p1, x + 60, 243, "head " + (i + 1), { "font-size": 14, "text-anchor": "middle", fill: C.ink });
           heads.push(g, gl, hb, ht);
         }
         var eq1 = eqLine(p1, 70, 300, [
           { t: "MultiHead = Concat(" },
           { t: "g" }, { t: "i", m: "sub" },
           { t: " head" }, { t: "i", m: "sub" },
           { t: ")" },
           { t: " W" }, { t: "O", m: "sup" }
         ], { "font-size": 17 });
         var p2 = panel(gr, 540, 110, 380, 220, { title: "Hard Concrete gate", tcolor: C.blue });
         var c1 = TX(p2, 560, 160, "sample g ~ Concrete(φ)", { "font-size": 14 });
         var c2 = TX(p2, 560, 184, "stretched + rectified to", { "font-size": 14, fill: C.sub });
         var c3 = TX(p2, 560, 206, "(−ε, 1+ε), reparameterized", { "font-size": 14 });
         var c4 = TX(p2, 560, 246, "L0 is non-differentiable —", { "font-size": 14, fill: C.sub });
         var c5 = TX(p2, 560, 268, "this relaxation is", { "font-size": 14, fill: C.sub });
         var c6 = TX(p2, 560, 290, "the differentiable stand-in", { "font-size": 14, fill: C.sub });
         var p3 = panel(gr, 40, 350, 880, 110, { title: "Training objective", tcolor: C.orange });
         var eq2 = eqLine(p3, 70, 415, [
           { t: "L(θ, φ)  =  L" }, { t: "xent", m: "sub" }, { t: "  +  λ L" }, { t: "C", m: "sub" },
           { t: "(φ),      L" }, { t: "C", m: "sub" }, { t: "(φ) = Σ" },
           { t: "i", m: "sub" }, { t: " (1 − P(g" }, { t: "i", m: "sub" }, { t: "=0 | φ" }, { t: "i", m: "sub" }, { t: "))" }
         ], { "font-size": 17 });
         var c7 = TX(p3, 70, 445, "Gates converge to ≈0 or ≈1; λ sets how many heads survive.", { "font-size": 14, fill: C.sub });
         var all = heads.concat([eq1, c1, c2, c3, c4, c5, c6, eq2, c7]);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 5: prune then fine-tune ================= */
  step("At test time each gate is resolved by argmax; dead heads are deleted, then the model is fine-tuned.",
       "Fine-tuning with the decoder frozen beats pruning a from-scratch model by 0.2–0.6 BLEU.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 400, 350, { title: "Prune", tcolor: C.red });
         var alive = [1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0];
         var cells = [];
         for (var i = 0; i < 15; i++) {
           var keep = alive[i] === 1;
           var attrs = {
             x: 70 + (i % 5) * 68, y: 160 + Math.floor(i / 5) * 60, width: 54, height: 42, rx: 6,
             fill: "#141b23", stroke: keep ? C.teal : C.line, opacity: keep ? 1 : 0.45
           };
           if (!keep) attrs["stroke-dasharray"] = "4 4";
           var r = S("rect", attrs, p1);
           var lb = TX(p1, 97 + (i % 5) * 68, 186 + Math.floor(i / 5) * 60, keep ? "keep" : "prune", { "font-size": 12, "text-anchor": "middle", fill: keep ? C.teal : C.dim });
           cells.push(r, lb);
         }
         var d1 = TX(p1, 70, 380, "g = argmax P(g=0) vs P(g=1)", { "font-size": 14 });
         var d2 = TX(p1, 70, 404, "example: 4 of 15 heads survive", { "font-size": 14, fill: C.sub });
         var p2 = panel(gr, 480, 110, 440, 350, { title: "Fine-tune", tcolor: C.teal });
         var enc = S("rect", { x: 510, y: 170, width: 170, height: 60, rx: 8, fill: "#141b23", stroke: C.teal }, p2);
         var enct = TX(p2, 595, 205, "encoder (trains)", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
         var dec = S("rect", { x: 720, y: 170, width: 170, height: 60, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0.6 }, p2);
         var dect = TX(p2, 805, 198, "decoder", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
         var dect2 = TX(p2, 805, 218, "frozen", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
         var f1 = TX(p2, 510, 270, "Remaining heads re-route the work", { "font-size": 14 });
         var f2 = TX(p2, 510, 292, "of the deleted ones — a short", { "font-size": 14 });
         var f3 = TX(p2, 510, 314, "adaptation, not retraining", { "font-size": 14 });
         var f4 = TX(p2, 510, 360, "+0.2–0.6 BLEU vs from-scratch", { "font-size": 15, "font-weight": 700, fill: C.teal });
         var f5 = TX(p2, 510, 384, "pruning at equal head counts", { "font-size": 14, fill: C.sub });
         var ar = sarr(p2, 690, 200, 712, 200, C.dim, 2);
         var all = cells.concat([d1, d2, enc, enct, dec, dect, dect2, f1, f2, f3, f4, f5]);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
             }
             var e = clamp((t - 0.5) / 0.3, 0, 1);
             ar.grow(e);
           }
         };
       });

  /* ================= Scene 6: headline ================= */
  step("The BLEU-vs-heads curve is almost flat: 38 of 48 encoder heads can go for just 0.15 BLEU.",
       "LRP → name the functions → gates → prune → fine-tune: specialization survives, redundancy goes.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 470, 350, { title: "BLEU vs retained heads (WMT EN-RU)", tcolor: C.blue });
         var pts = [[0, 29.6], [0.25, 29.75], [0.5, 29.5], [0.62, 29.5], [0.7, 29.25], [0.78, 28.9], [0.9, 28.25]];
         var px = function (f) { return 90 + f * 360; };
         var py = function (b) { return 420 - (b - 28.0) * 130; };
         var pathD = "";
         for (var i = 0; i < pts.length; i++) {
           pathD += (i === 0 ? "M" : " L") + px(pts[i][0]).toFixed(1) + " " + py(pts[i][1]).toFixed(1);
         }
         var curve = S("path", { d: pathD, fill: "none", stroke: C.teal, "stroke-width": 3 }, p1);
         var ax = S("line", { x1: 70, y1: 420, x2: 470, y2: 420, stroke: C.line }, p1);
         var ay = S("line", { x1: 70, y1: 150, x2: 70, y2: 420, stroke: C.line }, p1);
         var x1 = TX(p1, 90, 445, "48 heads", { "font-size": 12, fill: C.sub });
         var x2 = TX(p1, 285, 445, "10 kept", { "font-size": 12, fill: C.sub });
         var x3 = TX(p1, 435, 445, "2", { "font-size": 12, fill: C.sub });
         var yl = TX(p1, 78, 165, "BLEU", { "font-size": 12, fill: C.sub });
         var dot = S("circle", { cx: px(0.62), cy: py(29.5), r: 5, fill: C.orange }, p1);
         var note = TX(p1, 110, 330, "10 heads kept:", { "font-size": 14, fill: C.orange });
         var note2 = TX(p1, 110, 352, "within 0.15 BLEU of full", { "font-size": 14, fill: C.orange });
         var nAR = sarr(p1, 260, 322, px(0.62) - 8, py(29.5) + 8, C.orange, 2);
         var p2 = panel(gr, 540, 110, 380, 200, { title: "Headline result", tcolor: C.orange });
         var h1 = TX(p2, 560, 165, "Prune 38 of 48 encoder heads", { "font-size": 16, "font-weight": 700, fill: C.ink });
         var h2 = TX(p2, 560, 195, "→ drop of only 0.15 BLEU", { "font-size": 16, fill: C.teal });
         var h3 = TX(p2, 560, 240, "OpenSubtitles: all but 4 heads", { "font-size": 14, fill: C.sub });
         var h4 = TX(p2, 560, 262, "cost 0.25 BLEU", { "font-size": 14, fill: C.sub });
         var pipe = panel(gr, 540, 330, 380, 130, { title: "The pipeline", tcolor: C.teal });
         var s1 = TX(pipe, 560, 380, "LRP rank → functions → gates", { "font-size": 14 });
         var s2 = TX(pipe, 560, 404, "→ argmax prune → fine-tune", { "font-size": 14 });
         var s3 = TX(pipe, 560, 436, "Specialized heads stay; the", { "font-size": 13, fill: C.dim });
         var s4 = TX(pipe, 560, 455, "redundant ones can go.", { "font-size": 13, fill: C.dim });
         var all = [ax, ay, x1, x2, x3, yl, note, note2, h1, h2, h3, h4, s1, s2, s3, s4];
         var len = 1200;
         curve.setAttribute("stroke-dasharray", len);
         return {
           update: function (t) {
             var e = clamp(t / 0.55, 0, 1);
             curve.setAttribute("stroke-dashoffset", len * (1 - e));
             dot.setAttribute("opacity", t > 0.62 ? 1 : 0);
             var ne = clamp((t - 0.66) / 0.2, 0, 1);
             nAR.grow(ne);
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.02) / 0.15, 0, 1));
             }
           }
         };
       });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Analyzing Multi-Head Self-Attention", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Voita et al. — ACL 2019 — a few heads do the heavy lifting; gates prune 38 of 48 encoder heads for −0.15 BLEU", { "font-size": 14, fill: C.sub });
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
