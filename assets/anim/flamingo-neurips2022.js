/* Flamingo: a Visual Language Model for Few-Shot Learning (NeurIPS 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/flamingo-neurips2022.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ============ scene 1 — the few-shot interleaved prompt ============ */
  step("The whole task is a prompt: a few image–question–answer demos, then the real question.",
    "At most 32 demos per benchmark · fine-tuned systems saw thousands of labelled examples",
    function (g) {
      TX(g, 40, 130, "A Flamingo prompt for VQAv2-style answering:", { "font-size": 16, fill: C.ink });
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "flaM1", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      var rnd = mulberry32(7);
      function imgTile(x, y, s, tone) {
        S("rect", { x: x, y: y, width: s, height: s, rx: 4, fill: "#182029", stroke: tone, "stroke-width": 1.5 }, g);
        var i;
        for (i = 0; i < 5; i++) {
          S("circle", {
            cx: x + 6 + rnd() * (s - 12), cy: y + 6 + rnd() * (s - 12),
            r: 2 + rnd() * 2.5, fill: tone, opacity: 0.75
          }, g);
        }
      }
      var rows = [
        { q: "how many animals?", a: "2", demo: true },
        { q: "is this indoors?", a: "yes", demo: true },
        { q: "what colour is the car?", a: "red", demo: true }
      ];
      var rowEls = [], i, r, y;
      for (i = 0; i < rows.length; i++) {
        r = rows[i]; y = 150 + i * 52;
        var row = S("g", { opacity: 0 }, g);
        imgTile(56, y, 36, C.blue);
        TX(row, 104, y + 16, "Q: " + r.q, { fill: C.sub });
        TX(row, 104, y + 36, "A: " + r.a, { fill: C.teal });
        TX(row, 330, y + 26, "demo " + (i + 1), { "font-size": 13, fill: C.dim });
        rowEls.push(row);
      }
      /* the real question appears after the demos */
      var testY = 150 + 3 * 52 + 10;
      S("line", { x1: 48, y1: testY - 14, x2: 360, y2: testY - 14, stroke: C.line, "stroke-width": 1 }, g);
      var test = S("g", { opacity: 0 }, g);
      imgTile(56, testY, 36, C.orange);
      TX(test, 104, testY + 16, "Q: what is the person holding?", { fill: C.ink, "font-weight": 700 });
      var ansTx = TX(test, 104, testY + 36, "A: …", { fill: C.teal, "font-weight": 700 });
      TX(test, 330, testY + 26, "test", { "font-size": 13, fill: C.dim });
      /* right side: what a fine-tuned pipeline needed instead */
      var panel = S("g", null, g);
      S("rect", { x: 430, y: 150, width: 490, height: 210, rx: 10, fill: "#131a22", stroke: C.line }, panel);
      TX(panel, 454, 184, "The old way (for comparison)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var cmp = [
        "Collect thousands of labelled examples per task",
        "Fine-tune every weight of a big multimodal model",
        "One checkpoint per benchmark — no reuse"
      ];
      var cmpEls = [], j;
      for (j = 0; j < cmp.length; j++) {
        cmpEls.push(TX(panel, 454, 224 + j * 34, "✗  " + cmp[j], { fill: C.sub }));
      }
      cmpEls.push(TX(panel, 454, 340, "Flamingo instead: 0–32 demos, change nothing.", { fill: C.teal, "font-weight": 700 }));
      return {
        update: function (t) {
          var p = t * 1.4;
          var i2, ap = 0;
          for (i2 = 0; i2 < rowEls.length; i2++) {
            rowEls[i2].setAttribute("opacity", clamp((p - i2 * 0.55) * 3, 0, 1));
          }
          ap = clamp((p - 2.4) * 2, 0, 1);
          test.setAttribute("opacity", ap);
          var words = ["…", "a ra", "a rack", "a rack of clubs"];
          ansTx.textContent = "A: " + words[clamp(Math.floor((t - 0.75) * 8), 0, 3)];
          panel.setAttribute("opacity", clamp(t * 2 - 0.4, 0, 1) * 0.95);
        }
      };
    });

  /* ============ scene 2 — two frozen giants and a trainable bridge ============ */
  step("Both giants stay frozen; only a small trainable bridge is new.",
    "Flamingo-80B: Chinchilla-70B + NFNet-F6 · ~90% of weights frozen · 1536 TPUv4 chips × 15 days",
    function (g) {
      TX(g, 40, 130, "Architecture at a glance — everything grey is frozen:", { "font-size": 16, fill: C.ink });
      /* left: vision encoder */
      S("rect", { x: 40, y: 160, width: 250, height: 150, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 192, "NFNet-F6", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 216, "vision encoder", { fill: C.sub });
      TX(g, 60, 246, "❄ frozen", { fill: C.blue, "font-weight": 700 });
      TX(g, 60, 272, "images or 1 FPS video frames", { "font-size": 13, fill: C.dim });
      /* middle: bridge (trainable) */
      var bridge = S("rect", { x: 350, y: 160, width: 260, height: 150, rx: 10, fill: "#16231f", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 370, 192, "The bridge", { "font-size": 18, fill: C.teal, "font-weight": 700 });
      TX(g, 370, 216, "Perceiver Resampler +", { fill: C.sub });
      TX(g, 370, 236, "gated cross-attn layers", { fill: C.sub });
      TX(g, 370, 266, "● trainable", { fill: C.teal, "font-weight": 700 });
      TX(g, 370, 290, "only ~10% of parameters", { "font-size": 13, fill: C.dim });
      /* right: LM */
      S("rect", { x: 670, y: 160, width: 250, height: 150, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 690, 192, "Chinchilla", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 690, 216, "70B language model", { fill: C.sub });
      TX(g, 690, 246, "❄ frozen", { fill: C.blue, "font-weight": 700 });
      TX(g, 690, 272, "text in → text out", { "font-size": 13, fill: C.dim });
      /* arrows */
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "flaM2", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      S("line", { x1: 292, y1: 235, x2: 346, y2: 235, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#flaM2)" }, g);
      S("line", { x1: 612, y1: 235, x2: 666, y2: 235, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#flaM2)" }, g);
      /* flowing tokens: frames -> 64 tokens -> LM (below the boxes) */
      var toks = [], i;
      for (i = 0; i < 6; i++) {
        toks.push(S("rect", { x: 0, y: 326, width: 12, height: 12, rx: 3, fill: C.orange, opacity: 0 }, g));
      }
      /* why freeze? mini ablation strip */
      TX(g, 40, 366, "Why frozen? Table 3 ablation (3.2B model, overall score):", { "font-size": 15, fill: C.sub });
      var bars = [
        { label: "frozen LM (Flamingo)", v: 70.7, c: C.teal },
        { label: "LM fine-tuned", v: 62.7, c: C.orange },
        { label: "LM trained from scratch", v: 57.8, c: C.red }
      ];
      var barEls = [], valEls = [], j, bx = 40;
      for (j = 0; j < bars.length; j++) {
        bx = 40 + j * 300;
        TX(g, bx, 392, bars[j].label, { "font-size": 14, fill: C.sub });
        barEls.push(S("rect", { x: bx, y: 398, width: 0, height: 10, rx: 3, fill: bars[j].c }, g));
        valEls.push(TX(g, bx, 408, "", { "font-size": 14, fill: bars[j].c, "font-weight": 700, opacity: 0 }));
      }
      return {
        update: function (t) {
          var i2;
          for (i2 = 0; i2 < toks.length; i2++) {
            var ph = (t * 1.2 + i2 / 6) % 1;
            toks[i2].setAttribute("x", 90 + ph * 740);
            toks[i2].setAttribute("opacity", Math.sin(ph * Math.PI) * 0.9);
          }
          bridge.setAttribute("stroke-width", 2 + Math.sin(t * Math.PI * 2) * 0.8);
          for (i2 = 0; i2 < barEls.length; i2++) {
            var bp = ease(clamp((t - 0.35 - i2 * 0.15) * 4, 0, 1));
            var bw = bp * bars[i2].v * 2.4;
            barEls[i2].setAttribute("width", bw);
            valEls[i2].setAttribute("x", 40 + i2 * 300 + bw + 10);
            valEls[i2].setAttribute("opacity", bp);
            valEls[i2].textContent = (bars[i2].v * bp).toFixed(1);
          }
        }
      };
    });

  /* ============ scene 3 — Perceiver Resampler: any input → exactly 64 ============ */
  step("A resampler squeezes any number of visual features into exactly 64 tokens.",
    "Any image or video → exactly 64 visual tokens, whatever the encoder produced",
    function (g) {
      TX(g, 40, 130, "The encoder can emit hundreds of feature tokens — the frozen LM never sees them directly:", { "font-size": 15, fill: C.ink });
      var i, r, c;
      var left = [];
      for (r = 0; r < 6; r++) for (c = 0; c < 24; c++) {
        left.push(S("rect", { x: 40 + c * 18, y: 160 + r * 18, width: 13, height: 13, rx: 2, fill: C.blue, opacity: 0.3 }, g));
      }
      TX(g, 40, 296, "raw visual features (images and 1 FPS video frames)", { "font-size": 14, fill: C.dim });
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "flaM3", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      S("line", { x1: 482, y1: 211, x2: 520, y2: 211, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#flaM3)" }, g);
      S("rect", { x: 526, y: 148, width: 194, height: 130, rx: 10, fill: "#16231f", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 623, 180, "Perceiver Resampler", { "font-size": 15, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 623, 208, "64 learned latent queries", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 623, 228, "attend to all features —", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 623, 246, "keys/values concatenated", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 724, y1: 211, x2: 758, y2: 211, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#flaM3)" }, g);
      var right = [];
      for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
        right.push(S("rect", { x: 764 + c * 18, y: 148 + r * 18, width: 13, height: 13, rx: 2, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, 764, 310, "exactly 64 tokens —", { "font-size": 14, fill: C.dim });
      TX(g, 764, 330, "enter the frozen LM", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "visual tokens handed to the frozen LM — fixed for any input" }]);
      return {
        update: function (t) {
          var i2, ap;
          for (i2 = 0; i2 < left.length; i2++) {
            left[i2].setAttribute("opacity", 0.22 + 0.25 * (0.5 + 0.5 * Math.sin(t * 6 + i2 * 0.7)));
          }
          for (i2 = 0; i2 < right.length; i2++) {
            ap = clamp((t * 1.5 - (i2 / 64) * 0.9) * 5, 0, 1);
            right[i2].setAttribute("opacity", ap);
          }
          ctr.set([String(Math.round(64 * ease(clamp(t * 1.6 - 0.35, 0, 1))))]);
          ctr.hide(t < 0.15 ? 0 : 1);
        }
      };
    });

  /* ============ scene 4 — gated cross-attention with tanh(α) ============ */
  step("Each inserted layer ends in a tanh(α) gate that starts closed and learns to open.",
    "tanh(α) starts at 0: the frozen LM is untouched at step 0, then learns to open the gate",
    function (g) {
      var i;
      TX(g, 40, 128, "Where it plugs in:", { "font-size": 15, fill: C.ink });
      for (i = 0; i < 7; i++) {
        var ins = (i === 3);
        S("rect", { x: 40, y: 144 + i * 28, width: 168, height: 22, rx: 5, fill: ins ? "#16231f" : "#131a22", stroke: ins ? C.teal : C.line }, g);
        TX(g, 52, 160 + i * 28, ins ? "xattn-dense (new)" : "frozen LM layer", { "font-size": 12, fill: ins ? C.teal : C.sub });
      }
      TX(g, 40, 360, "80B model: inserted", { "font-size": 13, fill: C.dim });
      TX(g, 40, 378, "every 7th layer", { "font-size": 13, fill: C.dim });
      /* chain: query → xattn → FFN → gate */
      var chain = [
        { t: "LM hidden state  (queries)", y: 150, c: C.sub },
        { t: "cross-attn: keys/values = the 64 visual tokens", y: 208, c: C.sub },
        { t: "gated feed-forward", y: 266, c: C.sub }
      ];
      for (i = 0; i < chain.length; i++) {
        S("rect", { x: 248, y: chain[i].y, width: 300, height: 42, rx: 8, fill: "#131a22", stroke: C.line }, g);
        TX(g, 264, chain[i].y + 26, chain[i].t, { "font-size": 13, fill: chain[i].c });
        if (i < chain.length - 1) {
          S("line", { x1: 398, y1: chain[i].y + 42, x2: 398, y2: chain[i + 1].y, stroke: C.dim, "stroke-width": 1.5 }, g);
        }
      }
      var gate = S("rect", { x: 248, y: 324, width: 300, height: 42, rx: 8, fill: "#16231f", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 264, 350, "output × tanh(α), added back to the LM", { "font-size": 13, fill: C.teal });
      var pulse = S("circle", { cx: 398, cy: 150, r: 5, fill: C.orange, opacity: 0 }, g);
      /* tanh plot */
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "flaM4", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      TX(g, 620, 128, "The gate: tanh(α)", { "font-size": 15, fill: C.ink });
      S("line", { x1: 640, y1: 240, x2: 906, y2: 240, stroke: C.line, "stroke-width": 1.5, "marker-end": "url(#flaM4)" }, g);
      S("line", { x1: 773, y1: 330, x2: 773, y2: 148, stroke: C.line, "stroke-width": 1.5, "marker-end": "url(#flaM4)" }, g);
      var d = "", u, px, py;
      for (u = -2.9; u <= 2.9; u += 0.1) {
        px = 773 + u * 44; py = 240 - Math.tanh(u) * 82;
        d += (d ? " L " : "M ") + px.toFixed(1) + " " + py.toFixed(1);
      }
      S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 890, 262, "α", { "font-size": 14, fill: C.dim });
      TX(g, 786, 160, "tanh(α)", { "font-size": 13, fill: C.dim });
      var dot = S("circle", { cx: 773, cy: 240, r: 6, fill: C.orange }, g);
      TX(g, 640, 352, "α initialised at 0 → tanh(α) = 0:", { "font-size": 13, fill: C.sub });
      TX(g, 640, 370, "no visual signal enters at step 0 —", { "font-size": 13, fill: C.sub });
      TX(g, 640, 388, "the frozen LM output is unchanged", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var gv = ease(clamp(t * 1.3 - 0.15, 0, 1));
          var ph = (t * 1.4) % 1;
          pulse.setAttribute("cy", 150 + ph * 190);
          pulse.setAttribute("opacity", Math.sin(ph * Math.PI) * 0.95);
          gate.setAttribute("stroke-width", 1.5 + gv * 1.5);
          var a = lerp(0, 2.2, gv);
          dot.setAttribute("cx", 773 + a * 44);
          dot.setAttribute("cy", 240 - Math.tanh(a) * 82);
        }
      };
    });

  /* ============ scene 5 — image-causal masking φ ============ */
  step("φ decides what each token may see: the images before it — never the ones after.",
    "A token can see images that came before it — never the ones after",
    function (g) {
      var seq = ["txt", "txt", "img", "img", "img", "txt", "img", "img", "txt", "txt"];
      var grpEnd = [1, 1, 4, 4, 4, 5, 7, 7, 9, 9];
      var i, j, q = 5;
      TX(g, 40, 128, "One prompt, two images:", { "font-size": 15, fill: C.ink });
      for (i = 0; i < 10; i++) {
        var isImg = seq[i] === "img";
        S("rect", { x: 250 + i * 58, y: 110, width: 50, height: 28, rx: 5, fill: isImg ? "#16231f" : "#131a22", stroke: isImg ? C.teal : C.line }, g);
        TX(g, 250 + i * 58 + 25, 129, isImg ? "img" : "txt", { "font-size": 11, fill: isImg ? C.teal : C.sub, "text-anchor": "middle" });
      }
      TX(g, 430, 172, "The mask φ:", { "font-size": 15, fill: C.ink });
      var cells = [];
      for (i = 0; i < 10; i++) {
        for (j = 0; j < 10; j++) {
          var allowed = j <= grpEnd[i];
          var futureImg = (seq[i] === "txt" && seq[j] === "img" && j > i);
          cells.push({
            el: S("rect", {
              x: 430 + j * 24, y: 190 + i * 24, width: 20, height: 20, rx: 3,
              fill: allowed ? (futureImg ? "#3a1f2b" : "#173b31") : "#131a22",
              stroke: futureImg ? C.red : C.line, "stroke-width": 1, opacity: 0
            }, g),
            d: i + j
          });
        }
      }
      for (i = 0; i < 10; i++) {
        TX(g, 420, 205 + i * 24, seq[i] === "txt" ? "t" + i : "", { "font-size": 10, fill: i === q ? C.orange : C.dim, "text-anchor": "end", "font-weight": i === q ? 700 : 400 });
      }
      TX(g, 40, 250, "Row = query token,", { "font-size": 13, fill: C.sub });
      TX(g, 40, 268, "column = key it may attend to.", { "font-size": 13, fill: C.sub });
      TX(g, 40, 310, "The text token t5 sits after image A:", { "font-size": 13, fill: C.sub });
      TX(g, 40, 330, "it sees A (green) but never the", { "font-size": 13, fill: C.sub });
      TX(g, 40, 348, "later image B (red) — order is kept.", { "font-size": 13, fill: C.sub });
      TX(g, 40, 380, "For video, every frame sees all frames", { "font-size": 13, fill: C.dim });
      TX(g, 40, 398, "up to its timestamp, nothing later.", { "font-size": 13, fill: C.dim });
      S("rect", { x: 40, y: 440, width: 13, height: 13, rx: 3, fill: "#173b31", stroke: C.line }, g);
      TX(g, 60, 451, "visible", { "font-size": 12, fill: C.sub });
      S("rect", { x: 240, y: 440, width: 13, height: 13, rx: 3, fill: "#3a1f2b", stroke: C.red }, g);
      TX(g, 260, 451, "later image: blocked", { "font-size": 12, fill: C.sub });
      S("rect", { x: 500, y: 440, width: 13, height: 13, rx: 3, fill: "#131a22", stroke: C.line }, g);
      TX(g, 520, 451, "not allowed", { "font-size": 12, fill: C.sub });
      return {
        update: function (t) {
          var i2, ap;
          for (i2 = 0; i2 < cells.length; i2++) {
            ap = clamp((t * 1.6 - cells[i2].d * 0.055) * 4, 0, 1);
            cells[i2].el.setAttribute("opacity", ap);
          }
        }
      };
    });

  /* ============ scene 6 — headline: few-shot beats fine-tuned SOTA ============ */
  step("With ~1000× less task data, 32 demos beat the fine-tuned state of the art.",
    "OKVQA 57.8 vs 43.3 prior SOTA · VQAv2 67.6 · 6 of 16 benchmarks, ~1000× less task data",
    function (g) {
      var base = 350, k = 2.6;
      function panel(x, w, title) {
        S("rect", { x: x, y: 110, width: w, height: 280, rx: 10, fill: "#10161d", stroke: C.line }, g);
        TX(g, x + 18, 140, title, { "font-size": 16, fill: C.ink, "font-weight": 700 });
      }
      panel(40, 420, "OKVQA — accuracy");
      panel(500, 420, "VQAv2 — accuracy");
      function bars(x0, defs) {
        var els = [], i;
        for (i = 0; i < defs.length; i++) {
          var d = defs[i], bx = x0 + i * 100;
          els.push({
            el: S("rect", { x: bx, y: base, width: 76, height: 0, rx: 4, fill: d.c }, g),
            v: d.v, tx: TX(g, bx + 38, base - 6, "", { "font-size": 15, fill: d.c, "font-weight": 700, "text-anchor": "middle", opacity: 0 })
          });
          TX(g, bx + 38, base + 18, d.n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          TX(g, bx + 38, base + 34, d.s, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        }
        return els;
      }
      var b1 = bars(64, [
        { v: 43.3, c: C.dim, n: "FT SOTA", s: "16 shots" },
        { v: 51.0, c: C.blue, n: "Flamingo-9B", s: "32 shots" },
        { v: 50.6, c: C.orange, n: "Flamingo-80B", s: "0 shots" },
        { v: 57.8, c: C.teal, n: "Flamingo-80B", s: "32 shots" }
      ]);
      var b2 = bars(540, [
        { v: 38.2, c: C.dim, n: "FT SOTA", s: "4 shots" },
        { v: 60.4, c: C.blue, n: "Flamingo-9B", s: "32 shots" },
        { v: 67.6, c: C.teal, n: "Flamingo-80B", s: "32 shots" }
      ]);
      var ctr = makeCounters(g, [
        { x: 300, c: C.teal, label: "benchmarks: new few-shot state of the art" },
        { x: 680, c: C.orange, label: "less task-specific training data" }
      ]);
      return {
        update: function (t) {
          var i, p, h, all = b1.concat(b2);
          for (i = 0; i < all.length; i++) {
            p = ease(clamp((t - 0.05 - i * 0.09) * 2.6, 0, 1));
            h = all[i].v * k * p;
            all[i].el.setAttribute("height", h);
            all[i].el.setAttribute("y", base - h);
            all[i].tx.setAttribute("y", base - h - 6);
            all[i].tx.setAttribute("opacity", p);
            all[i].tx.textContent = (all[i].v * p).toFixed(1);
          }
          ctr.set([String(Math.round(7 * ease(clamp(t * 1.6 - 0.5, 0, 1)))) + "/16",
                   "≈" + fmt(1000 * ease(clamp(t * 1.9 - 0.85, 0, 1))) + "×"]);
          ctr.hide(t < 0.2 ? 0 : 1);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Flamingo: frozen giants, trainable bridge", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A handful of image–question–answer demos is enough: new SOTA on 7 of 16 benchmarks.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();