/* ViLD: Open-vocabulary Object Detection via Vision and Language Knowledge Distillation (ICLR 2022)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vild-iclr2022.js"></script>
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
  function st(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var DUR = 2600, HOLD = 500;

  /* ============ scene 1 — base vs novel: the setup ============ */
  step("LVIS holds 1,203 categories: 866 base ones with full box labels, and 337 rare novel ones held out — the detector must still name them with zero boxes.",
    "Train on 866 base categories; at test time the vocabulary can name any of the 337 novel ones",
    function (g) {
      /* left card: LVIS split */
      var card = S("rect", { x: 60, y: 110, width: 400, height: 290, rx: 12, fill: "#131a22", stroke: C.line }, g);
      var t0 = TX(g, 80, 142, "LVIS v1 — 1,203 categories", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var baseR = S("rect", { x: 80, y: 160, width: 360, height: 86, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1 }, g);
      TX(g, 96, 188, "Base — 866 categories", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 96, 212, "frequent + common, full box labels", { "font-size": 14 });
      TX(g, 96, 232, "dog · car · person · …", { "font-size": 13, fill: C.dim });
      var novR = S("rect", { x: 80, y: 262, width: 360, height: 118, rx: 8, fill: "rgba(192,132,252,0.07)", stroke: C.violet, "stroke-dasharray": "6 5" }, g);
      TX(g, 96, 290, "Novel — 337 rare categories", { "font-size": 17, "font-weight": 700, fill: C.violet });
      TX(g, 96, 314, "held out — 0 training boxes", { "font-size": 14 });
      var chips = [], names = ["canoe", "accordion", "steeple"], i;
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 96 + i * 108, y: 330, width: 98, height: 30, rx: 15, fill: "rgba(192,132,252,0.15)", stroke: C.violet, "stroke-width": 1 }, cg);
        TX(cg, 145 + i * 108, 350, names[i], { "font-size": 14, fill: C.violet, "text-anchor": "middle" });
        chips.push(cg);
      }
      /* right: pipeline */
      var pg = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 140, width: 150, height: 110, rx: 8, fill: "#10161d", stroke: C.line }, pg);
      S("rect", { x: 524, y: 162, width: 52, height: 40, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2 }, pg);
      TX(pg, 550, 186, "dog", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var qBox = S("rect", { x: 594, y: 198, width: 52, height: 38, rx: 3, fill: "none", stroke: C.violet, "stroke-width": 2, "stroke-dasharray": "5 4" }, pg);
      TX(pg, 620, 220, "canoe?", { "font-size": 12, fill: C.violet, "text-anchor": "middle" });
      TX(pg, 585, 274, "one image", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var pBoxes = [], pLbl = ["Mask R-CNN 2nd stage", "class-agnostic region head", "score vs text embeddings"];
      for (i = 0; i < 3; i++) {
        var py = 140 + i * 44;
        S("rect", { x: 700, y: py, width: 210, height: 34, rx: 8, fill: "#131a22", stroke: C.line }, pg);
        TX(pg, 805, py + 22, pLbl[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        pBoxes.push(pg);
        if (i < 2) S("line", { x1: 805, y1: py + 34, x2: 805, y2: py + 44, stroke: C.dim, "stroke-width": 1.5 }, pg);
      }
      S("line", { x1: 660, y1: 195, x2: 700, y2: 157, stroke: C.dim, "stroke-width": 1.5 }, pg);
      var note = TX(g, 480, 330, "At test time, novel categories are just", { "font-size": 14, fill: C.dim });
      var note2 = TX(g, 480, 352, "new text vectors — no retraining", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var a = st(t, 0, 0.15);
          card.setAttribute("opacity", a); t0.setAttribute("opacity", a);
          var b = st(t, 0.12, 0.3);
          baseR.setAttribute("opacity", b);
          var c = st(t, 0.3, 0.5);
          novR.setAttribute("opacity", c);
          for (i = 0; i < 3; i++) chips[i].setAttribute("opacity", st(t, 0.4 + i * 0.08, 0.55 + i * 0.08));
          pg.setAttribute("opacity", st(t, 0.25, 0.45));
          qBox.setAttribute("opacity", 0.6 + 0.4 * Math.abs(Math.sin(t * 6)));
          note.setAttribute("opacity", st(t, 0.6, 0.8));
          note2.setAttribute("opacity", st(t, 0.7, 0.9));
        }
      };
    });

  /* ============ scene 2 — ViLD-text: frozen text classifier ============ */
  step("ViLD-text: each proposal region is embedded, then scored against frozen CLIP text embeddings plus one learned background vector — trained with cross-entropy at temperature τ = 0.01.",
    "The classifier is just frozen text embeddings plus one learned background vector",
    function (g) {
      /* image with proposal */
      S("rect", { x: 60, y: 140, width: 160, height: 140, rx: 8, fill: "#10161d", stroke: C.line }, g);
      var rBox = S("rect", { x: 88, y: 178, width: 96, height: 72, rx: 3, fill: "rgba(192,132,252,0.10)", stroke: C.violet, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, 136, 218, "r", { "font-size": 18, "font-weight": 800, fill: C.violet, "text-anchor": "middle" });
      TX(g, 140, 302, "proposal region", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 220, y1: 210, x2: 262, y2: 210, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("polygon", { points: "262,205 272,210 262,215", fill: C.dim }, g);
      /* region head */
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: 272, y: 178, width: 168, height: 64, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, head);
      TX(head, 356, 204, "RoI head  R(·)", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(head, 356, 226, "class-agnostic", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 440, y1: 210, x2: 478, y2: 210, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("polygon", { points: "478,205 488,210 478,215", fill: C.dim }, g);
      var eR = S("g", { opacity: 0 }, g);
      S("rect", { x: 488, y: 188, width: 64, height: 44, rx: 8, fill: "rgba(90,167,240,0.12)", stroke: C.blue }, eR);
      TX(eR, 520, 215, "e_r", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      /* text embedding chips + sim bars */
      var rows = [
        { y: 122, lbl: "a photo of dog", col: C.teal, sim: 0.28, frozen: true },
        { y: 190, lbl: "a photo of canoe", col: C.violet, sim: 0.86, frozen: true },
        { y: 258, lbl: "background  e_bg", col: C.orange, sim: 0.4, frozen: false }
      ];
      var bars = [], chipGs = [], j;
      for (j = 0; j < rows.length; j++) {
        var row = rows[j];
        var cg = S("g", { opacity: 0 }, g);
        S("line", { x1: 552, y1: 210, x2: 606, y2: row.y + 16, stroke: C.line, "stroke-width": 1 }, cg);
        var hl = row.sim > 0.6;
        S("rect", { x: 606, y: row.y, width: 240, height: 32, rx: 16, fill: hl ? "rgba(192,132,252,0.16)" : "#131a22", stroke: row.col, "stroke-width": hl ? 2 : 1 }, cg);
        TX(cg, 622, row.y + 21, row.lbl, { "font-size": 14, fill: hl ? C.violet : C.sub });
        if (row.frozen) TX(cg, 830, row.y + 21, "frozen", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
        chipGs.push(cg);
        var bar = S("rect", { x: 606, y: row.y + 36, width: 0, height: 7, rx: 3, fill: row.col, opacity: 0.85 }, g);
        bars.push({ el: bar, w: row.sim * 240, t0: 0.35 + j * 0.12 });
      }
      var formula = TX(g, 60, 372, "softmax(z / τ),  τ = 0.01  →  cross-entropy over N proposals", { "font-size": 15, fill: C.sub });
      var formula2 = TX(g, 60, 396, "background score doubles as objectness at inference", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var d = st(t, 0.05, 0.2);
          rBox.setAttribute("opacity", d);
          head.setAttribute("opacity", st(t, 0.15, 0.3));
          eR.setAttribute("opacity", st(t, 0.25, 0.4));
          for (j = 0; j < 3; j++) chipGs[j].setAttribute("opacity", st(t, 0.3 + j * 0.1, 0.45 + j * 0.1));
          for (j = 0; j < bars.length; j++) {
            var p = st(t, bars[j].t0, bars[j].t0 + 0.18);
            bars[j].el.setAttribute("width", bars[j].w * p);
          }
          formula.setAttribute("opacity", st(t, 0.6, 0.75));
          formula2.setAttribute("opacity", st(t, 0.7, 0.85));
        }
      };
    });

  /* ============ scene 3 — ViLD-image: L1 pull toward CLIP ============ */
  step("ViLD-image distills the teacher's crop embeddings: over offline proposals (base and novel alike) the projected region embedding is pulled toward the frozen CLIP embedding with an L1 loss.",
    "ViLD-image pulls each region embedding toward the frozen CLIP embedding of its crop (L1)",
    function (g) {
      /* teacher path (top) */
      var top = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 128, width: 120, height: 80, rx: 6, fill: "#10161d", stroke: C.line }, top);
      S("rect", { x: 100, y: 146, width: 62, height: 44, rx: 3, fill: "none", stroke: C.violet, "stroke-width": 2, "stroke-dasharray": "5 4" }, top);
      TX(top, 140, 226, "proposal crop", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 200, y1: 168, x2: 240, y2: 168, stroke: C.dim, "stroke-width": 1.5 }, top);
      S("polygon", { points: "240,163 250,168 240,173", fill: C.dim }, top);
      S("rect", { x: 250, y: 140, width: 220, height: 56, rx: 10, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, top);
      TX(top, 360, 163, "CLIP image encoder", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(top, 360, 184, "frozen · run offline once", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 470, y1: 168, x2: 510, y2: 168, stroke: C.dim, "stroke-width": 1.5 }, top);
      S("polygon", { points: "510,163 520,168 510,173", fill: C.dim }, top);
      S("rect", { x: 520, y: 146, width: 160, height: 44, rx: 8, fill: "rgba(245,166,35,0.12)", stroke: C.orange }, top);
      TX(top, 600, 174, "e_img  (teacher)", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      /* student path (bottom) */
      var bot = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 268, width: 120, height: 80, rx: 6, fill: "#10161d", stroke: C.line }, bot);
      S("rect", { x: 100, y: 286, width: 62, height: 44, rx: 3, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 2 }, bot);
      TX(bot, 140, 366, "online proposals", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 200, y1: 308, x2: 240, y2: 308, stroke: C.dim, "stroke-width": 1.5 }, bot);
      S("polygon", { points: "240,303 250,308 240,313", fill: C.dim }, bot);
      S("rect", { x: 250, y: 280, width: 220, height: 56, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, bot);
      TX(bot, 360, 303, "RoI head + projection", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(bot, 360, 324, "trained end-to-end", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 470, y1: 308, x2: 510, y2: 308, stroke: C.dim, "stroke-width": 1.5 }, bot);
      S("polygon", { points: "510,303 520,308 510,313", fill: C.dim }, bot);
      S("rect", { x: 520, y: 286, width: 160, height: 44, rx: 8, fill: "rgba(90,167,240,0.12)", stroke: C.blue }, bot);
      TX(bot, 600, 314, "e_r  (student)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      /* L1 link */
      var link = S("g", { opacity: 0 }, g);
      S("line", { x1: 600, y1: 196, x2: 600, y2: 280, stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, link);
      S("polygon", { points: "594,272 600,284 606,272", fill: C.red }, link);
      S("rect", { x: 616, y: 222, width: 58, height: 30, rx: 8, fill: "rgba(244,88,122,0.14)", stroke: C.red }, link);
      TX(link, 645, 243, "L1", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      /* notes */
      var n1 = TX(g, 80, 398, "Offline proposals contain base AND novel objects — the teacher names them all", { "font-size": 14, fill: C.sub });
      var n2 = TX(g, 80, 420, "crop ensembles (1× and 1.5×) are averaged and renormalized", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          top.setAttribute("opacity", st(t, 0.05, 0.25));
          bot.setAttribute("opacity", st(t, 0.3, 0.5));
          var p = st(t, 0.55, 0.75);
          link.setAttribute("opacity", p);
          link.children[0].setAttribute("stroke-dashoffset", -60 * t);
          n1.setAttribute("opacity", st(t, 0.7, 0.85));
          n2.setAttribute("opacity", st(t, 0.8, 0.95));
        }
      };
    });

  /* ============ scene 4 — combined loss + the trade-off (Table 7) ============ */
  step("Both losses combine as L = L_text + w·L_image. Table 7 shows L1 beats L2 for novel APr (10.4 → 17.3), and the two-head ensemble reaches 16.6 (Table 3).",
    "The L1 pull lifts novel APr from 10.4 to 17.3; two-head ensembling reaches 16.6",
    function (g) {
      /* loss formula card */
      var fc = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 112, width: 420, height: 56, rx: 10, fill: "#131a22", stroke: C.line }, fc);
      TX(fc, 290, 148, "L  =  L_text  +  w · L_image      (w = 0.5)", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* Table 7 bars */
      var title = TX(g, 80, 200, "Novel APr · Mask R-CNN R50 (Table 7)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var Y1 = 370, vals = [10.4, 12.4, 12.9, 17.3], lbls = ["none", "L2  w=1.0", "L1  w=0.05", "L1  w=1.0"], i;
      S("line", { x1: 90, y1: Y1, x2: 540, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], vTxs = [], lTxs = [];
      for (i = 0; i < 4; i++) {
        var x = 120 + i * 100, h = vals[i] / 20 * 156, col = i === 3 ? C.teal : C.blue;
        var b = S("rect", { x: x, y: Y1, width: 64, height: 0, rx: 4, fill: col, opacity: i === 3 ? 1 : 0.55 }, g);
        bars.push({ el: b, h: h });
        var v = TX(g, x + 32, Y1 - 8, String(vals[i]), { "font-size": 16, "font-weight": 700, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
        vTxs.push(v);
        lTxs.push(TX(g, x + 32, Y1 + 22, lbls[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      }
      /* right card: ensemble */
      var rows = [
        { y: 218, s: "ViLD-ensemble", sz: 18, w: 800, c: C.ink },
        { y: 248, s: "two identical heads,", sz: 15, c: C.sub },
        { y: 272, s: "geometric mean, λ = 2/3", sz: 15, c: C.sub },
        { y: 306, s: "16.1  →  16.6 novel APr", sz: 17, w: 800, c: C.teal },
        { y: 330, s: "CLIP teacher, w = 0.5 (Table 3)", sz: 13, c: C.dim }
      ];
      var card = S("rect", { x: 580, y: 190, width: 320, height: 170, rx: 12, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
      var rTxs = [];
      for (i = 0; i < rows.length; i++) {
        var a = { "font-size": rows[i].sz, fill: rows[i].c };
        if (rows[i].w) a["font-weight"] = rows[i].w;
        rTxs.push(TX(g, 604, rows[i].y, rows[i].s, a));
      }
      return {
        update: function (t) {
          fc.setAttribute("opacity", st(t, 0, 0.15));
          title.setAttribute("opacity", st(t, 0.1, 0.25));
          for (i = 0; i < 4; i++) {
            var p = st(t, 0.2 + i * 0.1, 0.38 + i * 0.1);
            bars[i].el.setAttribute("height", bars[i].h * p);
            bars[i].el.setAttribute("y", Y1 - bars[i].h * p);
            vTxs[i].setAttribute("opacity", p);
            vTxs[i].setAttribute("y", Y1 - bars[i].h * p - 8);
          }
          card.setAttribute("opacity", st(t, 0.5, 0.62));
          for (i = 0; i < rTxs.length; i++) rTxs[i].setAttribute("opacity", st(t, 0.55 + i * 0.07, 0.68 + i * 0.07));
        }
      };
    });

  /* ============ scene 5 — zero-box transfer (Table 5) ============ */
  step("Transfer needs no new boxes: keep the LVIS background embedding and swap in the target dataset's text vocabulary. On VOC, ViLD gets 72.2 AP50 with zero boxes vs 78.9 for fine-tuning (Table 5).",
    "Zero-box VOC transfer: 72.2 AP50 vs 78.9 for fine-tuning (Table 5)",
    function (g) {
      /* left card */
      var lc = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 120, width: 340, height: 190, rx: 12, fill: "#131a22", stroke: C.line }, lc);
      TX(lc, 90, 152, "LVIS-trained ViLD detector", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(lc, 90, 184, "keep the LVIS background embedding", { "font-size": 14 });
      TX(lc, 90, 208, "swap the text vocabulary", { "font-size": 14 });
      TX(lc, 90, 232, "zero new box annotations", { "font-size": 14, fill: C.teal });
      var dsT = TX(lc, 90, 272, "→  VOC · COCO · Objects365", { "font-size": 15, "font-weight": 700, fill: C.violet });
      S("line", { x1: 410, y1: 215, x2: 500, y2: 215, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g).setAttribute("class", "arr5");
      /* VOC bars */
      var title = TX(g, 520, 152, "VOC transfer, AP50 (Table 5)", { "font-size": 16, "font-weight": 700, fill: C.sub, opacity: 0 });
      title.setAttribute("class", "t5");
      var Y1 = 370, vals = [72.2, 78.9, 78.5], lbls = ["ViLD", "finetune", "supervised"], cols = [C.teal, C.dim, C.dim], i;
      var base = S("line", { x1: 530, y1: Y1, x2: 900, y2: Y1, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      base.setAttribute("class", "b5");
      var bars = [], vTxs = [];
      for (i = 0; i < 3; i++) {
        var x = 570 + i * 110, h = vals[i] / 80 * 190;
        var b = S("rect", { x: x, y: Y1, width: 64, height: 0, rx: 4, fill: cols[i], opacity: i === 0 ? 1 : 0.5 }, g);
        bars.push({ el: b, h: h });
        vTxs.push(TX(g, x + 32, Y1 - 8, String(vals[i]), { "font-size": 16, "font-weight": 700, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 32, Y1 + 22, lbls[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var note = TX(g, 70, 415, "COCO 55.6 vs 59.8 and O365 18.2 vs 23.9 fine-tuned — all with zero boxes (Table 5)", { "font-size": 13, fill: C.dim, opacity: 0 });
      note.setAttribute("class", "n5");
      return {
        update: function (t) {
          lc.setAttribute("opacity", st(t, 0, 0.2));
          var els = g.querySelectorAll(".arr5,.t5,.b5");
          for (var k = 0; k < els.length; k++) els[k].setAttribute("opacity", st(t, 0.2, 0.35));
          for (i = 0; i < 3; i++) {
            var p = st(t, 0.35 + i * 0.12, 0.55 + i * 0.12);
            bars[i].el.setAttribute("height", bars[i].h * p);
            bars[i].el.setAttribute("y", Y1 - bars[i].h * p);
            vTxs[i].setAttribute("opacity", p);
            vTxs[i].setAttribute("y", Y1 - bars[i].h * p - 8);
          }
          note.setAttribute("opacity", st(t, 0.7, 0.85));
        }
      };
    });

  /* ============ scene 6 — headline: LVIS novel APr (Table 3) ============ */
  step("Headline: on LVIS novel categories the R50 ViLD-ensemble hits 16.6 APr (vs 12.3 for Supervised-RFS); an ALIGN teacher reaches 26.3, trailing the 2020 Challenge winner by 3.7 APr.",
    "Novel mask APr: 16.6 (R50) · 26.3 (ALIGN teacher) — within 3.7 of the 2020 winner",
    function (g) {
      var title = TX(g, 90, 124, "LVIS v1 novel APr (Table 3)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      /* winner line */
      var Y1 = 380, i;
      var winY = Y1 - 30 / 30 * 220; /* 30.0 -> top */
      var wl = S("line", { x1: 90, y1: winY, x2: 560, y2: winY, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
      var wT = TX(g, 560, winY - 8, "2020 winner: 30.0", { "font-size": 13, fill: C.red, "text-anchor": "end", opacity: 0 });
      S("line", { x1: 90, y1: Y1, x2: 560, y2: Y1, stroke: C.line, "stroke-width": 1 }, g);
      var vals = [12.3, 10.1, 16.1, 16.6], lbls = ["Sup.-RFS", "ViLD-text", "ViLD", "ViLD-ens"], cols = [C.dim, C.blue, C.blue, C.teal];
      var bars = [], vTxs = [];
      for (i = 0; i < 4; i++) {
        var x = 130 + i * 100, h = vals[i] / 30 * 220;
        var b = S("rect", { x: x, y: Y1, width: 64, height: 0, rx: 4, fill: cols[i], opacity: i === 3 ? 1 : 0.6 }, g);
        bars.push({ el: b, h: h });
        vTxs.push(TX(g, x + 32, Y1 - 8, String(vals[i]), { "font-size": 16, "font-weight": 700, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 32, Y1 + 22, lbls[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      /* right card */
      var card = S("rect", { x: 610, y: 130, width: 300, height: 200, rx: 12, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
      var rows = [
        { y: 162, s: "Teacher swap:", sz: 15, c: C.sub },
        { y: 190, s: "CLIP ViT-B/32  →  16.6", sz: 15, c: C.sub },
        { y: 216, s: "ALIGN  →  26.3", sz: 16, w: 800, c: C.teal },
        { y: 250, s: "ViLD trails the winner", sz: 15, c: C.sub },
        { y: 274, s: "by only 3.7 APr", sz: 15, w: 700, c: C.ink },
        { y: 308, s: "same speed, no novel boxes", sz: 13, c: C.dim }
      ];
      var rTxs = [];
      for (i = 0; i < rows.length; i++) {
        var a = { "font-size": rows[i].sz, fill: rows[i].c };
        if (rows[i].w) a["font-weight"] = rows[i].w;
        rTxs.push(TX(g, 632, rows[i].y, rows[i].s, a));
      }
      var counters = makeCounters(g, [
        { x: 280, c: C.teal, label: "novel APr · ALIGN teacher" },
        { x: 720, c: C.ink, label: "novel APr · R50 ensemble" }
      ]);
      return {
        update: function (t) {
          title.setAttribute("opacity", st(t, 0, 0.12));
          for (i = 0; i < 4; i++) {
            var p = st(t, 0.1 + i * 0.09, 0.28 + i * 0.09);
            bars[i].el.setAttribute("height", bars[i].h * p);
            bars[i].el.setAttribute("y", Y1 - bars[i].h * p);
            vTxs[i].setAttribute("opacity", p);
            vTxs[i].setAttribute("y", Y1 - bars[i].h * p - 8);
          }
          var wp = st(t, 0.5, 0.62);
          wl.setAttribute("opacity", wp);
          wT.setAttribute("opacity", wp);
          card.setAttribute("opacity", st(t, 0.55, 0.68));
          for (i = 0; i < rTxs.length; i++) rTxs[i].setAttribute("opacity", st(t, 0.6 + i * 0.05, 0.72 + i * 0.05));
          var cp = st(t, 0.7, 0.95);
          counters.set([ (26.3 * cp).toFixed(1), (16.6 * cp).toFixed(1) ]);
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "ViLD: open-vocab detection via distillation",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Distilling a CLIP-style image–text model into a two-stage detector",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st_) {
      var g = S("g", { display: "none" }, svg);
      return { st: st_, g: g, api: st_.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();