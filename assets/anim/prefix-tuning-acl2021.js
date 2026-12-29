/* Prefix-Tuning (ACL 2021, arXiv 2101.00190): Optimizing Continuous Prompts for Generation.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/alibi-iclr2022.js.
 * Usage: <script src="assets/anim/prefix-tuning-acl2021.js"></script>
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
  function mulberry32(seed) {
    var a = seed >>> 0;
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
  /* vertical dashed arrow pointing down */
  function darr(g, x, y1, y2, color, w) {
    var ln = S("line", { x1: x, y1: y1, x2: x, y2: y2, stroke: color, "stroke-width": w || 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var hd = S("path", { d: "M" + x + " " + y2 + " l-5 -9 h10 z", fill: color, opacity: 0 }, g);
    return {
      g: ln, hd: hd,
      grow: function (e) {
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function nfmt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- scene 1: one full copy per task ---------- */
  step("the problem: fine-tuning saves a whole copy of the model per task",
       "Each task needs its own full set of 345M weights — 100 tasks would mean 100 copies (GPT-2, Table 1)",
       function (g) {
    var src = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 170, width: 230, height: 100, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, src);
    TX(src, 185, 208, "Pretrained LM", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(src, 185, 236, "GPT-2 — 345M parameters", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var tasks = ["E2E (table-to-text)", "WebNLG", "DART", "… and every other task"];
    var copies = [], ars = [], i;
    for (i = 0; i < 4; i++) {
      var y = 118 + i * 74;
      var cp = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: y, width: 380, height: 56, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, cp);
      S("rect", { x: 492, y: y + 12, width: 14, height: 32, rx: 3, fill: C.red }, cp);
      TX(cp, 520, y + 25, "Fine-tuned copy", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(cp, 520, y + 45, "all 345M weights updated — for " + tasks[i], { "font-size": 13, fill: C.sub });
      ars.push(arrow(g, 310, 220, 160, C.red, 2.5));
      ars[ars.length - 1].g.setAttribute("transform", "translate(0," + (y + 28 - 220) + ") rotate(0)");
      copies.push(cp);
    }
    var head = TX(g, 670, 106, "storage grows with every task", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var foot2 = TX(g, 70, 330, "Can we instead move the whole task", { "font-size": 17, fill: C.ink, opacity: 0 });
    var foot3 = TX(g, 70, 356, "into a tiny set of learned vectors?", { "font-size": 17, "font-weight": 700, fill: C.teal, opacity: 0 });
    return {
      update: function (t) {
        src.setAttribute("opacity", ease(t / 0.15));
        head.setAttribute("opacity", ease((t - 0.55) / 0.1));
        for (i = 0; i < 4; i++) {
          var e = ease((t - 0.15 - i * 0.09) / 0.1);
          copies[i].setAttribute("opacity", e);
          ars[i].grow(e);
        }
        var fe = ease((t - 0.7) / 0.15);
        foot2.setAttribute("opacity", fe);
        foot3.setAttribute("opacity", fe);
      }
    };
  });

  /* ---------- scene 2: freeze the model, learn a prefix ---------- */
  step("the fix: freeze every weight, prepend learned 'virtual tokens'",
       "Input becomes z = [Prefix; x; y] — the prefix rows replace hidden states before attention at every layer (Eq. 1)",
       function (g) {
    /* token row */
    var rowY = 132, cell = 52, x0 = 90, i;
    var pre = [], preT = [], toks = [], j;
    for (j = 0; j < 2; j++) {
      pre.push(S("rect", { x: x0 + j * cell, y: rowY, width: cell - 4, height: 40, rx: 6, fill: C.teal, opacity: 0 }, g));
      preT.push(TX(g, x0 + j * cell + (cell - 4) / 2, rowY + 26, "p", { "font-size": 16, "font-weight": 800, fill: "#04231c", "text-anchor": "middle", opacity: 0 }));
    }
    var xl = ["x₁", "x₂", "x₃", "x₄"];
    for (j = 0; j < 4; j++) {
      toks.push(S("rect", { x: x0 + (2 + j) * cell, y: rowY, width: cell - 4, height: 40, rx: 6, fill: "#1c2733", stroke: C.line }, g));
      TX(g, x0 + (2 + j) * cell + (cell - 4) / 2, rowY + 26, xl[j], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    }
    var zLab = TX(g, x0 + 2 * cell + 4 * cell + 30, rowY + 26, "z = [Prefix; x; y]", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
    var vt = TX(g, x0, rowY + 66, "prefix = continuous vectors, no word identity", { "font-size": 13, fill: C.sub, opacity: 0 });
    /* frozen layers */
    var layY = 240, lay = [], bar = [], kvLab = [], k;
    for (k = 0; k < 4; k++) {
      var y = layY + k * 42;
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: x0, y: y, width: 430, height: 34, rx: 7, fill: "#141b23", stroke: C.line }, lg);
      TX(lg, x0 + 14, y + 23, "layer " + (k + 1) + "   ❄ frozen", { "font-size": 14, fill: C.sub });
      TX(lg, x0 + 400, y + 23, "attention + FFN", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      bar.push(S("rect", { x: x0 + 130, y: y + 6, width: 60, height: 22, rx: 5, fill: C.teal, opacity: 0 }, lg));
      var kv = TX(lg, x0 + 160, y + 22, "K/V", { "font-size": 11, "font-weight": 700, fill: "#04231c", "text-anchor": "middle", opacity: 0 });
      kvLab.push(kv);
      lay.push(lg);
    }
    var dots = TX(g, x0 + 250, layY + 4 * 42 + 12, "… (GPT-2 has 24–48 layers, prefix enters every one)", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
    /* right panel */
    var rt = [
      TX(g, 580, 250, "only the prefix is trained", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }),
      TX(g, 580, 282, "• prefix length l, injected at every layer", { "font-size": 14, fill: C.sub, opacity: 0 }),
      TX(g, 580, 308, "• initialized from random noise", { "font-size": 14, fill: C.sub, opacity: 0 }),
      TX(g, 580, 334, "• reparametrized via an MLP", { "font-size": 14, fill: C.sub, opacity: 0 }),
      TX(g, 580, 360, "• one prefix per task, tiny to store", { "font-size": 14, fill: C.sub, opacity: 0 })
    ];
    return {
      update: function (t) {
        var pe = ease((t - 0.15) / 0.1);
        for (j = 0; j < 2; j++) {
          pre[j].setAttribute("opacity", pe);
          preT[j].setAttribute("opacity", pe);
        }
        zLab.setAttribute("opacity", pe);
        vt.setAttribute("opacity", pe);
        for (k = 0; k < 4; k++) {
          var e = ease((t - 0.3 - k * 0.08) / 0.1);
          lay[k].setAttribute("opacity", e);
          var be = ease((t - 0.55 - k * 0.05) / 0.08);
          bar[k].setAttribute("opacity", be);
          kvLab[k].setAttribute("opacity", be);
        }
        dots.setAttribute("opacity", ease((t - 0.75) / 0.1));
        for (i = 0; i < rt.length; i++) rt[i].setAttribute("opacity", ease((t - 0.6 - i * 0.05) / 0.08));
      }
    };
  });
  /* ---------- scene 3: mechanism — attended key-value slots ---------- */
  step("mechanism: at every layer the prefix acts as extra key-value slots",
       "kᵢⁿ = prefixᵢ for i ≤ l, else hᵢⁿ — real tokens simply attend to the prefix rows (Eq. 3)",
       function (g) {
    /* left: attention slot column */
    var x = 120, y0 = 128, h = 30, w = 220, i;
    TX(g, x + w / 2, y0 - 14, "inputs to layer n", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    var slotP = [], slotT = [], slotH = [];
    for (i = 0; i < 2; i++) {
      slotP.push(S("rect", { x: x, y: y0 + i * (h + 6), width: w, height: h, rx: 6, fill: C.teal, opacity: 0 }, g));
      slotT.push(TX(g, x + w / 2, y0 + i * (h + 6) + 20, "prefix row " + (i + 1) + "  (learnable)", { "font-size": 12, "font-weight": 700, fill: "#04231c", "text-anchor": "middle", opacity: 0 }));
    }
    var names = ["x₁", "x₂", "x₃", "y₁"];
    for (i = 0; i < 4; i++) {
      slotH.push(S("rect", { x: x, y: y0 + (2 + i) * (h + 6), width: w, height: h, rx: 6, fill: "#1c2733", stroke: C.line }, g));
      TX(g, x + w / 2, y0 + (2 + i) * (h + 6) + 20, "hidden state of " + names[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    /* query arrows from x3's row up into the two prefix slots */
    var qx = x + w + 90, qy = y0 + (2 + 2) * (h + 6) + h / 2;
    var q = TX(g, qx + 8, qy + 5, "query from x₃", { "font-size": 13, fill: C.ink, opacity: 0 });
    var mk = S("marker", { id: "pfxa3", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, g);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.blue }, mk);
    var lines = [], j;
    for (j = 0; j < 2; j++) {
      var ty = y0 + j * (h + 6) + h / 2;
      lines.push(S("line", { x1: qx - 6, y1: qy - 4, x2: x + w + 8, y2: ty, stroke: C.blue, "stroke-width": 2, "marker-end": "url(#pfxa3)", opacity: 0 }, g));
    }
    var eq = TX(g, 80, 380, "the prefix IS the activation — no extra modules at inference", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
    /* right: reparametrization */
    var rx = 560, ry = 150;
    var b1 = S("g", { opacity: 0 }, g);
    S("rect", { x: rx, y: ry, width: 150, height: 52, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, b1);
    TX(b1, rx + 75, ry + 24, "prefix matrix P", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(b1, rx + 75, ry + 44, "what we want", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var b2 = S("g", { opacity: 0 }, g);
    S("rect", { x: rx + 200, y: ry, width: 150, height: 52, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, b2);
    TX(b2, rx + 275, ry + 24, "MLP P′ → P", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(b2, rx + 275, ry + 44, "optimize through", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var ar = arrow(g, rx + 152, ry + 26, 44, C.sub, 2);
    var note = [
      TX(g, rx, ry + 96, "optimizing P directly is unstable", { "font-size": 13, fill: C.sub, opacity: 0 }),
      TX(g, rx, ry + 120, "so we train an MLP that outputs P", { "font-size": 13, fill: C.sub, opacity: 0 }),
      TX(g, rx, ry + 144, "after training: keep P, discard MLP", { "font-size": 13, fill: C.sub, opacity: 0 })
    ];
    return {
      update: function (t) {
        var pe = ease((t - 0.1) / 0.15);
        for (i = 0; i < 2; i++) {
          slotP[i].setAttribute("opacity", pe);
          slotT[i].setAttribute("opacity", pe);
        }
        q.setAttribute("opacity", ease((t - 0.3) / 0.1));
        for (j = 0; j < 2; j++) lines[j].setAttribute("opacity", ease((t - 0.35 - j * 0.08) / 0.1) * 0.9);
        b1.setAttribute("opacity", ease((t - 0.5) / 0.1));
        b2.setAttribute("opacity", ease((t - 0.6) / 0.1));
        ar.grow(ease((t - 0.62) / 0.1));
        for (i = 0; i < 3; i++) note[i].setAttribute("opacity", ease((t - 0.65 - i * 0.06) / 0.08));
        eq.setAttribute("opacity", ease((t - 0.85) / 0.1));
      }
    };
  });

  /* ---------- scene 4: ablation — where the gain comes from (Table 4) ---------- */
  step("ablation: full-layer prefixes beat touching only embeddings or the middle",
       "E2E BLEU, GPT-2-MEDIUM: tuning embeddings or infixes alone loses most of the gain (Table 4)",
       function (g) {
    var rows = [
      ["Emb-1 (embeddings only)", 48.1, C.dim],
      ["Emb-10", 62.2, C.dim],
      ["Infix-10 (middle of input)", 67.2, C.sub],
      ["Full fine-tune", 68.2, C.red],
      ["Prefix-10 (this paper)", 69.7, C.teal]
    ];
    var x0 = 300, wMax = 520, vmax = 75, y = 140, bars = [], labs = [], vals = [], i;
    for (i = 0; i < rows.length; i++) {
      labs.push(TX(g, x0 - 14, y + 20, rows[i][0], { "font-size": 14, "text-anchor": "end", fill: rows[i][2] === C.teal ? C.ink : C.sub }));
      bars.push(S("rect", { x: x0, y: y, width: 2, height: 28, rx: 5, fill: rows[i][2] }, g));
      vals.push(TX(g, x0 + 12, y + 20, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2] === C.teal ? C.teal : C.sub }));
      y += 52;
    }
    S("line", { x1: x0, y1: 130, x2: x0, y2: y - 24, stroke: C.line, "stroke-width": 1.5 }, g);
    var note = TX(g, x0, y - 4, "expressiveness: embeddings-only ≪ infix ≈ full FT < prefix — where you train matters", { "font-size": 14, fill: C.ink, opacity: 0 });
    return {
      update: function (t) {
        for (i = 0; i < rows.length; i++) {
          var e = ease((t - 0.1 - i * 0.1) / 0.15);
          bars[i].setAttribute("width", Math.max(2, rows[i][1] / vmax * wMax * e));
          vals[i].textContent = (rows[i][1] * e).toFixed(1);
          vals[i].setAttribute("x", x0 + rows[i][1] / vmax * wMax * e + 12);
        }
        note.setAttribute("opacity", ease((t - 0.75) / 0.15));
      }
    };
  });
  /* ---------- scene 5: WebNLG — wins on unseen topics too (Table 1) ---------- */
  step("same tiny budget, and the gap widens exactly where fine-tuning breaks",
       "WebNLG BLEU, GPT-2-MEDIUM, 0.1% params: SEEN / UNSEEN / ALL (Table 1)",
       function (g) {
    var groups = [
      { name: "SEEN", ft: 64.2, pf: 62.9 },
      { name: "UNSEEN", ft: 27.7, pf: 45.6 },
      { name: "ALL", ft: 46.5, pf: 55.1 }
    ];
    var base = 390, hMax = 210, vmax = 70, cx = [260, 490, 720], bw = 62, i;
    S("line", { x1: 120, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var ftB = [], pfB = [], ftV = [], pfV = [], gl = [], dl = [];
    for (i = 0; i < 3; i++) {
      gl.push(TX(g, cx[i], base + 26, groups[i].name, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
      ftB.push(S("rect", { x: cx[i] - bw - 6, y: base, width: bw, height: 0, rx: 4, fill: C.red, opacity: 0.85 }, g));
      pfB.push(S("rect", { x: cx[i] + 6, y: base, width: bw, height: 0, rx: 4, fill: C.teal }, g));
      ftV.push(TX(g, cx[i] - bw / 2 - 6, base - 8, "", { "font-size": 14, "text-anchor": "middle", fill: C.red }));
      pfV.push(TX(g, cx[i] + bw / 2 + 6, base - 8, "", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
    }
    /* legend */
    S("rect", { x: 130, y: 116, width: 14, height: 14, rx: 3, fill: C.red }, g);
    TX(g, 152, 128, "fine-tune (all 345M weights updated)", { "font-size": 13, fill: C.sub });
    S("rect", { x: 130, y: 140, width: 14, height: 14, rx: 3, fill: C.teal }, g);
    TX(g, 152, 152, "prefix-tuning (0.1% = 250K params)", { "font-size": 13, fill: C.sub });
    dl.push(TX(g, 490, 182, "UNSEEN: +17.9 BLEU", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.orange, opacity: 0 }));
    return {
      update: function (t) {
        for (i = 0; i < 3; i++) {
          var e = ease((t - 0.1 - i * 0.12) / 0.2);
          var hf = groups[i].ft / vmax * hMax * e, hp = groups[i].pf / vmax * hMax * e;
          ftB[i].setAttribute("height", hf); ftB[i].setAttribute("y", base - hf);
          pfB[i].setAttribute("height", hp); pfB[i].setAttribute("y", base - hp);
          ftV[i].textContent = (groups[i].ft * e).toFixed(1); ftV[i].setAttribute("y", base - hf - 8);
          pfV[i].textContent = (groups[i].pf * e).toFixed(1); pfV[i].setAttribute("y", base - hp - 8);
        }
        dl[0].setAttribute("opacity", ease((t - 0.65) / 0.15));
      }
    };
  });

  /* ---------- scene 6: headline result ---------- */
  step("match full fine-tuning with 0.1% of the parameters — and beat it beyond the training distribution",
       "GPT-2-MEDIUM, 0.1% trainable: E2E 69.7 vs 68.2 BLEU; WebNLG UNSEEN 45.6 vs 27.7 (Tables 1 & 3)",
       function (g) {
    var head1 = TX(g, 480, 160, "0.1% of the weights, one frozen model", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
    var head2 = TX(g, 480, 196, "and better generalization where data runs out", { "font-size": 18, "text-anchor": "middle", fill: C.sub, opacity: 0 });
    var sub = [
      TX(g, 480, 250, "XSUM (BART): fine-tuning still slightly ahead on full data", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 }),
      TX(g, 480, 274, "news→sports ROUGE-1: 39.23 vs 38.15 — prefix extrapolates better (Table 3)", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 }),
      TX(g, 480, 298, "low-data (50–500 examples): +2.9 BLEU on average (Figure 3)", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 })
    ];
    var counters = makeCounters(g, [
      { x: 240, c: C.teal, label: "trainable params (250K of 345M)" },
      { x: 480, c: C.ink, label: "E2E BLEU gain" },
      { x: 720, c: C.orange, label: "WebNLG UNSEEN BLEU gain" }
    ]);
    var ctr = [48.1, 62.2, 69.7]; /* count-up values, replaced per frame */
    return {
      update: function (t) {
        head1.setAttribute("opacity", ease(t / 0.12));
        head2.setAttribute("opacity", ease((t - 0.1) / 0.12));
        for (var i = 0; i < 3; i++) sub[i].setAttribute("opacity", ease((t - 0.3 - i * 0.08) / 0.1));
        var e = ease((t - 0.5) / 0.3);
        counters.hide(e);
        counters.set([
          e > 0 ? "0.1%" : "",
          e > 0 ? "+" + (1.5 * e).toFixed(1) : "",
          e > 0 ? "+" + (17.9 * e).toFixed(1) : ""
        ]);
      }
    };
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Prefix-Tuning (ACL 2021)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Optimizing Continuous Prompts for Generation — freeze the LM, learn a few virtual tokens (Li & Liang)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();