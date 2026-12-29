(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    const t = S("text", Object.assign({ x, y, fill: "#9aa8b6", "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  const TITLE = "Layer by Layer: where LLMs hide their best features";
  const SUB = "Skean et al., ICML 2025 — matrix entropy explains why mid layers beat the final layer";

  // entropy profile of a depth-d autoregressive model: valley at mid depth
  function valleyCurve(x0, y0, w, h, depth, kind) {
    // kind: "valley" (deep dip), "flat" (BERT high), "soft" (Mamba)
    const pts = [];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      let v;
      if (kind === "valley") {
        v = 0.45 + 0.5 * Math.exp(-Math.pow((u - 0.08) / 0.22, 2)) - 0.34 * Math.exp(-Math.pow((u - depth) / 0.16, 2)) + 0.18 * u;
      } else if (kind === "flat") {
        v = 0.86 + 0.06 * Math.sin(u * 9) - 0.1 * u;
      } else {
        v = 0.62 + 0.1 * Math.exp(-Math.pow((u - depth) / 0.3, 2)) - 0.12 * u;
      }
      pts.push([x0 + u * w, y0 + h * (1 - clamp(v, 0, 1))]);
    }
    return pts;
  }
  function polyline(pts, attrs, parent) {
    return S("path", Object.assign({ d: "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L"), fill: "none", "stroke-width": 3, "stroke-linecap": "round" }, attrs), parent);
  }

  const steps = [
    {
      caption: "1. A language model is a stack of layers — every one holds a representation",
      footer: "Feed a prompt through the model and record hidden states Z at every layer.",
      build: function (g) {
        const items = [];
        const nL = 9;
        const bx = 120, bw = 200, bh = 26, gap = 8, by0 = 130;
        for (let i = 0; i < nL; i++) {
          const r = S("rect", { x: bx, y: by0 + i * (bh + gap), width: bw, height: bh, rx: 5, fill: "#161d26", stroke: C.line }, g);
          const lb = TX(g, bx - 12, by0 + i * (bh + gap) + 18, "layer " + (i * 3), { "text-anchor": "end", fill: C.dim, "font-size": 13 });
          items.push({ r, lb, i });
        }
        const mid = S("rect", { x: bx - 4, y: by0 + 3 * (bh + gap) - 4, width: bw + 8, height: bh + 8, rx: 7, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
        const midTx = TX(g, bx + bw + 16, by0 + 3 * (bh + gap) + 20, "mid layer?", { fill: C.teal, "font-size": 15, "font-weight": 700 });
        const lastTx = TX(g, bx + bw + 16, by0 + (nL - 1) * (bh + gap) + 20, "final layer (usual choice)", { fill: C.dim, "font-size": 15 });
        const notes = [
          TX(g, 560, 150, "Every layer maps tokens", { fill: C.sub, "font-size": 17 }),
          TX(g, 560, 176, "to vectors: one matrix Z", { fill: C.sub, "font-size": 17 }),
          TX(g, 560, 202, "per layer.", { fill: C.sub, "font-size": 17 }),
          TX(g, 560, 246, "The paper scores every layer on", { fill: C.sub, "font-size": 17 }),
          TX(g, 560, 272, "32 embedding tasks (MTEB) and", { fill: C.sub, "font-size": 17 }),
          TX(g, 560, 298, "with 7 information metrics.", { fill: C.sub, "font-size": 17 })
        ];
        return {
          update: function (t) {
            const st = clamp((t - 0.05) / 0.4, 0, 1);
            items.forEach(function (it) {
              const a = clamp((st * nL - it.i) / 0.8, 0, 1);
              it.r.setAttribute("opacity", 0.35 + 0.65 * a);
              it.lb.setAttribute("opacity", 0.3 + 0.7 * a);
            });
            const m = clamp((t - 0.5) / 0.2, 0, 1);
            mid.setAttribute("opacity", m);
            midTx.setAttribute("opacity", m);
            lastTx.setAttribute("opacity", clamp((t - 0.35) / 0.15, 0, 1));
            notes.forEach(function (n2, i2) { n2.setAttribute("opacity", clamp((t - 0.55 - i2 * 0.03) / 0.12, 0, 1)); });
          }
        };
      }
    },
    {
      caption: "2. One object for all seven metrics: the Gram matrix spectrum",
      footer: "K = Z Z^T summarizes every pairwise similarity; its eigenvalues define matrix entropy.",
      build: function (g) {
        const eqTx = TX(g, 70, 150, "K = Z Zᵀ   →   eigenvalues λ₁ ≥ λ₂ ≥ … ≥ λₙ", { fill: C.ink, "font-size": 21, "font-weight": 700 });
        const eqTx2 = TX(g, 70, 182, "S₁ = −Σ λᵢ log λᵢ   (matrix-based Renyi entropy of the spectrum)", { fill: C.sub, "font-size": 17 });
        // two spectrum bar groups: compressed vs spread
        function bars(gx, col, title, vals, txCol) {
          TX(g, gx, 232, title, { fill: col, "font-size": 15, "font-weight": 700 });
          const bs = [];
          vals.forEach(function (v, i) {
            const h = v * 130;
            const b = S("rect", { x: gx + i * 26, y: 380 - h, width: 18, height: h, rx: 3, fill: col, opacity: 0.85 }, g);
            bs.push(b);
          });
          S("line", { x1: gx - 6, y1: 382, x2: gx + vals.length * 26 + 6, y2: 382, stroke: C.line, "stroke-width": 2 }, g);
          return bs;
        }
        const b1 = bars(110, C.teal, "compressed: few active directions", [0.95, 0.2, 0.08, 0.04, 0.02, 0.01, 0.01, 0.005, 0.003, 0.002], C.teal);
        const b2 = bars(430, C.blue, "spread: many active directions", [0.55, 0.4, 0.32, 0.26, 0.21, 0.17, 0.14, 0.11, 0.09, 0.07], C.blue);
        const l1 = TX(g, 110, 404, "low entropy", { fill: C.dim, "font-size": 14 });
        const l2 = TX(g, 430, 404, "high entropy", { fill: C.dim, "font-size": 14 });
        const note = TX(g, 70, 448, "All seven metrics read this one spectrum - compression, curvature, invariance unified.", { fill: C.sub, "font-size": 16 });
        return {
          update: function (t) {
            const e = clamp((t - 0.05) / 0.25, 0, 1);
            eqTx.setAttribute("opacity", e);
            eqTx2.setAttribute("opacity", clamp((t - 0.2) / 0.15, 0, 1));
            b1.forEach(function (b, i) { const a = clamp((t - 0.3 - i * 0.02) / 0.1, 0, 1); b.setAttribute("opacity", a * 0.85); });
            b2.forEach(function (b, i) { const a = clamp((t - 0.55 - i * 0.02) / 0.1, 0, 1); b.setAttribute("opacity", a * 0.85); });
            l1.setAttribute("opacity", clamp((t - 0.52) / 0.1, 0, 1));
            l2.setAttribute("opacity", clamp((t - 0.75) / 0.1, 0, 1));
            note.setAttribute("opacity", clamp((t - 0.8) / 0.1, 0, 1));
          }
        };
      }
    },
    {
      caption: "3. Entropy across depth: autoregressive models dip mid-layer",
      footer: "Pythia's entropy valley marks where the model prunes noise before over-compressing toward prediction.",
      build: function (g) {
        const x0 = 90, y0 = 140, w = 540, h = 230;
        S("line", { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, stroke: C.line, "stroke-width": 2 }, g);
        S("line", { x1: x0, y1: y0, x2: x0, y2: y0 + h, stroke: C.line, "stroke-width": 2 }, g);
        TX(g, x0 + w / 2, y0 + h + 26, "layer depth  →", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
        TX(g, x0 - 12, y0 + 8, "entropy", { fill: C.dim, "font-size": 13, "text-anchor": "end" });
        const pVal = valleyCurve(x0, y0, w, h, 0.5, "valley");
        const vPath = polyline(pVal, { stroke: C.teal }, g);
        const pFlat = valleyCurve(x0, y0, w, h, 0.5, "flat");
        const fPath = polyline(pFlat, { stroke: C.orange, "stroke-dasharray": "7 5" }, g);
        const valleyPt = pVal.reduce(function (a, p) { return p[1] > a[1] ? p : a; }, pVal[0]);
        const vMark = S("circle", { cx: valleyPt[0], cy: valleyPt[1], r: 6, fill: C.teal }, g);
        const vTx = TX(g, valleyPt[0] + 10, valleyPt[1] + 34, "compression valley", { fill: C.teal, "font-size": 15, "font-weight": 700 });
        const fTx = TX(g, x0 + w - 8, y0 + 14, "BERT (high, flat)", { fill: C.orange, "font-size": 14, "text-anchor": "end" });
        const tTx = TX(g, x0 + w - 8, y0 + 34, "Pythia (valley)", { fill: C.teal, "font-size": 14, "text-anchor": "end" });
        const note = [
          TX(g, 660, 170, "Early layers: fix tokens,", { fill: C.sub, "font-size": 15 }),
          TX(g, 660, 192, "then stabilize (detoken-", { fill: C.sub, "font-size": 15 }),
          TX(g, 660, 214, "ization hypothesis).", { fill: C.sub, "font-size": 15 }),
          TX(g, 660, 252, "Mid layers: prune non-", { fill: C.sub, "font-size": 15 }),
          TX(g, 660, 274, "local noise — residuals", { fill: C.sub, "font-size": 15 }),
          TX(g, 660, 296, "drive the dip.", { fill: C.sub, "font-size": 15 }),
          TX(g, 660, 334, "Final layers: over-compress", { fill: C.sub, "font-size": 15 }),
          TX(g, 660, 356, "toward next-token loss.", { fill: C.sub, "font-size": 15 })
        ];
        const L1 = vPath.getTotalLength ? null : null;
        return {
          update: function (t) {
            const a = clamp((t - 0.1) / 0.45, 0, 1);
            vPath.setAttribute("stroke-dasharray", (a * 1200) + " 1400");
            const b = clamp((t - 0.5) / 0.3, 0, 1);
            fPath.setAttribute("stroke-dasharray", (b * 1200) + " 1400");
            vMark.setAttribute("opacity", clamp((t - 0.55) / 0.12, 0, 1));
            vTx.setAttribute("opacity", clamp((t - 0.6) / 0.12, 0, 1));
            fTx.setAttribute("opacity", clamp((t - 0.75) / 0.12, 0, 1));
            tTx.setAttribute("opacity", clamp((t - 0.2) / 0.12, 0, 1));
            note.forEach(function (n2, i) { n2.setAttribute("opacity", clamp((t - 0.3 - i * 0.05) / 0.1, 0, 1)); });
          }
        };
      }
    },
    {
      caption: "4. Seven metrics, one verdict: geometry and invariance correlate too",
      footer: "Distance correlation with MTEB scores is strong for every metric — DiME, curvature, InfoNCE lead.",
      build: function (g) {
        const rows = [
          ["Prompt entropy", "within-prompt token diversity", C.teal, 0.8],
          ["Dataset entropy", "how much variance the layer keeps", C.teal, 0.74],
          ["Effective rank", "dimensions actually used (≤ e^S₁)", C.blue, 0.68],
          ["Curvature", "smoothness of token trajectory", C.purple, 0.86],
          ["InfoNCE", "contrastive loss ↔ mutual information", C.orange, 0.84],
          ["LiDAR", "augmentation-cluster invariance", C.blue, 0.7],
          ["DiME", "entropy-pairing quality of augmentations", C.red, 0.92]
        ];
        const x0 = 260, maxW = 360, y0 = 136, rh = 38;
        const items = rows.map(function (r, i) {
          const y = y0 + i * rh;
          const lb = TX(g, x0 - 14, y + 15, r[0], { fill: C.ink, "font-size": 15, "text-anchor": "end", "font-weight": 700 });
          const sub = TX(g, x0 - 14, y + 32, r[1], { fill: C.dim, "font-size": 11.5, "text-anchor": "end" });
          S("rect", { x: x0, y: y + 2, width: maxW, height: 16, rx: 4, fill: "#161d26" }, g);
          const bar = S("rect", { x: x0, y: y + 2, width: 0, height: 16, rx: 4, fill: r[2] }, g);
          const vTx = TX(g, x0 + maxW + 14, y + 16, "", { fill: r[2], "font-size": 14, "font-weight": 700 });
          return { bar, vTx, r, lb, sub, y };
        });
        TX(g, x0 + maxW + 14, y0 - 12, "dCor", { fill: C.dim, "font-size": 13 });
        const note = TX(g, 70, 430, "Theorem 3:  log N − InfoNCE  ≤  I(X; Z)  ≤  H(Z) — contrastive training provably raises entropy.", { fill: C.sub, "font-size": 15 });
        return {
          update: function (t) {
            items.forEach(function (it, i) {
              const a = ease(clamp((t - 0.08 - i * 0.09) / 0.16, 0, 1));
              it.bar.setAttribute("width", it.r[3] * maxW * a);
              it.vTx.textContent = (it.r[3] * a).toFixed(2);
              it.vTx.setAttribute("opacity", a > 0.05 ? 1 : 0);
            });
            note.setAttribute("opacity", clamp((t - 0.78) / 0.15, 0, 1));
          }
        };
      }
    },
    {
      caption: "5. It is the objective, not the modality",
      footer: "Autoregressive AIM (vision) shows the same valley; ViT, BEiT, DINOv2, MAE rise monotonically.",
      build: function (g) {
        function panel(px, title, col, kind, depth, labels) {
          const x0 = px, y0 = 150, w = 280, h = 170;
          TX(g, x0 + w / 2, y0 - 18, title, { fill: col, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
          S("line", { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, stroke: C.line, "stroke-width": 2 }, g);
          S("line", { x1: x0, y1: y0, x2: x0, y2: y0 + h, stroke: C.line, "stroke-width": 2 }, g);
          const pts = valleyCurve(x0 + 6, y0, w - 12, h, depth, kind);
          const p = polyline(pts, { stroke: col }, g);
          labels.forEach(function (l) { TX(g, x0 + 8, l[1], l[0], { fill: C.dim, "font-size": 12 }); });
          return p;
        }
        const p1 = panel(80, "Pythia (text)", C.teal, "valley", 0.5, [["depth →", 350]]);
        const p2 = panel(400, "Mamba (text)", C.blue, "soft", 0.5, [["flatter", 350]]);
        const p3 = panel(720, "AIM (vision)", C.purple, "valley", 0.5, [["mid peak", 350]]);
        const sub = [
          TX(g, 80, 380, "Decoder-only LLM: deep valley", { fill: C.dim, "font-size": 13 }),
          TX(g, 400, 380, "State-space: neither extreme", { fill: C.dim, "font-size": 13 }),
          TX(g, 720, 380, "ViT/MAE: monotone ↗", { fill: C.dim, "font-size": 13 })
        ];
        return {
          update: function (t) {
            [p1, p2, p3].forEach(function (p, i) {
              const a = clamp((t - 0.08 - i * 0.2) / 0.3, 0, 1);
              p.setAttribute("stroke-dasharray", (a * 800) + " 1000");
            });
            sub.forEach(function (s, i) { s.setAttribute("opacity", clamp((t - 0.75 - i * 0.05) / 0.1, 0, 1)); });
          }
        };
      }
    },
    {
      caption: "6. Result: mid layers beat the final layer by up to 16%",
      footer: "2–16% average MTEB gains — best layer usually at mid-depth, in every architecture.",
      build: function (g) {
        const rows = [
          ["final layer", 62, C.grey],
          ["mid layer (best)", 100, C.teal]
        ];
        const x0 = 250, y0 = 150, bh = 34, gap = 26, maxW = 420;
        const bars = rows.map(function (r, i) {
          const y = y0 + i * (bh + gap);
          TX(g, x0 - 14, y + 22, r[0], { fill: C.sub, "font-size": 16, "text-anchor": "end" });
          const b = S("rect", { x: x0, y, width: 0, height: bh, rx: 5, fill: r[2] }, g);
          const v = TX(g, x0 + 8, y + 22, "", { fill: "#0e1217", "font-size": 15, "font-weight": 800 });
          return { b, v, r, y };
        });
        const big = TX(g, 480, 330, "+ up to 16%", { fill: C.teal, "font-size": 58, "font-weight": 800, "text-anchor": "middle" });
        const bigSub = TX(g, 480, 364, "average MTEB improvement of the best mid layer over the final layer", { fill: C.sub, "font-size": 16, "text-anchor": "middle" });
        const tips = [
          TX(g, 100, 420, "Takeaway: for embeddings, try mid-depth hidden states before the last layer.", { fill: C.ink, "font-size": 16 }),
          TX(g, 100, 446, "Entropy valley + DiME/curvature make the choice measurable without full evaluation.", { fill: C.dim, "font-size": 14 })
        ];
        return {
          update: function (t) {
            bars.forEach(function (it, i) {
              const a = ease(clamp((t - 0.08 - i * 0.18) / 0.22, 0, 1));
              it.b.setAttribute("width", (it.r[1] / 100) * maxW * a);
              it.v.setAttribute("x", x0 + (it.r[1] / 100) * maxW * a + 16);
              it.v.setAttribute("fill", C.sub);
              it.v.textContent = it.r[1] === 100 ? "100" : String(it.r[1]);
              it.v.setAttribute("opacity", a > 0.1 ? 1 : 0);
            });
            const m = clamp((t - 0.55) / 0.2, 0, 1);
            big.setAttribute("opacity", m);
            bigSub.setAttribute("opacity", m);
            tips.forEach(function (p2, i) { p2.setAttribute("opacity", clamp((t - 0.78 - i * 0.06) / 0.1, 0, 1)); });
          }
        };
      }
    }
  ];
  function makeCounters(parent, defs) { return null; }

  function mount(el) {
    const DUR = 2600, HOLD = 500;
    const root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "10px";
    root.style.fontFamily = "inherit";
    el.appendChild(root);

    const svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img", "aria-label": TITLE }, root);
    svg.style.display = "block";
    TX(svg, 40, 54, TITLE, { fill: C.ink, "font-size": 31, "font-weight": 800 });
    TX(svg, 40, 84, SUB, { fill: C.sub, "font-size": 17 });

    const scenes = steps.map(function (st) {
      const g = S("g", {}, svg);
      const capTx = TX(g, 40, 106, st.caption, { fill: C.teal, "font-size": 19, "font-weight": 700 });
      const api = st.build(g);
      return { g, api, st, capTx };
    });
    S("path", { d: "M40 496 L920 496", stroke: C.line, "stroke-width": 1 }, svg);
    const footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });

    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap";
    root.appendChild(ctl);
    function btn(label, color) {
      const b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#161d26;color:" + color + ";border:1px solid " + color + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer";
      ctl.appendChild(b);
      return b;
    }
    const bPrev = btn("◀ Prev", "#3b82f6");
    const bPlay = btn("Pause", "#2dd4bf");
    const bNext = btn("Next ▶", "#3b82f6");
    const capSpan = document.createElement("span");
    capSpan.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    ctl.appendChild(capSpan);
    const indTx = document.createElement("span");
    indTx.style.cssText = "font-size:14px;color:#66737f";
    ctl.appendChild(indTx);

    let idx = 0, t = 0, playing = true, last = 0, raf = 0;
    const q = new URLSearchParams(location.search);
    if (q.has("step")) { idx = clamp(parseInt(q.get("step"), 10) - 1, 0, steps.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      const sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capSpan.textContent = sc.st.footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      const dt = last ? ts - last : 16;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = 0; render(); });
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();
