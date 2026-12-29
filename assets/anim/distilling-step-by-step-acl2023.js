/* Distilling Step-by-Step! — animated explainer.
 * Cheng-Yu Hsieh, Chun-Liang Li, ... Tomas Pfister — ACL 2023.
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

  /* ---- Scene 1: a tiny prompt of triplets, a giant teacher ---- */
  step(
    "Step 1: write ~10 human triplets (input, rationale, label) and use them as a few-shot chain-of-thought prompt for a 540B teacher model.",
    "Step 1 of 5 — prompt the teacher with a few triplets",
    function (g) {
      var prompt = S("g", { opacity: 0 }, g);
      CARD(prompt, 50, 120, 430, 250, C.blue);
      TX(prompt, 70, 152, "Prompt template p", { "font-size": 18, "font-weight": 800, fill: C.blue });
      TX(prompt, 70, 184, "Q: Area = 11 x 15 - 16 = 149 ...", { "font-size": 15, fill: C.ink });
      TX(prompt, 70, 208, "A: yes", { "font-size": 15, fill: C.teal });
      TX(prompt, 70, 240, "Q: A shop sells apples for 40 cents...", { "font-size": 15, fill: C.ink });
      TX(prompt, 70, 264, "A: 120", { "font-size": 15, fill: C.teal });
      TX(prompt, 70, 296, "... x ~10 triplets: input, rationale, label", { "font-size": 14, fill: C.dim });
      TX(prompt, 70, 320, "Q: [unlabeled example x_i]", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(prompt, 70, 344, "A: [teacher fills in]", { "font-size": 15, fill: C.dim });

      var arrow = ARR(g, 494, 245, 566, 245, C.dim, 3);

      var teacher = S("g", { opacity: 0 }, g);
      CARD(teacher, 574, 150, 336, 190, C.purple);
      TX(teacher, 596, 190, "Teacher LLM", { "font-size": 22, "font-weight": 800, fill: C.purple });
      TX(teacher, 596, 222, "PaLM 540B", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(teacher, 596, 254, "never deployed -", { "font-size": 14, fill: C.dim });
      TX(teacher, 596, 276, "used only to teach", { "font-size": 14, fill: C.dim });
      TX(teacher, 596, 314, "runs once, offline", { "font-size": 14, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 400, 860, 54, C.line);
      TX(note, 480, 433, "The whole method: a small prompt turns a giant model into a rationale generator.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          prompt.setAttribute("opacity", ph(t, 0, 0.3));
          arrow.setAttribute("opacity", ph(t, 0.35, 0.55));
          teacher.setAttribute("opacity", ph(t, 0.5, 0.72));
          note.setAttribute("opacity", ph(t, 0.78, 0.96));
        }
      };
    }
  );

  /* ---- Scene 2: the teacher writes label + rationale for every example ---- */
  step(
    "Step 2: feed every training example to the teacher; it emits both the label and a chain-of-thought rationale explaining it.",
    "Step 2 of 5 — teacher generates rationale + label",
    function (g) {
      var src = S("g", { opacity: 0 }, g);
      CARD(src, 50, 130, 200, 240, C.line);
      TX(src, 70, 162, "Unlabeled data", { "font-size": 17, "font-weight": 800, fill: C.ink });
      for (var i = 0; i < 4; i++) {
        TX(src, 70, 196 + i * 44, "x" + (i + 1), { "font-size": 15, fill: C.orange });
        TX(src, 108, 196 + i * 44, "...", { "font-size": 15, fill: C.dim });
      }

      var arrow = ARR(g, 264, 250, 336, 250, C.purple, 3);
      var tcard = S("g", { opacity: 0 }, g);
      CARD(tcard, 344, 190, 190, 120, C.purple);
      TX(tcard, 366, 226, "540B", { "font-size": 24, "font-weight": 800, fill: C.purple });
      TX(tcard, 366, 254, "PaLM teacher", { "font-size": 15, fill: C.sub });
      TX(tcard, 366, 280, "few-shot CoT", { "font-size": 14, fill: C.dim });

      var outs = [
        { y: 120, r: "rationale r\u0302\u1d62: 'Area = (11 x 15) - 16 = 149'", y_: "label y\u0302\u1d62: yes", col: C.teal },
        { y: 210, r: "rationale r\u0302\u1d62\u208a1: '40 cents x 3 = 120 cents'", y_: "label y\u0302\u1d62\u208a1: 120", col: C.teal },
        { y: 300, r: "rationale r\u0302\u1d62\u208a2: 'sum 6+4 = 10, matches 5+5'", y_: "label y\u0302\u1d62\u208a2: yes", col: C.teal }
      ];
      var cards = outs.map(function (o) {
        var c = S("g", { opacity: 0 }, g);
        ARR(g, 546, o.y + 34, 606, o.y + 34, C.dim, 3);
        CARD(c, 614, o.y, 296, 78, C.line);
        TX(c, 634, o.y + 30, o.r, { "font-size": 14, fill: C.orange });
        TX(c, 634, o.y + 58, o.y_, { "font-size": 15, "font-weight": 700, fill: o.col });
        return c;
      });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 404, 860, 54, C.line);
      TX(note, 480, 437, "Each example now carries the 'why', not just the 'what' - that is the whole extra signal.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          src.setAttribute("opacity", ph(t, 0, 0.2));
          arrow.setAttribute("opacity", ph(t, 0.25, 0.4));
          tcard.setAttribute("opacity", ph(t, 0.35, 0.5));
          cards[0].setAttribute("opacity", ph(t, 0.5, 0.62));
          cards[1].setAttribute("opacity", ph(t, 0.62, 0.74));
          cards[2].setAttribute("opacity", ph(t, 0.74, 0.86));
          note.setAttribute("opacity", ph(t, 0.85, 0.97));
        }
      };
    }
  );

  /* ---- Scene 3: one small student, two losses ---- */
  step(
    "Step 3: train a small T5 student on two losses at once - predict the label and generate the rationale.",
    "Step 3 of 5 — student trained on label + rationale",
    function (g) {
      var inputs = S("g", { opacity: 0 }, g);
      CARD(inputs, 60, 140, 240, 84, C.line);
      TX(inputs, 82, 172, "input x_i", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(inputs, 82, 200, "the task text", { "font-size": 14, fill: C.dim });
      CARD(inputs, 60, 280, 240, 84, C.line);
      TX(inputs, 82, 312, "targets", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(inputs, 82, 340, "rationale r\u0302\u1d62  +  label y\u0302\u1d62", { "font-size": 14, fill: C.orange });

      var arr1 = ARR(g, 314, 182, 404, 214, C.dim, 3);
      var arr2 = ARR(g, 314, 322, 404, 290, C.dim, 3);

      var stu = S("g", { opacity: 0 }, g);
      CARD(stu, 412, 180, 220, 150, C.teal);
      TX(stu, 434, 222, "Student T5", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(stu, 434, 254, "220M - 11B", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(stu, 434, 286, "one model,", { "font-size": 14, fill: C.dim });
      TX(stu, 434, 308, "two tasks", { "font-size": 14, fill: C.dim });

      var losses = S("g", { opacity: 0 }, g);
      ARR(g, 646, 226, 716, 196, C.teal, 3);
      ARR(g, 646, 280, 716, 312, C.orange, 3);
      CARD(losses, 724, 140, 186, 84, C.teal);
      TX(losses, 744, 172, "L_label", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(losses, 744, 200, "predict y", { "font-size": 14, fill: C.dim });
      CARD(losses, 724, 284, 186, 84, C.orange);
      TX(losses, 744, 316, "\u03bb \u00b7 L_rationale", { "font-size": 18, "font-weight": 800, fill: C.orange });
      TX(losses, 744, 344, "generate r", { "font-size": 14, fill: C.dim });

      var eq = S("g", { opacity: 0 }, g);
      CARD(eq, 240, 396, 480, 56, C.line);
      TX(eq, 480, 432, "L  =  L_label  +  \u03bb \u00b7 L_rationale", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          inputs.setAttribute("opacity", ph(t, 0, 0.22));
          arr1.setAttribute("opacity", ph(t, 0.2, 0.32));
          arr2.setAttribute("opacity", ph(t, 0.2, 0.32));
          stu.setAttribute("opacity", ph(t, 0.3, 0.5));
          losses.setAttribute("opacity", ph(t, 0.52, 0.74));
          eq.setAttribute("opacity", ph(t, 0.78, 0.96));
        }
      };
    }
  );
  /* ---- Scene 4: at test time, only the label ---- */
  step(
    "Step 4: at inference the student decodes the label alone - the rationale was training scaffolding, so no giant model is needed at test time.",
    "Step 4 of 5 — deploy the small model alone",
    function (g) {
      var q = S("g", { opacity: 0 }, g);
      CARD(q, 60, 180, 230, 96, C.line);
      TX(q, 82, 214, "test input", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(q, 82, 242, "Q: ...", { "font-size": 15, fill: C.orange });

      ARR(g, 304, 228, 394, 228, C.dim, 3);
      var stu = S("g", { opacity: 0 }, g);
      CARD(stu, 402, 172, 210, 112, C.teal);
      TX(stu, 424, 212, "Student T5", { "font-size": 20, "font-weight": 800, fill: C.teal });
      TX(stu, 424, 242, "770M", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(stu, 424, 268, "cheap to run", { "font-size": 14, fill: C.dim });

      ARR(g, 626, 228, 716, 228, C.teal, 3);
      var out = S("g", { opacity: 0 }, g);
      CARD(out, 724, 180, 186, 96, C.teal);
      TX(out, 744, 216, "A: yes", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(out, 744, 246, "label only", { "font-size": 14, fill: C.dim });

      var crossed = S("g", { opacity: 0 }, g);
      CARD(crossed, 250, 330, 460, 62, C.line);
      TX(crossed, 480, 358, "540B teacher + CoT at test time?", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      TX(crossed, 480, 382, "no - the recipe was learned into the weights", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 260, y1: 361, x2: 700, y2: 361, stroke: C.red, "stroke-width": 3 }, crossed);

      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 440, "Contrast: few-shot CoT keeps the 540B in the serving loop forever; DSS removes it.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          q.setAttribute("opacity", ph(t, 0, 0.2));
          stu.setAttribute("opacity", ph(t, 0.22, 0.4));
          out.setAttribute("opacity", ph(t, 0.42, 0.6));
          crossed.setAttribute("opacity", ph(t, 0.62, 0.8));
          note.setAttribute("opacity", ph(t, 0.8, 0.95));
        }
      };
    }
  );

  /* ---- Scene 5: the payoff - less data, smaller model, better ---- */
  step(
    "Step 5: the payoff - on e-SNLI a 220M student with 20% of the data outscores fine-tuning on 100%, and a 770M student beats few-shot 540B PaLM on ANLI.",
    "Step 5 of 5 — smaller, dumber-looking, better",
    function (g) {
      TX(g, 120, 130, "e-SNLI accuracy (T5)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var rows = [
        { y: 150, lab: "Fine-tune, 100% data, 220M", val: 88.4, col: C.grey },
        { y: 200, lab: "Label distill. only, 20%", val: 89.1, col: C.blue },
        { y: 250, lab: "DSS (rationale too), 20%", val: 89.5, col: C.teal }
      ];
      var bars = rows.map(function (r) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 120, r.y + 16, r.lab, { "font-size": 14, fill: C.sub });
        var bar = BAR(grp, 400, r.y, 380, 22, r.col);
        var v = TX(grp, 400, r.y + 38, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        return { grp: grp, bar: bar, v: v, val: r.val };
      });

      var right = S("g", { opacity: 0 }, g);
      CARD(right, 640, 320, 270, 120, C.purple);
      TX(right, 662, 356, "ANLI R1", { "font-size": 17, "font-weight": 800, fill: C.purple });
      TX(right, 662, 386, "770M DSS student 49.6", { "font-size": 14, fill: C.ink });
      TX(right, 662, 410, "vs few-shot 540B PaLM 41.7", { "font-size": 14, fill: C.dim });
      TX(right, 662, 432, "with 20% of the data", { "font-size": 13, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 120, 320, 460, 120, C.line);
      TX(note, 146, 356, "Up to 87.5% less training data,", { "font-size": 17, fill: C.sub });
      TX(note, 146, 384, "up to 2000x fewer parameters,", { "font-size": 17, fill: C.sub });
      TX(note, 146, 412, "and better task accuracy.", { "font-size": 17, "font-weight": 700, fill: C.teal });
      return {
        update: function (t) {
          bars[0].grp.setAttribute("opacity", ph(t, 0.05, 0.18));
          bars[1].grp.setAttribute("opacity", ph(t, 0.25, 0.38));
          bars[2].grp.setAttribute("opacity", ph(t, 0.45, 0.58));
          for (var i = 0; i < bars.length; i++) {
            var f = ph(t, 0.1 + i * 0.2, 0.28 + i * 0.2);
            bars[i].bar.set(f);
            bars[i].v.textContent = f > 0.6 ? bars[i].val.toFixed(1) : "";
            bars[i].v.setAttribute("x", 400 + 380 * (bars[i].val / 100) + 8);
          }
          right.setAttribute("opacity", ph(t, 0.68, 0.84));
          note.setAttribute("opacity", ph(t, 0.82, 0.96));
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
    TX(svg, 40, 54, "Distill the recipe, not just the dish", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train a 220M T5 on teacher rationales plus labels to beat few-shot-prompted 540B PaLM.", { "font-size": 17, fill: C.sub });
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