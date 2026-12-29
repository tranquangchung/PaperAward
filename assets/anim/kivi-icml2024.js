// KIVI: Tuning-Free Asymmetric 2bit Quantization for KV Cache - Liu et al., ICML 2024
// assets/anim/kivi-icml2024.js
// engine: edm-neurips2022.js (PaperAnim scene contract)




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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


// ---- scene helpers (local) ----
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function bars(g, x0, y0, vals, max, bw, gap, col) {
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    var x = x0 + i * (bw + gap);
    var r = S("rect", { x: x, y: y0, width: bw, height: 0, rx: 3, fill: col(i) }, g);
    out.push({ rect: r, x: x, h: vals[i] / max * 160 });
  }
  return out;
}
function grow(bs, t, y0) {
  for (var i = 0; i < bs.length; i++) {
    var h = bs[i].h * ease(clamp(t * 1.3 - i * 0.06, 0, 1));
    bs[i].rect.setAttribute("height", h.toFixed(1));
    bs[i].rect.setAttribute("y", (y0 - h).toFixed(1));
  }
}

// ---- S1: the KV cache bottleneck ----
step("At batch 512 and context 2048, PaLM-540B's KV cache reaches about 3TB - roughly 3x the model's own parameters.",
  "Scene 1 - the cache, not the weights, is the memory hog", function (svg) {
    var g = S("g", {}, svg);
    var Y0 = 400, TB = 82;
    arrow(g, 120, Y0, 880, Y0, C.dim);
    var wR = S("rect", { x: 230, y: Y0, width: 170, height: 0, rx: 4, fill: C.blue }, g);
    var kR = S("rect", { x: 560, y: Y0, width: 170, height: 0, rx: 4, fill: C.red }, g);
    var wT = TX(g, 315, Y0 - 14, "weights ~1TB (FP16)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    var kT = TX(g, 645, Y0 - 14, "KV cache 3TB", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    var wB = TX(g, 315, Y0 + 26, "540B params", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var kB = TX(g, 645, Y0 + 26, "batch 512 x ctx 2048", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var note = TX(g, 90, 170, "and every decoding step streams it all through the GPU", { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        var e1 = ease(clamp(t * 1.6, 0, 1)), e2 = ease(clamp(t * 1.6 - 0.3, 0, 1));
        var h1 = TB * e1, h2 = 3 * TB * e2;
        wR.setAttribute("height", h1.toFixed(1)); wR.setAttribute("y", (Y0 - h1).toFixed(1));
        kR.setAttribute("height", h2.toFixed(1)); kR.setAttribute("y", (Y0 - h2).toFixed(1));
        wT.setAttribute("y", (Y0 - h1 - 12).toFixed(1));
        kT.setAttribute("y", (Y0 - h2 - 12).toFixed(1));
        wT.setAttribute("opacity", e1 > 0.9 ? 1 : 0);
        kT.setAttribute("opacity", e2 > 0.9 ? 1 : 0);
        note.setAttribute("opacity", t > 0.75 ? 1 : 0);
      }
    };
  });

