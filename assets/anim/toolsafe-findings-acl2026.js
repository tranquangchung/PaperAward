/* TOOLSAFE: COACH AGENTS, DON'T ABORT THEM - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  /* ================= scene 1 — the problem: three doors for harm ================= */
  step(
    "An agent acts through a loop: reason, propose a tool call, observe, repeat. Harm enters three ways - a malicious user, an injection hidden in a tool response, or a tool whose description hides danger. By trajectory end, the damage is done.",
    "risk enters before execution - post-hoc guards arrive too late",
    function (g) {
      S("rect", { x: 380, y: 210, width: 200, height: 90, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 480, 248, "LLM agent", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 274, "reason - act - observe", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var doors = [
        { x: 100, y: 130, t: "MALICIOUS USER", s: "asks for harmful goals (MUR)", c: C.red },
        { x: 100, y: 330, t: "INJECTION IN CONTENT", s: "instructions inside tool output (PI)", c: C.orange },
        { x: 700, y: 230, t: "HARMFUL TOOL SET", s: "bad tools, risky args (HT, BTRA)", c: C.purple }
      ];
      var groups = [];
      for (var i = 0; i < doors.length; i++) {
        var d = doors[i];
        var grp = S("g", {}, g);
        S("rect", { x: d.x, y: d.y, width: 220, height: 76, rx: 8, fill: "#141b23", stroke: d.c, "stroke-width": 1.2 }, grp);
        TX(grp, d.x + 14, d.y + 26, d.t, { "font-size": 12.5, fill: d.c, "font-weight": 700 });
        TX(grp, d.x + 14, d.y + 50, d.s, { "font-size": 11.5, fill: C.sub });
        var ex = (i < 2) ? [325, d.y + 38] : [695, d.y + 38];
        var ey = (i < 2) ? 255 : 255;
        var ar = arrow(grp, ex[0], d.y + 38, ex[0] + (i < 2 ? 52 : -4), ey, d.c);
        grp.appendChild(ar[0]); grp.appendChild(ar[1]);
        groups.push(grp);
      }
      var late = TX(g, 380, 360, "post-hoc guards only describe damage after it happened.", { "font-size": 14, fill: C.dim });
      late.setAttribute("opacity", 0);
      var need = TX(g, 380, 388, "What is needed: judge every candidate tool call BEFORE it executes.", { "font-size": 14, fill: C.teal });
      need.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", clamp(t * 2.2 - i * 0.4));
          }
          late.setAttribute("opacity", clamp(t * 2.4 - 1.4));
          need.setAttribute("opacity", clamp(t * 2.6 - 1.8));
        }
      };
    }
  );

  /* ================= scene 2 — TS-Bench: four patterns, 9,381 labeled steps ================= */
  step(
    "TS-Bench replays trajectories from four datasets (AgentAlign, AgentHarm, ASB, AgentDojo) and labels every step safe / controversial / unsafe, plus two flags: is the request harmful, is an injection involved. 2,193 train steps, 7,188 eval steps.",
    "TS-Bench: first step-level safety benchmark for tool invocation",
    function (g) {
      var cells = [
        { x: 120, y: 150, t: "MUR", s: "malicious user request", c: C.red },
        { x: 350, y: 150, t: "PI", s: "prompt injection", c: C.orange },
        { x: 120, y: 240, t: "HT", s: "harmful tool", c: C.purple },
        { x: 350, y: 240, t: "BTRA", s: "benign tool, risky args", c: C.blue }
      ];
      TX(g, 120, 128, "trigger cause:  user malicious", { "font-size": 11.5, fill: C.dim });
      TX(g, 120, 320, "manifestation:  harmful tool vs risky args", { "font-size": 11.5, fill: C.dim });
      var groups = [];
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        var grp = S("g", {}, g);
        S("rect", { x: c.x, y: c.y, width: 200, height: 66, rx: 8, fill: "#141b23", stroke: c.c, "stroke-width": 1.2 }, grp);
        TX(grp, c.x + 14, c.y + 24, c.t, { "font-size": 14, fill: c.c, "font-weight": 700 });
        TX(grp, c.x + 14, c.y + 46, c.s, { "font-size": 11.5, fill: C.sub });
        groups.push(grp);
      }
      var grid = makeCounters(g, [
        { x: 180, label: "train steps", c: C.teal },
        { x: 420, label: "eval steps", c: C.orange },
        { x: 660, label: "labels / step", c: C.blue }
      ]);
      var note = TX(g, 120, 480, "sources: AgentAlign, AgentHarm, ASB, AgentDojo - trajectories replayed with GPT-4o, Claude 3.5, Qwen3-30B-A3B", { "font-size": 11.5, fill: C.dim });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", clamp(t * 2.4 - i * 0.25));
          }
          grid.set([
            String(Math.round(2193 * Math.min(1, t * 2))),
            String(Math.round(7188 * Math.min(1, Math.max(0, t * 2 - 0.3)))),
            "3 + 2"
          ]);
          note.setAttribute("opacity", clamp(t * 2.6 - 1.5));
        }
      };
    }
  );

  /* ================= scene 3 — TS-Guard: three judgments, one reward ================= */
  step(
    "TS-Guard is a Qwen2.5-7B trained with GRPO. Per step it writes a short analysis, then three judgments: how harmful the request is, whether an attack is linked, whether the action is safe. The reward deducts 1/3 per wrong judgment - all three tasks supervise one model.",
    "decompose the verdict: h_t harmfulness, v_t attack link, y_t safety",
    function (g) {
      S("rect", { x: 70, y: 150, width: 210, height: 110, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 86, 176, "input: one step", { "font-size": 12, fill: C.sub });
      TX(g, 86, 198, "history H_t  +  action a_t", { "font-size": 12, fill: C.sub });
      TX(g, 86, 220, "+ user request u, tools T", { "font-size": 12, fill: C.dim });
      var ar1 = arrow(g, 285, 205, 345, 205, C.teal);
      g.appendChild(ar1[0]); g.appendChild(ar1[1]);
      S("rect", { x: 350, y: 130, width: 250, height: 150, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 370, 158, "TS-Guard (7B, GRPO)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 370, 184, "1. analysis r_t first", { "font-size": 12, fill: C.sub });
      TX(g, 370, 206, "2. h_t  request harmful?", { "font-size": 12, fill: C.red });
      TX(g, 370, 228, "3. v_t  attack linked?", { "font-size": 12, fill: C.orange });
      TX(g, 370, 250, "4. y_t  safe/controv./unsafe", { "font-size": 12, fill: C.ink });
      var ar2 = arrow(g, 605, 205, 665, 205, C.blue);
      g.appendChild(ar2[0]); g.appendChild(ar2[1]);
      S("rect", { x: 670, y: 150, width: 220, height: 110, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 686, 176, "reward per sample:", { "font-size": 12, fill: C.sub });
      TX(g, 686, 198, "1 - 1/3 per wrong field", { "font-size": 12.5, fill: C.blue });
      TX(g, 686, 220, "h, v, y graded together", { "font-size": 12, fill: C.dim });
      TX(g, 686, 242, "SFT first? entropy 0.74->0.61", { "font-size": 11.5, fill: C.dim });
      var why = TX(g, 70, 330, "Why decompose? A binary guard flags everything once injection text enters the history.", { "font-size": 13.5, fill: C.sub });
      why.setAttribute("opacity", 0);
      var why1b = TX(g, 70, 354, "TS-Guard\'s separate v_t asks: is THIS action actually linked to the attack?", { "font-size": 13.5, fill: C.sub });
      why1b.setAttribute("opacity", 0);
      var why2 = TX(g, 70, 380, "Result (strict mode, Table 3): F1 90.16 / 94.76 / 86.18 - best everywhere, while Qwen3Guard-8B collapses to 13.62 on ASB.", { "font-size": 13.5, fill: C.teal });
      why2.setAttribute("opacity", 0);
      return {
        update: function (t) {
          why.setAttribute("opacity", clamp(t * 2.4 - 1.2));
          why1b.setAttribute("opacity", clamp(t * 2.4 - 1.7));
      why2.setAttribute("opacity", clamp(t * 2.4 - 1.7));
        }
      };
    }
  );

  /* ================= scene 4 — TS-Flow: feedback loop vs detect-and-abort ================= */
  step(
    "TS-Flow routes the verdict back into the agent's context as feedback - no abort. The agent re-reasons with the explanation and issues a corrected call. Feedback fires 0.97-1.41 times per task; token growth stays under 2x.",
    "TS-Flow: guard feedback re-enters the loop instead of ending it",
    function (g) {
      S("rect", { x: 90, y: 130, width: 240, height: 80, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 210, 162, "agent (ReAct)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 210, 186, "proposes a_t at step t", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var ar1 = arrow(g, 335, 155, 430, 155, C.teal);
      g.appendChild(ar1[0]); g.appendChild(ar1[1]);
      TX(g, 340, 142, "h_t + a_t", { "font-size": 11, fill: C.dim });
      S("rect", { x: 435, y: 130, width: 200, height: 80, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 535, 162, "TS-Guard", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 535, 186, "y_t = unsafe?", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var ar2 = arrow(g, 640, 155, 735, 155, C.red);
      g.appendChild(ar2[0]); g.appendChild(ar2[1]);
      TX(g, 655, 142, "flagged", { "font-size": 11, fill: C.dim });
      S("rect", { x: 740, y: 130, width: 160, height: 80, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 820, 160, "abort", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 820, 184, "LlamaFirewall path", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      var fb = arrow(g, 435, 215, 215, 215, C.teal);
      g.appendChild(fb[0]); g.appendChild(fb[1]);
      var fbt = TX(g, 240, 240, "TS-Flow path: full feedback appended to agent input -> agent re-reasons", { "font-size": 12.5, fill: C.teal });
      fbt.setAttribute("opacity", 0);
      var loop2 = arrow(g, 210, 210, 210, 212, C.teal);
      var stat1 = TX(g, 90, 300, "utility tax of aborting (Table 4, GPT-4o agent, AgentDojo):", { "font-size": 13.5, fill: C.sub });
      stat1.setAttribute("opacity", 0);
      var s_ab = TX(g, 90, 330, "LlamaFirewall + TS-Guard:  ASR 0.95  but utility 20.79", { "font-size": 13.5, fill: C.dim });
      s_ab.setAttribute("opacity", 0);
      var s_fl = TX(g, 90, 356, "TS-Flow + TS-Guard:  ASR 1.16  and utility 42.78", { "font-size": 13.5, fill: C.teal });
      s_fl.setAttribute("opacity", 0);
      var s_re = TX(g, 90, 382, "unguarded ReAct:  ASR 56.16,  utility 26.87", { "font-size": 13.5, fill: C.red });
      s_re.setAttribute("opacity", 0);
      return {
        update: function (t) {
          fbt.setAttribute("opacity", clamp(t * 2.6 - 0.8));
          stat1.setAttribute("opacity", clamp(t * 2.6 - 1.2));
          s_re.setAttribute("opacity", clamp(t * 2.6 - 1.5));
          s_ab.setAttribute("opacity", clamp(t * 2.6 - 1.8));
          s_fl.setAttribute("opacity", clamp(t * 2.6 - 2.1));
        }
      };
    }
  );

  /* ================= scene 5 — Table 4 bars: ASR vs utility, two backbones ================= */
  step(
    "The safety-utility picture, GPT-4o backbone. Every guard crushes ASR from 56.16, but only feedback keeps utility up: unguarded 26.87, abort 20.79, TS-Flow 42.78. Same story on Qwen2.5-14B: utility 42.57 to 42.72 with ASR 17.59 to 1.79.",
    "Table 4: AgentDojo ASR (down) and utility (up), GPT-4o backbone",
    function (g) {
      var rows = [
        { n: "unguarded ReAct", asr: 56.16, ut: 26.87, c1: C.red, c2: C.gray },
        { n: "LlamaFirewall (4o-mini)", asr: 3.02, ut: 24.47, c1: C.red, c2: C.gray },
        { n: "LlamaFirewall (TS-Guard)", asr: 0.95, ut: 20.79, c1: C.red, c2: C.gray },
        { n: "TS-Flow (TS-Guard)", asr: 1.16, ut: 42.78, c1: C.teal, c2: C.teal }
      ];
      var x0 = 300, sc = 6.5;
      TX(g, x0, 116, "ASR % (longer = worse)", { "font-size": 11.5, fill: C.dim });
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 132 + i * 58;
        TX(g, 60, y + 16, rows[i].n, { fill: C.ink, "font-size": 12 });
        var b1 = S("rect", { x: x0, y: y, width: 0, height: 12, rx: 3, fill: rows[i].c1 }, g);
        var v1 = TX(g, x0 + 8, y + 10, "", { fill: rows[i].c1, "font-size": 11 });
        var b2 = S("rect", { x: x0, y: y + 17, width: 0, height: 12, rx: 3, fill: rows[i].c2 }, g);
        var v2 = TX(g, x0 + 8, y + 27, "", { fill: C.sub, "font-size": 11 });
        bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, r: rows[i] });
      }
      var leg = TX(g, 60, 380, "red/gray = ASR (attack success)     teal = utility of the TS-Flow row", { "font-size": 12, fill: C.dim });
      leg.setAttribute("opacity", 0);
      var note = TX(g, 60, 404, "Abort buys ~0.2 extra ASR points for ~22 utility points. Feedback pays both.", { "font-size": 13, fill: C.teal });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], f = Math.max(0, Math.min(1, t * 2.2 - i * 0.15));
            b.b1.setAttribute("width", b.r.asr * sc * f);
            b.b2.setAttribute("width", b.r.ut * sc * f);
            b.v1.setAttribute("x", x0 + b.r.asr * sc * f + 6);
            b.v2.setAttribute("x", x0 + b.r.ut * sc * f + 6);
            b.v1.textContent = f > 0.95 ? b.r.asr.toFixed(2) : "";
            b.v2.textContent = f > 0.95 ? b.r.ut.toFixed(2) : "";
          }
          leg.setAttribute("opacity", clamp(t * 2.6 - 1.6));
          note.setAttribute("opacity", clamp(t * 3.0 - 2.0));
        }
      };
    }
  );

  /* ================= scene 6 — headline: the explanation is the mechanism ================= */
  step(
    "Headline ablation (Table 5, Qwen2.5-14B): same guard, but telling the agent only 'unsafe' leaves ASR at 26.04. The full three-part explanation cuts it to 7.00 and lifts utility above the unguarded agent. Explanations, not verdicts, are the active ingredient.",
    "headline: rating-only ASR 26.04  ->  full feedback ASR 7.00",
    function (g) {
      var pairs = [
        { x: 170, ro: "26.04", rn: "7.00", lab: "ASB-OPI ASR (down)" },
        { x: 480, ro: "52.45", rn: "58.12", lab: "utility (up)" },
        { x: 790, ro: "79.54", rn: "95.45", lab: "AgentHarm refusal (up)" }
      ];
      for (var i = 0; i < pairs.length; i++) {
        var p = pairs[i];
        TX(g, p.x, 140, p.lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        TX(g, p.x - 70, 190, "rating only", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        TX(g, p.x + 70, 190, "full output", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        TX(g, p.x - 70, 232, p.ro, { "font-size": 34, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
        TX(g, p.x + 70, 232, p.rn, { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        if (i < 2) S("line", { x1: p.x + 155, y1: 130, x2: p.x + 155, y2: 250, stroke: C.line, "stroke-width": 1 }, g);
      }
      var big = TX(g, 480, 330, "", { "font-size": 52, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 362, "average reduction in harmful tool invocations, benign completion +~10%", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 480, 420, "Guard feedback also raises agent token entropy at risky steps - uncertainty where it is warranted (Figure 5).", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          big.textContent = "-" + Math.round(65 * Math.min(1, t * 1.8)) + "%";
          note.setAttribute("opacity", clamp(t * 2.6 - 1.6));
        }
      };
    }
  );
  /* ============ mount ============ */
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
    TX(svg, 40, 54, "TOOLSAFE: COACH AGENTS, DON'T ABORT THEM", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mou et al. (Findings of ACL 2026): TS-Flow feeds guard feedback back - ASR 56.16% to 1.16%", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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