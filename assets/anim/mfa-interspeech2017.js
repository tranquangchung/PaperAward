/* Montreal Forced Aligner (Interspeech 2017) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ============ scene 1 — what forced alignment is ============ */
  step("Forced alignment answers a question every speech corpus needs: when exactly does each phone and word start and end?",
    "McAuliffe, Socolof, Mihuc, Wagner & Sonderegger, Interspeech 2017 · McGill",
    function (g) {
      TX(g, 40, 128, "Known audio + transcript: find every boundary", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* waveform */
      var rnd = mulberry32(11), wb = [], i;
      for (i = 0; i < 62; i++) {
        var h = 6 + 30 * Math.abs(Math.sin(i * 0.55)) * (0.4 + 0.6 * rnd());
        wb.push(S("rect", { x: 40 + i * 8, y: 176 - h / 2, width: 5, height: h, rx: 2, fill: C.blue, opacity: 0 }, g));
      }
      /* phone chips */
      var phones = ["IH0", "T", "IH1", "Z", "AH0", "G", "UW1", "D", "W", "AH1", "N"];
      var chips = [], dashes = [], x = 44;
      for (i = 0; i < phones.length; i++) {
        var w = phones[i].length * 9 + 14;
        var c = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 214, width: w, height: 30, rx: 5, fill: C.line, opacity: 0.9 }, c);
        TX(c, x + w / 2, 234, "/" + phones[i] + "/", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        chips.push(c);
        dashes.push(S("line", { x1: x, y1: 182, x2: x, y2: 214, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 }, g));
        x += w + 4;
      }
      dashes.push(S("line", { x1: x - 4, y1: 182, x2: x - 4, y2: 214, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0 }, g));
      TX(g, 44, 268, "\"it's a good one\"  ->  11 phones, every edge placed on the 10 ms grid", { "font-size": 14, fill: C.dim });
      S("line", { x1: 580, y1: 116, x2: 580, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 610, 128, "Three aligner families, one dictionary", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var fams = [
        { c: C.teal, t: "MFA", s: "triphone GMMs + per-speaker fMLLR,\ntrainable, built on Kaldi" },
        { c: C.red, t: "PLA", s: "monophone GMMs, no adaptation,\ntrainable" },
        { c: C.orange, t: "FAVE", s: "monophone GMMs, no adaptation,\n25 h SCOTUS pre-trained" }
      ];
      var fboxes = [];
      for (i = 0; i < 3; i++) {
        var fb = S("g", { opacity: 0 }, g);
        S("rect", { x: 610, y: 148 + i * 84, width: 310, height: 70, rx: 8, fill: C.line, opacity: 0.55 }, fb);
        S("rect", { x: 610, y: 148 + i * 84, width: 5, height: 70, rx: 2, fill: fams[i].c }, fb);
        TX(fb, 630, 176 + i * 84, fams[i].t, { "font-size": 17, "font-weight": 800, fill: fams[i].c });
        var sl = fams[i].s.split("\n");
        TX(fb, 682, 172 + i * 84, sl[0], { "font-size": 13, fill: C.sub });
        TX(fb, 682, 192 + i * 84, sl[1], { "font-size": 13, fill: C.sub });
        fboxes.push(fb);
      }
      TX(g, 610, 404, "all five compared on the same Arpabet dictionary", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "Buckeye conversational hours" },
        { x: 480, c: C.teal, label: "Phonsay lab-speech minutes" },
        { x: 780, c: C.orange, label: "aligners compared" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.6, 0, 1));
          for (var i = 0; i < wb.length; i++) wb[i].setAttribute("opacity", clamp(e * 2 - (i / wb.length), 0, 0.85));
          for (var j = 0; j < chips.length; j++) {
            var ce = clamp(e * 2 - 0.4 - j * 0.045, 0, 1);
            chips[j].setAttribute("opacity", ce);
            dashes[j].setAttribute("opacity", ce * 0.9);
          }
          dashes[dashes.length - 1].setAttribute("opacity", clamp(e * 2 - 0.9, 0, 0.9));
          for (var k = 0; k < fboxes.length; k++) fboxes[k].setAttribute("opacity", clamp(t * 2 - 0.6 - k * 0.2, 0, 1));
          ctr.set(["20.7 h", "48 min", "5"]);
        }
      };
    });

  /* ============ scene 2 — the pipeline ============ */
  step("Eight stages, all inside Kaldi: features once, three training rounds, one decode — the whole 1000-hour LibriSpeech corpus aligns in 80 hours.",
    "Section 2 · the MFA pipeline",
    function (g) {
      var boxes = [
        { t: "1  Audio + transcript", s: "wav+text, or Praat TextGrids" },
        { t: "2  Dictionary -> phones", s: "unknown words: 1 silence-like phone" },
        { t: "3  39-d features", s: "MFCC x3, 8 kHz cap, per-spk CMVN" },
        { t: "4  Monophone GMMs", s: "40 iters · 20 realign" },
        { t: "5  Triphone GMMs", s: "35 iters · 15 realign" },
        { t: "6  fMLLR adaptation", s: "35 iters + 5 transform updates" },
        { t: "7  Viterbi decode", s: "best state path per phone" },
        { t: "8  TextGrid + QA", s: "word/phone tiers · ASR diff pass" }
      ];
      var BW = 205, BH = 66, GX = 42, bs = [], i;
      function pos(i) {
        var row = Math.floor(i / 4), col = i % 4;
        if (row === 1) col = 3 - col;
        return { x: 40 + col * (BW + GX), y: 130 + row * 122 };
      }
      for (i = 0; i < 8; i++) {
        var p = pos(i);
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: p.x, y: p.y, width: BW, height: BH, rx: 8, fill: C.line, opacity: 0.6 }, bg);
        S("rect", { x: p.x, y: p.y, width: BW, height: 4, rx: 2, fill: i < 4 ? C.blue : C.teal }, bg);
        TX(bg, p.x + 12, p.y + 26, boxes[i].t, { "font-size": 14.5, "font-weight": 700, fill: C.ink });
        TX(bg, p.x + 12, p.y + 48, boxes[i].s, { "font-size": 12, fill: C.sub });
        bs.push(bg);
      }
      function arrow(x1, y1, x2, y2, bend) {
        return S("path", {
          d: "M " + x1 + " " + y1 + " C " + (x1 + bend) + " " + y1 + ", " + (x2 - bend) + " " + y2 + ", " + x2 + " " + y2,
          stroke: C.orange, "stroke-width": 2, fill: "none", opacity: 0
        }, g);
      }
      var arrows = [
        arrow(247, 163, 289, 163, 0), arrow(494, 163, 536, 163, 0), arrow(741, 163, 783, 163, 0),
        S("line", { x1: 883, y1: 198, x2: 883, y2: 250, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g),
        arrow(779, 283, 741, 283, 0), arrow(532, 283, 494, 283, 0), arrow(285, 283, 247, 283, 0)
      ];
      arrows[3].setAttribute("marker-end", "");
      TX(g, 40, 372, "every stage is multiprocessing; unknown-word handling means typos never abort a run", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "languages pretrained (GlobalPhone)" },
        { x: 480, c: C.teal, label: "LibriSpeech hours pre-trained on" },
        { x: 780, c: C.orange, label: "hours to align 1000 h (12 cores)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 8; i++) bs[i].setAttribute("opacity", clamp(t * 2.2 - i * 0.1, 0, 1));
          for (var j = 0; j < arrows.length; j++) arrows[j].setAttribute("opacity", clamp(t * 2.2 - 0.9 - j * 0.08, 0, 0.9));
          ctr.set(["20+", "~1000", "80 h"]);
        }
      };
    });

  /* ============ scene 3 — the training recipe ============ */
  step("The recipe: bootstrap monophone models, refine with clustered triphones, then bend the shared models to each speaker with fMLLR.",
    "Section 2 · the three training stages",
    function (g) {
      var U = 17, X0 = 210;
      TX(g, 40, 128, "Training schedule — bars are iterations, bright segments are realignment passes", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [
        { y: 168, n: 40, realign: 20, col: C.blue, t: "monophone", s: "40 iters · 20 realign · coarse boundaries first" },
        { y: 240, n: 35, realign: 15, col: C.teal, t: "triphone", s: "35 iters · 15 realign · clustered contexts" },
        { y: 312, n: 35, realign: 15, col: C.orange, t: "speaker-adapted", s: "35 iters · 15 realign · +5 fMLLR updates" }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 40, r.y + 16, r.t, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var full = S("rect", { x: X0, y: r.y, width: 0, height: 26, rx: 4, fill: r.col, opacity: 0.35 }, g);
        var re = S("rect", { x: X0, y: r.y, width: 0, height: 26, rx: 4, fill: r.col, opacity: 0 }, g);
        bars.push({ f: full, r: re, row: r });
        var lab = TX(g, X0 + r.n * U, r.y - 8, r.s, { "font-size": 13, fill: C.sub, "text-anchor": "end", opacity: 0 });
        bars[i].lab = lab;
      }
      TX(g, 40, 372, "each realign re-decodes the corpus and refreshes phone labels; clustering keeps sparse triphones estimable", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "monophone iterations" },
        { x: 480, c: C.teal, label: "triphone iterations" },
        { x: 780, c: C.orange, label: "adapted + fMLLR updates" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp(t * 1.8 - i * 0.22, 0, 1));
            var b = bars[i];
            b.f.setAttribute("width", b.row.n * U * e);
            var rw = b.row.realign * U * ease(clamp(t * 1.8 - i * 0.22 - 0.35, 0, 1));
            b.r.setAttribute("width", rw);
            b.r.setAttribute("opacity", rw > 0 ? 0.9 : 0);
            b.lab.setAttribute("opacity", clamp(t * 2 - 0.9 - i * 0.15, 0, 1));
          }
          ctr.set(["40", "35", "35 + 5"]);
        }
      };
    });
  /* ---- Scene 4: Table 2 mean boundary error ---- */
  step("Mean boundary error per aligner. MFA-LS is the strongest out-of-the-box choice on Buckeye (FAVE edges it on Phonsay); retraining helps MFA on 2 of 3 sets; PLA's monophone models pay 6-15 ms on means.",
    "Table 2 · mean absolute boundary difference vs. manual annotation, ms",
    function (g) {
      var base = 380, sc = 5.2;
      legend(g, [
        { c: C.teal, label: "MFA-LS" },
        { c: C.blue, label: "MFA-Retrained" },
        { c: C.red, label: "PLA-LS" },
        { c: C.orange, label: "PLA-Retrained" },
        { c: C.dim, label: "FAVE" }
      ], 116, 150);
      TX(g, 40, 148, "Lower is better. Human benchmark: 90% of Buckeye word boundaries agree within 26 ms.", { "font-size": 15, fill: C.sub });
      var groups = ["Word · Buckeye", "Phone · Buckeye", "Phone · Phonsay"];
      var data = [
        [24.1, 22.6, 30.5, 27.2, 24.7],
        [17.0, 17.3, 24.0, 24.7, 19.3],
        [25.2, 16.6, 40.1, 25.9, 21.8]
      ];
      var cols = [C.teal, C.blue, C.red, C.orange, C.dim];
      var bars = [], vals = [], labs = [], gi, bi;
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (gi = 0; gi < 3; gi++) {
        var cx = 230 + gi * 250;
        labs.push(TX(g, cx, 402, groups[gi], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        for (bi = 0; bi < 5; bi++) {
          var bx = cx - 73 + bi * 30;
          bars.push({ r: S("rect", { x: bx, y: base, width: 26, height: 0, rx: 3, fill: cols[bi] }, g), v: data[gi][bi] });
          vals.push(TX(g, bx + 13, base - 6, String(data[gi][bi].toFixed(1)), { "font-size": 11.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        }
      }
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp(t * 1.8 - (i % 15) * 0.04, 0, 1));
            var h = bars[i].v * sc * e;
            bars[i].r.setAttribute("height", h);
            bars[i].r.setAttribute("y", base - h);
            vals[i].setAttribute("opacity", e);
            vals[i].setAttribute("y", base - h - 5);
          }
          for (var j = 0; j < labs.length; j++) labs[j].setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
        }
      };
    });

  /* ---- Scene 5: headline — at the human noise floor ---- */
  step("The headline: MFA's word-boundary mean error (24.1 ms) is comparable to human intertranscriber differences — 90% of them fall within 26 ms on Buckeye words.",
    "Tables 1-2 · Section 3.3",
    function (g) {
      TX(g, 40, 128, "How close to human reliability?", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var base = 380, sc = 6;
      var pairs = [
        { x: 100, v: 26, c: C.orange, t: "intertranscriber" },
        { x: 240, v: 24.1, c: C.teal, t: "MFA-LS words" }
      ];
      var bs = [], i;
      for (i = 0; i < 2; i++) {
        var p = pairs[i];
        bs.push({ r: S("rect", { x: p.x, y: base, width: 76, height: 0, rx: 4, fill: p.c }, g), v: p.v });
        TX(g, p.x + 38, 402, p.t, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      }
      var fl = S("line", { x1: 90, y1: base - 26 * sc, x2: 350, y2: base - 26 * sc, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var flt = TX(g, 92, base - 26 * sc - 8, "human noise floor · 26 ms", { "font-size": 13, fill: C.orange, opacity: 0 });
      var vlab = pairs.map(function (p, i2) {
        return TX(g, p.x + 38, base - p.v * sc + 20, String(p.v), { "font-size": 14, "font-weight": 800, fill: C.bg, "text-anchor": "middle", opacity: 0 });
      });
      S("line", { x1: 420, y1: 116, x2: 420, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      var stats = [
        { n: "88% / 95%", d: "of the MFA-vs-PLA gap comes from\ntriphone modeling (word / phone)" },
        { n: "5 of 12", d: "retraining beats the pretrained model\nby at least 1 ms (1 case worse)" },
        { n: "2-5%", d: "of tokens differ from manual annotation\nby >=100 ms (~90% are within 50 ms)" }
      ];
      var cards = [];
      for (i = 0; i < 3; i++) {
        var cy = 136 + i * 88;
        var cd = S("g", { opacity: 0 }, g);
        S("rect", { x: 450, y: cy, width: 470, height: 72, rx: 8, fill: C.line, opacity: 0.5 }, cd);
        TX(cd, 470, cy + 44, stats[i].n, { "font-size": 24, "font-weight": 800, fill: C.teal });
        var dl = stats[i].d.split("\n");
        TX(cd, 620, cy + 30, dl[0], { "font-size": 13.5, fill: C.sub });
        TX(cd, 620, cy + 50, dl[1], { "font-size": 13.5, fill: C.sub });
        cards.push(cd);
      }
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var e = ease(clamp(t * 1.7 - i * 0.15, 0, 1));
            bs[i].r.setAttribute("height", bs[i].v * sc * e);
            bs[i].r.setAttribute("y", base - bs[i].v * sc * e);
            vlab[i].setAttribute("opacity", clamp(t * 2 - 0.5 - i * 0.15, 0, 1));
          }
          fl.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 0.95));
          flt.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
          for (var j = 0; j < 3; j++) cards[j].setAttribute("opacity", clamp(t * 2 - 0.7 - j * 0.25, 0, 1));
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "MFA: timestamps from known text + audio", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "McAuliffe, Socolof, Mihuc, Wagner & Sonderegger · McGill, Interspeech 2017",
      { "font-size": 16, fill: C.sub });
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