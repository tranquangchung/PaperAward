/* assets/anim/nucleus-sampling-iclr2020.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/nucleus-sampling-iclr2020.js"></script>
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

  /* ================= scene 1 — beam text is "less surprising" than human text ================= */
  step(
    "Figure 2: per-token probability under GPT-2 Large. Beam search (blue) sits at ~1 every step - less surprising - yet repeats the same phrase verbatim. Human text (orange) varies 0.05-0.95 and stays informative. Maximizing probability is the wrong target.",
    "Beam-16 perplexity 1.48 and greedy 1.50 vs human 12.38: the 'best' text is the degenerate one",
    function (g) {
      var i;
      var L = 70, R = 460, T = 120, B = 390;
      function Y(v) { return B - v * (B - T); }
      function X(i, n) { return L + (i / (n - 1)) * (R - L); }
      S("rect", { x: L, y: T - 10, width: R - L, height: B - T + 20, fill: "rgba(255,255,255,.02)", stroke: C.line }, g);
      [0, 0.5, 1].forEach(function (v) {
        S("line", { x1: L, y1: Y(v), x2: R, y2: Y(v), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, L - 8, Y(v) + 5, v.toFixed(1), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      });
      TX(g, (L + R) / 2, B + 26, "timestep", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var beam = [1.0, 0.99, 1.0, 0.98, 0.99, 1.0, 0.93, 0.97, 0.99, 0.9, 0.96, 0.99, 0.98, 1.0, 0.99, 1.0];
      var hum = [0.95, 0.5, 0.15, 0.6, 0.9, 0.3, 0.08, 0.55, 0.95, 0.4, 0.12, 0.7, 0.95, 0.5, 0.2, 0.8];
      var clip = S("clipPath", { id: "ns1clip" }, g);
      var cr = S("rect", { x: L - 4, y: T - 14, width: 0, height: B - T + 30 }, clip);
      var cg = S("g", { "clip-path": "url(#ns1clip)" }, g);
      var pb = S("polyline", { points: beam.map(function (v, j) { return X(j, beam.length) + "," + Y(v); }).join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, cg);
      var ph = S("polyline", { points: hum.map(function (v, j) { return X(j, hum.length) + "," + Y(v); }).join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, cg);
      void pb; void ph;
      TX(g, 500, 130, "BEAM SEARCH", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      TX(g, 500, 152, "...an overview of the current state-of-the- ", { "font-size": 13, fill: C.sub });
      TX(g, 500, 170, "art in the field of computer vision and", { "font-size": 13, fill: C.sub });
      TX(g, 500, 188, "machine learning, and an overview of the", { "font-size": 13, fill: C.sub });
      TX(g, 500, 206, "current state-of-the-art... (repeats)", { "font-size": 13, fill: C.red });
      TX(g, 500, 244, "HUMAN", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 500, 266, "...which grant increased life span and", { "font-size": 13, fill: C.sub });
      TX(g, 500, 284, "three years warranty. The Antec HCG series", { "font-size": 13, fill: C.sub });
      TX(g, 500, 302, "consists of five models... (moves on)", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "human perplexity" },
        { x: 480, c: C.red, label: "beam-16 perplexity" },
        { x: 800, c: C.blue, label: "greedy repetition %" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cr.setAttribute("width", e * (R - L + 12));
          ctr.set([e > 0.5 ? "12.38" : "—", e > 0.7 ? "1.48" : "—", e > 0.9 ? "73.66" : "—"]);
        }
      };
    });

  /* ================= scene 2 — the repetition feedback loop ================= */
  step(
    "Figure 4: once a phrase is emitted, the model assigns it higher probability at every repetition - a positive feedback loop that traps greedy and beam decoders. It holds for phrases of any length, even random ones. This is why loops grow mid-generation.",
    "Repetition rate: greedy 73.66%, beam-16 28.94%, pure sampling 0.22% (Table 1)",
    function (g) {
      var i;
      TX(g, 60, 122, "P(phrase) after each repetition", { "font-size": 14, fill: C.sub });
      var base = 330, hs = [46, 92, 148, 210];
      var bars = [];
      for (i = 0; i < 4; i++) {
        var x = 110 + i * 105;
        var r = S("rect", { x: x, y: base, width: 62, height: 0, rx: 4, fill: i === 3 ? C.red : C.orange }, g);
        TX(g, x + 31, base + 24, "rep " + (i + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        bars.push(r);
      }
      var loop = arrow(g, 480, 150, 150, 150, C.red, "6 5");
      loop[0].setAttribute("opacity", 0); loop[1].setAttribute("opacity", 0);
      TX(g, 315, 138, "each repetition feeds the next", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(g, 60, 386, "human text rarely loops, even though the model gives loops high probability (Fig. 4)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 560, c: C.red, label: "greedy rep %" },
        { x: 700, c: C.orange, label: "beam-16 rep %" },
        { x: 850, c: C.teal, label: "sampling rep %" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            var a = clamp((e - 0.05 - i * 0.16) * 3.5, 0, 1);
            bars[i].setAttribute("height", hs[i] * a);
            bars[i].setAttribute("y", base - hs[i] * a);
          }
          var la = clamp((e - 0.72) * 4, 0, 1);
          loop[0].setAttribute("opacity", la); loop[1].setAttribute("opacity", la);
          ctr.set([e > 0.7 ? "73.66" : "—", e > 0.8 ? "28.94" : "—", e > 0.9 ? "0.22" : "—"]);
        }
      };
    });
  /* ================= scene 3 — flat vs peaked: one fixed k cannot fit both ================= */
  step(
    "Figure 5: after a generic prompt ('She said') the distribution is flat - hundreds of moderate tokens, so a small k cuts real options. After 'I ate the' it is peaked - a large k admits junk tail tokens that renormalization then boosts. Top-k's cut is fixed; the model's confidence is not.",
    "k = 40 gives HUSE 0.19 and 0.78% repetition; k = 640 needs a huge k just to work (Table 1)",
    function (g) {
      var i;
      var base = 320;
      function panel(x0, label, probs, col, cutV, cutTxt, cutCol) {
        TX(g, x0, 122, label, { "font-size": 14, fill: col, "font-weight": 700 });
        var bars = [];
        for (i = 0; i < probs.length; i++) {
          var x = x0 + i * 34;
          var h = probs[i] * 240;
          bars.push(S("rect", { x: x, y: base, width: 24, height: 0, rx: 3, fill: col }, g));
          bars[i]._h = h;
        }
        var ln = S("line", { x1: x0 - 6, y1: base, x2: x0 + probs.length * 34 + 6, y2: base, stroke: cutCol, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
        ln._y = base - cutV * 240;
        var lb = TX(g, x0 + probs.length * 34 + 12, ln._y + 5, cutTxt, { "font-size": 13, fill: cutCol });
        return { bars: bars, ln: ln, lb: lb };
      }
      var flat = panel(80, "FLAT — 'She said'", [0.5, 0.46, 0.45, 0.43, 0.41, 0.39, 0.37, 0.05], C.orange, 0.44, "small k cuts here", C.red);
      var peaked = panel(520, "PEAKED — 'I ate the'", [0.02, 0.01, 0.05, 0.02, 0.01, 0.8, 0.72, 0.04], C.purple, 0.1, "large k admits junk", C.red);
      TX(g, 80, 372, "one k cannot fit both shapes — the nucleus moves the cut with the probability mass instead", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "top-k tested" },
        { x: 480, c: C.purple, label: "top-k tested" },
        { x: 800, c: C.red, label: "HUSE at k=40" }
      ]);
      void flat; void peaked;
      return {
        update: function (t) {
          var e = ease(t);
          [flat, peaked].forEach(function (p, pi) {
            for (i = 0; i < p.bars.length; i++) {
              var a = clamp((e - 0.05 - pi * 0.1 - i * 0.05) * 3, 0, 1);
              p.bars[i].setAttribute("height", p.bars[i]._h * a);
              p.bars[i].setAttribute("y", base - p.bars[i]._h * a);
            }
            var la = clamp((e - 0.6 - pi * 0.12) * 3, 0, 1);
            p.ln.setAttribute("y1", base - (base - p.ln._y) * la);
            p.ln.setAttribute("y2", base - (base - p.ln._y) * la);
            p.lb.setAttribute("opacity", la);
          });
          ctr.set([e > 0.7 ? "40" : "—", e > 0.8 ? "640" : "—", e > 0.9 ? "0.19" : "—"]);
        }
      };
    });

  /* ================= scene 4 — the nucleus cut at p = 0.95 ================= */
  step(
    "Nucleus sampling (eqs. 2-3): sort tokens by probability, accumulate mass until it reaches p = 0.95, renormalize by the nucleus mass p-hat, sample. Here the first 6 tokens hold 0.98 of the mass, so the nucleus is 6 wide and the 0.02 tail is dropped; in peaked contexts it would be 1-2 wide.",
    "P~(x) = P(x)/p-hat inside the nucleus, 0 outside — the cut follows mass, not a count",
    function (g) {
      var i;
      var probs = [0.42, 0.23, 0.14, 0.09, 0.06, 0.04, 0.02];
      var base = 320, x0 = 90, bw = 40, gap = 64;
      var cum = [], s = 0;
      for (i = 0; i < probs.length; i++) { s += probs[i]; cum.push(s); }
      S("line", { x1: x0 - 20, y1: base, x2: x0 + 7 * gap + 20, y2: base, stroke: C.line }, g);
      var bars = [];
      for (i = 0; i < probs.length; i++) {
        var x = x0 + i * gap;
        var h = probs[i] * 420;
        bars.push(S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: i < 6 ? C.teal : C.gray }, g));
        bars[i]._h = h;
        TX(g, x + bw / 2, base + 22, probs[i].toFixed(2), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var nuc = S("rect", { x: x0 - 8, y: 130, width: 6 * gap + 16, height: base - 130 + 6, rx: 8, fill: "rgba(45,212,167,.08)", stroke: C.teal, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var p95 = S("line", { x1: x0 - 20, y1: base - 0.95 * 200, x2: x0 + 7 * gap + 20, y2: base - 0.95 * 200, stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0 }, g);
      TX(g, x0 + 7 * gap + 26, base - 0.95 * 200 + 5, "p = 0.95", { "font-size": 14, fill: C.purple, opacity: 0 })
        .setAttribute("opacity", 0);
      var p95lb = g.lastChild;
      var cpts = cum.map(function (v, j) { return (x0 + j * gap + bw / 2) + "," + (base - v * 200); }).join(" ");
      var cl = S("polyline", { points: cpts, fill: "none", stroke: C.blue, "stroke-width": 2.5, opacity: 0 }, g);
      var cdots = cum.map(function (v, j) { return dot(g, x0 + j * gap + bw / 2, base - v * 200, 4, C.blue); });
      cdots.forEach(function (d) { d.setAttribute("opacity", 0); });
      TX(g, 90, 386, "nucleus = 6 tokens, p-hat = 0.98 → renormalized: 0.43, 0.23, 0.14, 0.09, 0.06, 0.04", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 160, c: C.purple, label: "threshold p" },
        { x: 480, c: C.teal, label: "nucleus repetition %" },
        { x: 800, c: C.blue, label: "nucleus Self-BLEU4" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var a = clamp((e - 0.04 - i * 0.07) * 3, 0, 1);
            bars[i].setAttribute("height", bars[i]._h * a);
            bars[i].setAttribute("y", base - bars[i]._h * a);
          }
          var ca = clamp((e - 0.5) * 2.5, 0, 1);
          cl.setAttribute("opacity", ca);
          cdots.forEach(function (d) { d.setAttribute("opacity", ca); });
          var na = clamp((e - 0.7) * 3.3, 0, 1);
          nuc.setAttribute("opacity", na);
          p95.setAttribute("opacity", na);
          p95lb.setAttribute("opacity", na);
          ctr.set([e > 0.6 ? "0.95" : "—", e > 0.8 ? "0.36" : "—", e > 0.9 ? "0.32" : "—"]);
        }
      };
    });
  /* ================= scene 5 — headline: HUSE from Table 1 ================= */
  step(
    "Headline (Table 1): HUSE, the human-typicality score, ranks every decoder. top-k=40 collapses at 0.19; pure sampling reaches 0.67; nucleus p=0.95 scores 0.97 - the highest of all methods, alongside Self-BLEU4 0.32 and repetition 0.36%, both near human values.",
    "Nucleus p=0.95: HUSE 0.97, perplexity 13.13 vs human 12.38 — closest to human text of all decoders",
    function (g) {
      var i;
      var rows = [
        { n: "Top-k = 40", v: "0.19", w: 0.19, c: C.red },
        { n: "Pure sampling", v: "0.67", w: 0.67, c: C.orange },
        { n: "Sampling t=0.9", v: "0.79", w: 0.79, c: C.orange },
        { n: "Top-k = 640", v: "0.94", w: 0.94, c: C.blue },
        { n: "Nucleus p=0.95", v: "0.97", w: 0.97, c: C.teal }
      ];
      var X0 = 300, TW = 560;
      TX(g, 60, 122, "HUSE (human typicality, higher = closer to human)", { "font-size": 14, fill: C.sub });
      var bars = [], vals = [];
      for (i = 0; i < rows.length; i++) {
        var y = 146 + i * 50;
        TX(g, 60, y + 22, rows[i].n, { "font-size": 16, fill: C.ink, "font-weight": i === 4 ? 800 : 400 });
        S("rect", { x: X0, y: y, width: TW, height: 30, rx: 6, fill: "rgba(255,255,255,.04)" }, g);
        bars.push(S("rect", { x: X0, y: y, width: 0, height: 30, rx: 6, fill: rows[i].c }, g));
        vals.push(TX(g, X0 + 10, y + 22, rows[i].v, { "font-size": 17, fill: rows[i].c, "font-weight": 800, opacity: 0 }));
      }
      TX(g, 60, 400, "HUSE = probability discriminator + 4,000 crowd annotations per method (Table 1, §6)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "nucleus HUSE" },
        { x: 480, c: C.blue, label: "nucleus perplexity" },
        { x: 800, c: C.orange, label: "human perplexity" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var a = clamp((e - 0.06 - i * 0.13) * 3, 0, 1);
            bars[i].setAttribute("width", rows[i].w * TW * a);
            vals[i].setAttribute("opacity", a);
            vals[i].setAttribute("x", X0 + rows[i].w * TW * a + 10);
          }
          ctr.set([e > 0.7 ? "0.97" : "—", e > 0.8 ? "13.13" : "—", e > 0.9 ? "12.38" : "—"]);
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
    TX(svg, 40, 54, "NUCLEUS SAMPLING: CUT WHERE THE PROBABILITY ENDS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Top-p decoding: sample from the smallest token set with cumulative mass ≥ p — HUSE 0.97 vs 0.19 for top-k=40", { "font-size": 16, fill: C.sub });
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