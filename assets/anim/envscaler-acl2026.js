/* EnvScaler (Findings of ACL 2026)
 * — Song, Chang, Dong, Zhu & Wen (RUC-NLPIR).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/envscaler-acl2026.js"></script>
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
  /* ================= Scene 1: the environment bottleneck ================= */
  step("Training a tool agent needs stateful environments. Where do they come from? All three sources fail at scale.",
       "Real APIs are gated; LLM-simulated worlds hallucinate; hand-built sandboxes cost engineer-months.",
       function (gr) {
         var cols = [
           { x: 40, t: "Real APIs", tc: C.red,
             l: ["gated, rate-limited, paid", "side effects on prod data", "can't reset or fork"] },
           { x: 340, t: "LLM-simulated", tc: C.orange,
             l: ["tool replies hallucinated", "state drifts mid-task", "no ground truth to check"] },
           { x: 640, t: "Hand-built", tc: C.blue,
             l: ["dozens of envs, max", "engineer-months each", "don't scale with data"] }
         ];
         var all = [];
         for (var c = 0; c < cols.length; c++) {
           var p = panel(gr, cols[c].x, 110, 280, 260, { title: cols[c].t, tcolor: cols[c].tc });
           for (var i = 0; i < 3; i++) {
             all.push(TX(p, cols[c].x + 20, 170 + i * 52, cols[c].l[i], { "font-size": 15, fill: C.sub }));
             all.push(S("line", { x1: cols[c].x + 20, y1: 182 + i * 52, x2: cols[c].x + 260, y2: 182 + i * 52,
               stroke: C.line }, p));
           }
         }
         var q = TX(gr, 480, 420, "Agent training is data-hungry. Environments are the missing dataset.",
           { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
         var q2 = TX(gr, 480, 450, "Can environments be manufactured programmatically - like data?",
           { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
         all.push(q, q2);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 2: SkelBuilder ================= */
  step("Stage 1 - SkelBuilder: mine themes from existing tasks, generate runnable programs, then stress-test each one.",
       "Two agents duel each environment for 100 rounds; only pass-rate >= 0.85 survives - 191 in the end.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 250, 250, { title: "1. Mine themes", tcolor: C.teal });
         var tasks = ["create_contact(...)", "lookup_order(...)", "book_flight(...)"];
         var tl = [];
         for (var i = 0; i < 3; i++) {
           tl.push(TX(p1, 58, 168 + i * 30, tasks[i], { "font-size": 13, fill: C.sub, "font-family": "monospace" }));
         }
         var a1 = sarr(p1, 165, 258, 165, 282, C.teal, 2.5);
         var th = TX(p1, 58, 306, "themes: CRM, banking,", { "font-size": 14, fill: C.ink });
         var th2 = TX(p1, 58, 326, "booking, ... (deduped)", { "font-size": 14, fill: C.ink });
         var p2 = panel(gr, 320, 110, 250, 250, { title: "2. Generate code", tcolor: C.blue });
         var code = ["state schema + rules", "query / mutation tools", "verified to run"];
         var cl = [];
         for (var j = 0; j < 3; j++) cl.push(TX(p2, 338, 168 + j * 30, code[j], { "font-size": 14, fill: C.sub }));
         var a2 = sarr(gr, 292, 235, 316, 235, C.blue, 2.5);
         var a3 = sarr(gr, 572, 235, 596, 235, C.blue, 2.5);
         var p3 = panel(gr, 600, 110, 320, 250, { title: "3. Dual-agent duel", tcolor: C.orange });
         var tester = S("rect", { x: 618, y: 158, width: 130, height: 40, rx: 6, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, p3);
         var tt = TX(p3, 683, 176, "Tester", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var tt2 = TX(p3, 683, 191, "(never sees code)", { "font-size": 10, "text-anchor": "middle", fill: C.sub });
         var envb = S("rect", { x: 618, y: 218, width: 130, height: 40, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, p3);
         var et = TX(p3, 683, 236, "Env executes", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var et2 = TX(p3, 683, 251, "real state changes", { "font-size": 10, "text-anchor": "middle", fill: C.sub });
         var chk = S("rect", { x: 618, y: 278, width: 130, height: 40, rx: 6, fill: "#141b23", stroke: C.red, "stroke-width": 1.5 }, p3);
         var ct = TX(p3, 748 - 65, 296, "Checker", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var ct2 = TX(p3, 683, 311, "grades vs source", { "font-size": 10, "text-anchor": "middle", fill: C.sub });
         var s1 = sarr(p3, 700, 198, 700, 214, C.sub, 2);
         var s2 = sarr(p3, 700, 258, 700, 274, C.sub, 2);
         var loop = TX(p3, 768, 180, "100", { "font-size": 20, "font-weight": 700, fill: C.orange });
         var loop2 = TX(p3, 768, 200, "rounds", { "font-size": 12, fill: C.sub });
         var gate = TX(p3, 768, 262, "pass-rate", { "font-size": 12, fill: C.sub });
         var gate2 = TX(p3, 768, 284, ">= 0.85", { "font-size": 17, "font-weight": 700, fill: C.teal });
         var banner = S("rect", { x: 40, y: 390, width: 880, height: 60, rx: 10, fill: "#12231d", stroke: C.teal, "stroke-width": 1.5 }, gr);
         var btx = TX(gr, 480, 428, "191 environments survive: tools + databases + rules, all executable, all graded",
           { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
         var all = tl.concat([th, th2, a1, banner, btx], [a2, a3], [tester, tt, tt2, envb, et, et2, chk, ct, ct2, loop, loop2, gate, gate2]);
         return {
           update: function (t) {
             var fade = clamp(t / 0.25, 0, 1);
             p1.setAttribute("opacity", fade); p2.setAttribute("opacity", fade); p3.setAttribute("opacity", fade);
             for (var i = 0; i < cl.length; i++) cl[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.04) / 0.15, 0, 1));
             a1.grow(clamp((t - 0.15) / 0.2, 0, 1));
             a2.grow(clamp((t - 0.2) / 0.2, 0, 1));
             a3.grow(clamp((t - 0.3) / 0.2, 0, 1));
             s1.grow(clamp((t - 0.4) / 0.2, 0, 1));
             s2.grow(clamp((t - 0.5) / 0.2, 0, 1));
             banner.setAttribute("opacity", clamp((t - 0.7) / 0.2, 0, 1));
           }
         };
       });

  /* ================= Scene 3: ScenGenerator ================= */
  step("Stage 2 - ScenGenerator: turn each skeleton into scenarios - state, task, checklist - and score any trajectory.",
       "Reward = fraction of check functions passing on the final state. No golden trajectory needed.",
       function (gr) {
         var boxes = [
           { x: 40, w: 190, t: "Init state", tc: C.teal, l: ["synthesized DB rows", "from code + schema"] },
           { x: 262, w: 200, t: "Task", tc: C.blue, l: ["Non-Conv: given upfront", "Conv: ask the user"] },
           { x: 494, w: 190, t: "Checklist", tc: C.orange, l: ["c1, c2, ... cK", "verifiable conditions"] },
           { x: 716, w: 204, t: "Check funcs", tc: C.red, l: ["one small program", "per condition"] }
         ];
         var panels = [], lines = [];
         for (var b = 0; b < boxes.length; b++) {
           var p = panel(gr, boxes[b].x, 120, boxes[b].w, 170, { title: boxes[b].t, tcolor: boxes[b].tc });
           panels.push(p);
           lines.push(TX(p, boxes[b].x + 16, 175, boxes[b].l[0], { "font-size": 14, fill: C.sub }));
           lines.push(TX(p, boxes[b].x + 16, 200, boxes[b].l[1], { "font-size": 14, fill: C.sub }));
         }
         var arrs = [sarr(gr, 232, 205, 258, 205, C.sub, 2.5), sarr(gr, 464, 205, 490, 205, C.sub, 2.5), sarr(gr, 686, 205, 712, 205, C.sub, 2.5)];
         var eqp = panel(gr, 40, 320, 880, 90, { fill: "#12231d", stroke: C.teal });
         var eq = eqLine(gr, 70, 375, [
           { t: "reward = (1 / K) * sum of 1[ f_ck(S_final) = True ]" }
         ], { "font-size": 19, fill: C.teal, "font-weight": 700 });
         var note = TX(gr, 480, 445, "Partial credit for free - and any valid solution path scores, not just a reference one.",
           { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
         var all = lines.concat([eq, note]);
         for (var g = 0; g < arrs.length; g++) all.push(arrs[g].g);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
             }
             for (var a = 0; a < arrs.length; a++) arrs[a].grow(clamp((t - 0.15 - a * 0.1) / 0.15, 0, 1));
             eqp.setAttribute("opacity", clamp((t - 0.55) / 0.2, 0, 1));
           }
         };
       });  /* ================= Scene 4: training ================= */
  step("Stage 3: a 30B teacher explores the worlds for demonstrations; students imitate, then RL pushes past the teacher.",
       "SFT on ~9K teacher trajectories (140 envs), then Reinforce++ RL on 51 envs with check-function rewards.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 270, 240, { title: "Teacher", tcolor: C.orange });
         var t1 = TX(p1, 60, 170, "Qwen3-30B", { "font-size": 18, "font-weight": 700, fill: C.ink });
         var t2 = TX(p1, 60, 200, "explores environments,", { "font-size": 14, fill: C.sub });
         var t3 = TX(p1, 60, 222, "reward-filters episodes", { "font-size": 14, fill: C.sub });
         var t4 = TX(p1, 60, 262, "~9K trajectories", { "font-size": 17, "font-weight": 700, fill: C.orange });
         var a1 = sarr(gr, 312, 230, 352, 230, C.orange, 3);
         var p2 = panel(gr, 356, 110, 250, 240, { title: "SFT: 140 envs", tcolor: C.blue });
         var s1 = TX(p2, 376, 170, "students imitate:", { "font-size": 14, fill: C.sub });
         var s2 = TX(p2, 376, 204, "Qwen3 1.7B / 4B / 8B", { "font-size": 15, "font-weight": 700, fill: C.ink });
         var s3 = TX(p2, 376, 246, "installs the tool-use", { "font-size": 14, fill: C.sub });
         var s4 = TX(p2, 376, 268, "behavior prior cheaply", { "font-size": 14, fill: C.sub });
         var a2 = sarr(gr, 608, 230, 648, 230, C.teal, 3);
         var p3 = panel(gr, 652, 110, 268, 240, { title: "RL: 51 envs", tcolor: C.teal });
         var r1 = TX(p3, 672, 170, "Reinforce++ (Non-Conv)", { "font-size": 15, "font-weight": 700, fill: C.ink });
         var r2 = TX(p3, 672, 204, "each episode scored by", { "font-size": 14, fill: C.sub });
         var r3 = TX(p3, 672, 226, "check functions on", { "font-size": 14, fill: C.sub });
         var r4 = TX(p3, 672, 248, "the final database", { "font-size": 14, fill: C.sub });
         var r5 = TX(p3, 672, 292, "reward = passed checks / K", { "font-size": 14, fill: C.teal });
         var loopA = sarr(p3, 786, 310, 700, 310, C.teal, 2);
         var loopT = TX(p3, 700, 330, "policy improves", { "font-size": 12, fill: C.dim });
         var note = TX(gr, 480, 400, "Order matters: direct RL without SFT helps, but less (8B BFCL-MT: 37.62 vs 41.88).",
           { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
         var all = [t1, t2, t3, t4, s1, s2, s3, s4, r1, r2, r3, r4, r5, loopT, note];
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.15, 0, 1));
             }
             a1.grow(clamp((t - 0.3) / 0.2, 0, 1));
             a2.grow(clamp((t - 0.45) / 0.2, 0, 1));
             loopA.grow(clamp((t - 0.6) / 0.25, 0, 1));
           }
         };
       });

  /* ================= Scene 5: results ================= */
  step("Zero-shot on real benchmarks, the synthetic training pays off - biggest student gains on the hardest suites.",
       "Qwen3-8B, zero-shot: BFCL-MT 28.88 -> 41.88; ACEBench-Agent 60.00 -> 72.50 after SFT+RL.",
       function (gr) {
         function barGroup(gx, title, tc, vals, labels) {
           var p = panel(gr, gx, 110, 430, 330, { title: title, tcolor: tc });
           var bars = [], labs = [], vls = [];
           var baseY = 380, maxH = 200;
           for (var i = 0; i < 3; i++) {
             var h = (vals[i] / 100) * maxH;
             var bx = gx + 60 + i * 120;
             bars.push(S("rect", { x: bx, y: baseY, width: 76, height: 0, rx: 4,
               fill: i === 0 ? "#33404d" : (i === 1 ? C.blue : tc), opacity: 0.9 }, p));
             labs.push(TX(p, bx + 38, baseY + 24, labels[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
             vls.push(TX(p, bx + 38, baseY - h - 8, "", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
           }
           return { bars: bars, labs: labs, vls: vls, vals: vals, baseY: baseY, maxH: maxH };
         }
         var g1 = barGroup(40, "BFCL-MT overall (Qwen3-8B)", C.teal, [28.88, 37.00, 41.88], ["Base", "+SFT", "+SFT+RL"]);
         var g2 = barGroup(490, "ACEBench-Agent (Qwen3-8B)", C.blue, [60.00, 71.67, 72.50], ["Base", "+SFT", "+SFT+RL"]);
         var all = g1.labs.concat(g2.labs);
         var note = TX(gr, 480, 470, "SFT lifts every model; RL adds more. Gains hold zero-shot on held-out benchmarks.",
           { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.12, 0, 1));
             }
             var gs2 = [g1, g2];
             for (var gi = 0; gi < 2; gi++) {
               for (var i = 0; i < 3; i++) {
                 var e = clamp((t - 0.2 - (gi * 3 + i) * 0.05) / 0.3, 0, 1);
                 var h = (gs2[gi].vals[i] / 100) * gs2[gi].maxH * ease(e);
                 gs2[gi].bars[i].setAttribute("height", h);
                 gs2[gi].bars[i].setAttribute("y", gs2[gi].baseY - h);
                 gs2[gi].bars[i].setAttribute("opacity", e > 0 ? 0.9 : 0);
                 gs2[gi].vls[i].setAttribute("opacity", e > 0.95 ? 1 : 0);
                 gs2[gi].vls[i].setAttribute("y", gs2[gi].baseY - h - 8);
                 gs2[gi].vls[i].textContent = gs2[gi].vals[i].toFixed(2);
               }
             }
             note.setAttribute("opacity", clamp((t - 0.75) / 0.2, 0, 1));
           }
         };
       });

  /* ================= Scene 6: headline ================= */
  step("The headline: environments are a dataset problem - and datasets can be manufactured at scale.",
       "191 verified environments for ~$1 each; ~$0.06 per scenario; gains across three multi-turn benchmarks.",
       function (gr) {
         var tiles = [
           { x: 40, big: "191", lab: "verified environments", tc: C.teal },
           { x: 350, big: "~$1", lab: "API cost per environment", tc: C.blue },
           { x: 660, big: "3", lab: "benchmarks improved", tc: C.orange }
         ];
         var all = [];
         for (var i = 0; i < tiles.length; i++) {
           var p = panel(gr, tiles[i].x, 130, 260, 150, { stroke: tiles[i].tc });
           all.push(S("text", { x: tiles[i].x + 130, y: 205, "text-anchor": "middle",
             "font-size": 44, "font-weight": 800, fill: tiles[i].tc }, p));
           all[all.length - 1].textContent = tiles[i].big;
           all.push(TX(p, tiles[i].x + 130, 245, tiles[i].lab, { "font-size": 15, "text-anchor": "middle", fill: C.sub }));
         }
         var h1 = TX(gr, 480, 350, "EnvScaler: scale environments the way you scale data.",
           { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
         var h2 = TX(gr, 480, 385, "Mine -> generate -> stress-test -> scenario -> SFT + RL. All automated.",
           { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
         var h3 = TX(gr, 480, 430, "Code + data: github.com/RUC-NLPIR/EnvScaler", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
         all.push(h1, h2, h3);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
             }
           }
         };
       });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "EnvScaler", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Song et al. — Findings of ACL 2026 — environments for tool agents, manufactured like datasets", { "font-size": 14, fill: C.sub });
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
