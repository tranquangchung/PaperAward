/* Origin of Hallucinations ("On the Origin of Hallucinations in Conversational Models")
 * Dziri, Milton, Yu, Zaiane, Reddy - NAACL 2022.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/distilling-step-by-step-acl2023.js.
 * Usage: <script src="assets/anim/origin-of-hallucinations-naacl2022.js"></script>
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
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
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
  /* ---- Scene 1: three benchmarks ---- */
  step(
    "Step 1: three knowledge-grounded chat benchmarks - humans write the 'gold' responses against a knowledge snippet.",
    "Step 1 of 6 — the three benchmarks",
    function (g) {
      var q = S("g", { opacity: 0 }, g);
      CARD(q, 60, 118, 840, 64, C.orange);
      TX(q, 480, 148, "Is it the datasets or the models?", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(q, 480, 172, "a question about where hallucination starts", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      var w = S("g", { opacity: 0 }, g);
      CARD(w, 60, 210, 260, 210, C.blue);
      TX(w, 190, 244, "Wizard of Wikipedia", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(w, 190, 278, "82,722", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(w, 190, 300, "train dialogues", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(w, 190, 332, "knowledge: 27 words", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(w, 190, 352, "short, fact-like snippets", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(w, 190, 386, "crowd-worker chit-chat", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var c = S("g", { opacity: 0 }, g);
      CARD(c, 350, 210, 260, 210, C.teal);
      TX(c, 480, 244, "CMU-DOG", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(c, 480, 278, "78,136", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(c, 480, 300, "train dialogues", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(c, 480, 332, "knowledge: 215 words", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(c, 480, 352, "Wizard-of-Oz human chats", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(c, 480, 386, "grounded in DBPedia facts", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var t = S("g", { opacity: 0 }, g);
      CARD(t, 640, 210, 260, 210, C.purple);
      TX(t, 770, 244, "TopicalChat", { "font-size": 16, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(t, 770, 278, "292,215", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(t, 770, 300, "train dialogues", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(t, 770, 332, "knowledge: 300 words", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(t, 770, 352, "Reddit threads +", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(t, 770, 372, "retrieved articles", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 440, 840, 44, C.line);
      TX(note, 480, 468, "Every response - human or model - gets checked against its knowledge snippet.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t2) {
          q.setAttribute("opacity", ph(t2, 0, 0.2));
          w.setAttribute("opacity", ph(t2, 0.2, 0.4));
          c.setAttribute("opacity", ph(t2, 0.4, 0.6));
          t.setAttribute("opacity", ph(t2, 0.6, 0.8));
          note.setAttribute("opacity", ph(t2, 0.82, 0.97));
        }
      };
    }
  );

  /* ---- Scene 2: two taxonomies ---- */
  step(
    "Step 2: two taxonomies - BEGIN says how a response relates to the knowledge; VRM says what the speaker is doing.",
    "Step 2 of 6 — two taxonomies",
    function (g) {
      var b = S("g", { opacity: 0 }, g);
      CARD(b, 60, 122, 410, 240, C.red);
      TX(b, 265, 154, "BEGIN - relation to knowledge", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(b, 84, 188, "Entailment", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(b, 260, 188, "supported by the source", { "font-size": 13, fill: C.dim });
      TX(b, 84, 214, "Full Hallucination", { "font-size": 14, "font-weight": 700, fill: C.red });
      TX(b, 260, 214, "nothing supported", { "font-size": 13, fill: C.dim });
      TX(b, 84, 240, "Partial Hallucination", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(b, 260, 240, "mix of true + invented", { "font-size": 13, fill: C.dim });
      TX(b, 84, 266, "Generic", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(b, 260, 266, "safe small talk", { "font-size": 13, fill: C.dim });
      TX(b, 84, 292, "Uncooperative", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(b, 260, 292, "does not engage", { "font-size": 13, fill: C.dim });
      TX(b, 84, 330, "partial is the dominant mode everywhere", { "font-size": 12, fill: C.dim });

      var v = S("g", { opacity: 0 }, g);
      CARD(v, 500, 122, 400, 240, C.blue);
      TX(v, 700, 154, "VRM - speech act", { "font-size": 17, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(v, 524, 188, "Disclosure", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(v, 716, 188, "opinions, feelings", { "font-size": 12, fill: C.dim });
      TX(v, 524, 214, "Edification", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(v, 716, 214, "objective information", { "font-size": 12, fill: C.dim });
      TX(v, 524, 240, "Advisement", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(v, 716, 240, "guiding behaviour", { "font-size": 12, fill: C.dim });
      TX(v, 524, 266, "Confirmation", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(v, 716, 266, "agreement / shared memory", { "font-size": 12, fill: C.dim });
      TX(v, 524, 292, "Question / Acknowledge", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(v, 716, 292, "ask / mere receipt", { "font-size": 12, fill: C.dim });
      TX(v, 524, 330, "borrowed from psychology (Stiles 1992)", { "font-size": 12, fill: C.dim });

      var a = S("g", { opacity: 0 }, g);
      CARD(a, 60, 384, 840, 56, C.line);
      TX(a, 480, 408, "Same two annotators everywhere: linguistics-trained experts", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(a, 480, 430, "Fleiss kappa .89/.78 on WoW; + 4 vetted AMT workers on 4,000 WoW responses (.75/.61)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t2) {
          b.setAttribute("opacity", ph(t2, 0, 0.3));
          v.setAttribute("opacity", ph(t2, 0.3, 0.6));
          a.setAttribute("opacity", ph(t2, 0.62, 0.9));
        }
      };
    }
  );

  /* ---- Scene 3: the gold audit ---- */
  step(
    "Step 3: the gold audit - 62-67% of human responses contain content their own knowledge does not support.",
    "Step 3 of 6 — the gold audit",
    function (g) {
      TX(g, 60, 150, "Overall hallucination in GOLD responses (full + partial)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var rows = [
        { name: "WoW", pct: 62.0, sub: "19.7 full + 42.3 partial" },
        { name: "CMU-DOG", pct: 66.5, sub: "61.4 full + 5.1 partial" },
        { name: "TopicalChat", pct: 63.9, sub: "46.8 full + 17.1 partial" }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 185 + i * 85;
        var lab = S("g", { opacity: 0 }, g);
        TX(lab, 60, y + 28, rows[i].name, { "font-size": 16, "font-weight": 700, fill: C.sub });
        var bar = BAR(g, 240, y, 520, 34, C.red);
        var val = TX(g, 0, 0, "", { "font-size": 17, "font-weight": 800, fill: C.red });
        var sub = S("g", { opacity: 0 }, g);
        TX(sub, 240, y + 58, rows[i].sub, { "font-size": 13, fill: C.dim });
        bars.push({ lab: lab, bar: bar, val: val, sub: sub, pct: rows[i].pct });
      }
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 440, 840, 44, C.line);
      TX(note, 480, 468, "Scaling the audit up does not shrink it: WoW on 4,000 AMT-rated responses hits 74.4%.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t2) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var a0 = 0.05 + i * 0.24;
            b.lab.setAttribute("opacity", ph(t2, a0, a0 + 0.1));
            b.sub.setAttribute("opacity", ph(t2, a0 + 0.1, a0 + 0.2));
            var f = ph(t2, a0 + 0.05, a0 + 0.22);
            b.bar.set((b.pct / 100) * f);
            b.val.setAttribute("x", (240 + 520 * (b.pct / 100) * f + 12).toFixed(1));
            b.val.setAttribute("y", (185 + i * 85 + 24).toFixed(1));
            b.val.setAttribute("opacity", f.toFixed(2));
            b.val.textContent = (b.pct * f).toFixed(1) + "%";
          }
          note.setAttribute("opacity", ph(t2, 0.8, 0.95));
        }
      };
    }
  );

  /* ---- Scene 4: amplification ---- */
  step(
    "Step 4: models trained on those datasets hallucinate even more - GPT2 amplifies WoW to 81.2%.",
    "Step 4 of 6 — amplification (WoW)",
    function (g) {
      TX(g, 60, 150, "WoW overall hallucination: gold data vs models (Table 2)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var rows = [
        { name: "Gold (humans)", pct: 62.0, color: C.grey },
        { name: "GPT2", pct: 81.2, color: C.red },
        { name: "DoHA", pct: 68.5, color: C.purple },
        { name: "CTRL", pct: 36.0, color: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 180 + i * 70;
        var lab = S("g", { opacity: 0 }, g);
        TX(lab, 60, y + 26, rows[i].name, { "font-size": 16, "font-weight": 700, fill: C.sub });
        var bar = BAR(g, 240, y, 520, 30, rows[i].color);
        var val = TX(g, 0, 0, "", { "font-size": 17, "font-weight": 800, fill: rows[i].color });
        bars.push({ lab: lab, bar: bar, val: val, pct: rows[i].pct });
      }
      TX(g, 60, 478, "Same pattern on the other benchmarks: GPT2 79.0% on TopicalChat, 81.5% on CMU-DOG.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t2) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var a0 = 0.05 + i * 0.2;
            b.lab.setAttribute("opacity", ph(t2, a0, a0 + 0.08));
            var f = ph(t2, a0 + 0.04, a0 + 0.18);
            b.bar.set((b.pct / 100) * f);
            b.val.setAttribute("x", (240 + 520 * (b.pct / 100) * f + 12).toFixed(1));
            b.val.setAttribute("y", (180 + i * 70 + 22).toFixed(1));
            b.val.setAttribute("opacity", f.toFixed(2));
            b.val.textContent = (b.pct * f).toFixed(1) + "%";
          }
        }
      };
    }
  );

  /* ---- Scene 5: where errors hide ---- */
  step(
    "Step 5: hallucinations cluster in Disclosure responses - personal claims are where the data goes wrong.",
    "Step 5 of 6 — where errors hide",
    function (g) {
      TX(g, 60, 150, "Share of gold hallucinations that are Disclosure speech acts", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var rows = [
        { name: "WoW", pct: 50.9 },
        { name: "CMU-DOG", pct: 56.2 },
        { name: "TopicalChat", pct: 61.5 }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 185 + i * 72;
        var lab = S("g", { opacity: 0 }, g);
        TX(lab, 60, y + 28, rows[i].name, { "font-size": 16, "font-weight": 700, fill: C.sub });
        var bar = BAR(g, 240, y, 400, 34, C.blue);
        var val = TX(g, 0, 0, "", { "font-size": 17, "font-weight": 800, fill: C.blue });
        bars.push({ lab: lab, bar: bar, val: val, pct: rows[i].pct });
      }
      var side = S("g", { opacity: 0 }, g);
      CARD(side, 680, 185, 220, 216, C.teal);
      TX(side, 790, 218, ">70%", { "font-size": 28, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(side, 790, 246, "of entailed responses", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(side, 790, 266, "are Edification", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(side, 790, 306, "objective facts stay", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(side, 790, 326, "faithful; opinions", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(side, 790, 346, "are what breaks", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 440, 840, 44, C.line);
      TX(note, 480, 468, "Models trained here lean the same way - GPT2 amplifies disclosure-driven hallucination most.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t2) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            var a0 = 0.05 + i * 0.2;
            b.lab.setAttribute("opacity", ph(t2, a0, a0 + 0.08));
            var f = ph(t2, a0 + 0.04, a0 + 0.18);
            b.bar.set((b.pct / 100) * f);
            b.val.setAttribute("x", (240 + 400 * (b.pct / 100) * f + 12).toFixed(1));
            b.val.setAttribute("y", (185 + i * 72 + 24).toFixed(1));
            b.val.setAttribute("opacity", f.toFixed(2));
            b.val.textContent = (b.pct * f).toFixed(1) + "%";
          }
          side.setAttribute("opacity", ph(t2, 0.62, 0.8));
          note.setAttribute("opacity", ph(t2, 0.82, 0.96));
        }
      };
    }
  );

  /* ---- Scene 6: CTRL tradeoff + conclusion ---- */
  step(
    "Step 6: CTRL trades hallucination for uncooperativeness - 36.0% overall but 42.0% uncooperative on WoW.",
    "Step 6 of 6 — the tradeoff",
    function (g) {
      var win = S("g", { opacity: 0 }, g);
      CARD(win, 60, 122, 410, 210, C.teal);
      TX(win, 265, 154, "CTRL on WoW - what it wins", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(win, 84, 190, "overall hallucination", { "font-size": 14, fill: C.sub });
      TX(win, 446, 190, "36.0%", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "end" });
      TX(win, 84, 218, "(GPT2: 81.2%, gold: 62.0%)", { "font-size": 12, fill: C.dim });
      TX(win, 84, 250, "ROUGE-L vs knowledge", { "font-size": 14, fill: C.sub });
      TX(win, 446, 250, "51.3", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "end" });
      TX(win, 84, 278, "(GPT2: 27.0 - stays on topic)", { "font-size": 12, fill: C.dim });
      TX(win, 84, 310, "more entailed, less subjective content", { "font-size": 13, fill: C.dim });

      var pay = S("g", { opacity: 0 }, g);
      CARD(pay, 500, 122, 400, 210, C.red);
      TX(pay, 700, 154, "what it pays", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(pay, 524, 190, "uncooperative responses", { "font-size": 14, fill: C.sub });
      TX(pay, 876, 190, "42.0%", { "font-size": 15, "font-weight": 800, fill: C.red, "text-anchor": "end" });
      TX(pay, 524, 218, "vs 8.5% in gold - a +33.5 point swing", { "font-size": 12, fill: C.dim });
      TX(pay, 524, 254, "edification also amplified;", { "font-size": 13, fill: C.dim });
      TX(pay, 524, 274, "fewer disclosures, fewer opinions,", { "font-size": 13, fill: C.dim });
      TX(pay, 524, 294, "less genuine engagement", { "font-size": 13, fill: C.dim });

      var con = S("g", { opacity: 0 }, g);
      CARD(con, 60, 360, 840, 110, C.orange);
      TX(con, 480, 396, "The datasets come first", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(con, 480, 424, "Models amplify whatever the training data rewards - audit the gold before blaming the model.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(con, 480, 450, "And every fix so far trades one failure mode for another.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t2) {
          win.setAttribute("opacity", ph(t2, 0, 0.3));
          pay.setAttribute("opacity", ph(t2, 0.3, 0.6));
          con.setAttribute("opacity", ph(t2, 0.62, 0.9));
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
    TX(svg, 40, 54, "Is it the datasets or the models? Both", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Audit of three benchmarks: most gold responses hallucinate, and trained models amplify it", { "font-size": 17, fill: C.sub });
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