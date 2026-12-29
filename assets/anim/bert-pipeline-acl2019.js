/* BERT Rediscovers the Classical NLP Pipeline (Tenney, Das & Pavlick — ACL 2019, P19-1452) — 6 scenes.
   All numbers from the paper (arXiv 1905.05950): Figures 1–2, Figure A.2, Sections 2–5. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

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
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---------- Scene 1: frozen encoder + edge probing ---------- */
  step(
    "Freeze BERT, then probe what each layer knows",
    "Edge probing: small classifiers see only span vectors — anything they learn must live in the frozen encoder.",
    function (g) {
      heading(g, "Setup: 8 tasks, one frozen encoder");

      /* layer stack */
      var stack = S("g", null, g);
      for (var i = 0; i < 12; i++) {
        var y = 392 - i * 20;
        S("rect", { x: 60, y: y, width: 190, height: 17, rx: 3, fill: i === 0 ? "#1d3a52" : "#182230", stroke: C.line }, stack);
        if (i === 0 || i === 11 || i === 6) {
          TX(stack, 262, y + 13, i === 0 ? "l=0 embeddings" : i === 6 ? "l=12" : "l=24 (top)", { "font-size": 12.5, fill: C.sub });
        }
      }
      TX(stack, 155, 428, "BERT-large, weights frozen", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      arrow(g, 300, 270, 360, 270, C.dim);

      /* probe card */
      var probe = card(g, 370, 180, 240, 180, C.blue, "Edge probe Pτ", [
        "sees spans s₁, s₂ only",
        "predicts one label per pair",
        "trained on layer vectors —",
        "never touches the encoder"
      ]);

      arrow(g, 620, 270, 680, 270, C.dim);

      /* tasks card */
      var tasks = card(g, 690, 160, 230, 220, C.teal, "8 tasks", [
        "POS · constituents · deps",
        "entities · SRL",
        "coreference · proto-roles",
        "relations (SemEval '10)",
        "",
        "all scored by micro-F1"
      ]);

      var note = TX(g, 480, 470, "If a probe succeeds, the information was already in the encoder — pre-training put it there.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);

      return {
        update: function (t) {
          probe.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
          tasks.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2: two complementary metrics ---------- */
  step(
    "Two metrics: which layers help vs when answers arrive",
    "Mixing weights are learned from training data; differential scores are measured on the evaluation set.",
    function (g) {
      heading(g, "Metric 1: scalar mixing — Metric 2: cumulative scoring");

      var m1 = card(g, 50, 150, 415, 190, C.blue, "Scalar mixing (ELMo-style)", [
        "h = γτ · Σℓ  s(ℓ)τ · h(ℓ)      (Eq. 1)",
        "sτ = softmax(aτ) — one weight per layer",
        "summary: center of gravity  Ēs",
        "learned on TRAIN data →",
        "\"which layers does the probe need?\""
      ]);
      var m2 = card(g, 495, 150, 415, 190, C.orange, "Cumulative scoring", [
        "P(ℓ): probe sees layers 0 … ℓ only",
        "Δ(ℓ) = F1(P(ℓ)) − F1(P(ℓ−1))   (Eq. 3)",
        "summary: expected layer  EΔ",
        "measured on EVAL data →",
        "\"after how many layers is it solvable?\""
      ]);

      var plus = TX(g, 480, 250, "+", { "font-size": 30, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });

      var note = TX(g, 480, 395, "They answer different questions — and their agreement is the evidence that the ordering is real.", { "font-size": 14.5, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);

      /* concentration chips */
      var kl = TX(g, 480, 430, "Concentration measured by K(·) = KL( · ‖ uniform ): sharp = localizable, flat = spread out.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      kl.setAttribute("opacity", 0);

      return {
        update: function (t) {
          m1.setAttribute("opacity", clamp(t * 3, 0, 1));
          m2.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
          plus.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          kl.setAttribute("opacity", clamp((t - 0.85) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3: the pipeline emerges ---------- */
  step(
    "Result: tasks resolve bottom-up, in pipeline order",
    "Expected layer (purple) and F1 gains on BERT-large; syntax first, coreference last.",
    function (g) {
      heading(g, "Expected layer per task — BERT-large (24 layers)");

      var rows = [
        ["POS", 3.39, C.teal], ["Consts.", 3.79, C.teal], ["Entities", 4.64, C.teal],
        ["Deps.", 5.69, C.teal], ["SRL", 6.54, C.blue], ["Coref.", 9.47, C.red]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 60, 168 + i * 52, 310, 24, rows[i][2], rows[i][0], rows[i][1].toFixed(2)));
      }

      var side = card(g, 480, 160, 430, 200, C.orange, "F1: layer 0 → full model", [
        "POS              88.5  →  96.7",
        "Constituents     73.6  →  87.0",
        "Entities         90.6  →  96.1",
        "Coreference      80.5  →  91.9",
        "Relations        60.7  →  84.2",
        "",
        "89% of POS tags already right at layer 0"
      ]);

      var ord = TX(g, 225, 480, "POS → constituents → deps → roles → coreference", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", "font-weight": 600 });
      ord.setAttribute("opacity", 0);

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            bars[i].set(clamp((t - i * 0.09) * 2.2, 0, 1) * rows[i][1] / 12, t > 0.2 + i * 0.09);
          }
          side.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          ord.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    }
  );  /* ---------- Scene 4: localizable syntax vs diffuse semantics ---------- */
  step(
    "Syntax is localizable; semantics is spread everywhere",
    "K(Δ) high = information concentrated in a few layers; low = gradual, spread across the network.",
    function (g) {
      heading(g, "Concentration K(Δ) per task — BERT-large");

      var rows = [
        ["Entities", 1.61, C.teal], ["POS", 1.60, C.teal], ["Consts.", 1.57, C.teal],
        ["SRL", 1.31, C.teal], ["Deps.", 1.15, C.teal], ["Coref.", 0.60, C.orange],
        ["Relations", 0.50, C.red], ["Proto-roles", 0.33, C.red]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 60, 165 + i * 38, 300, 18, rows[i][2], rows[i][0] + "   K(Δ) = " + rows[i][1].toFixed(2), ""));
      }

      var loc = card(g, 480, 160, 215, 150, C.teal, "Syntax: sharp", [
        "Entities K(Δ)=1.61",
        "many examples fixed",
        "in just a few layers"
      ]);
      var dif = card(g, 480, 330, 215, 150, C.red, "Semantics: flat", [
        "SPR K(Δ)=0.33,",
        "relations 0.50 —",
        "improve to the very top"
      ]);

      var note = TX(g, 820, 250, "SPR mixing weights ≈ uniform:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note2 = TX(g, 820, 270, "no local feature cluster;", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var note3 = TX(g, 820, 290, "K(s) = 0.01.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0); note2.setAttribute("opacity", 0); note3.setAttribute("opacity", 0);

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            bars[i].set(clamp((t - i * 0.07) * 2.2, 0, 1) * rows[i][1] / 1.7, t > 0.2 + i * 0.07);
          }
          loc.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          dif.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
          note2.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
          note3.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 5: dynamic revision — Toronto ---------- */
  step(
    "Per-sentence: the pipeline is not rigid — BERT revises",
    "'he smoked toronto in the playoffs' — high-level roles correct low-level entity decisions.",
    function (g) {
      heading(g, "Trace: 'he smoked toronto …' flips GPE → ORG");

      TX(g, 60, 160, "he smoked  toronto  in the playoffs with six hits …", { "font-size": 16, fill: C.ink, "font-weight": 600 });

      /* entities strip: GPE early, ORG later */
      TX(g, 60, 205, "Entities", { "font-size": 13.5, fill: C.sub });
      var ent = S("g", null, g);
      for (var c = 0; c < 13; c++) {
        var late = c >= 7;
        S("rect", { x: 150 + c * 55, y: 190, width: 52, height: 24, rx: 3, fill: late ? "#173a30" : "#3d3421", stroke: late ? C.teal : C.orange }, ent);
        TX(ent, 176 + c * 55, 207, late ? "ORG" : "GPE", { "font-size": 11.5, fill: late ? C.teal : C.orange, "text-anchor": "middle" });
      }

      /* SRL strip: ARG1 edge resolves mid-way */
      TX(g, 60, 255, "SRL", { "font-size": 13.5, fill: C.sub });
      var srl = S("g", null, g);
      for (var c2 = 0; c2 < 13; c2++) {
        var fixed = c2 >= 4;
        S("rect", { x: 150 + c2 * 55, y: 240, width: 52, height: 24, rx: 3, fill: fixed ? "#17313f" : "#241d2b", stroke: fixed ? C.blue : C.dim }, srl);
        TX(srl, 176 + c2 * 55, 257, fixed ? "ARG1" : "?", { "font-size": 11.5, fill: fixed ? C.blue : C.dim, "text-anchor": "middle" });
      }
      TX(g, 512, 288, "layers 0 … 12 →", { "font-size": 12, fill: C.dim });

      /* causal arrow */
      var ar = arrow(g, 340, 268, 545, 218, C.red);
      ar[0].setAttribute("opacity", 0); ar[1].setAttribute("opacity", 0);

      var rev = card(g, 60, 320, 560, 110, C.red, "Revision", [
        "early layers guess GPE (the city);",
        "once 'Toronto' is ARG1 of 'smoked' (~layer 7),",
        "entity type is revised to ORG — the baseball team."
      ]);

      var ex2 = TX(g, 60, 465, "Second example: 'china today' → TV network (ORG), role ARG0 — POS and entity both rewritten mid-stream.", { "font-size": 13.5, fill: C.dim });
      ex2.setAttribute("opacity", 0);

      return {
        update: function (t) {
          rev.setAttribute("opacity", clamp((t - 0.35) * 3, 0, 1));
          var a = clamp((t - 0.6) * 3, 0, 1);
          ar[0].setAttribute("opacity", a); ar[1].setAttribute("opacity", a);
          ex2.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 6: headline ---------- */
  step(
    "Headline: BERT re-discovers the classical pipeline",
    "Tenney, Das & Pavlick, ACL 2019 — probing frozen BERT layer by layer.",
    function (g) {
      heading(g, "Pipeline order inside one network — and dynamic revising on top");

      var facts = [
        ["Order", "POS 3.39 → coref 9.47 (expected layer, large)"],
        ["Locality", "syntax sharp: K(Δ) up to 1.61 · semantics flat: 0.33"],
        ["Headroom", "relations F1 60.7 → 84.2 with full stack"],
        ["Dynamics", "Toronto: GPE → ORG after ARG1 resolved"],
        ["Scale-free", "base & large: same order, stretched positions"]
      ];
      var rows = [];
      for (var i = 0; i < facts.length; i++) {
        var grp = S("g", null, g);
        S("rect", { x: 60, y: 160 + i * 58, width: 840, height: 46, rx: 8, fill: "#141a22", stroke: C.line }, grp);
        TX(grp, 80, 189 + i * 58, facts[i][0], { "font-size": 15, "font-weight": 700, fill: i % 2 ? C.orange : C.teal });
        TX(grp, 210, 189 + i * 58, facts[i][1], { "font-size": 14.5, fill: C.sub });
        rows.push(grp);
      }

      var note = TX(g, 480, 470, "The 1970s pipeline was rebuilt inside a 2018 network — then made optional, sentence by sentence.", { "font-size": 14.5, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);

      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            rows[i].setAttribute("opacity", clamp((t - i * 0.13) * 3, 0, 1));
          }
          note.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
        }
      };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "BERT Rediscovers the Classical NLP Pipeline", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tenney, Das & Pavlick, ACL 2019 — probing frozen BERT layer by layer; the old pipeline reappears inside.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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