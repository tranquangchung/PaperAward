// Clinical IE (EMNLP 2022): LLMs as few-shot clinical information extractors
// Guided prompting + distillation: 1 example, 1-line resolvers, beats trained baselines.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    if (!a.fill) a.fill = "#eef3f8";
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;
  var TITLE = "Guided prompting: clinical IE without training labels";

  // ---- scene 1: the problem ----
  step(
    "Clinical notes are unstructured; extracting schema labels normally needs thousands of hand-labeled examples.",
    "Problem: unstructured notes → schema labels. Hand-built extractors need 1,000s of labeled examples per task.",
    function (g) {
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 88, width: 400, height: 290, rx: 10, fill: "#131a22", stroke: C.line }, note);
      TX(note, 60, 120, "Clinical note (unstructured)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var lines = [
        "68F presents w/ worsening dyspnea.",
        "HPI: 3 days of CHF exacerbation,",
        "lower extremity edema.",
        "Meds: metformin 500 mg BID,",
        "warfarin 5 mg daily (held).",
        "Allergies: penicillin.",
        "Assessment: acute decompensated",
        "heart failure; continue workup."
      ];
      lines.forEach(function (s, i) { TX(note, 60, 154 + i * 26, s, { "font-size": 13.5, fill: C.sub }); });

      var arrow = TX(g, 480, 240, "→", { "font-size": 34, fill: C.dim });

      var tbl = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 88, width: 400, height: 290, rx: 10, fill: "#131a22", stroke: C.line }, tbl);
      TX(tbl, 540, 120, "Target: structured labels", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var cols = ["Medication", "Status", "Dosage"];
      cols.forEach(function (c, i) { TX(tbl, 540 + i * 125, 156, c, { "font-size": 13, "font-weight": 700, fill: C.ink }); });
      S("line", { x1: 540, y1: 166, x2: 900, y2: 166, stroke: C.line }, tbl);
      var rows = [["metformin", "active", "500 mg"], ["warfarin", "held", "5 mg"], ["CHF", "→", "expansion"]];
      rows.forEach(function (r, ri) {
        r.forEach(function (cell, ci) { TX(tbl, 540 + ci * 125, 196 + ri * 30, cell, { "font-size": 13, fill: C.sub }); });
      });
      TX(tbl, 540, 300, "5 tasks: acronym expansion, evidence", { "font-size": 12.5, fill: C.dim });
      TX(tbl, 540, 322, "linking, coreference, medication status,", { "font-size": 12.5, fill: C.dim });
      TX(tbl, 540, 344, "attributes — each with its own schema.", { "font-size": 12.5, fill: C.dim });

      var cap = TX(g, 480, 430, "Traditional extractors: thousands of hand-labeled examples per task, per dataset.", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.orange });
      var cap2 = TX(g, 480, 458, "Labels are scarce, private, and schema changes break every trained model.", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });

      return {
        update: function (t) {
          note.setAttribute("opacity", clamp(t / 0.2, 0, 1));
          arrow.setAttribute("opacity", clamp((t - 0.2) / 0.15, 0, 1));
          tbl.setAttribute("opacity", clamp((t - 0.3) / 0.2, 0, 1));
          cap.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1));
          cap2.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
        }
      };
    }
  );

  // ---- scene 2: 0-shot, free-form, 50 LOC resolver ----
  step(
    "0-shot GPT-3 answers fluently but in free prose — parsing it takes ~50 lines of resolver code.",
    "0-shot: GPT-3 is fluent but free-form → a ~50-line resolver must clean up every answer.",
    function (g) {
      var pr = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 84, width: 430, height: 170, rx: 10, fill: "#131a22", stroke: C.line }, pr);
      TX(pr, 60, 114, "Prompt (GPT-3 edit, greedy)", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(pr, 60, 144, "Expand the abbreviation:", { "font-size": 14, fill: C.ink });
      TX(pr, 60, 168, "{abbr} = \"CHF\"", { "font-size": 14, fill: C.ink });
      TX(pr, 60, 198, "No examples. No output format.", { "font-size": 13, fill: C.dim });
      TX(pr, 60, 224, "→ model may ramble, hedge, or restate", { "font-size": 13, fill: C.dim });

      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 84, width: 430, height: 170, rx: 10, fill: "#131a22", stroke: C.line }, out);
      TX(out, 510, 114, "0-shot output", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(out, 510, 144, "\"The abbreviation CHF most likely", { "font-size": 13.5, fill: C.sub });
      TX(out, 510, 166, "refers to congestive heart failure,", { "font-size": 13.5, fill: C.sub });
      TX(out, 510, 188, "a common condition in patients...", { "font-size": 13.5, fill: C.sub });
      TX(out, 510, 220, "Correct content, wrong shape.", { "font-size": 13, fill: C.red });

      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 280, width: 880, height: 130, rx: 10, fill: "#1a1216", stroke: C.red, "stroke-opacity": 0.6 }, res);
      TX(res, 60, 312, "resolver.py · 50 lines of code", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(res, 60, 342, "regex cleanup · heuristics for hedging · string surgery · quote stripping ·", { "font-size": 13, fill: C.sub });
      TX(res, 60, 366, "case folding · fallbacks for off-format answers · per-task variants", { "font-size": 13, fill: C.sub });
      TX(res, 60, 394, "Every schema change means rewriting the resolver.", { "font-size": 13, fill: C.dim });

      var head = TX(g, 480, 452, "Fluent ≠ usable: the code tax is what few-shot prompting removes.", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });

      return {
        update: function (t) {
          pr.setAttribute("opacity", clamp(t / 0.2, 0, 1));
          out.setAttribute("opacity", clamp((t - 0.2) / 0.2, 0, 1));
          res.setAttribute("opacity", clamp((t - 0.45) / 0.2, 0, 1));
          head.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
        }
      };
    }
  );
  // ---- scene 3: guided 1-shot, 1-line resolver ----
  step(
    "Guided prompting: task + guidance + one format-matched example → structured output; the resolver shrinks to 1 line.",
    "Guided 1-shot: one format-matched example shrinks the resolver from ~50 lines to 1 line.",
    function (g) {
      var pr = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 84, width: 470, height: 250, rx: 10, fill: "#0f1a17", stroke: C.teal, "stroke-opacity": 0.55 }, pr);
      TX(pr, 60, 114, "Guided prompt (InstructGPT, greedy)", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(pr, 60, 144, "TASK: Expand the medical abbreviation.", { "font-size": 13.5, fill: C.ink });
      TX(pr, 60, 170, "GUIDANCE: Answer with exactly one abbreviation.", { "font-size": 13.5, fill: C.ink });
      TX(pr, 60, 196, "EXAMPLE: \"COPD\" → chronic obstructive", { "font-size": 13.5, fill: C.ink });
      TX(pr, 60, 218, "pulmonary disease", { "font-size": 13.5, fill: C.ink });
      TX(pr, 60, 250, "CHF", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(pr, 60, 288, "Task · guidance · ONE example", { "font-size": 12.5, fill: C.dim });

      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 530, y: 84, width: 390, height: 250, rx: 10, fill: "#131a22", stroke: C.line }, out);
      TX(out, 550, 114, "1-shot output", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var ans = TX(out, 550, 160, "congestive heart failure", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(out, 550, 200, "One line. Exact schema shape.", { "font-size": 13, fill: C.sub });
      TX(out, 550, 226, "The example teaches the FORMAT,", { "font-size": 13, fill: C.dim });
      TX(out, 550, 248, "not new medical knowledge.", { "font-size": 13, fill: C.dim });

      var barY = 380, barX0 = 60, barW0 = 620;
      var barLbl = TX(g, barX0, barY - 12, "", { "font-size": 14, "font-weight": 700, fill: C.red });
      var bar = S("rect", { x: barX0, y: barY, width: barW0, height: 18, rx: 6, fill: C.red, opacity: 0.85 }, g);
      var stubLbl = TX(g, barX0 + 30, barY + 14, "1 line: longest shared substring → label", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      var capT = TX(g, 480, 452, "Format-matched guidance beats adding more shots: 1 example, 1-line resolver.", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });

      return {
        update: function (t) {
          pr.setAttribute("opacity", clamp(t / 0.2, 0, 1));
          out.setAttribute("opacity", clamp((t - 0.15) / 0.2, 0, 1));
          ans.setAttribute("opacity", clamp((t - 0.3) / 0.15, 0, 1));
          var shrink = ease(clamp((t - 0.45) / 0.35, 0, 1));
          var w = lerp(barW0, 16, shrink);
          bar.setAttribute("width", w);
          bar.setAttribute("fill", shrink > 0.7 ? C.teal : C.red);
          barLbl.setAttribute("opacity", clamp((t - 0.35) / 0.1, 0, 1) * (1 - clamp((t - 0.6) / 0.15, 0, 1)));
          barLbl.textContent = "resolver: ~50 LOC";
          stubLbl.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
          capT.setAttribute("opacity", clamp((t - 0.85) / 0.15, 0, 1));
        }
      };
    }
  );

  // ---- scene 4: medication extraction results ----
  step(
    "Medication extraction (MIMIC, micro R/P): 1-shot beats trained supervised baselines with zero task-specific training.",
    "Medication extraction: 1-shot 0.90/0.92 R/P beats ScispaCy (trained) 0.73/0.67 — no training at all.",
    function (g) {
      TX(g, 60, 100, "MIMIC medication extraction · micro recall / precision", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var base = 420, maxH = 250, maxV = 1.0;
      var groups = [
        { name: "ScispaCy\n(supervised)", vals: [0.73, 0.67], col: C.dim },
        { name: "GPT-3\n0-shot", vals: [0.87, 0.83], col: C.blue },
        { name: "GPT-3\n1-shot", vals: [0.90, 0.92], col: C.teal }
      ];
      var bars = [], vals = [];
      var gx = 140, gw = 240;
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      groups.forEach(function (grp, gi) {
        var cx = gx + gi * gw;
        TX(g, cx + 55, base + 30, grp.name.split("\n")[0], { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.sub });
        TX(g, cx + 55, base + 50, grp.name.split("\n")[1], { "text-anchor": "middle", "font-size": 12, fill: C.dim });
        [0, 1].forEach(function (vi) {
          var x = cx + vi * 84;
          var b = S("rect", { x: x, y: base, width: 62, height: 0, rx: 4, fill: vi === 0 ? grp.col : C.orange, opacity: 0.9 }, g);
          bars.push({ el: b, v: grp.vals[vi], x: x });
          var v = TX(g, x + 31, base - 8, "", { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 });
          v.textContent = grp.vals[vi].toFixed(2);
          vals.push(v);
        });
      });
      TX(g, 108, base - maxH * 0.5 + 4, "0.50", { "text-anchor": "end", "font-size": 11, fill: C.dim });
      S("line", { x1: 112, y1: base - maxH * 0.5, x2: 900, y2: base - maxH * 0.5, stroke: C.line, "stroke-dasharray": "4 6", opacity: 0.6 }, g);
      var legend = TX(g, 900, 100, "left bar = recall · right bar = precision", { "text-anchor": "end", "font-size": 13, fill: C.sub });
      var cap = TX(g, 480, 486, "Zero training data, zero fine-tuning: guided prompt + 1 example wins over trained models.", { "text-anchor": "middle", "font-size": 14.5, "font-weight": 700, fill: C.teal });

      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var grow = ease(clamp((t - 0.1 - i * 0.03) / 0.4, 0, 1));
            var h = maxH * (b.v / maxV) * grow;
            b.el.setAttribute("height", h);
            b.el.setAttribute("y", base - h);
          });
          vals.forEach(function (v, i) {
            v.setAttribute("opacity", clamp((t - 0.45 - i * 0.02) / 0.15, 0, 1));
          });
          legend.setAttribute("opacity", clamp(t / 0.2, 0, 1));
          cap.setAttribute("opacity", clamp((t - 0.7) / 0.2, 0, 1));
        }
      };
    }
  );
  // ---- scene 5: distillation + headline result ----
  step(
    "Distillation: GPT-3 labels thousands of synthetic examples, a small PubMedBERT runs on private hospital data — and evidence linking hits 0.85 vs 0.35 for a trained CRF.",
    "Distilled PubMedBERT carries the skill to private data; evidence linking macro F1 0.85 vs 0.35 for a trained CRF.",
    function (g) {
      var boxes = [
        { x: 40, t1: "GPT-3 + guided prompt", t2: "labels notes" },
        { x: 280, t1: "thousands of synthetic", t2: "labeled examples" },
        { x: 520, t1: "fine-tune PubMedBERT", t2: "(small, private)" },
        { x: 760, t1: "runs on hospital", t2: "data (MIMIC)" }
      ];
      var gs = boxes.map(function (b, i) {
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: b.x, y: 88, width: 190, height: 84, rx: 10, fill: "#131a22", stroke: i === 3 ? C.teal : C.line }, gg);
        TX(gg, b.x + 95, 122, b.t1, { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: C.ink });
        TX(gg, b.x + 95, 148, b.t2, { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
        return gg;
      });
      var arrows = [240, 480, 720].map(function (x) {
        return TX(g, x + 14, 138, "→", { "font-size": 24, fill: C.dim, opacity: 0 });
      });

      var card1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 210, width: 430, height: 150, rx: 10, fill: "#131a22", stroke: C.line }, card1);
      TX(card1, 60, 242, "Sense disambiguation (CASI/MIMIC)", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(card1, 60, 274, "GPT-3 0-shot + distillation", { "font-size": 13, fill: C.sub });
      TX(card1, 60, 304, "0.90 acc / 0.76 macro F1", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(card1, 60, 336, "supervised LMC baseline: 0.71 / 0.51", { "font-size": 12.5, fill: C.dim });

      var card2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 210, width: 430, height: 150, rx: 10, fill: "#131a22", stroke: C.line }, card2);
      TX(card2, 510, 242, "Evidence linking (EBM-NLP, macro F1)", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(card2, 510, 274, "GPT-3 + resolver, 0-shot", { "font-size": 13, fill: C.sub });
      TX(card2, 510, 304, "0.85", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(card2, 620, 304, "vs  0.35", { "font-size": 22, "font-weight": 800, fill: C.red });
      TX(card2, 510, 336, "trained PubMedBERT-CRF on 4,800 abstracts", { "font-size": 12.5, fill: C.dim });

      var head = TX(g, 480, 412, "One format-matched example beats thousands of labels.", { "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: C.ink });
      var head2 = TX(g, 480, 444, "Guided prompting + distillation: few-shot LLMs as clinical extractors.", { "text-anchor": "middle", "font-size": 14, fill: C.sub });

      return {
        update: function (t) {
          gs.forEach(function (c, i) { c.setAttribute("opacity", clamp((t - i * 0.08) / 0.15, 0, 1)); });
          arrows.forEach(function (a, i) { a.setAttribute("opacity", clamp((t - 0.12 - i * 0.08) / 0.15, 0, 1)); });
          card1.setAttribute("opacity", clamp((t - 0.35) / 0.2, 0, 1));
          card2.setAttribute("opacity", clamp((t - 0.5) / 0.2, 0, 1));
          head.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          head2.setAttribute("opacity", clamp((t - 0.82) / 0.15, 0, 1));
        }
      };
    }
  );

  // ---- mount ----
  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    el.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    el.appendChild(wrap);
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    wrap.appendChild(svg);

    var idx = 0, t0 = 0, playing = true, raf = 0, cur = null;
    var params = new URLSearchParams(location.search);
    var stepParam = parseInt(params.get("step"), 10);
    if (stepParam >= 1 && stepParam <= STEPS.length) idx = stepParam - 1;

    var titleTx = TX(svg, 40, 54, "", { "font-size": 26, "font-weight": 800 });
    S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.sub });
    var sceneG = S("g", {}, svg);

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:13px;";
      b.onclick = fn;
      bar.appendChild(b);
      return b;
    }
    btn("◀ Prev", function () { idx = (idx - 1 + STEPS.length) % STEPS.length; show(); });
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; t0 = performance.now(); });
    btn("Next ▶", function () { idx = (idx + 1) % STEPS.length; show(); });

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show() {
      sceneG.innerHTML = "";
      titleTx.textContent = TITLE;
      var s = STEPS[idx];
      footerTx.textContent = s.footer;
      cur = s.build(sceneG);
      if (reduced) { cur.update(1); playing = false; playBtn.textContent = "Play"; }
      else cur.update(0);
      t0 = performance.now();
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (playing && cur) {
        var t = (now - t0) / DUR;
        if (t >= 1) {
          cur.update(1);
          if (now - t0 > DUR + HOLD) { idx = (idx + 1) % STEPS.length; show(); }
        } else cur.update(t);
      }
    }
    wrap.appendChild(bar);
    show();
    if (!reduced) raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();