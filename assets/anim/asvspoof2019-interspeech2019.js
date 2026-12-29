/* ASVspoof 2019: Future Horizons in Spoofed and Fake Audio Detection (Interspeech 2019)
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/asvspoof2019-interspeech2019.js"></script>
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

  /* ---------- palette (same dark card as the other animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — threat model: three attack families ============ */
  step("Spoofing threats come in three families — text-to-speech, voice conversion, and replay. ASVspoof 2019 drew 63 teams, the largest in the challenge's history.",
    "Three attack families — TTS, voice conversion, replay — target speaker verification systems",
    function (g) {
      var defs = [
        { x: 60, col: C.teal, name: "TTS", d1: "speech synthesised from text", d2: "no attacker voice involved" },
        { x: 350, col: C.blue, name: "VC", d1: "voice conversion of a sample", d2: "re-spoken as another speaker" },
        { x: 640, col: C.orange, name: "Replay", d1: "recorded speech played back", d2: "through loudspeakers + mics" }
      ];
      var cards = [], i, j;
      for (i = 0; i < 3; i++) {
        var d = defs[i];
        var card = S("g", { opacity: 0 }, g);
        S("rect", { x: d.x, y: 130, width: 260, height: 180, rx: 10, fill: "#131a22", stroke: C.line }, card);
        TX(card, d.x + 20, 172, d.name, { "font-size": 24, "font-weight": 800, fill: d.col });
        TX(card, d.x + 20, 210, d.d1, { "font-size": 15, fill: C.sub });
        TX(card, d.x + 20, 234, d.d2, { "font-size": 15, fill: C.sub });
        /* mini waveform */
        var wd = "M" + (d.x + 20) + ",280";
        for (j = 1; j <= 44; j++) {
          wd += " L" + (d.x + 20 + j * 5) + "," +
            (280 + Math.sin(j * 1.1 + i) * 9 * (0.35 + 0.65 * Math.abs(Math.sin(j * 0.37 + i * 2))));
        }
        S("path", { d: wd, fill: "none", stroke: d.col, "stroke-width": 1.6, "stroke-opacity": 0.75 }, card);
        cards.push(card);
      }
      TX(g, 60, 352, "63 teams entered — the most in ASVspoof history", { "font-size": 15, fill: C.sub });
      TX(g, 60, 380, "Attack audio came from 17 synthesis systems: 6 known, 11 unknown to the entrants", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "teams entered" },
        { x: 480, c: C.blue, label: "attack systems" },
        { x: 790, c: C.orange, label: "attack families" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) {
            var e = ease(clamp((t - i * 0.16) * 2.6, 0, 1));
            cards[i].setAttribute("opacity", e);
            cards[i].setAttribute("transform", "translate(0," + (1 - e) * 14 + ")");
          }
          ctr.set([
            t > 0.25 ? "63" : "",
            t > 0.5 ? "17" : "",
            t > 0.75 ? "3" : ""
          ]);
        }
      };
    });

  /* ============ scene 2 — the two scenarios: LA vs PA ============ */
  step("Two scenarios. Logical access (LA): attack audio is fed straight into the ASV. Physical access (PA): replay is recorded through 27 acoustic and 9 loudspeaker configurations. Both share one ASV: x-vector + PLDA.",
    "LA: 13 attacks fed directly · PA: 27 acoustic × 9 replay configs · shared ASV = x-vector + PLDA",
    function (g) {
      function panel(x, title, col, lines) {
        var p = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 125, width: 390, height: 235, rx: 10, fill: "#131a22", stroke: C.line }, p);
        TX(p, x + 20, 162, title, { "font-size": 18, "font-weight": 800, fill: col });
        for (var i = 0; i < lines.length; i++)
          TX(p, x + 20, 200 + i * 30, lines[i], { "font-size": 15, fill: C.sub });
        return p;
      }
      var pl = panel(60, "LA — logical access", C.teal, [
        "attack audio fed straight into the ASV",
        "database: VCTK — 107 speakers (46 M, 61 F)",
        "20 train / 10 dev / 48 eval speakers",
        "13 attacks in evaluation (A16, A19 known)"
      ]);
      var pr = panel(510, "PA — physical access", C.orange, [
        "replay recorded through real rooms",
        "3 room sizes × 3 reverbs × 3 distances",
        "× 9 loudspeaker replay configurations",
        "9 replay attacks in evaluation"
      ]);
      var note = TX(g, 60, 392, "Shared ASV for both: x-vector embeddings + PLDA, adapted on in-domain bona fide data",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "VCTK speakers" },
        { x: 480, c: C.orange, label: "acoustic × replay configs" },
        { x: 790, c: C.blue, label: "attack systems" }
      ]);
      return {
        update: function (t) {
          pl.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
          pr.setAttribute("opacity", ease(clamp((t - 0.2) * 3, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.5) * 3, 0, 1)));
          ctr.set([
            t > 0.25 ? "107" : "",
            t > 0.5 ? "27×9" : "",
            t > 0.75 ? "17" : ""
          ]);
        }
      };
    });

  /* ============ scene 3 — the tandem metric: t-DCF ============ */
  step("The tandem view: the countermeasure gate decides spoof vs real, then a fixed ASV (x-vector + PLDA) scores. t-DCF combines both errors, weighted by β, minimised over the gate threshold.",
    "CM gate → x-vector → PLDA → decision; t-DCF = β·P_miss + P_fa minimised over threshold s",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", {
        id: "asv19-arw", viewBox: "0 0 10 10", refX: 9, refY: 5,
        markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
      }, defs);
      S("path", { d: "M0,0 L10,5 L0,10 z", fill: C.orange }, mk);

      function box(x, w, stroke, t1, t2) {
        var b = S("g", { opacity: 0 }, g);
        var sw = (stroke === C.teal || stroke === C.orange) ? 2 : 1;
        S("rect", { x: x, y: 170, width: w, height: 70, rx: 10, fill: "#131a22", stroke: stroke, "stroke-width": sw }, b);
        TX(b, x + w / 2, 200, t1, { "font-size": 17, "font-weight": 800, fill: stroke, "text-anchor": "middle" });
        TX(b, x + w / 2, 224, t2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return b;
      }
      var cm = box(210, 170, C.teal, "Countermeasure", "the CM under test");
      var xvec = box(430, 130, C.line, "x-vector", "embeddings");
      var plda = box(610, 110, C.line, "PLDA", "scoring");
      var dec = box(770, 130, C.orange, "decision", "bona fide vs spoof");
      TX(g, 60, 205, "test utterance", { "font-size": 15, fill: C.sub });

      var segs = [[165, 205], [380, 430], [560, 610], [720, 770]];
      var arrows = [], i;
      for (i = 0; i < segs.length; i++) {
        arrows.push(S("line", {
          x1: segs[i][0], y1: 205, x2: segs[i][0], y2: 205, opacity: 0,
          stroke: C.orange, "stroke-width": 2, "marker-end": "url(#asv19-arw)"
        }, g));
      }

      var fml = S("text", { x: 60, y: 305, "font-size": 20, "font-weight": 600, fill: C.ink, opacity: 0 }, g);
      fml.textContent = "t-DCF(s) = β · P";
      var f1s = S("tspan", { "font-size": 13, dy: 5 }, fml); f1s.textContent = "miss";
      var f1t = S("tspan", { dy: -5 }, fml); f1t.textContent = "(s) + P";
      var f2s = S("tspan", { "font-size": 13, dy: 5 }, fml); f2s.textContent = "fa";
      var f2t = S("tspan", { dy: -5 }, fml); f2t.textContent = "(s)";

      var n1 = TX(g, 60, 340, "β weighs the cost of accepting a spoof against rejecting a real user — it depends on the application",
        { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 366, "Minimised over the CM threshold s (oracle calibration); CM EER is reported only as a secondary metric",
        { "font-size": 15, fill: C.dim, opacity: 0 });

      return {
        update: function (t) {
          var offs = [0.08, 0.2, 0.32, 0.44];
          var bs = [cm, xvec, plda, dec];
          for (var i = 0; i < bs.length; i++) {
            var e = ease(clamp((t - offs[i]) * 3.5, 0, 1));
            bs[i].setAttribute("opacity", e);
            bs[i].setAttribute("transform", "translate(0," + (1 - e) * 10 + ")");
          }
          for (var j = 0; j < arrows.length; j++) {
            var ea = ease(clamp((t - 0.15 - j * 0.12) * 3.5, 0, 1));
            arrows[j].setAttribute("x2", lerp(segs[j][0], segs[j][1], ea));
            arrows[j].setAttribute("opacity", ea > 0 ? 1 : 0);
          }
          fml.setAttribute("opacity", ease(clamp((t - 0.6) * 3, 0, 1)));
          n1.setAttribute("opacity", ease(clamp((t - 0.7) * 3, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((t - 0.8) * 3, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — baselines vs winners: min t-DCF ============ */
  step("The baselines were beaten by roughly an order of magnitude: LA winner T05 reaches min t-DCF 0.0069 against 0.2116 (B02); PA winner T28 reaches 0.0096 against 0.2454 (B01).",
    "Min t-DCF: LA 0.0069 (T05) vs 0.2116 (B02) · PA 0.0096 (T28) vs 0.2454 (B01) — Table 1",
    function (g) {
      TX(g, 60, 140, "LA — logical access", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(g, 520, 140, "PA — physical access", { "font-size": 17, "font-weight": 800, fill: C.orange });
      var panels = [
        { x: 60, rows: [["T05 — winner", 0.0069, C.teal], ["B02 (LFCC+GMM)", 0.2116, C.dim], ["B01 (CQCC+GMM)", 0.2366, C.dim]] },
        { x: 520, rows: [["T28 — winner", 0.0096, C.teal], ["B01 (CQCC+GMM)", 0.2454, C.dim], ["B02 (LFCC+GMM)", 0.3017, C.dim]] }
      ];
      var bars = [], vals = [], p, r;
      for (p = 0; p < panels.length; p++) {
        for (r = 0; r < panels[p].rows.length; r++) {
          var row = panels[p].rows[r], y = 162 + r * 56;
          TX(g, panels[p].x, y + 14, row[0], { "font-size": 15, fill: C.sub });
          var bar = S("rect", { x: panels[p].x, y: y + 22, width: 0, height: 26, rx: 4, fill: row[2], opacity: 0.9 }, g);
          bar._w = row[1] * 750;
          bars.push(bar);
          vals.push(TX(g, panels[p].x + bar._w + 10, y + 41, row[1].toFixed(4), {
            "font-size": 15, "font-weight": 700,
            fill: row[2] === C.dim ? C.sub : row[2], opacity: 0
          }));
        }
      }
      TX(g, 60, 344, "Min t-DCF from Table 1 — lower is better", { "font-size": 15, fill: C.sub });
      TX(g, 60, 368, "B01 = CQCC + GMM, B02 = LFCC + GMM baselines; T05 / T28 are the top-ranked systems",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "min t-DCF — LA winner" },
        { x: 480, c: C.blue, label: "min t-DCF — PA winner" },
        { x: 790, c: C.dim, label: "best LA baseline (B02)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - 0.1 - i * 0.09) * 2.8, 0, 1));
            bars[i].setAttribute("width", bars[i]._w * e);
            vals[i].setAttribute("opacity", e);
          }
          ctr.set([
            t > 0.4 ? "0.0069" : "",
            t > 0.6 ? "0.0096" : "",
            t > 0.8 ? "0.2116" : ""
          ]);
        }
      };
    });

  /* ============ scene 5 — attacks are not equal ============ */
  step("Not all attacks are equal: A16 fools the ASV most (EER 64.52) but is easy to detect; A17 barely fools it (3.92) yet costs the most because β ≈ 26; A10, A13 and A18 remain the hardest to catch.",
    "A16: ASV EER 64.52 · A17: EER 3.92 but β ≈ 26 · A10/A13/A18 the hardest — t-DCF weighs it all",
    function (g) {
      var rows = [
        { id: "A16", col: C.red, dx: 150, d: ["ASV EER 64.52% — attacks the ASV hardest of all", "yet countermeasures flag it easily (low median CM EER)"] },
        { id: "A17", col: C.orange, dx: 150, d: ["ASV EER 3.92% — the least effective attack", "but with β ≈ 26 it becomes the costliest under t-DCF"] },
        { id: "A10·A13·A18", col: C.violet, dx: 230, d: ["the hardest attacks: end-to-end TTS, moment-matching VC,", "and i-vector/PLDA VC with a DNN glottal vocoder"] }
      ];
      var grps = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 160 + i * 80;
        var rg = S("g", { opacity: 0 }, g);
        TX(rg, 60, y, r.id, { "font-size": 22, "font-weight": 800, fill: r.col });
        TX(rg, r.dx, y - 6, r.d[0], { "font-size": 15, fill: C.sub });
        TX(rg, r.dx, y + 18, r.d[1], { "font-size": 15, fill: C.sub });
        grps.push(rg);
      }
      var note = TX(g, 60, 396, "t-DCF sees what EER misses: a weak attack can still be expensive when β is large",
        { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "ASV EER — A16 [%]" },
        { x: 480, c: C.orange, label: "ASV EER — A17 [%]" },
        { x: 770, c: C.violet, label: "β weight — A17" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < grps.length; i++) {
            var e = ease(clamp((t - i * 0.18) * 2.6, 0, 1));
            grps[i].setAttribute("opacity", e);
            grps[i].setAttribute("transform", "translate(0," + (1 - e) * 12 + ")");
          }
          note.setAttribute("opacity", ease(clamp((t - 0.65) * 3, 0, 1)));
          ctr.set([
            t > 0.3 ? "64.52" : "",
            t > 0.55 ? "3.92" : "",
            t > 0.8 ? "≈26" : ""
          ]);
        }
      };
    });

  /* ============ scene 6 — headline: the 2019 wave ============ */
  step("The 2019 wave: 27 of 48 LA teams and 32 of 50 PA teams beat the best GMM baseline, and the top of both tables is dominated by neural, ensemble-based countermeasures.",
    "27/48 LA and 32/50 PA teams beat the best baselines — neural systems and ensembles lead (Table 1)",
    function (g) {
      TX(g, 60, 160, "LA — teams beating the best baseline (B02)", { "font-size": 16, fill: C.sub });
      TX(g, 60, 235, "PA — teams beating the best baseline (B01)", { "font-size": 16, fill: C.sub });
      S("rect", { x: 180, y: 170, width: 600, height: 34, rx: 6, fill: "#131a22", stroke: C.line }, g);
      S("rect", { x: 180, y: 245, width: 600, height: 34, rx: 6, fill: "#131a22", stroke: C.line }, g);
      var f1 = S("rect", { x: 180, y: 170, width: 0, height: 34, rx: 6, fill: C.teal, opacity: 0.9 }, g);
      var f2 = S("rect", { x: 180, y: 245, width: 0, height: 34, rx: 6, fill: C.blue, opacity: 0.9 }, g);
      var v1 = TX(g, 530, 193, "27 / 48", { "font-size": 17, "font-weight": 700, fill: C.teal, opacity: 0 });
      var v2 = TX(g, 577, 268, "32 / 50", { "font-size": 17, "font-weight": 700, fill: C.blue, opacity: 0 });
      TX(g, 60, 330, "The leaders are neural and ensembled: the top 7 LA and top 6 PA systems are neural;",
        { "font-size": 15, fill: C.sub });
      TX(g, 60, 354, "and 9 of the LA, 10 of the PA entries are ensembles.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "LA teams beating B02" },
        { x: 480, c: C.blue, label: "PA teams beating B01" },
        { x: 790, c: C.violet, label: "ensemble entries (LA / PA)" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 2.4, 0, 1));
          var e2 = ease(clamp((t - 0.25) * 2.4, 0, 1));
          f1.setAttribute("width", 337.5 * e1);
          v1.setAttribute("opacity", e1);
          f2.setAttribute("width", 384 * e2);
          v2.setAttribute("opacity", e2);
          ctr.set([
            t > 0.35 ? "27/48" : "",
            t > 0.6 ? "32/50" : "",
            t > 0.85 ? "9 / 10" : ""
          ]);
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    root.style.color = C.ink;
    root.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "ASVspoof 2019 — fake & spoofed audio",
      { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The largest spoofing challenge: 63 teams, 17 attacks, and one metric — the tandem t-DCF.",
      { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      "<style>" +
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-play{background:#2dd4bf;color:#04231c}" +
      "</style>" +
      "<button class='pwa-nav' data-a='prev' aria-label='Previous step'>◀ Prev</button>" +
      "<button class='pwa-play' data-a='play' aria-label='Pause'>Pause</button>" +
      "<button class='pwa-nav' data-a='next' aria-label='Next step'>Next ▶</button>" +
      "<span data-r='cap' style='flex:1 1 240px;font-size:15px;color:#c6d0da'></span>" +
      "<span data-r='ind' style='font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap'></span>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r='cap']");
    var indTx = ctl.querySelector("[data-r='ind']");
    var bPlay = ctl.querySelector("[data-a='play']");

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 0; }
      else { playing = !playing; }
      render();
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();