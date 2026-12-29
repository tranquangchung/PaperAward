(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  // ---- ESMFold scene helpers ----
  function chip(g, x, y, w, txt, col) {
    el("rect", { x: x, y: y, width: w, height: 34, rx: 17, fill: C.panel2, stroke: col, "stroke-width": 1.2 }, g);
    TX(x + w / 2, y + 22, txt, { fill: col, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }

  // S1: two routes to the same fold
  function buildS1(g) {
    const b1 = banner(g, "The MSA search leaves the critical path",
      "384 residues fold in 14.2 s on one V100 - up to 60x faster on shorter sequences", C.green, 400);
    TX(70, 132, "Classic route", { fill: C.dim, "font-size": 14, "font-weight": 800 }, g);
    const rowA = el("g", { opacity: 0 }, g);
    box(rowA, 70, 145, 150, 44, "One sequence", C.blue);
    arrow(220, 167, 268, 167, C.line, rowA);
    box(rowA, 270, 145, 190, 44, "MSA search: over 10 min", C.amber);
    arrow(460, 167, 508, 167, C.line, rowA);
    box(rowA, 510, 145, 380, 44, "AlphaFold2 / RosettaFold fold from the alignment", C.violet, 12);
    TX(70, 252, "ESMFold route", { fill: C.dim, "font-size": 14, "font-weight": 800 }, g);
    const rowB = el("g", { opacity: 0 }, g);
    box(rowB, 70, 265, 150, 44, "One sequence", C.blue);
    arrow(220, 287, 268, 287, C.line, rowB);
    box(rowB, 270, 265, 190, 44, "ESM-2: evolution in weights", C.teal, 12);
    arrow(460, 287, 508, 287, C.line, rowB);
    box(rowB, 510, 265, 170, 44, "Folding head, no MSA", C.green, 12);
    arrow(680, 287, 728, 287, C.line, rowB);
    box(rowB, 730, 265, 160, 44, "Structure in 14.2 s", C.green);
    const note = el("g", { opacity: 0 }, g);
    TX(70, 352, "Reduced-sensitivity MSA search still takes under 1 min - and throws away relatives.", { fill: C.dim, "font-size": 13 }, note);
    TX(70, 372, "The language model already digested those relatives during pretraining.", { fill: C.dim, "font-size": 13 }, note);
    return {
      update: function (t) {
        fade(rowA, t, 0.0, 0.3);
        fade(rowB, t, 0.3, 0.65);
        fade(note, t, 0.6, 0.85);
        fade(b1, t, 0.8, 1.0);
      }
    };
  }

  // S2: structure emerges with scale
  function buildS2(g) {
    const b2 = banner(g, "Perplexity flags the hard proteins",
      "Across model scales, perplexity correlates -0.99 (CASP14) and -1.00 (CAMEO) with TM-score", C.blue, 418);
    const scales = ["8M", "35M", "150M", "650M", "3B", "15B"];
    const stair = el("g", { opacity: 0 }, g);
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 145, y = 370 - i * 42;
      box(stair, x, y, 120, 40, "ESM-2 " + scales[i], i === 5 ? C.teal : C.blue, 13);
      if (i < 5) arrow(x + 120, y + 20, x + 143, y - 22, C.line, stair);
    }
    const perp = el("g", { opacity: 0 }, g);
    TX(90, 176, "Perplexity falls 10.45 to 6.37 (270K steps)", { fill: C.ink, "font-size": 14, "font-weight": 700 }, perp);
    TX(90, 198, "Contact precision and fold accuracy rise at every step", { fill: C.dim, "font-size": 13 }, perp);
    const jumps = el("g", { opacity: 0 }, g);
    chip(jumps, 330, 106, 240, "7QQA: RMSD 7.0 to 3.2 at 150M", C.amber);
    chip(jumps, 590, 106, 250, "T1056: RMSD 4.0 to 2.6 at 15B", C.amber);
    TX(250, 398, "Structure-module-only head: 15B reaches TM-score 0.71 (CAMEO) and 0.54 (CASP14)", { fill: C.dim, "font-size": 12 }, jumps);
    return {
      update: function (t) {
        fade(stair, t, 0.0, 0.4);
        fade(perp, t, 0.35, 0.6);
        fade(jumps, t, 0.55, 0.85);
        fade(b2, t, 0.8, 1.0);
      }
    };
  }  // S3: architecture - one sequence in, structure out
  function buildS3(g) {
    const b3 = banner(g, "No MSA attention anywhere",
      "Pairwise structural constraints come from the frozen language model's attention maps", C.violet, 396);
    const flow = el("g", { opacity: 0 }, g);
    box(flow, 66, 210, 110, 44, "Sequence", C.blue);
    arrow(176, 232, 204, 232, C.line, flow);
    box(flow, 206, 210, 150, 44, "ESM-2, frozen (3B)", C.teal, 12);
    arrow(356, 232, 384, 232, C.line, flow);
    box(flow, 386, 210, 150, 44, "48 folding blocks", C.violet, 12);
    arrow(536, 232, 564, 232, C.line, flow);
    box(flow, 566, 210, 140, 44, "Structure module", C.violet, 12);
    arrow(706, 232, 734, 232, C.line, flow);
    box(flow, 736, 210, 158, 44, "Coords + pLDDT, pTM", C.green, 12);
    const loop = el("g", { opacity: 0 }, g);
    el("path", { d: "M 815 210 L 815 160 L 461 160 L 461 208", fill: "none", stroke: C.amber, "stroke-width": 2 }, loop);
    el("line", { x1: 461, y1: 208, x2: 456, y2: 199, stroke: C.amber, "stroke-width": 2 }, loop);
    el("line", { x1: 461, y1: 208, x2: 466, y2: 199, stroke: C.amber, "stroke-width": 2 }, loop);
    TX(638, 150, "recycling x3", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, loop);
    const det = el("g", { opacity: 0 }, g);
    TX(386, 286, "sequence + pair rep", { fill: C.dim, "font-size": 11 }, det);
    TX(386, 302, "updates from LM attention", { fill: C.dim, "font-size": 11 }, det);
    TX(566, 286, "equivariant 3D frames,", { fill: C.dim, "font-size": 11 }, det);
    TX(566, 302, "one rotation frame per residue", { fill: C.dim, "font-size": 11 }, det);
    const tr = el("g", { opacity: 0 }, g);
    TX(66, 340, "Trained with AlphaFold2 losses (FAPE, distogram) on ~325K PDB structures + ~12M predicted ones;", { fill: C.dim, "font-size": 13 }, tr);
    TX(66, 360, "the 15B-parameter language model stays frozen - only the head pays for training.", { fill: C.dim, "font-size": 13 }, tr);
    return {
      update: function (t) {
        fade(flow, t, 0.0, 0.35);
        fade(loop, t, 0.3, 0.55);
        fade(det, t, 0.5, 0.7);
        fade(tr, t, 0.65, 0.85);
        fade(b3, t, 0.8, 1.0);
      }
    };
  }

  // S4: accuracy vs speed bars
  function buildS4(g) {
    const b4 = banner(g, "Close to full pipelines, a fraction of the time",
      "Held-out tests after a May 2020 cutoff: 194 CAMEO structures, 51 difficult CASP14 targets", C.green, 96);
    const bars = el("g", {}, g);
    const base = 400;
    const mk = function (cx, h, col, vt, lab) {
      const bar = vbar(bars, cx, base, h, col, vt);
      TX(cx, base + 22, lab, { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, bars);
      return bar;
    };
    const bC1 = mk(190, 149, C.green, "0.83", "ESMFold");
    const bC2 = mk(310, 158, C.violet, "0.88", "AF2 full");
    const bC3 = mk(430, 147, C.dim, "0.82", "RF full");
    const bP1 = mk(630, 122, C.green, "0.68", "ESMFold");
    const bP2 = mk(750, 153, C.violet, "0.85", "AF2 full");
    TX(310, 448, "CAMEO - TM-score", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bars);
    TX(690, 448, "CASP14 - TM-score", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bars);
    const note = el("g", { opacity: 0 }, g);
    TX(66, 168, "Ablating MSAs makes AlphaFold and RosettaFold degrade well below ESMFold.", { fill: C.dim, "font-size": 13 }, note);
    TX(66, 188, "Speed: 6x faster than one AlphaFold2 model, up to ~60x on short sequences.", { fill: C.ink, "font-size": 13, "font-weight": 700 }, note);
    return {
      update: function (t) {
        grow(bC1, t, 0.05, 0.3); grow(bC2, t, 0.15, 0.4); grow(bC3, t, 0.25, 0.5);
        grow(bP1, t, 0.35, 0.6); grow(bP2, t, 0.45, 0.7);
        fade(note, t, 0.7, 0.9);
        fade(b4, t, 0.85, 1.0);
      }
    };
  }

  // S5: headline - the atlas
  function buildS5(g) {
    const b5 = banner(g, "Structural genomics, unlocked",
      "Predictions for proteins with no known relatives, published as an open atlas", C.teal, 432);
    const big = el("g", { opacity: 0 }, g);
    TX(80, 220, "617 million", { fill: C.teal, "font-size": 44, "font-weight": 800 }, big);
    TX(80, 250, "MGnify90 sequences folded - lengths 20 to 1024,", { fill: C.dim, "font-size": 13 }, big);
    TX(80, 270, "99% of the MGnify90 database", { fill: C.dim, "font-size": 13 }, big);
    TX(80, 290, "2 weeks on a cluster of ~2,000 GPUs", { fill: C.dim, "font-size": 13 }, big);
    const rows = el("g", { opacity: 0 }, g);
    chip(rows, 80, 308, 385, "365M good confidence (pLDDT and pTM over 0.5)", C.blue);
    chip(rows, 80, 348, 385, "225M high confidence (over 0.7)", C.green);
    chip(rows, 80, 388, 385, "113M very high confidence (pLDDT over 0.9)", C.amber);
    const right = el("g", { opacity: 0 }, g);
    chip(right, 470, 180, 420, "Calibrated: r = 0.79 vs AlphaFold2 agreement", C.violet);
    chip(right, 470, 224, 420, "12.6% of high-confidence folds match no PDB structure", C.red);
    chip(right, 470, 268, 420, "Remote homologs found without any sequence match", C.teal);
    TX(470, 330, "esmatlas.com", { fill: C.ink, "font-size": 20, "font-weight": 800 }, right);
    TX(470, 354, "bulk download, API, and structure search", { fill: C.dim, "font-size": 13 }, right);
    return {
      update: function (t) {
        fade(big, t, 0.0, 0.3);
        fade(rows, t, 0.25, 0.55);
        fade(right, t, 0.5, 0.8);
        fade(b5, t, 0.8, 1.0);
      }
    };
  }

  const STEPS = [
    {
      title: "Two routes to the same fold",
      subtitle: "Classic predictors search for relatives first; ESMFold already knows them",
      footer: "ESMFold drops the MSA: a frozen protein language model replaces the alignment search.",
      caption: "AlphaFold2 and RosettaFold spend over ten minutes searching for evolutionary relatives before folding. ESMFold skips that entirely: ESM-2 was pretrained on the sequence databases, so its weights already carry the evolutionary signal.",
      build: buildS1
    },
    {
      title: "Structure emerges with scale",
      subtitle: "Sequence-only training quietly learns contact maps - and folds get better at every size",
      footer: "Perplexity (10.45 at 8M to 6.37 at 15B) predicts structural accuracy across every scale.",
      caption: "Scaling ESM-2 from 8M to 15B parameters drops perplexity from 10.45 to 6.37 and lifts contact precision and fold accuracy at every step. Individual proteins flip from wrong to right at specific thresholds, and perplexity changes flag which ones.",
      build: buildS2
    },
    {
      title: "One sequence in, structure out",
      subtitle: "Frozen ESM-2 feeds a folding trunk, then an equivariant structure module refines 3D frames",
      footer: "48 folding blocks replace AlphaFold2's MSA attention; three recycling steps emit coordinates and confidences.",
      caption: "A single sequence passes through the frozen language model, then 48 folding blocks that alternate sequence and pairwise updates, then the equivariant structure module. Three recycling steps refine the output; AlphaFold2's FAPE and distogram losses train the head.",
      build: buildS3
    },
    {
      title: "Accuracy versus speed",
      subtitle: "Single-sequence ESMFold against full MSA pipelines on held-out tests",
      footer: "TM-score 0.83 CAMEO / 0.68 CASP14 from one sequence - up to 60x faster than AlphaFold2.",
      caption: "On held-out tests after May 2020, ESMFold averages TM-score 0.83 on CAMEO and 0.68 on CASP14, close to full-pipeline RosettaFold (0.82) and below full AlphaFold2 (0.88 / 0.85) - while folding 384 residues in 14.2 seconds on one V100.",
      build: buildS4
    },
    {
      title: "The headline: an entire metagenome",
      subtitle: "Speed turns structure prediction into a data-scale exercise",
      footer: "The ESM Metagenomic Atlas: 617 million predicted structures, publicly available.",
      caption: "The speed makes full-scale structural genomics possible: all 617 million MGnify90 sequences folded in two weeks on ~2,000 GPUs, 225 million at high confidence, 12.6% with no known PDB counterpart - all published at esmatlas.com.",
      build: buildS5
    }
  ];  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
