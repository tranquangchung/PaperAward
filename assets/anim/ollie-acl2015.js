/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* OLLIE scenes 1-2 */
step("The bloated-argument problem",
     "pattern matchers without context bloat arguments and hallucinate triples",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var rows = [
    ["Born in Honolulu, Hawaii, Obama is a US Citizen.", "(Honolulu; be born in; Hawaii)", "Ollie: false match"],
    ["Enemies give fake praise.", "(enemies; give; praise)", "dropping 'fake' breaks it"],
    ["Heinz Fischer of Austria visits the US", "(Heinz Fischer of Austria; visits; the US)", "Ollie: bloated argument"]
  ];
  for (var i = 0; i < 3; i++) {
    var y = 118 + i * 96;
    S("rect", { x: 56, y: y, width: 560, height: 82, rx: 9, fill: C.slate, "fill-opacity": 0.25, stroke: C.line }, gL);
    TX(gL, 72, y + 26, rows[i][0], { "font-size": 14, fill: C.ink, "font-weight": 600 });
    TX(gL, 72, y + 52, "Ollie ->  " + rows[i][1], { "font-size": 12, fill: C.red });
    TX(gL, 72, y + 72, rows[i][2], { "font-size": 11, fill: C.dim });
  }
  S("rect", { x: 648, y: 118, width: 256, height: 268, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gR);
  TX(gR, 664, 148, "why patterns fail", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gR, 664, 180, "hand-crafted patterns", { "font-size": 12, fill: C.ink });
  TX(gR, 664, 198, "match the wrong span:", { "font-size": 12, fill: C.ink });
  TX(gR, 664, 216, "'Obama is president' yes,", { "font-size": 12, fill: C.sub });
  TX(gR, 664, 234, "'cats are felines' no.", { "font-size": 12, fill: C.sub });
  TX(gR, 664, 262, "arguments keep every", { "font-size": 12, fill: C.ink });
  TX(gR, 664, 280, "modifier: 'of Austria'", { "font-size": 12, fill: C.ink });
  TX(gR, 664, 298, "survives to the KB", { "font-size": 12, fill: C.sub });
  TX(gR, 664, 326, "OLLIE's ask: what stands", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gR, 664, 344, "on its own here?", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gL, 56, 424, "downstream slot filling inherits the noise, with no provenance to repair it", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Stage 1: search clauses on the parse tree",
     "a classifier picks Yield / Recurse / Stop per arc, and copies controllers",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  TX(gL, 60, 126, "Born in a small town, she took the midnight train", { "font-size": 14, fill: C.ink, "font-weight": 600 });
  TX(gL, 60, 146, "going anywhere.", { "font-size": 14, fill: C.ink, "font-weight": 600 });
  var words = ["Born", "in", "a", "small", "town,", "she", "took", "the", "midnight", "train", "going", "anywhere."];
  var x = 60;
  for (var i = 0; i < words.length; i++) {
    TX(gL, x, 172, words[i], { "font-size": 12, fill: words[i] === "took" ? C.orange : words[i] === "Born" ? C.blue : C.sub });
    x += words[i].length * 6.6 + 8;
  }
  S("path", { d: "M 250 186 C 250 216, 70 216, 70 186", fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, gL);
  TX(gL, 120, 232, "vmod: took -> Born", { "font-size": 12, fill: C.red, "font-weight": 700 });
  S("path", { d: "M 250 186 C 250 206, 285 206, 285 186", fill: "none", stroke: C.blue, "stroke-width": 2 }, gL);
  TX(gL, 236, 250, "nsubj: she -> took", { "font-size": 12, fill: C.blue });
  var acts = [["Yield", "split edge off as a new clause", C.teal], ["Recurse", "keep going, no clause yet", C.blue], ["Stop", "subtree not entailed: prune", C.red]];
  for (var j = 0; j < 3; j++) {
    var y = 268 + j * 44;
    S("rect", { x: 60, y: y, width: 420, height: 36, rx: 8, fill: acts[j][2], "fill-opacity": 0.14, stroke: acts[j][2] }, gL);
    TX(gL, 74, y + 23, acts[j][0], { "font-size": 13, fill: acts[j][2], "font-weight": 800 });
    TX(gL, 140, y + 23, acts[j][1], { "font-size": 12, fill: C.sub });
  }
  S("rect", { x: 520, y: 132, width: 384, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gR);
  TX(gR, 536, 160, "controller moves", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gR, 536, 188, "subject controller: copy the", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 206, "governor's subject onto the", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 224, "yielded clause ('she' here)", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 250, "object controller / parent-subject", { "font-size": 12, fill: C.sub });
  TX(gR, 536, 268, "cover 'I persuaded Fred ...'", { "font-size": 12, fill: C.sub });
  S("rect", { x: 520, y: 300, width: 384, height: 66, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, gR);
  TX(gR, 536, 326, "yielded clause:", { "font-size": 12, fill: C.dim });
  TX(gR, 536, 350, "she Born in a small town", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gL, 60, 424, "uniform-cost search until action scores fall below a threshold", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* OLLIE scenes 3-4 */
step("Training on noisy distant supervision",
     "any action sequence that recovers a known relation is a positive sequence",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 56, y: 118, width: 400, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.25, stroke: C.blue }, gL);
  TX(gL, 72, 146, "43 155 sentences", { "font-size": 17, fill: C.blue, "font-weight": 800 });
  TX(gL, 72, 172, "KBP 2010 + 2013 source docs, \u2265 1 known relation", { "font-size": 12, fill: C.ink });
  TX(gL, 72, 190, "per 10 tokens  +  23 725 manual examples", { "font-size": 12, fill: C.ink });
  TX(gL, 72, 214, "(Angeli et al., 2014)", { "font-size": 11, fill: C.dim });
  var rows = [["positive seq", "all but last action: Recurse; last: Split", C.teal],
              ["negative seq", "clause with no relation: last action Stop", C.red],
              ["unmatched rel", "KB incomplete \u21d2 discard the sequence", C.orange]];
  for (var i = 0; i < 3; i++) {
    var y = 258 + i * 52;
    S("rect", { x: 56, y: y, width: 400, height: 42, rx: 8, fill: rows[i][2], "fill-opacity": 0.12, stroke: rows[i][2] }, gL);
    TX(gL, 70, y + 18, rows[i][0], { "font-size": 12, fill: rows[i][2], "font-weight": 800 });
    TX(gL, 70, y + 34, rows[i][1], { "font-size": 11, fill: C.sub });
  }
  S("rect", { x: 496, y: 118, width: 408, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gR);
  TX(gR, 512, 148, "the classifier", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gR, 512, 178, "multinomial logistic regression on", { "font-size": 12, fill: C.ink });
  TX(gR, 512, 196, "edge label, last edge, neighbors of", { "font-size": 12, fill: C.ink });
  TX(gR, 512, 214, "parent & child, grandchild edges,", { "font-size": 12, fill: C.ink });
  TX(gR, 512, 232, "POS signature, root flag (Table 1)", { "font-size": 12, fill: C.ink });
  TX(gR, 512, 262, "3\u00d7 weight on Recurse:", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 512, 282, "precision errors there are harmless,", { "font-size": 12, fill: C.sub });
  TX(gR, 512, 300, "recall errors hurt directly", { "font-size": 12, fill: C.sub });
  TX(gR, 512, 330, "train: breadth-first, first 10 000 seqs", { "font-size": 12, fill: C.ink });
  TX(gR, 512, 348, "infer: uniform-cost below threshold", { "font-size": 12, fill: C.ink });
  TX(gL, 56, 424, "clause score = product of the action scores along the search path", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Stage 2: delete only what logic allows",
     "natural logic marks polarity; non-subsective adjectives are hard-blocked",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var rows = [["cute rabbit \u21d2 rabbit", "more general: upward polarity, allowed", C.teal],
              ["fake praise \u21d2 praise", "non-subsective: a fake gun is not a gun", C.red],
              ["Obama signed the bill \u21d2 signed", "direct objects: check affinity p, backoff", C.orange]];
  for (var i = 0; i < 3; i++) {
    var y = 118 + i * 62;
    S("rect", { x: 56, y: y, width: 430, height: 52, rx: 8, fill: rows[i][2], "fill-opacity": 0.12, stroke: rows[i][2] }, gL);
    TX(gL, 70, y + 22, rows[i][0], { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(gL, 70, y + 42, rows[i][1], { "font-size": 11, fill: rows[i][2] });
  }
  TX(gL, 56, 330, "backoff for p (Figure 3):", { "font-size": 12, fill: C.dim });
  TX(gL, 56, 352, "Obama signed bill  \u2192  Obama signed law  \u2192  Obama signed  \u2192  signed", { "font-size": 12, fill: C.sub });
  S("rect", { x: 520, y: 118, width: 384, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 536, 148, "deletion score", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 536, 182, "s = 1 \u2212 min(1, p / K)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
  TX(gR, 536, 212, "p: affinity from syntactic n-grams", { "font-size": 12, fill: C.sub });
  TX(gR, 536, 230, "K = 1/3: seen \u2265 K of the time \u21d2 s = 0", { "font-size": 12, fill: C.sub });
  TX(gR, 536, 248, "extraction score = product of s", { "font-size": 12, fill: C.sub });
  S("rect", { x: 520, y: 286, width: 384, height: 82, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gR);
  TX(gR, 536, 314, "polarity scopes", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gR, 536, 338, "all \u21d3 downward 1st arg; some \u21d3 upward;", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 356, "no operators \u21d2 everything upward", { "font-size": 12, fill: C.ink });
  TX(gL, 56, 424, "'all young rabbits drink milk' must NOT yield (rabbits; drink; milk)", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* OLLIE scenes 5-6 */
step("Six patterns, then map to the schema",
     "atomic patterns segment the shortenings; PMI2 links open IE to KBP slots",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var pats = [["cats play with yarn", "(cats; play with; yarn)"],
              ["fish like to swim", "(fish; like to; swim)"],
              ["cats have tails", "(cats; have; tails)"],
              ["cats are cute", "(cats; are; cute)"],
              ["Tom and Jerry are fighting", "(Tom; fighting; Jerry)"],
              ["There are cats with tails", "(cats; have; tails)"]];
  TX(gL, 56, 132, "6 atomic dependency patterns (Table 2)", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  for (var i = 0; i < 6; i++) {
    var y = 146 + i * 40;
    S("rect", { x: 56, y: y, width: 430, height: 32, rx: 7, fill: C.slate, "fill-opacity": 0.22, stroke: C.line }, gL);
    TX(gL, 68, y + 21, pats[i][0], { "font-size": 12, fill: C.ink });
    TX(gL, 268, y + 21, pats[i][1], { "font-size": 12, fill: C.teal, "font-weight": 600 });
  }
  S("rect", { x: 520, y: 118, width: 384, height: 118, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gR);
  TX(gR, 536, 146, "+ nominal patterns (with NER)", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gR, 536, 174, "IBM CEO Rometty \u21d2 (Rometty; is CEO of; IBM)", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 194, "Fischer of Austria \u21d2 (Fischer; is of; Austria)", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 218, "5 dependency + 3 surface = 14 patterns total", { "font-size": 12, fill: C.dim });
  S("rect", { x: 520, y: 252, width: 384, height: 116, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 536, 280, "PMI2 mapping to KBP (Table 4)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 536, 306, "found in \u21d2 Org:Founded   (PMI\u00b2 1.17)", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 326, "invest fund of \u21d2 Org:Founded By (1.48)", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 346, "noise shows too: elect president of \u21d2", { "font-size": 11, fill: C.red });
  TX(gR, 536, 362, "Per:LOC Of Death", { "font-size": 11, fill: C.red });
  TX(gL, 56, 424, "a single annotator built the manual mapping in about a day", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: TAC KBP 2013 Slot Filling",
     "Table 5 - OLLIE beats the official UW submission by 3.1 F1",
     function (g) {
  var rows = [["UW Official*", "19.6", C.sub], ["Ollie", "8.9", C.sub],
              ["Ollie + Nominal Rels", "19.6", C.sub], ["Ours \u2212 Nominal Rels", "15.2", C.sub],
              ["Ours + Nominal Rels", "22.7", C.blue], ["+ Alt. Name", "27.1", C.blue],
              ["+ Alt. Name + Website", "28.3", C.teal]];
  var maxV = 30;
  for (var i = 0; i < rows.length; i++) {
    var y = 116 + i * 40;
    TX(g, 56, y + 20, rows[i][0], { "font-size": 13, fill: rows[i][2] === C.sub ? C.sub : C.ink, "font-weight": rows[i][2] === C.teal ? 800 : 600 });
    var w = parseFloat(rows[i][1]) / maxV * 430;
    S("rect", { x: 300, y: y + 4, width: w, height: 22, rx: 5, fill: rows[i][2], "fill-opacity": rows[i][2] === C.sub ? 0.35 : 0.75 }, g);
    TX(g, 300 + w + 10, y + 21, rows[i][1] + " F1", { "font-size": 12, fill: rows[i][2], "font-weight": 700 });
  }
  S("rect", { x: 760, y: 116, width: 144, height: 118, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, g);
  TX(g, 774, 146, "+3.1 F1", { "font-size": 20, fill: C.teal, "font-weight": 800 });
  TX(g, 774, 172, "over the official", { "font-size": 11, fill: C.ink });
  TX(g, 774, 188, "2013 submission,", { "font-size": 11, fill: C.ink });
  TX(g, 774, 204, "same framework", { "font-size": 11, fill: C.ink });
  TX(g, 774, 224, "P 61.9 / R 13.9", { "font-size": 11, fill: C.dim });
  TX(g, 56, 424, "42 662 862 entity-linked triples over 1 180 770 relation types, vs Ollie's 12 274 319", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([g], clamp(t * 1.6, 0, 1)); } };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Leveraging Linguistic Structure For Open Domain Information Extraction", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Angeli, Johnson Premkumar, Manning - ACL 2015: search clauses on the parse tree, delete only what logic entails", { "font-size": 16, fill: C.sub });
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
