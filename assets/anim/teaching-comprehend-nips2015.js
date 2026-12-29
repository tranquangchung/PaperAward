// Teaching Machines to Read and Comprehend (CNN/Daily Mail) - Hermann et al., NIPS 2015
// assets/anim/teaching-comprehend-nips2015.js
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
function box(g, x, y, w, h, fill, stroke) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke || "none", "stroke-width": 1.2 }, g);
}

// ---- scene 1: the dataset ----
step("The dataset is mined for free: newspapers already write summaries of their own articles. Mask one entity per bullet and you get a cloze question with a known answer.", "Scene 1 - data creation: 93k CNN + 220k Daily Mail articles", function (svg) {
  var g = S("g", {}, svg);
  TX(g, 240, 130, "ARTICLE (CNN, avg 762 tokens)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  TX(g, 720, 130, "HUMAN SUMMARY BULLETS", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  panel(g, 60, 145, 360, 210);
  panel(g, 540, 145, 360, 210);
  var lines = [];
  for (var i = 0; i < 9; i++) {
    var w = 300 - (i % 3) * 55;
    lines.push(box(g, 80, 165 + i * 21, w, 9, "#1c2530"));
  }
  var bullet = TX(g, 560, 185, "Producer X will not press charges", { "font-size": 15, fill: C.ink });
  var bullet2 = TX(g, 560, 210, "against Jeremy Clarkson, his lawyer says", { "font-size": 15, fill: C.ink });
  TX(g, 560, 250, "answer: Oisin Tymon", { "font-size": 13, fill: C.dim });
  var mask = box(g, 556, 272, 300, 30, "#0e1217", C.orange);
  var maskTx = TX(g, 566, 292, "one entity -> placeholder X", { "font-size": 14, fill: C.orange, opacity: 0 });
  var trio = TX(g, 480, 385, "(document, query, answer) triple", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var counters = makeCounters(g, [
    { x: 190, label: "CNN queries", c: C.blue },
    { x: 480, label: "Daily Mail queries", c: C.teal },
    { x: 770, label: "total triples", c: C.orange }
  ]);
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.6, 0, 1));
      mask.setAttribute("opacity", clamp(t * 2 - 0.4, 0, 1));
      maskTx.setAttribute("opacity", clamp(t * 2 - 0.5, 0, 1));
      trio.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
      counters.set([
        Math.round(380298 * e).toLocaleString("en-US"),
        Math.round(879450 * e).toLocaleString("en-US"),
        t > 0.85 ? "~1M" : Math.round(1259748 * e).toLocaleString("en-US")
      ]);
    }
  };
});