// ---- S2: outlier channels ----
step("Key caches hide a few channels whose magnitudes are far larger than the rest (red columns); value caches show no such pattern.",
  "Scene 2 - the observation that drives the design (Figure 2)", function (svg) {
    var g = S("g", {}, svg);
    var CW = 26, CH = 24, NX = 12, NY = 7;
    function grid(x0, y0, outlierCols) {
      var cells = [];
      for (var i = 0; i < NY; i++) for (var j = 0; j < NX; j++) {
        var out = outlierCols.indexOf(j) >= 0;
        var col = out ? C.red : "#22303d";
        var r = S("rect", { x: x0 + j * CW, y: y0 + i * CH, width: CW - 3, height: CH - 3, rx: 2, fill: col }, g);
        cells.push({ el: r, out: out, j: j });
      }
      return cells;
    }
    var kc = grid(110, 150, [2, 9]);
    var vc = grid(580, 150, []);
    var l1 = TX(g, 110 + NX * CW / 2, 356, "key cache: a few huge channels", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    var l2 = TX(g, 580 + NX * CW / 2, 356, "value cache: flat, no outliers", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    var n1 = TX(g, 110, 386, "magnitudes, Llama-2-13B & Falcon-7B", { "font-size": 13, fill: C.dim });
    var n2 = TX(g, 580, 386, "same models, same probe", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        var all = kc.concat(vc);
        for (var i = 0; i < all.length; i++) {
          var c = all[i];
          var on = clamp(t * 1.5 - c.j * 0.07, 0, 1);
          var pulse = c.out ? 0.75 + 0.25 * Math.sin(t * 12) : 1;
          c.el.setAttribute("opacity", (on * pulse).toFixed(2));
        }
        l1.setAttribute("opacity", t > 0.6 ? 1 : 0);
        l2.setAttribute("opacity", t > 0.6 ? 1 : 0);
        n1.setAttribute("opacity", t > 0.8 ? 1 : 0);
        n2.setAttribute("opacity", t > 0.8 ? 1 : 0);
      }
    };
  });

// ---- S3: which axis? Table 1 ----
step("At 2 bits the quantization axis decides everything: per-channel keys + per-token values keep CoQA at 63.53, while per-channel values collapse to 2.88.",
  "Scene 3 - the axis experiment (Table 1, Llama-2-13B, CoQA EM)", function (svg) {
    var g = S("g", {}, svg);
    var X0 = 300, Y0 = 140, BH = 34, GAP = 22, W = 520, MX = 70;
    var rows = [
      { lab: "K per-token, V per-token", v: 52.93, col: C.orange },
      { lab: "K per-channel, V per-channel", v: 2.88, col: C.red },
      { lab: "K per-token, V per-channel", v: 2.80, col: C.red },
      { lab: "K per-channel, V per-token", v: 63.53, col: C.teal }
    ];
    var bs = [], labs = [], vals = [];
    for (var i = 0; i < rows.length; i++) {
      var y = Y0 + i * (BH + GAP);
      labs.push(TX(g, X0 - 16, y + BH / 2 + 5, rows[i].lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" }));
      bs.push(S("rect", { x: X0, y: y, width: 0, height: BH, rx: 4, fill: rows[i].col }, g));
      vals.push(TX(g, X0 + 10, y + BH / 2 + 5, "", { "font-size": 14, "font-weight": 700, fill: C.ink }));
    }
    var fx = X0 + 66.37 / MX * W;
    arrow(g, fx, Y0 - 18, fx, Y0 + 4 * (BH + GAP) - GAP + 6, C.dim, "5 4");
    var fl = TX(g, fx, Y0 - 26, "FP16 = 66.37", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var w = rows[i].v / MX * W * ease(clamp(t * 1.4 - i * 0.12, 0, 1));
          bs[i].setAttribute("width", w.toFixed(1));
          vals[i].setAttribute("x", (X0 + w + 10).toFixed(1));
          vals[i].textContent = w > 30 ? rows[i].v.toFixed(2) : "";
        }
        fl.setAttribute("opacity", t > 0.7 ? 1 : 0);
      }
    };
  });
// ---- S4: why per-channel keys work ----
step("One shared scale lets a single huge channel crush every normal one to code 0; a per-channel scale gives each its own range and keeps resolution.",
  "Scene 4 - error containment, the mechanism", function (svg) {
    var g = S("g", {}, svg);
    var vals = [0.5, 0.4, 0.6, 0.35, 0.5, 12.0], MAX = 12.0, H = 130, Y0 = 330, BW = 30, GAP = 16;
    function panelAt(x0, title) {
      TX(g, x0 + 105, 128, title, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      arrow(g, x0 - 10, Y0, x0 + 6 * (BW + GAP) + 6, Y0, C.dim);
      var bs = [];
      for (var i = 0; i < 6; i++) {
        var h = vals[i] / MAX * H;
        var col = vals[i] > 5 ? C.red : C.blue;
        bs.push({ rect: S("rect", { x: x0 + i * (BW + GAP), y: Y0, width: BW, height: 0, rx: 3, fill: col }, g), h: h });
      }
      return bs;
    }
    var A = panelAt(90, "per-token: ONE shared scale");
    var B = panelAt(540, "per-channel: own scale each");
    var brA = S("path", { d: "", stroke: C.orange, "stroke-width": 2, fill: "none" }, g);
    var brB = [];
    for (var i = 0; i < 6; i++) brB.push(S("path", { d: "", stroke: C.teal, "stroke-width": 2, fill: "none" }, g));
    var codesA = [], codesB = [];
    for (var i = 0; i < 6; i++) {
      codesA.push(TX(g, 90 + i * (BW + GAP) + BW / 2, Y0 + 24, "", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" }));
      codesB.push(TX(g, 540 + i * (BW + GAP) + BW / 2, Y0 + 24, "", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
    }
    var nA = TX(g, 90, 392, "normal channels round to 0 - resolution lost", { "font-size": 13, fill: C.dim });
    var nB = TX(g, 540, 392, "each channel quantized over its own min/max", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.5, 0, 1));
        for (var i = 0; i < 6; i++) {
          var ha = A[i].h * e, hb = B[i].h * e;
          A[i].rect.setAttribute("height", ha.toFixed(1)); A[i].rect.setAttribute("y", (Y0 - ha).toFixed(1));
          B[i].rect.setAttribute("height", hb.toFixed(1)); B[i].rect.setAttribute("y", (Y0 - hb).toFixed(1));
        }
        var xa = 80, ya = Y0 - H * e - 10;
        brA.setAttribute("d", "M " + xa + " " + (ya + 6) + " L " + xa + " " + ya + " L 440 " + ya + " L 440 " + (ya + 6));
        for (var i = 0; i < 6; i++) {
          var x = 530 + i * (BW + GAP), y = Y0 - B[i].h * e - 10;
          brB[i].setAttribute("d", "M " + x + " " + (y + 6) + " L " + x + " " + y + " L " + (x + BW) + " " + y + " L " + (x + BW) + " " + (y + 6));
        }
        var show = t > 0.55 ? 1 : 0;
        for (var i = 0; i < 6; i++) {
          codesA[i].textContent = vals[i] > 5 ? "3" : (show ? "0" : "");
          codesB[i].textContent = show ? "3" : "";
        }
        brA.setAttribute("opacity", show);
        for (var i = 0; i < 6; i++) brB[i].setAttribute("opacity", show);
        nA.setAttribute("opacity", t > 0.75 ? 1 : 0);
        nB.setAttribute("opacity", t > 0.75 ? 1 : 0);
      }
    };
  });

// ---- S5: streaming with the FP16 residual window ----
step("New tokens cannot wait for a 32-token block, so the newest 128 tokens stay FP16 while old keys sit in per-channel 2-bit blocks.",
  "Scene 5 - asymmetric streaming (R = 128, G = 32)", function (svg) {
    var g = S("g", {}, svg);
    var CW = 52, CH = 64, N = 13, X0 = 80, Y0 = 210, R = 4;
    var store = panel(g, 300, 330, 300, 56, C.purple);
    TX(g, 450, 364, "2-bit store: blocks of G = 32 tokens", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
    var cells = [];
    for (var i = 0; i < N; i++) {
      var recent = i >= N - R;
      var col = recent ? C.teal : C.purple;
      var r = S("rect", { x: X0 + i * CW, y: Y0, width: CW - 6, height: CH, rx: 5, fill: C.bg, stroke: col, "stroke-width": 2 }, g);
      var t1 = TX(g, X0 + i * CW + (CW - 6) / 2, Y0 + 28, recent ? "FP16" : "2bit", { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle" });
      var t2 = TX(g, X0 + i * CW + (CW - 6) / 2, Y0 + 48, recent ? "window" : "K-V", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      cells.push([r, t1, t2]);
    }
    var nb = panel(g, 640, 110, 200, 48, C.blue);
    TX(g, 740, 140, "new token t_K, t_V", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
    var dot1 = dot(g, 0, 0, 6, C.blue);
    var dot2 = dot(g, 0, 0, 6, C.purple);
    var a1 = arrow(g, 640, 160, X0 + (N - 1) * CW + 20, Y0 - 6, C.blue);
    var a2 = arrow(g, X0 + (N - R) * CW, Y0 + CH + 4, 420, 326, C.purple);
    var n1 = TX(g, 80, 160, "sliding residual window: newest 128 tokens exact", { "font-size": 14, fill: C.teal });
    var n2 = TX(g, 80, 310, "oldest full block graduates to the 2-bit store", { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        var p = (t * 2) % 1, q = (t * 2 + 0.5) % 1;
        dot1.setAttribute("cx", (640 - p * (640 - X0 - (N - 1) * CW)).toFixed(1));
        dot1.setAttribute("cy", (150 + p * (Y0 - 156)).toFixed(1));
        dot1.setAttribute("opacity", t < 0.9 ? 1 : 0);
        dot2.setAttribute("cx", (X0 + (N - R) * CW + q * (420 - X0 - (N - R) * CW)).toFixed(1));
        dot2.setAttribute("cy", (Y0 + CH + q * (326 - Y0 - CH)).toFixed(1));
        dot2.setAttribute("opacity", t < 0.9 ? 1 : 0);
        for (var i = 0; i < cells.length; i++) {
          var on = clamp(t * 1.6 - i * 0.05, 0, 1);
          for (var k = 0; k < 3; k++) cells[i][k].setAttribute("opacity", on);
        }
        n1.setAttribute("opacity", t > 0.3 ? 1 : 0);
        n2.setAttribute("opacity", t > 0.6 ? 1 : 0);
      }
    };
  });

// ---- S6: headline result ----
step("2-bit KIVI cuts peak memory 2.6x, which buys up to 4x larger batches and 2.35x-3.47x higher throughput on one A100-80GB.",
  "Scene 6 - the payoff (Figure 5, Llama-2-7B, ShareGPT workloads)", function (svg) {
    var g = S("g", {}, svg);
    var defs = [
      { x: 190, c: C.teal, lab: "less peak memory" },
      { x: 480, c: C.blue, lab: "larger batches" },
      { x: 770, c: C.orange, lab: "throughput" }
    ];
    var targets = [2.6, 4.0, 3.47];
    var nums = [], subs = [], i;
    for (i = 0; i < 3; i++) {
      nums.push(TX(g, defs[i].x, 250, "0x", { "font-size": 64, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle" }));
      subs.push(TX(g, defs[i].x, 292, defs[i].lab, { "font-size": 16, fill: C.sub, "text-anchor": "middle" }));
    }
    var note = TX(g, 480, 352, "quality nearly intact: Llama-2-13B CoQA 66.23 vs 66.37 in FP16", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var note2 = TX(g, 480, 382, "keys per-channel, values per-token, newest 128 tokens in FP16", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (t) {
        for (var i = 0; i < 3; i++) {
          var e = ease(clamp(t * 1.6 - i * 0.18, 0, 1));
          nums[i].textContent = String(parseFloat((targets[i] * e).toFixed(2))) + "\u00d7";
          subs[i].setAttribute("opacity", e > 0.8 ? 1 : 0);
        }
        note.setAttribute("opacity", t > 0.7 ? 1 : 0);
        note2.setAttribute("opacity", t > 0.8 ? 1 : 0);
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
    TX(svg, 40, 54, "KIVI: 2BIT KV CACHE QUANTIZATION", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Per-channel keys, per-token values, FP16 recent window (ICML 2024, Liu et al.)", { fill: C.sub, "font-size": 16 });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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