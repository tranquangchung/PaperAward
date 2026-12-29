/* PaperAward animation — On Layer Normalization in the Transformer Architecture (ICML 2020), id: layernorm-transformer-icml2020
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var vy = d.y !== undefined ? d.y : 442;
      var ly = d.ly !== undefined ? d.ly : 468;
      var v = TX(parent, d.x, vy, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, ly, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      out.push({ v: v, def: d });
    }
    return out;
  }
  function updateCounters(cs, t) {
    for (var i = 0; i < cs.length; i++) {
      var d = cs[i].def;
      if (d.to !== undefined) {
        var p = d.delay ? clamp((t - d.delay) / (1 - d.delay), 0, 1) : ease(t);
        cs[i].v.textContent = d.fmt(d.from + (d.to - d.from) * ease(p));
      }
    }
  }

  /* ---- Scene 1: the warm-up crutch ---- */
  step("Every Transformer recipe warmed the learning rate up from zero. Remove it and Post-LN training collapses on IWSLT14.",
    "IWSLT14 De-En, 15 epochs, Adam: 8.45 BLEU without warm-up vs ~34 with warm-up.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · without warm-up, Post-LN collapses", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 170, "IWSLT14 De-En · 15 epochs · Adam", { "font-size": 15, fill: C.sub });
      var base = 430;
      S("line", { x1: 140, y1: base, x2: 820, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var v = 10; v <= 40; v += 10) {
        S("line", { x1: 140, y1: base - v * 5, x2: 820, y2: base - v * 5, stroke: C.line, "stroke-width": 0.5 }, g);
        TX(g, 130, base - v * 5 + 4, String(v), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      }
      function mkBar(cx, color) {
        var r = S("rect", { x: cx - 60, y: base, width: 120, height: 0, rx: 5, fill: color }, g);
        var vt = TX(g, cx, base - 14, "", { "font-size": 22, "font-weight": 800, fill: color, "text-anchor": "middle", opacity: 0 });
        return { r: r, vt: vt };
      }
      var b1 = mkBar(330, C.red);
      var b2 = mkBar(610, C.teal);
      TX(g, 330, 458, "no warm-up", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 610, 458, "warm-up 4000 steps", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 130, base + 4, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var punch = TX(g, 480, 486, "the recipe detail was hiding a gradient problem", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var bars = [b1, b2];
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], p = ease(clamp(t * 1.5 - i * 0.15, 0, 1));
            var val = i === 0 ? 8.45 : 34;
            var h = val * 5 * p;
            b.r.setAttribute("y", base - h);
            b.r.setAttribute("height", h);
            b.vt.setAttribute("y", base - h - 12);
            b.vt.setAttribute("opacity", p);
            b.vt.textContent = i === 0 ? (8.45 * p).toFixed(2) : "~" + Math.round(34 * p);
          }
          punch.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 2: the two block designs ---- */
  step("The only difference between the two blocks is where LayerNorm sits relative to the residual connection.",
    "Post-LN normalizes after the residual; Pre-LN normalizes before, plus one final norm.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · the two block designs", { "font-size": 20, "font-weight": 700, fill: C.ink });
      function box(x, y, w, label, color) {
        S("rect", { x: x, y: y, width: w, height: 38, rx: 8, fill: "#182029", stroke: color, "stroke-width": 1.8 }, g);
        TX(g, x + w / 2, y + 24, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
      }
      function arrow(x1, y, x2) {
        S("line", { x1: x1, y1: y, x2: x2 - 7, y2: y, stroke: C.sub, "stroke-width": 1.8 }, g);
        S("polygon", { points: (x2 - 8) + "," + (y - 4) + " " + (x2 - 8) + "," + (y + 4) + " " + x2 + "," + y, fill: C.sub }, g);
      }
      function skip(x1, x2, ybot, ymid) {
        S("path", { d: "M " + x1 + " " + ybot + " L " + x1 + " " + ymid + " L " + x2 + " " + ymid + " L " + x2 + " " + (ybot + 5), fill: "none", stroke: C.dim, "stroke-width": 1.4 }, g);
        S("polygon", { points: (x2 - 4) + "," + (ybot + 6) + " " + (x2 + 4) + "," + (ybot + 6) + " " + x2 + "," + (ybot - 2), fill: C.dim }, g);
      }
      TX(g, 70, 172, "POST-LN — LayerNorm AFTER the residual", { "font-size": 16, "font-weight": 700, fill: C.red });
      box(70, 192, 44, "x", C.sub);
      arrow(114, 211, 168);
      box(175, 192, 95, "MHA", C.blue);
      arrow(270, 211, 323);
      box(330, 192, 44, "+", C.teal);
      arrow(374, 211, 428);
      box(435, 192, 120, "LayerNorm", C.orange);
      arrow(555, 211, 630);
      TX(g, 640, 217, "y", { "font-size": 16, "font-weight": 700, fill: C.sub });
      skip(92, 352, 230, 246);
      TX(g, 222, 262, "residual", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 70, 316, "PRE-LN — LayerNorm BEFORE the residual", { "font-size": 16, "font-weight": 700, fill: C.teal });
      box(70, 336, 44, "x", C.sub);
      arrow(114, 355, 168);
      box(175, 336, 120, "LayerNorm", C.orange);
      arrow(295, 355, 348);
      box(355, 336, 95, "MHA", C.blue);
      arrow(450, 355, 503);
      box(510, 336, 44, "+", C.teal);
      arrow(554, 355, 630);
      TX(g, 640, 361, "y", { "font-size": 16, "font-weight": 700, fill: C.sub });
      skip(92, 532, 374, 390);
      TX(g, 312, 406, "residual bypasses LayerNorm + MHA", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var n1 = TX(g, 70, 442, "Pre-LN adds one final LayerNorm after the last layer", { "font-size": 14, fill: C.teal, opacity: 0 });
      var n2 = TX(g, 70, 468, "One swap of position - and the gradients change completely", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          n1.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          n2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 3: gradients at initialization ---- */
  step("At initialization the theory predicts different gradient patterns - and the measurements match.",
    "Fig. 3: Post-LN gradients large near output; Pre-LN flat; last-FFN norm ~1.6 vs falling.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · gradients at initialization", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 170, "per-layer grad norm · 6-6 model (Fig. 3a/b, schematic)", { "font-size": 13, fill: C.sub });
      S("line", { x1: 80, y1: 350, x2: 440, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 80, y1: 200, x2: 80, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      var cPost = S("path", { d: "M 90 335 C 200 330, 300 285, 430 218", fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g);
      var cPre = S("line", { x1: 90, y1: 290, x2: 430, y2: 290, stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
      var l1 = TX(g, 100, 318, "Post-LN", { "font-size": 12, "font-weight": 700, fill: C.red, opacity: 0 }, g);
      var l2 = TX(g, 425, 208, "large near the output", { "font-size": 12, fill: C.red, "text-anchor": "end", opacity: 0 }, g);
      var l3 = TX(g, 260, 278, "Pre-LN: same for every layer", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 }, g);
      TX(g, 260, 375, "layer index: input -> output", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 540, 170, "last FFN W2 grad norm vs model size (Fig. 3c/d)", { "font-size": 13, fill: C.sub });
      S("line", { x1: 560, y1: 350, x2: 900, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 560, y1: 200, x2: 560, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      var r1 = S("line", { x1: 570, y1: 225, x2: 890, y2: 225, stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g);
      var r2 = S("path", { d: "M 570 235 C 680 250, 770 300, 890 330", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var l4 = TX(g, 730, 213, "stays ~1.6", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }, g);
      var l5 = TX(g, 745, 280, "decreases", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 }, g);
      TX(g, 730, 375, "model size: 6-6 ... 14-14 layers", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var t1 = TX(g, 480, 422, "Post-LN: huge gradients near the output -> early big steps destabilize training -> warm-up", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }, g);
      var t2 = TX(g, 480, 452, "Pre-LN: balanced gradients at init -> safe to start at the full learning rate", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }, g);
      return {
        update: function (t) {
          cPost.setAttribute("opacity", clamp(t * 3, 0, 1));
          l1.setAttribute("opacity", clamp(t * 3 - 0.2, 0, 1));
          l2.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          cPre.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1));
          l3.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          r1.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1));
          l4.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          r2.setAttribute("opacity", clamp(t * 3 - 0.45, 0, 1));
          l5.setAttribute("opacity", clamp(t * 3 - 0.65, 0, 1));
          t1.setAttribute("opacity", clamp((t - 0.7) * 3.3, 0, 1));
          t2.setAttribute("opacity", clamp((t - 0.85) * 3.3, 0, 1));
        }
      };
    });

  /* ---- Scene 4: hidden-state norms (Lemma 2) ---- */
  step("Lemma 2: Post-LN pins hidden-state norms at (3/2)d; Pre-LN norms grow linearly with depth.",
    "Lemma 2: Post-LN norms pinned at (3/2)d; Pre-LN grow linearly with depth l.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · hidden-state norms (Lemma 2)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 170, "E|x|^2 at initialization, in units of d (depth l from 0 to 6)", { "font-size": 13, fill: C.sub });
      S("line", { x1: 120, y1: 400, x2: 860, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 210, x2: 120, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var v = 2; v <= 10; v += 2) {
        S("line", { x1: 120, y1: 400 - v * 18, x2: 860, y2: 400 - v * 18, stroke: C.line, "stroke-width": 0.5 }, g);
        TX(g, 110, 404 - v * 18, String(v), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, 110, 404, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var flat = S("line", { x1: 130, y1: 373, x2: 850, y2: 373, stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var fl = TX(g, 850, 363, "Post-LN: (3/2)d - same at every layer", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 }, g);
      var lo = S("line", { x1: 130, y1: 382, x2: 850, y2: 328, stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      var lol = TX(g, 690, 316, ">= (1 + l/2)d", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 }, g);
      var hi = S("line", { x1: 130, y1: 382, x2: 850, y2: 220, stroke: C.orange, "stroke-width": 1.8, "stroke-dasharray": "7 5", opacity: 0 }, g);
      var hil = TX(g, 700, 206, "<= (1 + 3l/2)d", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 }, g);
      TX(g, 490, 425, "layer depth l", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var tk = TX(g, 480, 462, "Bigger norms -> smaller LayerNorm Jacobian -> gradients shrink in Pre-LN (Lemma 3)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }, g);
      return {
        update: function (t) {
          flat.setAttribute("opacity", clamp(t * 3, 0, 1));
          fl.setAttribute("opacity", clamp(t * 3 - 0.2, 0, 1));
          lo.setAttribute("opacity", clamp(t * 3 - 0.35, 0, 1));
          lol.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          hi.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          hil.setAttribute("opacity", clamp(t * 3 - 0.65, 0, 1));
          tk.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 5: the warm-up ablation ---- */
  step("Warm-up length is a fragile hyper-parameter - too short and BLEU swings from 31 to 2.7.",
    "Tw = 500 warm-up is too short: 31.16 at lr 5e-4, 2.77 at lr 1e-3. SGD w/o warm-up: ~0.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · the warm-up ablation", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 170, "IWSLT14 De-En · 15 epochs · Adam (Fig. 2)", { "font-size": 15, fill: C.sub });
      var base = 420;
      S("line", { x1: 150, y1: base, x2: 830, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var v = 10; v <= 40; v += 10) {
        S("line", { x1: 150, y1: base - v * 5, x2: 830, y2: base - v * 5, stroke: C.line, "stroke-width": 0.5 }, g);
        TX(g, 140, base - v * 5 + 4, String(v), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      }
      TX(g, 140, base + 4, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var specs = [
        { cx: 240, val: 8.45, color: C.red, vtxt: "8.45", l1: "no warm-up", l2: "" },
        { cx: 420, val: 31.16, color: C.orange, vtxt: "31.16", l1: "Tw=500", l2: "lr 5e-4" },
        { cx: 600, val: 2.77, color: C.red, vtxt: "2.77", l1: "Tw=500", l2: "lr 1e-3" },
        { cx: 780, val: 34, color: C.teal, vtxt: "~34", l1: "warm-up", l2: "4000 steps" }
      ];
      var bars = [];
      for (var i = 0; i < specs.length; i++) {
        var sp = specs[i];
        var r = S("rect", { x: sp.cx - 50, y: base, width: 100, height: 0, rx: 5, fill: sp.color }, g);
        var vt = TX(g, sp.cx, base - 12, "", { "font-size": 20, "font-weight": 800, fill: sp.color, "text-anchor": "middle", opacity: 0 });
        bars.push({ r: r, vt: vt, sp: sp });
        TX(g, sp.cx, 446, sp.l1, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        if (sp.l2) TX(g, sp.cx, 462, sp.l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var take = TX(g, 480, 488, "short warm-up works only at the right learning rate - a fragile balance", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], p = ease(clamp(t * 1.5 - i * 0.12, 0, 1));
            var h = b.sp.val * 5 * p;
            b.r.setAttribute("y", base - h);
            b.r.setAttribute("height", h);
            b.vt.setAttribute("y", base - h - 10);
            b.vt.setAttribute("opacity", p);
            b.vt.textContent = b.sp.vtxt === "~34" ? "~" + Math.round(34 * p) : (parseFloat(b.sp.vtxt) * p).toFixed(2);
          }
          take.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 6: headline - Pre-LN removes the warm-up crutch ---- */
  step("Pre-LN trains with no warm-up: same or better quality, 40% faster BERT pre-training, 35.5 BLEU on IWSLT14.",
    "Pre-LN: 35.5 test BLEU IWSLT14; BERT-base trains 40% faster with no warm-up (reported).",
    function (g) {
      TX(g, 40, 128, "Scene 6 · Pre-LN removes the warm-up crutch", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var cards = [
        { x: 45, val: "0", color: C.teal, label: "warm-up steps needed", sub: "Pre-LN trains with no warm-up stage", counter: null },
        { x: 340, val: "0%", color: C.orange, label: "faster BERT pre-training", sub: "reported, vs 10k-step warm-up", counter: { to: 40, fmt: function (p) { return Math.round(40 * p) + "%"; } } },
        { x: 635, val: "0.0", color: C.blue, label: "test BLEU, IWSLT14 De-En", sub: "state of the art at publication", counter: { to: 35.5, fmt: function (p) { return (35.5 * p).toFixed(1); } } }
      ];
      var vals = [];
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i];
        S("rect", { x: cd.x, y: 160, width: 280, height: 130, rx: 12, fill: "#182029", stroke: C.line }, g);
        var vt = TX(g, cd.x + 140, 230, cd.val, { "font-size": 40, "font-weight": 800, fill: cd.color, "text-anchor": "middle" });
        TX(g, cd.x + 140, 258, cd.label, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, cd.x + 140, 278, cd.sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        vals.push({ el: vt, counter: cd.counter });
      }
      var r1 = TX(g, 90, 352, "Post-LN + BERT: needs 10k warm-up steps at lr 1e-4; diverges at 3e-4", { "font-size": 15, fill: C.red, opacity: 0 });
      var r2 = TX(g, 90, 392, "Pre-LN + BERT: stable at 3e-4 with no warm-up; 9th checkpoint ~ Post-LN's 15th", { "font-size": 15, fill: C.teal, opacity: 0 });
      var fin = TX(g, 480, 445, "the fix was architectural, not an optimizer trick", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < vals.length; i++) {
            var v = vals[i];
            if (v.counter) v.el.textContent = v.counter.fmt(ease(clamp(t * 1.4, 0, 1)));
          }
          r1.setAttribute("opacity", clamp(t * 2.5 - 0.2, 0, 1));
          r2.setAttribute("opacity", clamp(t * 2.5 - 0.45, 0, 1));
          fin.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Where LayerNorm sits changes everything", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "On Layer Normalization in the Transformer Architecture · ICML 2020 · Post-LN vs Pre-LN", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();