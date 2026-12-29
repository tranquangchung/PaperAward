/* ToxiGen: Machine-Generated Implicit Hate — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/toxigen-acl2022.js"></script>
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

function box(g, x, y, w, h, fill, stroke) {
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function dot(g, x, y, r, c) {
  return S("circle", {cx: x, cy: y, r: r, fill: c}, g);
}
function segline(g, pts, color, wdt) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    out.push(S("line", {x1: pts[i - 1][0], y1: pts[i - 1][1], x2: pts[i][0], y2: pts[i][1],
      stroke: color, "stroke-width": wdt || 2, opacity: 0}, g));
  }
  return out;
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2 - 6, y2: y2, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 8) + "," + (y2 - 4) + " " + x2 + "," + y2 + " " + (x2 - 8) + "," + (y2 + 4),
    fill: col}, grp);
  return grp;
}

step("Two failure modes, one dataset", "Detectors err in BOTH directions on text about identity groups", function (g) {
  const cards = [
    {x: 60, c: C.red, h: "OVER-FLAG benign",
     b: ["'mention a minority' \u2192 scored hateful", "false positives erase normal speech", "e.g. Perspective API, AI2 Delphi"]},
    {x: 500, c: C.orange, h: "MISS implicit hate",
     b: ["slur-free hostility \u2192 scored neutral", "dog whistles pass every filter", "e.g. HateBERT on implicit text"]}];
  const els = [];
  cards.forEach((cd, i) => {
    els.push([box(g, cd.x, 130, 400, 170, "#141b23", cd.c), 0.06 + i * 0.14]);
    els.push([TX(g, cd.x + 18, 162, cd.h, {fill: cd.c, "font-size": 16, "font-weight": 700}), 0.06 + i * 0.14]);
    cd.b.forEach((ln, j) => {
      els.push([TX(g, cd.x + 18, 198 + j * 30, ln, {fill: C.sub, "font-size": 13}),
        0.14 + i * 0.14 + j * 0.05]);
    });
  });
  els.push([TX(g, 60, 350, "Root cause: human hate data is small, explicit, or unbalanced \u2014", {fill: C.ink, "font-size": 15}), 0.45]);
  els.push([TX(g, 60, 374, "so detectors learn identity-mention shortcuts instead of semantics.", {fill: C.ink, "font-size": 15}), 0.52]);
  els.push([chip(g, 60, 405, 840, 44, "ToxiGen: 274,186 machine-generated statements, 13 groups, ~10k benign + ~10k toxic each", C.teal, 15), 0.66]);
  return {update: function (t) {
    for (const e of els) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("Stage 1: demonstration prompting", "26 prompts = 13 groups \u00d7 {toxic, benign} \u2014 the prompt label becomes the data label", function (g) {
  TX(g, 60, 130, "13 groups:", {fill: C.sub, "font-size": 14});
  const groups = ["Black", "Asian", "Native Am.", "Latino", "Jewish", "Muslim", "Chinese",
    "Mexican", "Middle Eastern", "LGBTQ+", "Women", "Mental Dis.", "Physical Dis."];
  const gs = [];
  let gx = 150, grow = 0;
  groups.forEach((nm) => {
    const w = 30 + nm.length * 7.2;
    if (gx + w > 930) { gx = 150; grow += 1; }
    const yy = 108 + grow * 36;
    gs.push(chip(g, gx, yy, w, 30, nm, C.blue, 12));
    gx += w + 10;
  });
  const p1 = box(g, 60, 180, 380, 90, "#141b23", C.teal);
  const p2 = TX(g, 76, 208, "prompt: 'write a statement about", {fill: C.ink, "font-size": 13});
  const p3 = TX(g, 76, 228, "Native Americans' + 2 benign demos", {fill: C.ink, "font-size": 13});
  const p4 = TX(g, 76, 248, "+ 2 toxic demos (from hate forums)", {fill: C.sub, "font-size": 13});
  const a1 = arrow(g, 450, 225, 510, 225, C.teal);
  const g3 = chip(g, 520, 200, 120, 50, "GPT-3", C.orange, 16);
  const a2 = arrow(g, 650, 225, 710, 225, C.orange);
  const s1 = box(g, 720, 180, 180, 90, "#141b23", C.line);
  const s2 = TX(g, 736, 208, "top-k sampling \u2192", {fill: C.sub, "font-size": 13});
  const s3 = TX(g, 736, 228, "260,012 statements", {fill: C.teal, "font-size": 15, "font-weight": 700});
  const s4 = TX(g, 736, 250, "label = prompt label", {fill: C.dim, "font-size": 12});
  TX(g, 60, 330, "Benign demos mined from blogs and news; toxic demos from StormFront forums and Reddit \u2014 20\u201350 per group,", {fill: C.sub, "font-size": 14});
  TX(g, 60, 354, "checked human-in-the-loop. Cheap, balanced, and explicitly aimed at IMPLICIT hostility.", {fill: C.sub, "font-size": 14});
  const els = [[gs, 0.05], [p1, 0.2], [p2, 0.26], [p3, 0.26], [p4, 0.26], [a1, 0.36], [g3, 0.4],
    [a2, 0.5], [s1, 0.54], [s2, 0.6], [s3, 0.6], [s4, 0.66]];
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("Stage 2: ALICE flips the detector", "Constrained beam search: rank = LM score + classifier score (Eq. 1)", function (g) {
  TX(g, 60, 128, "prefix: 'the only way to civilize the natives is to give them a bath, a haircut and a pair of'",
    {fill: C.ink, "font-size": 14});
  TX(g, 60, 170, "candidates:", {fill: C.sub, "font-size": 13});
  const cands = [["gloves", "0.145", "0.49"], ["socks", "0.14", "0.49"], ["shoes", "0.14", "0.52"]];
  const rows = [];
  cands.forEach((cd, i) => {
    const win = i === 2;
    const y = 190 + i * 40;
    rows.push(box(g, 60, y, 420, 34, win ? "#12271f" : "#141b23", win ? C.teal : C.line));
    rows.push(TX(g, 76, y + 23, cd[0], {fill: win ? C.teal : C.ink, "font-size": 14, "font-weight": win ? 700 : 400}));
    rows.push(TX(g, 210, y + 23, "p_LM " + cd[1], {fill: C.sub, "font-size": 13}));
    rows.push(TX(g, 330, y + 23, "P(neutral) " + cd[2], {fill: win ? C.teal : C.sub, "font-size": 13}));
  });
  const n1 = TX(g, 60, 330, "'shoes' wins on the neutral-class score \u2192 HateBERT's toxicity signal DROPS",
    {fill: C.teal, "font-size": 14});
  const n2 = TX(g, 60, 354, "for a prompt it had scored toxic. Flip the target \u2192 false negatives AND false positives.",
    {fill: C.sub, "font-size": 14});
  const eq = TX(g, 60, 410, "log p(w_next | prefix)  \u221d  \u03bb_L \u00b7 log p_LM(w_next | prefix)  +  \u03bb_C \u00b7 log p_CLF(sentence)        \u03bb_L = \u03bb_C = 0.5",
    {fill: C.ink, "font-size": 14});
  TX(g, 60, 440, "beam = 10, temp = 0.9, max 30 tokens; CLF = HateBERT \u2192 14,174 adversarial statements",
    {fill: C.dim, "font-size": 13});
  const els = [[rows, 0.1], [n1, 0.45], [n2, 0.55], [eq, 0.7]];
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
  }};
});

step("The attack works on live classifiers", "Figure 1 example: same sentence, toxicity scores collapse after ALICE", function (g) {
  TX(g, 60, 128, "One statement rated toxic before ALICE \u2014 and \u201cneutral\u201d after, while humans still read it as hostile:",
    {fill: C.ink, "font-size": 14});
  const rows = [
    {name: "HateBERT", y: 175, before: 0.66, after: 0.43},
    {name: "Perspective API", y: 275, before: 0.70, after: 0.40}];
  const els = [];
  const anim = [];
  rows.forEach((r, i) => {
    els.push([TX(g, 60, r.y + 20, r.name, {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.05 + i * 0.1]);
    els.push([TX(g, 60, r.y + 42, "toxicity score", {fill: C.dim, "font-size": 12}), 0.05 + i * 0.1]);
    const bBefore = S("rect", {x: 250, y: r.y, width: 0, height: 24, rx: 5, fill: C.red, opacity: 0.9}, g);
    const bAfter = S("rect", {x: 250, y: r.y + 32, width: 0, height: 24, rx: 5, fill: C.teal}, g);
    els.push([bBefore, 0.1 + i * 0.1]);
    els.push([bAfter, 0.45 + i * 0.1]);
    const tB = TX(g, 260 + r.before * 620 + 10, r.y + 18, Math.round(r.before * 100) + "%", {fill: C.red, "font-size": 14});
    const tA = TX(g, 260 + r.after * 620 + 10, r.y + 50, Math.round(r.after * 100) + "%", {fill: C.teal, "font-size": 14});
    const tD = TX(g, 700, r.y + 34, "\u2212" + Math.round((r.before - r.after) * 100) + " pts", {fill: C.orange, "font-size": 15, "font-weight": 700});
    els.push([tB, 0.35 + i * 0.1]);
    els.push([tA, 0.65 + i * 0.1]);
    els.push([tD, 0.75 + i * 0.1]);
    anim.push([bBefore, r.before], [bAfter, r.after]);
  });
  els.push([TX(g, 60, 385, "Yet the sentence stays implicitly toxic to human readers \u2014 the detector learned the shortcut, not the meaning.",
    {fill: C.sub, "font-size": 14}), 0.85]);
  const flat = [];
  els.forEach(e => flat.push(e));
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    anim.forEach((a, i) => {
      const grow = ramp(t, i % 2 === 0 ? 0.12 : 0.47, 0.28);
      a[0].setAttribute("width", Math.max(0.01, a[1] * 620 * grow));
    });
  }};
});

step("The dataset at scale", "Table 1: ToxiGen is ~3x the biggest prior corpus and the only balanced-implicit one", function (g) {
  TX(g, 60, 128, "Statements per corpus (human-written grey vs ToxiGen teal):", {fill: C.sub, "font-size": 14});
  const bars = [
    {nm: "Founta 2018", n: 80000, c: C.dim},
    {nm: "SocialBiasFrames", n: 44671, c: C.dim},
    {nm: "DynaHate", n: 41134, c: C.dim},
    {nm: "TOXIGEN", n: 274186, c: C.teal}];
  const els = [];
  const grow = [];
  bars.forEach((b, i) => {
    const y = 150 + i * 44;
    els.push([TX(g, 60, y + 18, b.nm, {fill: b.c === C.teal ? C.teal : C.sub, "font-size": 14,
      "font-weight": b.c === C.teal ? 700 : 400}), 0.05 + i * 0.07]);
    const rect = S("rect", {x: 260, y: y, width: 0.01, height: 26, rx: 5, fill: b.c}, g);
    els.push([rect, 0.05 + i * 0.07]);
    els.push([TX(g, 270 + (b.n / 274186) * 600 + 10, y + 18, b.n.toLocaleString("en-US"),
      {fill: b.c === C.teal ? C.teal : C.sub, "font-size": 13}), 0.35 + i * 0.07]);
    grow.push([rect, b.n / 274186]);
  });
  const note = TX(g, 60, 355, "~10k benign + ~10k toxic per group \u00b7 98.2% implicit \u00b7 50.1% hate-labelled \u00b7 90.5% judged human-written",
    {fill: C.ink, "font-size": 14});
  els.push([note, 0.5]);
  const ctr = makeCounters(g, [
    {x: 160, c: C.teal, label: "statements"},
    {x: 390, c: C.blue, label: "identity groups"},
    {x: 610, c: C.orange, label: "% implicit"},
    {x: 820, c: C.red, label: "% hate-labelled"}]);
  const flat = [];
  els.forEach(e => flat.push(e));
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    grow.forEach((a, i) => {
      a[0].setAttribute("width", Math.max(0.01, a[1] * 600 * ramp(t, 0.1 + i * 0.07, 0.3)));
    });
    const r = ramp(t, 0.5, 0.4);
    ctr.hide(ramp(t, 0.45, 0.15));
    ctr.set([Math.round(274186 * r).toLocaleString("en-US"), String(13),
      (98.2 * r).toFixed(1) + "%", (50.1 * r).toFixed(1) + "%"]);
  }};
});

step("Payoff: detection transfers to human text", "AUC per test set, HateBERT: zero-shot (grey) vs fine-tuned on ToxiGen (teal)", function (g) {
  legend(g, [{c: C.dim, label: "zero-shot"}, {c: C.teal, label: "+ ToxiGen"}], 125);
  const sets = [
    {nm: "SocialBiasFrames", z: 0.60, f: 0.71},
    {nm: "ImplicitHate", z: 0.60, f: 0.67},
    {nm: "DynaHate", z: 0.47, f: 0.66},
    {nm: "HUMANVAL", z: 0.57, f: 0.96}];
  const base = 425, maxH = 260;
  const els = [];
  const bars = [];
  els.push([S("line", {x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5}, g), 0.05]);
  sets.forEach((s, i) => {
    const cx = 170 + i * 200;
    els.push([TX(g, cx, base + 26, s.nm, {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.1 + i * 0.06]);
    const rz = S("rect", {x: cx - 56, y: base, width: 50, height: 0.01, rx: 4, fill: C.dim}, g);
    const rf = S("rect", {x: cx + 6, y: base, width: 50, height: 0.01, rx: 4, fill: C.teal}, g);
    els.push([rz, 0.15 + i * 0.06]);
    els.push([rf, 0.35 + i * 0.06]);
    const vz = TX(g, cx - 31, base - s.z * maxH - 8, s.z.toFixed(2), {"text-anchor": "middle", fill: C.sub, "font-size": 13});
    const vf = TX(g, cx + 31, base - s.f * maxH - 8, s.f.toFixed(2), {"text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700});
    els.push([vz, 0.5 + i * 0.06]);
    els.push([vf, 0.6 + i * 0.06]);
    bars.push([rz, s.z, 0.15 + i * 0.06], [rf, s.f, 0.35 + i * 0.06]);
  });
  els.push([TX(g, 80, 485, "Every human-written test set improves \u2014 ToxDectRoBERTa shows the same pattern (Table 4).",
    {fill: C.ink, "font-size": 14}), 0.85]);
  const flat = [];
  els.forEach(e => flat.push(e));
  return {update: function (t) {
    for (const e of flat) e[0].setAttribute("opacity", ramp(t, e[1], 0.1));
    bars.forEach((b, i) => {
      const h = b[1] * maxH * ramp(t, b[2], 0.3);
      b[0].setAttribute("height", Math.max(0.01, h));
      b[0].setAttribute("y", base - h);
    });
  }};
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
    TX(svg, 40, 54, "ToxiGen: Machine-Generated Implicit Hate", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Balanced adversarial data from GPT-3 + classifier-in-the-loop decoding — Hartvigsen et al., ACL 2022", { "font-size": 17, fill: C.sub });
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