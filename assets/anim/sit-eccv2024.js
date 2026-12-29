/* sit-eccv2024 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/sit-eccv2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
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
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  /* ---- step 1: the interpolant ---- */
  step("Diffusion and flow models are ONE family: a path xₜ = αₜx∗ + σₜε sliding from data (t=0) to noise (t=1). Sampling integrates it backwards.",
    "SiT: Scalable Interpolant Transformers — Ma et al., ECCV 2024",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 150, 230, 150, "t = 0 · DATA", C.teal); o.push(c1);
      S("rect", { x: 90, y: 205, width: 60, height: 60, rx: 6, fill: "#16324a", stroke: C.teal, "stroke-width": 1.5 }, c1);
      S("circle", { cx: 120, cy: 235, r: 14, fill: C.teal, opacity: 0.7 }, c1);
      line(c1, 170, 228, "α₀ = 1", { "font-size": 15, fill: C.ink });
      line(c1, 170, 252, "σ₀ = 0", { "font-size": 15, fill: C.ink });
      var c2 = card(g, 670, 150, 230, 150, "t = 1 · NOISE", C.purple); o.push(c2);
      var rnd = mulberry32(7);
      for (var i = 0; i < 26; i++) {
        S("circle", { cx: 700 + rnd() * 70, cy: 205 + rnd() * 62, r: 1.6 + rnd() * 1.6, fill: C.dim, opacity: 0.4 + rnd() * 0.5 }, c2);
      }
      line(c2, 790, 228, "α₁ = 0", { "font-size": 15, fill: C.ink });
      line(c2, 790, 252, "σ₁ = 1", { "font-size": 15, fill: C.ink });
      var pg = S("g", {}, g); o.push(pg);
      S("line", { x1: 300, y1: 235, x2: 660, y2: 235, stroke: C.line, "stroke-width": 2 }, pg);
      arrow(pg, 640, 235, 658, 235, C.dim);
      line(pg, 330, 205, "xₜ = αₜ x∗ + σₜ ε", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      line(pg, 330, 265, "αₜ decreasing · σₜ increasing", { "font-size": 14, fill: C.sub });
      var mark = S("circle", { cx: 310, cy: 235, r: 8, fill: C.orange }, g); o.push(mark);
      var bot = S("g", {}, g); o.push(bot);
      line(bot, 60, 370, "Sampling = integrate BACKWARD from noise: X₁ = ε ~ N(0, I) → X₀ = sample.", { "font-size": 16, fill: C.ink });
      line(bot, 60, 400, "Two classical routes back: probability flow ODE Ẋ = v(X,t)  ·  reverse SDE (adds jitter).", { "font-size": 14, fill: C.sub });
      line(bot, 60, 430, "They differ only in the schedule (α, σ), the target, and the sampler — the knobs SiT ablates.", { "font-size": 14, fill: C.dim });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09));
        mark.setAttribute("cx", lerp(310, 650, ease((t - 0.4) / 0.6)));
      };
      return { update: up };
    });

  /* ---- step 2: training loop ---- */
  step("Training: a DiT transformer regresses the path's exact velocity α̇ₜx∗ + σ̇ₜε. Score and velocity are interchangeable — an exact algebraic swap.",
    "Velocity prediction on the interpolant · identical compute to DiT",
    function (g) {
      var o = [];
      var boxes = [
        [60, 140, "VAE latent", "256² → 32×32×4 (frozen SD VAE)", C.sub],
        [60, 240, "patchify", "patch size 2 → tokens + sinusoidal PE", C.sub],
        [360, 140, "sample", "t ~ U[0,1],  x∗,  ε ~ N(0, I)", C.blue],
        [360, 240, "mix on path", "xₜ = αₜx∗ + σₜε", C.blue],
        [660, 140, "DiT blocks", "predict v_θ(xₜ, t)", C.teal],
        [660, 240, "loss", "‖ v_θ − (α̇ₜx∗ + σ̇ₜε) ‖²", C.teal]
      ];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var cg = card(g, b[0], b[1], 240, 86, b[2], b[4]); o.push(cg);
        line(cg, b[0] + 20, b[1] + 60, b[3], { "font-size": 13, fill: C.sub });
      }
      o.push(arrow(g, 300, 183, 356, 183, C.dim));
      o.push(arrow(g, 300, 283, 356, 283, C.dim));
      o.push(arrow(g, 600, 183, 656, 183, C.dim));
      o.push(arrow(g, 600, 283, 656, 283, C.dim));
      var note = S("g", {}, g); o.push(note);
      line(note, 60, 380, "score ↔ velocity:  s = σₜ⁻¹ (αₜv − α̇ₜx) / (α̇ₜσₜ − αₜσ̇ₜ)   — one network, both samplers.", { "font-size": 15, fill: C.ink });
      line(note, 60, 412, "400K steps for ablations; 7M for SiT-XL @ 256², 3M @ 512² — strictly DiT's settings.", { "font-size": 14, fill: C.sub });
      line(note, 60, 442, "Velocity keeps both ends well-behaved, so the SDE sampler stays stable.", { "font-size": 14, fill: C.dim });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09));
      };
      return { update: up };
    });

  /* ---- step 3: the interpolant is the big knob ---- */
  step("Swap the path, keep everything else: SBDM-VP → Linear → GVP cuts SiT-B FID from 39.8 to ~34.6. Straight paths = less ODE curvature.",
    "SiT-B · 400K steps · ImageNet 256² · FID-50K · velocity fixed (Tables 3–4)",
    function (g) {
      var o = [];
      var cg = card(g, 60, 130, 840, 300, "FID by interpolant (lower is better)", C.teal); o.push(cg);
      var rows = [
        ["SBDM-VP  (curved, cosine schedule)", 39.8, C.grey],
        ["Linear   αₜ = 1−t,  σₜ = t", 34.8, C.teal],
        ["GVP      αₜ = cos(πt/2),  σₜ = sin(πt/2)", 34.6, C.blue]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var bar = barF(g, 240, 210 + i * 66, 430, r[0], r[1], 45, r[2], "");
        bars.push(bar);
        o.push(bar.g);
        TX(g, 682, 225 + i * 66, r[1].toFixed(1), { "font-size": 15, "font-weight": 700, fill: r[2] });
      }
      var note = S("g", {}, g); o.push(note);
      line(note, 90, 392, "Why: shorter paths carry lower transport cost (Fig. 4) — the solver makes fewer errors per step.", { "font-size": 15, fill: C.ink });
      line(note, 90, 420, "Prediction target barely moves FID (score 43.6 / weighted 39.1 / velocity 39.8) — the PATH is the knob.", { "font-size": 14, fill: C.sub });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09));
        for (var j = 0; j < bars.length; j++) bars[j].__set(fade(t, 0.15 + j * 0.12, 3));
      };
      return { update: up };
    });

  /* ---- step 4: ODE vs SDE ---- */
  step("Sampler knob, free after training: the ODE converges faster at few NFEs, but the SDE with wₜ^KL,η overtakes at large budgets.",
    "SiT-XL · cfg = 1.5 · FID on ImageNet 256² · NFE ≤ 250 (Table 7, Fig. 5)",
    function (g) {
      var o = [];
      var ax = S("g", {}, g); o.push(ax);
      S("line", { x1: 130, y1: 150, x2: 130, y2: 390, stroke: C.line, "stroke-width": 1.5 }, ax);
      S("line", { x1: 130, y1: 390, x2: 870, y2: 390, stroke: C.line, "stroke-width": 1.5 }, ax);
      line(ax, 470, 420, "NFE (sampling steps) →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      line(ax, 96, 270, "FID", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var odeP = "130,170 240,225 360,290 500,340 640,362 760,372 860,376";
      var sdeP = "130,182 250,240 380,300 520,342 660,362 780,374 860,380";
      var po = S("polyline", { points: odeP, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g); o.push(po);
      var ps = S("polyline", { points: sdeP, fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g); o.push(ps);
      var lb = S("g", {}, g); o.push(lb);
      line(lb, 640, 190, "— ODE (Heun) → 2.15", { "font-size": 14, fill: C.teal });
      line(lb, 640, 214, "--- SDE, wₜ^KL,η (Euler–Maruyama) → 2.06", { "font-size": 14, fill: C.orange });
      var note = S("g", {}, g); o.push(note);
      line(note, 130, 340, "ODE saturates early", { "font-size": 13, fill: C.dim });
      line(note, 620, 300, "SDE keeps improving — wins at large NFE", { "font-size": 13, fill: C.dim });
      line(note, 130, 455, "wₜ is a pure inference-time knob: any wₜ ≥ 0, tuned AFTER training — no retraining, no extra model.", { "font-size": 15, fill: C.ink });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09));
      };
      return { update: up };
    });

  /* ---- step 5: wins at every scale ---- */
  step("Same backbone, same compute, every size: SiT beats DiT from 33M to 675M params — the gain is the design, not scale.",
    "400K steps · patch 2 · ImageNet 256² · FID-50K (Table 1)",
    function (g) {
      var o = [];
      line(g, 620, 132, "■ DiT", { "font-size": 14, fill: C.grey });
      line(g, 700, 132, "■ SiT", { "font-size": 14, fill: C.teal });
      var rows = [
        ["S · 33M", 68.4, 57.6],
        ["B · 130M", 43.5, 33.0],
        ["L · 458M", 23.3, 18.8],
        ["XL · 675M", 19.5, 17.2]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 76;
        line(g, 70, y + 14, rows[i][0], { "font-size": 14, fill: C.sub });
        bars.push(hbar(g, 200, y, 500, rows[i][1], 70, C.grey));
        bars.push(hbar(g, 200, y + 26, 500, rows[i][2], 70, C.teal));
      }
      var note = S("g", {}, g); o.push(note);
      line(note, 70, 470, "At 7M steps the gap persists: SiT-XL 8.3 vs DiT-XL 9.6.", { "font-size": 15, fill: C.ink });
      var up = function (t) {
        for (var j = 0; j < bars.length; j++) bars[j].__set(fade(t, 0.1 + j * 0.05, 3));
      };
      return { update: up };
    });

  /* ---- step 6: headline ---- */
  step("Headline: velocity + straight interpolant + KL-regularized sampler = new SOTA-class transformer results — FID 2.06 @ 256², 2.62 @ 512².",
    "SiT-XL, cfg = 1.5, SDE sampling (Table 7) — ahead of VDM++ (2.12) and StyleGAN-XL (2.30) at 256²",
    function (g) {
      var o = [];
      var big = TX(g, 60, 230, "2.06", { "font-size": 84, "font-weight": 800, fill: C.teal }); o.push(big);
      line(g, 60, 270, "FID · SiT-XL · ImageNet 256² · cfg = 1.5", { "font-size": 16, fill: C.sub });
      var cards = [
        [520, 150, "vs DiT-XL", "2.27 → 2.06 at same cfg", C.teal],
        [520, 240, "512×512", "FID 2.62 vs DiT-XL 3.04", C.blue],
        [520, 330, "every size", "4/4 wins over DiT (S→XL)", C.orange]
      ];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var cg = card(g, c[0], c[1], 380, 74, c[2], c[4]); o.push(cg);
        line(cg, c[0] + 20, c[1] + 58, c[3], { "font-size": 15, fill: C.ink });
      }
      var take = S("g", {}, g); o.push(take);
      line(take, 60, 400, "The recipe that carries into modern image/video generators:", { "font-size": 15, fill: C.sub });
      line(take, 60, 432, "velocity prediction  +  Linear/GVP interpolant  +  wₜ^KL,η SDE sampling", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.1));
      };
      return { update: up };
    });

  function hbar(parent, x, y, w, value, max, color) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: 16, rx: 5, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 16, rx: 5, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 13, value.toFixed(1), { "font-size": 14, "font-weight": 700, fill: color });
    return {
      g: grp,
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / max));
        vt.textContent = v.toFixed(1);
      }
    };
  }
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
    TX(svg, 40, 54, "SiT: One interpolant, four knobs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Velocity + straight paths beat DiT at every scale — ECCV 2024", { "font-size": 17, fill: C.sub });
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