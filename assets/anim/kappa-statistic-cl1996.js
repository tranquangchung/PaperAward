/* kappa-statistic-cl1996 — animated explainer: Assessing Agreement on Classification Tasks:
 * the Kappa Statistic (Jean Carletta — Computational Linguistics 22(2), 1996).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/object-discovery-iccv2005.js.
 * Usage: <script src="assets/anim/kappa-statistic-cl1996.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* card helper: rounded rect + title + wrapped lines */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* ================= Scene 1 — four legacy measures ================= */
  step("Step 1: discourse researchers defended their annotations with four different reliability statistics - all plausible at face value, none comparable.",
    "Introduction · measures (1)-(4) · all share one skeleton: n coders place units into m exclusive categories",
    function (g) {
      TX(g, 40, 124, "Four measures, four incomparable numbers", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var cards = [
        { x: 40, y: 150, c: C.blue, t: "(1) expert vs naive ratio", l1: "Kowtko et al.: agreements with an 'expert'", l2: "over boundaries either coder marked" },
        { x: 500, y: 150, c: C.teal, t: "(2) pairwise % agreement", l1: "Kowtko (13 move cats); Litman &", l2: "Hirschberg (3 cue-phrase cats)" },
        { x: 40, y: 290, c: C.orange, t: "(3) observed / possible", l1: "Silverman et al. (TOBI): agreements", l2: "over all pairings of the coder pool" },
        { x: 500, y: 290, c: C.purple, t: "(4) majority % agreement", l1: "Passonneau & Litman: agreement with", l2: "the majority of 7 naive coders" }
      ];
      var cEls = [];
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i], grp = S("g", { opacity: 0 }, g);
        card(grp, cd.x, cd.y, 420, 110, cd.c);
        TX(grp, cd.x + 16, cd.y + 30, cd.t, { "font-size": 16, "font-weight": 700, fill: cd.c });
        TX(grp, cd.x + 16, cd.y + 58, cd.l1, { "font-size": 13.5, fill: C.sub });
        TX(grp, cd.x + 16, cd.y + 80, cd.l2, { "font-size": 13.5, fill: C.sub });
        cEls.push(grp);
      }
      var bot = S("g", { opacity: 0 }, g);
      TX(bot, 40, 438, "Yes/no boundary decisions are just m = 2 categories - one skeleton, four figures,", { "font-size": 15, fill: C.sub });
      TX(bot, 40, 462, "and no two of the four measures agree on what a 'high' number even means.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < cEls.length; i++) cEls[i].setAttribute("opacity", sub(t, 0.08 + 0.14 * i, 0.2 + 0.14 * i));
        bot.setAttribute("opacity", sub(t, 0.68, 0.85));
      } };
    });

  /* ================= Scene 2 — chance agreement made concrete ================= */
  step("Step 2: with no shared scheme at all, random coders still agree - 50% with two equal categories, 25% with four, and 90.5% with a 95/5 split.",
    "§2 Chance expected agreement · the same raw % can be luck under skewed categories",
    function (g) {
      TX(g, 40, 124, "Agreement you get for free", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 40, 152, "Two coders choosing categories at random - no coding scheme involved:", { "font-size": 15, fill: C.sub });
      var rows = [
        { l: "2 categories, equal proportions", v: 50, note: "a 50-50 guess matches half the time", c: C.blue },
        { l: "4 categories, equal proportions", v: 25, note: "1 in 4 - whatever the first coder picks", c: C.orange },
        { l: "2 categories, 95% / 5% split", v: 90.5, note: ".95\u00B2 + .05\u00B2 = .905 - skewed codes inflate luck", c: C.red }
      ];
      var bEls = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 190 + i * 78;
        var grp = S("g", {}, g);
        TX(grp, 40, y + 14, r.l, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(grp, 40, y + 36, r.note, { "font-size": 13.5, fill: C.dim });
        var w = r.v * 4.2;
        var bar = S("rect", { x: 460, y: y, width: w, height: 34, rx: 6, fill: r.c, opacity: 0 }, grp);
        var val = TX(grp, 460 + w + 12, y + 24, r.v + "%", { "font-size": 18, "font-weight": 800, fill: r.c, opacity: 0 });
        bEls.push([bar, val]);
      }
      var punch = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 420, width: 880, height: 56, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, punch);
      TX(punch, 60, 446, "So a headline \u201C90% agreement\u201D can be produced entirely by a skewed category", { "font-size": 15.5, fill: C.ink });
      TX(punch, 60, 468, "distribution plus random guessing - raw percentages have no interpretable zero.", { "font-size": 15.5, fill: C.ink });

      return { update: function (t) {
        for (var i = 0; i < bEls.length; i++) {
          var o = sub(t, 0.12 + 0.16 * i, 0.3 + 0.16 * i);
          bEls[i][0].setAttribute("opacity", 0.9 * o); bEls[i][1].setAttribute("opacity", o);
          var f = sub(t, 0.12 + 0.16 * i, 0.3 + 0.16 * i);
          bEls[i][0].setAttribute("width", rows[i].v * 4.2 * f);
        }
        punch.setAttribute("opacity", sub(t, 0.7, 0.88));
      } };
    });

  /* ================= Scene 3 — the kappa formula ================= */
  step("Step 3: kappa subtracts what luck alone would produce, then rescales: K = (P(A) - P(E)) / (1 - P(E)).",
    "§3 The kappa statistic · 0 = agreement no better than chance · 1 = perfect agreement",
    function (g) {
      var head = S("g", { opacity: 0 }, g);
      TX(head, 40, 124, "One formula, one interpretable number", { "font-size": 20, "font-weight": 800, fill: C.ink });

      /* big formula */
      var fml = S("g", { opacity: 0 }, g);
      S("rect", { x: 150, y: 150, width: 660, height: 90, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, fml);
      TX(fml, 480, 208, "K  =  ( P(A) \u2212 P(E) )  /  ( 1 \u2212 P(E) )", { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });

      /* symbol legend */
      var syms = [
        { y: 280, c: C.teal, s: "P(A) - observed agreement: fraction of units the coders labelled alike" },
        { y: 308, c: C.orange, s: "P(E) - expected agreement: fraction they would match by chance alone" }
      ];
      var sEls = [];
      for (var i = 0; i < syms.length; i++) {
        var sE = S("g", { opacity: 0 }, g);
        S("rect", { x: 150, y: syms[i].y - 12, width: 10, height: 18, rx: 3, fill: syms[i].c }, sE);
        TX(sE, 172, syms[i].y + 3, syms[i].s, { "font-size": 15.5, fill: C.sub });
        sEls.push(sE);
      }

      /* gauge: 0 = chance, 1 = perfect */
      var gE = S("g", { opacity: 0 }, g);
      TX(gE, 150, 372, "The scale kappa creates:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var gx = 150, gw = 660, gy = 400;
      S("rect", { x: gx, y: gy, width: gw, height: 22, rx: 11, fill: C.grey }, gE);
      var fill = S("rect", { x: gx, y: gy, width: 0, height: 22, rx: 11, fill: C.teal }, gE);
      var ptr = S("path", { d: "M0 0 L-8 -14 L8 -14 Z", fill: C.ink, transform: "translate(" + gx + "," + (gy - 4) + ")" }, gE);
      var marks = [
        { v: 0, l: "0 = chance level", a: "start" },
        { v: 0.5, l: "0.5", a: "middle" },
        { v: 1, l: "1 = perfect agreement", a: "end" }
      ];
      for (var m = 0; m < marks.length; m++) {
        var mx = gx + gw * marks[m].v;
        TX(gE, mx, gy + 48, marks[m].l, { "font-size": 13.5, fill: C.dim, "text-anchor": marks[m].a });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 150, 470, "A raw '90%' means nothing on its own - on kappa's scale, the same luck is 0.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        head.setAttribute("opacity", sub(t, 0.02, 0.12));
        fml.setAttribute("opacity", sub(t, 0.12, 0.28));
        for (var i = 0; i < sEls.length; i++) sEls[i].setAttribute("opacity", sub(t, 0.3 + 0.12 * i, 0.42 + 0.12 * i));
        var go = sub(t, 0.55, 0.68);
        gE.setAttribute("opacity", go);
        var p = sub(t, 0.68, 0.92) * 0.86; /* pointer parks at kappa ~0.86 */
        fill.setAttribute("width", gw * p);
        ptr.setAttribute("transform", "translate(" + (gx + gw * p) + "," + (gy - 4) + ")");
        note.setAttribute("opacity", sub(t, 0.9, 1));
      } };
    });

  /* ================= Scene 4 — interpretation scale ================= */
  step("Step 4: kappa finally gives thresholds a shared meaning - Krippendorff's benchmarks: below .67 worse than tentative, .67-.8 tentative, above .8 good.",
    "§4 Interpreting kappa · Krippendorff: K>.8 good reliability · .67<K<.8 tentative conclusions",
    function (g) {
      TX(g, 40, 124, "What counts as 'good agreement'?", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var barY = 210, bx = 60, bw = 840, bh = 56;
      var zones = [
        { a: 0, b: 0.67, c: C.red, l: "< 0.67", s: "worse than tentative -", s2: "associations hard to draw" },
        { a: 0.67, b: 0.8, c: C.orange, l: "0.67 - 0.8", s: "tentative", s2: "conclusions" },
        { a: 0.8, b: 1, c: C.teal, l: "> 0.8", s: "reliable, sound", s2: "generalisations" }
      ];
      var zEls = [];
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i], x0 = bx + bw * z.a, w = bw * (z.b - z.a);
        var zg = S("g", { opacity: 0 }, g);
        S("rect", { x: x0 + 2, y: barY, width: w - 4, height: bh, rx: 6, fill: z.c, opacity: 0.85 }, zg);
        TX(zg, x0 + w / 2, barY - 14, z.l, { "font-size": 17, "font-weight": 800, fill: z.c, "text-anchor": "middle" });
        TX(zg, x0 + w / 2, barY + 24, z.s, { "font-size": 13.5, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
        TX(zg, x0 + w / 2, barY + 42, z.s2, { "font-size": 13.5, fill: C.bg, "text-anchor": "middle", "font-weight": 700 });
        zEls.push(zg);
      }
      /* axis */
      var ax = S("g", { opacity: 0 }, g);
      TX(ax, bx, barY + 84, "0", { "font-size": 14, fill: C.dim });
      TX(ax, bx + bw / 2, barY + 84, "kappa  0.5", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(ax, bx + bw, barY + 84, "1", { "font-size": 14, fill: C.dim, "text-anchor": "end" });

      var foot = S("g", { opacity: 0 }, g);
      TX(foot, 60, 360, "Under the old measures, 'high agreement' was whatever the citing paper claimed.", { "font-size": 15.5, fill: C.sub });
      TX(foot, 60, 388, "Kappa makes it checkable: two teams can now mean the same thing by the same number.", { "font-size": 15.5, fill: C.sub });
      var box = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 416, width: 840, height: 52, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, box);
      TX(box, 80, 448, "Caveat: to compare K across studies, coding units must be chosen sensibly and comparably.", { "font-size": 15, fill: C.ink });

      return { update: function (t) {
        for (var i = 0; i < zEls.length; i++) zEls[i].setAttribute("opacity", sub(t, 0.08 + 0.14 * i, 0.22 + 0.14 * i));
        ax.setAttribute("opacity", sub(t, 0.45, 0.58));
        foot.setAttribute("opacity", sub(t, 0.55, 0.7));
        box.setAttribute("opacity", sub(t, 0.78, 0.92));
      } };
    });

  /* ================= Scene 5 — expert vs naive coders ================= */
  step("Step 5: for subjective coding there are 'no real experts' - kappa scores how well totally naive coders manage on written instructions.",
    "§5 Expert versus naive coders · Kowtko's 'expert vs naive' ratio measures the instructions, not the coders",
    function (g) {
      TX(g, 40, 124, "Two situations, one statistic", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var cards = [
        { x: 40, c: C.teal, t: "No real experts (the usual case)", l: ["Subjective codings - move units, boundaries:", "kappa over multiple naive coders, from", "written instructions alone. Comparing to a", "'designated expert' just tests the brief."], h: 148 },
        { x: 500, c: C.blue, t: "A genuine gold standard (rare)", l: ["Sometimes one opinion legitimately wins -", "the paper allows kappa to be computed as", "agreement of each coder against that single", "reference, not just among coders."], h: 148 }
      ];
      var cEls = [];
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i], grp = S("g", { opacity: 0 }, g);
        card(grp, cd.x, 150, 420, cd.h, cd.c);
        TX(grp, cd.x + 16, 182, cd.t, { "font-size": 16, "font-weight": 700, fill: cd.c });
        for (var j = 0; j < cd.l.length; j++)
          TX(grp, cd.x + 16, 212 + j * 22, cd.l[j], { "font-size": 13.5, fill: C.sub });
        cEls.push(grp);
      }

      var quote = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 330, width: 880, height: 118, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, quote);
      TX(quote, 60, 362, "\u201CWe would argue that in subjective codings such as these, there are no real", { "font-size": 16.5, fill: C.ink });
      TX(quote, 60, 388, "experts. We concur with Krippendorff that what counts is how totally", { "font-size": 16.5, fill: C.ink });

      var foot2 = S("g", { opacity: 0 }, g);
      TX(foot2, 60, 414, "naive coders manage based on written instructions.\u201D", { "font-size": 16.5, fill: C.ink });
      TX(foot2, 60, 474, "The statistic that survived: one number, multiple coders, chance-corrected.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        cEls[0].setAttribute("opacity", sub(t, 0.06, 0.22));
        cEls[1].setAttribute("opacity", sub(t, 0.2, 0.36));
        quote.setAttribute("opacity", sub(t, 0.45, 0.62));
        foot2.setAttribute("opacity", sub(t, 0.68, 0.85));
      } };
    });

  /* ================= Scene 6 — headline: the legacy ================= */
  step("Step 6: the paper's argument - a chance-corrected scale that makes agreement comparable across coding schemes.",
    "CL 22(2), 1996 · arXiv cmp-lg/9602004",
    function (g) {
      TX(g, 40, 124, "Why this paper matters for annotation studies", { "font-size": 20, "font-weight": 800, fill: C.ink });

      var tiles = [
        { x: 40, c: C.orange, big: "4 measures", s1: "compared in the paper", s2: "all ignore chance (Section 2)" },
        { x: 340, c: C.teal, big: "95% / 5%", s1: "worked example: chance agreement", s2: "= 90.5% (Section 2)" },
        { x: 640, c: C.blue, big: "K = 0 ... 1", s1: "the scale kappa defines", s2: "chance-corrected (Section 3)" }
      ];
      var tEls = [];
      for (var i = 0; i < tiles.length; i++) {
        var tl = tiles[i], grp = S("g", { opacity: 0 }, g);
        card(grp, tl.x, 150, 280, 130, tl.c);
        TX(grp, tl.x + 140, 200, tl.big, { "font-size": 26, "font-weight": 800, fill: tl.c, "text-anchor": "middle" });
        TX(grp, tl.x + 140, 230, tl.s1, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
        TX(grp, tl.x + 140, 252, tl.s2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        tEls.push(grp);
      }

      var quote = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 316, width: 880, height: 100, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, quote);
      TX(quote, 60, 352, "\u201CIf as a community we adopt clearer statistics, we will be able to compare results", { "font-size": 16.5, fill: C.ink });
      TX(quote, 60, 378, "in a standard way across different coding schemes and experiments and to evaluate", { "font-size": 16.5, fill: C.ink });
      TX(quote, 60, 404, "current developments.\u201D", { "font-size": 16.5, fill: C.ink });

      var tail = S("g", { opacity: 0 }, g);
      TX(tail, 40, 458, "From four rival measures to one chance-corrected statistic, as the paper argues.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < tEls.length; i++) tEls[i].setAttribute("opacity", sub(t, 0.08 + 0.14 * i, 0.22 + 0.14 * i));
        quote.setAttribute("opacity", sub(t, 0.5, 0.68));
        tail.setAttribute("opacity", sub(t, 0.8, 0.95));
      } };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Kappa: agreement beyond luck", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Carletta \u2014 Computational Linguistics 1996 \u00B7 ACL Test-of-Time Award 2021", { "font-size": 17, fill: C.sub });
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