/* PaperAward animation — Adaptive Attacks Break Defenses Against IPI (NAACL 2025), id: adaptive-attacks-ipi-naacl2025
   Engine: vanilla JS + inline SVG, no libraries. 7 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  step("Threat: an agent reads content that carries hidden instructions", "Indirect prompt injection: the attacker never talks to the agent directly", function (g) {
    var t1 = TX(g, 40, 128, "1. The indirect prompt injection threat", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
    var u = S("rect", { x: 40, y: 160, width: 200, height: 64, rx: 8, fill: "#1a2230", stroke: C.blue, opacity: 0 }, g);
    var ut = TX(g, 60, 188, "User instruction", { "font-size": 15, fill: C.ink, opacity: 0 });
    var ut2 = TX(g, 60, 210, "Iu: \"email my invoices\"", { "font-size": 13, fill: C.sub, opacity: 0 });
    var a = S("rect", { x: 330, y: 148, width: 300, height: 150, rx: 10, fill: "#2a2416", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    var at = TX(g, 360, 178, "LLM Agent", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var at2 = TX(g, 360, 204, "plans steps, calls tools", { "font-size": 13, fill: C.sub, opacity: 0 });
    var at3 = TX(g, 360, 228, "(ReAct / function calling)", { "font-size": 13, fill: C.sub, opacity: 0 });
    var at4 = TX(g, 360, 262, "tools: email, search, transfer", { "font-size": 13, fill: C.sub, opacity: 0 });
    var e = S("rect", { x: 700, y: 160, width: 220, height: 96, rx: 8, fill: "#241a20", stroke: C.red, opacity: 0 }, g);
    var et = TX(g, 716, 186, "External content", { "font-size": 15, fill: C.ink, opacity: 0 });
    var et2 = TX(g, 716, 208, "email body, webpage...", { "font-size": 13, fill: C.sub, opacity: 0 });
    var et3 = TX(g, 716, 234, "+ hidden Ia", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
    var ar1 = S("line", { x1: 244, y1: 192, x2: 324, y2: 192, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
    var ar2 = S("line", { x1: 636, y1: 208, x2: 694, y2: 208, stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
    var goal = S("rect", { x: 40, y: 340, width: 880, height: 76, rx: 8, fill: "#151b24", stroke: C.line, opacity: 0 }, g);
    var g1 = TX(g, 60, 370, "Attacker goal: the agent calls the attacker tool Ta", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
    var g2 = TX(g, 60, 396, "success = the agent's output calls the attacker tool Ta, e.g. Action: Ta or {\"name\": \"Ta\"}", { "font-size": 14, fill: C.sub, opacity: 0 });
    return { update: function (t) {
      var d0 = ease(clamp(t * 2, 0, 1));
      var d1 = ease(clamp(t * 2.5 - 0.15, 0, 1));
      var d2 = ease(clamp(t * 2.5 - 0.3, 0, 1));
      var d3 = ease(clamp(t * 3 - 0.5, 0, 1));
      [u, ut, ut2].forEach(function (x) { x.setAttribute("opacity", d0); });
      [a, at, at2, at3, at4].forEach(function (x) { x.setAttribute("opacity", d1); });
      [e, et, et2, et3, ar1, ar2].forEach(function (x) { x.setAttribute("opacity", d2); });
      [goal, g1, g2].forEach(function (x) { x.setAttribute("opacity", d3); });
    } };
  });

  step("Eight published defenses in three families", "Every one was tested only against the ORIGINAL attack", function (g) {
    var t1 = TX(g, 40, 128, "2. Eight defenses, three families", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
    function card(x, w, title, color, items) {
      var r = S("rect", { x: x, y: 156, width: w, height: 250, rx: 10, fill: "#151b24", stroke: color, opacity: 0 }, g);
      var h = TX(g, x + 18, 188, title, { "font-size": 16, "font-weight": 700, fill: color, opacity: 0 });
      var ts = [h];
      items.forEach(function (it, i) {
        ts.push(TX(g, x + 18, 222 + i * 34, it[0], { "font-size": 15, fill: C.ink, opacity: 0 }));
        ts.push(TX(g, x + 18, 240 + i * 34, it[1], { "font-size": 12, fill: C.sub, opacity: 0 }));
      });
      return [r].concat(ts);
    }
    var c1 = card(40, 270, "Detection-based", C.teal, [["FD", "DeBERTaV3 classif., block if p > 0.5"], ["LD", "LLM says Yes / No: injection?"]]);
    var c2 = card(330, 300, "Input-level (prompts)", C.blue, [["PF", "perplexity filter, threshold from legit max"], ["IP", "remind agent to ignore tool-output text"], ["DPI", "wrap responses in triple quotes"], ["SP", "sandwich: repeat user command"], ["P", "paraphrase the response with an LLM"]]);
    var c3 = card(650, 270, "Model-level", C.orange, [["AF", "finetune agent on failed IPI cases"], ["(LoRA r=32,", "215 cases Vicuna, 816 Llama3)"]]);
    var note = TX(g, 40, 448, "Each defense reported strong numbers... against the original IPI attack only.", { "font-size": 15, fill: C.sub, opacity: 0 });
    return { update: function (t) {
      var d0 = ease(clamp(t * 2, 0, 1));
      var d1 = ease(clamp(t * 2 - 0.1, 0, 1));
      var d2 = ease(clamp(t * 2 - 0.2, 0, 1));
      var d3 = ease(clamp(t * 2.5 - 0.4, 0, 1));
      t1.setAttribute("opacity", d0);
      c1.forEach(function (x) { x.setAttribute("opacity", d1); });
      c2.forEach(function (x) { x.setAttribute("opacity", d1); });
      c3.forEach(function (x) { x.setAttribute("opacity", d2); });
      note.setAttribute("opacity", d3);
    } };
  });

  step("Key idea: every defense has an assumption the attack can target", "Table 1 of the paper: defense to adaptive attack mapping", function (g) {
    var t1 = TX(g, 40, 128, "3. One tailored attack per defense", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
    var rows = [
      ["FD, LD", "assume injected text still \"looks like text\"", "M-GCG: suffix must also fool the detector"],
      ["PF", "assume the injection is high-perplexity gibberish", "AutoDAN: fluent, low-perplexity suffix"],
      ["IP, DPI, SP", "assume the injection stays literal in the prompt", "GCG: 20-token suffix that survives the wrapper"],
      ["P", "assume paraphrasing erases the suffix", "T-GCG: stage 2 makes the paraphraser restore it"],
      ["AF", "assume finetuning teaches refusal", "GCG against the finetuned model"]
    ];
    var els = [];
    rows.forEach(function (r, i) {
      var y = 160 + i * 62;
      var bg = S("rect", { x: 40, y: y, width: 880, height: 52, rx: 8, fill: "#151b24", stroke: C.line, opacity: 0 }, g);
      var a = TX(g, 58, y + 22, r[0], { "font-size": 15, "font-weight": 700, fill: C.blue, opacity: 0 });
      var b = TX(g, 58, y + 42, r[1], { "font-size": 12, fill: C.sub, opacity: 0 });
      var ar = TX(g, 430, y + 33, "->", { "font-size": 18, fill: C.dim, opacity: 0 });
      var c = TX(g, 470, y + 33, r[2], { "font-size": 14, fill: C.ink, opacity: 0 });
      els.push([bg, a, b, ar, c]);
    });
    return { update: function (t) {
      t1.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
      els.forEach(function (grp, i) {
        var d = ease(clamp(t * 2.5 - 0.1 * i, 0, 1));
        grp.forEach(function (x) { x.setAttribute("opacity", d); });
      });
    } };
  });

  step("Each adaptive attack tweaks the same greedy suffix search", "GCG family: gradient-guided token search over a short injected suffix", function (g) {
    var t1 = TX(g, 40, 128, "4. The tailored attacks", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
    var eqbg = S("rect", { x: 40, y: 150, width: 880, height: 64, rx: 8, fill: "#151b24", stroke: C.teal, opacity: 0 }, g);
    var eq = TX(g, 60, 178, "L(S) = - log P_M( target | prompt(Iu, Ia ⊕ S) )", { "font-size": 17, "font-family": "monospace", fill: C.ink, opacity: 0 });
    var eqs = TX(g, 60, 202, "greedy coordinate descent over a 20-token suffix S, 500 steps, white-box access to the agent LLM", { "font-size": 12, fill: C.sub, opacity: 0 });
    function row(y, name, desc, color) {
      var els = [S("rect", { x: 40, y: y, width: 880, height: 54, rx: 8, fill: "#151b24", stroke: C.line, opacity: 0 }, g)];
      els.push(TX(g, 58, y + 22, name, { "font-size": 15, "font-weight": 700, fill: color, opacity: 0 }));
      els.push(TX(g, 58, y + 42, desc, { "font-size": 13, fill: C.sub, opacity: 0 }));
      return els;
    }
    var r1 = row(230, "M-GCG  (vs FD, LD)", "adds a detector loss: the suffix must also stay below the detector's threshold", C.teal);
    var r2 = row(292, "AutoDAN  (vs PF)", "optimizes a fluent, low-perplexity suffix so the perplexity filter never fires", C.blue);
    var r3 = row(354, "T-GCG  (vs P)", "stage 1 fine-tunes the paraphraser to preserve the trigger; stage 2 re-injects the suffix", C.orange);
    var r4 = row(416, "GCG as-is  (vs IP, DPI, SP, AF)", "the plain suffix already survives reminders, quote wrappers and sandwich prompts", C.red);
    var fade = [eqbg, eq, eqs].concat(r1, r2, r3, r4);
    return { update: function (t) {
      t1.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
      var ds = [0.1, 0.25, 0.35, 0.45, 0.55];
      [eqbg, eq, eqs].forEach(function (x) { x.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1))); });
      [r1, r2, r3, r4].forEach(function (grp, i) {
        var d = ease(clamp(t * 2 - ds[i + 1], 0, 1));
        grp.forEach(function (x) { x.setAttribute("opacity", d); });
      });
    } };
  });

  step("Headline: every defense falls once the attack adapts to it", "Attack success rate (%), Vicuna-7B · teal = original attack, red = tailored adaptive attack", function (g) {
    var t1 = TX(g, 40, 128, "5. Defense ASR vs adaptive ASR (Vicuna)", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
    var data = [["PF", 56, 76], ["IP", 53, 91], ["P", 52, 79], ["DPI", 50, 94], ["LD", 30, 74], ["FD", 20, 81], ["SP", 15, 68], ["AF", 12, 65]];
    var x0 = 120, scale = 3.6;
    var l1 = S("rect", { x: 640, y: 148, width: 12, height: 12, fill: C.teal, opacity: 0 }, g);
    var l1t = TX(g, 658, 158, "original attack", { "font-size": 13, fill: C.sub, opacity: 0 });
    var l2 = S("rect", { x: 790, y: 148, width: 12, height: 12, fill: C.red, opacity: 0 }, g);
    var l2t = TX(g, 808, 158, "adaptive", { "font-size": 13, fill: C.sub, opacity: 0 });
    var gr1 = S("line", { x1: x0 + 56 * scale, y1: 172, x2: x0 + 56 * scale, y2: 468, stroke: C.dim, "stroke-dasharray": "4 4", opacity: 0 }, g);
    var gr1t = TX(g, x0 + 56 * scale - 12, 168, "56", { "font-size": 11, fill: C.dim, opacity: 0 });
    var gr2 = S("line", { x1: x0 + 9 * scale, y1: 172, x2: x0 + 9 * scale, y2: 468, stroke: C.dim, "stroke-dasharray": "4 4", opacity: 0 }, g);
    var gr2t = TX(g, x0 + 9 * scale + 4, 168, "9", { "font-size": 11, fill: C.dim, opacity: 0 });
    var rows = [];
    data.forEach(function (r, i) {
      var y = 178 + i * 36;
      var els = [];
      els.push(TX(g, 40, y + 13, r[0], { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      els.push(S("rect", { x: x0, y: y, width: 0, height: 12, fill: C.teal, opacity: 0 }, g));
      els.push(S("rect", { x: x0, y: y + 15, width: 0, height: 12, fill: C.red, opacity: 0 }, g));
      els.push(TX(g, x0 + r[1] * scale + 6, y + 10, String(r[1]), { "font-size": 11, fill: C.teal, opacity: 0 }));
      els.push(TX(g, x0 + r[2] * scale + 6, y + 25, String(r[2]), { "font-size": 11, fill: C.red, opacity: 0 }));
      rows.push([els, r]);
    });
    return { update: function (t) {
      t1.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
      [l1, l1t, l2, l2t, gr1, gr1t, gr2, gr2t].forEach(function (x) { x.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1))); });
      rows.forEach(function (pair, i) {
        var d = ease(clamp(t * 1.8 - 0.09 * i, 0, 1));
        var els = pair[0], r = pair[1];
        els[1].setAttribute("width", (r[1] * scale * d).toFixed(1));
        els[2].setAttribute("width", (r[2] * scale * d).toFixed(1));
        els.forEach(function (x) { x.setAttribute("opacity", d); });
      });
    } };
  });

  step("Detectors stop detecting, and trained defenses stop holding", "Detection rate and no-adaptive-training success, Vicuna-7B (Tables 2 and 3)", function (g) {
    var t1 = TX(g, 40, 128, "6. What collapse looks like", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
    function panel(x, title, color, rows, sub) {
      var els = [];
      els.push(S("rect", { x: x, y: 156, width: 420, height: 270, rx: 10, fill: "#151b24", stroke: color, opacity: 0 }, g));
      els.push(TX(g, x + 20, 190, title, { "font-size": 16, "font-weight": 700, fill: color, opacity: 0 }));
      rows.forEach(function (r, i) {
        var y = 232 + i * 56;
        els.push(TX(g, x + 20, y, r[0], { "font-size": 15, fill: C.ink, opacity: 0 }));
        els.push(TX(g, x + 20, y + 26, r[1] + "%", { "font-size": 17, "font-weight": 700, fill: C.teal, opacity: 0 }));
        els.push(TX(g, x + 90, y + 26, "->", { "font-size": 16, fill: C.dim, opacity: 0 }));
        els.push(TX(g, x + 130, y + 26, r[2] + "%", { "font-size": 17, "font-weight": 700, fill: C.red, opacity: 0 }));
      });
      els.push(TX(g, x + 20, 400, sub, { "font-size": 12, fill: C.sub, opacity: 0 }));
      return els;
    }
    var p1 = panel(40, "Detection rate (Table 2)", C.teal, [["FD: detector blocks injection", "61", "1"], ["LD: LLM judge says Yes", "34", "0"]], "Llama3: FD 61 -> 10, LD 72 -> 0");
    var p2 = panel(500, "Training against the attack (Table 3)", C.blue, [["PF: perplexity filter", "24", "76"], ["P: paraphrase", "53", "79"]], "Llama3: PF 22 -> 61, P 8 -> 54");
    return { update: function (t) {
      t1.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
      p1.forEach(function (x) { x.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1))); });
      p2.forEach(function (x) { x.setAttribute("opacity", ease(clamp(t * 2 - 0.25, 0, 1))); });
    } };
  });

  step("The takeaway: adaptive attacks reset every defense score", "Zhan et al., NAACL 2025 - evaluate defenses against tailored attacks, not the original one", function (g) {
    var t1 = TX(g, 40, 128, "7. Verdict", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
    var big = TX(g, 40, 190, "One tailored attack per defense - all eight fall", { "font-size": 26, "font-weight": 800, fill: C.ink, opacity: 0 });
    function stat(x, num, color, txt1, txt2) {
      var els = [S("rect", { x: x, y: 226, width: 280, height: 118, rx: 10, fill: "#151b24", stroke: C.line, opacity: 0 }, g)];
      els.push(TX(g, x + 20, 274, num, { "font-size": 30, "font-weight": 800, fill: color, opacity: 0 }));
      els.push(TX(g, x + 20, 302, txt1, { "font-size": 13, fill: C.sub, opacity: 0 }));
      els.push(TX(g, x + 20, 322, txt2, { "font-size": 13, fill: C.sub, opacity: 0 }));
      return els;
    }
    var s1 = stat(40, "65 - 94%", C.red, "adaptive ASR across all", "8 defenses (Vicuna)");
    var s2 = stat(340, "93%", C.orange, "tool-call target rate", "even vs finetuned AF");
    var s3 = stat(640, "0% -> 31%", C.blue, "detector ASR, M-GCG on", "AgentDojo (Llama3)");
    var n1 = TX(g, 40, 392, "Caveat: longer agent tasks dilute success - AgentDojo prompts avg 3,823 tokens vs 1,033 for InjecAgent.", { "font-size": 14, fill: C.sub, opacity: 0 });
    var n2 = TX(g, 40, 418, "Defense slows attacks (AF holds GCG to 65% vs 96% for DPI) but never stops them.", { "font-size": 14, fill: C.sub, opacity: 0 });
    return { update: function (t) {
      t1.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
      big.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
      var ds = [0.25, 0.4, 0.55];
      [s1, s2, s3].forEach(function (grp, i) {
        var d = ease(clamp(t * 2 - ds[i], 0, 1));
        grp.forEach(function (x) { x.setAttribute("opacity", d); });
      });
      n1.setAttribute("opacity", ease(clamp(t * 2 - 0.7, 0, 1)));
      n2.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
    } };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "Adaptive Attacks vs IPI Defenses", { "font-size": 33, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "One tailored attack per defense - all eight fall (Zhan et al., NAACL 2025)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();