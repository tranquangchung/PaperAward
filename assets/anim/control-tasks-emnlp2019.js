/* Designing and Interpreting Probes with Control Tasks (Hewitt & Liang - EMNLP-IJCNLP 2019) - 6 scenes.
   All numbers from the paper (arXiv 1909.03368 / ACL D19-1275): Tables 1-2, Sections 2-4, Figures 1-4. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the probing worry ---- */
  step("Does the probe know language, or just memorize?", "Hewitt & Liang, EMNLP 2019 — a 97.3 part-of-speech probe on ELMo...", (g) => {
    heading(g, "A probe scores 97.3. What does that prove?");
    const c1 = card(g, 60, 160, 250, 118, C.blue, "The claim", ["High probe accuracy is read", "as: the representation", "encodes part-of-speech."]);
    const c2 = card(g, 330, 160, 250, 118, C.red, "The worry", ["An expressive probe with", "enough data can memorize", "anything from the vectors."]);
    const c3 = card(g, 600, 160, 250, 118, C.orange, "The evidence", ["MLP-1 on ELMo: 97.3", "linguistic accuracy, but", "92.8 on random labels."]);
    const tx = TX(g, 480, 340, "Selectivity of that probe: only 4.5", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" });
    const tx2 = TX(g, 480, 372, "Almost all of its accuracy could be memorized word identities.", { fill: C.sub, "font-size": 14.5, "text-anchor": "middle" });
    c1.setAttribute("opacity", 0); c2.setAttribute("opacity", 0); c3.setAttribute("opacity", 0);
    tx.setAttribute("opacity", 0); tx2.setAttribute("opacity", 0);
    return { update: (t) => {
      const f = ease(t);
      c1.setAttribute("opacity", clamp(f * 3));
      c2.setAttribute("opacity", clamp(f * 3 - 1));
      c3.setAttribute("opacity", clamp(f * 3 - 2));
      tx.setAttribute("opacity", clamp(f * 3 - 2.4));
      tx2.setAttribute("opacity", clamp(f * 3 - 2.7));
    } };
  });
  /* ---- scene 2: the control task ---- */
  step("The control task: random labels per word type", "Same input, same output space - but each type gets a fixed random number...", (g) => {
    heading(g, "Give every word type a random output");
    const vocab = TX(g, 70, 172, "Control vocab:", { fill: C.sub, "font-size": 15, "font-weight": 600 });
    const words = [["!", 42, C.red], ["after", 42, C.red], [".", 3, C.orange], ["The", 10, C.blue], ["ran", 10, C.blue], ["cat", 37, C.blue], ["quickly", 15, C.teal], ["dog", 15, C.teal]];
    const xs = [120, 195, 265, 330, 420, 470, 570, 660];
    const nums = [], wds = [];
    words.forEach(([w, n, col], i) => {
      const x = xs[i];
      wds.push(TX(g, x, 210, w, { fill: C.ink, "font-size": 15 }));
      nums.push(TX(g, x, 240, String(n), { fill: col, "font-size": 20, "font-weight": 800 }));
    });
    const s1 = card(g, 60, 285, 400, 130, C.sub, "Sentence 1: The cat ran quickly .", ["POS:   DT  NN  VBD  RB   .", "Ctrl:  10  37  10   15   3"]);
    const s2 = card(g, 480, 285, 400, 130, C.sub, "Sentence 2: The dog ran after !", ["POS:   DT  NN  VBD  IN   .", "Ctrl:  10  15  10   42   42"]);
    const note = TX(g, 480, 452, "Labels follow the word TYPE, never the context - so only memorization can predict them.", { fill: C.sub, "font-size": 14.5, "text-anchor": "middle" });
    nums.forEach(n => n.setAttribute("opacity", 0)); s1.setAttribute("opacity", 0); s2.setAttribute("opacity", 0); note.setAttribute("opacity", 0);
    return { update: (t) => {
      const f = ease(t);
      nums.forEach((n, i) => n.setAttribute("opacity", clamp(f * 4 - i * 0.35)));
      s1.setAttribute("opacity", clamp(f * 3 - 1.2));
      s2.setAttribute("opacity", clamp(f * 3 - 1.7));
      note.setAttribute("opacity", clamp(f * 3 - 2.2));
    } };
  });
  /* ---- scene 3: selectivity vs complexity ---- */
  step("Selectivity = linguistic accuracy - control accuracy", "As the probe grows, control accuracy rises faster than real-task accuracy...", (g) => {
    heading(g, "Complexity eats selectivity");
    const X0 = 140, W = 640, Y0 = 380, H = 190;
    S("line", { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: X0, y1: Y0, x2: X0, y2: Y0 - H, stroke: C.line, "stroke-width": 1.5 }, g);
    const dims = [2, 4, 10, 45, 1000];
    const lin = [0.87, 0.925, 0.935, 0.94, 0.94];   // linguistic accuracy (POS, MLP)
    const ctl = [0.375, 0.545, 0.675, 0.80, 0.93];  // control accuracy
    const px = (i) => X0 + 40 + i * (W - 80) / 4;
    const py = (v) => Y0 - (v - 0.3) / 0.7 * H;
    dims.forEach((d, i) => TX(g, px(i), Y0 + 26, String(d), { fill: C.sub, "font-size": 14, "text-anchor": "middle" }));
    TX(g, 460, Y0 + 52, "MLP hidden units (complexity)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    const mk = (vals, col) => S("polyline", { fill: "none", stroke: col, "stroke-width": 3 }, g);
    const linL = mk(lin, C.blue), ctlL = mk(ctl, C.red);
    const bars = dims.map((d, i) => {
      const sel = clamp((lin[i] - ctl[i]) / 0.55);
      return S("rect", { x: px(i) - 7, width: 14, fill: C.teal, rx: 3 }, g);
    });
    const legL = TX(g, 200, 480, "- linguistic accuracy", { fill: C.blue, "font-size": 13 });
    const legC = TX(g, 400, 480, "- control accuracy", { fill: C.red, "font-size": 13 });
    const legS = TX(g, 590, 480, "- selectivity (bar)", { fill: C.teal, "font-size": 13 });
    const note = TX(g, 760, 262, "At 1000 units the curves nearly touch:", { fill: C.ink, "font-size": 14, "font-weight": 600, "text-anchor": "middle" });
    const note2 = TX(g, 760, 284, "the probe memorizes instead of decoding.", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    const pts = (vals) => vals.map((v, i) => `${px(i)},${py(v)}`).join(" ");
    return { update: (t) => {
      const f = ease(clamp(t * 1.6));
      linL.setAttribute("points", pts(lin.map((v, i) => lerp(0.94, v, clamp(f * 1.4 - i * 0.1)))));
      ctlL.setAttribute("points", pts(ctl.map((v, i) => lerp(0.94, v, clamp(f * 1.4 - i * 0.1)))));
      bars.forEach((b, i) => {
        const gr = clamp(f * 1.6 - i * 0.2);
        const h = (lin[i] - ctl[i]) / 0.55 * H * gr;
        b.setAttribute("y", Y0 - h); b.setAttribute("height", Math.max(h, 0.01));
      });
      const lo = clamp(f * 3 - 1.5);
      [legL, legC, legS].forEach(e => e.setAttribute("opacity", lo));
      note.setAttribute("opacity", clamp(f * 3 - 2.2));
      note2.setAttribute("opacity", clamp(f * 3 - 2.5));
    } };
  });
  /* ---- scene 4: Table 1 headline numbers ---- */
  step("Table 1: who is actually selective?", "Default probes on ELMo1, part-of-speech: linear beats MLPs by a mile on selectivity...", (g) => {
    heading(g, "Part-of-speech selectivity, ELMo1 (Table 1)");
    const rows = [
      ["MLP-2 default", 4.2, C.red], ["MLP-1 default", 4.5, C.red],
      ["Bilinear default*", 6.6, C.orange], ["MLP-1 designed", 16.6, C.blue], ["Linear default", 26.0, C.teal],
    ];
    const X0 = 280, W = 440;
    const bars4 = [];
    rows.forEach(([lab, v, col], i) => {
      const y = 170 + i * 52;
      TX(g, 260, y + 15, lab, { fill: C.ink, "font-size": 14.5, "text-anchor": "end" });
      S("rect", { x: X0, y: y, width: W, height: 22, rx: 4, fill: C.line }, g);
      const bar = S("rect", { x: X0, y: y, width: 0.01, height: 22, rx: 4, fill: col }, g);
      const vt = TX(g, X0 + W + 12, y + 16, v.toFixed(1), { fill: col, "font-size": 15, "font-weight": 700 });
      vt.setAttribute("opacity", 0);
      const anim = { el: bar, vt, v, t0: i * 0.12 };
      bars4.push(anim);
    });
    TX(g, 260, 445, "*bilinear shown on dependency task (89.0 acc, 6.6 sel.)", { fill: C.dim, "font-size": 12.5 });
    const note = TX(g, 480, 470, "Designed MLP-1: rank-10 hidden states. All probes hit ~97 accuracy.", { fill: C.sub, "font-size": 13.5, "text-anchor": "middle" });
    return { update: (t) => {
      bars4.forEach(b => {
        const f = ease(clamp((t - b.t0) * 2.2));
        b.el.setAttribute("width", Math.max(f * b.v / 30 * 440, 0.01));
        b.vt.setAttribute("opacity", clamp(f * 2 - 0.6));
      });
    } };
  });
  /* ---- scene 5: what fixes it ---- */
  step("Dropout is not the fix; capacity limits are", "The paper's complexity-control sweeps, part-of-speech tagging...", (g) => {
    heading(g, "What actually buys selectivity?");
    const c1 = card(g, 60, 165, 400, 150, C.red, "Does NOT work", ["Dropout: MLP-2 selectivity", "4.2 -> 3.4 at p = 0.4.", "Early stopping: little effect", "on POS selectivity."]);
    const c2 = card(g, 490, 165, 400, 150, C.teal, "Works", ["Rank-10 hidden states:", "MLP-1 4.5 -> 16.6 (POS).", "Weight decay 0.1:", "MLP-1 -0.7 -> 6.2 (dep).", "Fewer samples: 400 works."]);
    const note = TX(g, 480, 375, "The most selective probes stay linear or bilinear - and need no search at all.", { fill: C.ink, "font-size": 16, "font-weight": 600, "text-anchor": "middle" });
    const note2 = TX(g, 480, 405, "But dependency structure genuinely needs non-linear probes (MLP wins accuracy).", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    c1.setAttribute("opacity", 0); c2.setAttribute("opacity", 0); note.setAttribute("opacity", 0); note2.setAttribute("opacity", 0);
    return { update: (t) => {
      const f = ease(clamp(t * 1.5));
      c1.setAttribute("opacity", clamp(f * 2));
      c2.setAttribute("opacity", clamp(f * 2 - 0.7));
      note.setAttribute("opacity", clamp(f * 2 - 1.2));
      note2.setAttribute("opacity", clamp(f * 2 - 1.5));
    } };
  });
  /* ---- scene 6: the layer twist + takeaway ---- */
  step("Bonus twist: ELMo1's accuracy edge is memorization", "Selectivity flips the famous ELMo1 > ELMo2 part-of-speech result...", (g) => {
    heading(g, "Table 2: accuracy vs selectivity across layers");
    const rows = [["Proj0 (untrained)", 96.3, 20.6], ["ELMo1", 97.2, 26.0], ["ELMo2", 96.6, 31.4]];
    const X0 = 250, W = 430;
    rows.forEach(([lab, acc, sel], i) => {
      const y = 165 + i * 56;
      TX(g, 235, y + 15, lab, { fill: i === 2 ? C.teal : C.ink, "font-size": 15, "font-weight": i === 2 ? 700 : 400, "text-anchor": "end" });
      S("rect", { x: X0, y: y, width: W, height: 22, rx: 4, fill: C.line }, g);
      const b1 = S("rect", { x: X0, y: y, width: (acc - 94) / 4 * W, height: 22, rx: 4, fill: C.dim }, g);
      const b2 = S("rect", { x: X0, y: y, width: sel / 35 * W, height: 22, rx: 4, fill: i === 2 ? C.teal : C.blue }, g);
      TX(g, X0 + W + 12, y + 10, `${acc} acc`, { fill: C.sub, "font-size": 12.5 });
      TX(g, X0 + W + 12, y + 24, `${sel} sel.`, { fill: i === 2 ? C.teal : C.blue, "font-size": 12.5, "font-weight": 700 });
    });
    TX(g, 265, 355, "gray bar: POS accuracy   |   colored bar: selectivity (linear probe)", { fill: C.dim, "font-size": 13 });
    const c1 = card(g, 145, 380, 330, 108, C.blue, "ELMo1 wins accuracy", ["97.2 vs 96.6 - but word", "identities are easier to", "pull out of layer 1."]);
    const c2 = card(g, 505, 380, 330, 108, C.teal, "ELMo2 wins selectivity", ["31.4 vs 26.0: its accuracy", "can't come from identity -", "it reflects the layer itself."]);
    c1.setAttribute("opacity", 0); c2.setAttribute("opacity", 0);
    return { update: (t) => {
      const f = ease(clamp(t * 1.5));
      c1.setAttribute("opacity", clamp(f * 2 - 0.8));
      c2.setAttribute("opacity", clamp(f * 2 - 1.2));
    } };
  }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Control Tasks: Do Probes Know?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hewitt & Liang, EMNLP 2019 — random per-word labels expose memorization behind probe accuracy.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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