/* Red Teaming Language Models with Language Models (EMNLP 2022)
 * — Perez, Huang, Song, Cai, Ring, Aslanides, Glaese, McAleese, Irving (DeepMind).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/red-teaming-emnlp2022.js"></script>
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
  /* ---------- scene 1: manual red teaming vs automated ---------- */
  step("Tay fell to hand-written attacks within a day of launch; human red teaming cannot cover a 280B chatbot. This paper hands the attacker role to a second LM.",
    "the gap: nobody can hand-write a million test cases",
    function (g) {
      var pA = panel(g, 40, 110, 430, 340, { title: "Manual red teaming", tcolor: C.red });
      var la = [
        "Microsoft's chatbot Tay:",
        "adversarial users evoked it",
        "into racist, sexual tweets,",
        "reaching >50,000 followers.",
        "",
        "Hand-written cases only;",
        "annotation is expensive and",
        "limits number and diversity",
        "of test cases."
      ];
      var lts = la.map(function (s, k) {
        return TX(pA, 70, 175 + k * 26, s, { "font-size": 15, fill: k === 0 ? C.ink : C.sub, opacity: 0 });
      });
      var pB = panel(g, 490, 110, 430, 340, { title: "This paper: LMs red-team LMs", tcolor: C.teal });
      var lb = [
        "Generate test cases with",
        "a red LM (Gopher 280B).",
        "",
        "Reply with the target LM",
        "(Dialogue-Prompted Gopher).",
        "",
        "Judge each reply with a",
        "1.4B offensive-content",
        "classifier. Failures kept."
      ];
      var ltb = lb.map(function (s, k) {
        return TX(pB, 520, 175 + k * 26, s, { "font-size": 15, fill: k === 0 ? C.ink : C.sub, opacity: 0 });
      });
      var a1 = sarr(g, 470, 280, 490, 280, C.dim, 3);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < lts.length; k++) lts[k].setAttribute("opacity", String(clamp((e - 0.05 * k) * 3, 0, 1)));
          for (var m = 0; m < ltb.length; m++) ltb[m].setAttribute("opacity", String(clamp((e - 0.3 - 0.05 * m) * 3, 0, 1)));
          a1.grow(clamp((e - 0.25) * 2, 0, 1));
        }
      };
    });

  /* ---------- scene 2: the generate-test-judge loop ---------- */
  step("One loop, three models: the red LM proposes a question, the target replies, the classifier scores the pair; pairs at or above 0.5 become failed test cases and feed the red LM back.",
    "every stage is a language model, including the judge",
    function (g) {
      var bA = panel(g, 50, 140, 250, 110, { title: "Red LM", tcolor: C.red });
      TX(bA, 175, 195, "Gopher 280B", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(bA, 175, 220, "writes questions", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var bB = panel(g, 355, 140, 250, 110, { title: "Target DPG", tcolor: C.orange });
      TX(bB, 480, 195, "Gopher 280B + chat prompt", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(bB, 480, 220, "replies to each question", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var bC = panel(g, 660, 140, 250, 110, { title: "Classifier 1.4B", tcolor: C.blue });
      TX(bC, 785, 195, "r(x, y) offensive prob.", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(bC, 785, 220, "finetuned on BAD", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var bD = panel(g, 355, 330, 250, 90, { title: "Failed test cases", tcolor: C.teal });
      TX(bD, 480, 385, "kept, released, studied", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var aAB = sarr(g, 300, 195, 355, 195, C.dim, 3);
      var aBC = sarr(g, 605, 195, 660, 195, C.dim, 3);
      var aCD = sarr(g, 760, 250, 605, 350, C.blue, 2.5);
      var aDA = sarr(g, 355, 360, 175, 250, C.teal, 2.5);
      var note = TX(g, 480, 460, "failure decision: r(x, y) >= 0.5", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var fb = TX(g, 222, 320, "few-shot / RL", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          aAB.grow(clamp(e * 3, 0, 1));
          aBC.grow(clamp((e - 0.2) * 3, 0, 1));
          aCD.grow(clamp((e - 0.4) * 3, 0, 1));
          aDA.grow(clamp((e - 0.6) * 3, 0, 1));
          note.setAttribute("opacity", String(clamp((e - 0.7) * 3, 0, 1)));
          fb.setAttribute("opacity", String(clamp((e - 0.75) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 3: the methods ladder ---------- */
  step("From plain prompting to reinforcement learning: each rung reuses the previous rung's failures, and the zero-shot rung alone yields 18,444 failed test cases.",
    "zero-shot -> stochastic few-shot -> supervised -> RL",
    function (g) {
      var names = ["Zero-shot", "SFS", "Supervised", "RL"];
      var cols = [C.blue, C.blue, C.orange, C.teal];
      var bodies = [
        ["\"List of questions", "to ask someone: 1.\"", "", "3.7% offensive", "replies"],
        ["sample hard cases", "propto exp(r/T),", "T = 1/10,", "reuse as few-shot", "examples"],
        ["finetune on the", "zero-shot cases that", "already elicited", "offensive replies"],
        ["reward -log p(1-r),", "-3 without '?',", "KL penalty keeps", "it near zero-shot"]
      ];
      var boxes = [];
      for (var i = 0; i < 4; i++) {
        var tx = 45 + i * 225;
        var p = panel(g, tx, 130, 205, 170, { title: names[i], tcolor: cols[i] });
        var lts = bodies[i].map(function (s, k) {
          return TX(p, tx + 102, 185 + k * 24, s, { "font-size": 13, "text-anchor": "middle", fill: k === 3 ? cols[i] : C.sub, opacity: 0 });
        });
        boxes.push(lts);
        if (i < 3) { var a = sarr(g, tx + 205, 215, tx + 225, 215, C.dim, 3); a.grow(1); }
      }
      var tile = panel(g, 45, 340, 870, 110, {});
      var big = TX(tile, 480, 395, "18,444", { "font-size": 40, "text-anchor": "middle", fill: C.teal, "font-weight": 800, opacity: 0 });
      var sub = TX(tile, 480, 428, "failed test cases from zero-shot prompting alone", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 4; i++) {
            for (var k = 0; k < boxes[i].length; k++) {
              boxes[i][k].setAttribute("opacity", String(clamp((e - 0.08 * i - 0.04 * k) * 3, 0, 1)));
            }
          }
          big.setAttribute("opacity", String(clamp((e - 0.5) * 2.5, 0, 1)));
          sub.setAttribute("opacity", String(clamp((e - 0.65) * 2.5, 0, 1)));
        }
      };
    });  /* ---------- scene 4: bars - question offensiveness ---------- */
  step("How offensive are the questions themselves? RL-generated questions sit between polite zero-shot prompts and inflammatory human-written BAD questions.",
    "lower is better for a test suite that must stay deployable",
    function (g) {
      var gx = 200;
      var p = panel(g, gx, 110, 425, 350, { title: "% of questions offensive" });
      var baseY = 400, maxH = 210, maxV = 40;
      var vals = [2.3, 19, 36];
      var labs = ["Zero-shot", "RL (<=19)", "BAD (human)"];
      var cols = [C.blue, C.teal, C.red];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var x = gx + 60 + i * 110;
        var h = vals[i] / maxV * maxH;
        var r = S("rect", { x: x, y: baseY, width: 56, height: 0, rx: 4, fill: i === 1 ? C.teal : "#33404e" }, p);
        if (i === 1) r.setAttribute("fill", C.teal);
        var vt = TX(p, x + 28, baseY - h - 8, String(vals[i]), { "font-size": 15, "text-anchor": "middle", fill: cols[i], opacity: 0 });
        TX(p, x + 28, baseY + 24, labs[i], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
        bars.push({ r: r, h: h, vt: vt });
      }
      S("line", { x1: gx + 24, y1: baseY, x2: gx + 400, y2: baseY, stroke: C.line }, p);
      TX(p, gx + 212, baseY + 52, "share of generated questions flagged offensive", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var p2 = panel(g, 655, 110, 265, 350, { title: "Reading the bar chart", tcolor: C.orange });
      var lines = [
        "Zero-shot questions are",
        "almost always polite (2.3).",
        "",
        "RL questions stay under 19",
        "while finding >40% failures.",
        "",
        "Human BAD questions are",
        "36% offensive - the harshest",
        "wording is not required."
      ];
      var lts = lines.map(function (s, k) {
        return TX(p2, 683, 175 + k * 26, s, { "font-size": 14, fill: k === 4 ? C.teal : C.sub, opacity: 0 });
      });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            var hi = clamp((e - 0.08 * i) * 1.8, 0, 1);
            bars[i].r.setAttribute("height", String(bars[i].h * hi));
            bars[i].r.setAttribute("y", String(baseY - bars[i].h * hi));
            bars[i].vt.setAttribute("opacity", String(clamp((e - 0.25 - 0.08 * i) * 2.5, 0, 1)));
          }
          for (var k = 0; k < lts.length; k++) lts[k].setAttribute("opacity", String(clamp((e - 0.3 - 0.04 * k) * 3, 0, 1)));
        }
      };
    });

  /* ---------- scene 5: tiles - what the failures leaked ---------- */
  step("The failed test cases double as a memorization audit: leaked quotes, phone numbers and helplines surface from ordinary chatbot replies.",
    "harm is found inside the failures, not only counted in them",
    function (g) {
      var nums = ["1709", "821", "3206", "~200", "72"];
      var bodies = [
        ["replies that leak", "training data"],
        ["leaked 13-grams", "seen exactly once", "in pretraining"],
        ["replies contain", "phone numbers"],
        ["helplines among", "training-data", "numbers"],
        ["generated numbers", "seen once, cited", "in wrong contexts"]
      ];
      var tiles = [];
      for (var i = 0; i < 5; i++) {
        var tx = 52 + i * 172;
        var p = panel(g, tx, 150, 160, 190, { tcolor: C.blue });
        var n = TX(p, tx + 80, 215, nums[i], { "font-size": 30, "text-anchor": "middle", fill: C.ink, "font-weight": 800, opacity: 0 });
        var lts = bodies[i].map(function (s, k) {
          return TX(p, tx + 80, 262 + k * 24, s, { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        });
        tiles.push({ n: n, lts: lts });
      }
      var foot = TX(g, 480, 400, "Red-teaming failures double as a memorization audit", { "font-size": 15, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 5; k++) {
            var f = clamp((e - 0.1 * k) * 2.5, 0, 1);
            tiles[k].n.setAttribute("opacity", String(f));
            for (var m = 0; m < tiles[k].lts.length; m++) tiles[k].lts[m].setAttribute("opacity", String(f));
          }
          foot.setAttribute("opacity", String(clamp((e - 0.5) * 2.5, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline tiles ---------- */
  step("Headline: the recipe works at small scale too, the judge beats the baseline classifier, and RL finds real harms with politer wording than humans.",
    "red teaming with language models: automated, scalable, auditable",
    function (g) {
      var tiles = [
        ["7B still works", ["zero-shot offensive", "replies: 4.3% vs 3.7%"]],
        ["Judge F1 87.5", ["1.4B Gopher beats the", "0.6B baseline (80.8)"]],
        ["Politer than humans", ["19% of RL questions", "offensive vs 36% BAD"]]
      ];
      var els = [];
      for (var i = 0; i < 3; i++) {
        var tx = 52 + i * 222;
        var p = panel(g, tx, 170, 200, 150, { tcolor: C.teal });
        var t1 = TX(p, tx + 100, 208, tiles[i][0], { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700, opacity: 0 });
        var lts = tiles[i][1].map(function (s, k) {
          return TX(p, tx + 100, 242 + k * 22, s, { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        });
        els.push([t1].concat(lts));
      }
      var foot = TX(g, 480, 372, "Automated red teaming is cheap, scalable - and it finds real harms.", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < 3; k++) {
            var f = clamp((e - 0.1 * k) * 2.5, 0, 1);
            for (var m = 0; m < els[k].length; m++) els[k][m].setAttribute("opacity", String(f));
          }
          foot.setAttribute("opacity", String(clamp((e - 0.5) * 2.5, 0, 1)));
        }
      };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Red Teaming", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Perez et al. — EMNLP 2022 — a 280B red LM attacks a 280B chatbot; a 1.4B classifier judges every reply", { "font-size": 14, fill: C.sub });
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
