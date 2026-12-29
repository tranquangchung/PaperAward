/* Non-monotonic transition system (EMNLP 2015) - wrong Shift, Unshift + Right-Arc repair, dynamic oracle, Table 2 results */
(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var el = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
function TX(parent, x, y, str, attrs) {
  var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
  if (attrs) for (var k in attrs) a[k] = attrs[k];
  var t = S("text", a, parent);
  t.textContent = str;
  return t;
}
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
          teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#3d4956" };
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function fade(el, t01) { el.setAttribute("opacity", String(clamp(t01, 0, 1))); }
function arrow(g, x1, y1, x2, y2, col, dash) {
  var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
  if (dash) ln.setAttribute("stroke-dasharray", dash);
  var ang = Math.atan2(y2 - y1, x2 - x1);
  S("polygon", { points: "0,-4 9,0 0,4", fill: col || C.dim,
    transform: "translate(" + x2 + "," + y2 + ") rotate(" + (ang * 180 / Math.PI) + ")" }, g);
}
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function bar(g, x, y, w0, h, col) {
  return S("rect", { x: x, y: y, width: 0, height: h, rx: 4, fill: col }, g);
}

var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function wordBox(g, x, y, label, col) {
  var r = S("rect", { x: x - 44, y: y - 22, width: 88, height: 44, rx: 8,
    fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
  TX(g, x, y + 6, label, { fill: col || C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" });
  return r;
}
function arcAbove(g, x1, x2, y, col, lab) {
  var mx = (x1 + x2) / 2;
  var p = S("path", { d: "M " + x1 + " " + (y - 26) + " C " + mx + " " + (y - 96) + " " + mx + " " + (y - 96) + " " + x2 + " " + (y - 26),
    fill: "none", stroke: col || C.teal, "stroke-width": 2.5 }, g);
  var t = TX(g, mx, y - 84, lab, { fill: col || C.teal, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
  return { p: p, t: t };
}

/* Scene 1: mid-parse configuration + oracle verdict on Shift(Jack) */
step("Mid-parse: the parser has a problem", "Sentence: I saw Jack  |  Gold tree: I->saw, Jack->saw (saw is root)", function (g) {
  TX(g, 40, 120, "Configuration so far: one arc chosen, two words left to place.", { fill: C.ink, "font-size": 17 });
  var y = 300;
  wordBox(g, 250, y, "I", C.teal);
  var bSaw = wordBox(g, 450, y, "saw", C.ink);
  var bJack = wordBox(g, 650, y, "Jack", C.ink);
  var a1 = arcAbove(g, 250, 450, y, C.teal, "I -> saw  (done)");
  TX(g, 250, y + 60, "stack: saw", { fill: C.sub, "font-size": 16 });
  TX(g, 650, y + 60, "buffer: Jack", { fill: C.sub, "font-size": 16 });
  fade(a1.p, 0); fade(a1.t, 0);
  panel(g, 60, 390, 840, 100, C.orange);
  TX(g, 80, 420, "Gold needs Jack -> saw, but saw is already on the stack.", { fill: C.ink, "font-size": 16 });
  var q = TX(g, 80, 450, "Oracle check: Shift(Jack) would make Jack->saw UNREACHABLE - non-optimal!", { fill: C.orange, "font-size": 16, "font-weight": 700 });
  fade(bJack, 1);
  return { update: function (t) {
    var e = ease(t * 2);
    fade(a1.p, e); fade(a1.t, e);
    fade(q, ease((t - 0.4) * 2.5));
  } };
});

/* Scene 2: the greedy parser Shifts anyway */
step("Greedy decoding: the wrong Shift is applied anyway", "One-best greedy parsing always follows the scorer's top action", function (g) {
  TX(g, 40, 120, "Shift(Jack): Jack goes on the stack - and is marked with bit S(Jack)=1.", { fill: C.ink, "font-size": 17 });
  var y = 300;
  wordBox(g, 250, y, "I", C.teal);
  wordBox(g, 450, y, "saw", C.ink);
  wordBox(g, 650, y, "Jack", C.orange);
  arcAbove(g, 250, 450, y, C.teal, "I -> saw");
  var mv = S("path", { d: "M 650 " + (y - 40) + " C 590 " + (y - 160) + " 520 " + (y - 160) + " 460 " + (y - 40),
    fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
  var lab = TX(g, 555, y - 150, "Shift(Jack)", { fill: C.orange, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
  var warn = TX(g, 650, y + 56, "S(Jack)=1: no second Shift - only Unshift can fix this", { fill: C.red, "font-size": 15, "text-anchor": "middle" });
  fade(mv, 0); fade(lab, 0); fade(warn, 0);
  panel(g, 60, 396, 840, 90, C.line);
  TX(g, 80, 426, "stack: Jack, saw   buffer: (empty)   A: I->saw   S: Jack=1", { fill: C.sub, "font-size": 16 });
  var q = TX(g, 80, 458, "Jack sits arc-less on the stack with an empty buffer - arc-eager would be stuck.", { fill: C.sub, "font-size": 16 });
  fade(q, 0);
  return { update: function (t) {
    var e = ease(t * 2);
    fade(mv, e); fade(lab, e);
    fade(warn, ease((t - 0.35) * 2));
    fade(q, ease((t - 0.6) * 2.5));
  } };
});

/* Scene 3: Unshift repairs */
step("Unshift: the repair move arc-eager never had", "Unshift is legal whenever an arc-less word surfaces on the stack - any time, not just at the end", function (g) {
  TX(g, 40, 120, "Unshift(Jack): the arc-less word goes back to the front of the buffer.", { fill: C.ink, "font-size": 17 });
  var y = 300;
  wordBox(g, 250, y, "I", C.teal);
  wordBox(g, 450, y, "saw", C.ink);
  var jack = wordBox(g, 650, y, "Jack", C.orange);
  arcAbove(g, 250, 450, y, C.teal, "I -> saw");
  var mv = S("path", { d: "M 606 " + (y - 30) + " C 560 " + (y - 140) + " 520 " + (y - 140) + " 480 " + (y - 30),
    fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
  var lab = TX(g, 545, y - 132, "Unshift(Jack)", { fill: C.red, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
  panel(g, 60, 396, 840, 90, C.teal);
  TX(g, 80, 426, "stack: saw   buffer: Jack   A: I->saw   S: Jack=1", { fill: C.sub, "font-size": 16 });
  var q = TX(g, 80, 458, "Jack is in the buffer again, so Right-Arc can now attach him to saw.", { fill: C.teal, "font-size": 16 });
  fade(mv, 0); fade(lab, 0); fade(q, 0);
  return { update: function (t) {
    var e = ease(t * 2);
    fade(mv, e); fade(lab, e);
    fade(jack, 1);
    fade(q, ease((t - 0.55) * 2.5));
  } };
});

/* Scene 4: Right-Arc + Reduce - tree repaired, terminal config */
step("Right-Arc, Reduce: the tree is the gold tree again", "Terminal: buffer empty, one word on stack - saw is root, no dummy token needed", function (g) {
  TX(g, 40, 120, "Right-Arc consumes only Jack: A(Jack) = saw. Then Reduce pops him off.", { fill: C.ink, "font-size": 17 });
  var y = 300;
  wordBox(g, 250, y, "I", C.teal);
  wordBox(g, 450, y, "saw", C.teal);
  wordBox(g, 650, y, "Jack", C.teal);
  arcAbove(g, 250, 450, y, C.teal, "I -> saw");
  var a2 = arcAbove(g, 450, 650, y, C.teal, "Jack -> saw");
  var lab = TX(g, 450, y - 128, "A(Jack) = saw  (arcs OVERWRITE)", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
  var rd = TX(g, 780, y - 30, "Reduce(Jack)", { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
  var term = TX(g, 480, 356, "Terminal: stack = [saw] -> saw is the ROOT", { fill: C.orange, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
  var ok = TX(g, 480, 400, "Final tree = gold tree. Repair took 3 extra transitions - still O(n).", { fill: C.teal, "font-size": 16, "text-anchor": "middle" });
  fade(a2.p, 0); fade(a2.t, 0); fade(lab, 0); fade(rd, 0); fade(term, 0); fade(ok, 0);
  return { update: function (t) {
    var e1 = ease((t - 0.05) * 2.2);
    fade(a2.p, e1); fade(a2.t, e1); fade(lab, e1);
    fade(rd, ease((t - 0.4) * 2.5));
    fade(term, ease((t - 0.6) * 2.5));
    fade(ok, ease((t - 0.8) * 3));
  } };
});

/* Scene 5: dynamic oracle + perceptron update */
step("Training: the dynamic oracle keeps repair moves alive", "Oracle marks actions optimal iff they leave the gold tree reachable; perceptron punishes the wrong Shift", function (g) {
  TX(g, 40, 120, "The parser will make the same wrong Shift in training - now it learns from it.", { fill: C.ink, "font-size": 17 });
  panel(g, 60, 150, 400, 130, C.line);
  TX(g, 80, 180, "Actions after the wrong state:", { fill: C.sub, "font-size": 15 });
  TX(g, 80, 210, "Unshift(Jack)   -> OPTIMAL", { fill: C.teal, "font-size": 16, "font-weight": 700 });
  TX(g, 80, 240, "Shift(Jack)     -> non-optimal", { fill: C.red, "font-size": 16 });
  TX(g, 80, 268, "(model cannot learn to recover alone)", { fill: C.dim, "font-size": 13 });
  panel(g, 500, 150, 400, 130, C.line);
  TX(g, 520, 180, "Perceptron update (averaged):", { fill: C.sub, "font-size": 15 });
  TX(g, 520, 210, "score(Shift(Jack))  -= w.x", { fill: C.red, "font-size": 16 });
  TX(g, 520, 240, "score(Unshift(Jack)) += w.x", { fill: C.teal, "font-size": 16 });
  TX(g, 520, 268, "Greedy decoding: one-best, linear time", { fill: C.dim, "font-size": 13 });
  var bw = bar(g, 120, 350, 300, 34, C.red);
  var bl = TX(g, 120, 412, "P(wrong Shift at this state) shrinks as training proceeds", { fill: C.sub, "font-size": 14 });
  var arrowTx = TX(g, 480, 440, "After training, the parser repairs instead of committing - +0.6% UAS overall", { fill: C.orange, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
  fade(bw, 0); fade(bl, 0); fade(arrowTx, 0);
  return { update: function (t) {
    var e = ease(t * 1.6);
    bw.setAttribute("width", String(300 * (1 - 0.7 * e)));
    fade(bw, Math.min(1, t * 3));
    fade(bl, Math.min(1, t * 3));
    fade(arrowTx, ease((t - 0.6) * 2.5));
  } };
});

/* Scene 6: Table 2 headline */
step("Headline: 91.85% UAS on OntoNotes, greedy decoding", "Table 2: +0.6 directed accuracy over original arc-eager - a 6.25% error reduction, LAS 89.91", function (g) {
  TX(g, 40, 120, "OntoNotes test set, unlabeled attachment score (UAS):", { fill: C.ink, "font-size": 17 });
  var rows = [
    { l: "Orig. arc-eager (greedy)", v: 91.25, col: C.gray },
    { l: "Prev. non-monotonic (greedy)", v: 91.36, col: C.blue },
    { l: "Tree-constrained (greedy)", v: 91.40, col: C.blue },
    { l: "This work (greedy)", v: 91.85, col: C.teal }
  ];
  var bars = [];
  for (var i = 0; i < rows.length; i++) {
    var y = 150 + i * 62;
    TX(g, 60, y + 24, rows[i].l, { fill: C.sub, "font-size": 16 });
    var w0 = (rows[i].v - 90.8) * 480;
    bars.push(bar(g, 360, y, 0, 32, rows[i].col));
    bars[bars.length - 1]._w = w0;
    var lab = TX(g, 366 + w0, y + 24, rows[i].v.toFixed(2), { fill: C.ink, "font-size": 16, "font-weight": 700 });
    fade(lab, 0);
    bars[i]._lab = lab;
  }
  var q = TX(g, 60, 428, "+0.6% UAS = 6.25% fewer errors vs arc-eager; LAS 89.91 vs 89.40.", { fill: C.orange, "font-size": 17, "font-weight": 700 });
  var q2 = TX(g, 60, 458, "Two fixes that barely worked alone (+0.11%, +0.15%) paid off together: +0.6%.", { fill: C.sub, "font-size": 16 });
  fade(q, 0); fade(q2, 0);
  return { update: function (t) {
    for (var i = 0; i < bars.length; i++) {
      var e = ease((t - i * 0.12) * 2.2);
      var tgt = bars[i]._w;
      bars[i].setAttribute("width", String(tgt * e));
      var lab = bars[i]._lab;
      var lx = 366 + tgt * e;
      lab.setAttribute("x", String(lx + 6));
      fade(lab, ease((t - i * 0.12) * 3));
    }
    fade(q, ease((t - 0.6) * 2.5));
    fade(q2, ease((t - 0.75) * 3));
  } };
});

  var DUR = 2600, HOLD = 900;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "IMPROVED NON-MONOTONIC TRANSITIONS", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Unshift + arc overwriting + a dynamic oracle let greedy parsing repair its own mistakes", { "font-size": 17, fill: C.sub });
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