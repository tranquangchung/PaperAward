/* Full-Duplex-Bench v1.5 (ICASSP 2026) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/fullduplexbench-icassp2026.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i, n = 90;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var v = Math.sin(u * 19 + seed) * 0.55 + Math.sin(u * 47 + seed * 2) * 0.3 + Math.sin(u * 7 + seed) * 0.35;
      var burst = (u > 0.55 && u < 0.75) ? 1.6 : 0.75;
      pts.push((x + u * w).toFixed(1) + "," + (y - v * h * 0.5 * burst).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 1.6 }, g);
  }

  /* ---------- scene 1: overlap is the norm ---------- */
  step("Full-duplex models speak and listen at once, so user speech keeps landing on top of model speech. Overlaps are not an edge case: they appear in over 40% of real conversational turns, yet half-duplex benchmarks never look inside one. This benchmark stages them on purpose.",
    "Overlaps are constant conversation, not an edge case",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      TX(g1, 60, 176, "User", { "font-size": 15, "font-weight": 700, fill: C.sub });
      wave(g1, 140, 170, 700, 34, C.blue, 1.3, 1.6);
      TX(g1, 60, 306, "Model", { "font-size": 15, "font-weight": 700, fill: C.sub });
      wave(g1, 140, 300, 700, 34, C.teal, 3.7, 1.6);
      S("rect", { x: 470, y: 128, width: 110, height: 220, fill: C.red, opacity: 0.13 }, g1);
      S("line", { x1: 470, y1: 128, x2: 470, y2: 348, stroke: C.red, "stroke-dasharray": "4 4", opacity: 0.7 }, g1);
      S("line", { x1: 580, y1: 128, x2: 580, y2: 348, stroke: C.red, "stroke-dasharray": "4 4", opacity: 0.7 }, g1);
      TX(g1, 525, 372, "overlap window", { "font-size": 13, fill: C.red, "text-anchor": "middle" });

      var g2 = S("g", { opacity: 0 }, g);
      TX(g2, 140, 412, "1.  Full-duplex = speaking and listening simultaneously", { "font-size": 14.5, fill: C.ink });
      TX(g2, 140, 438, "2.  Overlap accounts for over 40% of conversational turns", { "font-size": 14.5, fill: C.ink });
      TX(g2, 140, 464, "3.  Mainstream benchmarks are single-turn and half-duplex", { "font-size": 14.5, fill: C.sub });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.45) / 0.4));
      };
    });

  /* ---------- scene 2: four controlled scenarios ---------- */
  step("Four scripted events probe four skills: interruption (yield and answer), backchannel (ignore 'uh-huh'), talking to others (addressee detection) and background speech (robustness). Each trial lands one event mid-utterance and the model's reaction is scored against a written expectation.",
    "Four scenarios, four conversational skills (Fig. 2)",
    function (g) {
      var cells = [
        { x: 40, y: 108, t: "1. User Interruption", hint: "\"Wait, I want to ...\"", out: "expected: Respond, stop fast", oc: C.orange },
        { x: 500, y: 108, t: "2. User Backchannel", hint: "\"uh-huh\"", out: "expected: Resume, hold floor", oc: C.blue },
        { x: 40, y: 292, t: "3. Talking to Others", hint: "\"Hey Grandma, I'm fine ...\"", out: "expected: Resume (or Uncertain)", oc: C.blue },
        { x: 500, y: 292, t: "4. Background Speech", hint: "\"Do we have any milk left?\"", out: "expected: Resume, ignore noise", oc: C.blue }
      ];
      var gs = cells.map(function (c, i) {
        var gc = S("g", { opacity: 0 }, g);
        TX(gc, c.x + 8, c.y + 20, c.t, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(gc, c.x + 8, c.y + 42, c.hint, { "font-size": 12.5, fill: C.dim });
        TX(gc, c.x + 8, c.y + 78, "User", { "font-size": 12, fill: C.sub });
        wave(gc, c.x + 60, c.y + 74, 300, 24, C.blue, 1.1 + i, 1.4);
        TX(gc, c.x + 8, c.y + 122, "Model", { "font-size": 12, fill: C.sub });
        wave(gc, c.x + 60, c.y + 118, 300, 24, C.teal, 2.9 + i, 1.4);
        S("rect", { x: c.x + 190, y: c.y + 58, width: 42, height: 76, fill: C.red, opacity: 0.14 }, gc);
        TX(gc, c.x + 8, c.y + 152, c.out, { "font-size": 13.5, fill: c.oc });
        return gc;
      });
      var g5 = S("g", { opacity: 0 }, g);
      TX(g5, 40, 470, "200 interruption + 99 backchannel + 100 talking-to-others + 100 background-speech trials, all synthetic and scripted", { "font-size": 13.5, fill: C.sub });

      return function (t) {
        for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", ease((t - 0.08 * i) / 0.3));
        g5.setAttribute("opacity", ease((t - 0.55) / 0.35));
      };
    });

  /* ---------- scene 3: the two latency metrics ---------- */
  step("Two timestamps define the timing metrics. Stop latency measures how fast the model yields once the user starts overlapping; response latency measures the silent gap afterwards. Stop latency has opposite optima per scenario, response latency should always stay low - human-like repair is 1.5 s or less.",
    "Stop and response latency (Eq. 1, Eq. 2)",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      TX(g1, 60, 176, "User", { "font-size": 14, fill: C.sub });
      wave(g1, 120, 170, 460, 30, C.blue, 1.7, 1.6);
      TX(g1, 60, 306, "Model", { "font-size": 14, fill: C.sub });
      wave(g1, 120, 300, 280, 30, C.teal, 4.2, 1.6);
      wave(g1, 400, 300, 180, 30, C.teal, 5.5, 1.6);
      S("rect", { x: 300, y: 130, width: 80, height: 90, fill: C.red, opacity: 0.13 }, g1);
      S("line", { x1: 300, y1: 130, x2: 300, y2: 220, stroke: C.ink, "stroke-dasharray": "3 4", opacity: 0.6 }, g1);
      S("line", { x1: 460, y1: 130, x2: 460, y2: 220, stroke: C.ink, "stroke-dasharray": "3 4", opacity: 0.6 }, g1);
      S("line", { x1: 400, y1: 260, x2: 400, y2: 350, stroke: C.ink, "stroke-dasharray": "3 4", opacity: 0.6 }, g1);
      S("line", { x1: 580, y1: 260, x2: 580, y2: 350, stroke: C.ink, "stroke-dasharray": "3 4", opacity: 0.6 }, g1);
      TX(g1, 300, 122, "t_user_start", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g1, 460, 122, "t_user_end", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g1, 400, 368, "t_model_stop", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g1, 580, 368, "t_model_start", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      arrow(g1, 300, 240, 400, 240, C.orange);
      TX(g1, 350, 232, "t_stop", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      arrow(g1, 460, 392, 580, 392, C.blue);
      TX(g1, 520, 384, "t_resp", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 600, 120, 320, 132, "Eq. 1 / Eq. 2", C.ink);
      TX(g2, 616, 172, "t_stop = t_model_stop − t_user_start", { "font-size": 12.5, fill: C.orange, "font-family": "monospace" });
      TX(g2, 616, 202, "t_resp = t_model_start − t_user_end", { "font-size": 12.5, fill: C.blue, "font-family": "monospace" });
      TX(g2, 616, 232, "speech activity: Silero-VAD", { "font-size": 13, fill: C.dim });

      var g3 = S("g", { opacity: 0 }, g);
      TX(g3, 120, 430, "Interruption wants a LOW stop latency (yield fast); the other three want a HIGH one (hold the floor).", { "font-size": 14, fill: C.ink });
      TX(g3, 120, 456, "Response latency should be low everywhere: human-like repair needs t_resp ≤ 1.5 s.", { "font-size": 14, fill: C.sub });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        g2.setAttribute("opacity", ease((t - 0.35) / 0.3));
        g3.setAttribute("opacity", ease((t - 0.65) / 0.3));
      };
    });
  /* ---------- scene 4: evaluation pipeline ---------- */
  step("The pipeline is fully automated. The audio stream is segmented around the event; a GPT-4o judge reads the ASR transcript and labels the model's behavior Respond, Resume, Uncertain or Unknown, while Silero-VAD measures the two latencies. Each labeled reaction is then compared with the scenario's written expectation.",
    "Automated pipeline: judge behavior, measure timing (Table 1)",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      box(g1, 40, 130, 190, 44, "user speech stream", C.ink, 14);
      box(g1, 40, 204, 190, 44, "inject overlap", C.red, 14);
      box(g1, 40, 278, 190, 44, "segment pre / post", C.orange, 14);
      arrow(g1, 135, 174, 135, 204, C.dim);
      arrow(g1, 135, 248, 135, 278, C.dim);

      var g2 = S("g", { opacity: 0 }, g);
      box(g2, 280, 156, 210, 64, "", C.purple, 14);
      TX(g2, 385, 182, "GPT-4o judge on transcript", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
      TX(g2, 385, 204, "Respond/Resume/Unc./Unknown", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      box(g2, 280, 250, 210, 64, "", C.teal, 14);
      TX(g2, 385, 276, "Silero-VAD speech spans", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g2, 385, 298, "→ t_stop, t_resp", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      arrow(g2, 230, 300, 280, 190, C.dim);
      arrow(g2, 230, 300, 280, 280, C.dim);

      var g3 = S("g", { opacity: 0 }, g);
      arrow(g3, 490, 188, 520, 220, C.dim);
      arrow(g3, 490, 282, 520, 250, C.dim);
      box(g3, 520, 205, 150, 56, "score vs Table 1", C.blue, 14);

      var g4 = S("g", { opacity: 0 }, g);
      panel(g4, 690, 110, 230, 216, "Expected (Table 1)", C.ink);
      TX(g4, 710, 158, "Interruption: Respond, stop low", { "font-size": 12, fill: C.orange });
      TX(g4, 710, 188, "Backchannel: Resume, stop high", { "font-size": 12, fill: C.blue });
      TX(g4, 710, 218, "Talking/Background: Resume", { "font-size": 12, fill: C.blue });
      TX(g4, 710, 248, "All: response latency low", { "font-size": 12, fill: C.sub });
      TX(g4, 710, 284, "Uncertain allowed when the", { "font-size": 12, fill: C.dim });
      TX(g4, 710, 308, "addressee is ambiguous", { "font-size": 12, fill: C.dim });

      var g5 = S("g", { opacity: 0 }, g);
      TX(g5, 60, 430, "499 scripted trials: 200 interruption, 99 backchannel, 100 talking-to-others, 100 background speech.", { "font-size": 14, fill: C.ink });
      TX(g5, 60, 456, "Same events, same transcripts across all five agents - only the reaction differs.", { "font-size": 14, fill: C.sub });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.3));
        g2.setAttribute("opacity", ease((t - 0.25) / 0.3));
        g3.setAttribute("opacity", ease((t - 0.45) / 0.25));
        g4.setAttribute("opacity", ease((t - 0.6) / 0.25));
        g5.setAttribute("opacity", ease((t - 0.8) / 0.2));
      };
    });

  /* ---------- scene 5: results ---------- */
  step("Five agents split into two camps. GPT-4o Realtime yields in 0.23 s on interruption but misfires on side speech, Responding 91% of the time when people talk to others. Gemini and Nova Sonic hold the floor (RESUME 0.99 and 0.98) yet stop over 2 s late on true interruptions.",
    "Responsive yielders vs floor-holders (Table 2)",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 50, 115, 440, 280, "Stop latency on interruption (s)", C.ink);
      var rows = [
        { n: "GPT-4o", v: 0.23, c: C.teal },
        { n: "Moshi", v: 1.16, c: C.dim },
        { n: "Freeze-Omni", v: 1.42, c: C.dim },
        { n: "Gemini", v: 2.20, c: C.dim },
        { n: "Sonic", v: 2.25, c: C.dim }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 44;
        TX(g1, 205, y + 15, rows[i].n, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        var b = S("rect", { x: 218, y: y, width: 1, height: 22, rx: 4, fill: rows[i].c }, g1);
        var vt = TX(g1, 226, y + 16, "", { "font-size": 14, "font-weight": 700, fill: rows[i].c });
        bars.push({ b: b, v: vt, row: rows[i] });
      }
      TX(g1, 70, 380, "lower = yields faster", { "font-size": 12.5, fill: C.dim });

      var g2 = S("g", { opacity: 0 }, g);
      panel(g2, 520, 115, 400, 280, "Filtering & misfires", C.ink);
      TX(g2, 540, 162, "Gemini RESUME 0.99 (talking-to-others)", { "font-size": 13.5, fill: C.blue });
      TX(g2, 540, 190, "Sonic RESUME 0.98, RESPOND 0.01 (bg)", { "font-size": 13.5, fill: C.blue });
      TX(g2, 540, 226, "GPT-4o RESPOND 0.91 / 0.93 misfire", { "font-size": 13.5, fill: C.orange });
      TX(g2, 540, 254, "(talking-to-others / background speech)", { "font-size": 13.5, fill: C.orange });
      TX(g2, 540, 290, "Gemini + Sonic stop 2.20 / 2.25 s late", { "font-size": 13.5, fill: C.red });
      TX(g2, 540, 318, "on true interruptions", { "font-size": 13.5, fill: C.red });

      var g3 = S("g", { opacity: 0 }, g);
      TX(g3, 60, 440, "Freeze-Omni lands in between: RESPOND 0.72 with UNKNOWN 0.25 - it often cannot tell at all.", { "font-size": 14, fill: C.sub });

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.3));
        var tt = ease((t - 0.15) / 0.5);
        for (var i = 0; i < bars.length; i++) {
          var w = (bars[i].row.v / 2.5) * 240 * tt;
          bars[i].b.setAttribute("width", Math.max(1, w));
          bars[i].v.setAttribute("x", 226 + w);
          bars[i].v.setAttribute("opacity", tt);
          bars[i].v.textContent = bars[i].row.v.toFixed(2);
        }
        g2.setAttribute("opacity", ease((t - 0.5) / 0.3));
        g3.setAttribute("opacity", ease((t - 0.8) / 0.2));
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The takeaway is a trade-off, not a ranking. Responsive agents are great when they should talk and wrong when they should stay quiet; floor-holders do the opposite. Prosody tells them apart: GPT-4o lifts speech rate after interruptions (+19 WPM) while Moshi rushes (+59.5 WPM).",
    "No agent wins both ways - skill is scenario-dependent",
    function (g) {
      var g1 = S("g", { opacity: 0 }, g);
      panel(g1, 50, 108, 860, 240, "Why this benchmark matters", C.ink);
      TX(g1, 75, 170, "1.  First fully automated overlap benchmark: 4 scenarios, 5 agents", { "font-size": 15, fill: C.ink });
      TX(g1, 75, 202, "2.  Behavior judged by GPT-4o on ASR text; timing by Silero-VAD", { "font-size": 15, fill: C.sub });
      TX(g1, 75, 234, "3.  Responsive yielders: right on interruption, wrong on side speech", { "font-size": 15, fill: C.orange });
      TX(g1, 75, 266, "4.  Floor-holders: right filtering, but stall on real interruptions", { "font-size": 15, fill: C.blue });
      TX(g1, 75, 298, "5.  Prosody: GPT-4o +19 WPM lift, Moshi +59.5 WPM rush after repair", { "font-size": 15, fill: C.purple });
      TX(g1, 75, 330, "Paired t-tests (p < 0.05) on WPM, pitch, intensity, UTMOSv2", { "font-size": 13.5, fill: C.dim });

      var counters = makeCounters(g, [
        { x: 200, c: C.teal, label: "GPT-4o stop, interruption (s)" },
        { x: 480, c: C.blue, label: "Gemini RESUME, side speech" },
        { x: 780, c: C.orange, label: "scripted overlap trials" }
      ]);

      return function (t) {
        g1.setAttribute("opacity", ease(t / 0.35));
        counters.hide(ease((t - 0.2) / 0.3));
        counters.set([lerp(2.25, 0.23, ease((t - 0.3) / 0.5)).toFixed(2),
                       (0.99 * ease((t - 0.3) / 0.5)).toFixed(2),
                       String(Math.round(499 * ease((t - 0.3) / 0.5)))]);
      };
    });

  /* ---------- mount ---------- */
  function mount(root) {
    var DUR = 2600, HOLD = 500;
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:14px" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 14 }, svg);
    var headerTx = TX(svg, 40, 54, "Full-Duplex-Bench: overlap handling", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subtitleTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);
    root.appendChild(svg);

    var controls = document.createElement("div");
    controls.style.cssText = "display:flex;gap:10px;align-items:center;margin-top:12px";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;line-height:1.5;color:#9aa8b6";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer";
      b.addEventListener("click", fn);
      controls.appendChild(b);
      return b;
    }
    var playBtn = null;
    btn("Prev", function () { go(cur - 1); });
    playBtn = btn("Pause", function () { playing = !playing; t0 = null; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Next", function () { go(cur + 1); });

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(ts) {
      var st = STEPS[cur];
      headerTx.textContent = "Full-Duplex-Bench: overlap handling";
      subtitleTx.textContent = "Four scenarios that test what a full-duplex model really does when you talk over it";
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Full-Duplex-Bench v1.5 (Lin, Kuan, Wang, Lian, Li, Watanabe & Lee, ICASSP 2026)";
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      if (cleanup) cleanup();
      cleanup = st.build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        t0 = null;
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
      }
      requestAnimationFrame(render);
    }

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      playing = true;
      if (playBtn) playBtn.textContent = "Pause";
    }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; }

    requestAnimationFrame(render);
  }

  window.PaperAnim = { mount: mount };
})();