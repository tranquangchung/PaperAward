// PICARD: Constrained Decoding by Incremental Parsing (EMNLP 2021).
// Engine shared with assets/anim/yolov12-arxiv2025.js.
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

  /* ---- PICARD Scene 1: model proposes, parser vetoes ---- */
  step("The model proposes candidate tokens for a partial SQL query; PICARD checks every candidate against the schema before it can survive.",
    "Input: the question plus the database schema. T5-3B was fine-tuned on Spider - PICARD itself needs no retraining.",
    function (g) {
      TX(g, 40, 128, "The model proposes, the parser vetoes", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Partial hypothesis so far:   select email_address, cell_", { "font-size": 16, fill: C.sub });
      var q = S("rect", { x: 40, y: 196, width: 320, height: 70, rx: 10, fill: "#141a21", stroke: C.line, opacity: 0 }, g);
      var q1 = TX(g, 60, 224, "Question: What are the emails of", { "font-size": 15, fill: C.ink, opacity: 0 });
      var q2 = TX(g, 60, 248, "each professional?", { "font-size": 15, fill: C.ink, opacity: 0 });
      var sc = S("rect", { x: 40, y: 292, width: 320, height: 92, rx: 10, fill: "#141a21", stroke: C.line, opacity: 0 }, g);
      var s1 = TX(g, 60, 320, "Schema: professionals (", { "font-size": 14, fill: C.sub, opacity: 0 });
      var s2 = TX(g, 60, 344, "id, name, email_address,", { "font-size": 14, fill: C.sub, opacity: 0 });
      var s3 = TX(g, 60, 368, "cell_number)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var dec = S("rect", { x: 416, y: 236, width: 168, height: 92, rx: 10, fill: "#141a21", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      var d1 = TX(g, 500, 268, "T5-3B", { "font-size": 18, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var d2 = TX(g, 500, 294, "scores every token,", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var d3 = TX(g, 500, 314, "top-2 passed to PICARD", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      S("line", { x1: 366, y1: 250, x2: 410, y2: 262, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 366, y1: 330, x2: 410, y2: 300, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      S("line", { x1: 590, y1: 282, x2: 634, y2: 282, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
      var c1b = S("rect", { x: 640, y: 210, width: 316, height: 62, rx: 10, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var c1t = TX(g, 660, 236, "cell_number    score -0.9", { "font-size": 15, fill: C.ink, opacity: 0 });
      var c1v = TX(g, 660, 260, "in schema - parser says OK", { "font-size": 13, fill: C.teal, opacity: 0 });
      var c2b = S("rect", { x: 640, y: 296, width: 316, height: 62, rx: 10, fill: "#141a21", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      var c2t = TX(g, 660, 322, "cell_phone     score -0.3", { "font-size": 15, fill: C.ink, opacity: 0 });
      var c2v = TX(g, 660, 346, "not in schema - parser REJECTS", { "font-size": 13, fill: C.red, opacity: 0 });
      var note = TX(g, 480, 448, "cell_phone scores higher than cell_number - and it still dies.", { "font-size": 16, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 476, "The model is untouched; only scores get rewritten.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var els = [q, q1, q2], els2 = [sc, s1, s2, s3], els3 = [dec, d1, d2, d3], els4 = [c1b, c1t, c1v], els5 = [c2b, c2t, c2v];
      return {
        update: function (t) {
          els.forEach(function (e) { e.setAttribute("opacity", ease(clamp(t * 6 - 0.2, 0, 1))); });
          els2.forEach(function (e) { e.setAttribute("opacity", ease(clamp(t * 6 - 0.8, 0, 1))); });
          els3.forEach(function (e) { e.setAttribute("opacity", ease(clamp(t * 6 - 1.5, 0, 1))); });
          els4.forEach(function (e) { e.setAttribute("opacity", ease(clamp(t * 6 - 2.2, 0, 1))); });
          els5.forEach(function (e) { e.setAttribute("opacity", ease(clamp(t * 6 - 2.9, 0, 1))); });
          note.setAttribute("opacity", ease(clamp(t * 7 - 3.4, 0, 1)));
          note2.setAttribute("opacity", ease(clamp(t * 7 - 3.9, 0, 1)));
        }
      };
    });

  /* ---- PICARD Scene 2: three gates ---- */
  step("Every partial hypothesis passes three escalating gates: lexing, parsing, then guards. Each gate catches a different class of invalid SQL.",
    "Papers report each mode separately; parsing with guards is the strongest and the paper default.",
    function (g) {
      TX(g, 40, 128, "Three gates: lexing, parsing, guards", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "A hypothesis dies at the first gate it fails - the later gates never run.", { "font-size": 15, fill: C.sub });
      var gates = ["LEXING", "PARSING", "GUARDS"];
      var gsub = ["known words only", "valid grammar", "columns in scope"];
      var gx = [380, 570, 760], gw = 170, gy = 200, gh = 64;
      var gboxes = [];
      for (var i = 0; i < 3; i++) {
        var b = S("rect", { x: gx[i], y: gy, width: gw, height: gh, rx: 10, fill: "#141a21", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
        var t1 = TX(g, gx[i] + gw / 2, gy + 26, gates[i], { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
        var t2 = TX(g, gx[i] + gw / 2, gy + 48, gsub[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        gboxes.push([b, t1, t2]);
      }
      var rows = [
        { lab: "cell_phone", verdicts: ["REJECT", "-", "-"], why: "not a schema name" },
        { lab: "select maker, model from car_makers", verdicts: ["OK", "OK", "REJECT"], why: "model is not in car_makers" },
        { lab: "... cell_number from professionals", verdicts: ["OK", "OK", "OK"], why: "valid at every gate" }
      ];
      var cells = [];
      rows.forEach(function (r, ri) {
        var y = 300 + ri * 58;
        var delay = 1.2 + ri * 0.8;
        var lab = TX(g, 40, y + 30, r.lab, { "font-size": 13, fill: C.ink, opacity: 0 });
        cells.push([lab, delay]);
        for (var i = 0; i < 3; i++) {
          var v = r.verdicts[i];
          var col = v === "OK" ? C.teal : (v === "REJECT" ? C.red : C.dim);
          var cell = S("rect", { x: gx[i] + 40, y: y, width: 90, height: 40, rx: 8, fill: "none", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
          var vt = TX(g, gx[i] + 85, y + 26, v, { "font-size": 14, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
          cells.push([cell, delay + 0.1], [vt, delay + 0.2]);
        }
        var why = TX(g, 40, y + 50, "  " + r.why, { "font-size": 12, fill: C.dim, opacity: 0 });
        cells.push([why, delay + 0.3]);
      });
      var note = TX(g, 480, 490, "Guards catch what grammar cannot: a column that no in-scope table actually contains.", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          gboxes.forEach(function (grp, k) {
            var a = ease(clamp(t * 5 - k * 0.5, 0, 1));
            grp.forEach(function (e) { e.setAttribute("opacity", a); });
          });
          cells.forEach(function (pair) {
            pair[0].setAttribute("opacity", ease(clamp(t * 5 - pair[1], 0, 1)));
          });
          note.setAttribute("opacity", ease(clamp(t * 7 - 5, 0, 1)));
        }
      };
    });

  /* ---- PICARD Scene 3: score warping + beam ---- */
  step("Rejected tokens get their score set to minus infinity before the beam is built, so no beam slot is ever spent on an invalid query.",
    "Rejection is permanent: if a prefix cannot parse, no completion of it ever can.",
    function (g) {
      TX(g, 40, 128, "Warp scores, then beam search", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Candidates for the next token, with model score and warped score side by side.", { "font-size": 15, fill: C.sub });
      var cands = [
        { w: "cell_phone", raw: "-0.3", warped: "-inf", ok: false },
        { w: "cell_number", raw: "-0.9", warped: "-0.9", ok: true },
        { w: "cell_numbe", raw: "-1.4", warped: "-inf", ok: false }
      ];
      var rows = [];
      cands.forEach(function (c, i) {
        var y = 210 + i * 74;
        var b = S("rect", { x: 40, y: y, width: 420, height: 58, rx: 10, fill: "#141a21", stroke: c.ok ? C.teal : C.red, "stroke-width": 1.5, opacity: 0 }, g);
        var w = TX(g, 60, y + 24, c.w, { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
        var lab1 = TX(g, 220, y + 24, "model:  " + c.raw, { "font-size": 14, fill: C.sub, opacity: 0 });
        var lab2 = TX(g, 220, y + 46, "warped: " + c.warped, { "font-size": 14, fill: c.ok ? C.teal : C.red, "font-weight": 700, opacity: 0 });
        var arrow = TX(g, 486, y + 36, c.ok ? "keep" : "kill", { "font-size": 14, fill: c.ok ? C.teal : C.red, "font-weight": 700, opacity: 0 });
        rows.push({ b: b, w: w, lab1: lab1, lab2: lab2, arrow: arrow });
      });
      S("line", { x1: 540, y1: 200, x2: 540, y2: 448, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 740, 196, "beam (width 4)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var slots = [];
      for (var j = 0; j < 4; j++) {
        var y2 = 214 + j * 60;
        var sb = S("rect", { x: 580, y: y2, width: 320, height: 46, rx: 8, fill: "#141a21", stroke: j === 0 ? C.teal : C.line, "stroke-width": j === 0 ? 1.5 : 1, opacity: 0 }, g);
        var st = TX(g, 600, y2 + 29, j === 0 ? "select email_address, cell_number" : (j === 1 ? "select email_address, cell_number from ..." : "-"), { "font-size": 13, fill: j === 0 ? C.ink : C.dim, opacity: 0 });
        slots.push([sb, st]);
      }
      var note = TX(g, 480, 480, "The invalid candidates never appear in the beam at all.", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          rows.forEach(function (r, k) {
            var a = ease(clamp(t * 5 - k * 0.7, 0, 1));
            [r.b, r.w, r.lab1, r.lab2, r.arrow].forEach(function (e) { e.setAttribute("opacity", a); });
          });
          slots.forEach(function (s, k) {
            var a = ease(clamp(t * 5 - 3 - k * 0.4, 0, 1));
            s.forEach(function (e) { e.setAttribute("opacity", a); });
          });
          note.setAttribute("opacity", ease(clamp(t * 7 - 5, 0, 1)));
        }
      };
    });

  /* ---- PICARD Scene 4: modes vs the cost of invalid SQL ---- */
  step("Turning the checks on, one class of error at a time: raw T5-3B emits invalid SQL on 12% of Spider dev examples; PICARD cuts that to 2%.",
    "Beam 4 with top-2 and guards replaces post-hoc filters that needed beams of 16 to 100.",
    function (g) {
      TX(g, 40, 128, "What the gates buy", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Each mode adds a filter; each filter removes a class of failures.", { "font-size": 15, fill: C.sub });
      var modes = [
        { name: "off", what: "raw T5-3B: 12% of dev predictions fail execution" },
        { name: "lexing", what: "unknown keywords, tables or columns die at once" },
        { name: "parsing", what: "broken clause order and dangling references die" },
        { name: "parsing + guards", what: "columns outside scope die (paper default)" }
      ];
      var mrows = [];
      modes.forEach(function (m, i) {
        var y = 210 + i * 62;
        var b = S("rect", { x: 40, y: y, width: 520, height: 48, rx: 10, fill: "#141a21", stroke: i === 3 ? C.teal : C.line, "stroke-width": i === 3 ? 1.5 : 1, opacity: 0 }, g);
        var nm = TX(g, 60, y + 30, m.name, { "font-size": 15, "font-weight": 700, fill: i === 3 ? C.teal : C.ink, opacity: 0 });
        var wh = TX(g, 220, y + 30, m.what, { "font-size": 13, fill: C.sub, opacity: 0 });
        mrows.push([b, nm, wh]);
      });
      var base = 430, maxH = 190;
      var bars = [
        { x: 660, v: 12, lab: "12%", name: "raw T5-3B", col: C.red },
        { x: 830, v: 2, lab: "2%", name: "+ PICARD", col: C.teal }
      ];
      TX(g, 745, 200, "invalid SQL on Spider dev", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var bels = [];
      bars.forEach(function (b) {
        var h = (b.v / 12) * maxH;
        var rect = S("rect", { x: b.x, y: base, width: 80, height: 0, rx: 6, fill: b.col, opacity: 0.9 }, g);
        var val = TX(g, b.x + 40, base - 8, b.lab, { "font-size": 16, "font-weight": 700, fill: b.col, "text-anchor": "middle", opacity: 0 });
        var nm = TX(g, b.x + 40, base + 24, b.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bels.push({ rect: rect, val: val, h: h });
      });
      S("line", { x1: 620, y1: base, x2: 950, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var note = TX(g, 480, 490, "The remaining 2%: the beam exited without any valid SQL.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          mrows.forEach(function (r, k) {
            var a = ease(clamp(t * 5 - k * 0.6, 0, 1));
            r.forEach(function (e) { e.setAttribute("opacity", a); });
          });
          bels.forEach(function (b, k) {
            var a = ease(clamp(t * 4 - 2.5 - k * 0.8, 0, 1));
            b.rect.setAttribute("height", b.h * a);
            b.rect.setAttribute("y", base - b.h * a);
            b.val.setAttribute("opacity", a);
            b.val.setAttribute("y", base - b.h * a - 8);
          });
          note.setAttribute("opacity", ease(clamp(t * 7 - 5, 0, 1)));
        }
      };
    });

  /* ---- PICARD Scene 5: headline result ---- */
  step("With beam 4 and guards, T5-3B + PICARD reaches state of the art on Spider's development set - and lifts the test set too.",
    "Schema-only, no database content, no retraining: 75.5 EM / 79.3 EX dev, 71.9 EM / 75.1 EX test.",
    function (g) {
      TX(g, 40, 128, "T5-3B + PICARD: state of the art on Spider", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "Exact-set-match (EM) and execution accuracy (EX), beam 4, parsing with guards on top-2 tokens.", { "font-size": 14, fill: C.sub });
      var groups = [
        { name: "Dev EM", a: 69.9, b: 75.5 },
        { name: "Dev EX", a: 71.4, b: 79.3 },
        { name: "Test EM", a: 68.0, b: 71.9 },
        { name: "Test EX", a: 70.1, b: 75.1 }
      ];
      var base = 440, maxH = 180, lo = 55, hi = 82;
      var bars = [];
      groups.forEach(function (gr, i) {
        var cx = 140 + i * 230;
        [["a", -46, C.blue, gr.a], ["b", 46, C.teal, gr.b]].forEach(function (spec, k) {
          var v = spec[3];
          var h = ((v - lo) / (hi - lo)) * maxH;
          var x = cx + spec[1] - 34;
          var rect = S("rect", { x: x, y: base, width: 68, height: 0, rx: 6, fill: spec[2], opacity: 0.92 }, g);
          var val = TX(g, x + 34, base - 8, v.toFixed(1), { "font-size": 14, "font-weight": 700, fill: spec[2], "text-anchor": "middle", opacity: 0 });
          bars.push({ rect: rect, val: val, h: h, i: i, k: k });
        });
        TX(g, cx, base + 26, gr.name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      });
      S("line", { x1: 48, y1: base, x2: 960, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var lg1 = S("rect", { x: 330, y: 478, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      var lg1t = TX(g, 352, 490, "T5-3B raw", { "font-size": 13, fill: C.sub });
      var lg2 = S("rect", { x: 470, y: 478, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      var lg2t = TX(g, 492, 490, "T5-3B + PICARD", { "font-size": 13, fill: C.sub });
      var note = TX(g, 760, 490, "vs LGESQL+ELECTRA 75.1 EM dev", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var a = ease(clamp(t * 4 - b.i * 0.5 - b.k * 0.2, 0, 1));
            b.rect.setAttribute("height", b.h * a);
            b.rect.setAttribute("y", base - b.h * a);
            b.val.setAttribute("opacity", a);
            b.val.setAttribute("y", base - b.h * a - 8);
          });
          note.setAttribute("opacity", ease(clamp(t * 7 - 3.5, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "PICARD: Constrained Decoding by Parsing", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "PICARD (EMNLP 2021) - Scholak, Schucher, Bahdanau - ElementAI", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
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
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