// ---- scene 2: anonymization ----
step("Real names leak world knowledge ('prostate X' is almost always cancer). Coreference-resolve, swap in abstract markers, and re-permute them on every load - the only way to answer is to read.", "Scene 2 - anonymization: permuted entity markers", function (svg) {
  var g = S("g", {}, svg);
  TX(g, 480, 128, "original text", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  var words = [["Jeremy", "b"], ["Clarkson", "b"], ["struck", ""], ["producer", ""], ["Oisin", "p"], ["Tymon;", "p"], ["Tymon", ""], ["will", ""], ["not", ""], ["press", ""], ["charges", ""]];
  var root = g.ownerSVGElement || g.parentNode;
  var meas = S("g", { transform: "translate(-4000,-4000)" }, root);
  var adv = [], tot = 0;
  words.forEach(function (w) {
    var mt = TX(meas, 0, 0, w[0], { "font-size": 15 });
    var lw = mt.getComputedTextLength ? mt.getComputedTextLength() : w[0].length * 7.5;
    adv.push(lw + 9); tot += lw + 9;
  });
  root.removeChild(meas);
  var wx = 480 - (tot - 9) / 2;
  var bx0 = wx, bx1 = wx + adv[0] + adv[1] - 9;
  var px0 = wx + adv[0] + adv[1] + adv[2] + adv[3], px1 = px0 + adv[4] + adv[5] - 9;
  box(g, bx0 - 5, 141, bx1 - bx0 + 10, 23, "rgba(90,167,240,0.16)", C.blue);
  box(g, px0 - 5, 141, px1 - px0 + 10, 23, "rgba(167,139,250,0.16)", C.purple);
  words.forEach(function (w, i) {
    TX(g, wx, 158, w[0], { "font-size": 15, fill: w[1] === "b" ? C.blue : (w[1] === "p" ? C.purple : C.ink) });
    wx += adv[i];
  });
  var ar = S("g", { opacity: 0 }, g);
  arrow(ar, 480, 178, 480, 210, C.dim);
  TX(g, 480, 240, "coreference groups -> abstract markers, permuted per load", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  function epochRow(y, lab, name1, name2, c1, c2) {
    TX(g, 150, y + 20, lab, { "font-size": 14, fill: C.sub });
    var b1 = box(g, 260, y, 190, 30, "#131a22", c1);
    TX(g, 355, y + 20, name1, { "font-size": 15, fill: c1, "text-anchor": "middle" });
    var b2 = box(g, 510, y, 190, 30, "#131a22", c2);
    TX(g, 605, y + 20, name2, { "font-size": 15, fill: c2, "text-anchor": "middle" });
    return [b1, b2];
  }
  var e1 = epochRow(262, "epoch 1", "Clarkson = ent212", "Tymon = ent193", C.blue, C.purple);
  var e2 = epochRow(312, "epoch 2", "Clarkson = ent193", "Tymon = ent212", C.purple, C.blue);
  e1[0].setAttribute("opacity", 0); e1[1].setAttribute("opacity", 0);
  e2[0].setAttribute("opacity", 0); e2[1].setAttribute("opacity", 0);
  var note = TX(g, 480, 380, "memorizing 'ent212 = who' is useless: the assignment reshuffles every epoch", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var counters = makeCounters(g, [
    { x: 240, label: "CNN vocab", c: C.blue },
    { x: 480, label: "Daily Mail vocab", c: C.teal },
    { x: 740, label: "avg entities / article", c: C.purple }
  ]);
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.5, 0, 1));
      ar.setAttribute("opacity", clamp(t * 2 - 0.3, 0, 1));
      e1[0].setAttribute("opacity", clamp(t * 2.4 - 0.5, 0, 1));
      e1[1].setAttribute("opacity", clamp(t * 2.4 - 0.6, 0, 1));
      e2[0].setAttribute("opacity", clamp(t * 2.4 - 0.9, 0, 1));
      e2[1].setAttribute("opacity", clamp(t * 2.4 - 1.0, 0, 1));
      note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
      counters.set([
        Math.round(118497 * e).toLocaleString("en-US"),
        Math.round(208045 * e).toLocaleString("en-US"),
        (26.4 - 1.9 * e).toFixed(1)
      ]);
    }
  };
});
// ---- scene 3: Attentive Reader pipeline ----
step("The Attentive Reader: separate bidirectional LSTMs encode article and query; attention turns the 762-token article into one vector; a softmax over the full vocabulary picks the answer.", "Scene 3 - architecture: encode, attend, fuse, classify", function (svg) {
  var g = S("g", {}, svg);
  function blk(x, y, w, h, lab, col, fs) {
    var b = box(g, x, y, w, h, "#131a22", col);
    TX(g, x + w / 2, y + h / 2 + 5, lab, { "font-size": fs || 14, fill: col, "text-anchor": "middle" });
    return b;
  }
  var doc = blk(60, 150, 170, 44, "article (762 tok)", C.sub);
  var qry = blk(60, 260, 170, 44, "query", C.sub);
  var biD = blk(300, 150, 150, 44, "bi-LSTM", C.blue);
  var biQ = blk(300, 260, 150, 44, "bi-LSTM", C.blue);
  var yd = blk(520, 150, 120, 44, "y_d(t) x T", C.blue);
  var u = blk(520, 260, 120, 44, "u", C.blue);
  var att = blk(520, 340, 120, 44, "attention s", C.orange);
  var r = blk(700, 205, 100, 44, "r", C.orange);
  var gg = blk(700, 300, 100, 44, "g(d,q)", C.teal);
  var out = blk(850, 250, 80, 44, "answer", C.teal);
  var arrows = [];
  [[230, 172, 300, 172], [230, 282, 300, 282], [450, 172, 520, 172], [450, 282, 520, 282],
   [640, 172, 700, 215], [640, 282, 700, 315], [640, 352, 700, 240],
   [750, 249, 750, 300], [800, 322, 850, 280]].forEach(function (a) {
    var ag = S("g", { opacity: 0 }, g);
    arrow(ag, a[0], a[1], a[2], a[3], C.dim);
    arrows.push(ag);
  });
  var eq = TX(g, 300, 420, "s(t) = softmax over tokens   ->   r = sum_t s(t) * y_d(t)", { "font-size": 15, fill: C.sub, opacity: 0 });
  var note = TX(g, 300, 448, "one single-layer bi-LSTM per side - depth is not the point, routing is", { "font-size": 13, fill: C.dim, opacity: 0 });
  return {
    update: function (t) {
      arrows.forEach(function (a, i) {
        a.setAttribute("opacity", clamp(t * 3 - i * 0.22, 0, 1));
      });
      eq.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
      note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
    }
  };
});

