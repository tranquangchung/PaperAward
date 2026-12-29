/* dns2020-interspeech2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/asvspoof2017-interspeech2017.js.
 * Usage: <script src="assets/anim/dns2020-interspeech2020.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the benchmark gap ============ */
  step("Step 1 — The gap: in 2019 speech-enhancement papers could not compare. Test sets were synthetic mixtures of speech and noise recorded in different rooms, objective metrics (PESQ, POLQA, ViSQOL, SDR) correlated poorly with listening tests, and lab subjective tests were accurate but did not scale. No shared data, no shared test set, no shared metric.",
    "No common data, no common test set, no common metric.",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 176, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 14, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 182 + i * 26, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, "SYNTHETIC TEST SETS", C.orange, [
        "clean speech & noise",
        "recorded apart, mixed later",
        "fine on paper - but models",
        "degrade on real recordings"
      ]);
      card(348, "OBJECTIVE METRICS", C.blue, [
        "PESQ · POLQA · ViSQOL · SDR",
        "shown to not correlate",
        "well with subjective",
        "listening tests"
      ]);
      card(641, "LAB SUBJECTIVE TESTS", C.purple, [
        "accurate, but slow",
        "small sets, often not",
        "statistically significant",
        "cannot scale to 100s of clips"
      ]);
      a.push(TX(g, 55, 342, "The DNS Challenge built all three at once - data, blind test, and a scalable listening-test pipeline -", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 366, "and pushed 19 teams through it on the same terms.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "shared benchmarks in 2019" },
        { x: 480, c: C.teal, label: "teams competing in 2020" },
        { x: 760, c: C.blue, label: "common blind test set" }
      ]);
      cnt.set(["0", "19", "1"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the training data ============ */
  step("Step 2 — Training data: clean speech was mined from Librivox audiobooks (11,350 speakers), screened clip-by-clip with crowdsourced P.808 MOS, and cut down to the top quartile (4.3 <= MOS <= 5): ~500 h from 2150 speakers. Noise came from AudioSet, Freesound and DEMAND - speech-containing clips removed, classes balanced at 500+ clips each (~150 classes, ~70k clips). Mixtures draw SNR uniformly from 0 to 40 dB with segmental SNR.",
    "500 h clean speech · ~70k noise clips · SNR 0-40 dB.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      function box(x, y, w, title, sub, color) {
        a.push(S("rect", { x: x, y: y, width: w, height: 62, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + w / 2, y + 25, title, { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + w / 2, y + 47, sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      /* row 1: clean speech */
      box(55, 118, 250, "Librivox audiobooks", "11,350 volunteer readers", C.blue);
      arrow(305, 149, 340, 149, C.blue, g);
      box(340, 118, 250, "P.808 MOS screening", "10 x 10 s clips per chapter", C.purple);
      arrow(590, 149, 625, 149, C.purple, g);
      box(625, 118, 280, "top quartile kept", "MOS 4.3-5 · 500 h · 2150 speakers", C.teal);
      /* row 2: noise */
      box(55, 210, 250, "Raw noise sources", "AudioSet · Freesound · DEMAND · 2M clips", C.blue);
      arrow(305, 241, 340, 241, C.blue, g);
      box(340, 210, 250, "clean the pool", "drop speech · balance >= 500 / class", C.orange);
      arrow(590, 241, 625, 241, C.orange, g);
      box(625, 210, 280, "~150 classes · ~70k clips", "60k AudioSet + 10k Freesound/DEMAND", C.teal);
      /* row 3: mixing */
      box(55, 302, 850, "synthesis: 30 s mixtures", "SNR ~ U(0, 40) dB (segmental) · target RMS ~ U(-35, -15) dBFS · configurable open-source scripts", C.teal);
      a.push(TX(g, 55, 396, "Screening matters: raw audiobook quality spans MOS ~1 to ~5 (Fig. 1) - only the best quarter trains a model.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "clean hours (of 441 used)" },
        { x: 480, c: C.blue, label: "noise clips" },
        { x: 760, c: C.orange, label: "SNR range (dB)" }
      ]);
      cnt.set(["441 h", "~70k", "0-40"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — the test sets ============ */
  step("Step 3 — Test sets: the development set holds four categories of 300 clips - synthetic without reverb, synthetic with reverberation (room impulse responses with RT60 300-1300 ms), real recordings from Microsoft offices, and real noisy clips from AudioSet. The blind set holds 600 clips: 300 synthetic from unseen speech, noise and rooms, and 300 real recordings crowdsourced on MTurk in genuinely noisy places. The blind half decides the winners.",
    "Dev: 4 x 300 clips · Blind: 600 clips, half real.",
    function (g) {
      var a = [];
      function card(x, w, head, color, rows) {
        a.push(S("rect", { x: x, y: 118, width: w, height: 216, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 146, head, { "font-size": 14, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < rows.length; i++) {
          a.push(TX(g, x + 18, 176 + i * 34, rows[i][0], { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
          a.push(TX(g, x + 18, 193 + i * 34, rows[i][1], { "font-size": 12, fill: C.dim, opacity: 0 }));
        }
      }
      card(55, 420, "DEVELOPMENT TEST - 4 x 300 CLIPS", C.blue, [
        ["1 · synthetic, no reverb", "Graz clean speech · 12 VoIP noise categories"],
        ["2 · synthetic + reverb", "RT60 300-1300 ms · SNR 0-25 dB"],
        ["3 · real - Microsoft", "open offices & conference rooms"],
        ["4 · real - AudioSet", "hand-picked call-relevant noise"]
      ]);
      card(505, 400, "BLIND TEST - 600 CLIPS", C.teal, [
        ["300 synthetic", "unseen speech, noise, room impulses"],
        ["300 real - MTurk", "crowdsourced; varied devices & speakerphones"],
        ["decides the winners", "objective scores never do"]
      ]);
      a.push(TX(g, 55, 366, "Real recordings matter: speech and noise captured at the same mic, in the same room - impossible to fake synthetically.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "dev categories x 300" },
        { x: 480, c: C.teal, label: "blind clips" },
        { x: 760, c: C.orange, label: "real blind clips" }
      ]);
      cnt.set(["4 x 300", "600", "300"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — the P.808 framework ============ */
  step("Step 4 — Subjective evaluation at scale: an open-source ITU-T P.808 implementation on MTurk. Raters pass hearing and environment tests before starting (5x faster onboarding), see gold clips and trapping questions to filter spammers, face hourly comparison checks, and are capped per hour. Validated against the ITU Supplement 23 lab database: Spearman 0.90 overall - 0.93 and 0.87 across two repeat runs.",
    "Crowdsourced MOS, lab-grade accuracy: Spearman 0.90.",
    function (g) {
      var a = [];
      /* left card: guards */
      a.push(S("rect", { x: 55, y: 118, width: 420, height: 226, rx: 10, fill: "rgba(192,132,252,0.04)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 73, 146, "P.808 CROWDSOURCING GUARDS", { "font-size": 14, "font-weight": 800, fill: C.purple, opacity: 0 }));
      var guards = [
        "hearing + environment tests before rating",
        "gold clips & trapping questions filter spammers",
        "hourly comparison checks re-verify raters",
        "per-hour rating caps fight fatigue"
      ];
      for (var i = 0; i < guards.length; i++) {
        a.push(TX(g, 73, 178 + i * 27, "·  " + guards[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 73, 292, "immediate qualification after testing:", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 73, 312, "rating speed ~5x faster than separate stages", { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      /* right card: validation bars */
      a.push(S("rect", { x: 505, y: 118, width: 400, height: 226, rx: 10, fill: "rgba(45,212,167,0.04)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 523, 146, "VALIDATION vs LAB MOS (TABLE 1)", { "font-size": 14, "font-weight": 800, fill: C.teal, opacity: 0 }));
      var rows = [
        { l: "Spearman (overall)", v: 0.90 },
        { l: "ITU Supp 23, run 1", v: 0.93 },
        { l: "ITU Supp 23, run 2", v: 0.87 }
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 168 + i * 52;
        a.push(TX(g, 523, y + 14, rows[i].l, { "font-size": 13, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: 523, y: y + 22, width: rows[i].v * 330, height: 14, rx: 3, fill: i === 0 ? C.teal : C.blue, opacity: 0 }, g));
        a.push(TX(g, 523 + rows[i].v * 330 + 8, y + 34, rows[i].v.toFixed(2), { "font-size": 13.5, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      a.push(TX(g, 523, 330, "repeat runs: separate days, <10% raters overlap", { "font-size": 12, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "guard layers per rater" },
        { x: 480, c: C.teal, label: "Spearman vs lab MOS" },
        { x: 760, c: C.blue, label: "faster rating onboarding" }
      ]);
      cnt.set(["4", "0.90", "~5x"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — tracks, baseline, protocol ============ */
  step("Step 5 — Rules: Track 1 (real-time) must process a T-ms frame (T <= 40 ms) in under T/2 ms on an Intel i5 quad-core at 2.4 GHz, at most 40 ms lookahead; Track 2 has no compute limit. The baseline NSNet - a GRU predicting per-frame gains from log power spectra - runs in 0.16 ms per frame. Phase 1 rated all 28 submissions plus noisy with 10 raters per clip (CI 0.02); phase 2 re-rated the top 3 RT and top 4 NRT; ANOVA at 0.05 broke ties toward the simpler model.",
    "RT: under T/2 ms per frame · ANOVA at 0.05 decides.",
    function (g) {
      var a = [];
      function card(x, y, w, h, head, color, lines) {
        a.push(S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 16, y + 26, head, { "font-size": 13.5, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 16, y + 52 + i * 24, lines[i], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, 116, 285, 150, "TRACK 1 · REAL-TIME", C.teal, [
        "runtime < T/2 ms per frame",
        "T <= 40 ms · lookahead <= 40 ms",
        "Intel i5 quad-core @ 2.4 GHz"
      ]);
      card(355, 116, 250, 150, "TRACK 2 · NON-REAL-TIME", C.blue, [
        "no compute limit",
        "deeper models allowed -",
        "chase pure quality"
      ]);
      card(620, 116, 285, 150, "BASELINE · NSNET (GRU)", C.orange, [
        "log power spectra -> gains",
        "0.16 ms per 20 ms frame",
        "ONNX runtime, open model"
      ]);
      card(55, 282, 850, 108, "TWO-PHASE PROTOCOL", C.purple, [
        "phase 1: all 28 submissions + noisy, one P.808 run, 10 raters/clip -> 95% CI 0.02",
        "phase 2: top 3 RT + top 4 NRT re-rated, 20 ratings total -> CI 0.01; ANOVA p < 0.05 = significant",
        "overlap in NRT 2nd place (Teams 17 & 29, p = 0.27) -> simpler model takes the higher prize"
      ]);
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "RT budget per frame" },
        { x: 480, c: C.orange, label: "baseline per 20 ms frame" },
        { x: 760, c: C.purple, label: "significance threshold" }
      ]);
      cnt.set(["T/2 ms", "0.16 ms", "0.05"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — the leaderboard ============ */
  step("Step 6 — Headline: on the blind set the noisy reference scores MOS 2.85 overall; the best system (Team 9, NRT) reaches 3.52 - a dMOS of +0.67 with a 95% CI of 0.01. The shared NSNet baseline adds almost nothing (dMOS 0.02, and -0.14 on reverb), while Team 33's NRT model scores -0.49: enhancement can make calls worse than doing nothing. Reverb lags in every row - the hardest condition is reverberant noise.",
    "Best dMOS +0.67 (Team 9) · baseline +0.02 · worst -0.49.",
    function (g) {
      var a = [], i;
      a.push(TX(g, 55, 132, "overall dMOS on the blind set - phase 2 (Table 3, selected)", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 }));
      var zero = 430, scale = 330; /* px per unit dMOS */
      a.push(S("line", { x1: zero, y1: 144, x2: zero, y2: 372, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      var rows = [
        { l: "Team 9 · NRT (best)", v: 0.67, c: C.teal },
        { l: "Team 29 · RT", v: 0.57, c: C.teal },
        { l: "Team 9 · RT", v: 0.54, c: C.blue },
        { l: "Team 17 · NRT", v: 0.53, c: C.blue },
        { l: "Team 14 · NRT", v: 0.49, c: C.blue },
        { l: "NSNet baseline", v: 0.02, c: C.grey },
        { l: "Team 33 · NRT (worst)", v: -0.49, c: C.red }
      ];
      for (i = 0; i < rows.length; i++) {
        var y = 156 + i * 31;
        var w = Math.abs(rows[i].v) * scale;
        a.push(TX(g, 218, y + 14, rows[i].l, { "font-size": 13, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        var x = rows[i].v >= 0 ? zero : zero - w;
        a.push(S("rect", { x: x, y: y, width: w, height: 19, rx: 3, fill: rows[i].c, opacity: 0 }, g));
        var d = (rows[i].v >= 0 ? "+" : "-") + Math.abs(rows[i].v).toFixed(2);
        var vx = rows[i].v >= 0 ? zero + w + 8 : zero - w - 8;
        a.push(TX(g, vx, y + 14, d, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": rows[i].v >= 0 ? "start" : "end", opacity: 0 }));
      }
      a.push(TX(g, 55, 396, "Noisy reference MOS: 2.85 overall (synthetic 3.13 · real 2.83 · reverb 2.64). Reverb dMOS trails in nearly every row.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "best overall MOS (Team 9)" },
        { x: 480, c: C.teal, label: "best dMOS" },
        { x: 760, c: C.red, label: "worse than doing nothing" }
      ]);
      cnt.set(["3.52", "+0.67", "-0.49"]);
      var fade = makeFader(a);
      return { update: fade };
    });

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
    TX(svg, 40, 54, "DNS Challenge 2020: one benchmark for noise suppression", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Reddy, Gopal, Cutler et al. (Microsoft) · Interspeech 2020", { "font-size": 17, fill: C.sub });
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