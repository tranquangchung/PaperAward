/* PaperAward animation — Measuring and Narrowing the Compositionality Gap in Language Models,
   id: compositionality-gap-emnlp2023. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }

  step("Each fact is easy and frequent - but pairing them is a composition the model must do.",
    "Two high-frequency facts, one unlikely pairing: GPT-3 answers both sub-questions yet fails the 2-hop question.",
    function (g) {
      head(g, "Knowing Both Facts, Failing the Pair");
      var q1 = S("g", {}, g);
      chip(q1, 45, 168, 90, 34, "SUB-Q 1", C.teal);
      TX(q1, 160, 191, "When was Justin Bieber born?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(q1, 640, 191, "1994  ✓", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var q2 = S("g", {}, g);
      chip(q2, 45, 222, 90, 34, "SUB-Q 2", C.teal);
      TX(q2, 160, 245, "Who won the Masters in 1994?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(q2, 640, 245, "Olazábal  ✓", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var q3 = S("g", {}, g);
      chip(q3, 45, 288, 90, 34, "2-HOP", C.red);
      TX(q3, 160, 311, "Who won the Masters the year Bieber was born?", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(q3, 640, 311, "direct prompt: wrong  ✗", { "font-size": 16, "font-weight": 700, fill: C.red });
      var note = S("g", {}, g);
      S("rect", { x: 45, y: 360, width: 830, height: 74, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 65, 386, "Each fact is frequent in pretraining; the pairing is unnatural enough that it almost", { "font-size": 14, fill: C.sub });
      TX(note, 65, 408, "never appeared. Success on the pair can only come from composing - not memorizing.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          q1.setAttribute("opacity", ease(t / 0.25));
          q2.setAttribute("opacity", ease((t - 0.25) / 0.25));
          q3.setAttribute("opacity", ease((t - 0.55) / 0.25));
          note.setAttribute("opacity", ease((t - 0.78) / 0.22));
        }
      };
    });

  step("Single-hop accuracy climbs steeply with scale, but the gap between the two stays put.",
    "Figure 1: compositionality gap stays 29-41% from Ada (0.35B) to Davinci (175B); InstructGPT shows 32-64%.",
    function (g) {
      head(g, "The Gap Ignores Scale");
      var models = [
        { name: "Ada 0.35B", sub: 0.11, hop: 0.08, gap: "29%" },
        { name: "Babbage 1.3B", sub: 0.19, hop: 0.11, gap: "41%" },
        { name: "Curie 6.7B", sub: 0.29, hop: 0.18, gap: "38%" },
        { name: "Davinci 175B", sub: 0.51, hop: 0.30, gap: "41%" }
      ];
      var plot = S("g", {}, g);
      var baseY = 400, maxH = 200;
      S("line", { x1: 100, y1: baseY, x2: 860, y2: baseY, stroke: C.line, "stroke-width": 2 }, plot);
      models.forEach(function (m, i) {
        var x = 140 + i * 190;
        var hs = m.sub * maxH, hh = m.hop * maxH;
        S("rect", { x: x, y: baseY - hs, width: 44, height: hs, fill: C.teal, opacity: 0.85 }, plot);
        S("rect", { x: x + 54, y: baseY - hh, width: 44, height: hh, fill: C.blue, opacity: 0.85 }, plot);
        TX(plot, x + 22, baseY - hs - 8, "sub", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
        TX(plot, x + 76, baseY - hh - 8, "2-hop", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
        TX(plot, x + 50, baseY - Math.max(hs, hh) - 30, m.gap, { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
        TX(plot, x + 50, baseY + 26, m.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      var note = S("g", {}, g);
      TX(note, 100, 458, "Green = sub-questions correct, blue = the 2-hop question. Bigger models recall more - the orange gap barely moves.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          plot.setAttribute("opacity", ease(t / 0.6));
          note.setAttribute("opacity", ease((t - 0.65) / 0.3));
        }
      };
    });

  step("Self-ask makes the model write its own sub-questions and answers before the final answer.",
    "Self-ask: one forward pass; the trace on the left is generated text, not extra API calls.",
    function (g) {
      head(g, "Self-ask: Decompose in One Pass");
      var box = S("g", {}, g);
      S("rect", { x: 45, y: 160, width: 560, height: 300, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, box);
      var lines = [
        ["Question: Who won the Masters the year Bieber was born?", C.sub],
        ["Are follow up questions needed here: Yes.", C.purple],
        ["Follow up: When was Justin Bieber born?", C.orange],
        ["Intermediate answer: 1994", C.teal],
        ["Follow up: Who won the Masters in 1994?", C.orange],
        ["Intermediate answer: Olazábal", C.teal],
        ["So the final answer is: Olazábal   ✓", C.teal]
      ];
      var lineGs = lines.map(function (ln, i) {
        var lg = S("g", {}, g);
        TX(lg, 65, 192 + i * 36, ln[0], { "font-size": 15, "font-weight": 700, fill: ln[1] });
        return lg;
      });
      var side = S("g", {}, g);
      chip(side, 640, 190, 240, 40, "ONE FORWARD PASS", C.blue);
      TX(side, 640, 262, "No extra calls, no multi-pass:", { "font-size": 14, fill: C.sub });
      TX(side, 640, 284, "least-to-most needs many passes", { "font-size": 14, fill: C.sub });
      TX(side, 640, 306, "(844 vs 569 tokens on 2Wiki).", { "font-size": 14, fill: C.sub });
      TX(side, 640, 350, "Bamboogle: CoT 46.4 ->", { "font-size": 14, fill: C.sub });
      TX(side, 640, 372, "self-ask 57.6 (Table 1).", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          box.setAttribute("opacity", ease(t / 0.2));
          lineGs.forEach(function (lg, i) {
            lg.setAttribute("opacity", ease((t - 0.1 - i * 0.1) / 0.08));
          });
          side.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  step("The follow-up line is already a search query - plugging in a search engine lifts every dataset.",
    "Self-ask + search (Table 1): Bamboogle 57.6 -> 60.0, 2Wiki 30.0 -> 40.1, Musique 13.8 -> 15.2.",
    function (g) {
      head(g, "Follow-ups Are Search Queries");
      var a = S("g", {}, g);
      S("rect", { x: 60, y: 200, width: 240, height: 88, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, a);
      TX(a, 180, 236, "SELF-ASK", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(a, 180, 262, "Follow up: when was", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(a, 180, 280, "Gliwicki tower completed?", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var b = S("g", {}, g);
      S("rect", { x: 400, y: 200, width: 240, height: 88, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, b);
      TX(b, 520, 236, "SEARCH ENGINE", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(b, 520, 262, "Query: the follow-up line", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(b, 520, 280, "verbatim", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var c = S("g", {}, g);
      S("rect", { x: 740, y: 200, width: 175, height: 88, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, c);
      TX(c, 827, 236, "SNIPPET", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(c, 827, 262, "\"1935\"", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 300, 244, 396, 244, C.orange);
      arrow(g, 640, 244, 736, 244, C.orange);
      var back = S("g", {}, g);
      S("path", { d: "M 827 288 L 827 340 L 180 340 L 180 292", fill: "none", stroke: C.teal, "stroke-width": 2 }, back);
      S("path", { d: "M 180 292 L 175 304 L 185 304 Z", fill: C.teal }, back);
      TX(back, 500, 330, "inserted as the next intermediate answer - loop until no more follow-ups", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var note = S("g", {}, g);
      S("rect", { x: 60, y: 386, width: 855, height: 60, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, note);
      TX(note, 80, 412, "Retrieval is free here: the model already wrote the query. Self-ask alone beats a search engine", { "font-size": 14, fill: C.sub });
      TX(note, 80, 432, "(0.0 on Bamboogle); together they reach 60.0.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          a.setAttribute("opacity", ease(t / 0.2));
          b.setAttribute("opacity", ease((t - 0.25) / 0.2));
          c.setAttribute("opacity", ease((t - 0.5) / 0.15));
          back.setAttribute("opacity", ease((t - 0.65) / 0.15));
          note.setAttribute("opacity", ease((t - 0.8) / 0.2));
        }
      };
    });

  step("Measure the gap, decompose explicitly, retrieve when stuck - that is the whole recipe.",
    "Figure 1, 6 and Tables 1-2: gap ~40% at any scale; self-ask closes it on CC and lifts Bamboogle to 60.0.",
    function (g) {
      head(g, "Measure. Decompose. Retrieve.");
      var stats = [
        { lab: "THE GAP", t: "~40%", col: C.orange, s: ["constant from 0.35B;", "to 175B (Figure 1)"] },
        { lab: "BAMBOOGLE", t: "60.0", col: C.teal, s: ["self-ask+search vs", "17.6 direct (Table 1)"] },
        { lab: "COST", t: "569", col: C.blue, s: ["tokens vs 844 least-to-most;", "better 2Wiki acc (Table 2)"] }
      ];
      var boxes = stats.map(function (st, i) {
        var x = 45 + i * 295;
        var bg2 = S("g", {}, g);
        S("rect", { x: x, y: 164, width: 280, height: 130, rx: 10, fill: "none", stroke: st.col, "stroke-width": 2 }, bg2);
        TX(bg2, x + 18, 194, st.lab, { "font-size": 14, "font-weight": 800, fill: st.col });
        TX(bg2, x + 18, 238, st.t, { "font-size": 34, "font-weight": 800, fill: C.ink });
        st.s.forEach(function (ln, j) {
          TX(bg2, x + 18, 262 + j * 18, ln, { "font-size": 13, fill: C.sub });
        });
        return bg2;
      });
      var recipe = S("g", {}, g);
      S("rect", { x: 45, y: 322, width: 870, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, recipe);
      TX(recipe, 65, 348, "RECIPE: DECOMPOSE EXPLICITLY (FOLLOW UP -> ANSWER -> REPEAT); RETRIEVE WHEN STUCK.", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(recipe, 65, 372, "-> reuse: the follow-up line is a query; confidence (low perplexity) predicts compositional success.", { "font-size": 14, fill: C.sub });
      var tail = S("g", {}, g);
      TX(tail, 45, 442, "Scale buys recall, not composition. Elicitive prompting buys the composition.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          boxes.forEach(function (bg2, i) {
            bg2.setAttribute("opacity", ease((t - i * 0.15) / 0.2));
          });
          recipe.setAttribute("opacity", ease((t - 0.5) / 0.2));
          tail.setAttribute("opacity", ease((t - 0.75) / 0.25));
        }
      };
    });
    function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Measuring and Narrowing the Compositionality Gap", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "GPT-3 knows both facts yet fails the pair; self-ask writes out the sub-questions and closes the gap.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

