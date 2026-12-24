/* CTC (Connectionist Temporal Classification) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-ctc.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956"
  };
  /* symbol colours for CTC: blank / c / a / t */
  var SYM_C = { "-": C.grey, "c": C.orange, "a": C.teal, "t": C.blue };

  /* ---------- toy model (labelled toy numbers throughout) ---------- */
  /* per-frame distribution over {-, c, a, t}; columns sum to 1.00 */
  var T = 7;
  var PF = [
    { "-": .40, "c": .50, "a": .05, "t": .05 },
    { "-": .30, "c": .15, "a": .50, "t": .05 },
    { "-": .30, "c": .10, "a": .50, "t": .10 },
    { "-": .40, "c": .10, "a": .10, "t": .40 },
    { "-": .40, "c": .05, "a": .10, "t": .45 },
    { "-": .60, "c": .10, "a": .20, "t": .10 },
    { "-": .70, "c": .10, "a": .10, "t": .10 }
  ];
  var PATHS = [
    { p: "caa-t--", prob: 0.0094 },
    { p: "caatt--", prob: 0.0094 },
    { p: "caat---", prob: 0.0084 },
    { p: "c-att--", prob: 0.0057 }
  ];
  var P_CAT = 0.137;          /* sum over all 351 valid paths (verified) */
  var N_VALID = 351, N_ALL = 16384;

  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
  }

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

  /* ============ scene 1 — the problem: frames without labels ============ */
  step("Audio “cat” becomes 7 frames. Each frame emits one symbol — or blank.",
    "7 frames × 4 choices (blank, c, a, t) = 4⁷ = 16,384 possible outputs — we only want “cat”",
    function (g) {
      var d = "", x;
      for (x = 0; x <= 880; x += 2)
        d += (x === 0 ? "M" : "L") + (40 + x) + " " + (130 - waveY(x) * 38).toFixed(1);
      var path = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-linejoin": "round" }, g);
      var len = path.getTotalLength();
      path.setAttribute("stroke-dasharray", len);
      TX(g, 40, 168, "audio: “cat”", { "font-size": 15, fill: C.dim });
      S("path", { d: "M480 184 L480 206 M474 198 L480 208 L486 198", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var size = 54, pitch = 86, x0 = (960 - T * pitch) / 2 + 8, y = 220, i;
      var boxes = [], labs = [];
      for (i = 0; i < T; i++) {
        boxes.push(S("rect", { x: x0 + i * pitch, y: y, width: size, height: size, rx: 8, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, g));
        labs.push(TX(g, x0 + i * pitch + size / 2, y + size + 24, "t" + (i + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" }));
      }
      var syms = ["–", "c", "a", "t"], names = ["blank", "c", "a", "t"], cx = 250, j;
      for (j = 0; j < 4; j++) {
        S("rect", { x: cx + j * 130, y: 336, width: 34, height: 34, rx: 6, fill: SYM_C[syms[j]] }, g);
        TX(g, cx + j * 130 + 44, 360, names[j], { "font-size": 16, fill: C.sub });
      }
      TX(g, 40, 360, "each frame can emit:", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "audio frames" },
        { x: 480, c: C.orange, label: "choices per frame" },
        { x: 780, c: C.blue, label: "possible outputs (4⁷)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          path.setAttribute("stroke-dashoffset", len * (1 - clamp(e * 2, 0, 1)));
          for (i = 0; i < T; i++) {
            var on = clamp(e * T - i + 0.5, 0, 1);
            boxes[i].setAttribute("opacity", on);
            labs[i].setAttribute("opacity", on);
          }
          ctr.set([fmt(T), fmt(4), fmt(N_ALL)]);
        }
      };
    });

  /* ============ scene 2 — per-frame probabilities (toy) ============ */
  step("Each frame gets probabilities over {blank, c, a, t}. (Toy numbers.)",
    "toy per-frame table — every column sums to 1.00; no frame knows which letter it is yet",
    function (g) {
      legend(g, [
        { c: C.grey, label: "blank" }, { c: C.orange, label: "c" },
        { c: C.teal, label: "a" }, { c: C.blue, label: "t" }
      ], 122);
      var base = 340, hMax = 170, x0 = 130, pitch = 112, bw = 19, bgap = 4, i, j;
      var syms = ["-", "c", "a", "t"], bars = [];
      S("line", { x1: x0 - 16, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < T; i++) {
        var colx = x0 + i * pitch, row = [];
        for (j = 0; j < 4; j++) {
          var p = PF[i][syms[j]], h = p * hMax;
          var bx = colx + j * (bw + bgap);
          var r = S("rect", { x: bx, y: base, width: bw, height: 0, rx: 2, fill: SYM_C[syms[j]] }, g);
          row.push({ r: r, h: h, p: p });
        }
        bars.push(row);
        TX(g, colx + 2 * (bw + bgap) - 2, base + 24, "frame " + (i + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        for (j = 0; j < 4; j++)
          TX(g, colx + j * (bw + bgap) + bw / 2, base + 46, PF[i][syms[j]].toFixed(2), {
            "font-size": 11.5, fill: SYM_C[syms[j]], "text-anchor": "middle"
          });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frames" },
        { x: 480, c: C.orange, label: "symbols per frame" },
        { x: 780, c: C.blue, label: "sum of each column" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, j2;
          for (i2 = 0; i2 < T; i2++)
            for (j2 = 0; j2 < 4; j2++) {
              var on = clamp(e * T - i2, 0, 1), b = bars[i2][j2];
              var h = b.h * on;
              b.r.setAttribute("height", h);
              b.r.setAttribute("y", base - h);
            }
          ctr.set([fmt(T), fmt(4), "1.00"]);
        }
      };
    });

  /* ============ scene 3 — many paths, same word ============ */
  step("A path gives every frame a symbol. Many paths spell the same word.",
    "merge repeats, drop blanks → “caa-t--”, “caatt--”, “c-att--” all collapse to “cat”",
    function (g) {
      var rows = [
        { path: "caa-t--", y: 160 },
        { path: "caatt--", y: 236 },
        { path: "c-att--", y: 312 }
      ], size = 44, pitch = 56, x0 = 210, i, j;
      TX(g, 40, 140, "three example paths over 7 frames:", { "font-size": 16, fill: C.sub });
      var groups = [];
      for (i = 0; i < rows.length; i++) {
        var tiles = [], texts = [];
        for (j = 0; j < 7; j++) {
          var ch = rows[i].path[j];
          tiles.push(S("rect", {
            x: x0 + j * pitch, y: rows[i].y, width: size, height: size, rx: 6,
            fill: "#1a222c", stroke: ch === "-" ? C.line : SYM_C[ch], "stroke-width": ch === "-" ? 1 : 1.8, opacity: 0
          }, g));
          texts.push(TX(g, x0 + j * pitch + size / 2, rows[i].y + size / 2 + 7, ch === "-" ? "–" : ch, {
            "font-size": 20, "font-family": "monospace", fill: ch === "-" ? C.dim : C.ink,
            "text-anchor": "middle", opacity: 0
          }));
        }
        var badge = TX(g, x0 + 7 * pitch + 26, rows[i].y + size / 2 + 8, "→  cat", {
          "font-size": 20, "font-weight": 700, fill: C.teal, opacity: 0
        });
        groups.push({ tiles: tiles, texts: texts, badge: badge });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frames per path" },
        { x: 480, c: C.orange, label: "paths shown" },
        { x: 780, c: C.blue, label: "words they spell" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, j2;
          for (i2 = 0; i2 < groups.length; i2++) {
            var rowOn = clamp(e * 3 - i2, 0, 1), gr = groups[i2];
            for (j2 = 0; j2 < 7; j2++) {
              var on = clamp(rowOn * 8 - j2, 0, 1);
              gr.tiles[j2].setAttribute("opacity", on);
              gr.texts[j2].setAttribute("opacity", on);
            }
            gr.badge.setAttribute("opacity", clamp(rowOn * 8 - 7, 0, 1));
          }
          ctr.set([fmt(T), String(Math.min(3, Math.floor(e * 3) + (e > 0 ? 1 : 0))), "cat"]);
        }
      };
    });

  /* ============ scene 4 — the collapse rule ============ */
  step("Collapse rule: merge identical neighbours, then delete the blanks.",
    "“caa-t--” → merge “aa” → drop “–” → “cat” — CTC only cares about the final word",
    function (g) {
      var ch = "caa-t--", size = 56, pitch = 76, x0 = (960 - 7 * pitch) / 2 + 8, y = 190, i;
      var surv = [0, 1, 4];                      /* c, a, t positions */
      var tiles = [], texts = [];
      for (i = 0; i < 7; i++) {
        var c0 = ch[i], keep = surv.indexOf(i) >= 0;
        tiles.push(S("rect", {
          x: x0 + i * pitch, y: y, width: size, height: size, rx: 7,
          fill: "#1a222c", stroke: c0 === "-" ? C.line : SYM_C[c0], "stroke-width": 1.8
        }, g));
        texts.push(TX(g, x0 + i * pitch + size / 2, y + size / 2 + 8, c0 === "-" ? "–" : c0, {
          "font-size": 24, "font-family": "monospace", fill: c0 === "-" ? C.dim : C.ink, "text-anchor": "middle"
        }));
      }
      var step1 = TX(g, 480, 320, "1 · merge repeated neighbours:  “caa” → “ca”", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var step2 = TX(g, 480, 350, "2 · delete blanks:  “ca-t--” → “cat”", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var out = TX(g, 480, 412, "cat", { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* duplicate tile (i=2) and blank tiles (3,5,6) fade; survivors slide together */
      var finX = (960 - 3 * pitch) / 2 + 8;
      return {
        update: function (t) {
          var fade = ease(clamp((t - 0.35) / 0.25, 0, 1));
          var move = ease(clamp((t - 0.6) / 0.35, 0, 1));
          for (i = 0; i < 7; i++) {
            var si = surv.indexOf(i), keep = si >= 0;
            var op = keep ? 1 : 1 - 0.88 * fade;
            tiles[i].setAttribute("opacity", op);
            texts[i].setAttribute("opacity", op);
            var nx = keep ? finX + si * pitch : x0 + i * pitch;
            var x = lerp(x0 + i * pitch, nx, move);
            tiles[i].setAttribute("x", x);
            texts[i].setAttribute("x", x + size / 2);
          }
          step1.setAttribute("opacity", clamp(t / 0.1, 0, 1));
          step2.setAttribute("opacity", clamp((t - 0.45) / 0.15, 0, 1));
          out.setAttribute("opacity", move);
        }
      };
    });

  /* ============ scene 5 — CTC sums all valid paths ============ */
  step("The probability of “cat” is the sum over every valid path.",
    "P(“cat”) = 0.0094 + 0.0094 + 0.0084 + 0.0057 + ≈0.104 (347 more paths) = 0.137  (toy)",
    function (g) {
      var rows = [
        { name: "caa-t--", v: 0.0094 },
        { name: "caatt--", v: 0.0094 },
        { name: "caat---", v: 0.0084 },
        { name: "c-att--", v: 0.0057 },
        { name: "347 more paths combined", v: 0.1041 }
      ];
      var x0 = 330, y0 = 150, rh = 44, bw = 380, maxV = 0.1041, i;
      TX(g, 40, 130, "path probabilities (toy numbers):", { "font-size": 16, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < rows.length; i++) {
        var y = y0 + i * rh, last = i === rows.length - 1;
        TX(g, 40, y + 20, rows[i].name, { "font-size": 16, fill: last ? C.sub : C.ink, "font-family": last ? "inherit" : "monospace" });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 26, rx: 4, fill: last ? C.grey : C.teal }, g));
        labs.push(TX(g, x0 + 10, y + 19, rows[i].v.toFixed(4), { "font-size": 15, fill: C.sub, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "valid paths (of 16,384)" },
        { x: 480, c: C.orange, label: "P(“cat”) summed so far" },
        { x: 780, c: C.blue, label: "target word" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), sum = 0, i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var on = clamp(e * (rows.length + 1) - i2, 0, 1);
            var w = rows[i2].v / maxV * bw * on;
            bars[i2].setAttribute("width", w);
            labs[i2].setAttribute("x", x0 + w + 10);
            labs[i2].setAttribute("opacity", on > 0.6 ? 1 : 0);
            sum += rows[i2].v * on;
          }
          ctr.set([fmt(N_VALID), sum.toFixed(3), "cat"]);
        }
      };
    });

  /* ============ scene 6 — the loss ============ */
  step("Training just maximises P(target): loss = −ln P(“cat”).",
    "loss = −ln P(“cat”):  P = 0.01 → 4.61,  P = 0.137 → 1.98  (toy numbers)",
    function (g) {
      var base = 380, hMax = 165, i;
      var cols = [
        { x: 300, loss: 4.61, p: "P = 0.01", c: C.red, lab: "start of training" },
        { x: 620, loss: 1.98, p: "P = 0.137", c: C.teal, lab: "after training" }
      ];
      var bars = [], tops = [];
      for (i = 0; i < 2; i++) {
        var h = cols[i].loss / 4.61 * hMax;
        bars.push(S("rect", { x: cols[i].x - 45, y: base, width: 90, height: 0, rx: 5, fill: cols[i].c }, g));
        tops.push(TX(g, cols[i].x, base - h - 12, cols[i].loss.toFixed(2), { "font-size": 26, "font-weight": 800, fill: cols[i].c, "text-anchor": "middle", opacity: 0 }));
        TX(g, cols[i].x, base + 26, cols[i].p, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        TX(g, cols[i].x, base + 48, cols[i].lab, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 480, 140, "loss = −ln P(“cat”)      (higher P → lower loss)", { "font-size": 19, fill: C.sub, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "loss now" },
        { x: 480, c: C.orange, label: "P(“cat”) now" },
        { x: 780, c: C.blue, label: "target" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 2; i++) {
            var on = clamp(e * 2 - i, 0, 1);
            var h = cols[i].loss / 4.61 * hMax * on;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            tops[i].setAttribute("opacity", on > 0.9 ? 1 : 0);
          }
          ctr.set([e >= 0.999 ? "1.98" : "4.61", e >= 0.999 ? "0.137" : "0.01", "cat"]);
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
    TX(svg, 40, 54, "How CTC lines audio up with text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "No frame-level labels needed: CTC sums every frame path that collapses to the right word.",
      { "font-size": 17, fill: C.sub });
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