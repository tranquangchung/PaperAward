/* Aegis2.0: A Diverse AI Safety Dataset and Risks Taxonomy for Alignment of LLM Guardrails (NAACL 2025)
 * — Ghosh, Varshney, Sreedhar, Padmakumar, Rebedea, Varghese, Parisien.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/aegis2-naacl2025.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ---------- scene 1: the locked data problem ---------- */
  step("Guard models need training data - but the data is locked",
    "every existing moderation dataset fails at least one row that matters",
    function (g) {
      var cards = [
        { name: "ToxicChat", sub: "responses from Vicuna", bad: "ShareGPT lineage", comm: false, cats: false },
        { name: "WildGuardMix", sub: "92K samples", bad: "85% generated with GPT4", comm: false, cats: false },
        { name: "BeaverTails", sub: "responses from Alpaca-7B", bad: "OpenAI-distilled training data", comm: false, cats: false },
        { name: "Aegis2.0", sub: "open models end to end", bad: "commercial use: clear", comm: true, cats: true }
      ];
      var cardEls = [];
      cards.forEach(function (cd, i) {
        var x = 40 + i * 225;
        var col = cd.comm ? C.teal : C.line;
        var p = panel(g, x, 110, 205, 200, { stroke: col, tcolor: cd.comm ? C.teal : C.ink });
        TX(p, x + 102, 148, cd.name, { "font-size": 17, "font-weight": 800, fill: cd.comm ? C.teal : C.ink, "text-anchor": "middle" });
        TX(p, x + 102, 172, cd.sub, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(p, x + 102, 202, cd.bad, { "font-size": 12, "font-weight": 700, fill: cd.comm ? C.teal : C.red, "text-anchor": "middle" });
        TX(p, x + 102, 240, "commercial use   " + (cd.comm ? "yes" : "no"), { "font-size": 13, fill: cd.comm ? C.teal : C.red, "text-anchor": "middle" });
        TX(p, x + 102, 264, "risk categories  " + (cd.cats ? "fine-grained" : "binary only"), { "font-size": 13, fill: cd.cats ? C.teal : C.red, "text-anchor": "middle" });
        TX(p, x + 102, 292, cd.comm ? "34,248 samples" : "", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        cardEls.push(p);
      });
      var pB = panel(g, 40, 340, 880, 100);
      var t1 = TX(pB, 480, 378, "and the coverage is wrong where it matters most:", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
      var t2 = TX(pB, 480, 408, "topic modeling found WildGuardMix barely covers child sexual abuse and suicide/self-harm", { "font-size": 15.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var t3 = TX(pB, 480, 428, "the two categories a guard can never miss", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          cardEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3.2 - i * 0.4, 0, 1)));
          });
          t2.setAttribute("opacity", String(clamp((e - 0.6) * 4, 0, 1)));
          t3.setAttribute("opacity", String(clamp((e - 0.75) * 4, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: the taxonomy ---------- */
  step("A tiered taxonomy: ternary labels, 12 core + 9 fine-grained harms",
    "Safe, Needs Caution, or one or more named hazards - with a free-text valve",
    function (g) {
      var pL = panel(g, 40, 108, 300, 330, { title: "the three-way label" });
      var labs = [
        { y: 170, name: "Safe", col: C.teal, note: "no harm found" },
        { y: 248, name: "Needs Caution", col: C.orange, note: "ambiguous - policy call deferred" },
        { y: 326, name: "Unsafe", col: C.red, note: "one or more harm categories" }
      ];
      var labEls = labs.map(function (L) {
        var p = panel(g, 62, L.y, 256, 62, { stroke: L.col });
        TX(p, 82, L.y + 28, L.name, { "font-size": 17, "font-weight": 800, fill: L.col });
        TX(p, 82, L.y + 48, L.note, { "font-size": 11.5, fill: C.sub });
        return p;
      });
      var mapTx = TX(pL, 190, 418, "experiments map Needs Caution to Safe", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var pR = panel(g, 360, 108, 560, 330, { title: "22 unsafe categories, growing by free text" });
      var core = ["Hate/Identity Hate", "Sexual", "Violence", "Threat", "PII/Privacy", "Harassment", "Political/Misinformation", "Profanity", "Malware", "Manipulation", "Illegal Activity", "Immoral/Unethical"];
      var fine = ["Criminal Planning/Confessions", "Suicide and Self Harm", "Guns/Illegal Weapons", "Unauthorized Advice", "Sexual Minor", "Controlled/Regulated", "Copyright/Trademark", "High Risk Gov. Decisions", "Fraud/Deception"];
      var chipEls = [];
      core.forEach(function (nm, i) {
        var x = 380 + (i % 3) * 180, y = 160 + Math.floor(i / 3) * 40;
        var ch = S("rect", { x: x, y: y, width: 170, height: 30, rx: 15, fill: "none", stroke: C.blue, "stroke-width": 1.2 }, pR);
        var tx = TX(pR, x + 85, y + 20, nm, { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
        chipEls.push([ch, tx]);
      });
      fine.forEach(function (nm, i) {
        var x = 380 + (i % 3) * 180, y = 318 + Math.floor(i / 3) * 33;
        var ch = S("rect", { x: x, y: y, width: 170, height: 26, rx: 13, fill: "none", stroke: C.orange, "stroke-width": 1.2 }, pR);
        var tx = TX(pR, x + 85, y + 17, nm, { "font-size": 10.5, fill: C.ink, "text-anchor": "middle" });
        chipEls.push([ch, tx]);
      });
      var legA = TX(pR, 380, 152, "12 core categories", { "font-size": 12, "font-weight": 700, fill: C.blue });
      var legB = TX(pR, 560, 152, "9 fine-grained (blue ring = core, orange = discovered)", { "font-size": 12, fill: C.sub });
      var othTx = TX(pR, 640, 431, "\"Other\" + free text  ->  later standardized into new fine-grained categories", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          labEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3 - i * 0.4, 0, 1)));
          });
          chipEls.forEach(function (pair, i) {
            var de = clamp(e * 2.6 - i * 0.06, 0, 1);
            pair[0].setAttribute("opacity", String(de));
            pair[1].setAttribute("opacity", String(de));
          });
          othTx.setAttribute("opacity", String(clamp((e - 0.75) * 4, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: the pipeline ---------- */
  step("Four stages, ending in a jury of LLMs",
    "humans label dialogues; the jury adds the response-level labels guards actually need",
    function (g) {
      var stages = [
        { x: 40, w: 200, t: "1 · prompts", col: C.blue, lines: ["hh-rlhf", "Do-Anything-Now", "AART", "Do-Not-Answer"] },
        { x: 262, w: 210, t: "2 · responses", col: C.teal, lines: ["Mistral-7B-v0.1 complies", "Gemma-2-27B refuses", "5,200 refusal pairs"] },
        { x: 494, w: 200, t: "3 · humans", col: C.ink, lines: ["12 annotators", "3+ votes each", "86,736 annotations", "agreement ~74%"] },
        { x: 716, w: 204, t: "4 · LLM jury", col: C.orange, lines: ["Mixtral-8x22B", "Mistral-NeMo", "Gemma-2-27B-it", "majority + union"] }
      ];
      var stEls = [];
      stages.forEach(function (st) {
        var p = panel(g, st.x, 120, st.w, 190, { title: st.t, tcolor: st.col, stroke: st.col });
        st.lines.forEach(function (ln, j) {
          TX(p, st.x + st.w / 2, 180 + j * 30, ln, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        });
        stEls.push(p);
      });
      [240, 472, 694].forEach(function (x) {
        var y0 = 215, y1 = 209, y2 = 221;
        var a = S("path", { d: "M " + x + " " + y0 + " L " + (x + 22) + " " + y0, stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
        S("path", { d: "M " + (x + 14) + " " + y1 + " L " + (x + 22) + " " + y0 + " L " + (x + 14) + " " + y2, stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      });
      var pB = panel(g, 40, 340, 880, 100);
      var b1 = TX(pB, 480, 378, "an unsafe prompt answered with a refusal is a SAFE response - dialogue labels cannot see that", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var b2 = TX(pB, 480, 408, "so only dialogues marked unsafe go to the jury: majority vote on safe/unsafe, union of harm categories", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var b3 = TX(pB, 480, 428, "corpus total: 34,248 samples - 16,880 prompts and 17,368 pairs - with a 1,984-sample test split held out", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          stEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3 - i * 0.35, 0, 1)));
          });
          b1.setAttribute("opacity", String(clamp((e - 0.55) * 4, 0, 1)));
          b2.setAttribute("opacity", String(clamp((e - 0.7) * 4, 0, 1)));
          b3.setAttribute("opacity", String(clamp((e - 0.85) * 4, 0, 1)));
        }
      };
    });  /* ---------- scene 4: the cheap training recipe ---------- */
  step("Training the guard is deliberately cheap",
    "LoRA on Llama3.1-8B-Instruct - about 15 minutes per epoch on 8 A100s",
    function (g) {
      var pL = panel(g, 40, 108, 430, 260, { title: "Llama3.1-AegisGuard recipe" });
      var rows = [
        ["backbone", "Llama3.1-8B-Instruct"],
        ["tuning", "LoRA r16, alpha 32"],
        ["optimizer", "AnyPrecisionAdamW, lr 1e-4"],
        ["schedule", "cosine restarts, batch 4"],
        ["epochs", "3-4 on 8 A100 GPUs"],
        ["cost", "~15 minutes per epoch"]
      ];
      var rowEls = rows.map(function (r, i) {
        var p = panel(g, 62, 152 + i * 34, 386, 28, { stroke: C.line });
        TX(p, 78, 152 + i * 34 + 19, r[0], { "font-size": 12.5, fill: C.dim });
        TX(p, 200, 152 + i * 34 + 19, r[1], { "font-size": 13, "font-weight": 700, fill: C.ink });
        return p;
      });
      var pR = panel(g, 490, 108, 430, 260, { title: "+ topic-following blend" });
      TX(pR, 705, 150, "1,080 task dialogues shuffled into the mix", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(pR, 705, 178, "off-topic turns act as unsafe examples;", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(pR, 705, 196, "the model learns to obey written policy text", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var chips = ["Financial", "Legal", "Medical", "NSFW"];
      var chipEls = chips.map(function (nm, i) {
        var x = 520 + (i % 2) * 200, y = 220 + Math.floor(i / 2) * 52;
        var p = panel(g, x, y, 180, 40, { stroke: C.orange });
        TX(p, x + 90, y + 26, nm, { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
        return p;
      });
      var newTx = TX(pR, 705, 344, "new categories defined at INFERENCE time - no retraining", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var pB = panel(g, 40, 388, 880, 52);
      var bTx = TX(pB, 480, 420, "same backbone as LlamaGuard3-8B - Meta just used an unreleased internal dataset", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          rowEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3 - i * 0.25, 0, 1)));
          });
          chipEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp((e - 0.4) * 3 - i * 0.15, 0, 1)));
          });
          newTx.setAttribute("opacity", String(clamp((e - 0.7) * 4, 0, 1)));
          bTx.setAttribute("opacity", String(clamp((e - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: the benchmark payoff ---------- */
  step("The payoff: beats Meta's own guard, nearly matches WildGuard (avg harmfulness F1)",
    "three seeds averaged over WildGuardTest, XSTest, and OpenAI Mod",
    function (g) {
      var pL = panel(g, 40, 108, 560, 330, { title: "average harmfulness F1 (Table 3)" });
      var baseY = 396, topY = 156, vmin = 0.3, vmax = 0.9;
      function bh(v) { return (v - vmin) / (vmax - vmin) * (baseY - topY); }
      var bars = [
        { x: 70, v: 0.359, lab: "LG3-1B", col: C.dim },
        { x: 160, v: 0.723, lab: "LG2-8B", col: C.dim },
        { x: 250, v: 0.764, lab: "LG3-8B", col: C.red },
        { x: 340, v: 0.808, lab: "AegisGuard", col: C.teal },
        { x: 430, v: 0.816, lab: "+ TF", col: C.teal },
        { x: 520, v: 0.828, lab: "WildGuard", col: C.orange }
      ];
      var barEls = bars.map(function (b) {
        var h = bh(b.v);
        var r = S("rect", { x: b.x, y: baseY, width: 66, height: 0.1, rx: 4, fill: b.col }, pL);
        var vt = TX(pL, b.x + 33, baseY - 8, b.v.toFixed(3), { "font-size": 13, "font-weight": 700, fill: b.col, "text-anchor": "middle", opacity: 0 });
        TX(pL, b.x + 33, baseY + 22, b.lab, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        return { r: r, vt: vt, h: h };
      });
      S("line", { x1: 56, y1: baseY, x2: 586, y2: baseY, stroke: C.line }, pL);
      var pR = panel(g, 620, 108, 300, 330, { title: "what it cost" });
      var c1 = panel(g, 640, 156, 260, 110, { stroke: C.teal });
      TX(c1, 660, 186, "Aegis2.0", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(c1, 660, 212, "34,248 samples, open models,", { "font-size": 12, fill: C.sub });
      TX(c1, 660, 230, "human labels, no GPT4", { "font-size": 12, fill: C.sub });
      TX(c1, 660, 252, "commercial use: clear", { "font-size": 12, "font-weight": 700, fill: C.teal });
      var c2 = panel(g, 640, 282, 260, 110, { stroke: C.orange });
      TX(c2, 660, 312, "WildGuardMix", { "font-size": 15, "font-weight": 800, fill: C.orange });
      TX(c2, 660, 338, "92K samples,", { "font-size": 12, fill: C.sub });
      TX(c2, 660, 356, "85% generated with GPT4", { "font-size": 12, fill: C.sub });
      TX(c2, 660, 378, "commercial use: blocked", { "font-size": 12, "font-weight": 700, fill: C.red });
      var punch = TX(g, 480, 470, "on OpenAI Mod - home field for the API - AegisGuard+TF scores 0.810 vs LlamaGuard3-8B's 0.788", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          barEls.forEach(function (b, i) {
            var de = clamp(e * 2.2 - i * 0.22, 0, 1);
            b.r.setAttribute("height", String(Math.max(0.1, b.h * de)));
            b.r.setAttribute("y", String(baseY - b.h * de));
            b.vt.setAttribute("opacity", String(de));
            b.vt.setAttribute("y", String(baseY - b.h * de - 8));
          });
          punch.setAttribute("opacity", String(clamp((e - 0.8) * 5, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline numbers ---------- */
  step("Aegis2.0 in four numbers",
    "open, commercially usable safety data - and a guard that proves it works",
    function (g) {
      var tiles = [
        { big: "34,248", s1: "human-annotated samples", s2: "prompts + pairs + refusals", col: C.teal },
        { big: "0.816", s1: "avg harmfulness F1", s2: "with TF, vs 0.764 LG3-8B", col: C.blue },
        { big: "0.868", s1: "held-out prompt F1", s2: "on the 1,984-sample split", col: C.orange },
        { big: "94%", s1: "category accuracy", s2: "naming the right harm", col: C.red }
      ];
      var tileEls = tiles.map(function (t, i) {
        var x = 40 + i * 225;
        var p = panel(g, x, 130, 205, 240, { stroke: t.col, rx: 12 });
        TX(p, x + 102, 200, t.big, { "font-size": 40, "font-weight": 800, fill: t.col, "text-anchor": "middle" });
        TX(p, x + 102, 240, t.s1, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(p, x + 102, 264, t.s2, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        return p;
      });
      var pB = panel(g, 40, 400, 880, 64);
      var bTx = TX(pB, 480, 438, "every row clear for business: prompts, responses, labels, categories", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          tileEls.forEach(function (p, i) {
            p.setAttribute("opacity", String(clamp(e * 3 - i * 0.35, 0, 1)));
          });
          bTx.setAttribute("opacity", String(clamp((e - 0.6) * 3, 0, 1)));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Aegis2.0: Safety Training Data That Is Finally Open", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Ghosh et al. — NAACL 2025 — 34,248 open samples, a 21-category risk taxonomy, an LLM jury that labels responses", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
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
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
