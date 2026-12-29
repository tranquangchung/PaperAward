/* Light-R1: Curriculum SFT, DPO and RL — animated explainer.
 * Liang Wen, Yunke Cai, ... Xiangzheng Zhang — ACL 2025.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/distilling-step-by-step-acl2023.js.
 * Usage: <script src="assets/anim/light-r1-acl2025.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: funnel from 1M-pool to 76k, then 3k ---- */
  step(
    "Step 1: start from ~1M public math problems. Filter by difficulty and verify with DeepSeek-R1 to keep 76k; a second filter finds just 3k problems the model still finds hard.",
    "Step 1 of 6 — difficulty filtering: the whole recipe starts with curation",
    function (g) {
      var pool = CARD(g, 60, 130, 240, 120, C.blue);
      TX(g, 180, 175, "~1M problems", { x: 180, y: 175, "text-anchor": "middle", fill: C.ink, "font-size": 22, "font-weight": 700 });
      TX(g, 180, 205, "LIMO, OpenR1, s1K, ...", { x: 180, y: 205, "text-anchor": "middle", "font-size": 15 });
      var f1 = ARR(g, 300, 190, 400, 190, C.teal);
      var c1 = CARD(g, 400, 150, 220, 80, C.teal);
      TX(g, 510, 185, "76k stage-1", { x: 510, y: 185, "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": 700 });
      TX(g, 510, 210, "hard + verified", { x: 510, y: 210, "text-anchor": "middle", "font-size": 14 });
      var f2 = ARR(g, 620, 190, 720, 190, C.orange);
      var c2 = CARD(g, 720, 155, 180, 70, C.orange);
      TX(g, 810, 185, "3k stage-2", { x: 810, y: 185, "text-anchor": "middle", fill: C.orange, "font-size": 20, "font-weight": 700 });
      TX(g, 810, 208, "still-hard core", { x: 810, y: 208, "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var note = TX(g, 480, 300, "Keep only prompts where the model rarely solves: easy problems teach nothing, impossible ones give noise.",
        { x: 480, y: 300, "text-anchor": "middle", "font-size": 16 });
      var note2 = TX(g, 480, 330, "Decontaminate vs AIME24/25, MATH-500, GPQA (exact + 32-gram); tag-balance topics.",
        { x: 480, y: 330, "text-anchor": "middle", "font-size": 16 });
      return {
        update: function (t) {
          var a = ph(t, 0.05, 0.45), b = ph(t, 0.45, 0.85);
          pool.setAttribute("opacity", (0.35 + 0.65 * ph(t, 0, 0.2)).toFixed(2));
          f1.setAttribute("opacity", a.toFixed(2)); c1.setAttribute("opacity", a.toFixed(2));
          f2.setAttribute("opacity", b.toFixed(2)); c2.setAttribute("opacity", b.toFixed(2));
          note.setAttribute("opacity", ph(t, 0.5, 0.8).toFixed(2));
          note2.setAttribute("opacity", ph(t, 0.65, 0.95).toFixed(2));
        }
      };
    }
  );

  /* ---- Scene 2: two SFT stages, bar chart of AIME24 ---- */
  step(
    "Step 2: SFT stage 1 on the 76k teaches long-CoT format at all (AIME24: 16.6 to 69.0). Stage 2 adds only 3k hard problems for 73.0 — quality beats volume.",
    "Step 2 of 6 — curriculum SFT: 76k broad, then 3k hard",
    function (g) {
      var rows = [
        { label: "Qwen2.5-32B-Instruct", val: 16.6, color: C.grey, txt: C.sub },
        { label: "+ SFT stage 1 (76k)", val: 69.0, color: C.blue, txt: C.ink },
        { label: "+ SFT stage 2 (3k)", val: 73.0, color: C.teal, txt: C.ink }
      ];
      var bars = rows.map(function (r, i) {
        var y = 150 + i * 80;
        TX(g, 70, y + 26, r.label, { x: 70, y: y + 26, "font-size": 17, fill: r.txt });
        var b = BAR(g, 330, y, 500, 34, r.color);
        var v = TX(g, 845, y + 25, "", { x: 845, y: y + 25, "font-size": 18, "font-weight": 700, fill: C.ink });
        return { b: b, v: v, val: r.val };
      });
      TX(g, 330, 120, "AIME24 accuracy", { x: 330, y: 120, "font-size": 16, fill: C.dim });
      var note = TX(g, 480, 420, "Stage 1 installs the behavior; the 3k stage-2 set then uses the remaining headroom.",
        { x: 480, y: 420, "text-anchor": "middle", "font-size": 16 });
      return {
        update: function (t) {
          bars.forEach(function (r, i) {
            var f = ph(t, 0.1 + i * 0.22, 0.4 + i * 0.22);
            r.b.set(f * (r.val / 80));
            r.v.textContent = (r.val * f).toFixed(1);
          });
          note.setAttribute("opacity", ph(t, 0.7, 0.95).toFixed(2));
        }
      };
    }
  );

  /* ---- Scene 3: semi-on-policy DPO ---- */
  step(
    "Step 3: DPO trains against the model's own mistakes: sample answers, verify, keep wrong ones (too long, too short, right-think-wrong-answer) as rejects; DeepSeek-R1 traces are the chosen.",
    "Step 3 of 6 — semi-on-policy DPO: rejects come from the model itself",
    function (g) {
      CARD(g, 60, 140, 220, 100, C.blue);
      TX(g, 170, 180, "Stage-2 model", { x: 170, y: 180, "text-anchor": "middle", fill: C.ink, "font-size": 19, "font-weight": 700 });
      TX(g, 170, 208, "samples its own answers", { x: 170, y: 208, "text-anchor": "middle", "font-size": 14 });
      var a1 = ARR(g, 280, 165, 380, 130, C.teal);
      var a2 = ARR(g, 280, 215, 380, 250, C.red);
      var ch = CARD(g, 380, 95, 260, 70, C.teal);
      TX(g, 510, 125, "chosen: R1 verified", { x: 510, y: 125, "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 510, 148, "correct long-CoT traces", { x: 510, y: 148, "text-anchor": "middle", "font-size": 13 });
      var rj = CARD(g, 380, 220, 260, 110, C.red);
      TX(g, 510, 248, "rejected: own failures", { x: 510, y: 248, "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(g, 510, 272, "too long / too short /", { x: 510, y: 272, "text-anchor": "middle", "font-size": 13 });
      TX(g, 510, 292, "right-think-wrong-answer", { x: 510, y: 292, "text-anchor": "middle", "font-size": 13 });
      var dpo = ARR(g, 640, 190, 740, 190, C.purple);
      var card = CARD(g, 740, 140, 170, 100, C.purple);
      TX(g, 825, 180, "DPO", { x: 825, y: 180, "text-anchor": "middle", fill: C.ink, "font-size": 22, "font-weight": 800 });
      TX(g, 825, 208, "raise chosen over", { x: 825, y: 208, "text-anchor": "middle", "font-size": 13 });
      TX(g, 825, 226, "own rejects", { x: 825, y: 226, "text-anchor": "middle", "font-size": 13 });
      var note = TX(g, 480, 400, "On-policy rejects attack the model's actual error distribution, not a static preference dataset.",
        { x: 480, y: 400, "text-anchor": "middle", "font-size": 16 });
      return {
        update: function (t) {
          var a = ph(t, 0.1, 0.4), b = ph(t, 0.35, 0.65), c = ph(t, 0.6, 0.9);
          a1.setAttribute("opacity", a.toFixed(2)); ch.setAttribute("opacity", a.toFixed(2));
          a2.setAttribute("opacity", b.toFixed(2)); rj.setAttribute("opacity", b.toFixed(2));
          dpo.setAttribute("opacity", c.toFixed(2)); card.setAttribute("opacity", c.toFixed(2));
          note.setAttribute("opacity", ph(t, 0.75, 0.95).toFixed(2));
        }
      };
    }
  );
  /* ---- Scene 4: GRPO — length and reward curves ---- */
  step(
    "Step 4: merge the two SFT models, then GRPO on 3.1k hard verified problems. Response length and reward climb together (AIME24 74.0, AIME25 60.2, GPQA-Diamond 61.7 on 14B).",
    "Step 4 of 6 — GRPO: length and reward rise together on 3.1k hard prompts",
    function (g) {
      var x0 = 90, y0 = 380, w = 380, h = 210;
      var x1 = 560, y1 = 480;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, x0 - 10, y0 + 25, "0", { x: x0 - 10, y: y0 + 25, "font-size": 14, "text-anchor": "end" });
      TX(g, x0 + w, y0 + 25, "steps", { x: x0 + w, y: y0 + 25, "font-size": 14, "text-anchor": "end" });
      TX(g, x0 - 10, y0 - h + 5, "reward", { x: x0 - 10, y: y0 - h + 5, "font-size": 14, "text-anchor": "end" });
      var lenP = S("path", { d: "", stroke: C.blue, "stroke-width": 3.5, fill: "none" }, g);
      var rewP = S("path", { d: "", stroke: C.teal, "stroke-width": 3.5, fill: "none" }, g);
      TX(g, x0 + 130, 145, "response length", { x: x0 + 130, y: 145, "font-size": 16, fill: C.blue, "font-weight": 700 });
      TX(g, x0 + 130, 170, "train reward", { x: x0 + 130, y: 170, "font-size": 16, fill: C.teal, "font-weight": 700 });
      var card = CARD(g, 560, 150, 340, 190, C.orange);
      TX(g, 580, 185, "14B after GRPO", { x: 580, y: 185, "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(g, 580, 220, "AIME24  74.0", { x: 580, y: 220, "font-size": 18, fill: C.ink });
      TX(g, 580, 250, "AIME25  60.2", { x: 580, y: 250, "font-size": 18, fill: C.ink });
      TX(g, 580, 280, "GPQA-D  61.7", { x: 580, y: 280, "font-size": 18, fill: C.ink });
      TX(g, 580, 315, "beats DeepScaleR-1.5B", { x: 580, y: 315, "font-size": 15, fill: C.sub });
      var note = TX(g, 480, 440, "RL teaches thinking time: the model gets longer and more deliberate, not just more correct.",
        { x: 480, y: 440, "text-anchor": "middle", "font-size": 15 });
      function curve(pts, prog) {
        var n = Math.max(2, Math.floor(pts.length * prog)), d = "";
        for (var i = 0; i < n; i++) {
          var px = x0 + pts[i][0] * w, py = y0 - pts[i][1] * h;
          d += (i === 0 ? "M" : " L") + px.toFixed(1) + " " + py.toFixed(1);
        }
        return d;
      }
      var lenPts = [[0, 0.12], [0.15, 0.2], [0.3, 0.34], [0.45, 0.48], [0.6, 0.6], [0.75, 0.7], [0.9, 0.76], [1, 0.78]];
      var rewPts = [[0, 0.08], [0.15, 0.14], [0.3, 0.26], [0.45, 0.35], [0.6, 0.44], [0.75, 0.5], [0.9, 0.53], [1, 0.55]];
      return {
        update: function (t) {
          var p = ph(t, 0.05, 0.8);
          lenP.setAttribute("d", curve(lenPts, p));
          rewP.setAttribute("d", curve(rewPts, p));
          card.setAttribute("opacity", ph(t, 0.6, 0.9).toFixed(2));
          note.setAttribute("opacity", ph(t, 0.75, 0.95).toFixed(2));
        }
      };
    }
  );

  /* ---- Scene 5: transfer to distilled models ---- */
  step(
    "Step 5: transfer the 3k hard set into distilled open models — 7B DeepSeek 55.5 to 59.1, 14B 69.7 to 72.3, 32B 72.6 to 78.1 on AIME24. Same 3k, every size gains.",
    "Step 5 of 6 — transfer: the same 3k problems lift every distilled model",
    function (g) {
      var rows = [
        { label: "7B  (DeepSeek-R1-Distill)", a: 55.5, b: 59.1 },
        { label: "14B (DeepSeek-R1-Distill)", a: 69.7, b: 72.3 },
        { label: "32B (Qwen2.5-32B)", a: 72.6, b: 78.1 }
      ];
      var items = rows.map(function (r, i) {
        var y = 160 + i * 85;
        TX(g, 70, y + 25, r.label, { x: 70, y: y + 25, "font-size": 17, fill: C.ink });
        var before = BAR(g, 400, y, 330, 26, C.grey);
        var after = BAR(g, 400, y + 32, 330, 26, C.teal);
        var vb = TX(g, 745, y + 21, "", { x: 745, y: y + 21, "font-size": 16, fill: C.sub });
        var va = TX(g, 745, y + 53, "", { x: 745, y: y + 53, "font-size": 16, "font-weight": 700, fill: C.ink });
        return { before: before, after: after, vb: vb, va: va, r: r };
      });
      TX(g, 400, 135, "AIME24 — before (grey) / + 3k SFT (teal)", { x: 400, y: 135, "font-size": 16, fill: C.dim });
      var note = TX(g, 480, 425, "A small, well-chosen curriculum transfers: data curation generalizes across model scales and families.",
        { x: 480, y: 425, "text-anchor": "middle", "font-size": 16 });
      return {
        update: function (t) {
          items.forEach(function (it, i) {
            var fa = ph(t, 0.1 + i * 0.18, 0.4 + i * 0.18);
            it.before.set(fa * (it.r.a / 85));
            it.vb.textContent = (it.r.a * fa).toFixed(1);
            var fb = ph(t, 0.25 + i * 0.18, 0.55 + i * 0.18);
            it.after.set(fb * (it.r.b / 85));
            it.va.textContent = (it.r.b * fb).toFixed(1);
          });
          note.setAttribute("opacity", ph(t, 0.75, 0.95).toFixed(2));
        }
      };
    }
  );

  /* ---- Scene 6: recap — the cheap recipe ---- */
  step(
    "Step 6: SFT (76k→3k curriculum) then DPO then GRPO. 32B hits 76.6 AIME24 from scratch, 78.1 from distills — all for roughly $1000 of compute, with data and weights released.",
    "Step 6 of 6 — ~$1000, three stages, one curriculum",
    function (g) {
      var stages = [
        { label: "SFT", sub: "76k → 3k curriculum", color: C.blue },
        { label: "DPO", sub: "own-mistake rejects", color: C.purple },
        { label: "GRPO", sub: "3.1k hard prompts", color: C.teal }
      ];
      var cards = stages.map(function (s, i) {
        var x = 80 + i * 290;
        var c = CARD(g, x, 150, 240, 110, s.color);
        TX(g, x + 120, 190, s.label, { x: x + 120, y: 190, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: s.color });
        TX(g, x + 120, 222, s.sub, { x: x + 120, y: 222, "text-anchor": "middle", "font-size": 15 });
        return c;
      });
      var a1 = ARR(g, 320, 205, 370, 205, C.grey);
      var a2 = ARR(g, 610, 205, 660, 205, C.grey);
      var res = TX(g, 480, 320, "", { x: 480, y: 320, "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.ink });
      var res2 = TX(g, 480, 355, "", { x: 480, y: 355, "text-anchor": "middle", "font-size": 17, fill: C.sub });
      var cost = CARD(g, 330, 390, 300, 60, C.orange);
      var costTx = TX(g, 480, 427, "", { x: 480, y: 427, "text-anchor": "middle", "font-size": 19, "font-weight": 700, fill: "#f5a623" });
      return {
        update: function (t) {
          cards.forEach(function (c, i) { c.setAttribute("opacity", ph(t, 0.05 + i * 0.15, 0.3 + i * 0.15).toFixed(2)); });
          a1.setAttribute("opacity", ph(t, 0.3, 0.5).toFixed(2));
          a2.setAttribute("opacity", ph(t, 0.45, 0.65).toFixed(2));
          res.textContent = t > 0.5 ? "AIME24:  76.6 (from scratch)   78.1 (from distills)" : "";
          res2.textContent = t > 0.6 ? "GPQA-Diamond 64.6   MATH-500 61.8 — 32B" : "";
          cost.setAttribute("opacity", ph(t, 0.65, 0.85).toFixed(2));
          costTx.textContent = t > 0.7 ? "≈ $1000 total" : "";
        }
      };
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
    TX(svg, 40, 54, "Reasoning for $1000", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Light-R1: curriculum SFT + DPO + GRPO install long-CoT math reasoning for about $1000.", { "font-size": 17, fill: C.sub });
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