// ---- scene 4: attention close-up ----
step("How the summary r is built: every article token is scored against the query, softmax-normalized, and the document becomes a weighted sum concentrated on the evidence.", "Scene 4 - attention: score, normalize, summarize", function (svg) {
  var g = S("g", {}, svg);
  var toks = ["Oisin", "Tymon", "struck", "Clarkson", "decided", "not", "press", "charges"];
  var scores = [0.9, 0.15, 0.35, 0.5, 0.6, 0.1, 0.25, 0.95];
  var bars = [];
  TX(g, 480, 130, "m(t) = tanh( W_y y_d(t) + W_u u )      s(t) = softmax( w_s m(t) )", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
  for (var i = 0; i < toks.length; i++) {
    var x = 60 + i * 108;
    var c = box(g, x, 170, 96, 40, "#131a22", C.line);
    TX(g, x + 48, 195, toks[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    var w = 8 + scores[i] * 70;
    var b = box(g, x + 48 - w / 2, 240, w, 26, C.orange);
    b.setAttribute("opacity", 0);
    var v = TX(g, x + 48, 292 + (i % 2) * 19, (scores[i] * 100).toFixed(0) + "%", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    bars.push(b); bars.push(v);
  }
  var rTx = TX(g, 480, 340, "r = y_d s  ->  one document vector, weighted toward the answering tokens", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var note = TX(g, 480, 372, "bar height = attention weight s(t): 'Oisin Tymon' and 'charges' dominate", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return {
    update: function (t) {
      bars.forEach(function (b, i) {
        var idx = (i / 2) | 0;
        var e = ease(clamp(t * 2 - idx * 0.07, 0, 1));
        b.setAttribute("opacity", clamp(t * 2 - idx * 0.07, 0, 1));
        if (i % 2 === 0) {
          var w = (8 + scores[idx] * 70) * e;
          b.setAttribute("width", w.toFixed(1));
          b.setAttribute("x", (60 + idx * 108 + 48 - w / 2).toFixed(1));
        }
      });
      rTx.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
      note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
    }
  };
});

// ---- scene 5: Impatient Reader rereads ----
step("The Impatient Reader never summarizes twice in the same way: after each query token it recomputes attention and folds fresh evidence into a running state - it rereads the article mid-question.", "Scene 5 - Impatient Reader: r(i) = y_d s(i) + tanh(W_r r(i-1))", function (svg) {
  var g = S("g", {}, svg);
  var qtoks = ["X", "will not", "press charges", "against", "ent212"];
  var cells = [];
  TX(g, 60, 128, "query tokens read one at a time:", { "font-size": 14, fill: C.dim });
  qtoks.forEach(function (q, i) {
    var x = 330 + i * 118;
    var c = box(g, x, 112, 106, 34, "#131a22", C.line);
    TX(g, x + 53, 134, q, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    cells.push(c);
  });
  var dtoks = ["Tymon", "struck", "Clarkson", "decided", "charges", "lawyer"];
  TX(g, 60, 200, "article tokens:", { "font-size": 14, fill: C.dim });
  var heat = [];
  dtoks.forEach(function (d, i) {
    var x = 60 + i * 145;
    var c = box(g, x, 215, 130, 36, "#131a22", C.line);
    TX(g, x + 65, 238, d, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    heat.push(c);
  });
  var steps = [
    [0.75, 0.2, 0.3, 0.1, 0.5, 0.1],
    [0.8, 0.15, 0.25, 0.15, 0.55, 0.1],
    [0.85, 0.1, 0.2, 0.1, 0.7, 0.15],
    [0.6, 0.1, 0.15, 0.2, 0.6, 0.35],
    [0.9, 0.05, 0.05, 0.05, 0.8, 0.05]
  ];
  var stateBar = box(g, 60, 300, 20, 30, C.purple);
  TX(g, 95, 320, "running document state r(i)", { "font-size": 14, fill: C.purple });
  var stateTx = TX(g, 340, 320, "0%", { "font-size": 15, fill: C.purple });
  var note = TX(g, 480, 372, "each query token re-aims the highlight; evidence accumulates instead of being read once", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return {
    update: function (t) {
      var stepIdx = Math.min(qtoks.length - 1, Math.floor(t * qtoks.length));
      cells.forEach(function (c, i) {
        c.setAttribute("stroke", i <= stepIdx ? C.teal : C.line);
        c.setAttribute("fill", i <= stepIdx ? "#12251f" : "#131a22");
      });
      var wts = steps[stepIdx];
      heat.forEach(function (c, i) {
        var a = wts[i];
        c.setAttribute("fill", "rgba(245,166,35," + (0.08 + a * 0.5).toFixed(2) + ")");
        c.setAttribute("stroke", a > 0.5 ? C.orange : C.line);
      });
      var fill = ease(clamp(t * 1.2, 0, 1));
      stateBar.setAttribute("width", (20 + 620 * fill).toFixed(1));
      stateTx.textContent = Math.round(fill * 100) + "%";
      note.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
    }
  };
});

// ---- scene 6: results ----
step("Headline: with attention the readers answer 63% (CNN) and 69% (Daily Mail) of cloze questions; with attention switched off the same model falls to 39% - below a lexical baseline.", "Scene 6 - Table 5: attention is the decisive ingredient", function (svg) {
  var g = S("g", {}, svg);
  var groups = [
    { x: 150, title: "CNN test err... acc %", a: ["Uniform", 39.4, C.red], b: ["Attentive", 63.0, C.teal], t: ["Impatient", 63.8, C.orange] },
    { x: 620, title: "Daily Mail test acc %", a: ["Deep LSTM", 62.2, C.blue], b: ["Attentive", 69.0, C.teal], t: ["Impatient", 68.0, C.orange] }
  ];
  groups[0].title = "CNN test acc %";
  var bars = [];
  groups.forEach(function (p) {
    TX(g, p.x, 150, p.title, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    [[p.a, -110], [p.b, 0], [p.t, 110]].forEach(function (pt) {
      var name = pt[0][0], val = pt[0][1], col = pt[0][2];
      var x = p.x + pt[1] - 38;
      var h = val * 2.6;
      var b = box(g, x, 360 - h, 76, h, col);
      var v = TX(g, x + 38, 360 - h - 8, val.toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, x + 38, 384, name, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      bars.push({ b: b, v: v, h: h, x: x });
    });
  });
  var base = S("line", { x1: 60, y1: 360, x2: 900, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
  var counters = makeCounters(g, [
    { x: 190, label: "CNN test (Attentive)", c: C.teal },
    { x: 480, label: "Daily Mail test (Attentive)", c: C.orange },
    { x: 770, label: "no attention (Uniform)", c: C.red }
  ]);
  var finals = ["63.0%", "69.0%", "39.4%"];
  var starts = ["0.0%", "0.0%", "63.0%"];
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.4, 0, 1));
      bars.forEach(function (o) {
        o.b.setAttribute("height", (o.h * e).toFixed(1));
        o.b.setAttribute("y", (360 - o.h * e).toFixed(1));
        o.v.setAttribute("y", (360 - o.h * e - 8).toFixed(1));
        o.v.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
      });
      var e2 = ease(clamp(t * 1.6 - 0.2, 0, 1));
      counters.set([
        (63.0 * e2).toFixed(1) + "%",
        (69.0 * e2).toFixed(1) + "%",
        (63.0 - 23.6 * e2).toFixed(1) + "%"
      ]);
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
    TX(svg, 40, 54, "TEACHING MACHINES TO READ AND COMPREHEND", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Cloze questions mined from news summaries + attention readers (NIPS 2015, Hermann et al., DeepMind)", { fill: C.sub, "font-size": 16 });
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