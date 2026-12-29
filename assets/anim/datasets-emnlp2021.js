/* Datasets: A Community Library for NLP - animated explainer.
 * Quentin Lhoest, Albert Villanova del Moral, ... Thomas Wolf - EMNLP 2021.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/low-rank-multimodal-fusion-acl2018.js.
 * Usage: <script src="assets/anim/datasets-emnlp2021.js"></script>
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
  /* ---- Scene 1: N datasets, N interfaces ---- */
  step(
    "Step 1: The problem. Every public dataset arrived with its own download script, format, and documentation. N datasets meant N loaders, and the same dataset could be a different version for different users - while scale ranged from Climate Fever's ~1k points to all of PubMed at ~79B.",
    "Step 1 of 7 — N datasets, N interfaces",
    function (g) {
      var before = S("g", { opacity: 0 }, g);
      CARD(before, 50, 118, 420, 240, C.line);
      TX(before, 72, 150, "Before: every dataset, its own script", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(before, 72, 186, "GLUE  - custom download + parse", { "font-size": 14, fill: C.sub });
      TX(before, 72, 212, "SQuAD - another format, another script", { "font-size": 14, fill: C.sub });
      TX(before, 72, 238, "Wikipedia - yet another representation", { "font-size": 14, fill: C.sub });
      TX(before, 72, 276, "N datasets  ->  N loaders,", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(before, 72, 300, "N versions, N doc styles", { "font-size": 15, fill: C.ink, "font-weight": 700 });

      var after = S("g", { opacity: 0 }, g);
      CARD(after, 500, 118, 420, 240, C.line);
      TX(after, 522, 150, "After: one interface for all of them", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(after, 522, 192, "load_dataset(\"boolq\")", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(after, 522, 228, "typed tables  -  pinned versions", { "font-size": 14, fill: C.sub });
      TX(after, 522, 254, "shared docs  -  one workflow", { "font-size": 14, fill: C.sub });
      TX(after, 522, 292, "scale never changes the API:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(after, 522, 316, "~1k points  ...  ~79B points", { "font-size": 15, fill: C.ink, "font-weight": 700 });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 384, 870, 60, C.line);
      TX(note, 485, 412, "After one year: more than 650 unique datasets and 250+ contributors", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 434, "all behind the same load-and-map interface.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          before.setAttribute("opacity", ph(t, 0, 0.25));
          after.setAttribute("opacity", ph(t, 0.35, 0.6));
          note.setAttribute("opacity", ph(t, 0.72, 0.94));
        }
      };
    }
  );

  /* ---- Scene 2: S1 - builders fetch from the source ---- */
  step(
    "Step 2: Retrieval and building (S1). The library hosts no raw data - it fetches files from the original authors' hosts, so provenance stays with the source. A community-contributed builder module converts raw text or CSV into the common typed representation. Adding a dataset means writing a builder.",
    "Step 2 of 7 — S1: builders fetch from the source",
    function (g) {
      var src = S("g", { opacity: 0 }, g);
      CARD(src, 50, 116, 250, 200, C.line);
      TX(src, 70, 146, "Original authors' hosts", { "font-size": 15, "font-weight": 800, fill: C.orange });
      TX(src, 70, 180, "raw text files", { "font-size": 14, fill: C.sub });
      TX(src, 70, 206, "CSV tables", { "font-size": 14, fill: C.sub });
      TX(src, 70, 232, "Wikipedia: hosted", { "font-size": 14, fill: C.sub });
      TX(src, 70, 252, "preprocessed copy", { "font-size": 13, fill: C.dim });

      var build = S("g", { opacity: 0 }, g);
      CARD(build, 360, 116, 260, 200, C.line);
      TX(build, 380, 146, "Community builder", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(build, 380, 180, "module per dataset:", { "font-size": 14, fill: C.sub });
      TX(build, 380, 204, "download raw files,", { "font-size": 14, fill: C.sub });
      TX(build, 380, 228, "convert to typed", { "font-size": 14, fill: C.sub });
      TX(build, 380, 252, "tabular format", { "font-size": 14, fill: C.sub });

      var cache = S("g", { opacity: 0 }, g);
      CARD(cache, 680, 116, 240, 200, C.line);
      TX(cache, 700, 146, "Typed table", { "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(cache, 700, 180, "+ on-disk cache", { "font-size": 14, fill: C.sub });
      TX(cache, 700, 214, "removed by authors?", { "font-size": 13, fill: C.dim });
      TX(cache, 700, 234, "no central copy =", { "font-size": 13, fill: C.dim });
      TX(cache, 700, 254, "dataset unavailable", { "font-size": 13, fill: C.dim });

      var flow = S("g", { opacity: 0 }, g);
      ARR(flow, 302, 216, 356, 216, C.grey, 2);
      ARR(flow, 622, 216, 676, 216, C.grey, 2);

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 348, 870, 60, C.line);
      TX(note, 485, 376, "Community-driven by construction: one public hackathon produced", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 398, "485 commits from 285 unique contributors, bootstrapping many-language datasets.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          src.setAttribute("opacity", ph(t, 0, 0.22));
          flow.setAttribute("opacity", ph(t, 0.18, 0.4));
          build.setAttribute("opacity", ph(t, 0.3, 0.52));
          cache.setAttribute("opacity", ph(t, 0.5, 0.72));
          note.setAttribute("opacity", ph(t, 0.76, 0.95));
        }
      };
    }
  );

  /* ---- Scene 3: S2+S3 typed table, memory-mapped slices ---- */
  step(
    "Step 3: Representation and access (S2-S3). Every dataset is a table of typed columns - atomics, labels, sequences, translation pairs, even image/video/audio arrays. Apache Arrow keeps it in a memory-mapped on-disk cache, so dataset['train'][start:end] touches only the requested rows - and hands off copy-free to NumPy, Pandas, Torch, TensorFlow.",
    "Step 3 of 7 — S2+S3: typed tables, Arrow slices",
    function (g) {
      var table = S("g", { opacity: 0 }, g);
      CARD(table, 50, 116, 400, 190, C.line);
      TX(table, 70, 146, "question", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(table, 200, 146, "passage", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(table, 330, 146, "label", { "font-size": 13, "font-weight": 800, fill: C.orange });
      TX(table, 70, 168, "string", { "font-size": 11, fill: C.dim });
      TX(table, 200, 168, "string", { "font-size": 11, fill: C.dim });
      TX(table, 330, 168, "class", { "font-size": 11, fill: C.dim });
      var rowsY = [186, 212, 238, 264, 290];
      for (var i = 0; i < 5; i++) ARR(table, 66, rowsY[i] - 8, 434, rowsY[i] - 8, C.line, 1);
      TX(table, 70, 186, "Is water boiling?", { "font-size": 12, fill: C.sub });
      TX(table, 70, 212, "...", { "font-size": 12, fill: C.dim });
      TX(table, 70, 264, "...", { "font-size": 12, fill: C.dim });
      TX(table, 70, 290, "row n", { "font-size": 12, fill: C.dim });

      var disk = S("g", { opacity: 0 }, g);
      CARD(disk, 510, 116, 410, 190, C.line);
      TX(disk, 530, 146, "memory-mapped Arrow cache (on disk)", { "font-size": 14, "font-weight": 800, fill: C.blue });
      var hl = S("g", { opacity: 0 }, disk);
      for (var j = 0; j < 3; j++) {
        var y2 = 168 + j * 30;
        S("rect", { x: 530, y: y2, width: 370, height: 24, rx: 4, fill: j === 1 ? C.teal : C.grey, opacity: j === 1 ? 0.85 : 0.35 }, hl);
        TX(hl, 540, y2 + 17, j === 1 ? "rows [start:end]  <- the only part touched" : "untouched rows stay on disk", { "font-size": 12, fill: j === 1 ? "#06222a" : C.dim, "font-weight": j === 1 ? 800 : 400 });
      }
      TX(disk, 530, 282, "works on small memory even at ~79B points", { "font-size": 13, fill: C.sub });

      var link = S("g", { opacity: 0 }, g);
      ARR(link, 452, 210, 506, 210, C.grey, 2);

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 340, 870, 60, C.line);
      TX(note, 485, 368, "Copy-free handoffs: NumPy, Pandas, Torch, TensorFlow", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 390, "consume the same memory-mapped tables - no full load, no duplication.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          table.setAttribute("opacity", ph(t, 0, 0.22));
          link.setAttribute("opacity", ph(t, 0.2, 0.4));
          disk.setAttribute("opacity", ph(t, 0.32, 0.55));
          hl.setAttribute("opacity", ph(t, 0.55, 0.75));
          note.setAttribute("opacity", ph(t, 0.78, 0.95));
        }
      };
    }
  );

  /* ---- Scene 4: S4 - map runs in parallel, results cached ---- */
  step(
    "Step 4: User processing (S4). Sort, shuffle, split, and filter come built in; map applies any Python function to a batch of rows. With num_proc=32 the work fans out across 32 processes, and the output is cached automatically - rerun the pipeline and the expensive transform is already on disk, ready between sessions.",
    "Step 4 of 7 — S4: parallel map, auto-cached",
    function (g) {
      var inp = S("g", { opacity: 0 }, g);
      CARD(inp, 50, 130, 190, 220, C.line);
      TX(inp, 70, 162, "batch of rows", { "font-size": 15, "font-weight": 800, fill: C.orange });
      for (var i = 0; i < 5; i++) TX(inp, 70, 196 + i * 28, "example #" + (i + 1), { "font-size": 13, fill: C.sub });

      var mp = S("g", { opacity: 0 }, g);
      CARD(mp, 280, 168, 220, 144, C.line);
      TX(mp, 300, 200, "map(tokenize,", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(mp, 300, 224, "num_proc=32)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(mp, 300, 258, "any Python function,", { "font-size": 13, fill: C.sub });
      TX(mp, 300, 278, "batched & parallel", { "font-size": 13, fill: C.sub });

      var lanes = S("g", { opacity: 0 }, g);
      var laneG = S("g", {}, lanes);
      for (var j = 0; j < 3; j++) {
        var ly = 140 + j * 58;
        S("rect", { x: 560, y: ly, width: 130, height: 44, rx: 8, fill: C.blue, opacity: 0.25 }, laneG);
        S("rect", { x: 560, y: ly, width: 20, height: 44, rx: 8, fill: C.teal }, laneG);
        TX(laneG, 600, ly + 28, j === 2 ? "process 32" : "process " + (j + 1), { "font-size": 13, fill: C.ink });
      }
      ARR(lanes, 502, 240, 556, 240, C.grey, 2);
      ARR(lanes, 502, 240, 556, 162, C.grey, 1.5);
      ARR(lanes, 502, 240, 556, 318, C.grey, 1.5);

      var out = S("g", { opacity: 0 }, g);
      CARD(out, 730, 150, 190, 180, C.line);
      TX(out, 750, 182, "auto-cached", { "font-size": 15, "font-weight": 800, fill: C.purple });
      TX(out, 750, 214, "output stored on disk", { "font-size": 13, fill: C.sub });
      TX(out, 750, 238, "between sessions:", { "font-size": 13, fill: C.sub });
      TX(out, 750, 262, "rerun = free", { "font-size": 13, fill: C.sub });
      ARR(out, 694, 240, 726, 240, C.grey, 2);

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 380, 870, 56, C.line);
      TX(note, 485, 406, "This is the everyday loop: load -> map -> train, with the", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 428, "expensive preprocessing paid for exactly once.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          inp.setAttribute("opacity", ph(t, 0, 0.22));
          mp.setAttribute("opacity", ph(t, 0.22, 0.45));
          lanes.setAttribute("opacity", ph(t, 0.42, 0.65));
          out.setAttribute("opacity", ph(t, 0.6, 0.82));
          note.setAttribute("opacity", ph(t, 0.82, 0.96));
        }
      };
    }
  );

  /* ---- Scene 5: Hub, tags, data cards ---- */
  step(
    "Step 5: Making 650+ datasets findable. The Dataset Hub indexes every dataset with task, language, and license tags - a search for Spanish plus question answering returns 7 datasets instantly. Each dataset carries a data card: licensing, potential PII, social biases - a living document maintained in the open.",
    "Step 5 of 7 — Hub: tags and data cards",
    function (g) {
      var hub = S("g", { opacity: 0 }, g);
      CARD(hub, 50, 116, 500, 210, C.line);
      TX(hub, 70, 148, "Dataset Hub - hf.co/datasets", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var tags = ["nlp", "spanish", "qa", "text-generation", "license:mit"];
      var tx = 70;
      for (var i = 0; i < tags.length; i++) {
        var w = tags[i].length * 8 + 18;
        S("rect", { x: tx, y: 166, width: w, height: 24, rx: 12, fill: C.teal, opacity: 0.18 }, hub);
        TX(hub, tx + 9, 183, tags[i], { "font-size": 12, fill: C.teal });
        tx += w + 8;
      }
      ARR(hub, 70, 214, 530, 214, C.line, 1);
      TX(hub, 70, 246, "search:  language=spanish  +  task=qa", { "font-size": 14, fill: C.sub });
      TX(hub, 70, 276, "-> 7 datasets, one search", { "font-size": 15, fill: C.ink, "font-weight": 700 });

      var card = S("g", { opacity: 0 }, g);
      CARD(card, 590, 116, 330, 210, C.line);
      TX(card, 610, 148, "Data card", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(card, 610, 182, "licensing & intended use", { "font-size": 13, fill: C.sub });
      TX(card, 610, 206, "potential PII", { "font-size": 13, fill: C.sub });
      TX(card, 610, 230, "social biases flagged", { "font-size": 13, fill: C.sub });
      TX(card, 610, 254, "who contributed, how to cite", { "font-size": 13, fill: C.sub });
      TX(card, 610, 288, "a living document, edited in the open", { "font-size": 13, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 356, 870, 56, C.line);
      TX(note, 485, 382, "Discoverability is the second product: the viewer previews ~650", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 404, "datasets in the browser, and trained-model lists point back to each dataset.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          hub.setAttribute("opacity", ph(t, 0, 0.3));
          card.setAttribute("opacity", ph(t, 0.3, 0.6));
          note.setAttribute("opacity", ph(t, 0.7, 0.93));
        }
      };
    }
  );

  /* ---- Scene 6: one API, 1k -> 79B (log bars) ---- */
  step(
    "Step 6: Reach. The same interface spans roughly eight orders of magnitude of scale: Climate Fever has around 1k examples, Yahoo Answers around 1M, and PubMed approaches 79B tokens. Streaming mode even buffers data beyond disk capacity, which enabled distributed training of a very large open NLP model.",
    "Step 6 of 7 — one API, ~1k to ~79B",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      var AX_BARS = [];
      var names = ["Climate Fever", "Yahoo Answers", "PubMed"];
      var vals = ["~1k examples", "~1M examples", "~79B tokens"];
      var wmax = [58, 238, 520];
      for (var i = 0; i < 3; i++) {
        var y = 150 + i * 64;
        TX(ax, 60, y + 26, names[i], { "font-size": 14, fill: C.ink, "font-weight": 700 });
        var bar = S("rect", { x: 250, y: y, width: 0, height: 34, rx: 6, fill: i === 2 ? C.orange : C.teal, opacity: 0.75 }, ax);
        var inside = wmax[i] > 300;
        var lab = TX(ax, inside ? 262 : 250 + wmax[i] + 12, y + 23, vals[i], { "font-size": 13, fill: inside ? "#241205" : C.ink, "font-weight": 700, opacity: 0 });
        (function (bar, lab, w) {
          AX_BARS.push({ el: bar, lab: lab, w: w, at: 0.15 + AX_BARS.length * 0.2 });
        })(bar, lab, wmax[i]);
      }
      TX(ax, 250, 348, "bar length ~ log10(size) - the axis is honest about 8 orders of magnitude", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          ax.setAttribute("opacity", ph(t, 0, 0.2));
          for (var k = 0; k < AX_BARS.length; k++) {
            var b = AX_BARS[k];
            var p = ph(t, b.at, b.at + 0.25);
            b.el.setAttribute("width", String(Math.round(b.w * p)));
            b.lab.setAttribute("opacity", String(p));
          }
        }
      };
    }
  );

  /* ---- Scene 7: built upon - the ecosystem ---- */
  step(
    "Step 7: The ecosystem effect. The LM Evaluation Harness built nearly 100 NLP tasks on Datasets; GEM's shared task spanned 12 tasks and 20 languages, with formats from tables to RDF triples - each dataset reachable in a single line of code. Robustness Gym did the same for model stress-testing. One library became common infrastructure.",
    "Step 7 of 7 — built upon: one library, many tools",
    function (g) {
      var rows = [
        ["LM Evaluation Harness", "nearly 100 NLP tasks, one loader each"],
        ["GEM shared task", "12 tasks, 20 languages, 5k-500k examples"],
        ["Robustness Gym", "model stress-tests built on the same tables"]
      ];
      var groups = [];
      for (var i = 0; i < 3; i++) {
        var gr = S("g", { opacity: 0 }, g);
        CARD(gr, 50, 124 + i * 88, 870, 72, C.line);
        TX(gr, 76, 156 + i * 88, rows[i][0], { "font-size": 16, "font-weight": 800, fill: C.teal });
        TX(gr, 76, 180 + i * 88, rows[i][1], { "font-size": 14, fill: C.sub });
        groups.push(gr);
      }
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 396, 870, 56, C.line);
      TX(note, 485, 422, "Formats: tables, articles, RDF triples, meaning graphs -", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 444, "yet every one of them is a dataset, and every dataset is one line of code.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var kids = g.querySelectorAll(":scope > g");
      return {
        update: function (t) {
          for (var i = 0; i < kids.length; i++) {
            var kid = kids[i];
            var at = i < 3 ? 0.05 + i * 0.18 : 0.72;
            kid.setAttribute("opacity", ph(t, at, at + 0.2));
          }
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
    TX(svg, 40, 54, "Datasets: N datasets, one interface", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One load_dataset call: builders, typed Arrow tables, memory-mapped slices, cached map.", { "font-size": 17, fill: C.sub });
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