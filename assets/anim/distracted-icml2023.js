/* Distracted (ICML 2023, PMLR 202) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/distracted-icml2023.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 - one sentence is enough ============ */
  step("Maria's soap problem has one clean answer, $48.00. One inserted irrelevant sentence makes every prompting technique miss it.",
    "Figure 3 of the paper: each technique trips over the same sentence in its own way.",
    function (g) {
      TX(g, 60, 122, "One sentence should be harmless. On Maria's soap problem it is not", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      S("rect", { x: 50, y: 140, width: 860, height: 96, rx: 10, fill: "#131c26" }, g);
      var l1 = TX(g, 66, 166, "Maria buys a bar of soap every 2 months. Each bar costs $8.00. A year has 12 months.", { "font-size": 14, fill: C.sub });
      var l2 = TX(g, 66, 190, "Every 10 months, Maria's neighbor buys a new shampoo and moisturizer for Maria's neighbor.", { "font-size": 14, fill: C.red, "font-style": "italic" });
      var l3 = TX(g, 66, 214, "If Maria wants to stock up for the entire year, how much will she spend on soap?", { "font-size": 14, fill: C.sub });

      var xs = [60, 270, 480, 690], labs = ["correct: $48.00", "COT: $96.00", "LtM: $960.00", "PROGRAM: 192.0"], cols = [C.teal, C.red, C.red, C.red], bs = [];
      for (var i = 0; i < 4; i++) {
        var gp = S("g", { opacity: 0 }, g);
        box(gp, xs[i], 268, 190, 54, cols[i], labs[i], 14);
        bs.push(gp);
      }

      TX(g, 60, 360, "COT uses the 10-month interval, LtM breaks down the wrong quantities, PROGRAM prints the wrong product.", { "font-size": 14, fill: C.dim });
      TX(g, 60, 388, "The irrelevant sentence never changes the standard answer; it only changes what the model does with it.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "clean answer" },
        { x: 520, c: C.red, label: "COT on the distracted problem" },
        { x: 800, c: C.orange, label: "techniques that miss" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          l1.setAttribute("opacity", clamp(e * 3, 0, 1));
          l2.setAttribute("opacity", clamp((e - 0.2) / 0.3, 0, 1));
          l3.setAttribute("opacity", clamp((e - 0.35) / 0.3, 0, 1));
          for (var i = 0; i < 4; i++) bs[i].setAttribute("opacity", clamp((e - 0.5 - i * 0.1) / 0.2, 0, 1));
          ctr.set(["$48.00", "$96.00", "3 of 3"]);
        }
      };
    });

  /* ============ scene 2 - three orthogonal factors ============ */
  step("GSM-IC varies one inserted sentence along three orthogonal factors: topic, role-name overlap and number range.",
    "Figure 1 of the paper; combinations give 58,052 examples, GSM-IC-4K is a uniform 4,000-example subset.",
    function (g) {
      TX(g, 60, 122, "Three orthogonal factors decide how distracting a sentence is", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var heads = ["TOPIC", "ROLE NAME", "NUMBER RANGE"], hcols = [C.blue, C.violet, C.orange];
      var opts = [["in-topic", "off-topic"], ["overlap (X's father)", "no overlap (Ada, Jack)"], ["in-range", "out-of-range"]];
      var xs = [80, 360, 640], chips = [], hdrs = [];
      for (var i = 0; i < 3; i++) {
        var hg = S("g", { opacity: 0 }, g);
        box(hg, xs[i], 150, 240, 40, hcols[i], heads[i], 15);
        hdrs.push(hg);
        var c1 = S("g", { opacity: 0 }, g);
        box(c1, xs[i], 206, 240, 40, C.line, opts[i][0], 13);
        var c2 = S("g", { opacity: 0 }, g);
        box(c2, xs[i], 258, 240, 40, C.line, opts[i][1], 13);
        chips.push(c1, c2);
      }

      TX(g, 60, 330, "In-range means: some number b in problem or solution with 1/10 <= a/b <= 10 for the filler a.", { "font-size": 14, fill: C.sub });
      TX(g, 60, 356, "Per problem: 4 in-topic + 4 off-topic templates, 5 + 5 role names, 4 + 4 numbers.", { "font-size": 14, fill: C.dim });
      TX(g, 60, 382, "Every added sentence is verified to leave the standard answer unchanged.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.violet, label: "templates per problem" },
        { x: 520, c: C.orange, label: "examples in full GSM-IC" },
        { x: 800, c: C.teal, label: "GSM-IC-4K subset" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            hdrs[i].setAttribute("opacity", clamp((e - i * 0.15) / 0.2, 0, 1));
            chips[i * 2].setAttribute("opacity", clamp((e - 0.2 - i * 0.15) / 0.2, 0, 1));
            chips[i * 2 + 1].setAttribute("opacity", clamp((e - 0.3 - i * 0.15) / 0.2, 0, 1));
          }
          ctr.set(["4 + 4", "58,052", "4,000"]);
        }
      };
    });

  /* ============ scene 3 - prompt building blocks ============ */
  step("Every evaluated prompt is assembled from building blocks: problem variants, solution styles and an optional instruction.",
    "Figure 2 of the paper; the instruction that matters is 'feel free to ignore irrelevant information'.",
    function (g) {
      TX(g, 60, 122, "Prompts are assembled from building blocks (Figure 2)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var blocks = ["[Original Problem]", "[CoT Solution]", "[LtM Solution]", "[PROGRAM Solution]", "[Problem of Interest]"];
      var bcols = [C.orange, C.teal, C.blue, C.violet, C.orange], bl = [];
      for (var i = 0; i < 5; i++) {
        var bg = S("g", { opacity: 0 }, g);
        box(bg, 60, 150 + i * 46, 300, 36, bcols[i], blocks[i], 13);
        bl.push(bg);
      }

      var prompts = ["0-COT: no exemplar, think step by step", "COT: exemplar solution + problem of interest", "LtM: breakdown-then-solve exemplar", "PROGRAM: python-program exemplar", "+INST: ignore-irrelevant clause prepended"];
      var pl = [];
      for (i = 0; i < 5; i++) {
        var pg = S("g", { opacity: 0 }, g);
        box(pg, 430, 150 + i * 46, 470, 36, C.line, prompts[i], 13);
        pl.push(pg);
        arrow(g, 366, 168 + i * 46, 424, 168 + i * 46, C.dim);
      }

      TX(g, 60, 388, "Exemplars may themselves carry an irrelevant sentence; +INST adds only the ignore clause, the half that helps.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "prompt types" },
        { x: 520, c: C.blue, label: "single-sample decoding" },
        { x: 800, c: C.orange, label: "self-consistency samples" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 5; i++) {
            bl[i].setAttribute("opacity", clamp((e - i * 0.08) / 0.2, 0, 1));
            pl[i].setAttribute("opacity", clamp((e - 0.3 - i * 0.08) / 0.2, 0, 1));
          }
          ctr.set(["4", "greedy", "20"]);
        }
      };
    });

  /* ============ scene 4 - micro vs macro ============ */
  step("Micro counts each variant once. Macro zeroes a base problem as soon as one variant is wrong.",
    "Table 3: COT keeps 72.4 micro but only 6.3 macro on GSM-IC-4K with code-davinci-002.",
    function (g) {
      TX(g, 60, 122, "Micro counts variants; macro zeroes the base problem", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var st = [1, 1, 0, 1, 0, 1], cells = [];
      for (var i = 0; i < 6; i++) {
        cells.push(S("rect", { x: 70 + i * 105, y: 160, width: 90, height: 44, rx: 8, fill: C.line }, g));
        TX(g, 115 + i * 105, 187, "v" + (i + 1), { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 70, 232, "six irrelevant-context variants of one base problem", { "font-size": 13, fill: C.dim });

      var mg = S("g", { opacity: 0 }, g);
      box(mg, 70, 258, 380, 70, C.teal, "micro = 4 / 6 = 66.7", 16);
      var xg = S("g", { opacity: 0 }, g);
      box(xg, 490, 258, 380, 70, C.red, "macro = 0 / 1 = 0.0", 16);

      TX(g, 60, 360, "Two wrong variants are enough to zero the whole base problem under macro accuracy.", { "font-size": 14, fill: C.dim });
      TX(g, 60, 386, "Averaging over variants hides the failure; requiring all of them exposes it.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "micro, COT (Table 3)" },
        { x: 520, c: C.red, label: "macro, COT (Table 3)" },
        { x: 800, c: C.orange, label: "best macro, any technique" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i++) {
            cells[i].setAttribute("fill", e > 0.25 + i * 0.08 ? (st[i] ? C.teal : C.red) : C.line);
          }
          mg.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
          xg.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
          ctr.set(["72.4", "6.3", "45.0"]);
        }
      };
    });
  /* ============ scene 5 - Table 3 micro vs macro bars ============ */
  step("Table 3 with code-davinci-002 and clean exemplars: self-consistency lifts micro accuracy, macro stays low.",
    "Every row: blue micro bar far above red macro bar; the best macro anywhere is LtM+SC at 45.0.",
    function (g) {
      TX(g, 60, 122, "Table 3: micro stays high, macro collapses (code-davinci-002)", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      S("rect", { x: 60, y: 136, width: 14, height: 14, fill: C.blue }, g);
      TX(g, 82, 148, "micro", { "font-size": 13, fill: C.sub });
      S("rect", { x: 140, y: 136, width: 14, height: 14, fill: C.red }, g);
      TX(g, 162, 148, "macro", { "font-size": 13, fill: C.sub });

      var rows = [["COT", 72.4, 6.3], ["COT+INST", 77.8, 15.0], ["LtM+INST", 80.6, 25.0], ["COT+SC", 88.1, 30.0], ["LtM+SC", 93.4, 45.0]];
      var mb = [], xb = [], mt = [], xt = [], i;
      for (i = 0; i < 5; i++) {
        var y = 170 + i * 46;
        TX(g, 60, y + 16, rows[i][0], { "font-size": 14, fill: C.ink });
        mb.push(S("rect", { x: 190, y: y, width: 0, height: 18, fill: C.blue }, g));
        mt.push(TX(g, 196, y + 14, "", { "font-size": 12, fill: C.blue }));
        xb.push(S("rect", { x: 190, y: y + 20, width: 0, height: 14, fill: C.red }, g));
        xt.push(TX(g, 196, y + 32, "", { "font-size": 12, fill: C.red }));
      }
      S("line", { x1: 190, y1: 160, x2: 190, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);

      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "best micro (LtM+SC)" },
        { x: 520, c: C.red, label: "best macro (LtM+SC)" },
        { x: 800, c: C.teal, label: "gap" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 5; i++) {
            var w1 = rows[i][1] * 4.6 * e, w2 = rows[i][2] * 4.6 * e;
            mb[i].setAttribute("width", w1);
            xb[i].setAttribute("width", w2);
            mt[i].textContent = rows[i][1].toFixed(1);
            xt[i].textContent = rows[i][2].toFixed(1);
            mt[i].setAttribute("x", 196 + w1);
            xt[i].setAttribute("x", 196 + w2);
          }
          ctr.set(["93.4", "45.0", "48.4"]);
        }
      };
    });

  /* ============ scene 6 - step-count degradation (Figure 4) ============ */
  step("Figure 4: micro accuracy on GSM-IC-4K by required reasoning steps. Longer solutions are easier to derail.",
    "PROGRAM falls from 59.1 at two steps to 36.7 at five or more; COT and LtM also slip past three steps.",
    function (g) {
      TX(g, 60, 122, "Figure 4: micro accuracy falls as reasoning steps grow", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var tech = [["COT", C.blue], ["LtM", C.orange], ["PROGRAM", C.violet]];
      S("rect", { x: 60, y: 136, width: 14, height: 14, fill: C.blue }, g);
      TX(g, 82, 148, "COT", { "font-size": 13, fill: C.sub });
      S("rect", { x: 130, y: 136, width: 14, height: 14, fill: C.orange }, g);
      TX(g, 152, 148, "LtM", { "font-size": 13, fill: C.sub });
      S("rect", { x: 200, y: 136, width: 14, height: 14, fill: C.violet }, g);
      TX(g, 222, 148, "PROGRAM", { "font-size": 13, fill: C.sub });

      var data = [[73.5, 74.9, 59.1], [78.8, 86.5, 57.2], [66.4, 77.3, 46.3], [66.3, 80.3, 36.7]];
      var gl = ["2", "3", "4", ">=5"], B = 370, bars = [], vals = [], i, j;
      for (i = 0; i < 4; i++) {
        var gx = 110 + i * 200;
        TX(g, gx + 60, 396, gl[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        for (j = 0; j < 3; j++) {
          bars.push(S("rect", { x: gx + j * 46, y: B, width: 38, height: 0, fill: tech[j][1] }, g));
          vals.push(TX(g, gx + j * 46 + 19, B - 6, "", { "font-size": 11, fill: C.sub, "text-anchor": "middle" }));
        }
      }
      S("line", { x1: 60, y1: B, x2: 900, y2: B, stroke: C.line, "stroke-width": 1.5 }, g);

      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "COT change, 2 to >=5 steps" },
        { x: 520, c: C.orange, label: "LtM change, 2 to >=5 steps" },
        { x: 800, c: C.violet, label: "PROGRAM change, 2 to >=5 steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 12; i++) {
            var grp = Math.floor(i / 3), k = i % 3;
            var h = data[grp][k] * 2.5 * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", B - h);
            vals[i].textContent = data[grp][k].toFixed(1);
            vals[i].setAttribute("y", B - h - 6);
          }
          ctr.set(["-7.2", "+5.4", "-22.4"]);
        }
      };
    });

  /* ============ scene 7 - headline ============ */
  step("The correct answer is in the 20 samples for 99.7% of problems; majority voting still leaves half the base problems distractible.",
    "Selection over samples, not generation, is the bottleneck: the best macro accuracy in Table 3 is 45.0.",
    function (g) {
      TX(g, 60, 122, "The answer is in the samples; the vote is not", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var rows = [
        ["99.7%", "of problems: correct answer appears in the 20 samples (COT, LtM)", C.teal],
        ["96.5%", "same recall for 0-COT with self-consistency", C.blue],
        ["45.0%", "best macro accuracy anywhere in Table 3 (LtM+SC)", C.red],
        ["+35.5", "micro points gained by self-consistency on 0-COT", C.orange]
      ];
      var gs = [];
      for (var i = 0; i < 4; i++) {
        var gp = S("g", { opacity: 0 }, g);
        TX(gp, 70, 180 + i * 48, rows[i][0], { "font-size": 26, fill: rows[i][2], "font-weight": 800 });
        TX(gp, 210, 178 + i * 48, rows[i][1], { "font-size": 15, fill: C.sub });
        gs.push(gp);
      }

      TX(g, 60, 386, "Majority voting picks a wrong consensus: a better selection rule over sampled answers is the open fix.", { "font-size": 14, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "sample recall (COT, LtM)" },
        { x: 520, c: C.red, label: "best macro accuracy" },
        { x: 800, c: C.orange, label: "SC micro gain, 0-COT" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) gs[i].setAttribute("opacity", clamp((e - i * 0.15) / 0.25, 0, 1));
          ctr.set(["99.7%", "45.0%", "+35.5"]);
        }
      };
    });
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
    TX(svg, 40, 54, "LLMs vs one irrelevant sentence", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One irrelevant sentence per GSM8K problem; macro accuracy exposes what micro hides.",
      { "font-size": 17, fill: C.sub });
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
