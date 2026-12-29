/* BPE: spelling any word from subword units — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/bpe-acl2016.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

(function () {
  var tile = 36, gap = 4;
  function wordTiles(g, x, y, chars, opts) {
    opts = opts || {};
    var out = [];
    for (var j = 0; j < chars.length; j++) {
      var ch = chars[j];
      var isEnd = ch === "\u00B7";
      var hot = opts.hot && opts.hot.indexOf(j) >= 0;
      var r = S("rect", {
        x: x + j * (tile + gap), y: y, width: tile, height: tile, rx: 7,
        fill: hot ? "rgba(45,212,167,0.16)" : (isEnd ? "rgba(102,115,127,0.10)" : "#182029"),
        stroke: hot ? C.teal : (isEnd ? C.dim : C.line), "stroke-width": hot ? 2 : 1.2, opacity: 0
      }, g);
      var t = TX(g, x + j * (tile + gap) + tile / 2, y + 24, ch, {
        "font-size": 18, "font-weight": 700,
        fill: hot ? C.teal : (isEnd ? C.dim : C.ink), "text-anchor": "middle", opacity: 0
      });
      out.push({ r: r, t: t });
    }
    return out;
  }

  step("every word starts as its characters plus an end-of-word symbol \u00B7", "start here: the toy dictionary is the paper's Figure 1 (toy numbers)", function (g) {
    var words = [
      ["low", ["l", "o", "w", "\u00B7"]],
      ["lowest", ["l", "o", "w", "e", "s", "t", "\u00B7"]],
      ["newer", ["n", "e", "w", "e", "r", "\u00B7"]],
      ["wider", ["w", "i", "d", "e", "r", "\u00B7"]]
    ];
    var all = [], k = 0;
    for (var i = 0; i < words.length; i++) {
      TX(g, 160, 186 + i * 56, words[i][0], { "font-size": 16, fill: C.sub, "text-anchor": "end" });
      var ts = wordTiles(g, 190, 160 + i * 56, words[i][1]);
      for (var j = 0; j < ts.length; j++) { ts[j].k = k++; all.push(ts[j]); }
    }
    var note = TX(g, 480, 396, "the \u00B7 restores the original tokenization - segmentation never loses information", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.ink, label: "toy words" }, { x: 480, c: C.blue, label: "distinct symbols" }, { x: 780, c: C.teal, label: "UNK symbol needed" }]);
    return {
      update: function (t) {
        for (var i = 0; i < all.length; i++) {
          var e = ease((t - all[i].k * 0.028) / 0.16);
          all[i].r.setAttribute("opacity", e);
          all[i].t.setAttribute("opacity", e);
        }
        note.setAttribute("opacity", ease((t - 0.6) / 0.25));
        ct.set(["4", "11", "0"]);
      }
    };
  });

  step("count every adjacent pair - the most frequent one becomes a new symbol", "merge 1 of the toy run: r + \u00B7 (count 2, toy numbers)", function (g) {
    var w1 = wordTiles(g, 110, 170, ["n", "e", "w", "e", "r", "\u00B7"], { hot: [4, 5] });
    var w2 = wordTiles(g, 110, 236, ["w", "i", "d", "e", "r", "\u00B7"], { hot: [4, 5] });
    var pairs = [["r \u00B7", 2, true], ["l o", 2, false], ["o w", 2, false], ["e r", 2, false]];
    TX(g, 610, 168, "pair counts (toy)", { "font-size": 16, "font-weight": 700, fill: C.sub });
    var pr = [];
    for (var i = 0; i < pairs.length; i++) {
      var hot = pairs[i][2];
      var bg = S("rect", { x: 600, y: 182 + i * 40, width: 200, height: 32, rx: 8, fill: hot ? "rgba(45,212,167,0.14)" : "transparent", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 1.6 : 1, opacity: 0 }, g);
      var a = TX(g, 616, 204 + i * 40, pairs[i][0], { "font-size": 16, fill: hot ? C.teal : C.sub, "font-weight": hot ? 700 : 400, opacity: 0 });
      var b = TX(g, 786, 204 + i * 40, "\u00D7" + pairs[i][1], { "font-size": 15, fill: C.dim, "text-anchor": "end", opacity: 0 });
      pr.push([bg, a, b]);
    }
    var ar = arrow(g, 300, 286, 38, C.orange, 2.5);
    ar.g.setAttribute("transform", "rotate(90 300 286)");
    var merged = wordTiles(g, 190, 330, ["n", "e", "w", "e", "r\u00B7"], { hot: [4] });
    var lab1 = TX(g, 330, 312, "merged", { "font-size": 14, fill: C.orange, opacity: 0 });
    var note = TX(g, 480, 396, "pairs never cross word boundaries - one merge adds exactly one n-gram to the vocabulary", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "top pair (merge 1)" }, { x: 480, c: C.ink, label: "its count (toy)" }, { x: 780, c: C.blue, label: "new symbols per merge" }]);
    return {
      update: function (t) {
        var e1 = ease(t / 0.2);
        for (var i = 0; i < w1.length; i++) { w1[i].r.setAttribute("opacity", e1); w1[i].t.setAttribute("opacity", e1); }
        for (var i = 0; i < w2.length; i++) { w2[i].r.setAttribute("opacity", e1); w2[i].t.setAttribute("opacity", e1); }
        lab1.setAttribute("opacity", ease((t - 0.18) / 0.15));
        ar.grow(ease((t - 0.2) / 0.2));
        for (var i = 0; i < pr.length; i++) {
          var e = ease((t - 0.1 - i * 0.06) / 0.18);
          pr[i][0].setAttribute("opacity", e); pr[i][1].setAttribute("opacity", e); pr[i][2].setAttribute("opacity", e);
        }
        var e2 = ease((t - 0.55) / 0.25);
        for (var i = 0; i < merged.length; i++) { merged[i].r.setAttribute("opacity", e2); merged[i].t.setAttribute("opacity", e2); }
        note.setAttribute("opacity", ease((t - 0.75) / 0.2));
        ct.set(["r \u00B7", "2", "1"]);
      }
    };
  });
  step("repeat N times - N is the only hyperparameter", "the toy run needs 4 merges; the paper used 59,500 for English\u2192German", function (g) {
    var merges = [["1", "r \u00B7  ->  r\u00B7"], ["2", "l o  ->  lo"], ["3", "lo w  ->  low"], ["4", "e r\u00B7  ->  er\u00B7"]];
    var rows = [];
    for (var i = 0; i < merges.length; i++) {
      var bg = S("rect", { x: 120, y: 158 + i * 52, width: 330, height: 42, rx: 9, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
      var num = S("rect", { x: 120, y: 158 + i * 52, width: 34, height: 42, rx: 9, fill: "rgba(90,167,240,0.16)", stroke: C.line, opacity: 0 }, g);
      var nt = TX(g, 137, 185 + i * 52, merges[i][0], { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var tx = TX(g, 170, 185 + i * 52, merges[i][1], { "font-size": 18, "font-weight": 600, fill: C.ink, opacity: 0 });
      rows.push([bg, num, nt, tx]);
    }
    var vbg = S("rect", { x: 560, y: 170, width: 280, height: 120, rx: 12, fill: "rgba(45,212,167,0.08)", stroke: C.teal, opacity: 0 }, g);
    var v1 = TX(g, 700, 204, "vocabulary =", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var v2 = TX(g, 700, 232, "initial symbols + N", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var v3 = TX(g, 700, 262, "no size to search over", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 396, "59,500 merges gave a 60k-type vocabulary with zero UNK symbols", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.ink, label: "merges in this toy run" }, { x: 480, c: C.orange, label: "merges in the paper (En\u2192De)" }, { x: 780, c: C.teal, label: "UNK symbols" }]);
    return {
      update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var e = ease((t - 0.08 - i * 0.14) / 0.16);
          for (var j = 0; j < 4; j++) rows[i][j].setAttribute("opacity", e);
        }
        var e2 = ease((t - 0.62) / 0.22);
        vbg.setAttribute("opacity", e2); v1.setAttribute("opacity", e2); v2.setAttribute("opacity", e2); v3.setAttribute("opacity", e2);
        note.setAttribute("opacity", ease((t - 0.78) / 0.2));
        ct.set(["4", fmt(59500 * ease((t - 0.08) / 0.55)), "0"]);
      }
    };
  });

  step("encode anything: apply the learned merges in order", "'lower' was never in the dictionary - it still gets spelled, not dropped", function (g) {
    TX(g, 120, 170, "unseen word", { "font-size": 15, fill: C.dim });
    var src = wordTiles(g, 268, 146, ["l", "o", "w", "e", "r", "\u00B7"]);
    for (var i = 0; i < src.length; i++) { src[i].r.setAttribute("opacity", 1); src[i].t.setAttribute("opacity", 1); }
    var ar = arrow(g, 340, 200, 42, C.orange, 2.5);
    ar.g.setAttribute("transform", "rotate(90 340 200)");
    var mid = TX(g, 320, 232, "apply merges in order", { "font-size": 15, fill: C.sub, "text-anchor": "end", opacity: 0 });
    var lo = S("rect", { x: 190, y: 268, width: 130, height: 52, rx: 10, fill: "rgba(45,212,167,0.14)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
    var lot = TX(g, 255, 302, "low", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var er = S("rect", { x: 340, y: 268, width: 110, height: 52, rx: 10, fill: "rgba(245,166,35,0.14)", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    var ert = TX(g, 395, 302, "er\u00B7", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var k1 = S("rect", { x: 560, y: 176, width: 280, height: 62, rx: 10, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
    var k1t = TX(g, 580, 202, "'low' - known since merge 3", { "font-size": 15, fill: C.teal, opacity: 0 });
    var k1s = TX(g, 580, 226, "l o w -> lo -> low", { "font-size": 14, fill: C.dim, opacity: 0 });
    var k2 = S("rect", { x: 560, y: 254, width: 280, height: 62, rx: 10, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
    var k2t = TX(g, 580, 280, "'er\u00B7' - built by merge 4, from r\u00B7 (merge 1)", { "font-size": 15, fill: C.orange, opacity: 0 });
    var k2s = TX(g, 580, 304, "r \u00B7 -> r\u00B7,  e r\u00B7 -> er\u00B7", { "font-size": 14, fill: C.dim, opacity: 0 });
    var note = TX(g, 480, 396, "one fixed symbol set spells every word - the UNK symbol disappears entirely", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "piece 1: 'low'" }, { x: 480, c: C.orange, label: "piece 2: 'er\u00B7'" }, { x: 780, c: C.ink, label: "UNK needed" }]);
    return {
      update: function (t) {
        ar.grow(ease((t - 0.05) / 0.15));
        mid.setAttribute("opacity", ease((t - 0.15) / 0.15));
        var e1 = ease((t - 0.35) / 0.2);
        lo.setAttribute("opacity", e1); lot.setAttribute("opacity", e1);
        er.setAttribute("opacity", e1); ert.setAttribute("opacity", e1);
        var e2 = ease((t - 0.6) / 0.2);
        k1.setAttribute("opacity", e2); k1t.setAttribute("opacity", e2); k1s.setAttribute("opacity", e2);
        k2.setAttribute("opacity", e2); k2t.setAttribute("opacity", e2); k2s.setAttribute("opacity", e2);
        note.setAttribute("opacity", ease((t - 0.78) / 0.2));
        ct.set(["low", "er\u00B7", "0"]);
      }
    };
  });

  step("result: same BLEU as SMT, far better rare-word F1 than back-off", "English\u2192German newstest2015, ensemble of 8 (real numbers, paper Table 2)", function (g) {
    var rows = [
      ["Syntax-based SMT", 46.0, C.dim, false],
      ["WDict (back-off)", 36.8, C.dim, false],
      ["C2-50k (char bigrams)", 40.5, C.dim, false],
      ["BPE-60k", 40.9, C.blue, false],
      ["BPE-J90k (joint)", 41.8, C.teal, true]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 150 + i * 50;
      TX(g, 250, y + 20, rows[i][0], { "font-size": 14, fill: rows[i][2], "text-anchor": "end", "font-weight": rows[i][3] ? 700 : 400 });
      var w = (rows[i][1] - 34) / 14 * 330;
      var bg = S("rect", { x: 268, y: y, width: w, height: 30, rx: 7, fill: rows[i][2], opacity: 0.85 }, g);
      var vt = TX(g, 268 + w + 10, y + 21, rows[i][1].toFixed(1), { "font-size": 16, "font-weight": 700, fill: rows[i][2] });
      bars.push([bg, vt]);
    }
    var badge = S("rect", { x: 700, y: 158, width: 190, height: 104, rx: 12, fill: "rgba(45,212,167,0.08)", stroke: C.teal, opacity: 0 }, g);
    var b1 = TX(g, 795, 190, "F1 rare", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var b2 = TX(g, 795, 220, "41.8 vs 36.8", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var b3 = TX(g, 795, 246, "BPE-J90k vs back-off", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 396, "F1 on rare words (outside top 50k); BPE-J90k also has the best chrF3 (54.1), but its BLEU (24.7) trails C2-50k (25.3)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "F1 rare, BPE-J90k" }, { x: 480, c: C.ink, label: "BLEU (BPE-J90k)" }, { x: 780, c: C.blue, label: "chrF3" }]);
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var e = ease((t - 0.06 - i * 0.12) / 0.18);
          bars[i][0].setAttribute("opacity", 0.85 * e);
          bars[i][1].setAttribute("opacity", e);
        }
        var eb = ease((t - 0.72) / 0.2);
        badge.setAttribute("opacity", eb); b1.setAttribute("opacity", eb); b2.setAttribute("opacity", eb); b3.setAttribute("opacity", eb);
        note.setAttribute("opacity", ease((t - 0.85) / 0.15));
        ct.set([lerp(34, 41.8, ease(t / 0.7)).toFixed(1), "24.7", "54.1"]);
      }
    };
  });
})();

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
    TX(svg, 40, 54, "BPE: spelling any word from subword units", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Learn the most frequent character pairs - then unseen words just get spelled, never dropped.", { "font-size": 17, fill: C.sub });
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