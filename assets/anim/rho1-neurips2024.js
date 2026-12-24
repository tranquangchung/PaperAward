/* rho1-neurips2024 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/rho1-neurips2024.js.js"></script>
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

  /* ============ scene 1 — audit: every token is not equal ============ */
  step("Pretraining trains on every token, but tokens differ: audit their loss across checkpoints.",
    "continual-pretraining audit of TinyLlama: only ~a quarter of tokens actually improve",
    function (g) {
      var i, r, c, rnd = mulberry32(11);
      var labels = [];
      for (i = 0; i < 51; i++) labels.push(0);
      for (i = 0; i < 11; i++) labels.push(1);
      for (i = 0; i < 12; i++) labels.push(2);
      for (i = 0; i < 26; i++) labels.push(3);
      for (i = 99; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = labels[i]; labels[i] = labels[j]; labels[j] = t; }
      var cols = [C.blue, C.red, C.orange, C.teal], cells = [];
      for (r = 0; r < 10; r++) for (c = 0; c < 10; c++) {
        cells.push(S("rect", { x: 60 + c * 26, y: 130 + r * 26, width: 22, height: 22, rx: 4, fill: cols[labels[r * 10 + c]], opacity: 0 }, g));
      }
      var leg = [];
      var names = ["already learned (low loss for all)", "persistently noisy (high loss for all)", "get worse while training", "still improvable = valuable"];
      for (i = 0; i < 4; i++) {
        leg.push(S("rect", { x: 380, y: 143 + i * 40, width: 16, height: 16, rx: 4, fill: cols[i], opacity: 0 }, g));
        leg.push(TX(g, 406, 156 + i * 40, names[i], { "font-size": 15, fill: C.sub, opacity: 0 }));
      }
      var note = TX(g, 380, 336, "(toy batch of 100 tokens; the 51/11/12/26 split is from the paper's audit)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "% already learned" },
        { x: 480, c: C.red, label: "% noisy" },
        { x: 760, c: C.teal, label: "% improvable" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp(t * 2 - i / cells.length * 0.8, 0, 0.9));
          for (i = 0; i < leg.length; i++) leg[i].setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["51", "11", "26"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — reference model on clean data ============ */
  step("Rho-1 first trains a reference model on a tiny high-quality corpus: the 'known good' scorer.",
    "same base model continued on 0.5B curated math tokens, 3 epochs; it scores what the base model already knows",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 60, y: 130, width: 220, height: 48, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 170, 160, "base model (1.1B / 7B)", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 60, y: 210, width: 220, height: 48, rx: 8, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 170, 240, "0.5B curated math tokens", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M280 154 C340 154 340 178 396 178", fill: "none", stroke: C.sub, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(S("path", { d: "M280 234 C340 234 340 190 396 190", fill: "none", stroke: C.sub, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(S("rect", { x: 400, y: 150, width: 200, height: 56, rx: 10, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 500, 184, "reference model", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 620, 148, "reference = what clean", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 620, 170, "data teaches:", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var eq = TX(g, 620, 208, "Δ(x) = loss_θ(x) − loss_ref(x)", { "font-size": 17, fill: C.ink, opacity: 0 });
      var note = TX(g, 60, 320, "excess loss Δ: high when the working model still struggles on text the reference handles", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "curated tokens (B)" },
        { x: 480, c: C.blue, label: "epochs on corpus" },
        { x: 760, c: C.teal, label: "curated corpus (M)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.12, 0, 1));
          eq.setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["0.5", "3", "500"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — score excess loss, keep the big Δ ============ */
  step("Score each token by excess loss: working-model loss minus reference-model loss.",
    "toy token losses; the two biggest Δ are exactly the hard-but-learnable math tokens",
    function (g) {
      var i, wb = [], rows = [
        { tok: "2+2=", w: 0.2, r: 0.18, keep: false },
        { tok: "∫", w: 1.8, r: 0.4, keep: true },
        { tok: "####", w: 6.0, r: 5.8, keep: false },
        { tok: "d/dx", w: 1.2, r: 0.5, keep: true },
        { tok: " the", w: 0.1, r: 0.1, keep: false },
        { tok: "!!!?", w: 4.5, r: 4.4, keep: false }
      ], anim = [];
      legend(g, [{ c: C.blue, label: "working model loss" }, { c: C.grey, label: "reference loss" }], 116);
      for (i = 0; i < rows.length; i++) {
        var y = 132 + i * 42;
        anim.push(S("rect", { x: 60, y: y, width: 86, height: 34, rx: 6, fill: "rgba(238,243,248,0.06)", stroke: rows[i].keep ? C.teal : C.line, "stroke-width": 1.4, opacity: 0 }, g));
        anim.push(TX(g, 103, y + 22, rows[i].tok, { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        wb.push(S("rect", { x: 200, y: y, width: 0, height: 12, rx: 3, fill: C.blue }, g));
        wb.push(S("rect", { x: 200, y: y + 18, width: 0, height: 12, rx: 3, fill: C.grey }, g));
        anim.push(TX(g, 520, y + 22, "Δ " + (rows[i].w - rows[i].r).toFixed(2), { "font-size": 15, fill: rows[i].keep ? C.teal : C.dim, opacity: 0 }));
        anim.push(TX(g, 620, y + 22, rows[i].keep ? "KEEP" : "skip", { "font-size": 15, fill: rows[i].keep ? C.teal : C.dim, "font-weight": 700, opacity: 0 }));
      }
      var note = TX(g, 60, 398, "(toy losses; real k keeps the top 60-70% of tokens, not 2 of 6)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "kept (toy)" },
        { x: 480, c: C.blue, label: "tokens scored (toy)" },
        { x: 760, c: C.orange, label: "real keep ratio" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < anim.length; i++) anim[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < wb.length; i++) {
            var row = Math.floor(i / 2);
            var v = i % 2 ? rows[row].r : rows[row].w;
            wb[i].setAttribute("width", 300 * v / 6 * ease(clamp((t - 0.15 - row * 0.08) / 0.35, 0, 1)));
          }
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["2", "6", "60-70%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — histogram of Δ, cut at top k% ============ */
  step("Rank tokens by excess loss and keep only the top k% — a cut through the Δ histogram.",
    "k = 60% for the 1B model, 70% for 7B; everything right of the dashed line gets gradient",
    function (g) {
      var i, hist = [40, 8, 5, 4, 6, 9, 10, 8, 5, 3, 2], bars = [], right = 0, cutBin = hist.length;
      for (i = hist.length - 1; i >= 0; i--) { right += hist[i]; if (right >= 60) { cutBin = i; break; } }
      for (i = 0; i < hist.length; i++) {
        var x = 80 + i * 64;
        bars.push(S("rect", { x: x, y: 380, width: 52, height: 0, rx: 3, fill: i >= cutBin ? C.teal : C.grey, opacity: i >= cutBin ? 0.9 : 0.75 }, g));
      }
      S("line", { x1: 60, y1: 380, x2: 800, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var cx = 80 + cutBin * 64;
      var cut = S("line", { x1: cx, y1: 150, x2: cx, y2: 380, stroke: C.orange, "stroke-width": 2.2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var cutT = TX(g, cx + 8, 166, "keep top 60% (1B) / 70% (7B)", { "font-size": 15, fill: C.orange, opacity: 0 });
      TX(g, 80, 404, "Δ = excess loss →", { "font-size": 14, fill: C.dim });
      var lab1 = TX(g, 560, 140, "60 tokens kept (teal)", { "font-size": 14, fill: C.teal, opacity: 0 });
      var lab2 = TX(g, 152, 190, "40 skipped (grey): already learned", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "keep (1B)" },
        { x: 480, c: C.teal, label: "keep (7B)" },
        { x: 760, c: C.blue, label: "skipped (1B)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) {
            var h = hist[i] * 4.6 * ease(clamp((t - 0.1 - i * 0.03) / 0.35, 0, 1));
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 380 - h);
          }
          cut.setAttribute("opacity", clamp((t - 0.6) / 0.12, 0, 1));
          cutT.setAttribute("opacity", clamp((t - 0.65) / 0.12, 0, 1));
          lab1.setAttribute("opacity", clamp((t - 0.72) / 0.12, 0, 1));
          lab2.setAttribute("opacity", clamp((t - 0.76) / 0.12, 0, 1));
          cnt.set(t > 0.8 ? ["60%", "70%", "40%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — same loss, only on selected tokens ============ */
  step("Then pretrain selectively: the same CLM loss, applied only through the selected tokens.",
    "gradient effort concentrates on hard-but-learnable tokens; known and garbage tokens are skipped",
    function (g) {
      var i, toks = ["2", "+", "∫", "x", "d", "d", "x", "=", "f", "x"], sel = [0, 2, 3, 5, 6, 8, 9], anim = [];
      for (i = 0; i < 10; i++) {
        var x = 60 + i * 84;
        anim.push(S("rect", { x: x, y: 140, width: 64, height: 36, rx: 7, fill: sel.indexOf(i) >= 0 ? "rgba(45,212,167,0.12)" : "rgba(238,243,248,0.04)", stroke: sel.indexOf(i) >= 0 ? C.teal : C.line, "stroke-width": 1.5, opacity: 0 }, g));
        anim.push(TX(g, x + 32, 164, toks[i], { "font-size": 16, fill: sel.indexOf(i) >= 0 ? C.teal : C.dim, "text-anchor": "middle", opacity: 0 }));
        if (sel.indexOf(i) >= 0) {
          anim.push(S("line", { x1: x + 32, y1: 182, x2: x + 32, y2: 216, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
          anim.push(S("path", { d: "M" + (x + 26) + " 216 L" + (x + 32) + " 226 L" + (x + 38) + " 216 z", fill: C.teal, opacity: 0 }, g));
        }
      }
      var eq = TX(g, 60, 268, "loss = − mean_selected log P(x_i | x_<i)", { "font-size": 17, fill: C.ink, opacity: 0 });
      anim.push(S("path", { d: "M480 232 L480 288", stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g));
      anim.push(S("path", { d: "M474 288 L480 298 L486 288 z", fill: C.teal, opacity: 0 }, g));
      anim.push(S("rect", { x: 330, y: 306, width: 300, height: 44, rx: 9, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.8, opacity: 0 }, g));
      anim.push(TX(g, 480, 334, "update θ — only kept tokens", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      var note = TX(g, 60, 388, "(toy 10-token sequence; teal = selected, ~60-70% in practice)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "tokens selected (toy)" },
        { x: 480, c: C.orange, label: "real keep ratio" },
        { x: 760, c: C.blue, label: "objective" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < anim.length; i++) anim[i].setAttribute("opacity", clamp((t - i * 0.022) / 0.1, 0, 1));
          eq.setAttribute("opacity", clamp((t - 0.55) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["7 / 10", "60-70%", "CLM"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline gains (headline result) ============ */
  step("Headline: selective continual pretraining beats CLM on math and general benchmarks.",
    "Rho-1 vs CLM continual pretraining (Tables 1-2); selection ratio 60% / 70%",
    function (g) {
      var i, rows = [
        { n: "1B math continual pretrain", v: 16.5 },
        { n: "7B math continual pretrain", v: 10.4 },
        { n: "general, 15 benchmarks", v: 6.8 }
      ], bars = [], vls = [];
      TX(g, 420, 122, "average gain over the CLM baseline (%)", { "font-size": 14, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        TX(g, 400, 176 + i * 62, rows[i].n, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: 420, y: 158 + i * 62, width: 0, height: 24, rx: 5, fill: C.teal }, g));
        vls.push(TX(g, 420 + rows[i].v / 20 * 440 + 10, 176 + i * 62, "+" + rows[i].v + "%", { "font-size": 15, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 420, 356, "same facts learned with ~half the gradient work; also uses only 3% of", { "font-size": 14, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 420, 378, "DeepSeekMath-7B's pretraining tokens.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "1B math (avg %)" },
        { x: 480, c: C.teal, label: "7B math (avg %)" },
        { x: 760, c: C.orange, label: "general (avg %)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) {
            var w = rows[i].v / 20 * 440 * ease(clamp((t - 0.12 - i * 0.14) / 0.4, 0, 1));
            bars[i].setAttribute("width", w);
          }
          for (i = 0; i < vls.length; i++) vls[i].setAttribute("opacity", clamp((t - 0.62 - i * 0.05) / 0.15, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.72) / 0.15, 0, 1));
          note2.setAttribute("opacity", clamp((t - 0.76) / 0.15, 0, 1));
          cnt.set(t > 0.8 ? ["+16.5", "+10.4", "+6.8"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Rho-1: train on the tokens that pay", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Score tokens by excess loss vs a reference model, keep top 60-70% — same objective, less work", { "font-size": 17, fill: C.sub });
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