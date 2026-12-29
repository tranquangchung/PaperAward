/* ReferItGame (EMNLP 2014)
 * — Kazemzadeh, Ordonez, Matten & Berg (UNC Chapel Hill).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/referitgame-emnlp2014.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ================= Scene 1: the missing data ================= */
  step("Referring expressions had only been studied in toy domains. Nobody had data - or verification - for real photographs.",
       "Old REG corpora: graphics, crafts, tabletop objects. Real cluttered scenes: nothing at scale.",
       function (gr) {
         var cols = [
           { x: 40, t: "Graphics scenes", tc: C.blue,
             l: ["computer-generated worlds", "few objects, clean layout"] },
           { x: 340, t: "Crafts & objects", tc: C.orange,
             l: ["hand-made items", "everyday things"] },
           { x: 640, t: "Real photographs", tc: C.red,
             l: ["cluttered natural scenes", "no verification"] }
         ];
         var all = [];
         for (var c = 0; c < cols.length; c++) {
           var p = panel(gr, cols[c].x, 110, 280, 200, { title: cols[c].t, tcolor: cols[c].tc });
           for (var i = 0; i < 2; i++) {
             all.push(TX(p, cols[c].x + 20, 175 + i * 50, cols[c].l[i], { "font-size": 15, fill: C.sub }));
             all.push(S("line", { x1: cols[c].x + 20, y1: 187 + i * 50, x2: cols[c].x + 260, y2: 187 + i * 50,
               stroke: C.line }, p));
           }
         }
         var q = TX(gr, 480, 370, "To study how people refer to things, you need expressions AND proof they identify the object.",
           { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
         var q2 = TX(gr, 480, 400, "Hand annotation gives neither at scale. So the authors turned collection into a two-player game.",
           { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
         all.push(q, q2);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.15, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 2: the game loop ================= */
  step("The game: Player 1 writes an expression for a red-outlined object; Player 2 must click it from the words alone.",
       "Correct click: points for both, roles swap. Wrong click: nothing. Verification comes free with play.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 400, 250, { title: "Player 1 - writer", tcolor: C.teal });
         var p2 = panel(gr, 520, 110, 400, 250, { title: "Player 2 - clicker", tcolor: C.blue });
         var all = [];
         /* P1: photo with red outline + text box */
         S("rect", { x: 70, y: 150, width: 200, height: 130, rx: 6, fill: "#16202b", stroke: C.line }, p1);
         S("circle", { cx: 130, cy: 210, r: 26, fill: "#223142" }, p1);
         S("rect", { x: 185, y: 195, width: 55, height: 40, rx: 4, fill: "none", stroke: C.red, "stroke-width": 3 }, p1);
         all.push(S("rect", { x: 70, y: 300, width: 340, height: 34, rx: 8, fill: "#101820", stroke: C.teal }, p1));
         all.push(TX(p1, 82, 322, "\"the silver sedan next to the truck\"", { "font-size": 15, fill: C.ink }));
         /* P2: same photo, no outline, cursor */
         S("rect", { x: 550, y: 150, width: 200, height: 130, rx: 6, fill: "#16202b", stroke: C.line }, p2);
         S("circle", { cx: 610, cy: 210, r: 26, fill: "#223142" }, p2);
         S("rect", { x: 665, y: 195, width: 55, height: 40, rx: 4, fill: "#223142" }, p2);
         all.push(TX(p2, 550, 175, "sees only the words", { "font-size": 14, fill: C.dim }));
         var cur = S("path", { d: "M 0 0 L 0 16 L 4.5 12 L 8 18 L 10.5 16.5 L 7 11 L 12 10.5 Z", fill: C.ink }, p2);
         cur.setAttribute("transform", "translate(" + lerp(760, 692, 0) + "," + lerp(320, 212, 0) + ")");
         var res = TX(gr, 480, 415, "correct click -> +points, roles swap   |   wrong click -> 0 points, roles kept",
           { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
         var res2 = TX(gr, 480, 445, "A timer keeps expressions spontaneous; IP filters block one person playing both roles.",
           { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
         all.push(res, res2);
         return {
           update: function (t) {
             var e = ease(clamp(t * 1.6, 0, 1));
             cur.setAttribute("transform", "translate(" + lerp(760, 692, e) + "," + lerp(320, 212, e) + ")");
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.05) / 0.15, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 3: corpus growth ================= */
  step("Play compounds: every verified round adds expressions, objects and photos to a corpus no one could hand-build.",
       "130,525 completed games: 120,094 between people, 10,431 against a computer opponent.",
       function (gr) {
         var tiles = [
           { x: 40, v: "130,525", l: "completed games", c: C.teal },
           { x: 280, v: "96,654", l: "distinct objects", c: C.blue },
           { x: 520, v: "19,894", l: "photographs", c: C.orange },
           { x: 760, v: "238", l: "object categories", c: C.red }
         ];
         var all = [];
         for (var i = 0; i < tiles.length; i++) {
           var tl = tiles[i];
           var p = panel(gr, tl.x, 110, 200, 110, { rx: 10 });
           all.push(TX(p, tl.x + 100, 168, tl.v, { "font-size": 26, "font-weight": 800, fill: tl.c, "text-anchor": "middle" }));
           all.push(TX(p, tl.x + 100, 198, tl.l, { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
         }
         /* stacked bar: real vs canned games */
         var p2 = panel(gr, 40, 260, 880, 150, { title: "Where the games came from", tcolor: C.sub });
         var wReal = 680 * (120094 / 130525), wCan = 680 - wReal;
         all.push(S("rect", { x: 60, y: 310, width: wReal, height: 34, rx: 4, fill: C.teal }, p2));
         all.push(S("rect", { x: 60 + wReal, y: 310, width: wCan, height: 34, rx: 4, fill: C.orange }, p2));
         all.push(TX(p2, 70, 333, "120,094 real two-player games", { "font-size": 15, "font-weight": 700, fill: "#04231c" }));
         all.push(TX(p2, 60 + wReal + wCan + 12, 333, "10,431 canned", { "font-size": 13, fill: C.orange }));
         all.push(TX(p2, 60, 385, "Seed for solo play: 5,000 pre-recorded games (5 expressions for each of 1,000 objects), matched by bag-of-words similarity.",
           { "font-size": 13, fill: C.dim }));
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.035) / 0.15, 0, 1));
             }
           }
         };
       });  /* ================= Scene 4: the 7-slot parser ================= */
  step("Structure for free: a template parser over dependency relations slices each expression into 7 attribute slots.",
       "\"Red flower on top of pedestal\" -> 7-slot tuple; 91% accurate on 4,500 hand-parsed expressions.",
       function (gr) {
         var expr = TX(gr, 480, 135, "\"Red flower on top of pedestal\"", { "font-size": 22, "font-weight": 700,
           fill: C.ink, "text-anchor": "middle" });
         var slots = [
           { l: "category", v: "flower", c: C.teal },
           { l: "color", v: "red", c: C.red },
           { l: "size", v: "-", c: C.dim },
           { l: "abs. location", v: "-", c: C.dim },
           { l: "rel. relation", v: "on top of", c: C.blue },
           { l: "rel. object", v: "pedestal", c: C.blue },
           { l: "generic", v: "-", c: C.dim }
         ];
         var all = [expr];
         for (var i = 0; i < slots.length; i++) {
           var x = 40 + i * 128;
           var p = panel(gr, x, 180, 116, 130, { rx: 8 });
           all.push(TX(p, x + 58, 212, slots[i].l, { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
           all.push(S("line", { x1: x + 12, y1: 224, x2: x + 104, y2: 224, stroke: C.line }, p));
           all.push(TX(p, x + 58, 268, slots[i].v, { "font-size": 16, "font-weight": 700, "text-anchor": "middle",
             fill: slots[i].c }));
         }
         var note = TX(gr, 480, 360, "Head noun from the parse tree fills the category slot; pre-defined dictionaries + template rules fill the rest.",
           { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
         var note2 = TX(gr, 480, 388, "Entry-level category matters: streets get called \"road\", women often \"person\".",
           { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
         all.push(note, note2);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.15, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 5: generation model results ================= */
  step("The generation model scores slot fillings with visual potentials plus corpus priors, solved as an integer program.",
       "Full model beats the priors-only baseline on precision AND recall on all three 500-object test sets.",
       function (gr) {
         function barGroup(gx, title, base, full, labels) {
           var p = panel(gr, gx, 110, 430, 330, { title: title, tcolor: C.sub });
           var bars = [], labs = [], vls = [];
           var baseY = 380, maxH = 220;
           for (var i = 0; i < 3; i++) {
             var bx = gx + 55 + i * 115;
             bars.push(S("rect", { x: bx, y: baseY, width: 40, height: 0, rx: 3, fill: "#33404d", opacity: 0.9 }, p));
             bars.push(S("rect", { x: bx + 46, y: baseY, width: 40, height: 0, rx: 3, fill: C.teal, opacity: 0.9 }, p));
             labs.push(TX(p, bx + 43, baseY + 24, labels[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
             vls.push(TX(p, bx + 20, baseY, "", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.dim }));
             vls.push(TX(p, bx + 66, baseY, "", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
           }
           return { bars: bars, labs: labs, vls: vls, base: base, full: full, baseY: baseY, maxH: maxH };
         }
         var g1 = barGroup(40, "Precision (%) per test set", [27.92, 29.87, 28.85], [36.28, 36.68, 37.73], ["A", "B", "C"]);
         var g2 = barGroup(490, "Recall (%) per test set", [43.27, 50.57, 37.41], [53.44, 59.80, 48.54], ["A", "B", "C"]);
         var all = g1.labs.concat(g2.labs);
         var note = TX(gr, 480, 470, "gray = priors-only baseline, teal = full model. Human agreement itself is 72.31% - exact match is a strict yardstick.",
           { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.12, 0, 1));
             }
             var gs = [g1, g2];
             for (var gi = 0; gi < 2; gi++) {
               for (var i = 0; i < 3; i++) {
                 var e = clamp((t - 0.15 - (gi * 3 + i) * 0.05) / 0.3, 0, 1);
                 for (var k = 0; k < 2; k++) {
                   var v = k === 0 ? gs[gi].base[i] : gs[gi].full[i];
                   var h = (v / 100) * gs[gi].maxH * ease(e);
                   gs[gi].bars[gi * 0 + i * 2 + k].setAttribute("height", h);
                   gs[gi].bars[i * 2 + k].setAttribute("y", gs[gi].baseY - h);
                   gs[gi].bars[i * 2 + k].setAttribute("opacity", e > 0 ? 0.9 : 0);
                 }
                 var eb = ease(clamp((t - 0.15 - i * 0.05) / 0.3, 0, 1));
                 var hb = (gs[gi].base[i] / 100) * gs[gi].maxH * eb;
                 var hf = (gs[gi].full[i] / 100) * gs[gi].maxH * eb;
                 gs[gi].vls[i * 2].setAttribute("opacity", eb > 0.95 ? 1 : 0);
                 gs[gi].vls[i * 2].setAttribute("y", gs[gi].baseY - hb - 8);
                 gs[gi].vls[i * 2].textContent = gs[gi].base[i].toFixed(2);
                 gs[gi].vls[i * 2 + 1].setAttribute("opacity", eb > 0.95 ? 1 : 0);
                 gs[gi].vls[i * 2 + 1].setAttribute("y", gs[gi].baseY - hf - 8);
                 gs[gi].vls[i * 2 + 1].textContent = gs[gi].full[i].toFixed(2);
               }
             }
             note.setAttribute("opacity", clamp((t - 0.75) / 0.2, 0, 1));
           }
         };
       });

  /* ================= Scene 6: headline ================= */
  step("The headline: a game is a verifier - play it enough and a corpus builds itself, verified round by round.",
       "Full model beats baseline on every test set; the corpus and game design outlive the 2014 vision stacks.",
       function (gr) {
         var tiles = [
           { x: 40, big: "130,525", lab: "verified expressions", tc: C.teal },
           { x: 350, big: "96,654", lab: "objects in real photos", tc: C.blue },
           { x: 660, big: "7", lab: "attribute slots per phrase", tc: C.orange }
         ];
         var all = [];
         for (var i = 0; i < tiles.length; i++) {
           var p = panel(gr, tiles[i].x, 130, 260, 150, { stroke: tiles[i].tc });
           all.push(S("text", { x: tiles[i].x + 130, y: 205, "text-anchor": "middle",
             "font-size": 40, "font-weight": 800, fill: tiles[i].tc }, p));
           all[all.length - 1].textContent = tiles[i].big;
           all.push(TX(p, tiles[i].x + 130, 245, tiles[i].lab, { "font-size": 15, "text-anchor": "middle", fill: C.sub }));
         }
         var h1 = TX(gr, 480, 350, "ReferItGame: crowdsource language grounding the way you crowdsource a game.",
           { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
         var h2 = TX(gr, 480, 385, "Write -> click -> verify -> parse -> generate. The dataset analyzed itself into a model.",
           { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
         var h3 = TX(gr, 480, 430, "Data + game: tamaraberg.com/referitgame", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
         all.push(h1, h2, h3);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
             }
           }
         };
       });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "ReferItGame", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Kazemzadeh et al. — EMNLP 2014 — a two-player game that grew 130,525 verified referring expressions", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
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
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
