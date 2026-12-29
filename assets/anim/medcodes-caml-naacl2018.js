/* CAML: CODE-SPECIFIC ATTENTION FOR MEDICAL CODING - animation.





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


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function mixCol(a, b, v) {
    var A = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
    var B = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
    var o = "#";
    for (var k = 0; k < 3; k++) o += ("0" + Math.round(A[k] + (B[k] - A[k]) * v).toString(16)).slice(-2);
    return o;
  }

  /* ---------- scene 1: the task ---------- */
  step("A hospital note in, thousands of codes out - and one vector is not enough.",
    "MIMIC-III: 47,724 discharge summaries, 8,922 ICD-9 codes, mean 15.9 labels per note.", function (g) {
    var nb = box(g, 40, 100, 330, 250, C.line);
    txt(g, 58, 126, "DISCHARGE SUMMARY", { "font-size": 13, fill: C.sub, "font-weight": 700 });
    var note = ["Patient admitted with CHF...", "echo: severe mitral", "regurgitation, moderate to",
      "severe. BP on arrival", "180/110. Discharged on", "lisinopril 20 mg..."];
    for (var i = 0; i < note.length; i++)
      txt(g, 58, 156 + i * 26, note[i], { "font-size": 14, fill: i === 1 || i === 2 ? C.teal : C.ink,
        "font-weight": i === 1 || i === 2 ? 700 : 400 });
    arrow(g, 380, 225, 470, 225, C.sub);
    var qb = box(g, 480, 130, 440, 190, C.orange);
    txt(g, 500, 158, "THE QUESTION", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    txt(g, 500, 190, "Predict up to 8,922 ICD-9 codes from free text.", { "font-size": 15, fill: C.ink });
    txt(g, 500, 218, "A max-pooling CNN reads ONE summary vector", { "font-size": 14.5, fill: C.sub });
    txt(g, 500, 242, "for every code - rare evidence drowns in frequent text.", { "font-size": 14.5, fill: C.sub });
    txt(g, 500, 276, "Give every code its own highlighter.", { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    var st = txt(g, 60, 420, "15.9 labels per note, and 8,922 ways to be wrong - this paper makes per-label attention do it.",
      { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var st2 = txt(g, 60, 452, "CAML wins every metric on MIMIC-III full: P@8 0.709 vs 0.581 for a tuned CNN.",
      { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      O(nb, F(t, 0.02, 0.14)); O(qb, F(t, 0.2, 0.34));
      O(st, F(t, 0.55, 0.7)); O(st2, F(t, 0.65, 0.8));
    } };
  });

  /* ---------- scene 2: convolutional findings ---------- */
  step("Step 1-2: one convolution layer turns the note into a grid of findings.",
    "Window k = 10 slides over 100-dim embeddings; 50 filters emit H of shape 50 x N.", function (g) {
    var words = ["no", "mitral", "valve", "prolapse", "moderate", "to", "severe", "mitral", "regurgitation", "..."];
    var x0 = 40, cw = 78, y0 = 120;
    for (var i = 0; i < words.length; i++)
      txt(g, x0 + i * cw + 6, y0 + 18, words[i], { "font-size": 12.5, fill: C.ink });
    var win = box(g, x0, y0 - 4, cw * 10 + 4, 34, C.teal, "rgba(45,212,167,0.10)");
    txt(g, x0, y0 + 56, "one window = one k-gram finding (a clinical phrase)", { "font-size": 12.5, fill: C.sub });
    var gx = 620, gy = 205, cell = 26, rows = 5, cols = 10;
    txt(g, gx, gy - 14, "H  (50 findings x N positions, shown 5 x 10)", { "font-size": 13, fill: C.sub });
    var gr = [];
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++) {
        var v = ((r * 7 + c * 13) % 10) / 10;
        gr.push(S("rect", { x: gx + c * cell, y: gy + r * cell, width: cell - 3, height: cell - 3,
          rx: 3, fill: mixCol("#141b23", "#2dd4a7", Math.pow(v, 1.4)) }, g));
      }
    var note1 = txt(g, 620, 356, "each column is 'what this spot says';", { "font-size": 13, fill: C.sub });
    var note2 = txt(g, 620, 378, "each row is one detector's opinion everywhere.", { "font-size": 13, fill: C.sub });
    var ban = txt(g, 60, 420, "Baseline: max over N collapses H into ONE shared vector v for all 8,922 codes.",
      { "font-size": 15, fill: C.red, "font-weight": 700 });
    var ban2 = txt(g, 60, 452, "CAML's fix: never pool once - let each code score positions itself (next scene).",
      { "font-size": 14.5, fill: C.teal });
    return { update: function (t) {
      win.setAttribute("x", x0 + 340 * F(t, 0.15, 0.75));
      for (var k = 0; k < gr.length; k++) O(gr[k], F(t, 0.5 + (k % 10) * 0.015, 0.6 + (k % 10) * 0.015));
      O(note1, F(t, 0.6, 0.7)); O(note2, F(t, 0.65, 0.75));
      O(ban, F(t, 0.35, 0.5)); O(ban2, F(t, 0.6, 0.75));
    } };
  });

  /* ---------- scene 3: per-label attention vs max-pool ---------- */
  step("Step 3-4: the core trick - one attention distribution per code over the same findings.",
    "alpha_l = SoftMax(H^T u_l); evidence v_l = sum_n alpha_l,n * h_n.", function (g) {
    txt(g, 40, 110, "MAX-POOL (the baseline)", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    var mb = box(g, 40, 122, 420, 150, C.red);
    txt(g, 58, 152, "one shared v for every code:", { "font-size": 13.5, fill: C.sub });
    txt(g, 58, 182, "v_j = max_n h_n,j", { "font-size": 15, fill: C.ink });
    txt(g, 58, 216, "frequent text wins: heart words saturate v,", { "font-size": 13.5, fill: C.sub });
    txt(g, 58, 238, "hypertension evidence is outvoted. Micro-F1 0.419.", { "font-size": 13.5, fill: C.sub });
    txt(g, 500, 110, "PER-LABEL ATTENTION (CAML)", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    var ab = box(g, 500, 122, 420, 150, C.teal);
    txt(g, 518, 152, "alpha_l = SoftMax(H^T u_l)   one per code", { "font-size": 14.5, fill: C.ink });
    txt(g, 518, 180, "v_l = sum_n alpha_l,n * h_n", { "font-size": 14.5, fill: C.ink });
    txt(g, 518, 214, "two codes, two highlighters, one shared H:", { "font-size": 13.5, fill: C.sub });
    txt(g, 518, 240, "428.20 heart failure -> mitral regurgitation", { "font-size": 13.5, fill: C.teal });
    txt(g, 518, 262, "401.9 hypertension  -> BP 180/110", { "font-size": 13.5, fill: C.orange });
    var nb = box(g, 40, 300, 880, 90, C.line);
    var line1 = ["no", "mitral", "valve", "prolapse", "moderate", "to", "severe", "mitral", "regurgitation", "..."];
    var wl = 76, lx = 56, ly = 330;
    for (var i = 0; i < line1.length; i++) {
      var hl = i <= 8;
      txt(g, lx + i * wl, ly, line1[i], { "font-size": 13, fill: hl ? C.teal : C.sub, "font-weight": hl ? 700 : 400 });
    }
    var h1 = S("rect", { x: lx - 6, y: ly - 18, width: wl * 4 + 8, height: 26, rx: 5, fill: "rgba(45,212,167,0.14)", stroke: C.teal, "stroke-width": 1.2 }, g);
    var h2 = S("rect", { x: lx + 7 * wl - 8, y: ly + 14, width: wl * 2 + 12, height: 20, rx: 5, fill: "none" }, g);
    var t1 = txt(g, 56, 380, "alpha_428.20 (teal) lights the valve phrase", { "font-size": 12.5, fill: C.teal });
    var ban = txt(g, 60, 440, "Each code reads only its own evidence - that is the entire 0.539 vs 0.419 micro-F1 gap.",
      { "font-size": 15, fill: C.ink, "font-weight": 700 });
    return { update: function (t) {
      O(mb, F(t, 0.02, 0.14)); O(ab, F(t, 0.2, 0.34)); O(nb, F(t, 0.35, 0.45));
      h1.setAttribute("width", (wl * 9 + 30) * F(t, 0.45, 0.6));
      O(t1, F(t, 0.55, 0.68)); O(ban, F(t, 0.7, 0.85));
    } };
  });

  /* ---------- scene 4: independent scores + DR-CAML ---------- */
  step("Step 5-6: independent sigmoids per code, trained with BCE - and optional description regularization.",
    "y_hat_l = sigma(beta_l^T v_l + b_l); loss = BCE + (lambda / n_y) * ||z_l - beta_l||.", function (g) {
    txt(g, 40, 108, "8,922 INDEPENDENT YES/NO QUESTIONS", { "font-size": 13.5, fill: C.sub, "font-weight": 700 });
    var codes = [["428.20  systolic heart failure", 0.93, C.teal], ["401.9  hypertension, unspecified", 0.88, C.orange],
      ["250.00  diabetes w/ complications", 0.71, C.blue], ["V58.61  long-term anticoag", 0.12, C.dim]];
    var bars = [];
    for (var i = 0; i < codes.length; i++) {
      var y = 130 + i * 52;
      txt(g, 40, y + 14, codes[i][0], { "font-size": 13.5, fill: C.ink });
      bars.push(S("rect", { x: 330, y: y, width: 380 * codes[i][1], height: 20, rx: 4, fill: codes[i][2] }, g));
      bars.push(txt(g, 724, y + 15, codes[i][1].toFixed(2), { "font-size": 13.5, fill: codes[i][2], "font-weight": 700 }));
    }
    var nb = txt(g, 40, 350, "Codes never compete - no softmax across labels. One note, ten codes, ten sigmoids.",
      { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    var rb = box(g, 40, 372, 880, 78, C.purple);
    txt(g, 58, 400, "DR-CAML: most codes appear in a handful of notes, so a second CNN embeds the code's WHO",
      { "font-size": 13.5, fill: C.sub });
    txt(g, 58, 422, "description as z_l and pulls beta_l toward it. Helps when data per code is scarce:",
      { "font-size": 13.5, fill: C.sub });
    txt(g, 58, 442, "50-label micro-F1 0.633, MIMIC-II 0.457 - but on full MIMIC-III plain CAML is already best.",
      { "font-size": 13.5, fill: C.purple });
    return { update: function (t) {
      for (var k = 0; k < bars.length; k++) O(bars[k], F(t, 0.05 + k * 0.05, 0.15 + k * 0.05));
      O(nb, F(t, 0.4, 0.52)); O(rb, F(t, 0.55, 0.7));
    } };
  });

  /* ---------- scene 5: attention doubles as the explanation ---------- */
  step("Step 7: the explanation is free - the attention map is already the audit trail.",
    "Top-weight 4-grams plus five words of context; one physician rates 100 sampled predictions.", function (g) {
    var sb = box(g, 40, 104, 560, 170, C.teal);
    txt(g, 58, 132, "SNIPPET FOR CODE 428.20 (alpha_428.20 argmax + context)", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 58, 162, "\"no mitral valve prolapse moderate to severe", { "font-size": 14.5, fill: C.ink });
    txt(g, 58, 186, "mitral regurgitation is seen the tricuspid valve\"", { "font-size": 14.5, fill: C.ink });
    txt(g, 58, 220, "5.5 of the top-8 codes are correct on average;", { "font-size": 13.5, fill: C.sub });
    txt(g, 58, 242, "each comes with the phrase that triggered it.", { "font-size": 13.5, fill: C.sub });
    txt(g, 640, 108, "PHYSICIAN RATINGS (Table 7)", { "font-size": 13, fill: C.sub, "font-weight": 700 });
    var rates = [["CAML attention", 22, C.teal], ["description cosine", 20, C.blue],
      ["LogReg coefficients", 18, C.purple], ["CNN heuristic", 13, C.red]];
    var gr = [], maxw = 200;
    for (var i = 0; i < rates.length; i++) {
      var y = 128 + i * 44;
      txt(g, 640, y + 13, rates[i][0], { "font-size": 12.5, fill: C.ink });
      gr.push(S("rect", { x: 640, y: y + 20, width: maxw * rates[i][1] / 22, height: 14, rx: 3, fill: rates[i][2] }, g));
      gr.push(txt(g, 640 + maxw * rates[i][1] / 22 + 10, y + 32, String(rates[i][1]), { "font-size": 12.5, fill: rates[i][2], "font-weight": 700 }));
    }
    var ban = txt(g, 60, 350, "Cosine similarity produced NO snippet for ~12% of note-label pairs;",
      { "font-size": 14.5, fill: C.ink });
    var ban2 = txt(g, 60, 378, "attention always highlights something a physician can check.",
      { "font-size": 14.5, fill: C.ink });
    var ban3 = txt(g, 60, 430, "Explainability here is not a bolt-on - it is the model's own routing decision, shown.",
      { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      O(sb, F(t, 0.02, 0.16));
      for (var k = 0; k < gr.length; k++) O(gr[k], F(t, 0.2 + (k >> 1) * 0.08, 0.3 + (k >> 1) * 0.08));
      O(ban, F(t, 0.5, 0.62)); O(ban2, F(t, 0.58, 0.7)); O(ban3, F(t, 0.72, 0.85));
    } };
  });

  /* ---------- scene 6: headline results ---------- */
  step("Table 4: CAML wins every column on MIMIC-III full - and doubles macro-F1 on the long tail.",
    "8,922 labels; CAML beats the tuned CNN and Bi-GRU at p < 0.001 on every metric.", function (g) {
    var p8 = [["LogReg", 0.542, C.dim], ["CNN", 0.581, C.blue], ["Bi-GRU", 0.585, C.purple], ["CAML", 0.709, C.teal]];
    var x0 = 120, bw = 62, gap = 110, base = 380, sc = 330;
    txt(g, 40, 108, "PRECISION@8", { "font-size": 13, fill: C.sub, "font-weight": 700 });
    var gr = [];
    for (var i = 0; i < p8.length; i++) {
      var x = x0 + i * gap, h = p8[i][1] * sc;
      gr.push(S("rect", { x: x, y: base - h, width: bw, height: h, rx: 4, fill: p8[i][2] }, g));
      gr.push(txt(g, x + bw / 2 - 14, base - h - 10, p8[i][1].toFixed(3), { "font-size": 14, fill: p8[i][2], "font-weight": 700 }));
      gr.push(txt(g, x + 4, base + 22, p8[i][0], { "font-size": 13, fill: C.ink }));
    }
    var mf = [["CNN", 0.419, C.blue], ["CAML", 0.539, C.teal]];
    txt(g, 620, 108, "MICRO-F1", { "font-size": 13, fill: C.sub, "font-weight": 700 });
    for (var j = 0; j < mf.length; j++) {
      var y = 130 + j * 60, h2 = mf[j][1] * sc;
      gr.push(S("rect", { x: 640 + j * 130, y: base - h2, width: bw, height: h2, rx: 4, fill: mf[j][2] }, g));
      gr.push(txt(g, 640 + j * 130 + 6, base - h2 - 10, mf[j][1].toFixed(3), { "font-size": 14, fill: mf[j][2], "font-weight": 700 }));
      gr.push(txt(g, 640 + j * 130 + 4, base + 22, mf[j][0], { "font-size": 13, fill: C.ink }));
    }
    S("line", { x1: 90, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.4 }, g);
    var ban = txt(g, 60, 442, "Macro-F1 doubles to 0.088 - and a hypothetical perfect top-500 scorer would only reach 0.842 micro-F1:",
      { "font-size": 14, fill: C.ink });
    var ban2 = txt(g, 60, 470, "the long tail of 8,922 codes is the open problem, not the top of it.",
      { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      for (var k = 0; k < gr.length; k++) O(gr[k], F(t, 0.05 + (k >> 2) * 0.1, 0.15 + (k >> 2) * 0.1));
      O(ban, F(t, 0.6, 0.75)); O(ban2, F(t, 0.7, 0.85));
    } };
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
    TX(svg, 40, 54, "CAML: CODE-SPECIFIC ATTENTION FOR MEDICAL CODING", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mullenbach et al. (NAACL 2018): one attention highlighter per ICD code - precision@8 0.709 on MIMIC-III", { "font-size": 16, fill: C.sub });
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