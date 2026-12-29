/* memory-os-ai-agent-emnlp2025 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/memory-os-ai-agent-emnlp2025.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }

  /* rounded card with title + body lines; returns the group */
  function card(g, x, y, w, h, title, color) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, grp);
    TX(grp, x + 12, y + 24, title, { fill: color, "font-size": 15, "font-weight": 700 });
    return grp;
  }
  function line(g, x, y, str, attrs) {
    var a = { "font-size": 14, fill: C.sub };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.x = x; a.y = y;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S("path", {
      d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color || C.dim,
      "stroke-width": 2, fill: "none", "marker-end": "url(#mosArr)"
    }, g);
  }

  /* ============ scene 1: one chained page per turn ============ */
  step("Step 1 — every dialogue turn becomes one chained page {Q, R, T, meta}.",
    "MemoryOS stores conversation as pages: question Qᵢ, reply Rᵢ, topic tag Tᵢ, metadata — chained to the page before it.",
    function (g) {
      S("defs", null, g).innerHTML = "";
      head(g, "1 · One page per turn (STM input)");

      /* turn 1 bubble */
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 180, width: 330, height: 88, rx: 12, fill: "#1a222c", stroke: C.line }, b1);
      line(b1, 58, 210, "User: “Just bought a guitar — what now?”", { "font-size": 14, fill: C.ink });
      line(b1, 58, 236, "Agent: “Chord changes, 15 min a day.”", { "font-size": 14 });

      /* turn 2 bubble */
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 300, width: 330, height: 88, rx: 12, fill: "#1a222c", stroke: C.line }, b2);
      line(b2, 58, 330, "User: “Got a gig next month — advice?”", { "font-size": 14, fill: C.ink });
      line(b2, 58, 356, "Agent: “Rehearse transitions slowly.”", { "font-size": 14 });

      arrow(g, 380, 224, 440, 224, C.blue).setAttribute("opacity", 0);
      var a1 = g.lastChild;
      arrow(g, 380, 344, 440, 394, C.blue).setAttribute("opacity", 0);
      var a2 = g.lastChild;

      /* page card 1 */
      var p1 = card(g, 450, 170, 240, 108, "page₁", C.teal);
      line(p1, 462, 224, "Q₁ = guitar practice query", { "font-size": 13 });
      line(p1, 462, 246, "R₁ = agent reply", { "font-size": 13 });
      line(p1, 462, 268, "T₁ = “guitar” · meta₁ = timestamp", { "font-size": 13, fill: C.dim });

      /* page card 2 + chain link */
      var p2 = card(g, 450, 340, 240, 108, "page₂", C.teal);
      line(p2, 462, 394, "Q₂ = gig advice query", { "font-size": 13 });
      line(p2, 462, 416, "R₂ = agent reply", { "font-size": 13 });
      line(p2, 462, 438, "T₂ = “gig” · meta₂ = timestamp", { "font-size": 13, fill: C.dim });

      var chain = S("path", { d: "M570 278 C 640 300, 640 320, 570 340", stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 660, 314, "chained", { fill: C.orange, "font-size": 13, opacity: 0 }).setAttribute("class", "chn");

      /* summary panel */
      var sum = card(g, 720, 180, 200, 120, "why pages?", C.purple);
      line(sum, 732, 232, "fine-grained unit of", { "font-size": 13 });
      line(sum, 732, 252, "memory: cheap to fetch,", { "font-size": 13 });
      line(sum, 732, 272, "easy to score & rank", { "font-size": 13 });

      return {
        update: function (t) {
          var w1 = win(t, 0, 0.25), w2 = win(t, 0.35, 0.6);
          b1.setAttribute("opacity", w1); b1.setAttribute("transform", "translate(" + (1 - w1) * -20 + ",0)");
          a1.setAttribute("opacity", win(t, 0.2, 0.32));
          p1.setAttribute("opacity", win(t, 0.25, 0.42)); p1.setAttribute("transform", "translate(0," + (1 - win(t, 0.25, 0.42)) * 14 + ")");
          b2.setAttribute("opacity", w2); b2.setAttribute("transform", "translate(" + (1 - w2) * -20 + ",0)");
          a2.setAttribute("opacity", win(t, 0.55, 0.67));
          var wp = win(t, 0.6, 0.78);
          p2.setAttribute("opacity", wp); p2.setAttribute("transform", "translate(0," + (1 - wp) * 14 + ")");
          chain.setAttribute("opacity", win(t, 0.78, 0.9));
          g.querySelector(".chn").setAttribute("opacity", win(t, 0.78, 0.9));
          sum.setAttribute("opacity", win(t, 0.5, 0.7));
        }
      };
    });

  /* ============ scene 2: STM FIFO of 7 pages ============ */
  step("Step 2 — STM is a FIFO holding the 7 most recent pages; the 8th push evicts the oldest.",
    "Short-term memory (STM): sliding window of length 7. Newest turn in, oldest page out — that overflow feeds mid-term memory.",
    function (g) {
      head(g, "2 · STM: sliding window of 7 pages");
      TX(g, 40, 176, "STM queue (FIFO, length 7)", { fill: C.teal, "font-size": 15, "font-weight": 700 });

      var slots = [];
      for (var i = 0; i < 7; i++) {
        var x = 52 + i * 118;
        S("rect", { x: x, y: 195, width: 104, height: 76, rx: 8, fill: "none", stroke: C.line, "stroke-dasharray": "4 4" }, g);
        var pg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 195, width: 104, height: 76, rx: 8, fill: "#173229", stroke: C.teal, "stroke-width": 1.5 }, pg);
        TX(pg, x + 52, 238, "page " + (i + 1), { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
        slots.push({ x: x, g: pg });
      }

      /* new turn arriving from the right */
      var nw = S("g", { opacity: 0 }, g);
      S("rect", { x: 806, y: 300, width: 118, height: 64, rx: 8, fill: "#1a222c", stroke: C.blue, "stroke-width": 1.5 }, nw);
      TX(nw, 865, 326, "new turn", { fill: C.blue, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      TX(nw, 865, 346, "(page 8)", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });

      /* overflow lane */
      var ov = S("g", { opacity: 0 }, g);
      S("rect", { x: 52, y: 330, width: 104, height: 64, rx: 8, fill: "#331722", stroke: C.red, "stroke-width": 1.5 }, ov);
      TX(ov, 104, 356, "oldest", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      TX(ov, 104, 376, "page 1", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      var ovArrow = arrow(g, 168, 362, 300, 362, C.red);
      ovArrow.setAttribute("opacity", 0);
      var ovTx = TX(g, 316, 368, "overflow → MTM segments (next scene)", { fill: C.red, "font-size": 14, opacity: 0 });

      var note = TX(g, 52, 452, "When STM is full, every new page pushes the oldest one out — nothing is lost, it just changes tier.",
        { fill: C.dim, "font-size": 14 });

      return {
        update: function (t) {
          for (var i = 0; i < 7; i++) {
            var w = win(t, i * 0.055, i * 0.055 + 0.12);
            slots[i].g.setAttribute("opacity", w);
            slots[i].g.setAttribute("transform", "translate(0," + (1 - w) * -12 + ")");
          }
          var wn = win(t, 0.5, 0.62);
          nw.setAttribute("opacity", wn);
          nw.setAttribute("transform", "translate(" + (1 - wn) * 30 + ",0)");
          var we = win(t, 0.66, 0.82);
          slots[0].g.setAttribute("opacity", 1 - we);
          ov.setAttribute("opacity", we);
          ovArrow.setAttribute("opacity", win(t, 0.82, 0.92));
          ovTx.setAttribute("opacity", win(t, 0.82, 0.92));
          note.setAttribute("opacity", win(t, 0.3, 0.45));
        }
      };
    });
  /* ============ scene 3: overflow joins an MTM topic segment ============ */
  step("Step 3 — an overflow page joins a topic segment when F_score > θ = 0.6.",
    "Mid-term memory (MTM): pages are grouped into topic segments; membership score = semantic cosine + keyword Jaccard.",
    function (g) {
      head(g, "3 · Overflow → topic segments (MTM)");

      /* incoming overflow page */
      var pg = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 180, width: 190, height: 92, rx: 10, fill: "#331722", stroke: C.red, "stroke-width": 1.5 }, pg);
      TX(pg, 135, 212, "overflow page", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      TX(pg, 135, 236, "“guitar practice log”", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      TX(pg, 135, 256, "keywords K_p", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });

      /* score panel */
      var sp = card(g, 280, 170, 330, 150, "F_score = cos(e_s, e_p) + F_Jacard(K_s, K_p)", C.blue);
      var s1 = line(sp, 296, 232, "semantic  cos(e_s, e_p) = 0.42", { "font-size": 14, fill: C.ink });
      var s2 = line(sp, 296, 258, "keywords  F_Jacard(K_s, K_p) = 0.31", { "font-size": 14, fill: C.ink });
      var s3 = line(sp, 296, 292, "F_score = 0.73", { "font-size": 16, fill: C.teal, "font-weight": 700 });

      /* threshold meter */
      var mt = S("g", { opacity: 0 }, g);
      S("rect", { x: 296, y: 352, width: 300, height: 14, rx: 7, fill: "#1a222c" }, mt);
      var fill = S("rect", { x: 296, y: 352, width: 0, height: 14, rx: 7, fill: C.teal }, mt);
      var tick = S("line", { x1: 296 + 0.6 * 300, y1: 344, x2: 296 + 0.6 * 300, y2: 374, stroke: C.orange, "stroke-width": 2 }, mt);
      TX(mt, 296 + 0.6 * 300, 392, "θ = 0.6", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });
      var verdict = TX(mt, 446, 340, "", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });

      /* MTM segments */
      TX(g, 668, 176, "MTM store", { fill: C.purple, "font-size": 15, "font-weight": 700 });
      var segNames = ["guitar practice", "gig plans", "job search"];
      var segs = [];
      for (var i = 0; i < 3; i++) {
        var sc = card(g, 660, 192 + i * 86, 250, 70, "segment: " + segNames[i], C.purple);
        line(sc, 672, 192 + i * 86 + 48, i === 0 ? "pages: 14" : "pages: 9", { "font-size": 12, fill: C.dim });
        segs.push(sc);
      }
      var joinArrow = arrow(g, 620, 240, 650, 226, C.teal);
      joinArrow.setAttribute("opacity", 0);
      var fly = S("g", { opacity: 0 }, g);
      S("rect", { x: -22, y: -14, width: 44, height: 28, rx: 6, fill: "#173229", stroke: C.teal }, fly);
      TX(fly, 0, 5, "page", { fill: C.teal, "font-size": 12, "text-anchor": "middle" });

      var cnt = TX(g, 620, 460, "n / 200 segments stored", { fill: C.dim, "font-size": 13, opacity: 0 });

      return {
        update: function (t) {
          var wp = win(t, 0, 0.18);
          pg.setAttribute("opacity", wp); pg.setAttribute("transform", "translate(" + (1 - wp) * -24 + ",0)");
          sp.setAttribute("opacity", win(t, 0.14, 0.3));
          s1.setAttribute("opacity", win(t, 0.22, 0.32));
          s2.setAttribute("opacity", win(t, 0.32, 0.42));
          s3.textContent = "F_score = " + (0.73 * win(t, 0.42, 0.55)).toFixed(2);
          var wm = win(t, 0.45, 0.6);
          mt.setAttribute("opacity", wm);
          fill.setAttribute("width", 300 * 0.73 * win(t, 0.45, 0.62));
          fill.setAttribute("fill", t > 0.62 ? C.teal : C.orange);
          verdict.textContent = win(t, 0.62, 0.72) > 0.5 ? "0.73 > θ → join!" : "";
          var wj = win(t, 0.66, 0.8);
          joinArrow.setAttribute("opacity", wj);
          var f = win(t, 0.7, 0.92);
          fly.setAttribute("opacity", f > 0 && f < 1 ? 1 : f >= 1 ? 0 : 0);
          fly.setAttribute("transform", "translate(" + lerp(240, 668, f) + "," + lerp(300, 214, f) + ") scale(" + lerp(1, 0.6, f) + ")");
          for (var i = 0; i < 3; i++) segs[i].setAttribute("opacity", 0.35 + 0.65 * win(t, 0.1 + i * 0.05, 0.2 + i * 0.05));
          segs[0].querySelector("rect").setAttribute("stroke-width", 1.5 + 2 * win(t, 0.85, 1));
          cnt.setAttribute("opacity", win(t, 0.3, 0.45));
        }
      };
    });

  /* ============ scene 4: heat-based promotion to LPM ============ */
  step("Step 4 — heat above τ = 5 promotes a segment into LPM; interaction count resets, coldest is evicted at the cap.",
    "Long-term persona memory (LPM): user knowledge base + 90-dim trait vector, updated only by hot segments.",
    function (g) {
      head(g, "4 · Heat promotes hot segments → LPM");

      var f1 = TX(g, 40, 180, "Heat = α·N_visit + β·L_interaction + γ·R_recency", { fill: C.ink, "font-size": 17, "font-weight": 700, opacity: 0 });
      var f2 = TX(g, 40, 208, "R_recency = exp(−Δt / μ),  μ = 10⁷ s — stale segments decay", { fill: C.dim, "font-size": 14, opacity: 0 });

      /* heat gauge for one segment */
      var gp = card(g, 40, 230, 330, 200, "segment “guitar practice”", C.purple);
      S("rect", { x: 70, y: 286, width: 260, height: 22, rx: 11, fill: "#1a222c" }, gp);
      var hb = S("rect", { x: 70, y: 286, width: 0, height: 22, rx: 11, fill: C.orange }, gp);
      var tau = S("line", { x1: 70 + 0.5 * 260, y1: 278, x2: 70 + 0.5 * 260, y2: 316, stroke: C.red, "stroke-width": 2 }, gp);
      TX(gp, 200, 336, "τ = 5", { fill: C.red, "font-size": 13, "text-anchor": "middle" });
      var hv = TX(gp, 70, 366, "Heat = 0.0", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      var parts = TX(gp, 70, 392, "N_visit = 0 · L = 0 · R ≈ 1", { fill: C.dim, "font-size": 13 });
      var resetTx = TX(gp, 70, 416, "", { fill: C.teal, "font-size": 13, "font-weight": 700 });

      /* LPM persona store */
      var lp = card(g, 620, 230, 300, 200, "LPM · persona store", C.teal);
      line(lp, 634, 286, "user KB: “plays guitar 2 months”", { "font-size": 13, fill: C.ink });
      line(lp, 634, 310, "traits: 90-dim vector u", { "font-size": 13 });
      line(lp, 634, 334, "facts + traits, FIFO 100 each", { "font-size": 13, fill: C.dim });
      var lpmGlow = S("rect", { x: 620, y: 230, width: 300, height: 200, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);

      var pa = arrow(g, 380, 300, 610, 300, C.teal);
      pa.setAttribute("opacity", 0);
      var paTx = TX(g, 495, 284, "Heat ≥ τ → promote", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 });

      var evict = TX(g, 40, 466, "Store caps: 200 MTM segments — when full, the lowest-heat segment is evicted.", { fill: C.dim, "font-size": 14, opacity: 0 });

      return {
        update: function (t) {
          f1.setAttribute("opacity", win(t, 0, 0.15));
          f2.setAttribute("opacity", win(t, 0.08, 0.22));
          gp.setAttribute("opacity", win(t, 0.1, 0.25));
          lp.setAttribute("opacity", win(t, 0.15, 0.3));
          evict.setAttribute("opacity", win(t, 0.85, 1));
          /* heat rises 0 → 6.2 over 0.25..0.6 (gauge max 10) */
          var heat = 6.2 * win(t, 0.25, 0.6);
          var promoted = t > 0.62;
          hb.setAttribute("width", 260 * (promoted ? 5 / 10 : heat / 10));
          hb.setAttribute("fill", promoted ? C.grey : heat >= 5 ? C.red : C.orange);
          hv.textContent = "Heat = " + (promoted ? 0 : heat).toFixed(1);
          var nv = Math.round(heat), nl = Math.round(heat * 0.6);
          parts.textContent = "N_visit = " + nv + " · L = " + nl + " · R ≈ " + (1 - 0.4 * win(t, 0.25, 0.6)).toFixed(2);
          resetTx.textContent = promoted ? "promoted! L reset → 0" : "";
          var wp = win(t, 0.62, 0.8);
          pa.setAttribute("opacity", wp);
          paTx.setAttribute("opacity", wp);
          lpmGlow.setAttribute("opacity", win(t, 0.78, 0.92) * (1 - 0.6 * win(t, 0.92, 1)));
        }
      };
    });
  /* ============ scene 5: two-stage retrieval, one fused prompt ============ */
  step("Step 5 — retrieval is two-stage: top-m = 5 segments, then their top-k pages, plus LPM top-10 — all fused into one prompt.",
    "One LLM call answers from STM pages + MTM segments + LPM persona facts — no multi-round retrieval.",
    function (g) {
      head(g, "5 · Two-stage retrieval → one prompt");

      /* question */
      var qb = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 180, width: 250, height: 76, rx: 12, fill: "#1a222c", stroke: C.blue, "stroke-width": 1.5 }, qb);
      line(qb, 56, 212, "User: “Am I still into", { "font-size": 14, fill: C.ink });
      line(qb, 56, 234, "guitar, with the gig soon?”", { "font-size": 14, fill: C.ink });

      /* stage 1: segment column */
      TX(g, 340, 176, "stage 1 · MTM segments", { fill: C.purple, "font-size": 14, "font-weight": 700 });
      var segChips = [];
      for (var i = 0; i < 8; i++) {
        var on = i < 5;
        var ch = S("g", { opacity: 0 }, g);
        S("rect", { x: 340, y: 190 + i * 34, width: 170, height: 28, rx: 6,
          fill: on ? "#241a33" : "#161d26", stroke: on ? C.purple : C.line }, ch);
        TX(ch, 352, 209 + i * 34, (on ? "✓ " : "· ") + "seg " + (i + 1), { fill: on ? C.purple : C.dim, "font-size": 13 });
        segChips.push({ g: ch, on: on });
      }
      var mTx = TX(g, 340, 480, "", { fill: C.purple, "font-size": 13, "font-weight": 700 });

      /* stage 2: pages + LPM */
      TX(g, 560, 176, "stage 2 · pages + persona", { fill: C.teal, "font-size": 14, "font-weight": 700 });
      var pageChips = [];
      for (var j = 0; j < 6; j++) {
        var pc = S("g", { opacity: 0 }, g);
        S("rect", { x: 560, y: 190 + j * 30, width: 150, height: 24, rx: 6, fill: "#173229", stroke: C.teal }, pc);
        TX(pc, 570, 207 + j * 30, "page (top-k = 10)", { fill: C.teal, "font-size": 12 });
        pageChips.push(pc);
      }
      var lpm = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 380, width: 150, height: 52, rx: 8, fill: "#12312a", stroke: C.teal, "stroke-width": 2 }, lpm);
      TX(lpm, 635, 402, "LPM top-10", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      TX(lpm, 635, 420, "KB + traits", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });

      /* prompt + answer */
      var pr = S("g", { opacity: 0 }, g);
      S("rect", { x: 760, y: 216, width: 160, height: 96, rx: 10, fill: "#1a222c", stroke: C.blue, "stroke-width": 1.5 }, pr);
      TX(pr, 840, 252, "one prompt", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      TX(pr, 840, 274, "GPT-4o-mini", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      TX(pr, 840, 294, "4.9 calls / conv", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });

      var an = S("g", { opacity: 0 }, g);
      S("rect", { x: 740, y: 350, width: 190, height: 92, rx: 12, fill: "#173229", stroke: C.teal, "stroke-width": 1.5 }, an);
      line(an, 754, 380, "“Yes — you've played", { "font-size": 13, fill: C.ink });
      line(an, 754, 400, "2 months, gig next month:", { "font-size": 13, fill: C.ink });
      line(an, 754, 420, "keep chord drills daily.”", { "font-size": 13, fill: C.teal });

      arrow(g, 296, 218, 332, 218, C.blue).setAttribute("opacity", 0);
      var qa = g.lastChild;
      arrow(g, 516, 300, 552, 300, C.purple).setAttribute("opacity", 0);
      var sa = g.lastChild;
      arrow(g, 716, 300, 754, 268, C.teal).setAttribute("opacity", 0);
      var ra = g.lastChild;
      arrow(g, 840, 318, 840, 342, C.teal).setAttribute("opacity", 0);
      var aa = g.lastChild;

      return {
        update: function (t) {
          qb.setAttribute("opacity", win(t, 0, 0.14));
          qa.setAttribute("opacity", win(t, 0.1, 0.2));
          for (var i = 0; i < 8; i++) {
            var w = win(t, 0.15 + i * 0.03, 0.24 + i * 0.03);
            segChips[i].g.setAttribute("opacity", segChips[i].on ? w : 0.35 * w + 0.1);
          }
          mTx.textContent = win(t, 0.4, 0.5) > 0.5 ? "keep top-m = 5" : "";
          for (var j = 0; j < 6; j++) pageChips[j].setAttribute("opacity", win(t, 0.45 + j * 0.03, 0.54 + j * 0.03));
          sa.setAttribute("opacity", win(t, 0.42, 0.52));
          lpm.setAttribute("opacity", win(t, 0.55, 0.66));
          ra.setAttribute("opacity", win(t, 0.62, 0.72));
          pr.setAttribute("opacity", win(t, 0.66, 0.78));
          aa.setAttribute("opacity", win(t, 0.78, 0.86));
          an.setAttribute("opacity", win(t, 0.82, 0.96));
        }
      };
    });

  /* ============ scene 6: headline results ============ */
  step("Step 6 — results: GVD accuracy 93.3% (+3.2 over A-Mem); LoCoMo F1 +49.11% on average; 3,874 tokens vs MemGPT's 16,977.",
    "GPT-4o-mini backbone · LoCoMo avg 300-turn dialogs · GVD 15 virtual users × 10 days.",
    function (g) {
      head(g, "6 · Results (GPT-4o-mini)");

      function panel(x, title, rows, vmax, unit) {
        TX(g, x, 180, title, { fill: C.ink, "font-size": 16, "font-weight": 700 });
        var out = [];
        for (var i = 0; i < rows.length; i++) {
          var y = 200 + i * 46, r = rows[i], ours = r[0] === "Ours";
          TX(g, x + 118, y + 20, r[0], {
            fill: ours ? C.teal : C.sub, "font-size": 14, "font-weight": ours ? 700 : 400, "text-anchor": "end"
          });
          S("rect", { x: x + 130, y: y + 4, width: 230, height: 22, rx: 5, fill: "#161d26" }, g);
          var w = 230 * (r[1] / vmax);
          var barR = S("rect", { x: x + 130, y: y + 4, width: 0, height: 22, rx: 5, fill: ours ? C.teal : C.grey }, g);
          var vT = TX(g, x + 130 + 8, y + 20, "", { fill: ours ? C.teal : C.sub, "font-size": 13, "font-weight": 700 });
          out.push({ bar: barR, vT: vT, v: r[1], w: w, unit: unit, x: x });
        }
        return out;
      }

      var gvd = panel(52, "GVD accuracy (Table 1)", [
        ["MemoryBank", 78.4], ["TiM", 84.5], ["MemGPT", 87.9], ["A-Mem", 90.4], ["Ours", 93.3]
      ], 100, "%");
      var loco = panel(520, "LoCoMo F1 (Table 3)", [
        ["MemoryBank", 6.84], ["TiM", 18.01], ["A-Mem*", 26.55], ["MemGPT", 29.13], ["Ours", 36.23]
      ], 40, "");

      var chips = [];
      function chip(x, str, color) {
        var c = S("g", { opacity: 0 }, g);
        var wch = str.length * 8.6 + 26;
        S("rect", { x: x, y: 442, width: wch, height: 30, rx: 15, fill: "#161d26", stroke: color }, c);
        TX(c, x + wch / 2, 462, str, { fill: color, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
        chips.push(c);
      }
      chip(40, "+49.11% F1 · +46.18% BLEU-1 avg", C.teal);
      chip(336, "temporal reasoning +118.80%", C.orange);
      chip(610, "3,874 vs 16,977 tokens", C.blue);

      return {
        update: function (t) {
          var all = gvd.concat(loco);
          for (var i = 0; i < all.length; i++) {
            var b = all[i], w = win(t, 0.05 + i * 0.05, 0.2 + i * 0.05);
            b.bar.setAttribute("width", b.w * w);
            b.vT.textContent = (b.v * w).toFixed(b.unit === "" ? 2 : 1) + (b.unit || "");
            b.vT.setAttribute("x", b.x + 136 + b.w * w);
          }
          for (var c = 0; c < chips.length; c++) chips[c].setAttribute("opacity", win(t, 0.6 + c * 0.08, 0.72 + c * 0.08));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", { id: "mosArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
    TX(svg, 40, 54, "Memory OS of AI Agent (MemoryOS)", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    TX(svg, 40, 84, "Kang · Ji · Zhao · Bai — EMNLP 2025 · an OS-style hierarchical memory for LLM agents", { "font-size": 16 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 14 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();