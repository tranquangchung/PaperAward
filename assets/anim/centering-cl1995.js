/* Centering (CL 1995) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/centering-cl1995.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  /* entity colors for the running Susan / Betsy / hamster example */
  var ENT = { "Susan": C.orange, "Betsy": C.blue, "hamster": C.teal };
  function entColor(w) {
    var base = w.replace(/[.,!?;:]$/, "");
    return ENT[base] || C.sub;
  }

  /* lay out a sentence as word tiles, centered on cx; returns tile elements */
  function sentence(parent, y, words, opts) {
    opts = opts || {};
    var size = opts.size || 17, pad = 12, gap = 8, i, w = 0, tw = [];
    for (i = 0; i < words.length; i++) { tw.push(16 + words[i].length * (size * 0.62)); w += tw[i] + gap; }
    w -= gap;
    var x = opts.cx !== undefined ? opts.cx - w / 2 : 480 - w / 2;
    var out = [];
    for (i = 0; i < words.length; i++) {
      var col = opts.mono || entColor(words[i]);
      var rect = S("rect", {
        x: x, y: y - size, width: tw[i], height: size + 14, rx: 7,
        fill: "#1a222c", stroke: col, "stroke-width": 1.4, opacity: 0
      }, parent);
      var t = TX(parent, x + tw[i] / 2, y + 4, words[i], {
        "font-size": size, fill: col, "text-anchor": "middle", opacity: 0
      });
      out.push({ r: rect, t: t, x: x, w: tw[i] });
      x += tw[i] + gap;
    }
    return out;
  }
  function revealTiles(tiles, e) {
    for (var i = 0; i < tiles.length; i++) {
      var on = clamp(e * (tiles.length + 1) - i, 0, 1);
      tiles[i].r.setAttribute("opacity", on);
      tiles[i].t.setAttribute("opacity", on);
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — a discourse is a sequence of utterances ============ */
  step("A discourse is a sequence of utterances, analyzed one at a time.",
    "U₁ arrives → its entities become the candidates for U₂'s center — only the previous utterance is consulted",
    function (g) {
      TX(g, 480, 165, "U₁", { "font-size": 18, fill: C.dim, "text-anchor": "middle" });
      var u1 = sentence(g, 200, ["Susan", "gave", "Betsy", "a", "hamster."], { size: 18 });
      var u2lab = TX(g, 480, 272, "U₂", { "font-size": 18, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var u2 = sentence(g, 307, ["She", "gave", "it", "to", "her."], { size: 18 });
      var ring = S("rect", { x: 0, y: 0, width: 0, height: 0, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 480, 395, "colored words = entities; U₂ talks about U₁'s entities", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          revealTiles(u1, clamp(e * 2, 0, 1));
          var on2 = clamp(e * 2 - 0.8, 0, 1);
          u2lab.setAttribute("opacity", on2);
          revealTiles(u2, clamp(e * 2 - 0.9, 0, 1));
          var p = ease(clamp(e * 1.6 - 0.3, 0, 1));
          var tl = u1[0], grow = 10 * (1 - p);
          ring.setAttribute("opacity", p * 0.9);
          ring.setAttribute("x", tl.x - 6 - grow);
          ring.setAttribute("y", 200 - 18 - 6 - grow);
          ring.setAttribute("width", tl.w + 12 + grow * 2);
          ring.setAttribute("height", 32 + 12 + grow * 2);
        }
      };
    });

  /* ============ scene 2 — Cf: the ranked frontier of centers ============ */
  step("Every utterance builds Cf: the entities it mentions, ranked by salience.",
    "Cf(U₁) = ⟨b₁, b₂, b₃⟩ — the forward-looking center set; the paper leaves the exact ranking criterion open",
    function (g) {
      TX(g, 480, 138, "Cf(U₁) — the frontier of backward-looking centers, ranked", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var base = 420, hMax = 210;
      var defs = [
        { name: "b₁ · Susan", h: 0.9, c: C.orange },
        { name: "b₂ · Betsy", h: 0.62, c: C.blue },
        { name: "b₃ · hamster", h: 0.4, c: C.teal }
      ];
      var bars = [], i, x;
      for (i = 0; i < 3; i++) {
        x = 200 + i * 260;
        bars.push({
          el: S("rect", { x: x, y: base, width: 120, height: 0, rx: 6, fill: defs[i].c, opacity: 0.9 }, g),
          lab: TX(g, x + 60, 0, defs[i].name, { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }),
          h: defs[i].h * hMax, x: x
        });
      }
      S("line", { x1: 140, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 480, 462, "bar height = salience (more prominent as a center) — subject position tends to rank high",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i2, b;
          for (i2 = 0; i2 < 3; i2++) {
            b = bars[i2];
            var grow = ease(clamp(e * 1.5 - i2 * 0.18, 0, 1));
            var h = b.h * grow;
            b.el.setAttribute("height", h);
            b.el.setAttribute("y", base - h);
            b.lab.setAttribute("y", base - h - 12);
            b.lab.setAttribute("opacity", grow);
          }
        }
      };
    });

  /* ============ scene 3 — picking Cb for the next utterance ============ */
  step("Cb(U₂) is picked from Cf(U₁): the one entity U₂ is really about.",
    "Cb(Uₙ) = a, where a ∈ Cf(Uₙ₋₁) — here the pronoun “she” points at the top-ranked entity, Susan",
    function (g) {
      TX(g, 480, 138, "U₂", { "font-size": 18, fill: C.dim, "text-anchor": "middle" });
      var u2 = sentence(g, 173, ["She", "gave", "it", "to", "her."], { size: 18 });
      var chips = [], i;
      var map = [
        { word: "She", to: "Susan", c: C.orange },
        { word: "it", to: "hamster", c: C.teal },
        { word: "her", to: "Betsy", c: C.blue }
      ];
      var slotX = [240, 480, 720];
      for (i = 0; i < 3; i++) {
        var tx0 = u2[i === 0 ? 0 : i === 1 ? 2 : 4];
        var px = tx0.x + tx0.w / 2, cx = slotX[i];
        var box = S("rect", { x: cx - 84, y: 268, width: 168, height: 44, rx: 9, fill: "#1a222c", stroke: map[i].c, "stroke-width": 1.4, opacity: 0 }, g);
        var lab = TX(g, cx, 296, map[i].word + " → " + map[i].to, { "font-size": 16, fill: map[i].c, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var arr = S("path", {
          d: "M" + px + " 210 L" + cx + " 262", fill: "none", stroke: map[i].c, "stroke-width": 1.6, opacity: 0
        }, g);
        chips.push({ box: box, lab: lab, arr: arr });
      }
      var ring = S("rect", { x: 0, y: 0, width: 0, height: 0, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2.4, opacity: 0 }, g);
      var cbTx = TX(g, 480, 380, "", { "font-size": 19, fill: C.orange, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
      TX(g, 480, 424, "the center is what the utterance is ABOUT — not every entity it mentions",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i2;
          revealTiles(u2, clamp(e * 2.2, 0, 1));
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 1.8 - 0.3 - i2 * 0.2, 0, 1);
            chips[i2].arr.setAttribute("opacity", on);
            chips[i2].box.setAttribute("opacity", on);
            chips[i2].lab.setAttribute("opacity", on);
          }
          var ringOn = clamp(e * 1.8 - 1.1, 0, 1);
          ring.setAttribute("opacity", ringOn);
          ring.setAttribute("x", chips[0].box.getAttribute("x") - 6);
          ring.setAttribute("y", 262);
          ring.setAttribute("width", 180);
          ring.setAttribute("height", 56);
          cbTx.setAttribute("opacity", ringOn);
          cbTx.textContent = "Cb(U₂) = Susan  (b₁, the most salient)";
        }
      };
    });

  /* ============ scene 4 — three transitions between utterances ============ */
  step("Each new utterance classifies as Continue, Retaining, or Shifting.",
    "Continue: same center, still top of Cf · Retaining: same center, no longer top · Shifting: center changed",
    function (g) {
      var cards = [], i;
      var names = ["Continue", "Retaining", "Shifting"];
      var cols = [C.teal, C.orange, C.red];
      var subs = [
        ["Susan", "Betsy", "hamster"],
        ["Betsy", "Susan", "hamster"],
        ["Betsy", "hamster", "Susan"]
      ];
      for (i = 0; i < 3; i++) {
        var cx = 60 + i * 300;
        S("rect", { x: cx, y: 130, width: 260, height: 268, rx: 12, fill: "#141b23", stroke: C.line }, g);
        TX(g, cx + 130, 164, names[i], { "font-size": 19, fill: cols[i], "text-anchor": "middle", "font-weight": 800 });
        /* ranking slots inside the card */
        var slots = [], j, sy;
        for (j = 0; j < 3; j++) {
          sy = 186 + j * 42;
          var nm = TX(g, cx + 96, sy + 20, "", { "font-size": 16, fill: C.ink, "font-weight": 700 });
          var dot = S("circle", { cx: cx + 24, cy: sy + 14, r: 6, fill: cols[i], opacity: 0 }, g);
          S("line", { x1: cx + 20, y1: sy + 30, x2: cx + 240, y2: sy + 30, stroke: C.line, "stroke-width": 1 }, g);
          slots.push({ nm: nm, dot: dot, y: sy });
        }
        var note = TX(g, cx + 130, 344, "", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        cards.push({ slots: slots, note: note, order: i === 0 ? [0, 1, 2] : i === 1 ? [1, 0, 2] : [1, 2, 0], col: cols[i] });
      }
      var ents = ["Susan", "Betsy", "hamster"];
      var notes = ["Cb stays, still most salient", "Cb stays, loses the top rank", "Cb moves to a new entity"];
      return {
        update: function (t) {
          var e = ease(t), i2, j2, c, s;
          for (i2 = 0; i2 < 3; i2++) {
            c = cards[i2];
            for (j2 = 0; j2 < 3; j2++) {
              s = c.slots[j2];
              var on = clamp(e * 1.6 - i2 * 0.15 - j2 * 0.08, 0, 1);
              s.nm.setAttribute("opacity", on);
              s.nm.textContent = ents[c.order[j2]];
              s.nm.setAttribute("fill", ENT[ents[c.order[j2]]]);
              s.dot.setAttribute("opacity", on);
            }
            var noteOn = clamp(e * 1.6 - 1.0, 0, 1);
            c.note.setAttribute("opacity", noteOn);
            c.note.textContent = notes[i2];
            /* center marker: the card's own dot rides the Cb entity's slot */
            var cbIdx = i2 === 2 ? 0 : c.order.indexOf(0); /* Continue/Retain: Susan keeps Cb; Shift: Betsy becomes Cb */
            if (i2 === 2) cbIdx = c.order.indexOf(1);
            c.slots[cbIdx].dot.setAttribute("r", 9);
            c.slots[cbIdx].dot.setAttribute("fill", i2 === 2 ? C.red : C.teal);
          }
        }
      };
    });

  /* ============ scene 5 — Rule 1: pronouns force a pronoun center ============ */
  step("Rule 1: if a Cf entity is a pronoun, the center must be a pronoun too.",
    "if any element of Cf(Uₙ) is realized by a pronoun in Uₙ₊₁, then Cb(Uₙ₊₁) must be realized by a pronoun as well",
    function (g) {
      TX(g, 480, 148, "U₂ mentions “her” (= Betsy, a Cf entity) with a pronoun:", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      function row(y, ok, cbWord, cbCol, verdict) {
        var lab = TX(g, 120, y + 6, ok ? "✓" : "✗", { "font-size": 30, fill: ok ? C.teal : C.red, "font-weight": 800, opacity: 0 });
        TX(g, 180, y, "Cb realized as:", { "font-size": 16, fill: C.dim, opacity: 0 });
        var box = S("rect", { x: 360, y: y - 24, width: 220, height: 44, rx: 9, fill: "#1a222c", stroke: cbCol, "stroke-width": 1.6, opacity: 0 }, g);
        var bt = TX(g, 470, y + 5, cbWord, { "font-size": 18, fill: cbCol, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        var vt = TX(g, 610, y + 5, verdict, { "font-size": 16, fill: ok ? C.teal : C.red, opacity: 0 });
        return [lab, box, bt, vt];
      }
      var okRow = row(230, true, "pronoun:  “she”", C.teal, "coherent");
      var ngRow = row(330, false, "full name:  “Susan”", C.red, "Rule 1 violated");
      TX(g, 480, 412, "Betsy is already a pronoun here — switching the center to a full name reads badly",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i, on1 = clamp(e * 1.6, 0, 1), on2 = clamp(e * 1.6 - 0.5, 0, 1);
          for (i = 0; i < 4; i++) { okRow[i].setAttribute("opacity", on1); ngRow[i].setAttribute("opacity", on2); }
        }
      };
    });

  /* ============ scene 6 — Rule 2: prefer keeping the center ============ */
  step("Rule 2 ranks the transitions: Continue ≻ Retaining ≻ Shifting.",
    "Rule 2: a text with more Continue/Retaining transitions is preferred — shifting centers reads as less coherent",
    function (g) {
      TX(g, 480, 140, "Continue ≻ Retaining ≻ Shifting", { "font-size": 24, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var rows = [
        { name: "Continue · Continue", v: 0.95, c: C.teal, verdict: "most coherent" },
        { name: "Retaining · Retaining", v: 0.65, c: C.orange, verdict: "acceptable" },
        { name: "Shifting · Shifting", v: 0.3, c: C.red, verdict: "least coherent" }
      ];
      var bars = [], i;
      for (i = 0; i < 3; i++) {
        var y = 190 + i * 74;
        TX(g, 120, y + 22, rows[i].name, { "font-size": 17, fill: C.ink, "font-weight": 700 });
        bars.push(S("rect", { x: 360, y: y, width: 0, height: 30, rx: 6, fill: rows[i].c, opacity: 0.9 }, g));
        var vt = TX(g, 0, y + 21, rows[i].verdict, { "font-size": 15, fill: rows[i].c, opacity: 0 });
        bars.push(vt);
      }
      TX(g, 480, 428, "bar length = reader preference for texts built on that transition (qualitative, from the paper's examples)",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i2, wMax = 380;
          for (i2 = 0; i2 < 3; i2++) {
            var grow = ease(clamp(e * 1.5 - i2 * 0.2, 0, 1));
            bars[i2 * 2].setAttribute("width", rows[i2].v * wMax * grow);
            bars[i2 * 2 + 1].setAttribute("x", 360 + rows[i2].v * wMax * grow + 14);
            bars[i2 * 2 + 1].setAttribute("opacity", grow);
          }
        }
      };
    });

  /* ============ scene 7 — headline ============ */
  step("Local coherence reduces to center management — two lists, three moves, two rules.",
    "Grosz, Joshi & Weinstein, Computational Linguistics 21(2), 1995",
    function (g) {
      TX(g, 480, 158, "Local coherence = center management", { "font-size": 30, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var cards = [
        { t: "Cb", s: "one backward-looking center per utterance", c: C.orange },
        { t: "Cf", s: "ranked frontier of possible centers", c: C.blue },
        { t: "3 moves", s: "Continue · Retaining · Shifting", c: C.teal },
        { t: "2 rules", s: "pronouns · prefer keeping centers", c: C.red }
      ];
      var els = [], i;
      for (i = 0; i < 4; i++) {
        var cx = 60 + (i % 2) * 430, cy = 200 + Math.floor(i / 2) * 110;
        var box = S("rect", { x: cx, y: cy, width: 410, height: 88, rx: 12, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
        var tt = TX(g, cx + 24, cy + 38, cards[i].t, { "font-size": 22, fill: cards[i].c, "font-weight": 800, opacity: 0 });
        var ss = TX(g, cx + 24, cy + 66, cards[i].s, { "font-size": 16, fill: C.sub, opacity: 0 });
        els.push([box, tt, ss]);
      }
      TX(g, 480, 458, "the framework behind mention scoring, referring-expression generation, and segmentation work that followed",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var foot = g.childNodes[g.childNodes.length - 1];
      return {
        update: function (t) {
          var e = ease(t), i2, on;
          for (i2 = 0; i2 < 4; i2++) {
            on = clamp(e * 1.6 - i2 * 0.18, 0, 1);
            els[i2][0].setAttribute("opacity", on);
            els[i2][1].setAttribute("opacity", on);
            els[i2][2].setAttribute("opacity", on);
          }
          foot.setAttribute("opacity", clamp(e * 1.6 - 0.9, 0, 1));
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
    TX(svg, 40, 54, "How Centering explains local coherence", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Each utterance ranks its entities, picks one center from the last list, and obeys two rules.",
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