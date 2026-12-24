/* NSA: sparse attention, natively trainable — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/nsa-acl2025.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

  step("Full attention is the long-context bottleneck: every new token reads every past token.",
    "64k decode step: full attention loads all 65,536 KV tokens (Table 4)",
    function (g) {
      TX(g, 480, 124, "one new query (red) must read every past token — 64 tokens drawn for 64,000", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var n = 64, x0 = 80, bw = 10;
      var cells = [], i;
      for (i = 0; i < n; i++) {
        var isQ = i === n - 1;
        cells.push(S("rect", { x: x0 + i * (bw + 2), y: 150, width: bw, height: 40, rx: 2, fill: isQ ? C.red : "#1b2430", stroke: isQ ? C.red : C.line, "stroke-width": 1 }, g));
      }
      TX(g, x0 + (n - 1) * (bw + 2) + bw / 2 + 8, 140, "new query", { "text-anchor": "middle", "font-size": 14, fill: C.red });
      var fan = S("g", { opacity: 0 }, g);
      for (i = 0; i < n - 1; i += 2) {
        S("line", { x1: x0 + i * (bw + 2) + bw / 2, y1: 192, x2: 480, y2: 286, stroke: C.red, "stroke-width": 0.7, opacity: 0.5 }, fan);
      }
      S("circle", { cx: 480, cy: 292, r: 7, fill: C.red }, fan);
      TX(g, 500, 298, "attention reads ALL of them, every step", { "font-size": 15, fill: C.red });
      var bad = TX(g, 480, 356, "cost grows with every token added — training and decoding both pay it", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "KV tokens loaded / query" },
        { x: 480, c: C.sub, label: "context length" },
        { x: 780, c: C.orange, label: "attention cost" }
      ]);
      return {
        update: function (t) {
          var f = ease(clamp(t / 0.4, 0, 1));
          fan.setAttribute("opacity", f);
          bad.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
          ctr.set([
            String(Math.round(65536 * ease(clamp((t - 0.3) / 0.3, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            "64k",
            "O(n²)"
          ]);
        }
      };
    });

  step("Branch 1 — compression: coarse summaries let every query still see the far past.",
    "mlp_compress(kv, block_l = 32, stride_d = 16): about 4,096 summaries for a 64k context",
    function (g) {
      TX(g, 480, 124, "the context is cut into overlapping blocks of 32 tokens and squeezed into summary vectors", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var n = 48, x0 = 80, bw = 12, i;
      for (i = 0; i < n; i++) {
        S("rect", { x: x0 + i * (bw + 2), y: 180, width: bw, height: 40, rx: 2, fill: (i % 8) < 4 ? "#173042" : "#1b2430", stroke: C.line, "stroke-width": 0.8 }, g);
      }
      var blocks = [0, 8, 16, 24, 32, 40];
      for (i = 0; i < blocks.length; i++) {
        var bx = x0 + blocks[i] * (bw + 2) - 2;
        S("rect", { x: bx, y: 176, width: 4 * (bw + 2) + 2, height: 48, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      }
      var ar = arrow(g, 480, 246, 56, C.teal, 2);
      ar.g.setAttribute("transform", "rotate(90 480 246)");
      TX(g, 500, 288, "MLP compress", { "font-size": 15, fill: C.teal });
      var sums = S("g", { opacity: 0 }, g);
      for (i = 0; i < 8; i++) {
        S("rect", { x: 260 + i * 56, y: 320, width: 44, height: 34, rx: 6, fill: "rgba(45,212,167,0.18)", stroke: C.teal, "stroke-width": 1.5 }, sums);
        TX(sums, 282 + i * 56, 342, "s" + (i + 1), { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      }
      TX(g, 480, 396, "≈ 4,096 summaries instead of 64,000 tokens — the far past, kept cheap (real sizes)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "block length" },
        { x: 480, c: C.teal, label: "stride" },
        { x: 780, c: C.teal, label: "summary tokens (64k ctx)" }
      ]);
      return {
        update: function (t) {
          ar.grow(ease(clamp((t - 0.3) / 0.2, 0, 1)));
          sums.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
          ctr.set([
            "32",
            "16",
            String(Math.round(4096 * ease(clamp((t - 0.6) / 0.3, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
          ]);
        }
      };
    });
  step("Branch 2 — selection: the compression scores rank blocks, and the top ones are kept.",
    "softmax(q · cmpᵀ) ranks key blocks → keep the top n = 16 blocks of 64 tokens (1,024 tokens)",
    function (g) {
      TX(g, 480, 124, "blocks of the context, scored by the compression branch's own attention — drawn 64 of 1,024", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var n = 64, x0 = 80, bw = 10, i;
      var rnd = mulberry32(11);
      var score = [], hot = {};
      for (i = 0; i < n; i++) score.push(rnd());
      var order = score.map(function (v, k) { return [v, k]; }).sort(function (a, b) { return b[0] - a[0]; });
      for (i = 0; i < 16; i++) hot[order[i][1]] = true;
      for (i = 0; i < n; i++) {
        var isHot = !!hot[i];
        S("rect", { x: x0 + i * (bw + 2), y: 180, width: bw, height: isHot ? 70 : 40 + score[i] * 24, rx: 2, fill: isHot ? "rgba(245,166,35,0.35)" : "#1b2430", stroke: isHot ? C.orange : C.line, "stroke-width": isHot ? 1.5 : 0.8 }, g);
      }
      TX(g, 80, 290, "attention score per block (from branch 1 — no extra pass)", { "font-size": 14, fill: C.dim });
      var q = TX(g, 860, 150, "query q", { "text-anchor": "end", "font-size": 15, fill: C.red });
      var sel = TX(g, 480, 330, "top 16 blocks (orange) = 1,024 tokens of key evidence, kept in full", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "blocks kept (of 1,024)" },
        { x: 480, c: C.orange, label: "tokens kept" },
        { x: 780, c: C.sub, label: "extra scoring cost" }
      ]);
      return {
        update: function (t) {
          sel.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
          ctr.set([
            String(Math.round(16 * ease(clamp((t - 0.35) / 0.25, 0, 1)))),
            String(Math.round(1024 * ease(clamp((t - 0.45) / 0.25, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            "none"
          ]);
        }
      };
    });

  step("Branch 3 — a sliding local window, plus a learned gate that mixes all three.",
    "o = g0·o_cmp + g1·o_sel + g2·o_win with g = sigmoid(gate(q)), learned per head",
    function (g) {
      TX(g, 480, 124, "the window keeps the recent tokens; the gate decides per head how much each branch counts", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var n = 48, x0 = 80, bw = 12, i;
      for (i = 0; i < n; i++) {
        var isWin = i >= n - 8;
        S("rect", { x: x0 + i * (bw + 2), y: 170, width: bw, height: 36, rx: 2, fill: isWin ? "rgba(90,167,240,0.4)" : "#1b2430", stroke: isWin ? C.blue : C.line, "stroke-width": isWin ? 1.5 : 0.8 }, g);
      }
      TX(g, x0 + (n - 4) * (bw + 2), 152, "window: last 512 tokens", { "text-anchor": "middle", "font-size": 14, fill: C.blue });
      var inputs = [
        { y: 250, lab: "compressed", c: C.teal },
        { y: 290, lab: "selected", c: C.orange },
        { y: 330, lab: "window", c: C.blue }
      ];
      var gateBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 262, width: 120, height: 56, rx: 10, fill: "#131a22", stroke: C.ink, "stroke-width": 1.5 }, gateBox);
      TX(gateBox, 490, 286, "gate", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(gateBox, 490, 308, "g = σ(gate(q))", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var wires = [];
      for (i = 0; i < 3; i++) {
        var w = S("line", { x1: 300, y1: inputs[i].y + 8, x2: 430, y2: 290, stroke: inputs[i].c, "stroke-width": 2, opacity: 0 }, g);
        wires.push(w);
        TX(g, 150, inputs[i].y + 13, inputs[i].lab, { "font-size": 15, "font-weight": 700, fill: inputs[i].c });
        S("rect", { x: 220, y: inputs[i].y, width: 74, height: 18, rx: 4, fill: inputs[i].c, opacity: 0.35 }, g);
      }
      var out = arrow(g, 550, 290, 80, C.teal, 2.5);
      var oTxt = TX(g, 650, 296, "o = g0·cmp + g1·sel + g2·win", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "window tokens" },
        { x: 480, c: C.ink, label: "gates learned" },
        { x: 780, c: C.teal, label: "per" }
      ]);
      return {
        update: function (t) {
          gateBox.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          for (var k = 0; k < 3; k++) {
            var e = ease(clamp((t - 0.5 - k * 0.08) / 0.15, 0, 1));
            wires[k].setAttribute("opacity", e);
            wires[k].setAttribute("stroke-width", 1 + 2 * e);
          }
          out.grow(ease(clamp((t - 0.72) / 0.15, 0, 1)));
          oTxt.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
          ctr.set(["512", ease(clamp((t - 0.4) / 0.3, 0, 1)) > 0.5 ? "3" : "0", "head"]);
        }
      };
    });
  step("The bill at the end: NSA loads under 9% of the KV tokens full attention does.",
    "4,096 compressed + 1,024 selected + 512 window = 5,632 of 65,536 tokens (Table 4)",
    function (g) {
      TX(g, 480, 124, "KV tokens loaded per decode step at 64k context — same axis, same scale", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var maxW = 640, scale = maxW / 65536;
      TX(g, 120, 190, "Full attention", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var fullBar = S("rect", { x: 120, y: 202, width: maxW, height: 44, rx: 6, fill: "rgba(244,88,122,0.4)", stroke: C.red, "stroke-width": 1.5 }, g);
      var fullTxt = TX(g, 120 + maxW / 2, 230, "65,536", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.red, opacity: 0 });
      TX(g, 120, 296, "NSA", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var segs = [
        { w: 4096 * scale, c: C.teal, lab: "4,096 cmp" },
        { w: 1024 * scale, c: C.orange, lab: "1,024 sel" },
        { w: 512 * scale, c: C.blue, lab: "512 win" }
      ];
      var segEls = [], sx = 120;
      for (var i = 0; i < 3; i++) {
        segEls.push(S("rect", { x: sx, y: 308, width: Math.max(segs[i].w, 3), height: 44, rx: 3, fill: segs[i].c, opacity: 0.45, stroke: segs[i].c, "stroke-width": 1.2 }, g));
        sx += segs[i].w;
      }
      var nsaTxt = TX(g, 480, 336, "5,632 total  →  8.6% of the work", { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      var legend = [
        { x: 120, c: C.teal, lab: "compressed summaries" },
        { x: 340, c: C.orange, lab: "selected blocks" },
        { x: 530, c: C.blue, lab: "local window" }
      ];
      for (i = 0; i < 3; i++) {
        S("rect", { x: legend[i].x, y: 388, width: 14, height: 14, rx: 3, fill: legend[i].c, opacity: 0.5 }, g);
        TX(g, legend[i].x + 20, 400, legend[i].lab, { "font-size": 14, fill: C.sub });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "KV tokens loaded (NSA)" },
        { x: 480, c: C.sub, label: "full attention loads" },
        { x: 780, c: C.teal, label: "share of the work" }
      ]);
      return {
        update: function (t) {
          fullBar.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          fullTxt.setAttribute("opacity", ease(clamp((t - 0.15) / 0.15, 0, 1)));
          for (var k = 0; k < 3; k++) {
            segEls[k].setAttribute("opacity", 0.45 * ease(clamp((t - 0.35 - k * 0.1) / 0.12, 0, 1)));
          }
          nsaTxt.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
          ctr.set([
            String(Math.round(5632 * ease(clamp((t - 0.35) / 0.35, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            "65,536",
            (8.6 * ease(clamp((t - 0.7) / 0.2, 0, 1))).toFixed(1) + "%"
          ]);
        }
      };
    });

  step("Trained from scratch it matches — and sometimes beats — full attention.",
    "27B MoE pretrained on 270B tokens; kernels: 9.0× forward, 6.0× backward, 11.6× decode (Tables 1–4)",
    function (g) {
      TX(g, 480, 124, "accuracy is not lost: NSA even wins on the long-generation benchmark", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        { lab: "AIME24, 8k gen", a: 0.046, b: 0.121, fmt: function (v) { return v.toFixed(3); } },
        { lab: "LongBench avg", a: 0.437, b: 0.469, fmt: function (v) { return v.toFixed(3); } },
        { lab: "Benchmarks avg", a: 0.443, b: 0.456, fmt: function (v) { return v.toFixed(3); } }
      ];
      var i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 165 + i * 62;
        TX(g, 60, y + 4, r.lab, { "font-size": 15, fill: C.sub });
        var wa = r.a / 0.5 * 320, wb = r.b / 0.5 * 320;
        S("rect", { x: 250, y: y - 8, width: wa, height: 14, rx: 3, fill: C.dim }, g);
        TX(g, 250 + wa + 10, y + 4, r.fmt(r.a), { "font-size": 14, fill: C.dim });
        S("rect", { x: 250, y: y + 10, width: wb, height: 14, rx: 3, fill: C.teal }, g);
        TX(g, 250 + wb + 10, y + 22, r.fmt(r.b), { "font-size": 14, fill: C.teal, "font-weight": 700 });
      }
      TX(g, 600, 173, "Full Attn", { "font-size": 14, fill: C.dim });
      TX(g, 600, 191, "NSA", { "font-size": 14, fill: C.teal });
      var badges = [
        { x: 720, lab: "9.0×", sub: "fwd kernel" },
        { x: 840, lab: "11.6×", sub: "decode" }
      ];
      for (i = 0; i < 2; i++) {
        var b = badges[i];
        S("rect", { x: b.x - 40, y: 240, width: 100, height: 74, rx: 8, fill: "rgba(45,212,167,0.1)", stroke: C.teal, "stroke-width": 1.5 }, g);
        TX(g, b.x + 10, 272, b.lab, { "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: C.teal });
        TX(g, b.x + 10, 298, b.sub, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      }
      var note = TX(g, 60, 396, "AIME24 8k: 0.046 → 0.121 is 2.6× — sparse + trainable, not a compromise (toy-free, real numbers)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "LongBench avg (NSA)" },
        { x: 480, c: C.teal, label: "fwd kernel speedup @64k" },
        { x: 780, c: C.teal, label: "decode speedup @64k" }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
          ctr.set([
            (0.437 + 0.032 * ease(clamp((t - 0.3) / 0.3, 0, 1))).toFixed(3),
            (1 + 8 * ease(clamp((t - 0.4) / 0.25, 0, 1))).toFixed(1) + "×",
            (1 + 10.6 * ease(clamp((t - 0.5) / 0.25, 0, 1))).toFixed(1) + "×"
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
    TX(svg, 40, 54, "NSA: sparse attention, natively trainable", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Three cheap branches replace full attention at 64k — equal quality, far faster.", { "font-size": 17, fill: C.sub });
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