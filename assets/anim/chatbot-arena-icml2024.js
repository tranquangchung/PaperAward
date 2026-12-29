/* Chatbot Arena: An Open Platform for Evaluating LLMs by Human Preference (ICML 2024)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/chatbot-arena-icml2024.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* ============ scene 1 — one battle: prompt, two anonymous models, one vote ============ */
  step("Any visitor sends one prompt; two hidden models answer side by side; after 3-5 minutes the user clicks one of four verdict buttons.",
    "Chatbot Arena (chat.lmsys.org): identities stay hidden until the vote is cast.",
    function (g) {
      heading(g, "The unit of data: one anonymous battle");
      /* user prompt box */
      S("rect", { x: 60, y: 165, width: 200, height: 64, rx: 10, fill: C.line, stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 160, 192, "Your prompt", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 160, 214, "anything you like", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* arrows to two model cards */
      S("path", { d: "M 260 185 L 330 165", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      S("path", { d: "M 260 210 L 330 240", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      /* model A card */
      S("rect", { x: 335, y: 140, width: 190, height: 70, rx: 10, fill: C.line, stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 430, 165, "Model A  = ?", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("rect", { x: 350, y: 178, width: 160, height: 6, rx: 3, fill: C.dim, opacity: 0.6 }, g);
      S("rect", { x: 350, y: 192, width: 120, height: 6, rx: 3, fill: C.dim, opacity: 0.6 }, g);
      /* model B card */
      S("rect", { x: 335, y: 240, width: 190, height: 70, rx: 10, fill: C.line, stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 430, 265, "Model B  = ?", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      S("rect", { x: 350, y: 278, width: 150, height: 6, rx: 3, fill: C.dim, opacity: 0.6 }, g);
      S("rect", { x: 350, y: 292, width: 100, height: 6, rx: 3, fill: C.dim, opacity: 0.6 }, g);
      /* vote buttons appear over time */
      var votes = [
        { y: 150, label: "A is better", col: C.teal },
        { y: 205, label: "B is better", col: C.orange },
        { y: 260, label: "Tie", col: C.blue },
        { y: 315, label: "Both are bad", col: C.red }
      ];
      var vGroups = votes.map(function (v) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 640, y: v.y, width: 200, height: 42, rx: 10, fill: "none", stroke: v.col, "stroke-width": 1.5 }, grp);
        TX(grp, 740, v.y + 27, v.label, { "font-size": 16, "font-weight": 700, fill: v.col, "text-anchor": "middle" });
        return grp;
      });
      TX(g, 740, 130, "one click decides", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* filters note */
      S("rect", { x: 60, y: 360, width: 780, height: 74, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 80, 388, "Before a vote counts:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 80, 412, "identity keyword filter + OpenAI moderation keep leaked or unsafe battles out of the statistics.",
        { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var a = ease((t - 0.15) * 4);
          vGroups.forEach(function (grp, i) {
            grp.setAttribute("opacity", ease((t - 0.15 - i * 0.12) * 5));
          });
        }
      };
    });

  /* ============ scene 2 — scale and diversity ============ */
  step("By January 2024 the platform holds 243,329 conversations from 90,051 users across 50 models and 149 languages - about 8K votes per model on average.",
    "Live traffic, not a fixed test set: prompts span 77% English, 5% Chinese, 149 languages total.",
    function (g) {
      heading(g, "Scale: a living preference dataset");
      var tiles = [
        { x: 60, big: "243,329", small: "conversations" },
        { x: 285, big: "90,051", small: "users" },
        { x: 510, big: "50", small: "models" },
        { x: 735, big: "149", small: "languages" }
      ];
      var tileGroups = tiles.map(function (tl) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: tl.x, y: 150, width: 195, height: 96, rx: 12, fill: C.line }, grp);
        TX(grp, tl.x + 97, 195, tl.big, { "font-size": 27, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(grp, tl.x + 97, 224, tl.small, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        return grp;
      });
      TX(g, 60, 285, "Avg. tokens per response (longer, real-world answers):", { "font-size": 15, fill: C.sub });
      var b1 = hbar(g, 60, 320, 460, 24, C.teal, "Chatbot Arena", "269.0");
      var b2 = hbar(g, 60, 385, 460, 24, C.blue, "OpenAssistant", "214.2");
      var b3 = hbar(g, 60, 450, 460, 24, C.dim, "Anthropic HH", "78.9");
      TX(g, 615, 320, "avg 8K votes", { "font-size": 15, fill: C.orange });
      TX(g, 615, 344, "per model before", { "font-size": 14, fill: C.dim });
      TX(g, 615, 364, "ranks separate", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          tileGroups.forEach(function (grp, i) { grp.setAttribute("opacity", ease((t - 0.05 - i * 0.08) * 5)); });
          b1.set(ease((t - 0.35) * 3) * (269.0 / 280), t > 0.65);
          b2.set(ease((t - 0.45) * 3) * (214.2 / 280), t > 0.72);
          b3.set(ease((t - 0.55) * 3) * (78.9 / 280), t > 0.8);
        }
      };
    });

  /* ============ scene 3 — every vote fills the win matrix ============ */
  step("Counted votes accumulate into a win matrix: each cell is one model pair, and its color shows how often the row model won. Rare pairs stay noisy - that is what the intervals fix later.",
    "Win-rate matrix (left of paper Figure 2) built from pairwise battles; battle counts vary wildly per pair.",
    function (g) {
      heading(g, "From votes to a win matrix");
      var names = ["GPT-4", "Claude", "Gemini", "LLaMA", "Mistral"];
      var ox = 300, oy = 160, cell = 56;
      names.forEach(function (nm, i) {
        TX(g, ox - 14, oy + i * cell + cell / 2 + 5, names[i], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        TX(g, ox + i * cell + cell / 2, oy - 14, nm, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      });
      /* deterministic pseudo intensities (schematic only, no fabricated rates) */
      var cells = [];
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 5; c++) {
          var rect;
          if (r === c) {
            rect = S("rect", { x: ox + c * cell + 2, y: oy + r * cell + 2, width: cell - 4, height: cell - 4, rx: 6, fill: C.line, opacity: 0 }, g);
          } else {
            var seed = ((r * 7 + c * 13) % 10) / 10;
            var col = r < c ? C.teal : C.red;
            rect = S("rect", { x: ox + c * cell + 2, y: oy + r * cell + 2, width: cell - 4, height: cell - 4, rx: 6, fill: col, opacity: 0 }, g);
            rect.dataset.op = String(0.25 + seed * 0.65);
          }
          cells.push(rect);
        }
      }
      TX(g, ox + 5 * cell + 40, oy + 60, "teal: row model", { "font-size": 14, fill: C.teal });
      TX(g, ox + 5 * cell + 40, oy + 84, "won more often", { "font-size": 14, fill: C.teal });
      TX(g, ox + 5 * cell + 40, oy + 130, "red: row model", { "font-size": 14, fill: C.red });
      TX(g, ox + 5 * cell + 40, oy + 154, "lost more often", { "font-size": 14, fill: C.red });
      TX(g, ox + 5 * cell + 40, oy + 200, "gray: same model", { "font-size": 14, fill: C.dim });
      TX(g, 60, 470, "Schematic of the empirical win matrix; the paper's Figure 2 shows the real 50-model version.",
        { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          cells.forEach(function (rect, i) {
            var op = parseFloat(rect.dataset.op || "0.9");
            rect.setAttribute("opacity", ease((t - (i % 25) * 0.015) * 4) * op);
          });
        }
      };
    });

  /* ============ scene 4 — Bradley-Terry: one score per model ============ */
  step("One latent score per model explains every win rate: the chance A beats B is a logistic function of the score gap, fitted by convex maximum likelihood over all 240K votes.",
    "Bradley-Terry MLE: P(A beats B) = e^sA / (e^sA + e^sB) - a softmax of chess-style ratings.",
    function (g) {
      heading(g, "Ranking = one logistic fit");
      /* axes */
      var ox = 120, oy = 420, w = 380, h = 240;
      S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, ox + w / 2, oy + 34, "score gap  (sA - sB)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, ox - 52, oy - h / 2, "P(A beats B)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 " + (ox - 52) + " " + (oy - h / 2) + ")" });
      /* 0.5 guide at gap 0 */
      S("line", { x1: ox, y1: oy - h / 2, x2: ox + w, y2: oy - h / 2, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
      TX(g, ox, oy + 22, "0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, ox - 10, oy - h / 2 + 5, "0.5", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      /* sigmoid path: p = 1/(1+e^-k x), x in [-3,3] */
      var path = "";
      for (var i = 0; i <= 60; i++) {
        var x = -3 + (6 * i) / 60;
        var p = 1 / (1 + Math.exp(-1.4 * x));
        var px = ox + ((x + 3) / 6) * w;
        var py = oy - p * h;
        path += (i === 0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1) + " ";
      }
      var curve = S("path", { d: path, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var len = 900;
      curve.setAttribute("stroke-dasharray", len);
      /* marker dot at gap 0 -> p 0.5 */
      var dot = S("circle", { cx: ox + w / 2, cy: oy - h / 2, r: 6, fill: C.orange, opacity: 0 }, g);
      var dotTx = TX(g, ox + w / 2 + 14, oy - h / 2 + 26, "equal scores -> 50/50", { "font-size": 14, fill: C.orange, opacity: 0 });
      /* right side: formula + fit story */
      TX(g, 560, 175, "Each model gets one score s:", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 560, 205, "P(win) = e^s / (e^s + e^s_opp)", { "font-size": 17, fill: C.teal, "font-family": "monospace" });
      TX(g, 560, 250, "Fit all scores at once by minimizing", { "font-size": 15, fill: C.sub });
      TX(g, 560, 274, "logistic log-loss over every vote -", { "font-size": 15, fill: C.sub });
      TX(g, 560, 298, "a convex problem, fast and stable", { "font-size": 15, fill: C.sub });
      TX(g, 560, 345, "at 240K+ votes and 50+ models,", { "font-size": 15, fill: C.dim });
      TX(g, 560, 369, "the same math as Elo - but with", { "font-size": 15, fill: C.dim });
      TX(g, 560, 393, "error bars you can trust (next).", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var f = ease(t * 1.6);
          curve.setAttribute("stroke-dashoffset", String(len * (1 - f)));
          dot.setAttribute("opacity", t > 0.7 ? 1 : 0);
          dotTx.setAttribute("opacity", t > 0.75 ? 1 : 0);
        }
      };
    });

  /* ============ scene 5 — honest uncertainty ============ */
  step("Point scores hide noise, so the platform attaches confidence intervals two ways - pivot bootstrap and Huber-White sandwich SEs - and a chi-square multiplicity correction keeps every rank simultaneously honest.",
    "Ranking compares all models at once: uncorrected intervals over-claim; the corrected ones cover all scores together.",
    function (g) {
      heading(g, "Error bars before claims");
      /* axis 0..100 */
      var ox = 140, w = 620, cy = [200, 280, 360];
      S("line", { x1: ox, y1: 160, x2: ox, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      [0, 25, 50, 75, 100].forEach(function (v) {
        var x = ox + (v / 100) * w;
        S("line", { x1: x, y1: 400, x2: x, y2: 408, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, x, 428, String(v), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, ox + w / 2, 460, "Bradley-Terry score (schematic)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var rows = [
        { name: "Top model", cx: 78, wide: 10, narrow: 5, col: C.teal },
        { name: "Middle model", cx: 52, wide: 16, narrow: 8, col: C.blue },
        { name: "Bottom model", cx: 26, wide: 10, narrow: 5, col: C.red }
      ];
      var drawn = rows.map(function (r, i) {
        var y = cy[i];
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 120, y + 5, r.name, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
        /* uncorrected narrow interval */
        var nx1 = ox + ((r.cx - r.narrow) / 100) * w, nx2 = ox + ((r.cx + r.narrow) / 100) * w;
        S("line", { x1: nx1, y1: y - 12, x2: nx2, y2: y - 12, stroke: r.col, "stroke-width": 3 }, grp);
        S("line", { x1: nx1, y1: y - 18, x2: nx1, y2: y - 6, stroke: r.col, "stroke-width": 2 }, grp);
        S("line", { x1: nx2, y1: y - 18, x2: nx2, y2: y - 6, stroke: r.col, "stroke-width": 2 }, grp);
        /* corrected wide interval */
        var wx1 = ox + ((r.cx - r.wide) / 100) * w, wx2 = ox + ((r.cx + r.wide) / 100) * w;
        S("line", { x1: wx1, y1: y + 12, x2: wx2, y2: y + 12, stroke: r.col, "stroke-width": 3, opacity: 0.55 }, grp);
        S("line", { x1: wx1, y1: y + 6, x2: wx1, y2: y + 18, stroke: r.col, "stroke-width": 2, opacity: 0.55 }, grp);
        S("line", { x1: wx2, y1: y + 6, x2: wx2, y2: y + 18, stroke: r.col, "stroke-width": 2, opacity: 0.55 }, grp);
        S("circle", { cx: ox + (r.cx / 100) * w, cy: y, r: 5, fill: C.ink }, grp);
        return grp;
      });
      TX(g, 790, 192, "narrow:", { "font-size": 14, fill: C.sub });
      TX(g, 790, 212, "uncorrected", { "font-size": 14, fill: C.sub });
      TX(g, 790, 250, "wide:", { "font-size": 14, fill: C.dim });
      TX(g, 790, 270, "chi-square CLT", { "font-size": 14, fill: C.dim });
      TX(g, 790, 290, "(simultaneous)", { "font-size": 14, fill: C.dim });
      TX(g, 140, 165, "Anytime E-values: keep voting until M_j crosses the threshold - peeking stays legal.",
        { "font-size": 14, fill: C.orange });
      return {
        update: function (t) {
          drawn.forEach(function (grp, i) { grp.setAttribute("opacity", ease((t - 0.1 - i * 0.15) * 4)); });
        }
      };
    });

  /* ============ scene 6 — headline: crowd ranks like experts ============ */
  step("The payoff: on head-to-head battles, a random crowd user agrees with human experts 72-83% of the time - inside the 79.4% and 89.8% band of expert-vs-expert agreement.",
    "Table 3 (battles vs Llama-2-13b-chat): crowd-expert agreement is as good as expert-expert.",
    function (g) {
      heading(g, "Headline: crowd votes rank models like experts");
      var data = [
        { label: "Crowd vs Expert 1", v: 72.8, col: C.teal },
        { label: "Crowd vs Expert 2", v: 77.8, col: C.teal },
        { label: "Crowd vs GPT-4 judge", v: 75.6, col: C.teal },
        { label: "Expert 1 vs Expert 2", v: 89.8, col: C.blue },
        { label: "Expert 1 vs GPT-4", v: 81.0, col: C.blue },
        { label: "Expert 2 vs GPT-4", v: 78.5, col: C.blue }
      ];
      var ox = 90, w = 118, gap = 22, base = 440, maxH = 250, maxV = 95;
      var bars = data.map(function (d, i) {
        var x = ox + i * (w + gap);
        var grp = S("g", null, g);
        var h = (d.v / maxV) * maxH;
        var rect = S("rect", { x: x, y: base, width: w, height: 0, rx: 6, fill: d.col }, grp);
        var val = TX(grp, x + w / 2, base - h - 10, d.v.toFixed(1) + "%", { "font-size": 16, "font-weight": 800, fill: d.col, "text-anchor": "middle", opacity: 0 });
        var lab = TX(grp, x + w / 2, base + 24, d.label, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        /* wrap long labels */
        if (d.label.length > 18) {
          var parts = d.label.split(" ");
          lab.textContent = parts.slice(0, 2).join(" ");
          TX(grp, x + w / 2, base + 42, parts.slice(2).join(" "), { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        }
        return { rect: rect, val: val, lab: lab, h: h, grp: grp };
      });
      /* legend */
      S("rect", { x: 640, y: 140, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 662, 152, "crowd involved", { "font-size": 14, fill: C.sub });
      S("rect", { x: 640, y: 166, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 662, 178, "human rater pairs", { "font-size": 14, fill: C.sub });
      TX(g, 90, 175, "Agreement rate (%)", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = ease((t - 0.08 - i * 0.09) * 4);
            b.rect.setAttribute("height", String(b.h * f));
            b.rect.setAttribute("y", String(base - b.h * f));
            b.val.setAttribute("y", String(base - b.h * f - 10));
            b.val.setAttribute("opacity", f > 0.95 ? 1 : 0);
            b.lab.setAttribute("opacity", f > 0.5 ? 1 : 0);
            var wraps = b.grp.querySelectorAll("text");
            for (var k = 0; k < wraps.length; k++) {
              if (parseFloat(wraps[k].getAttribute("y") || 0) > base) wraps[k].setAttribute("opacity", f > 0.5 ? 1 : 0);
            }
          });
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
    TX(svg, 40, 54, "Chatbot Arena: LLMs ranked by human votes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chiang et al., ICML 2024 - 240K+ anonymous battles, Bradley-Terry scores with confidence intervals.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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