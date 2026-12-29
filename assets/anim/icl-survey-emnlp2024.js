/* assets/anim/icl-survey-emnlp2024.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/gpt3-neurips2020.js.
 * Usage: <script src="assets/anim/icl-survey-emnlp2024.js"></script>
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
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#8b98a5"
  };

  /* scene fade helper: element visible between t=a and t=b (then stays) */
  function A(el, a, b) {
    el._fa = a; el._fb = b;
    return el;
  }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e._fa) continue;
      e.setAttribute("opacity", ease(seg(t, e._fa, e._fb)));
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the ICL recipe ============ */
  step(
    "The ICL recipe: demonstrations plus a query go into the prompt; the frozen model reads them and answers.",
    "Prompt in, answer out: the task is defined by demonstrations alone.",
    function (g) {
      var F = [];
      /* prompt context panel */
      var panel = S("rect", { x: 40, y: 116, width: 410, height: 258, rx: 12, fill: "#141b23", stroke: C.line }, g);
      var pT = TX(g, 60, 148, "Prompt context  C", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var demos = [
        "Review: Delicious food!      Sentiment: Positive",
        "Review: The food is awful.   Sentiment: Negative",
        "Review: What a mess!         Sentiment: Negative"
      ];
      var dTx = [];
      for (var i = 0; i < 3; i++) {
        dTx.push(A(TX(g, 60, 186 + i * 30, "demo " + (i + 1) + ":  " + demos[i], { "font-size": 13.5, fill: C.sub }), 0.02 + i * 0.05, 0.1 + i * 0.05));
      }
      /* query box */
      var qBox = S("rect", { x: 40, y: 396, width: 410, height: 56, rx: 10, fill: "#1a2430", stroke: C.blue, "stroke-width": 1.5 }, g);
      var qTx = TX(g, 60, 431, "query:  Review: Good meal!   Sentiment: ?", { "font-size": 14.5, fill: C.blue });
      /* arrow panel -> model */
      var arrow1 = S("line", { x1: 460, y1: 270, x2: 556, y2: 270, stroke: C.dim, "stroke-width": 2 }, g);
      var head1 = S("path", { d: "M556 263 L572 270 L556 277 Z", fill: C.dim }, g);
      /* frozen model box */
      var mBox = S("rect", { x: 578, y: 214, width: 196, height: 112, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, g);
      var mT = TX(g, 676, 258, "Frozen LLM", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var mS = TX(g, 676, 284, "f_M  ·  0 gradient steps", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var mLock = TX(g, 676, 308, "weights unchanged", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* arrow model -> answer */
      var arrow2 = S("line", { x1: 784, y1: 270, x2: 836, y2: 270, stroke: C.dim, "stroke-width": 2 }, g);
      var head2 = S("path", { d: "M836 263 L852 270 L836 277 Z", fill: C.dim }, g);
      /* answer */
      var aBox = S("rect", { x: 800, y: 242, width: 120, height: 56, rx: 10, fill: "#0e2b22", stroke: C.teal, "stroke-width": 2 }, g);
      var aT = TX(g, 860, 277, "Positive", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      /* caption strip */
      var cap = TX(g, 490, 470, "the task is written, not trained", { "font-size": 15, fill: C.dim, "font-style": "italic" });
      F.push(panel, pT, qBox, qTx, arrow1, head1, mBox, mT, mS, mLock, arrow2, head2, aBox, aT, cap);
      for (var j = 0; j < dTx.length; j++) F.push(dTx[j]);
      /* reorder: panel first, then contents */
      var base = [panel];
      function upd(t) {
        fadeAll(F, t);
        /* query + arrow appear after demos */
        var qt = ease(seg(t, 0.22, 0.32));
        qBox.setAttribute("opacity", qt); qTx.setAttribute("opacity", qt);
        var mt = ease(seg(t, 0.38, 0.5));
        arrow1.setAttribute("opacity", mt); head1.setAttribute("opacity", mt);
        mBox.setAttribute("opacity", mt); mT.setAttribute("opacity", mt);
        mS.setAttribute("opacity", mt); mLock.setAttribute("opacity", mt);
        var at = ease(seg(t, 0.56, 0.68));
        arrow2.setAttribute("opacity", at); head2.setAttribute("opacity", at);
        aBox.setAttribute("opacity", at); aT.setAttribute("opacity", at);
        cap.setAttribute("opacity", ease(seg(t, 0.74, 0.86)));
      }
      return { update: upd };
    }
  );

  /* ============ scene 2 — the formal definition ============ */
  step(
    "The formal definition: a context C, a frozen scoring function, and an argmax over candidate answers.",
    "One definition covers every ICL method the survey catalogues.",
    function (g) {
      var mono = { "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace", "font-size": 22 };
      /* three equations, left column */
      var e1 = A(TX(g, 60, 180, "C = {I, s(x1, y1), ..., s(xk, yk)}", mono), 0.04, 0.16);
      var e2 = A(TX(g, 60, 280, "P(y_j | x) = f_M(y_j, C, x)", mono), 0.24, 0.36);
      var e3 = A(TX(g, 60, 380, "y_hat = argmax over Y of P(y_j | x)", mono), 0.44, 0.56);
      /* underline highlights */
      var u1 = A(S("rect", { x: 60, y: 190, width: 372, height: 3, fill: C.blue, rx: 1.5 }, g), 0.14, 0.22);
      var u2 = A(S("rect", { x: 60, y: 290, width: 322, height: 3, fill: C.teal, rx: 1.5 }, g), 0.34, 0.42);
      var u3 = A(S("rect", { x: 60, y: 390, width: 452, height: 3, fill: C.orange, rx: 1.5 }, g), 0.54, 0.62);
      /* right-side glosses */
      var g1 = A(TX(g, 560, 172, "the context", { "font-size": 16, "font-weight": 700, fill: C.blue }), 0.14, 0.22);
      var g1b = A(TX(g, 560, 196, "instruction I + k demonstrations", { "font-size": 14.5, fill: C.sub }), 0.14, 0.22);
      var g2 = A(TX(g, 560, 272, "score every candidate", { "font-size": 16, "font-weight": 700, fill: C.teal }), 0.34, 0.42);
      var g2b = A(TX(g, 560, 296, "f_M is frozen - reading, not learning in weights", { "font-size": 14.5, fill: C.sub }), 0.34, 0.42);
      var g3 = A(TX(g, 560, 372, "pick the best answer", { "font-size": 16, "font-weight": 700, fill: C.orange }), 0.54, 0.62);
      var g3b = A(TX(g, 560, 396, "over the label set Y, e.g. {Positive, Negative}", { "font-size": 14.5, fill: C.sub }), 0.54, 0.62);
      /* connector ticks */
      var c1 = A(S("line", { x1: 470, y1: 173, x2: 545, y2: 173, stroke: C.line, "stroke-width": 1.5 }, g), 0.16, 0.24);
      var c2 = A(S("line", { x1: 470, y1: 273, x2: 545, y2: 273, stroke: C.line, "stroke-width": 1.5 }, g), 0.36, 0.44);
      var c3 = A(S("line", { x1: 528, y1: 373, x2: 548, y2: 373, stroke: C.line, "stroke-width": 1.5 }, g), 0.56, 0.64);
      var note = A(TX(g, 60, 462, "Section 2 of the survey: this one definition separates ICL from finetuning-based few-shot learning.", { "font-size": 14.5, fill: C.dim }), 0.7, 0.84);
      var F = [e1, e2, e3, u1, u2, u3, g1, g1b, g2, g2b, g3, g3b, c1, c2, c3, note];
      function upd(t) { fadeAll(F, t); }
      return { update: upd };
    }
  );

  /* ============ scene 3 — the taxonomy ============ */
  step(
    "The taxonomy: training builds the ability, inference steers it, analysis explains it.",
    "Every ICL technique in the survey hangs off one of the three branches.",
    function (g) {
      function box(x, y, w, h, label, color, fs) {
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, g);
        var t = TX(g, x + w / 2, y + h / 2 + 6, label, { "font-size": fs || 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        return [r, t];
      }
      /* root */
      var root = box(48, 250, 210, 64, "In-context learning", C.ink, 17);
      /* branches */
      var bT = box(360, 118, 170, 52, "Training", C.teal);
      var bI = box(360, 254, 170, 52, "Inference", C.blue);
      var bA = box(360, 390, 170, 52, "Analysis", C.orange);
      /* connectors */
      function conn(y1, y2, color) {
        return S("line", { x1: 262, y1: 282, x2: 356, y2: (y1 + y2) / 2, stroke: color, "stroke-width": 1.6, opacity: 0.85 });
      }
      var ct = S("path", { d: "M262 282 C310 282 310 144 356 144", stroke: C.teal, fill: "none", "stroke-width": 1.6 }, g);
      var ci = S("path", { d: "M262 282 L356 280", stroke: C.blue, fill: "none", "stroke-width": 1.6 }, g);
      var ca = S("path", { d: "M262 282 C310 282 310 416 356 416", stroke: C.orange, fill: "none", "stroke-width": 1.6 }, g);
      /* leaves */
      function leaf(x, y, w, lines, color) {
        var out = [S("rect", { x: x, y: y, width: w, height: 30 + 18 * (lines.length - 1), rx: 8, fill: "#10161d", stroke: C.line }, g)];
        for (var i = 0; i < lines.length; i++) {
          out.push(TX(g, x + 12, y + 20 + i * 18, lines[i], { "font-size": 12.5, fill: i === 0 ? color : C.sub }));
        }
        return out;
      }
      var l1 = leaf(590, 96, 330, ["pretraining: context reorganization, meta-distillation", "warmup: MetaICL, OPT-IML, FLAN, ICL Markup"], C.teal);
      var l2 = leaf(590, 210, 330, ["demonstrations: selection, reformatting, ordering", "instructions: Self-Instruct, APE · scoring: calibration"], C.blue);
      var l3 = leaf(590, 344, 330, ["factors: data, model, labels, demos, order", "mechanism: induction heads? Bayes? gradient descent?"], C.orange);
      var l1c = S("path", { d: "M534 132 C560 132 562 140 586 140", stroke: C.line, fill: "none" }, g);
      var l2c = S("path", { d: "M534 280 L586 258", stroke: C.line, fill: "none" }, g);
      var l3c = S("path", { d: "M534 416 C560 416 562 392 586 392", stroke: C.line, fill: "none" }, g);
      var F = [ct, ci, ca, l1c, l2c, l3c].concat(root, bT, bI, bA, l1, l2, l3);
      function upd(t) {
        fadeAll(F.map(function (e) { return A(e, 0, 1); }), t);
        var st = [0.0, 0.12, 0.2, 0.28, 0.42, 0.5, 0.58, 0.7, 0.76, 0.82];
        var order = [root[0], root[1], ct, bT[0], bT[1], ci, bI[0], bI[1], ca, bA[0], bA[1]];
        for (var i = 0; i < order.length; i++) order[i].setAttribute("opacity", ease(seg(t, st[i] * 0.5, st[i] * 0.5 + 0.14)));
        var leafT = { l1: 0.42, l2: 0.56, l3: 0.7 };
        fadeGroup(l1, t, leafT.l1); fadeGroup(l2, t, leafT.l2); fadeGroup(l3, t, leafT.l3);
        var cc = [l1c, l2c, l3c];
        for (var k = 0; k < 3; k++) cc[k].setAttribute("opacity", ease(seg(t, leafT["l" + (k + 1)] - 0.08, leafT["l" + (k + 1)] + 0.06)));
      }
      function fadeGroup(arr, t, a) {
        for (var i = 0; i < arr.length; i++) arr[i].setAttribute("opacity", ease(seg(t, a, a + 0.16)));
      }
      return { update: upd };
    }
  );

  /* ============ scene 4 — selection is model-dependent (Table 2 averages) ============ */
  step(
    "Selection is model-dependent: average accuracy over five datasets, grouped by model.",
    "Table 2 averages across SST5, SST2, CQA, SNLI and AG News - winners swap by model.",
    function (g) {
      var MODELS = ["GPT2", "GPT-J", "Qwen2", "Llama3"];
      var METH = ["topk", "votek", "mdl"];
      var MC = [C.blue, C.gray, C.orange];
      var WIN = [2, 0, 0, 0]; /* index of best method per model */
      var DATA = [
        [49.5, 34.9, 54.4],
        [63.9, 50.6, 63.5],
        [69.4, 67.0, 69.2],
        [71.5, 70.5, 70.9]
      ];
      var BASE = 430, SCALE = 3.4;
      /* legend */
      var lg = [];
      var lx = 560;
      for (var m = 0; m < 3; m++) {
        lg.push(S("rect", { x: lx, y: 118, width: 14, height: 14, rx: 3, fill: MC[m] }, g));
        lg.push(TX(g, lx + 20, 130, METH[m], { "font-size": 15, fill: C.sub }));
        lx += 20 + METH[m].length * 8.4 + 26;
      }
      /* baseline */
      var bl = S("line", { x1: 90, y1: BASE, x2: 910, y2: BASE, stroke: C.line, "stroke-width": 1.5 }, g);
      var axis = TX(g, 90, 130, "avg accuracy (5 datasets)", { "font-size": 14, fill: C.dim }, g);
      var rectRefs = [], valRefs = [], labelRefs = [];
      for (var gi = 0; gi < 4; gi++) {
        var x0 = 105 + gi * 200;
        for (var bi = 0; bi < 3; bi++) {
          var bx = x0 + bi * 54;
          rectRefs.push(S("rect", {
            x: bx, y: BASE, width: 44, height: 0, rx: 4,
            fill: MC[bi], stroke: bi === WIN[gi] ? C.teal : "none",
            "stroke-width": bi === WIN[gi] ? 2.5 : 0
          }, g));
          valRefs.push(TX(g, bx + 22, BASE - 8, DATA[gi][bi].toFixed(1), {
            "font-size": 13, "font-weight": 700,
            fill: bi === WIN[gi] ? C.teal : C.dim, "text-anchor": "middle", opacity: 0
          }, g));
        }
        labelRefs.push(TX(g, x0 + 76, BASE + 28, MODELS[gi], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }, g));
      }
      var note = TX(g, 90, 480, "mdl wins on GPT2; topk wins on GPT-J, Qwen2 and Llama3 - no universal best.", { "font-size": 15, fill: C.dim, "font-style": "italic" }, g);
      function upd(t) {
        var lgT = ease(seg(t, 0.02, 0.12));
        var i;
        for (i = 0; i < lg.length; i++) lg[i].setAttribute("opacity", lgT);
        bl.setAttribute("opacity", lgT); axis.setAttribute("opacity", lgT);
        for (var gi3 = 0; gi3 < 4; gi3++) {
          for (var bi3 = 0; bi3 < 3; bi3++) {
            var d2 = 0.08 + (gi3 * 3 + bi3) * 0.045;
            var e2 = ease(seg(t, d2, d2 + 0.28));
            var h3 = DATA[gi3][bi3] * SCALE * e2;
            var r3 = rectRefs[gi3 * 3 + bi3];
            r3.setAttribute("y", BASE - h3);
            r3.setAttribute("height", h3);
            var v3 = valRefs[gi3 * 3 + bi3];
            v3.setAttribute("y", BASE - h3 - 8);
            v3.setAttribute("opacity", e2);
          }
          labelRefs[gi3].setAttribute("opacity", ease(seg(t, 0.1 + gi3 * 0.045, 0.2 + gi3 * 0.045)));
        }
        note.setAttribute("opacity", ease(seg(t, 0.68, 0.82)));
      }
      return { update: upd };
    }
  );

  /* ============ scene 5 — the verdict ============ */
  step(
    "The survey's verdict: rich evidence, no settled mechanism yet.",
    "Dong et al., EMNLP 2024 - the reference map for prompting research.",
    function (g) {
      var head = TX(g, 480, 168, "First comprehensive survey of in-context learning", {
        "font-size": 29, "font-weight": 800, fill: C.ink, "text-anchor": "middle"
      }, g);
      var points = [
        ["ICL = frozen weights + demonstrations written into the prompt", C.teal, 240],
        ["Training bakes it in · inference steers it · analysis explains it", C.blue, 290],
        ["Why it works: still unsettled", C.orange, 340]
      ];
      var pEls = [];
      for (var i = 0; i < points.length; i++) {
        pEls.push(S("circle", { cx: 130, cy: points[i][2] - 6, r: 5, fill: points[i][1] }, g));
        pEls.push(TX(g, 150, points[i][2], points[i][0], { "font-size": 18, fill: C.ink }), g);
      }
      /* mechanism chips */
      var chips = ["induction heads?", "Bayesian inference?", "gradient descent?"];
      var chipEls = [];
      var cx = 250;
      for (var j = 0; j < 3; j++) {
        var w = 30 + chips[j].length * 8.6;
        chipEls.push(S("rect", { x: cx, y: 386, width: w, height: 38, rx: 19, fill: "#10161d", stroke: C.dim, "stroke-width": 1.4 }, g));
        chipEls.push(TX(g, cx + w / 2, 410, chips[j], { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), g);
        cx += w + 30;
      }
      var foot = TX(g, 480, 462, "open question, surveyed honestly", { "font-size": 14, fill: C.dim, "font-style": "italic", "text-anchor": "middle" }, g);
      function upd(t) {
        head.setAttribute("opacity", ease(seg(t, 0.02, 0.16)));
        for (var i = 0; i < 3; i++) {
          var e = ease(seg(t, 0.18 + i * 0.12, 0.3 + i * 0.12));
          pEls[i * 2].setAttribute("opacity", e);
          pEls[i * 2 + 1].setAttribute("opacity", e);
        }
        for (var j = 0; j < 3; j++) {
          var e2 = ease(seg(t, 0.56 + j * 0.08, 0.66 + j * 0.08));
          var pulse = 0.7 + 0.3 * Math.sin(t * Math.PI * 6 + j * 1.7);
          chipEls[j * 2].setAttribute("opacity", e2);
          chipEls[j * 2 + 1].setAttribute("opacity", e2 * (0.6 + 0.4 * pulse));
        }
        foot.setAttribute("opacity", ease(seg(t, 0.82, 0.94)));
      }
      return { update: upd };
    }
  );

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
    TX(svg, 40, 54, "A Survey on In-context Learning", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frozen weights: the task is learned from demonstrations written into the prompt", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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