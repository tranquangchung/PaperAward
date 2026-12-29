/* Knowledge Neurons in Pretrained Transformers — animated explainer.
 * Damai Dai, Li Dong, Yaru Hao, Zhifang Sui, Baobao Chang, Furu Wei — ACL 2021.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/low-rank-multimodal-fusion-acl2018.js.
 * Usage: <script src="assets/anim/knowledge-neurons-acl2021.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: one cloze question ---- */
  step(
    "Step 1: probing a fact is a single masked-token question. Ask BERT 'The capital of Ireland is [MASK].' and it answers 'Dublin' — so the fact must live somewhere inside those 12 layers.",
    "Step 1 of 6 — ask one cloze question",
    function (g) {
      var prompt = S("g", { opacity: 0 }, g);
      CARD(prompt, 60, 140, 400, 96, C.blue);
      TX(prompt, 80, 178, "The capital of Ireland is [MASK].", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(prompt, 80, 208, "one masked token = one question", { "font-size": 14, fill: C.dim });
      var arrow1 = ARR(g, 470, 188, 538, 188, C.dim, 3);
      var bert = S("g", { opacity: 0 }, g);
      CARD(bert, 546, 140, 152, 96, C.purple);
      TX(bert, 622, 180, "BERT", { "font-size": 22, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(bert, 622, 204, "12 layers,", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(bert, 622, 222, "each with an FFN", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var arrow2 = ARR(g, 706, 188, 762, 188, C.dim, 3);
      var out = S("g", { opacity: 0 }, g);
      TX(out, 770, 150, "P(next word):", { "font-size": 14, fill: C.sub });
      var rows = [
        { name: "Dublin", frac: 0.86, col: C.teal },
        { name: "Éire", frac: 0.10, col: C.grey },
        { name: "Europe", frac: 0.05, col: C.grey }
      ];
      var bars = rows.map(function (r, i) {
        var y = 160 + i * 28;
        TX(out, 770, y + 14, r.name, { "font-size": 14, fill: C.sub });
        var b = BAR(out, 838, y, 92, 18, r.col);
        return { b: b, frac: r.frac };
      });
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 300, 700, 92, C.line);
      TX(note, 410, 334, "If the answer comes from inside the model,", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      TX(note, 410, 364, "some FFN neurons must have fired to produce 'Dublin'.", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          prompt.setAttribute("opacity", ph(t, 0, 0.16));
          arrow1.setAttribute("opacity", ph(t, 0.16, 0.26));
          bert.setAttribute("opacity", ph(t, 0.2, 0.34));
          arrow2.setAttribute("opacity", ph(t, 0.34, 0.42));
          out.setAttribute("opacity", ph(t, 0.38, 0.5));
          for (var i = 0; i < 3; i++) bars[i].b.set(ph(t, 0.42 + i * 0.07, 0.56 + i * 0.07) * bars[i].frac);
          note.setAttribute("opacity", ph(t, 0.7, 0.9));
        }
      };
    }
  );

  /* ---- Scene 2: FFN as key-value memory ---- */
  step(
    "Step 2: the hypothesis. An FFN is a key-value memory: each of its 3072 neurons is a drawer with a key (a column of W1 detecting a context) and a value (the matching row of W2 pushing an answer).",
    "Step 2 of 6 — FFN as key-value memory",
    function (g) {
      var blk = S("g", { opacity: 0 }, g);
      CARD(blk, 60, 130, 210, 80, C.line);
      TX(blk, 165, 162, "Self-attention", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(blk, 165, 188, "mixes tokens", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      ARR(blk, 165, 218, 165, 252, C.dim, 3);
      CARD(blk, 60, 260, 210, 80, C.orange);
      TX(blk, 165, 292, "FFN", { "font-size": 19, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(blk, 165, 318, "768 → 3072 → 768", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      ARR(g, 282, 300, 348, 300, C.dim, 3);
      var draw = S("g", { opacity: 0 }, g);
      var hot = 4, hx = 360 + hot * 68;
      for (var i = 0; i < 8; i++) {
        var x = 360 + i * 68, isHot = i === hot;
        CARD(draw, x, 262, 56, 76, isHot ? C.teal : C.line);
        TX(draw, x + 28, 306, String(i + 1), { "font-size": 15, "font-weight": 700, fill: isHot ? C.teal : C.dim, "text-anchor": "middle" });
      }
      TX(draw, 660, 250, "3072 drawers per layer (8 shown)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var kv = S("g", { opacity: 0 }, g);
      ARR(kv, hx + 28, 258, hx + 28, 220, C.teal, 2.5);
      CARD(kv, 496, 140, 330, 76, C.teal);
      TX(kv, 661, 170, "key — a column of W1", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(kv, 661, 196, "fires on the 'Ireland's capital' context", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      ARR(kv, hx + 28, 342, hx + 28, 386, C.teal, 2.5);
      CARD(kv, 496, 392, 330, 66, C.teal);
      TX(kv, 661, 418, "value — the matching row of W2", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(kv, 661, 442, "pushes P('Dublin') up", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 60, 420, "FFN(H) = gelu(H W1) W2", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(eq, 60, 450, "one fact per drawer: one column + one row", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          blk.setAttribute("opacity", ph(t, 0, 0.16));
          draw.setAttribute("opacity", ph(t, 0.14, 0.3));
          kv.setAttribute("opacity", ph(t, 0.36, 0.56));
          eq.setAttribute("opacity", ph(t, 0.66, 0.86));
        }
      };
    }
  );

  /* ---- Scene 3: integrated-gradients scan ---- */
  step(
    "Step 3: scan all 3072 neurons of a layer with integrated gradients — average the gradient along m = 20 paths from a masked baseline to the real prompt — and keep every neuron scoring above t = 0.2 × max.",
    "Step 3 of 6 — attribution scan",
    function (g) {
      var hdr = S("g", { opacity: 0 }, g);
      TX(hdr, 70, 128, "Attribution scores of one FFN layer (30 of 3072 shown):", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var scores = [0.08, 0.12, 0.10, 0.14, 0.95, 0.06, 0.11, 0.09, 0.13, 0.07,
        0.85, 0.10, 0.12, 0.08, 0.14, 0.09, 0.11, 0.90, 0.07, 0.12,
        0.10, 0.13, 0.72, 0.08, 0.11, 0.12, 0.91, 0.06, 0.10, 0.13];
      var cells = [];
      for (var i = 0; i < 30; i++) {
        var col = i % 10, row = Math.floor(i / 10);
        var x = 70 + col * 60, y = 146 + row * 48;
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, x, y, 54, 40, C.line);
        var b = BAR(grp, x + 4, y + 27, 46, 7, C.grey);
        cells.push({ grp: grp, b: b, s: scores[i] });
      }
      var lit = S("g", { opacity: 0 }, g);
      [4, 10, 17, 22, 26].forEach(function (i) {
        var col = i % 10, row = Math.floor(i / 10);
        var x = 70 + col * 60, y = 146 + row * 48;
        S("rect", { x: x - 2, y: y - 2, width: 58, height: 44, rx: 11, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, lit);
      });
      var side = S("g", { opacity: 0 }, g);
      CARD(side, 700, 146, 200, 136, C.purple);
      TX(side, 800, 176, "integrated grads", { "font-size": 16, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(side, 800, 202, "m = 20 paths", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(side, 800, 226, "masked baseline x′ →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(side, 800, 246, "real prompt x, averaged", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var thr = S("g", { opacity: 0 }, g);
      CARD(thr, 70, 316, 830, 56, C.line);
      TX(thr, 485, 350, "keep neurons with score > t, where t = 0.2 × max score", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 485, 412, "Five candidates light up — the neurons most responsible for the answer.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          hdr.setAttribute("opacity", ph(t, 0, 0.1));
          for (var i = 0; i < 30; i++) {
            var d = (i % 10) * 0.008 + Math.floor(i / 10) * 0.03;
            cells[i].grp.setAttribute("opacity", ph(t, 0.06 + d, 0.16 + d));
            cells[i].b.set(ph(t, 0.1 + d, 0.26 + d) * cells[i].s);
          }
          side.setAttribute("opacity", ph(t, 0.4, 0.52));
          thr.setAttribute("opacity", ph(t, 0.54, 0.66));
          lit.setAttribute("opacity", ph(t, 0.68, 0.82));
          note.setAttribute("opacity", ph(t, 0.84, 0.96));
        }
      };
    }
  );

  /* ---- Scene 4: prompt overlap refinement ---- */
  step(
    "Step 4: a rephrasing test. Re-run the probe with several paraphrases of the same prompt and keep only the neurons whose activation overlaps across all of them — typically 2 to 5 knowledge neurons survive.",
    "Step 4 of 6 — stable across rephrasings",
    function (g) {
      var prompts = [
        { y: 138, txt: "The capital of Ireland is [MASK]." },
        { y: 202, txt: "Ireland's capital is [MASK]." },
        { y: 266, txt: "The capital in Ireland is [MASK]." }
      ];
      var pg = prompts.map(function (p, i) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, 60, p.y, 320, 52, C.blue);
        TX(grp, 76, p.y + 24, "prompt " + (i + 1), { "font-size": 12, fill: C.dim });
        TX(grp, 76, p.y + 44, p.txt, { "font-size": 15, "font-weight": 700, fill: C.ink });
        return grp;
      });
      ARR(g, 390, 215, 440, 215, C.dim, 3);
      var survivors = [0, 2, 4];
      var chips = [];
      for (var i = 0; i < 7; i++) {
        var y = 128 + i * 42;
        var grp = S("g", { opacity: 0 }, g);
        var keep = survivors.indexOf(i) >= 0;
        var r = CARD(grp, 452, y, 150, 34, keep ? C.teal : C.line);
        TX(grp, 466, y + 23, "neuron " + (i + 1), { "font-size": 14, "font-weight": 700, fill: keep ? C.teal : C.sub });
        var x = S("line", { x1: 576, y1: y + 8, x2: 592, y2: y + 26, stroke: C.red, "stroke-width": 3, opacity: 0 }, grp);
        var x2 = S("line", { x1: 592, y1: y + 8, x2: 576, y2: y + 26, stroke: C.red, "stroke-width": 3, opacity: 0 }, grp);
        chips.push({ grp: grp, keep: keep, x1: x, x2: x2 });
      }
      TX(g, 527, 116, "candidates from prompt 1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var keepCard = S("g", { opacity: 0 }, g);
      CARD(keepCard, 660, 128, 240, 176, C.teal);
      TX(keepCard, 780, 160, "knowledge neurons", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(keepCard, 780, 188, "fire on every rephrasing", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(keepCard, 780, 216, "of this one fact —", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(keepCard, 780, 248, "2 to 5 per fact", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 485, 452, "Start the overlap threshold p% low, raise it until only a handful of neurons remain.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) pg[i].setAttribute("opacity", ph(t, i * 0.1, i * 0.1 + 0.12));
          for (var j = 0; j < 7; j++) {
            var c = chips[j];
            c.grp.setAttribute("opacity", ph(t, 0.3 + j * 0.03, 0.4 + j * 0.03));
            if (!c.keep) {
              var f = ph(t, 0.5, 0.62);
              c.grp.setAttribute("opacity", 1 - f * 0.75);
              c.x1.setAttribute("opacity", ph(t, 0.56, 0.66));
              c.x2.setAttribute("opacity", ph(t, 0.56, 0.66));
            }
          }
          keepCard.setAttribute("opacity", ph(t, 0.66, 0.8));
          note.setAttribute("opacity", ph(t, 0.84, 0.96));
        }
      };
    }
  );

  /* ---------- scene 5: causation check (suppress / amplify) ---------- */
  step(
    "Causation check — suppress or amplify those neurons and P('Dublin') obeys.",
    "BERT-Large: silencing the knowledge neurons cuts P('Dublin') by 29.03%; amplifying them boosts it by 31.17%.",
    function (g) {
      /* left panel: suppress */
      CARD(g, 60, 116, 390, 246, C.red);
      TX(g, 80, 152, "Suppress the neurons", { "font-size": 19, "font-weight": 700, fill: C.red });
      TX(g, 80, 178, "relative P('Dublin') — baseline = dashed line", { "font-size": 13, fill: C.sub });
      S("line", { x1: 280, y1: 196, x2: 280, y2: 290, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      var greyL = BAR(g, 80, 200, 280, 14, C.grey); greyL.set(0.714);
      var redBar = BAR(g, 80, 224, 280, 14, C.red);
      var redLab = TX(g, 80, 262, "P('Dublin') × 0.709", { "font-size": 14, fill: C.red });
      var redBig = TX(g, 80, 322, "−29.03%", { "font-size": 36, "font-weight": 800, fill: C.red });
      /* right panel: amplify */
      CARD(g, 510, 116, 390, 246, C.teal);
      TX(g, 530, 152, "Amplify the neurons", { "font-size": 19, "font-weight": 700, fill: C.teal });
      TX(g, 530, 178, "relative P('Dublin') — baseline = dashed line", { "font-size": 13, fill: C.sub });
      S("line", { x1: 730, y1: 196, x2: 730, y2: 290, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      var greyR = BAR(g, 530, 200, 280, 14, C.grey); greyR.set(0.714);
      var tealBar = BAR(g, 530, 224, 280, 14, C.teal);
      var tealLab = TX(g, 530, 262, "P('Dublin') × 1.311", { "font-size": 14, fill: C.teal });
      var tealBig = TX(g, 530, 322, "+31.17%", { "font-size": 36, "font-weight": 800, fill: C.teal });
      TX(g, 60, 412, "Flip a handful of neurons and the fact moves with them — causation, not correlation.", { "font-size": 16, fill: C.sub });
      redBig.setAttribute("opacity", 0); tealBig.setAttribute("opacity", 0);
      redLab.setAttribute("opacity", 0); tealLab.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var f = ph(t, 0.22, 0.62), o = ph(t, 0.5, 0.78);
          redBar.set(0.714 - 0.208 * f);
          tealBar.set(0.714 + 0.222 * f);
          redBig.setAttribute("opacity", o.toFixed(3));
          redLab.setAttribute("opacity", o.toFixed(3));
          tealBig.setAttribute("opacity", o.toFixed(3));
          tealLab.setAttribute("opacity", o.toFixed(3));
        }
      };
    }
  );

  /* ---------- scene 6: value-slot surgery (erase / update) ---------- */
  step(
    "Value-slot surgery — erase a fact or write a new one, no retraining.",
    "One row of W2 per edit: erase with λ1 = 1, update with λ2 = 8. On BINGREL 48.5% of edits succeed vs 4.7% for fine-tuning.",
    function (g) {
      CARD(g, 380, 110, 200, 66, C.purple);
      TX(g, 480, 136, "knowledge neuron", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      TX(g, 480, 160, "value slot: 'Dublin'", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.teal });
      ARR(g, 430, 176, 280, 244, C.red, 3);
      ARR(g, 530, 176, 680, 244, C.teal, 3);
      /* erase branch */
      CARD(g, 100, 248, 340, 124, C.red);
      TX(g, 120, 278, "ERASE the fact", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g, 120, 304, "FFN(val) ← FFN − λ₁·FFN(val)old,  λ₁ = 1", { "font-size": 14, fill: C.ink });
      TX(g, 120, 336, "P('Dublin')", { "font-size": 13, fill: C.sub });
      var eraseBar = BAR(g, 212, 325, 190, 13, C.red);
      /* update branch */
      CARD(g, 520, 248, 340, 124, C.teal);
      TX(g, 540, 278, "UPDATE the fact", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 540, 304, "FFN(val) ← FFN + λ₂·FFN(val)new,  λ₂ = 8", { "font-size": 14, fill: C.ink });
      TX(g, 540, 336, "P(new value)", { "font-size": 13, fill: C.sub });
      var updBar = BAR(g, 650, 325, 170, 13, C.teal);
      TX(g, 60, 414, "FFN(val)  =  FFN  −  Σ λ₁·FFN(val)old  +  Σ λ₂·FFN(val)new", { "font-size": 16, fill: C.sub });
      TX(g, 60, 448, "No retraining — each edit touches one row of W2. On BINGREL, 48.5% of edits succeed vs 4.7% for fine-tuning.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var f = ph(t, 0.25, 0.7);
          eraseBar.set(0.78 - 0.72 * f);
          updBar.set(0.08 + 0.8 * f);
        }
      };
    }
  );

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
    TX(svg, 40, 54, "Knowledge neurons: drawers that store facts", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Scan BERT's FFN with integrated gradients for the neurons behind a fact — then erase or rewrite them.", { "font-size": 17, fill: C.sub });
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