/* Instruction tuning (SFT) — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-instruction-tuning.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — the masked sequence ---------- */
  step("Scene 1 — one sequence, two jobs: the prompt conditions the model, only the response pays loss.",
    "Instruction tuning = the pretraining loss with a 0/1 mask over the sequence.",
    function (g) {
      TX(g, 60, 140, "EXAMPLE:  \"Translate 'dog' to French:\"  →  \"chien\"", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var toks = ["BOS", "Translate", "'dog'", "to", "French:", "chien", "<eos>"];
      var resp = [5, 6];
      var chips = [], ctexts = [], masks = [], tags = [], i;
      for (i = 0; i < toks.length; i++) {
        var x = 78 + i * 118;
        var isR = resp.indexOf(i) >= 0;
        chips.push(S("rect", {
          x: x, y: 176, width: 106, height: 50, rx: 8,
          fill: isR ? "#123c31" : "#1a222c", stroke: isR ? C.teal : C.grey, "stroke-width": 1.5, opacity: 0
        }, g));
        ctexts.push(TX(g, x + 53, 207, toks[i], {
          "font-size": 14, "text-anchor": "middle", fill: isR ? C.teal : C.sub, "font-family": MONO, opacity: 0
        }));
        masks.push(TX(g, x + 53, 262, isR ? "mask 1" : "mask 0", {
          "font-size": 14, "text-anchor": "middle", fill: isR ? C.teal : C.dim, opacity: 0
        }));
        tags.push(TX(g, x + 53, 290, isR ? "pays loss" : "masked", {
          "font-size": 13, "text-anchor": "middle", fill: isR ? C.orange : C.dim, opacity: 0
        }));
      }
      var note = TX(g, 480, 350, "same forward pass over all 7 tokens — the mask decides which pay", {
        "font-size": 16, "text-anchor": "middle", fill: C.sub, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "tokens in sequence" },
        { x: 480, c: C.dim, label: "prompt tokens (mask 0)" },
        { x: 780, c: C.teal, label: "response tokens (mask 1)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) {
            var op = clamp((t - 0.04 - 0.07 * i) * 8, 0, 1);
            chips[i].setAttribute("opacity", op);
            ctexts[i].setAttribute("opacity", op);
          }
          var m = clamp((t - 0.5) * 5, 0, 1);
          for (var j = 0; j < masks.length; j++) masks[j].setAttribute("opacity", m);
          for (var k = 0; k < tags.length; k++) tags[k].setAttribute("opacity", m);
          note.setAttribute("opacity", clamp((t - 0.75) * 6, 0, 1));
          counters.set(["7", "5", "2"]);
        }
      };
    });

  /* ---------- scene 2 — the toy loss, computed ---------- */
  step("Scene 2 — the loss is just softmax cross-entropy on the two response tokens; the prompt adds nothing.",
    "L = -ln p(chien) - ln p(<eos>) = 0.5460 + 0.0535 = 0.5995 over 2 tokens.",
    function (g) {
      TX(g, 80, 146, "TOKEN 1  «chien» — logits over the vocab", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var vocab = [["chien", 2.0, 0.5793], ["chat", 1.0, 0.2131], ["dog", 0.5, 0.1292], ["cat", 0.0, 0.0784]];
      var bars = [], i;
      for (i = 0; i < vocab.length; i++) {
        var y = 176 + i * 34;
        var col = i === 0 ? C.teal : C.grey;
        TX(g, 80, y + 16, vocab[i][0], { "font-size": 15, "font-family": MONO, fill: i === 0 ? C.teal : C.sub });
        bars.push(S("rect", { x: 200, y: y, width: 0, height: 20, rx: 4, fill: col, opacity: i === 0 ? 1 : 0.7 }, g));
        TX(g, 560, y + 16, "z = " + vocab[i][1].toFixed(1), { "font-size": 14, "font-family": MONO, fill: C.dim });
        TX(g, 700, y + 16, "p = " + vocab[i][2].toFixed(4), { "font-size": 14, "font-family": MONO, fill: i === 0 ? C.teal : C.dim });
      }
      var l1 = TX(g, 80, 330, "-ln p(chien) = -ln 0.5793 = 0.5460", { "font-size": 16, "font-family": MONO, fill: C.orange, opacity: 0 });
      var t2 = TX(g, 80, 362, "TOKEN 2  «<eos>»   p = 0.9479  →  loss 0.0535", { "font-size": 16, "font-family": MONO, fill: C.ink, opacity: 0 });
      var tot = TX(g, 80, 396, "L_SFT = 0.5460 + 0.0535 = 0.5995   →   0.2997 per response token", {
        "font-size": 16, "font-family": MONO, "font-weight": 700, fill: C.teal, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.teal, label: "p(chien) after softmax" },
        { x: 480, c: C.orange, label: "SFT loss (2 tokens)" },
        { x: 780, c: C.blue, label: "loss per response token" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var w = 340 * vocab[i][2] * ease(clamp(t * 2.2 - 0.1 * i, 0, 1));
            bars[i].setAttribute("width", w.toFixed(1));
          }
          l1.setAttribute("opacity", clamp((t - 0.45) * 6, 0, 1));
          t2.setAttribute("opacity", clamp((t - 0.62) * 6, 0, 1));
          tot.setAttribute("opacity", clamp((t - 0.78) * 6, 0, 1));
          counters.set(["0.5793", "0.5995", "0.2997"]);
        }
      };
    });

  /* ---------- scene 3 — the task mixture buys zero-shot ---------- */
  step("Scene 3 — FLAN's trick: train on many task formats at once, and held-out tasks start working zero-shot.",
    "The mixture teaches the instruction-following format, not the answers to specific tasks.",
    function (g) {
      TX(g, 60, 130, "TRAINING TASKS (a slice of the mixture)", { "font-size": 15, "font-weight": 700, fill: C.dim });
      var tasks = ["translate", "QA", "sentiment", "NLI", "summarize", "math", "NER", "coref"];
      var chips = [], ctexts = [], i;
      for (i = 0; i < tasks.length; i++) {
        chips.push(S("rect", {
          x: 60 + i * 108, y: 142, width: 100, height: 36, rx: 8,
          fill: "#1a222c", stroke: C.grey, opacity: 0
        }, g));
        ctexts.push(TX(g, 110 + i * 108, 165, tasks[i], {
          "font-size": 13, "text-anchor": "middle", fill: C.sub, "font-family": MONO, opacity: 0
        }));
      }
      var mix = S("g", { opacity: 0 }, g);
      S("line", { x1: 480, y1: 182, x2: 480, y2: 212, stroke: C.sub, "stroke-width": 2 }, mix);
      S("polygon", { points: "474,210 486,210 480,220", fill: C.sub }, mix);
      S("rect", { x: 60, y: 222, width: 840, height: 44, rx: 10, fill: "#123c31", stroke: C.teal, "stroke-width": 1.5 }, mix);
      TX(mix, 480, 250, "TASK MIXTURE — 1000+ formats sharing one prompt/response template", {
        "font-size": 16, "text-anchor": "middle", "font-weight": 700, fill: C.teal
      });
      var model = S("g", { opacity: 0 }, g);
      S("line", { x1: 480, y1: 270, x2: 480, y2: 296, stroke: C.sub, "stroke-width": 2 }, model);
      S("polygon", { points: "474,294 486,294 480,304", fill: C.sub }, model);
      S("rect", { x: 330, y: 306, width: 300, height: 56, rx: 10, fill: "#16233a", stroke: C.blue, "stroke-width": 1.5 }, model);
      TX(model, 480, 340, "ONE LM  (weights + mask)", {
        "font-size": 16, "text-anchor": "middle", "font-weight": 700, fill: C.blue
      });
      var res = S("g", { opacity: 0 }, g);
      S("line", { x1: 480, y1: 366, x2: 480, y2: 380, stroke: C.sub, "stroke-width": 2 }, res);
      TX(res, 480, 400, "held-out task it never trained on  →  obeys, zero-shot", {
        "font-size": 16, "text-anchor": "middle", "font-weight": 700, fill: C.orange
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.sub, label: "task formats shown" },
        { x: 480, c: C.blue, label: "models trained" },
        { x: 780, c: C.orange, label: "held-out behavior" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) {
            var op = clamp((t - 0.03 - 0.05 * i) * 9, 0, 1);
            chips[i].setAttribute("opacity", op);
            ctexts[i].setAttribute("opacity", op);
          }
          mix.setAttribute("opacity", clamp((t - 0.42) * 6, 0, 1));
          model.setAttribute("opacity", clamp((t - 0.6) * 6, 0, 1));
          res.setAttribute("opacity", clamp((t - 0.78) * 6, 0, 1));
          counters.set(["8", "1", "zero-shot"]);
        }
      };
    });

  /* ---------- scene 4 — where SFT sits ---------- */
  step("Scene 4 — the same network through three stages; only the data and the loss scope change.",
    "Pretraining learns language, SFT learns the assistant format, RLHF learns preferences.",
    function (g) {
      var G1 = S("g", { opacity: 0 }, g), G2 = S("g", { opacity: 0 }, g), G3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 160, width: 260, height: 170, rx: 10, fill: "#10151b", stroke: C.line }, G1);
      TX(G1, 80, 192, "1 · PRETRAIN", { "font-size": 17, "font-weight": 700, fill: C.blue });
      TX(G1, 80, 218, "raw web text", { "font-size": 14, fill: C.sub });
      var b1 = S("rect", { x: 80, y: 258, width: 0, height: 14, rx: 4, fill: C.blue }, G1);
      TX(G1, 190, 300, "loss on every token", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 350, y: 160, width: 260, height: 170, rx: 10, fill: "#10151b", stroke: C.line }, G2);
      TX(G2, 370, 192, "2 · SFT", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(G2, 370, 218, "instruction-response demos", { "font-size": 14, fill: C.sub });
      var b2 = S("rect", { x: 480, y: 258, width: 0, height: 14, rx: 4, fill: C.teal }, G2);
      TX(G2, 480, 300, "loss: response tokens only", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 640, y: 160, width: 260, height: 170, rx: 10, fill: "#10151b", stroke: C.line }, G3);
      TX(G3, 660, 192, "3 · RLHF", { "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(G3, 660, 218, "human comparisons", { "font-size": 14, fill: C.sub });
      TX(G3, 770, 278, "A  ≻  B", { "font-size": 24, "text-anchor": "middle", "font-weight": 700, fill: C.orange });
      TX(G3, 770, 306, "no token loss — preferences", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var arr = S("g", { opacity: 0 }, g);
      S("line", { x1: 322, y1: 245, x2: 340, y2: 245, stroke: C.sub, "stroke-width": 2 }, arr);
      S("polygon", { points: "340,239 350,245 340,251", fill: C.sub }, arr);
      S("line", { x1: 612, y1: 245, x2: 630, y2: 245, stroke: C.sub, "stroke-width": 2 }, arr);
      S("polygon", { points: "630,239 640,245 630,251", fill: C.sub }, arr);
      var note = TX(g, 480, 372, "one network, three datasets — each stage only narrows the loss", {
        "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0
      });
      var counters = makeCounters(g, [
        { x: 180, c: C.blue, label: "stage 1 loss scope", fs: 28 },
        { x: 480, c: C.teal, label: "stage 2 loss scope", fs: 28 },
        { x: 780, c: C.orange, label: "stage 3 signal", fs: 28 }
      ]);
      return {
        update: function (t) {
          G1.setAttribute("opacity", clamp((t - 0.04) * 5, 0, 1));
          G2.setAttribute("opacity", clamp((t - 0.3) * 5, 0, 1));
          G3.setAttribute("opacity", clamp((t - 0.56) * 5, 0, 1));
          b1.setAttribute("width", (220 * ease(clamp(t * 2, 0, 1))).toFixed(1));
          b2.setAttribute("width", (110 * ease(clamp(t * 2 - 0.5, 0, 1))).toFixed(1));
          arr.setAttribute("opacity", clamp((t - 0.7) * 6, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.82) * 6, 0, 1));
          counters.set(["all tokens", "response only", "preferences"]);
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Instruction tuning: teach the format", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same next-token loss, masked to the answer — show it the format, it obeys new instructions.", { "font-size": 17, fill: C.sub });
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