/* Chameleon (arXiv 2405.09818) — animated explainer */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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
  function ramp(t, a, sp) { return ease((t - a) * (sp || 4)); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 30, title, { "font-size": 15, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function hbar(parent, x, y, w, label, value, max, color) {
    var grp = S("g", {}, parent);
    TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 14, value.toFixed(2), { "font-size": 14, "font-weight": 700, fill: color });
    return {
      g: grp,
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / max));
        vt.textContent = v.toFixed(2);
      }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
/* ---- 1. one stream, one softmax ---- */
step("A 512×512 image becomes 1024 codes; text becomes BPE tokens — same alphabet.",
     "Both live in one 65,536-entry vocabulary: one embedding table, one softmax.",
     function (g) {
       /* image card */
       var ci = card(g, 40, 120, 420, 210, "IMAGE", C.blue);
       S("rect", { x: 64, y: 165, width: 100, height: 100, rx: 8, fill: "rgba(90,167,240,0.22)", stroke: C.blue }, ci);
       TX(ci, 114, 220, "512×512", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
       arrow(ci, 178, 215, 228, 215, C.blue);
       TX(ci, 240, 200, "VQ tokenizer", { "font-size": 15, "font-weight": 700, fill: C.ink });
       TX(ci, 240, 222, "codebook: 8192 codes", { "font-size": 13, fill: C.sub });
       TX(ci, 240, 242, "→ 1024 discrete codes", { "font-size": 13, fill: C.blue });
       var codes = [];
       for (var i = 0; i < 14; i++) {
         codes.push(S("rect", { x: 64 + i * 20, y: 285, width: 14, height: 14, rx: 3, fill: C.blue, opacity: 0 }, ci));
       }
       TX(ci, 356, 297, "…", { "font-size": 16, fill: C.sub });

       /* text card */
       var ct = card(g, 500, 120, 420, 210, "TEXT", C.teal);
       var words = [["a", 36], ["red", 48], ["cube", 58], ["on", 40], ["table", 64]];
       var toks = [], wx = 524;
       words.forEach(function (wd) {
         var r = S("rect", { x: wx, y: 172, width: wd[1], height: 34, rx: 8, fill: "rgba(45,212,167,0.18)", stroke: C.teal, opacity: 0 }, ct);
         TX(ct, wx + wd[1] / 2, 194, wd[0], { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
         toks.push(r);
         wx += wd[1] + 12;
       });
       TX(ct, 524, 250, "BPE tokens from the mixed-data vocab", { "font-size": 13, fill: C.sub });
       TX(ct, 524, 274, "…and the 8192 image codes are ids in", { "font-size": 13, fill: C.sub });
       TX(ct, 524, 294, "the very same 65,536-entry table.", { "font-size": 13, fill: C.sub });

       /* bottom strip */
       var cs = card(g, 40, 360, 880, 120, "ONE SEQUENCE · ONE SOFTMAX", C.ink);
       var seq = [["t", 46, C.teal], ["t", 46, C.teal], ["img", 110, C.blue], ["t", 58, C.teal], ["img", 110, C.blue], ["t", 70, C.teal]];
       var strip = [], sx = 70;
       seq.forEach(function (s0) {
         var r = S("rect", { x: sx, y: 400, width: s0[1], height: 28, rx: 6, fill: s0[2] === C.teal ? "rgba(45,212,167,0.25)" : "rgba(90,167,240,0.3)", stroke: s0[2], opacity: 0 }, cs);
         strip.push(r);
         sx += s0[1] + 12;
       });
       TX(cs, sx + 6, 419, "…", { "font-size": 16, fill: C.sub });
       TX(cs, 70, 456, "green = BPE text tokens · blue = image codes · the model predicts both from one distribution", { "font-size": 14, fill: C.sub });

       return {
         update: function (t) {
           ci.setAttribute("opacity", ramp(t, 0, 4));
           ct.setAttribute("opacity", ramp(t, 0.08, 4));
           cs.setAttribute("opacity", ramp(t, 0.4, 4));
           codes.forEach(function (r, i) { r.setAttribute("opacity", ramp(t, 0.18 + i * 0.02, 6)); });
           toks.forEach(function (r, i) { r.setAttribute("opacity", ramp(t, 0.14 + i * 0.04, 6)); });
           strip.forEach(function (r, i) { r.setAttribute("opacity", ramp(t, 0.48 + i * 0.04, 5)); });
         }
       };
     });

/* ---- 2. the norm war ---- */
step("Left alone, the shared softmax diverges — the modalities fight over activations.",
     "QK-Norm alone saves the 7B run; the 34B also needs norm re-ordering and z-loss.",
     function (g) {
       var rnd = mulberry32(7);
       var panel = card(g, 40, 120, 880, 340, "TRAINING STABILITY · SHARED SOFTMAX", C.orange);
       S("line", { x1: 100, y1: 415, x2: 880, y2: 415, stroke: C.line }, panel);
       S("line", { x1: 100, y1: 165, x2: 100, y2: 415, stroke: C.line }, panel);
       TX(panel, 66, 175, "loss", { "font-size": 13, fill: C.dim });
       TX(panel, 740, 438, "training progress →", { "font-size": 13, fill: C.dim });

       var N = 60, ptsT = [], ptsR = [];
       for (var i = 0; i < N; i++) {
         var x = 100 + i * (780 / (N - 1));
         var base = 400 - 135 * (i / (N - 1)) + (rnd() - 0.5) * 12;
         base = Math.max(240, base);
         ptsT.push(x.toFixed(1) + "," + base.toFixed(1));
         var yr;
         if (i < 12) { yr = base; }
         else { var u = (i - 12) / (N - 13); yr = base - 250 * u * u; }
         ptsR.push(x.toFixed(1) + "," + Math.max(170, yr).toFixed(1));
       }
       /* divergence marker at ~20% */
       var dx = 100 + 12 * (780 / (N - 1));
       S("line", { x1: dx, y1: 175, x2: dx, y2: 415, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, panel);
       TX(panel, dx + 8, 195, "7B diverges ~20% in", { "font-size": 13, fill: C.orange });

       var pT = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 2.5 }, panel);
       var pR = S("polyline", { fill: "none", stroke: C.red, "stroke-width": 2.5 }, panel);

       /* legend */
       S("line", { x1: 560, y1: 352, x2: 596, y2: 352, stroke: C.red, "stroke-width": 2.5 }, panel);
       TX(panel, 604, 357, "no QK-Norm: loss explodes", { "font-size": 13, fill: C.sub });
       S("line", { x1: 560, y1: 380, x2: 596, y2: 380, stroke: C.teal, "stroke-width": 2.5 }, panel);
       TX(panel, 604, 385, "+ QK-Norm: stays finite", { "font-size": 13, fill: C.sub });

       return {
         update: function (t) {
           var n = Math.max(2, Math.floor(clamp(t, 0, 1) * N));
           pT.setAttribute("points", ptsT.slice(0, n).join(" "));
           pR.setAttribute("points", ptsR.slice(0, n).join(" "));
         }
       };
     });

/* ---- 3. stability kit ---- */
step("Three cheap knobs tame the shared softmax: QK-Norm, z-loss, norm re-ordering.",
     "7B: QK-Norm + dropout 0.1 · 34B adds norm re-ordering and z-loss.",
     function (g) {
       var cards = [], i;
       var defs = [
         { x: 40, accent: C.teal, title: "QK-NORM", lines: [
             ["q = LN(W_q · x)", 15, C.ink, 700],
             ["k = LN(W_k · x)", 15, C.ink, 700],
             ["", 12, C.sub, 400],
             ["LayerNorm on queries and", 13, C.sub, 400],
             ["keys caps attention scores,", 13, C.sub, 400],
             ["the #1 source of blow-ups.", 13, C.sub, 400],
             ["", 12, C.sub, 400],
             ["7B without it: diverges", 13, C.red, 400],
             ["~20% into the epoch.", 13, C.red, 400]]},
         { x: 340, accent: C.orange, title: "Z-LOSS", lines: [
             ["penalize (log Z)²", 15, C.ink, 700],
             ["", 12, C.sub, 400],
             ["Z = sum of exp(logits);", 13, C.sub, 400],
             ["a small penalty keeps logits", 13, C.sub, 400],
             ["inside the bf16 range,", 13, C.sub, 400],
             ["where softmax overflows.", 13, C.sub, 400],
             ["", 12, C.sub, 400],
             ["Used at both 7B and 34B,", 13, C.sub, 400],
             ["alongside dropout 0.1 at 7B.", 13, C.sub, 400]]},
         { x: 640, accent: C.blue, title: "NORM RE-ORDERING", lines: [
             ["h = x + attn_norm(attn(x))", 15, C.ink, 700],
             ["", 12, C.sub, 400],
             ["34B moves every norm AFTER", 13, C.sub, 400],
             ["its sublayer (post-norm),", 13, C.sub, 400],
             ["so activations stay small", 13, C.sub, 400],
             ["while the residual stream", 13, C.sub, 400],
             ["grows 8x wider.", 13, C.sub, 400],
             ["", 12, C.sub, 400],
             ["Without it, 34B overflows.", 13, C.red, 400]]}
       ];
       for (i = 0; i < defs.length; i++) {
         var d = defs[i];
         var cg = card(g, d.x, 130, 280, 300, d.title, d.accent);
         for (var j = 0; j < d.lines.length; j++) {
           var ln = d.lines[j];
           if (ln[0]) TX(cg, d.x + 20, 172 + j * 27, ln[0], { "font-size": ln[1], fill: ln[2], "font-weight": ln[3] });
         }
         cards.push(cg);
       }
       TX(g, 480, 468, "All three knobs target one failure: two modalities fighting over one softmax.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
       return {
         update: function (t) {
           for (var k = 0; k < cards.length; k++) cards[k].setAttribute("opacity", ramp(t, 0.05 + k * 0.2, 4));
         }
       };
     });

/* ---- 4. headline results ---- */
step("One early-fusion model competes with text-only and vision-only rivals.",
     "34B: MMLU 65.8, GSM8K 61.4 — and it wins human preference on mixed input.",
     function (g) {
       var panel = card(g, 40, 110, 880, 330, "CHAMELEON-34B · HEADLINE NUMBERS", C.teal);
       var bars = [];
       bars.push(hbar(panel, 70, 185, 400, "MMLU (5-shot)", 65.8, 100, C.teal));
       bars.push(hbar(panel, 70, 240, 400, "Llama-2-70B MMLU", 68.9, 100, C.grey));
       bars.push(hbar(panel, 70, 295, 400, "COCO CIDEr (2-shot)", 120.2, 150, C.teal));
       bars.push(hbar(panel, 70, 350, 400, "human win rate vs Gemini-Pro", 60.4, 100, C.teal));
       var notes = [
         TX(panel, 566, 199, "text-only rival still ahead", { "font-size": 13, fill: C.sub }),
         TX(panel, 566, 254, "but Chameleon wins GSM8K: 61.4 vs 56.8", { "font-size": 13, fill: C.sub }),
         TX(panel, 566, 309, "best open pre-trained · 140.8 after SFT", { "font-size": 13, fill: C.sub }),
         TX(panel, 566, 364, "51.6% vs GPT-4V · 1,048 prompts", { "font-size": 13, fill: C.sub })
       ];
       TX(panel, 480, 418, "one softmax for words and image codes", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
       return {
         update: function (t) {
           for (var i = 0; i < bars.length; i++) bars[i].__set(ramp(t, 0.08 + i * 0.14, 4));
           for (var k = 0; k < notes.length; k++) notes[k].setAttribute("opacity", ramp(t, 0.25 + k * 0.12, 4));
         }
       };
     });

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
    TX(svg, 40, 54, "Chameleon: images as tokens in one softmax", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One transformer for text, code and images · 65,536 shared ids · Meta AI 2024", { "font-size": 16, fill: C.sub });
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