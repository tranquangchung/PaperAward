/* Cross-Task Generalization via Natural Language Crowdsourcing Instructions (ACL 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/natural-instructions-acl2022.js"></script>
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
  function fade(grp, t, a, b) {
    var o = ease((t - a) / (b - a));
    grp.forEach(function (n) { (Array.isArray(n) ? n : [n]).forEach(function (m) { m.setAttribute("opacity", o); }); });
  }

  /* ---------- palette (matches the site's dark cards) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- scene 1: the task-level wall ---------- */
  step("One dataset trains one mapping. The model passes every instance of the tasks it saw — and stops at the wall.",
    "Mishra, Khashabi, Baral & Hajishirzi (Allen AI) · ACL 2022",
    function (g) {
      TX(g, 40, 168, "Conventional supervised learning generalizes over instances, not over tasks", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var seenTitles = ["Grammar checking", "Sentiment classification", "Question answering (SQuAD)"];
      var seen = [];
      seenTitles.forEach(function (s, i) {
        var y = 210 + i * 74;
        var r = S("rect", { x: 50, y: y, width: 250, height: 56, rx: 9, fill: "#12241d", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
        var t1 = TX(g, 66, y + 26, s, { "font-size": 15, fill: C.ink, opacity: 0 });
        var t2 = TX(g, 66, y + 47, "thousands of labels \u2192 trained", { "font-size": 13, fill: C.teal, opacity: 0 });
        seen.push([r, t1, t2]);
        var ln = S("line", { x1: 300, y1: y + 28, x2: 400, y2: 268, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
        seen.push(ln);
      });

      var model = S("rect", { x: 400, y: 230, width: 150, height: 76, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var mt1 = TX(g, 418, 262, "one model", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
      var mt2 = TX(g, 418, 285, "input \u2192 output", { "font-size": 14, fill: C.sub, opacity: 0 });

      var wall = S("rect", { x: 620, y: 196, width: 14, height: 240, rx: 4, fill: C.red, opacity: 0 }, g);
      var wt = TX(g, 600, 186, "held-out tasks", { "font-size": 14, fill: C.red, opacity: 0 });

      var unseen = ["CosmosQA question gen.", "QASC multiple-choice QA", "Quoref verification"];
      var uns = [];
      unseen.forEach(function (s, i) {
        var y = 202 + i * 74;
        var r = S("rect", { x: 700, y: y, width: 215, height: 56, rx: 9, fill: "#241219", stroke: C.red, "stroke-width": 1.5, strokeDasharray: "5 4", opacity: 0 }, g);
        var t1 = TX(g, 714, y + 26, s, { "font-size": 15, fill: C.ink, opacity: 0 });
        var t2 = TX(g, 714, y + 47, "0 training labels", { "font-size": 13, fill: C.red, opacity: 0 });
        uns.push([r, t1, t2]);
        var ln = S("line", { x1: 634, y1: 268, x2: 700, y2: y + 28, stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
        uns.push(ln);
      });

      return {
        update: function (t) {
          fade(seen, t, 0.02, 0.3);
          [model, mt1, mt2].forEach(function (n) { n.setAttribute("opacity", ease((t - 0.35) / 0.2)); });
          [wall, wt].forEach(function (n) { n.setAttribute("opacity", ease((t - 0.6) / 0.2)); });
          fade(uns, t, 0.7, 0.95);
        }
      };
    });

  /* ---------- scene 2: the meta-dataset ---------- */
  step("Natural Instructions: 61 tasks whose original crowdsourcing instructions were mapped into one schema. Humans score >96% following them.",
    "6 semantic categories · 193k instances · 5\u201334 h of curation per task",
    function (g) {
      TX(g, 40, 168, "The meta-dataset", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var stats = [
        { n: "61", l: "distinct tasks" },
        { n: "6", l: "semantic categories" },
        { n: "193k", l: "input/output instances" },
        { n: ">96%", l: "human agreement on eval" }
      ];
      var cards = [];
      stats.forEach(function (s, i) {
        var x = 50 + i * 220;
        var r = S("rect", { x: x, y: 196, width: 200, height: 84, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
        var t1 = TX(g, x + 16, 236, s.n, { "font-size": 27, "font-weight": 800, fill: C.teal, opacity: 0 });
        var t2 = TX(g, x + 16, 262, s.l, { "font-size": 14, fill: C.sub, opacity: 0 });
        cards.push([r, t1, t2]);
      });

      var cats = ["Question Generation", "Answer Generation", "Classification", "Incorrect Answer Gen.", "Minimal Modification", "Verification"];
      var chips = [];
      cats.forEach(function (c, i) {
        var x = 50 + (i % 3) * 295, y = 310 + Math.floor(i / 3) * 46;
        var r = S("rect", { x: x, y: y, width: 275, height: 34, rx: 8, fill: "#171f2a", stroke: C.line, opacity: 0 }, g);
        var t1 = TX(g, x + 14, y + 23, c, { "font-size": 14, fill: C.ink, opacity: 0 });
        chips.push([r, t1]);
      });

      var fields = ["prompt (12.6)", "definition (65.5)", "things to avoid (24.1)", "emphasis & caution (45.0)", "pos. + neg. examples with reasons"];
      var ft = TX(g, 50, 428, "Unified instruction schema, average field length in tokens:", { "font-size": 15, fill: C.orange, opacity: 0 });
      var fl = TX(g, 50, 454, fields.join("  \u00b7  "), { "font-size": 15, fill: C.ink, opacity: 0 });

      return {
        update: function (t) {
          fade(cards, t, 0.02, 0.3);
          fade(chips, t, 0.35, 0.6);
          [ft, fl].forEach(function (n) { n.setAttribute("opacity", ease((t - 0.7) / 0.25)); });
        }
      };
    });

  /* ---------- scene 3: every task becomes one string ---------- */
  step("Encoding: the instruction's fields and the input are serialized into one text — M: enc(I\u209c, x) \u2192 y. A new task changes the text, not the weights.",
    "Task shown: question generation over CosmosQA passages (an unseen task at eval time)",
    function (g) {
      TX(g, 40, 168, "One encoder-decoder reads every task as text", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var rows = [
        { k: "Prompt", v: "Generate a question about a passage", c: C.blue },
        { k: "Definition", v: "A question whose answer is a fact in the passage\u2026", c: C.blue },
        { k: "Things to avoid", v: "yes/no questions; questions about the prompt itself", c: C.blue },
        { k: "Examples", v: "input \u2192 output pairs (4.9 pos., 2.2 neg. avg)", c: C.blue },
        { k: "input:", v: "\u201CAlice in Wonderland\u2026 the White Rabbit had a watch\u2026\u201D", c: C.orange },
        { k: "output:", v: "\u201Cwhat did the white rabbit take out of its pocket?\u201D", c: C.teal }
      ];
      var blocks = [];
      rows.forEach(function (r, i) {
        var y = 192 + i * 42;
        var b = S("rect", { x: 50, y: y, width: 560, height: 34, rx: 7, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
        var t1 = TX(g, 64, y + 23, r.k, { "font-size": 14, "font-weight": 700, fill: r.c, opacity: 0 });
        var t2 = TX(g, 210, y + 23, r.v, { "font-size": 14, fill: C.ink, opacity: 0 });
        blocks.push([b, t1, t2]);
      });

      var arrow = S("line", { x1: 625, y1: 320, x2: 685, y2: 320, stroke: C.purple, "stroke-width": 2.5, opacity: 0 }, g);
      var box = S("rect", { x: 690, y: 282, width: 220, height: 76, rx: 10, fill: "#1c1726", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      var b1 = TX(g, 708, 312, "BART-base \u2014 140M", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var b2 = TX(g, 708, 337, "fine-tuned on 49 seen tasks", { "font-size": 13, fill: C.sub, opacity: 0 });

      return {
        update: function (t) {
          blocks.forEach(function (grp, i) {
            var a = 0.02 + i * 0.09;
            fade(grp, t, a, a + 0.18);
          });
          [arrow, box, b1, b2].forEach(function (n) { n.setAttribute("opacity", ease((t - 0.62) / 0.2)); });
        }
      };
    });

  /* ---------- scene 4: Table 4 results ---------- */
  step("Held-out tasks improve on every split with full instructions — +19 ROUGE-L on the random split (Table 4).",
    "ROUGE-L on 12 unseen tasks (random) · QG held out · QASC held out · single QASC task held out",
    function (g) {
      TX(g, 40, 168, "Task-level generalization (ROUGE-L)", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var splits = ["random\nsplit", "leave-one-cat.\n(QG)", "leave-one-dataset\n(QASC)", "leave-one-task\n(QASC QG)"];
      var series = [
        { name: "BART no instr.", col: C.dim, vals: [13, 6, 37, 20] },
        { name: "BART full instr.", col: C.teal, vals: [32, 17, 51, 56] },
        { name: "GPT-3 zero-shot", col: C.purple, vals: [24, 33, 22, 33] }
      ];
      var base = 420, maxH = 210, maxV = 60;
      var leg = TX(g, 50, 196, "", { "font-size": 14, fill: C.sub });
      var legItems = [];
      series.forEach(function (s, i) {
        var x = 50 + i * 200;
        legItems.push(S("rect", { x: x, y: 210, width: 16, height: 16, rx: 3, fill: s.col, opacity: 0 }, g));
        legItems.push(TX(g, x + 24, 224, s.name, { "font-size": 14, fill: C.ink, opacity: 0 }));
      });

      var bars = [];
      splits.forEach(function (sp, gi) {
        var gx = 90 + gi * 220;
        series.forEach(function (s, si) {
          var v = s.vals[gi];
          var h = 0;
          var x = gx + si * 52;
          var r = S("rect", { x: x, y: base, width: 44, height: 0, rx: 4, fill: s.col, opacity: 0.9 }, g);
          var lb = TX(g, x + 22, base - 8, String(v), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
          bars.push({ r: r, lb: lb, v: v, si: si });
          h = maxH * v / maxV;
        });
        sp.split("\n").forEach(function (line, li) {
          TX(g, gx + 66, base + 26 + li * 18, line, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        });
      });
      S("line", { x1: 70, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var callout = TX(g, 108, 284, "+19", { "font-size": 30, "font-weight": 800, fill: C.teal, opacity: 0 });

      return {
        update: function (t) {
          legItems.forEach(function (n) { n.setAttribute("opacity", ease((t - 0.02) / 0.15)); });
          bars.forEach(function (b) {
            var a = 0.15 + b.si * 0.12;
            var o = ease((t - a) / 0.25);
            var hh = maxH * b.v / maxV * o;
            b.r.setAttribute("height", hh);
            b.r.setAttribute("y", base - hh);
            b.lb.setAttribute("y", base - hh - 8);
            b.lb.setAttribute("opacity", o);
          });
          callout.setAttribute("opacity", ease((t - 0.75) / 0.2));
        }
      };
    });

  /* ---------- scene 5: which instruction elements matter ---------- */
  step("Ablations: the definition lifts classification from 0 to 50, while negative examples actively hurt — GPT-3 jumps 24 \u2192 44 without them (Tables 5\u20136).",
    "Averaged over the random split · CF = classification, ROUGE-L",
    function (g) {
      TX(g, 40, 168, "Definitions beat examples — and examples of what NOT to do backfire", { "font-size": 20, "font-weight": 700, fill: C.ink });

      TX(g, 60, 216, "Classification (CF): add fields to the prompt", { "font-size": 15, "font-weight": 700, fill: C.blue });
      var left = [{ l: "no instr.", v: 0 }, { l: "prompt", v: 7 }, { l: "+definition", v: 50 }];
      var lbars = [];
      left.forEach(function (d, i) {
        var x = 70 + i * 150, h = 170 * d.v / 60;
        var r = S("rect", { x: x, y: 400, width: 90, height: 0, rx: 4, fill: i === 2 ? C.teal : C.dim, opacity: 0.9 }, g);
        var v = TX(g, x + 45, 392, String(d.v), { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        TX(g, x + 45, 424, d.l, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        lbars.push({ r: r, v: v, h: h });
      });
      S("line", { x1: 55, y1: 400, x2: 500, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);

      TX(g, 560, 216, "Negative examples: with vs. without (ROUGE-L)", { "font-size": 15, "font-weight": 700, fill: C.red });
      var right = [{ l: "BART", w: 32, wo: 35 }, { l: "GPT-3", w: 24, wo: 44 }];
      var rbars = [];
      right.forEach(function (d, i) {
        var x = 580 + i * 170;
        var r1 = S("rect", { x: x, y: 400, width: 62, height: 0, rx: 4, fill: C.dim, opacity: 0.9 }, g);
        var r2 = S("rect", { x: x + 72, y: 400, width: 62, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g);
        var v1 = TX(g, x + 31, 392, String(d.w), { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var v2 = TX(g, x + 103, 392, String(d.wo), { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        TX(g, x + 67, 424, d.l, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        rbars.push({ r1: r1, r2: r2, v1: v1, v2: v2, w: d.w, wo: d.wo });
      });
      S("line", { x1: 555, y1: 400, x2: 930, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = [
        TX(g, 560, 450, "darker = with negatives · teal = without", { "font-size": 13, fill: C.sub, opacity: 0 }),
        TX(g, 560, 470, "frozen GPT-3 cannot recover; BART partly does", { "font-size": 13, fill: C.sub, opacity: 0 })
      ];

      return {
        update: function (t) {
          var o1 = ease((t - 0.05) / 0.3);
          lbars.forEach(function (b) {
            var hh = b.h * o1;
            b.r.setAttribute("height", hh); b.r.setAttribute("y", 400 - hh);
            b.v.setAttribute("y", 400 - hh - 8); b.v.setAttribute("opacity", o1);
          });
          var o2 = ease((t - 0.45) / 0.3);
          rbars.forEach(function (b) {
            var h1 = 170 * b.w / 60 * o2, h2 = 170 * b.wo / 60 * o2;
            b.r1.setAttribute("height", h1); b.r1.setAttribute("y", 400 - h1);
            b.r2.setAttribute("height", h2); b.r2.setAttribute("y", 400 - h2);
            b.v1.setAttribute("y", 400 - h1 - 8); b.v1.setAttribute("opacity", o2);
            b.v2.setAttribute("y", 400 - h2 - 8); b.v2.setAttribute("opacity", o2);
          });
          note.forEach(function (n) { n.setAttribute("opacity", ease((t - 0.78) / 0.2)); });
        }
      };
    });

  /* ---------- scene 6: headline and the gap to dedicated models ---------- */
  step("Headline: fine-tuned BART (140M) beats zero-shot GPT-3 (175B) on unseen tasks — but dedicated per-task models still average 66.",
    "Average ROUGE-L over the 12 held-out tasks (random split) · upperbound from task-specific BART models",
    function (g) {
      TX(g, 40, 168, "The 2022 scorecard", { "font-size": 20, "font-weight": 700, fill: C.ink });

      var rows = [
        { l: "BART, no instructions", v: 13, col: C.dim },
        { l: "GPT-3 zero-shot (175B)", v: 24, col: C.purple },
        { l: "BART + instructions (140M)", v: 32, col: C.teal },
        { l: "Upperbound: task-specific BART", v: 66, col: C.orange }
      ];
      var bars = [];
      rows.forEach(function (d, i) {
        var y = 210 + i * 64;
        TX(g, 60, y + 22, d.l, { "font-size": 15, fill: C.ink });
        var w = 0;
        var r = S("rect", { x: 340, y: y, width: 0, height: 30, rx: 5, fill: d.col, opacity: 0.9 }, g);
        var v = TX(g, 350, y + 22, String(d.v), { "font-size": 17, "font-weight": 800, fill: C.bg, opacity: 0 });
        bars.push({ r: r, v: v, w: 560 * d.v / 70 });
      });

      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var a = 0.05 + i * 0.16;
            var o = ease((t - a) / 0.22);
            var w = b.w * o;
            b.r.setAttribute("width", w);
            b.v.setAttribute("x", 340 + w + 10);
            b.v.setAttribute("fill", C.ink);
            b.v.setAttribute("opacity", o);
          });
        }
      };
    });
  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    if (el) el.innerHTML = "";

    var root = document.createElement("div");
    if (el) el.appendChild(root);
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    svg.style.display = "block";
    svg.style.height = "auto";
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    TX(svg, 40, 54, "Natural Instructions: One Model for 61 Tasks", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mishra et al. · ACL 2022 · task descriptions in plain English (Natural Instructions)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);

    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:10px;flex-wrap:wrap}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #2b3644;background:#182029;color:#eef3f8;font-size:15px;cursor:pointer}" +
      ".pwa-ctl button.pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl button.pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#06281f;font-weight:700}" +
      ".pwa-cap{flex:1 1 240px;font-size:14px;color:#9aa8b6;line-height:1.35}" +
      ".pwa-ind{font-size:13px;color:#66737f;min-width:52px;text-align:right}";
    root.appendChild(style);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls || ""; b.textContent = label;
      if (title) b.title = title;
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("‹ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ›", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var q = new URLSearchParams(window.location.search);
      var qs = q.get("step");
      if (qs) { idx = clamp((parseInt(qs, 10) || 1) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) t = 1;

    function render() {
      scenes.forEach(function (s, i) {
        s.g.setAttribute("display", i === idx ? "inline" : "none");
        if (i === idx) s.api.update(clamp(t, 0, 1));
      });
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; last = null; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; last = null; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();
