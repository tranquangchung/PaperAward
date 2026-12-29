/* KV-MemNN (arXiv 1606.03126, EMNLP 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/kv-memnlp-emnlp2016.js"></script>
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
  step("The gap: precise KBs vs rich documents",
    "KBs cover closed domains only; Wikipedia holds far more but is unstructured and scattered",
    function (g) {
      function card(x, w, title, lines, color) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 130, width: w, height: 150, rx: 8, fill: C.bg, stroke: color, "stroke-width": 1.5 }, cg);
        TX(cg, x + 16, 158, title, { fill: C.ink, "font-size": 15, "font-weight": 700 });
        lines.forEach(function (ln, i) {
          TX(cg, x + 16, 186 + i * 24, ln, { fill: i === 2 ? C.red : C.sub, "font-size": 13 });
        });
        return cg;
      }
      var kb = card(60, 390, "Knowledge Base (Freebase-style)", ["clean triples: subject relation object", "machine-readable, precise schemas", "incomplete: Wikipedia holds far more"], C.blue);
      var doc = card(510, 390, "Raw documents (Wikipedia)", ["all topics, always growing", "unstructured, ambiguous, scattered", "no schema to query against"], C.red);
      var gap = S("g", { opacity: 0 }, g);
      TX(gap, 480, 200, "vs", { fill: C.dim, "font-size": 22, "font-weight": 700, "text-anchor": "middle" });
      var ie = S("g", { opacity: 0 }, g);
      S("rect", { x: 170, y: 310, width: 620, height: 76, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, ie);
      TX(ie, 190, 338, "Middle road: information extraction (IE)", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(ie, 190, 364, "auto-triples from text - but only 56% of pairs match the curated KB", { fill: C.orange, "font-size": 13 });
      var fix = TX(g, 480, 432, "WikiMovies: ~100k questions, each answerable from KB, IE, or Doc - measure the gap", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          kb.setAttribute("opacity", clamp(e * 3, 0, 1));
          doc.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          gap.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          ie.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          fix.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  step("Read: hash, address, then sum values",
    "Keys match the question; values match the answer - different encodings, one memory",
    function (g) {
      var q = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 200, width: 150, height: 80, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 1.5 }, q);
      TX(q, 80, 230, "Question x", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(q, 80, 256, "query q", { fill: C.dim, "font-size": 12 });
      var hsh = S("g", { opacity: 0 }, g);
      S("rect", { x: 260, y: 200, width: 150, height: 80, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, hsh);
      TX(hsh, 276, 226, "Key hashing", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      TX(hsh, 276, 248, "shared word,", { fill: C.dim, "font-size": 11 });
      TX(hsh, 276, 264, "freq < 1000", { fill: C.dim, "font-size": 11 });
      var mem = S("g", { opacity: 0 }, g);
      var keys = ["Blade Runner", "Harrison Ford", "Ridley Scott", "1982", "dystopian"];
      var hits = [true, true, false, false, true];
      keys.forEach(function (k, i) {
        var y = 130 + i * 46;
        S("rect", { x: 440, y: y, width: 180, height: 34, rx: 5, fill: C.bg, stroke: hits[i] ? C.teal : C.line, "stroke-width": 1.2 }, mem);
        TX(mem, 454, y + 22, k, { fill: hits[i] ? C.ink : C.dim, "font-size": 12 });
      });
      var sm = S("g", { opacity: 0 }, g);
      TX(sm, 700, 148, "softmax", { fill: C.sub, "font-size": 13, "font-weight": 700 });
      [["p1", 0.8], ["p2", 0.55], ["p3", 0.05]].forEach(function (r, i) {
        TX(sm, 700, 176 + i * 24, r[0], { fill: C.dim, "font-size": 11 });
        S("rect", { x: 730, y: 164 + i * 24, width: r[1] * 160, height: 12, rx: 3, fill: C.teal, opacity: 0.8 }, sm);
      });
      var val = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 330, width: 230, height: 86, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, val);
      TX(val, 678, 356, "Value reading", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      TX(val, 678, 378, "o = sum of p * values", { fill: C.sub, "font-size": 12 });
      TX(val, 678, 400, "e.g. 'Ridley Scott'", { fill: C.orange, "font-size": 12 });
      function al(x1, y1, x2, y2, color) {
        var ag = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6 }, ag);
        var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
        var ux = dx / len, uy = dy / len;
        S("polygon", { points: x2 + "," + y2 + " " + (x2 - 9 * ux - 4 * uy) + "," + (y2 - 9 * uy + 4 * ux) + " " + (x2 - 9 * ux + 4 * uy) + "," + (y2 - 9 * uy - 4 * ux), fill: color }, ag);
        return ag;
      }
      var a1 = al(214, 240, 256, 240, C.sub);
      var a2 = al(414, 240, 436, 200, C.sub);
      var a3 = al(624, 196, 696, 170, C.teal);
      var a4 = al(770, 254, 758, 326, C.orange);
      var note = TX(g, 260, 430, "hashed slots keep only rare-word matches - big memories stay tractable", { fill: C.dim, "font-size": 12, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          q.setAttribute("opacity", clamp(e * 5, 0, 1));
          hsh.setAttribute("opacity", clamp(e * 5 - 0.8, 0, 1));
          a1.setAttribute("opacity", clamp(e * 5 - 1.2, 0, 1));
          mem.setAttribute("opacity", clamp(e * 5 - 1.6, 0, 1));
          a2.setAttribute("opacity", clamp(e * 5 - 2, 0, 1));
          sm.setAttribute("opacity", clamp(e * 5 - 2.4, 0, 1));
          a3.setAttribute("opacity", clamp(e * 5 - 2.8, 0, 1));
          val.setAttribute("opacity", clamp(e * 5 - 3.2, 0, 1));
          a4.setAttribute("opacity", clamp(e * 5 - 3.6, 0, 1));
          note.setAttribute("opacity", clamp(e * 4 - 3.4, 0, 1));
        }
      };
    });

  step("Memories: context is the key, entity is the value",
    "W = 7-word windows; center encoding + title lift dev hits@1 from 52.4 to 76.9",
    function (g) {
      TX(g, 60, 132, "Window-level memory (Wikipedia sentence)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var win = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 150, width: 560, height: 56, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 1.5 }, win);
      TX(win, 80, 184, "Blade Runner is a 1982 film directed by ", { fill: C.ink, "font-size": 13 });
      TX(win, 355, 184, "Ridley Scott", { fill: C.orange, "font-size": 13, "font-weight": 700 });
      TX(win, 442, 184, " and starring Ford", { fill: C.ink, "font-size": 13 });
      S("rect", { x: 349, y: 166, width: 90, height: 24, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 1.2 }, win);
      var kk = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 234, width: 270, height: 56, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, kk);
      TX(kk, 78, 258, "KEY = whole window", { fill: C.teal, "font-size": 13, "font-weight": 700 });
      TX(kk, 78, 278, "matches the question", { fill: C.dim, "font-size": 11 });
      var vv = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 234, width: 270, height: 56, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, vv);
      TX(vv, 368, 258, "VALUE = center entity", { fill: C.orange, "font-size": 13, "font-weight": 700 });
      TX(vv, 368, 278, "returned as the answer", { fill: C.dim, "font-size": 11 });
      var tt = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 310, width: 560, height: 56, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 1.5 }, tt);
      TX(tt, 78, 334, "+ Title slots: value = document title ('Blade Runner')", { fill: C.violet, "font-size": 13, "font-weight": 700 });
      TX(tt, 78, 354, "_title_ feature marks them; slot count doubles", { fill: C.dim, "font-size": 11 });
      var dev = S("g", { opacity: 0 }, g);
      [["sentence-level", "52.4", 52], ["window-level", "66.8", 67], ["window + title", "74.1", 74], ["window + center + title", "76.9", 77]].forEach(function (r, i) {
        var y = 160 + i * 62;
        TX(dev, 680, y, r[0], { fill: C.sub, "font-size": 12 });
        S("rect", { x: 680, y: y + 8, width: r[2] * 2.6, height: 14, rx: 3, fill: i === 3 ? C.teal : C.line }, dev);
        TX(dev, 690 + r[2] * 2.6, y + 20, r[1], { fill: i === 3 ? C.teal : C.sub, "font-size": 12, "font-weight": 700 });
      });
      TX(dev, 680, 132, "dev hits@1 (%) - Table 3", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      var plain = TX(g, 60, 430, "a plain MemNN must cram key and value into one slot - it cannot do this", { fill: C.dim, "font-size": 13, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          win.setAttribute("opacity", clamp(e * 4, 0, 1));
          kk.setAttribute("opacity", clamp(e * 4 - 0.8, 0, 1));
          vv.setAttribute("opacity", clamp(e * 4 - 1.4, 0, 1));
          tt.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          dev.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          plain.setAttribute("opacity", clamp(e * 4 - 2.8, 0, 1));
        }
      };
    });
  step("Hops: fold each read back into the query",
    "H = 2 hops; hashing runs once, then addressing and reading repeat",
    function (g) {
      function al(x1, y1, x2, y2, color) {
        var ag = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6 }, ag);
        var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
        var ux = dx / len, uy = dy / len;
        S("polygon", { points: x2 + "," + y2 + " " + (x2 - 9 * ux - 4 * uy) + "," + (y2 - 9 * uy + 4 * ux) + " " + (x2 - 9 * ux + 4 * uy) + "," + (y2 - 9 * uy - 4 * ux), fill: color }, ag);
        return ag;
      }
      function box(x, y, w, h, t1, t2, color) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: color, "stroke-width": 1.5 }, bg);
        TX(bg, x + 14, y + 24, t1, { fill: C.ink, "font-size": 13, "font-weight": 700 });
        if (t2) TX(bg, x + 14, y + 46, t2, { fill: C.dim, "font-size": 11 });
        return bg;
      }
      var q1 = box(60, 200, 150, 64, "query q", "q1 = A PhiX(x)", C.blue);
      var addr = box(270, 200, 150, 64, "address keys", "softmax dot products", C.teal);
      var read = box(480, 200, 150, 64, "read values", "o = sum p * v", C.orange);
      var upd = box(690, 200, 200, 64, "update query", "q2 = R1 (q + o)", C.violet);
      var pred = box(390, 350, 380, 64, "after H = 2 hops: predict", "argmax Softmax(q3 B PhiY(y))", C.red);
      var b1 = al(214, 232, 266, 232, C.sub);
      var b2 = al(424, 232, 476, 232, C.sub);
      var b3 = al(634, 232, 686, 232, C.sub);
      var loop = S("g", { opacity: 0 }, g);
      S("path", { d: "M 790 268 L 790 306 L 345 306 L 345 268", fill: "none", stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, loop);
      S("polygon", { points: "345,262 340,274 350,274", fill: C.teal }, loop);
      TX(loop, 460, 286, "hop 2: address and read again", { fill: C.teal, "font-size": 11.5, "text-anchor": "middle" });
      TX(loop, 460, 300, "(no re-hashing)", { fill: C.teal, "font-size": 11.5, "text-anchor": "middle" });
      var b4 = al(568, 268, 568, 346, C.sub);
      var why = TX(g, 60, 440, "each hop adds evidence to the query, so the second search is sharper than the first", { fill: C.dim, "font-size": 13, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          q1.setAttribute("opacity", clamp(e * 5, 0, 1));
          b1.setAttribute("opacity", clamp(e * 5 - 0.7, 0, 1));
          addr.setAttribute("opacity", clamp(e * 5 - 1.1, 0, 1));
          b2.setAttribute("opacity", clamp(e * 5 - 1.6, 0, 1));
          read.setAttribute("opacity", clamp(e * 5 - 2, 0, 1));
          b3.setAttribute("opacity", clamp(e * 5 - 2.4, 0, 1));
          upd.setAttribute("opacity", clamp(e * 5 - 2.8, 0, 1));
          loop.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          b4.setAttribute("opacity", clamp(e * 4 - 3, 0, 1));
          pred.setAttribute("opacity", clamp(e * 4 - 3.2, 0, 1));
          why.setAttribute("opacity", clamp(e * 4 - 3.6, 0, 1));
        }
      };
    });

  step("Results: KV-MemNN wins on every source",
    "hits@1 test: KB 93.9, IE 68.3, Doc 76.2 vs Memory Network 78.5, 63.4, 69.9 (Table 2)",
    function (g) {
      TX(g, 60, 132, "WikiMovies test hits@1 (%) by knowledge source", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var rows = [
        ["KB", 93.9, 78.5],
        ["IE", 68.3, 63.4],
        ["Doc", 76.2, 69.9]
      ];
      var bars = S("g", { opacity: 0 }, g);
      var x0 = 190, scale = 7.0;
      rows.forEach(function (r, i) {
        var y = 170 + i * 88;
        TX(bars, 60, y + 22, r[0], { fill: C.ink, "font-size": 15, "font-weight": 700 });
        S("rect", { x: x0, y: y, width: r[1] * scale, height: 26, rx: 4, fill: C.teal }, bars);
        TX(bars, x0 + r[1] * scale + 10, y + 19, String(r[1]), { fill: C.teal, "font-size": 14, "font-weight": 700 });
        S("rect", { x: x0, y: y + 32, width: r[2] * scale, height: 26, rx: 4, fill: C.line }, bars);
        TX(bars, x0 + r[2] * scale + 10, y + 51, String(r[2]), { fill: C.sub, "font-size": 14 });
      });
      var leg = S("g", { opacity: 0 }, g);
      S("rect", { x: 190, y: 432, width: 16, height: 16, rx: 3, fill: C.teal }, leg);
      TX(leg, 214, 445, "KV-MemNN", { fill: C.sub, "font-size": 13 });
      S("rect", { x: 330, y: 432, width: 16, height: 16, rx: 3, fill: C.line }, leg);
      TX(leg, 354, 445, "Memory Network", { fill: C.sub, "font-size": 13 });
      TX(leg, 560, 445, "QA-only system: 93.5 KB / 56.5 IE / N/A Doc", { fill: C.dim, "font-size": 12 });
      var note = TX(g, 660, 142, "reading raw Doc (76.2)", { fill: C.sub, "font-size": 13, opacity: 0 });
      var note2 = TX(g, 660, 162, "beats the IE pipeline (68.3)", { fill: C.teal, "font-size": 13, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.setAttribute("opacity", clamp(e * 3, 0, 1));
          leg.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          note2.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  step("Headline: structure you can learn",
    "WikiMovies 100k questions; WikiQA MRR 0.7265 - state of the art at publication (Table 6)",
    function (g) {
      var counters = makeCounters(g, [
        { x: 150, c: C.teal, label: "WikiMovies questions" },
        { x: 380, c: C.blue, label: "Doc hits@1" },
        { x: 600, c: C.violet, label: "WikiQA MRR" },
        { x: 810, c: C.orange, label: "IE-KB triple match" }
      ]);
      counters.set(["100k", "76.2", "0.7265", "56%"]);
      var l1 = TX(g, 480, 330, "two orders of magnitude more training data than WikiQA's ~1k examples;", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 480, 356, "key-value split beats plain MemNN everywhere - 0.5170 vs 0.7069 MAP;", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var l3 = TX(g, 480, 382, "and sentence form, not the model, explains much of the KB-doc gap.", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
      var l4 = TX(g, 480, 402, "Window + center + title memories: best of four document representations (76.9 dev)", { fill: C.teal, "font-size": 13, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          l1.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          l3.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          l4.setAttribute("opacity", clamp(e * 3 - 2.5, 0, 1));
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
    TX(svg, 40, 54, "KV-MemNN: read docs like a database", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Key-value memory: keys match questions, values match answers.",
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