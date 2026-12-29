/* Online Object Tracking: A Benchmark (CVPR 2013) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/otb-cvpr2013.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  /* ============ scene 1 — the mess before OTB ============ */
  step("Before OTB every tracker self-reported on hand-picked clips with its own start frame - scores could not be compared.",
    "2013: no shared dataset, no shared formats, no fair ranking",
    function (g) {
      TX(g, 60, 122, "three papers, three stories", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var cards = [], i, j;
      var names = ["paper A", "paper B", "paper C"];
      var cols = [C.teal, C.blue, C.violet];
      for (i = 0; i < 3; i++) {
        var cx = 60, cy = 136 + i * 82;
        var card = S("g", {}, g);
        S("rect", { x: cx, y: cy, width: 400, height: 70, rx: 8, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, card);
        TX(card, cx + 12, cy + 24, names[i], { "font-size": 14, fill: cols[i], "font-weight": 700 });
        TX(card, cx + 388, cy + 24, ["own clips", "own starts", "own boxes"][i], { "font-size": 13, fill: C.dim, "text-anchor": "end" });
        for (j = 0; j < 8; j++) {
          S("rect", { x: cx + 12 + j * 34, y: cy + 34, width: 30, height: 22, rx: 3, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, card);
        }
        var fx = cx + 12 + (i * 2 + 1) * 34;
        S("rect", { x: fx + 8, y: cy + 38, width: 12, height: 14, fill: "none", stroke: cols[i], "stroke-width": 2 }, card);
        cards.push(card);
      }
      var R = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 136, width: 390, height: 236, rx: 12, fill: "#141a21", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, R);
      TX(R, 545, 170, "who is actually better?", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(R, 545, 200, "different clips, different starts,", { "font-size": 15, fill: C.sub });
      TX(R, 545, 222, "different ground-truth boxes,", { "font-size": 15, fill: C.sub });
      TX(R, 545, 244, "different input / output formats.", { "font-size": 15, fill: C.sub });
      TX(R, 715, 330, "?", { "font-size": 64, fill: C.red, "text-anchor": "middle", "font-weight": 800 });
      TX(R, 545, 352, "scores are not comparable", { "font-size": 15, fill: C.red, "font-weight": 700 });

      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "trackers with public code" },
        { x: 520, c: C.red, label: "shared fully-annotated datasets" },
        { x: 800, c: C.slate, label: "evaluation styles per paper" }
      ]);
      ctr.set(["29", "0", "3"]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.25) / 0.5, 0, 1));
          R.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 2 — one library, fifty sequences ============ */
  step("OTB builds the substrate: 50 fully annotated sequences and 29 public trackers in one library with uniform input and output.",
    "one library: video + first-frame box in, one box per frame out",
    function (g) {
      TX(g, 60, 122, "50 sequences, ground-truth boxes, 11 attributes", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var thumbs = [], i;
      for (i = 0; i < 50; i++) {
        var tx = 60 + (i % 10) * 42, ty = 138 + Math.floor(i / 10) * 46;
        thumbs.push(S("g", { opacity: 0 }, g));
        S("rect", { x: tx, y: ty, width: 36, height: 26, rx: 3, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, thumbs[i]);
        S("rect", { x: tx + 10 + (i % 5), y: ty + 8 + (i % 3) * 2, width: 10, height: 9, fill: "none", stroke: C.red, "stroke-width": 1.5 }, thumbs[i]);
      }
      TX(g, 60, 386, "each thumbnail: first frame with its annotated target box", { "font-size": 13, fill: C.dim });

      var A = S("g", { opacity: 0 }, g);
      TX(A, 540, 138, "attributes per sequence", { "font-size": 15, fill: C.sub });
      var attrs = ["IV", "SV", "OCC", "DEF", "MB", "FM", "IPR", "OPR", "OV", "BC", "LR"];
      var full = { IV: "illumination", SV: "scale", OCC: "occlusion", DEF: "deformation", MB: "motion blur", FM: "fast motion", IPR: "in-plane rot", OPR: "out-of-plane rot", OV: "out-of-view", BC: "clutters", LR: "low res" };
      for (i = 0; i < attrs.length; i++) {
        var ax = 540 + (i % 2) * 190, ay = 152 + Math.floor(i / 2) * 34;
        S("rect", { x: ax, y: ay, width: 62, height: 26, rx: 13, fill: "#12251f", stroke: C.teal, "stroke-width": 1.2 }, A);
        TX(A, ax + 31, ay + 18, attrs[i], { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        TX(A, ax + 70, ay + 18, full[attrs[i]], { "font-size": 13, fill: C.dim });
      }
      TX(A, 540, 372, "OCC subset: 29 sequences - FM: 17 - SV: 28", { "font-size": 14, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "annotated sequences" },
        { x: 520, c: C.orange, label: "trackers unified" },
        { x: 800, c: C.blue, label: "challenge attributes" }
      ]);
      ctr.set(["50", "29", "11"]);
      return {
        update: function (t) {
          for (var i = 0; i < thumbs.length; i++) {
            thumbs[i].setAttribute("opacity", ease(clamp((t - i * 0.008) / 0.35, 0, 1)));
          }
          A.setAttribute("opacity", ease(clamp((t - 0.45) / 0.4, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — three protocols ============ */
  step("Three protocols: OPE starts clean; SRE shifts and rescales the first box; TRE restarts at 20 segment starts.",
    "OPE 29k frames - SRE 12 starts/seq - TRE 20 segments - over 660,000 boxes in total",
    function (g) {
      var lanes = [
        { y: 130, name: "OPE", col: C.teal, note: "start = ground-truth box, frame 1" },
        { y: 216, name: "SRE", col: C.orange, note: "8 shifts (10% of size) + scales 0.8/0.9/1.1/1.2" },
        { y: 302, name: "TRE", col: C.violet, note: "20 segments, restart at every start" }
      ];
      var i, j;
      for (i = 0; i < 3; i++) {
        var L = lanes[i];
        TX(g, 60, L.y + 4, L.name, { "font-size": 18, fill: L.col, "font-weight": 800 });
        for (j = 0; j < 16; j++) {
          S("rect", { x: 130 + j * 48, y: L.y - 16, width: 44, height: 30, rx: 3,
            fill: (L.name === "TRE" && j % 4 === 0) ? "#1d1826" : "#1a222c",
            stroke: (L.name === "TRE" && j % 4 === 0) ? C.violet : C.line, "stroke-width": 1 }, g);
        }
        S("rect", { x: 142, y: L.y - 8, width: 14, height: 14, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
        if (L.name === "SRE") {
          for (j = 0; j < 8; j++) {
            var dx = (j % 4) * 5 - 2, dy = Math.floor(j / 4) * 5 - 2;
            S("rect", { x: 142 + dx, y: L.y - 8 + dy, width: 14 + (j > 3 ? 3 : 0), height: 14 + (j > 3 ? 3 : 0),
              fill: "none", stroke: C.orange, "stroke-width": 1.2, opacity: 0.85 }, g);
          }
        }
        if (L.name === "TRE") {
          for (j = 1; j < 4; j++) {
            S("path", { d: "M" + (130 + j * 64) + " " + (L.y - 22) + " l0 -8", stroke: C.violet, "stroke-width": 2 }, g);
          }
        }
        TX(g, 130, L.y + 34, L.note, { "font-size": 13, fill: C.dim });
      }
      var sum = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 330, width: 390, height: 52, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, sum);
      TX(sum, 540, 352, "per tracker: 29k+ frames (OPE), 350k+ boxes (SRE),", { "font-size": 14, fill: C.sub });
      TX(sum, 540, 372, "310k frames (TRE) - the largest study then.", { "font-size": 14, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "OPE frames per tracker" },
        { x: 520, c: C.orange, label: "SRE boxes generated" },
        { x: 800, c: C.violet, label: "TRE frames per tracker" }
      ]);
      ctr.set(["29,000+", "350,000+", "310,000"]);
      return {
        update: function (t) {
          sum.setAttribute("opacity", ease(clamp((t - 0.5) / 0.4, 0, 1)));
        }
      };
    });
  /* ============ scene 4 — score every frame ============ */
  step("Per-frame scores: center location error feeds the precision plot at 20 px; overlap S feeds success curves ranked by AUC.",
    "curves, not single numbers: no threshold can flatter a lucky tracker",
    function (g) {
      TX(g, 60, 124, "one frame, two boxes", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 60, y: 138, width: 260, height: 180, rx: 6, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 110, y: 180, width: 80, height: 80, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      S("rect", { x: 140, y: 195, width: 80, height: 80, fill: C.red, opacity: 0.12, stroke: C.red, "stroke-width": 2.5 }, g);
      S("rect", { x: 140, y: 195, width: 50, height: 65, fill: C.teal, opacity: 0.25 }, g);
      TX(g, 110, 172, "ground truth r_a", { "font-size": 13, fill: C.teal });
      TX(g, 176, 296, "tracked r_t", { "font-size": 13, fill: C.red });
      TX(g, 60, 348, "S = |rt ∩ ra| / |rt ∪ ra|", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 372, "shaded = intersection; union = both boxes minus it", { "font-size": 13, fill: C.dim });

      var P1 = S("g", { opacity: 0 }, g);
      TX(P1, 400, 124, "success plot: AUC", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      S("line", { x1: 400, y1: 140, x2: 400, y2: 300, stroke: C.line, "stroke-width": 1.5 }, P1);
      S("line", { x1: 400, y1: 300, x2: 640, y2: 300, stroke: C.line, "stroke-width": 1.5 }, P1);
      var pts1 = [], i;
      for (i = 0; i <= 20; i++) {
        var u = i / 20;
        pts1.push((400 + u * 240) + "," + (140 + (1 - Math.pow(1 - u, 2.2)) * 160));
      }
      S("polygon", { points: "400,300 " + pts1.join(" ") + " 640,300", fill: C.teal, opacity: 0.15 }, P1);
      S("polyline", { points: pts1.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, P1);
      TX(P1, 402, 320, "0", { "font-size": 12, fill: C.dim });
      TX(P1, 620, 320, "1", { "font-size": 12, fill: C.dim });
      TX(P1, 470, 200, "area under curve", { "font-size": 13, fill: C.teal });
      TX(P1, 470, 220, "= the ranking score", { "font-size": 13, fill: C.teal });

      var P2 = S("g", { opacity: 0 }, g);
      TX(P2, 700, 124, "precision plot", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      S("line", { x1: 700, y1: 140, x2: 700, y2: 300, stroke: C.line, "stroke-width": 1.5 }, P2);
      S("line", { x1: 700, y1: 300, x2: 920, y2: 300, stroke: C.line, "stroke-width": 1.5 }, P2);
      var pts2 = [];
      for (i = 0; i <= 20; i++) {
        var v = i / 20;
        pts2.push((700 + v * 220) + "," + (300 - Math.sqrt(v) * 160));
      }
      S("polyline", { points: pts2.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, P2);
      S("line", { x1: 788, y1: 300, x2: 788, y2: 200, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, P2);
      TX(P2, 760, 320, "20 px", { "font-size": 12, fill: C.orange });
      TX(P2, 706, 160, "share of frames", { "font-size": 13, fill: C.orange });
      TX(P2, 706, 178, "within threshold", { "font-size": 13, fill: C.orange });

      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "precision threshold (px)" },
        { x: 520, c: C.teal, label: "overlap thresholds swept" },
        { x: 800, c: C.blue, label: "ranking by success AUC" }
      ]);
      ctr.set(["20", "0 → 1", "AUC"]);
      return {
        update: function (t) {
          P1.setAttribute("opacity", ease(clamp((t - 0.2) / 0.4, 0, 1)));
          P2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.4, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — rankings flip ============ */
  step("Success-plot AUC: SCM tops OPE (0.499), but Struck reverses the ranking under SRE (0.439 vs 0.420) and leads TRE (0.514).",
    "initialization robustness is a property, not a footnote",
    function (g) {
      TX(g, 60, 122, "success AUC per protocol (Figure 3)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var groups = [
        { x: 140, name: "OPE", bars: [{ c: C.blue, v: 0.499, n: "SCM" }] },
        { x: 420, name: "SRE", bars: [{ c: C.red, v: 0.439, n: "Struck" }, { c: C.blue, v: 0.420, n: "SCM" }] },
        { x: 700, name: "TRE", bars: [{ c: C.red, v: 0.514, n: "Struck" }, { c: C.blue, v: 0.513, n: "SCM" }] }
      ];
      var base = 372, scale = 440;
      var bars = [], extra = null, i, j;
      for (i = 0; i < groups.length; i++) {
        var G = groups[i];
        TX(g, G.x + 60, base + 26, G.name, { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: G.x - 60, y1: base, x2: G.x + 180, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        for (j = 0; j < G.bars.length; j++) {
          var b = G.bars[j];
          var bx = G.x - 50 + j * 100;
          var rc = S("rect", { x: bx, y: base, width: 62, height: 0, fill: b.c, rx: 4 }, g);
          var lb = TX(g, bx + 31, base - 8, b.n + " " + b.v.toFixed(3), { "font-size": 14, fill: b.c, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
          bars.push({ rc: rc, lb: lb, v: b.v });
        }
        if (i === 0) {
          extra = TX(g, G.x + 28, 176, "Struck: 2.6% below SCM", { "font-size": 13, fill: C.dim, opacity: 0 });
        }
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "SCM OPE AUC" },
        { x: 520, c: C.red, label: "Struck SRE AUC" },
        { x: 800, c: C.red, label: "Struck TRE AUC" }
      ]);
      ctr.set(["0.499", "0.439", "0.514"]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.8, 0, 1));
          for (var k = 0; k < bars.length; k++) {
            var h = bars[k].v * scale * e;
            bars[k].rc.setAttribute("height", h);
            bars[k].rc.setAttribute("y", base - h);
            bars[k].lb.setAttribute("y", base - h - 8);
            bars[k].lb.setAttribute("opacity", e);
          }
          if (extra) extra.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Headline: the protocol became the standard language of tracking, with uniform OPE, SRE and TRE tests.",
    "OTB: 50 sequences - 29 trackers - 3 protocols - 11 attributes",
    function (g) {
      var cards = [
        { x: 60, big: "660,000+", col: C.teal, l1: "bounding-box outputs", l2: "analyzed in one campaign" },
        { x: 370, big: "3 protocols", col: C.orange, l1: "OPE - SRE - TRE", l2: "sliced by 11 attributes" },
        { x: 680, big: "2013", col: C.violet, l1: "CVPR 2013", l2: "the benchmark introduced" }
      ];
      var i;
      for (i = 0; i < cards.length; i++) {
        var cd = cards[i];
        var card = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: 140, width: 280, height: 150, rx: 12, fill: "#141a21", stroke: cd.col, "stroke-width": 2 }, card);
        TX(card, cd.x + 140, 200, cd.big, { "font-size": 40, fill: cd.col, "text-anchor": "middle", "font-weight": 800 });
        TX(card, cd.x + 140, 236, cd.l1, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(card, cd.x + 140, 260, cd.l2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        cards[i] = card;
      }
      var line = S("g", { opacity: 0 }, g);
      TX(line, 480, 340, "success plot + AUC + perturbed starts", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(line, 480, 368, "are still the standard vocabulary of every tracking paper.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "trackers unified" },
        { x: 520, c: C.blue, label: "annotated sequences" },
        { x: 800, c: C.orange, label: "challenge attributes" }
      ]);
      ctr.set(["29", "50", "11"]);
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) {
            cards[i].setAttribute("opacity", ease(clamp((t - 0.1 - i * 0.15) / 0.35, 0, 1)));
          }
          line.setAttribute("opacity", ease(clamp((t - 0.6) / 0.35, 0, 1)));
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Online Object Tracking: A Benchmark", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "OTB-2013: 50 sequences, 29 trackers and three protocols that made tracking rankings trustworthy", { "font-size": 17, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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