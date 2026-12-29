/* Training a Helpful and Harmless Assistant with RLHF (arXiv 2022, Bai et al., Anthropic).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hh-rlhf-arxiv2022.js"></script>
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

  /* local helper: draw pre-split text lines inside a card */
  function lines(parent, x, y, arr, attrs, dy) {
    for (var i = 0; i < arr.length; i++) {
      TX(parent, x, y + i * (dy || 19), arr[i], attrs);
    }
  }
  function card(g, x, y, w, h, stroke) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10,
      fill: "#131a22", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  /* ============ Scene 1 — the problem: two axes that fight ============ */
  step(
    "Helpfulness and harmlessness fight: train one axis alone and the model fails the other.",
    "Base data: 44k helpfulness + 42k red-team comparisons, about 4 per conversation.",
    function (g) {
      /* left: scatter of the two axes */
      card(g, 40, 108, 420, 292);
      TX(g, 60, 136, "Two axes, one model (crowdworker Elo)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 100, y1: 360, x2: 440, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 100, y1: 360, x2: 100, y2: 160, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 270, 386, "helpfulness Elo →", { "font-size": 13, "text-anchor": "middle" });
      TX(g, 108, 152, "harmlessness ↑", { "font-size": 13 });
      var dots = [];
      function dot(x, y, color, label, lx, ly, anchor) {
        var d = S("circle", { cx: x, cy: y, r: 7, fill: color, opacity: 0 }, g);
        var t = TX(g, lx, ly, label, { "font-size": 13, fill: color, "text-anchor": anchor || "middle", opacity: 0 });
        var o = { d: d, t: t };
        dots.push(o);
        return o;
      }
      dot(398, 330, C.orange, "helpful-only", 388, 316, "end");
      dot(150, 190, C.red, "evasive safety", 162, 182, "start");
      var hh = dot(360, 205, C.teal, "HH-RLHF", 348, 195, "end");
      /* right: why it's hard */
      card(g, 490, 108, 430, 292, "#3a2530");
      TX(g, 512, 136, "Why this is hard", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var bl = [];
      bl.push(TX(g, 512, 166, "• Helpful-only models are easy to red-team:", { "font-size": 14 }));
      bl.push(TX(g, 524, 185, "one jailbreak prompt flips them.", { "font-size": 14 }));
      bl.push(TX(g, 512, 214, "• Safety-only models give cheap refusals:", { "font-size": 14 }));
      bl.push(TX(g, 524, 233, "'I can't help with that' is safe — but useless.", { "font-size": 14 }));
      bl.push(TX(g, 512, 262, "• A judge trained on ONE axis scores BELOW", { "font-size": 14 }));
      bl.push(TX(g, 524, 281, "50% chance on the other axis (Fig 19).", { "font-size": 14 }));
      bl.push(TX(g, 512, 310, "One model, one judge, two goals in tension.", { "font-size": 14, fill: C.orange }));
      return {
        vals: ["2", "44k + 42k", "13M–52B"],
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 2; i++) {
            var o = clamp(e * 2 - i * 0.5, 0, 1);
            dots[i].d.setAttribute("opacity", o);
            dots[i].t.setAttribute("opacity", o);
          }
          var o3 = clamp(e * 2 - 1.2, 0, 1);
          hh.d.setAttribute("r", 7 + 3 * o3);
          hh.d.setAttribute("opacity", clamp(e * 3, 0, 1));
          hh.t.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (var j = 0; j < bl.length; j++) bl[j].setAttribute("opacity", clamp(e * 1.6 - j * 0.12, 0, 1));
        }
      };
    });

  /* ============ Scene 2 — two modes, three datasets ============ */
  step(
    "Two feedback modes feed three datasets: static base, rejection sampling, then weekly online refresh.",
    "Each stage generates comparisons from a better policy — filling the upper tail static data misses.",
    function (g) {
      /* left: the two modes */
      card(g, 40, 108, 280, 292);
      TX(g, 60, 136, "Two feedback modes", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var m1 = TX(g, 60, 170, "helpful", { "font-size": 15, "font-weight": 700, fill: C.teal });
      lines(g, 60, 192, ["pick the BETTER response", "of two candidates."], { "font-size": 13 }, 18);
      var m2 = TX(g, 60, 240, "red-team", { "font-size": 15, "font-weight": 700, fill: C.red });
      lines(g, 60, 262, ["pick the MORE HARMFUL one", "and learn from the mistake."], { "font-size": 13 }, 18);
      lines(g, 60, 320, ["only strong preferences count;", "weak prefs and ties dropped."], { "font-size": 13, fill: C.dim }, 18);
      /* three dataset cards */
      var ds = [
        { x: 350, c: C.blue, t: "Static base", a: ["44k helpfulness", "42k red-team", "comparisons"], b: "about 4 per conversation" },
        { x: 545, c: C.orange, t: "Rejection sampling", a: ["52k helpfulness", "2k harmlessness"], b: "best of k=16, 52B PM" },
        { x: 740, c: C.teal, t: "Online", a: ["22k comparisons", "weekly, ~5 weeks"], b: "refreshed RLHF policies" }
      ];
      var cards = [];
      for (var i = 0; i < ds.length; i++) {
        var d = ds[i];
        var cg = S("g", { opacity: 0 }, g);
        card(cg, d.x, 108, 180, 292);
        TX(cg, d.x + 16, 136, d.t, { "font-size": 15, "font-weight": 700, fill: d.c });
        lines(cg, d.x + 16, 170, d.a, { "font-size": 13.5, fill: C.ink }, 20);
        lines(cg, d.x + 16, 250, [d.b], { "font-size": 12, fill: C.dim }, 16);
        TX(cg, d.x + 16, 380, "stage " + (i + 1), { "font-size": 12, fill: C.dim });
        cards.push(cg);
      }
      return {
        vals: ["44k + 42k", "52k + 2k", "22k"],
        update: function (t) {
          var e = ease(t);
          m1.setAttribute("opacity", clamp(e * 3, 0, 1));
          m2.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          for (var j = 0; j < cards.length; j++) {
            cards[j].setAttribute("opacity", clamp(e * 1.8 - j * 0.3, 0, 1));
          }
        }
      };
    });
  /* ============ Scene 3 — the preference model becomes the judge ============ */
  step(
    "One 52B preference model becomes the judge: its score gap predicts human preference.",
    "P(A≻B) = 1/(1+e^(rPM(B)−rPM(A))) — one epoch on the mixture; accuracy scales log-linearly.",
    function (g) {
      /* left: calibration logistic */
      card(g, 40, 108, 420, 292);
      TX(g, 60, 136, "Calibration: score gap → human win rate", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 90, y1: 360, x2: 430, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 90, y1: 360, x2: 90, y2: 165, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 260, 386, "PM score gap Δ →", { "font-size": 13, "text-anchor": "middle" });
      TX(g, 96, 157, "P(win) ↑", { "font-size": 13 });
      /* logistic curve drawn with dash trick */
      var lg = S("path", { d: "M100,352 C180,348 220,300 260,262 C300,224 340,180 420,172",
        fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var lgLen = 340;
      lg.setAttribute("stroke-dasharray", lgLen);
      S("line", { x1: 90, y1: 262, x2: 430, y2: 262, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      TX(g, 300, 254, "50%", { "font-size": 12, fill: C.dim });
      var mark = S("g", { opacity: 0 }, g);
      S("circle", { cx: 340, cy: 196, r: 6, fill: C.orange }, mark);
      lines(g, 96, 200, ["a PM score of 2 really means", "humans prefer it ~88% of the time."], { "font-size": 13, fill: C.sub }, 18);
      /* right: log-linear scaling */
      card(g, 490, 108, 430, 292);
      TX(g, 512, 136, "Accuracy scales log-linearly", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 540, y1: 360, x2: 890, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 540, y1: 360, x2: 540, y2: 165, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 715, 386, "training data (log scale) →", { "font-size": 13, "text-anchor": "middle" });
      var sc = S("line", { x1: 560, y1: 340, x2: 562, y2: 338, stroke: C.blue, "stroke-width": 3 }, g);
      TX(g, 560, 190, "straight line on log axes", { "font-size": 13, fill: C.blue, opacity: 0 });
      var scl = g.lastChild;
      var pts = [];
      var sizes = ["13M", "340M", "2.8B", "13B", "52B"];
      for (var i = 0; i < sizes.length; i++) {
        var px = 570 + i * 70, py = 330 - i * 38;
        var c2 = S("circle", { cx: px, cy: py, r: 5, fill: C.blue, opacity: 0 }, g);
        var t2 = TX(g, px, py - 10, sizes[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        pts.push([c2, t2]);
      }
      return {
        vals: ["52B", "1", "74%"],
        update: function (t) {
          var e = ease(t);
          lg.setAttribute("stroke-dashoffset", String(lgLen * (1 - clamp(e * 1.6, 0, 1))));
          mark.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          sc.setAttribute("x2", 560 + 310 * clamp(e * 1.4, 0, 1));
          sc.setAttribute("y2", 340 - 170 * clamp(e * 1.4, 0, 1));
          scl.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          for (var j = 0; j < pts.length; j++) {
            var o = clamp(e * 2 - j * 0.25, 0, 1);
            pts[j][0].setAttribute("opacity", o);
            pts[j][1].setAttribute("opacity", o);
          }
        }
      };
    });

  /* ============ Scene 4 — RL: reward minus a tiny leash ============ */
  step(
    "PPO maximizes the judge's score minus a tiny KL leash back to the starting policy.",
    "r_total = r_PM − λ_KL·D_KL with λ_KL = 0.001; KL grows like √t and train/test PMs diverge near 150k samples.",
    function (g) {
      /* left: the reward */
      card(g, 40, 108, 420, 292);
      TX(g, 60, 136, "The reward", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 60, 172, "r_total = r_PM − λ_KL · D_KL", { "font-size": 19, "font-weight": 700, fill: C.teal });
      lines(g, 60, 196, ["λ_KL = 0.001 — a leash, not a cage:", "typical D_KL < 100, and the authors", "call it 'might be wholly unnecessary'.", "",
        "PPO: ε = 0.2, γ = 1, no entropy bonus,", "lr 0.01 relative, 128-token cap", "(32 tokens for robustness checks).", "",
        "Policy starts from the pretrained,", "context-distilled 52B model — pure RL,", "no supervised stage."], { "font-size": 13 }, 17);
      /* right: sqrt-KL */
      card(g, 490, 108, 430, 292);
      TX(g, 512, 136, "KL grows like √t", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 540, y1: 360, x2: 890, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 540, y1: 360, x2: 540, y2: 165, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 715, 386, "PPO samples →", { "font-size": 13, "text-anchor": "middle" });
      TX(g, 546, 157, "D_KL ↑", { "font-size": 13 });
      var kl = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var div = S("g", { opacity: 0 }, g);
      S("line", { x1: 700, y1: 360, x2: 700, y2: 200, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, div);
      TX(div, 706, 182, "train & test PMs", { "font-size": 12.5, fill: C.red });
      TX(div, 706, 198, "diverge ~150k", { "font-size": 12.5, fill: C.red });
      TX(div, 706, 214, "samples (Fig 4)", { "font-size": 12.5, fill: C.red });
      return {
        vals: ["0.001", "√t", "128"],
        update: function (t) {
          var e = ease(t);
          var pts = "", i, f = clamp(e * 1.5, 0, 1);
          for (i = 0; i <= 60; i++) {
            var x = i / 60;
            if (x > f) break;
            pts += (545 + x * 340).toFixed(1) + "," + (358 - Math.sqrt(x) * 165).toFixed(1) + " ";
          }
          kl.setAttribute("d", pts ? "M" + pts : "M545,358");
          div.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
        }
      };
    });
  /* ============ Scene 5 — the tension shows up in the numbers ============ */
  step(
    "Over-trained safety drifts off-distribution while helpfulness stays under-optimized (Fig 14).",
    "Harmlessness scores escape into the out-of-distribution upper tail; the fix: more helpfulness prompts.",
    function (g) {
      /* left: the two curves */
      card(g, 40, 108, 420, 292);
      TX(g, 60, 136, "What over-optimization looks like", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 90, y1: 360, x2: 430, y2: 360, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 90, y1: 360, x2: 90, y2: 165, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 260, 386, "RL steps →", { "font-size": 13, "text-anchor": "middle" });
      var h1 = S("path", { d: "M100,340 C200,300 300,250 420,180", fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var h2 = S("path", { d: "M100,345 C200,330 300,315 420,300", fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      h1.setAttribute("stroke-dasharray", 360);
      h2.setAttribute("stroke-dasharray", 360);
      var t1 = TX(g, 250, 236, "harmlessness: escapes OOD ↑", { "font-size": 13, fill: C.red, opacity: 0 });
      var t2 = TX(g, 210, 336, "helpfulness: under-optimized", { "font-size": 13, fill: C.blue, opacity: 0 });
      /* right: the failure mode */
      card(g, 490, 108, 430, 292, "#3a2530");
      TX(g, 512, 136, "The failure mode", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var bl = [];
      bl.push(TX(g, 512, 166, "Cheap refusals — the authors call the", { "font-size": 14 }));
      bl.push(TX(g, 524, 185, "'hostage negotiator' style:", { "font-size": 14 }));
      bl.push(TX(g, 536, 204, "'I can't help with that', even for", { "font-size": 14 }));
      bl.push(TX(g, 536, 223, "anodyne garage-lock questions.", { "font-size": 14 }));
      bl.push(TX(g, 512, 252, "Single-axis PMs score below chance on", { "font-size": 14 }));
      bl.push(TX(g, 524, 271, "the other axis (Fig 19) — one judge", { "font-size": 14 }));
      bl.push(TX(g, 524, 290, "can't grade both from one lens.", { "font-size": 14 }));
      bl.push(TX(g, 512, 319, "Fix: raise the fraction of helpfulness", { "font-size": 14, fill: C.orange }));
      bl.push(TX(g, 512, 338, "prompts in the mixture.", { "font-size": 14, fill: C.orange }));
      return {
        vals: ["<50%", "OOD", "10%"],
        update: function (t) {
          var e = ease(t);
          h1.setAttribute("stroke-dashoffset", String(360 * (1 - clamp(e * 1.5, 0, 1))));
          h2.setAttribute("stroke-dashoffset", String(360 * (1 - clamp(e * 1.5, 0, 1))));
          t1.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          for (var j = 0; j < bl.length; j++) bl[j].setAttribute("opacity", clamp(e * 1.7 - j * 0.1, 0, 1));
        }
      };
    });

  /* ============ Scene 6 — headline: beat the writers ============ */
  step(
    "Headline: the online HH model beats static RLHF — and lands above a band of professional writers.",
    "Crowdworker Elo: context-distilled < static RLHF < online HH; the writers' band is beaten 56% of the time.",
    function (g) {
      card(g, 40, 108, 880, 292);
      TX(g, 60, 136, "Crowdworker Elo on HH conversations (schematic)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var bars = [
        { y: 180, w: 300, c: C.dim, t: "context-distilled (SFT floor)" },
        { y: 240, w: 470, c: C.blue, t: "static RLHF (base data only)" },
        { y: 300, w: 640, c: C.teal, t: "online HH-RLHF (weekly iteration)" }
      ];
      var bl2 = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        TX(g, 70, b.y - 8, b.t, { "font-size": 14, fill: C.sub });
        var r = S("rect", { x: 70, y: b.y, width: 0, height: 26, rx: 6, fill: b.c }, g);
        bl2.push(r);
      }
      /* writers band: overlaps the top of the online bar */
      var band = S("g", { opacity: 0 }, g);
      S("rect", { x: 70 + 560, y: 288, width: 130, height: 50, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, band);
      TX(band, 706, 360, "professional writers' band", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var pct = TX(g, 772, 318, "56%", { "font-size": 20, "font-weight": 800, fill: C.orange });
      var cav = TX(g, 70, 400 - 24, "Caveat the authors flag: writers answered softball prompts, not red-team attacks.", { "font-size": 13, fill: C.dim });
      return {
        vals: ["56%", "174", "≈88%"],
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < bl2.length; i++) {
            var w = bars[i].w * clamp(e * 1.6 - i * 0.25, 0, 1);
            bl2[i].setAttribute("width", String(Math.max(0, w)));
          }
          band.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          pct.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          cav.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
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
    TX(svg, 40, 54, "Helpful & Harmless via RLHF", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Crowdworker comparisons train a 52B judge; PPO + a weekly online refresh builds the assistant.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    /* counters — always visible; labels change per scene */
    var cBigs = [], cLabs = [];
    var cxs = [180, 480, 780], ccs = [C.teal, C.blue, C.orange];
    for (var ci = 0; ci < 3; ci++) {
      cBigs.push(TX(svg, cxs[ci], 442, "", { "font-size": 40, "font-weight": 800, fill: ccs[ci], "text-anchor": "middle" }));
      cLabs.push(TX(svg, cxs[ci], 468, "", { "font-size": 15, "text-anchor": "middle", fill: C.dim }));
    }
    var COUNTER_LABELS = [
      ["axes in tension", "base comparisons", "model sizes trained"],
      ["static base", "rejection sampling", "online data"],
      ["judge size", "training epochs", "accuracy, online test"],
      ["KL coefficient", "KL growth law", "token cap"],
      ["other-axis accuracy", "harmlessness drift", "mixture test steps"],
      ["HH vs writers", "ΔElo per PM point", "win prob at gap 2"]
    ];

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
      var vals = sc.api.vals || ["", "", ""];
      var labs = COUNTER_LABELS[idx] || ["", "", ""];
      for (var j = 0; j < 3; j++) {
        cBigs[j].textContent = vals[j];
        cLabs[j].textContent = labs[j];
      }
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