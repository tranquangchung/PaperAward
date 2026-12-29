/* SKILL0: In-Context AgRL for Skill Internalization — animated explainer.
 * Zhengxi Lu, Zhiyuan Yao, ... Yongliang Shen — EMNLP 2026.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/low-rank-multimodal-fusion-acl2018.js.
 * Usage: <script src="assets/anim/distilling-step-by-step-acl2023.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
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
  /* ---- Scene 1: skill augmentation bloats the prompt ---- */
  step(
    "Step 1: Today, agent skills are retrieved Markdown files pasted into the prompt — noisy retrieval, and every step pays the token bill.",
    "Step 1 of 6 — skills as inference-time scaffolding",
    function (g) {
      var agent = CARD(g, 70, 200, 150, 120, C.teal);
      TX(g, 92, 250, "Agent", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 84, 278, "policy \u03C0\u03B8", { "font-size": 16 });
      var stack = S("g", {}, g);
      var rows = ["history: obs 1", "history: obs 2", "history: obs 3", "skill card A", "skill card B", "skill card C"];
      var rects = [];
      for (var i = 0; i < rows.length; i++) {
        var isSkill = i >= 3;
        rects.push(CARD(stack, 330, 150 + i * 42, 300, 36, isSkill ? C.orange : C.line));
        TX(stack, 346, 174 + i * 42, rows[i], { "font-size": 15, fill: isSkill ? C.orange : C.sub });
      }
      TX(g, 330, 136, "context window", { "font-size": 16, "font-weight": 700, fill: C.ink });
      ARR(g, 225, 258, 322, 258, C.dim);
      TX(g, 232, 244, "every step", { "font-size": 14, fill: C.dim });
      var meter = BAR(g, 690, 320, 190, 22, C.red);
      TX(g, 690, 306, "token cost / step", { "font-size": 15, fill: C.ink });
      var note = TX(g, 690, 380, "SkillRL: 2.21k tokens", { "font-size": 15, fill: C.red });
      var note2 = TX(g, 690, 404, "5\u00D7 more than needed", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < rects.length; i++) {
            var p = ph(t, 0.05 + i * 0.09, 0.2 + i * 0.09);
            rects[i].setAttribute("opacity", p);
          }
          meter.set(ph(t, 0.55, 0.85));
          note.setAttribute("opacity", ph(t, 0.6, 0.75));
          note2.setAttribute("opacity", ph(t, 0.8, 0.95));
        }
      };
    }
  );

  /* ---- Scene 2: a hierarchical SkillBank ---- */
  step(
    "Step 2: SKILL0 keeps a SkillBank — Markdown skill files organized by task and category, each paired with its own validation sub-task.",
    "Step 2 of 6 — organize skills by category",
    function (g) {
      TX(g, 90, 150, "general", { "font-size": 17, "font-weight": 700, fill: C.blue });
      TX(g, 540, 150, "task-specific", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var gen = ["planning.md", "verification.md", "reflection.md"];
      var spe = ["pick_place.md", "search_filter.md", "budget_buy.md"];
      var cards = [];
      function fileCol(x0, names, color) {
        for (var i = 0; i < names.length; i++) {
          var c = CARD(g, x0, 170 + i * 88, 330, 66, color);
          TX(g, x0 + 18, 198 + i * 88, "skills/{task}/" + names[i], { "font-size": 16, fill: C.ink });
          TX(g, x0 + 18, 222 + i * 88, "reusable Markdown playbook", { "font-size": 13, fill: C.dim });
          cards.push(c);
        }
      }
      fileCol(80, gen, C.blue);
      fileCol(530, spe, C.teal);
      var note = TX(g, 90, 452, "Offline grouping: validation split into N sub-tasks, one per skill file.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) cards[i].setAttribute("opacity", ph(t, 0.08 + i * 0.12, 0.22 + i * 0.12));
          note.setAttribute("opacity", ph(t, 0.75, 0.9));
        }
      };
    }
  );

  /* ---- Scene 3: history + skills rendered as one compact image ---- */
  step(
    "Step 3: History and selected skills are rendered into one compact RGB image, then compressed; the policy picks its own compression ratio c_t.",
    "Step 3 of 6 — context as a compressible picture",
    function (g) {
      var txt = S("g", {}, g);
      var lines = ["obs 1 ...", "obs 2 ...", "obs 3 ...", "skill A", "skill B"];
      for (var i = 0; i < lines.length; i++) TX(txt, 80, 170 + i * 40, lines[i], { "font-size": 16, fill: C.sub });
      var txtBox = CARD(g, 62, 130, 190, 200, C.line);
      var img = S("rect", { x: 350, y: 175, width: 90, height: 90, rx: 6, fill: C.purple, opacity: 0 }, g);
      TX(g, 335, 300, "one RGB image", { "font-size": 15, fill: C.purple, opacity: 0, "class": "cap" });
      var cap = g.lastChild;
      ARR(g, 262, 230, 340, 230, C.dim);
      var enc = CARD(g, 500, 185, 190, 70, C.teal);
      TX(g, 520, 228, "Enc(\u00B7; c_t)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      ARR(g, 450, 222, 492, 222, C.dim);
      var vt = CARD(g, 750, 185, 140, 70, C.blue);
      TX(g, 786, 228, "V_t", { "font-size": 20, "font-weight": 700, fill: C.ink });
      ARR(g, 698, 220, 742, 220, C.dim);
      var pol = TX(g, 500, 300, "(a_t, c_t) \u223C \u03C0\u03B8(\u00B7 | I, V_t)", { "font-size": 17, fill: C.orange, opacity: 0 });
      var rt = TX(g, 500, 330, "agent decides how hard to squint", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          txt.setAttribute("opacity", 1 - ph(t, 0.25, 0.5));
          var p = ph(t, 0.3, 0.55);
          img.setAttribute("opacity", p);
          img.setAttribute("transform", "translate(" + (45 * (1 - p)).toFixed(1) + "," + (45 * (1 - p)).toFixed(1) + ") scale(" + (0.5 + 0.5 * p).toFixed(3) + ")");
          cap.setAttribute("opacity", p);
          pol.setAttribute("opacity", ph(t, 0.6, 0.8));
          rt.setAttribute("opacity", ph(t, 0.75, 0.95));
        }
      };
    }
  );

  /* ---- Scene 4: compression bonus paid only on success ---- */
  step(
    "Step 4: Composite reward \u2014 successful trajectories also earn \u03BB\u00B7ln(c_t) for compressing; failed trajectories earn no bonus, so efficiency never trades against task success.",
    "Step 4 of 6 — compression pays only when you win",
    function (g) {
      TX(g, 80, 165, "rollout \u03C4 succeeds", { "font-size": 17, "font-weight": 700, fill: C.teal });
      CARD(g, 70, 185, 360, 90, C.teal);
      TX(g, 92, 222, "r\u0303_t = r_t + \u03BB\u00B7ln(c_t)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(g, 92, 252, "compressed context = free", { "font-size": 14, fill: C.dim });
      TX(g, 540, 165, "rollout \u03C4 fails", { "font-size": 17, "font-weight": 700, fill: C.red });
      CARD(g, 530, 185, 360, 90, C.red);
      TX(g, 552, 222, "r\u0303_t = r_t + 0", { "font-size": 19, "font-weight": 700, fill: C.ink });
      TX(g, 552, 252, "no bonus \u2014 failure buys nothing", { "font-size": 14, fill: C.dim });
      var grpo = CARD(g, 200, 330, 560, 80, C.blue);
      TX(g, 222, 366, "GRPO update over a group of G rollouts", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 222, 394, "advantages normalized within group + KL anchor \u03C0_ref", { "font-size": 14, fill: C.dim });
      ARR(g, 250, 280, 350, 324, C.teal);
      ARR(g, 710, 280, 610, 324, C.red);
      return {
        update: function (t) {
          grpo.setAttribute("opacity", ph(t, 0.45, 0.75));
        }
      };
    }
  );

  /* ---- Scene 5: helpfulness-driven dynamic curriculum ---- */
  step(
    "Step 5: Every d=10 steps, each skill is scored by helpfulness \u0394_k; non-positive skills are filtered, the rest ranked, and the budget decays linearly: [6, 3, 0].",
    "Step 5 of 6 — score, filter, withdraw",
    function (g) {
      var names = ["s1", "s2", "s3", "s4", "s5", "s6"];
      var vals = [0.9, 0.7, 0.5, 0.0, -0.3, 0.2];
      var bars = [], labels = [];
      for (var i = 0; i < 6; i++) {
        var y = 150 + i * 46;
        var v = vals[i];
        var w = Math.abs(v) * 260;
        var col = v > 0 ? C.teal : C.red;
        bars.push(S("rect", { x: 170, y: y, width: 0, height: 26, rx: 4, fill: col }, g));
        labels.push(TX(g, 120, y + 19, names[i], { "font-size": 15, fill: C.sub }));
      }
      S("line", { x1: 170, y1: 140, x2: 170, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 130, "\u0394_k = Acc w/ \u2212 Acc w/o", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var dead = TX(g, 480, 300, "\u0394 \u2264 0 \u2192 filtered", { "font-size": 16, fill: C.red, opacity: 0 });
      var ranked = TX(g, 480, 330, "rank by \u0394, keep top-M", { "font-size": 16, fill: C.teal, opacity: 0 });
      var stages = ["stage 1: M=6", "stage 2: M=3", "stage 3: M=0"];
      var stageTx = [];
      for (var j = 0; j < 3; j++) stageTx.push(TX(g, 480, 370 + j * 28, stages[j], { "font-size": 15, fill: C.sub, opacity: 0 }));
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var p = ph(t, 0.05 + i * 0.07, 0.2 + i * 0.07);
            bars[i].setAttribute("width", (Math.abs(vals[i]) * 260 * p).toFixed(1));
            if (vals[i] <= 0) bars[i].setAttribute("opacity", 1 - ph(t, 0.6, 0.78) * 0.75);
          }
          dead.setAttribute("opacity", ph(t, 0.62, 0.76));
          ranked.setAttribute("opacity", ph(t, 0.74, 0.86));
          for (var j = 0; j < 3; j++) stageTx[j].setAttribute("opacity", ph(t, 0.8 + j * 0.06, 0.9 + j * 0.06));
        }
      };
    }
  );

  /* ---- Scene 6: results — zero-shot, ~5x cheaper ---- */
  step(
    "Step 6: Final stage trains with an empty skill set — so inference is fully zero-shot: +9.7 ALFWorld over AgentOCR at 0.38k tokens/step, ~5\u00D7 cheaper than SkillRL.",
    "Step 6 of 6 — skills become weights, then vanish",
    function (g) {
      TX(g, 80, 150, "ALFWorld-3B success (%)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var acc = [["AgentOCR", 78.2, C.grey], ["SkillRL \u2020", 82.4, C.grey], ["SKILL0 (no skills)", 87.9, C.teal]];
      var ab = [];
      for (var i = 0; i < acc.length; i++) {
        TX(g, 80, 195 + i * 52, acc[i][0], { "font-size": 15, fill: C.sub });
        ab.push({ bar: BAR(g, 300, 178 + i * 52, 330, 26, acc[i][2]), val: acc[i][1], tx: TX(g, 308, 197 + i * 52, "", { "font-size": 15, fill: C.ink, opacity: 0 }) });
      }
      TX(g, 80, 370, "tokens / step (k)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var tok = [["SkillRL", 2.21, C.grey], ["SKILL0", 0.38, C.teal]];
      var tb = [];
      for (var j = 0; j < tok.length; j++) {
        TX(g, 80, 410 + j * 46, tok[j][0], { "font-size": 15, fill: C.sub });
        tb.push({ bar: BAR(g, 300, 393 + j * 46, 330, 24, tok[j][2]), val: tok[j][1], tx: TX(g, 308, 410 + j * 46, "", { "font-size": 15, fill: C.ink, opacity: 0 }) });
      }
      var delta = TX(g, 700, 210, "+9.7 vs AgentOCR", { "font-size": 18, "font-weight": 700, fill: C.teal, opacity: 0 });
      var delta2 = TX(g, 700, 240, "+6.6 Search-QA", { "font-size": 15, fill: C.sub, opacity: 0 });
      var delta3 = TX(g, 700, 264, "+10.1 WebShop", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < ab.length; i++) {
            var p = ph(t, 0.05 + i * 0.1, 0.25 + i * 0.1);
            ab[i].bar.set((ab[i].val / 100) * p);
            ab[i].tx.setAttribute("opacity", p);
            ab[i].tx.textContent = (ab[i].val * p).toFixed(1);
          }
          for (var j = 0; j < tb.length; j++) {
            var q = ph(t, 0.4 + j * 0.12, 0.58 + j * 0.12);
            tb[j].bar.set((tb[j].val / 2.21) * q);
            tb[j].tx.setAttribute("opacity", q);
            tb[j].tx.textContent = (tb[j].val * q).toFixed(2) + "k";
          }
          delta.setAttribute("opacity", ph(t, 0.75, 0.88));
          delta2.setAttribute("opacity", ph(t, 0.83, 0.94));
          delta3.setAttribute("opacity", ph(t, 0.88, 0.98));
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
    TX(svg, 40, 54, "SKILL0: skills become weights, then vanish", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Score skills by on-policy helpfulness, withdraw them on a decaying budget until inference is fully zero-shot.", { "font-size": 16, fill: C.sub });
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