/* Common Voice (LREC 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/common-voice-lrec2020.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function token(g, x, y, w, str, color) {
    S("rect", { x: x, y: y, width: w, height: 30, rx: 7, fill: "none", stroke: color, "stroke-width": 1.6 }, g);
    TX(g, x + w / 2, y + 20, str, { "font-size": 14, fill: color, "text-anchor": "middle" });
  }
  function wave(g, x1, x2, yc, amp, color, seed) {
    var pts = [], x, rnd = mulberry32(seed || 7);
    for (x = x1; x <= x2; x += 4) {
      pts.push(x + "," + (yc + amp * (Math.sin(x / 19) * 0.6 + (rnd() - 0.5) * 0.9)).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 1.8 }, g);
  }

  /* ---------- scene 1: the gap ---------- */
  step("Babel, VoxForge and M-AILABS each miss one of open license, community scale or validation. Common Voice targets all three at once.",
    "Three prior corpora, three missing properties",
    function (g) {
      panel(g, 40, 110, 430, 260, "Existing open corpora", C.sub);
      var rows = [
        ["Babel", "22 minority languages — but not open"],
        ["VoxForge", "17 languages, GPL — but no validation"],
        ["M-AILABS", "9 varieties — but no community"]
      ];
      var names = [], descs = [], xs = [], i;
      for (i = 0; i < 3; i++) {
        names.push(TX(g, 62, 172 + i * 52, rows[i][0], { "font-size": 17, "font-weight": 700, fill: C.ink }));
        descs.push(TX(g, 62, 196 + i * 52, rows[i][1], { "font-size": 14, fill: C.sub }));
        xs.push(TX(g, 430, 182 + i * 52, "✗", { "font-size": 24, "font-weight": 800, fill: C.red, "text-anchor": "middle" }));
      }
      panel(g, 500, 110, 420, 260, "Common Voice wants all three", C.teal);
      var wants = ["Open CC0 license", "Community scale", "Crowd-validated quality"];
      var checks = [];
      for (i = 0; i < 3; i++) {
        TX(g, 522, 182 + i * 52, wants[i], { "font-size": 17, "font-weight": 700, fill: C.ink });
        checks.push(TX(g, 880, 182 + i * 52, "✓", { "font-size": 24, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      }
      var bottom = TX(g, 480, 410, "one pipeline: record → vote → release CC0", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var j = 0; j < 3; j++) {
            names[j].setAttribute("opacity", ease((t - 0.05 - j * 0.1) / 0.08));
            descs[j].setAttribute("opacity", ease((t - 0.08 - j * 0.1) / 0.08));
            xs[j].setAttribute("opacity", ease((t - 0.14 - j * 0.1) / 0.06));
            checks[j].setAttribute("opacity", ease((t - 0.5 - j * 0.1) / 0.08));
          }
          bottom.setAttribute("opacity", ease((t - 0.85) / 0.1));
        }
      };
    });

  /* ---------- scene 2: sentences and recording ---------- */
  step("Sentences come from Wikipedia (500k+ articles) or the Sentence Collector with 2-of-3 reviewer approval; a language unlocks at 610 translated UI strings and 5,000 sentences.",
    "610 UI strings + 5,000 sentences unlock a language",
    function (g) {
      token(g, 60, 140, 210, "Wikipedia scraper", C.blue);
      TX(g, 60, 192, "languages with 500k+ articles", { "font-size": 13, fill: C.dim });
      token(g, 60, 216, 210, "Sentence Collector", C.blue);
      TX(g, 60, 268, "length / alphabet / number checks", { "font-size": 13, fill: C.dim });
      TX(g, 60, 288, "2 of 3 reviewers approve each", { "font-size": 13, fill: C.dim });
      arrow(g, 274, 155, 330, 210, C.dim);
      arrow(g, 274, 231, 330, 222, C.dim);
      token(g, 334, 196, 150, "sentence pool", C.purple);
      arrow(g, 488, 211, 540, 211, C.dim);
      S("rect", { x: 544, y: 140, width: 356, height: 142, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 564, 170, "Unlock a language", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 564, 200, "610 UI strings translated (Pontoon)", { "font-size": 14, fill: C.sub });
      TX(g, 564, 224, "+ at least 5,000 approved sentences", { "font-size": 14, fill: C.sub });
      TX(g, 564, 254, "→ recording opens, no Mozilla work", { "font-size": 14, fill: C.teal });
      arrow(g, 722, 286, 722, 322, C.dim);
      S("rect", { x: 544, y: 326, width: 356, height: 74, rx: 12, fill: "#12312a", stroke: C.teal, "stroke-width": 1.8 }, g);
      TX(g, 564, 356, "Volunteer records the sentence", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 564, 380, "web app / iPhone app · skip or report", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "UI strings to translate" },
        { x: 480, c: C.purple, label: "sentences to unlock" },
        { x: 760, c: C.teal, label: "participants so far" }
      ]);
      return {
        update: function (t) {
          if (t > 0.55) { ctr.hide(1); ctr.set(["610", "5,000", "50,000+"]); }
          else ctr.hide(0);
        }
      };
    });
  /* ---------- scene 3: validation by voting ---------- */
  step("Every clip is judged by up to three peers: two up-votes certify it valid, two down-votes reject it; raw vote counts ship with the data.",
    "Two up-votes certify; two down-votes reject",
    function (g) {
      S("rect", { x: 500, y: 118, width: 380, height: 124, rx: 12, fill: C.panel, stroke: C.line }, g);
      TX(g, 520, 148, "audio clip + transcript", { "font-size": 15, "font-weight": 700, fill: C.ink });
      wave(g, 520, 860, 192, 20, C.blue, 11);
      var chips = [];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", {}, g);
        S("circle", { cx: 380 + i * 100, cy: 300, r: 26, fill: C.bg, stroke: C.line, "stroke-width": 2 }, cg);
        TX(cg, 380 + i * 100, 306, "V" + (i + 1), { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        chips.push(cg);
      }
      var votes = [
        TX(g, 380, 352, "▲ up", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }),
        TX(g, 480, 352, "▲ up", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" })
      ];
      var badge = S("g", {}, g);
      S("rect", { x: 690, y: 276, width: 150, height: 48, rx: 10, fill: "#12312a", stroke: C.teal, "stroke-width": 2 }, badge);
      TX(badge, 765, 306, "VALID", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var rules = [
        "up to 3 voters per clip",
        "2 up-votes → valid · 2 down-votes → invalid",
        "not enough votes → released as “other”"
      ];
      var rl = [];
      for (var j = 0; j < 3; j++) rl.push(TX(g, 60, 150 + j * 30, rules[j], { "font-size": 14, fill: C.sub }));
      var note = TX(g, 480, 410, "vote counts ship with the data — quality is auditable", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var j = 0; j < 3; j++) rl[j].setAttribute("opacity", ease((t - 0.05 - j * 0.08) / 0.1));
          chips[0].setAttribute("opacity", ease((t - 0.3) / 0.08));
          votes[0].setAttribute("opacity", ease((t - 0.38) / 0.08));
          chips[1].setAttribute("opacity", ease((t - 0.5) / 0.08));
          votes[1].setAttribute("opacity", ease((t - 0.58) / 0.08));
          badge.setAttribute("opacity", ease((t - 0.7) / 0.1));
          note.setAttribute("opacity", ease((t - 0.85) / 0.1));
        }
      };
    });

  /* ---------- scene 4: release format ---------- */
  step("Valid clips split ~80/10/10 with speakers kept disjoint, released as mono 48 kHz MPEG-3 plus six TSVs per language, all CC0.",
    "58,250 voices · 2,508 h collected · 2,019 h validated",
    function (g) {
      TX(g, 80, 150, "Speaker-disjoint splits (one speaker per split)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var segs = [
        { x: 80, w: 600, c: C.teal, lab: "train ~80%" },
        { x: 684, w: 90, c: C.orange, lab: "dev ~10%" },
        { x: 778, w: 90, c: C.purple, lab: "test ~10%" }
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        bars.push(S("rect", { x: segs[i].x, y: 166, width: segs[i].w, height: 40, rx: 6, fill: segs[i].c, opacity: 0.85 }, g));
        TX(g, segs[i].x + segs[i].w / 2, 232, segs[i].lab, { "font-size": 14, fill: segs[i].c, "text-anchor": "middle" });
      }
      TX(g, 80, 272, "test size set for 99% confidence at 1% margin of error", { "font-size": 14, fill: C.dim });
      TX(g, 80, 302, "audio: mono 16-bit MPEG-3 @ 48 kHz · CC0 license", { "font-size": 15, fill: C.sub });
      TX(g, 80, 330, "TSV columns: client id, path, sentence, up/down votes, age, gender, accent", { "font-size": 14, fill: C.sub });
      TX(g, 80, 358, "Nov 2019: 29 languages released · 38 collecting · 50,000+ participants", { "font-size": 15, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 200, c: C.ink, label: "voices (clips)" },
        { x: 480, c: C.blue, label: "hours collected" },
        { x: 760, c: C.teal, label: "hours validated" }
      ]);
      return {
        update: function (t) {
          for (var j = 0; j < 3; j++) bars[j].setAttribute("opacity", 0.85 * ease((t - 0.05 - j * 0.12) / 0.12));
          if (t > 0.5) { ctr.hide(1); ctr.set(["58,250", "2,508", "2,019"]); }
          else ctr.hide(0);
        }
      };
    });
  /* ---------- scene 5: transfer experiment ---------- */
  step("The study: copy the first k of six DeepSpeech layers from the English model, Xavier-init the rest, fine-tune with CTC on twelve target languages.",
    "Sweep k = 0..5 copied English layers, fine-tune with CTC",
    function (g) {
      var labels = ["FC 2048", "FC 2048", "FC 2048", "LSTM 2048", "FC 2048", "FC 2048"];
      var blocks = [], fills = [];
      for (var i = 0; i < 6; i++) {
        var y = 330 - i * 42;
        var r = S("rect", { x: 90, y: y, width: 240, height: 34, rx: 7, fill: C.panel, stroke: C.line, "stroke-width": 1.6 }, g);
        var t1 = TX(g, 210, y + 22, labels[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        blocks.push(r); fills.push(t1);
      }
      TX(g, 90, 392, "input: 19 frames × 26 MFCC = 494-dim", { "font-size": 13, fill: C.dim });
      TX(g, 90, 110, "CTC output (target alphabet)", { "font-size": 13, fill: C.dim });
      var kTx = TX(g, 356, 250, "k = 0", { "font-size": 22, "font-weight": 800, fill: C.orange });
      TX(g, 356, 274, "layers copied", { "font-size": 13, fill: C.sub });
      var best = TX(g, 356, 302, "★ best depth", { "font-size": 14, "font-weight": 700, fill: C.teal });
      panel(g, 500, 120, 420, 240, "Fine-tuning recipe", C.sub);
      var facts = [
        "batch 24 train / 48 dev · dropout 20%",
        "ADAM optimizer, learning rate 0.0001",
        "new layers: Xavier initialization",
        "early stop on dev loss (5-epoch windows)",
        "twelve target languages, CER on test"
      ];
      var fl = [];
      for (var j = 0; j < facts.length; j++) fl.push(TX(g, 522, 176 + j * 34, facts[j], { "font-size": 14, fill: C.sub }));
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "target languages" },
        { x: 480, c: C.purple, label: "DeepSpeech layers" },
        { x: 760, c: C.teal, label: "layers copied (best)" }
      ]);
      return {
        update: function (t) {
          var k = Math.min(4, Math.floor(ease((t - 0.08) / 0.55) * 5.4));
          for (var i = 0; i < 6; i++) {
            if (i < k) { blocks[i].setAttribute("fill", "#12312a"); blocks[i].setAttribute("stroke", C.teal); }
            else if (i < 6 && k > 0 && i >= k) { blocks[i].setAttribute("fill", C.panel); blocks[i].setAttribute("stroke", C.line); }
          }
          kTx.textContent = "k = " + k;
          best.setAttribute("opacity", k === 4 ? ease((t - 0.62) / 0.1) : 0);
          for (var j = 0; j < facts.length; j++) fl[j].setAttribute("opacity", ease((t - 0.1 - j * 0.06) / 0.1));
          if (t > 0.7) { ctr.hide(1); ctr.set(["12", "6", "4"]); }
          else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Headline: copying four English layers wins on average — mean CER improvement 5.99 ± 5.48 points; Slovenian drops from 23.35 to 15.35.",
    "Mean CER gain peaks at 5.99 ± 5.48 with four layers",
    function (g) {
      panel(g, 40, 108, 880, 258, "Test CER: from scratch vs four copied English layers", C.sub);
      var data = [
        { lang: "Slovenian", base: 23.35, trans: 15.35, y: 168 },
        { lang: "Irish", base: 31.83, trans: 25.42, y: 236 },
        { lang: "Chuvash", base: 48.1, trans: 27.21, y: 304 }
      ];
      var scale = 520 / 48.1, bars = [], vals = [], labs = [];
      for (var i = 0; i < 3; i++) {
        var d = data[i];
        labs.push(TX(g, 70, d.y + 16, d.lang, { "font-size": 15, "font-weight": 700, fill: C.ink }));
        bars.push(S("rect", { x: 200, y: d.y, width: d.base * scale, height: 20, rx: 4, fill: C.dim }, g));
        bars.push(S("rect", { x: 200, y: d.y + 24, width: d.trans * scale, height: 20, rx: 4, fill: C.teal }, g));
        vals.push(TX(g, 208 + d.base * scale, d.y + 15, String(d.base), { "font-size": 13, fill: C.sub }));
        vals.push(TX(g, 208 + d.trans * scale, d.y + 39, String(d.trans), { "font-size": 13, "font-weight": 700, fill: C.teal }));
      }
      legend(g, [{ c: C.dim, label: "trained from scratch" }, { c: C.teal, label: "4 English layers copied" }], 388);
      var ctr = makeCounters(g, [
        { x: 190, c: C.teal, label: "mean CER improvement" },
        { x: 480, c: C.blue, label: "best copy depth k" },
        { x: 770, c: C.orange, label: "languages tested" }
      ]);
      return {
        update: function (t) {
          var p = ease((t - 0.05) / 0.5);
          for (var i = 0; i < bars.length; i++) {
            var d = data[Math.floor(i / 2)];
            var w0 = (i % 2 === 0 ? d.base : d.trans) * scale * p;
            bars[i].setAttribute("width", Math.max(0.001, w0));
          }
          for (var j = 0; j < vals.length; j++) vals[j].setAttribute("opacity", ease((t - 0.55) / 0.12));
          if (t > 0.7) { ctr.hide(1); ctr.set(["5.99 ± 5.48", "4", "12"]); }
          else ctr.hide(0);
        }
      };
    });
  /* ---------- player / mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "Common Voice: crowdsourcing speech data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Record, vote, release CC0 — then transfer English DeepSpeech layers to twelve languages", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();