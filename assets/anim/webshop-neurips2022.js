/* WebShop (NeurIPS 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/webshop-neurips2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#8b98a5"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* small horizontal bar row used by the results scenes */
  function hrow(parent, y, x0, w, label, val, vmax, color) {
    TX(parent, x0, y + 4, label, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    S("rect", { x: x0 + 8, y: y - 9, width: w, height: 15, rx: 3, fill: C.line, opacity: 0.55 }, parent);
    var bar = S("rect", { x: x0 + 8, y: y - 9, width: 0, height: 15, rx: 3, fill: color }, parent);
    var vt = TX(parent, x0 + 14, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (v, txt) {
        bar.setAttribute("width", Math.max(0, w * v / vmax));
        vt.setAttribute("x", x0 + 14 + Math.max(0, w * v / vmax));
        vt.textContent = txt;
      }
    };
  }

  /* ============ scene 1 — the environment, in numbers ============ */
  step("The arena: 1.18M real products, 12,087 crowd-sourced shopping instructions.",
    "1,181,436 products scraped · 12,087 instructions · 113 queries · 842,849 options · 670 attributes",
    function (g) {
      var tiles = [
        { x: 55, v: "1,181,436", l: "real products (5 categories)", c: C.teal },
        { x: 505, v: "12,087", l: "task instructions (AMT)", c: C.blue },
        { x: 55, v: "842,849", l: "product options (size, color…)", c: C.orange },
        { x: 505, v: "670", l: "attribute types", c: C.red }
      ];
      var bigs = [], labs = [], i;
      for (i = 0; i < tiles.length; i++) {
        var ty = 116 + (i < 2 ? 0 : 148);
        S("rect", { x: tiles[i].x, y: ty, width: 400, height: 120, rx: 12, fill: "#141b23", stroke: C.line }, g);
        bigs.push(TX(g, tiles[i].x + 200, ty + 62, tiles[i].v,
          { "font-size": 40, "font-weight": 800, fill: tiles[i].c, "text-anchor": "middle", opacity: 0 }));
        labs.push(TX(g, tiles[i].x + 200, ty + 96, tiles[i].l,
          { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 480, 408, "instructions average 15.9 words over a 9,036-token vocabulary —",
        { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 434, "compositional: “search for a cheap queen-size bed sheet with side ties”",
        { "font-size": 17, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note = [g.childNodes[g.childNodes.length - 2], g.childNodes[g.childNodes.length - 1]];
      TX(g, 480, 474, "Four page types: search · results · item (+ options) · item-detail",
        { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < tiles.length; i2++) {
            var on = clamp(e * 6 - i2, 0, 1);
            bigs[i2].setAttribute("opacity", on);
            labs[i2].setAttribute("opacity", on);
          }
          for (i2 = 0; i2 < note.length; i2++) note[i2].setAttribute("opacity", clamp(e * 6 - 5, 0, 1));
        }
      };
    });

  /* ============ scene 2 — one episode, partial credit ============ */
  step("One episode: read the instruction, search, click, pick options, then buy.",
    "partial credit r = (matched attrs + matched options + price ok) / (all + 1) ∈ [0, 1]",
    function (g) {
      var nodes = ["instruction", "search page", "results", "item + options", "Buy Now"];
      var xs = [55, 235, 415, 595, 775], i;
      for (i = 0; i < nodes.length; i++) {
        S("rect", { x: xs[i], y: 130, width: 160, height: 52, rx: 10, fill: "#141b23", stroke: C.line }, g);
        TX(g, xs[i] + 80, 162, nodes[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        if (i < nodes.length - 1)
          S("path", { d: "M" + (xs[i] + 162) + " 156 L" + (xs[i + 1] - 6) + " 156 M" + (xs[i + 1] - 14) + " 150 l8 6 l-8 6", stroke: C.dim, fill: "none", "stroke-width": 1.5 }, g);
      }
      var dot = S("circle", { cx: xs[0] + 80, cy: 205, r: 7, fill: C.teal }, g);
      S("rect", { x: 55, y: 240, width: 850, height: 170, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 278, "Goal product stays hidden — reward is computed at purchase:",
        { "font-size": 16, fill: C.sub });
      var l1 = TX(g, 80, 316, "attributes matched 2 / 3      options matched 1 / 1      price ≤ budget ✓",
        { "font-size": 17, fill: C.ink, opacity: 0 });
      var l2 = TX(g, 80, 352, "r  =  1 × (2 + 1 + 1) / (3 + 1 + 1)  =  0.80",
        { "font-size": 20, "font-weight": 700, fill: C.teal, opacity: 0 });
      var bigR = TX(g, 870, 352, "", { "font-size": 44, "font-weight": 800, fill: C.teal, "text-anchor": "end" });
      TX(g, 480, 448, "Score = 100 × average r;  Success Rate = share of episodes with r = 1 exactly.",
        { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var pos = e * 4;                       /* walk the five nodes */
          var k = clamp(Math.floor(pos), 0, 3), f = pos - k;
          dot.setAttribute("cx", xs[k] + 80 + (xs[k + 1] - xs[k]) * f);
          l1.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          l2.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          bigR.textContent = (0.8 * clamp(e * 4 - 2.6, 0, 1)).toFixed(2);
        }
      };
    });

  /* ============ scene 3 — the agent only picks what it sees ============ */
  step("Choice-based IL: score every visible action, take the argmax — never generate text.",
    "cross-entropy on 9,558 demo actions · BART search beam-5, random pick · 1,421 (instruction, query) pairs",
    function (g) {
      S("rect", { x: 40, y: 118, width: 330, height: 300, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 60, 150, "observation o", { "font-size": 15, fill: C.dim });
      TX(g, 60, 180, "“…small portable folding", { "font-size": 15, fill: C.sub });
      TX(g, 60, 202, " desk, khaki wood, < $140”", { "font-size": 15, fill: C.sub });
      TX(g, 60, 236, "page: item “MENHG Folding", { "font-size": 15, fill: C.sub });
      TX(g, 60, 258, "Laptop Table Bed Desk” $109", { "font-size": 15, fill: C.sub });
      TX(g, 60, 292, "color:  black  khaki  white", { "font-size": 15, fill: C.sub });
      TX(g, 60, 330, "12-layer BERT encodes o + a,", { "font-size": 15, fill: C.dim });
      TX(g, 60, 352, "fusion attention → S(o, a).", { "font-size": 15, fill: C.dim });
      var acts = [
        { l: "search[ portable desk ]", v: 0.16 },
        { l: "click[ KPSP Study Desk ]", v: 0.09 },
        { l: "choose[ khaki ]", v: 0.44 },
        { l: "choose[ black ]", v: 0.13 },
        { l: "click[ Buy Now ]", v: 0.11 }
      ];
      var bars = [], i;
      for (i = 0; i < acts.length; i++) {
        TX(g, 400, 148 + i * 58, acts[i].l, { "font-size": 15, fill: C.sub });
        S("rect", { x: 400, y: 158 + i * 58, width: 420, height: 14, rx: 3, fill: C.line, opacity: 0.55 }, g);
        bars.push(S("rect", { x: 400, y: 158 + i * 58, width: 0, height: 14, rx: 3, fill: C.blue }, g));
        if (i === 2) TX(g, 848, 172 + i * 58, "◀ action", { "font-size": 14, "font-weight": 700, fill: C.teal });
      }
      TX(g, 400, 448, "visible action set A(o) — invalid actions simply do not exist",
        { "font-size": 16, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < acts.length; i2++) {
            var on = clamp(e * 6 - i2, 0, 1);
            bars[i2].setAttribute("width", 420 * acts[i2].v / 0.5 * on);
            bars[i2].setAttribute("fill", i2 === 2 ? C.teal : C.blue);
          }
        }
      };
    });

  /* ============ scene 4 — why search must be learned ============ */
  step("Used as a raw query, the instruction itself finds almost nothing: 56.1% no match at all.",
    "Fig. 2 — rank of the gold product when the full instruction is the search query",
    function (g) {
      var cx = 260, cy = 290, r = 105, circ = 2 * Math.PI * r;
      var segs = [
        { p: 0.322, c: C.teal, lab: "rank 1–10 (page 1): 32.2%" },
        { p: 0.117, c: C.blue, lab: "rank 11–50 (pages 2–5): 11.7%" },
        { p: 0.561, c: C.red, lab: "rank 51+ or NOT FOUND: 56.1%" }
      ];
      var arcs = [], cum = 0, i;
      for (i = 0; i < segs.length; i++) {
        var a = S("circle", {
          cx: cx, cy: cy, r: r, fill: "none", stroke: segs[i].c, "stroke-width": 58,
          "stroke-dasharray": "0 " + circ,
          transform: "rotate(" + (cum * 360 - 90) + " " + cx + " " + cy + ")"
        }, g);
        arcs.push(a);
        cum += segs[i].p;
      }
      var lgs = [];
      for (i = 0; i < segs.length; i++) {
        S("rect", { x: 470, y: 236 + i * 46, width: 18, height: 18, rx: 4, fill: segs[i].c }, g);
        lgs.push(TX(g, 500, 251 + i * 46, segs[i].lab, { "font-size": 17, fill: C.sub, opacity: 0 }));
      }
      TX(g, 260, 285, "56.1%", { "font-size": 30, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 260, 312, "never on a result page", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 470, 170, "So queries are learned — BART generates", { "font-size": 16, fill: C.dim });
      TX(g, 470, 194, "search queries from demonstrations.", { "font-size": 16, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i2, cum2 = 0;
          for (i2 = 0; i2 < segs.length; i2++) {
            var on = clamp(e * 4 - i2 * 0.8, 0, 1);
            arcs[i2].setAttribute("stroke-dasharray", (circ * segs[i2].p * on) + " " + circ);
            lgs[i2].setAttribute("opacity", clamp(e * 5 - 1.5 - i2 * 0.6, 0, 1));
            cum2 += segs[i2].p;
          }
        }
      };
    });

  /* ============ scene 5 — RL on top of imitation ============ */
  step("RL (REINFORCE) fine-tunes the whole policy on the partial-credit reward itself.",
    "action space = frozen BART top-10 queries · baseline V(o) · score 59.9 → 62.4 but SR dips 29.1% → 28.7%",
    function (g) {
      S("rect", { x: 55, y: 130, width: 400, height: 250, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 80, 168, "REINFORCE loop", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 80, 204, "1 · roll out on the frozen BART top-10", { "font-size": 15, fill: C.sub });
      TX(g, 80, 232, "2 · purchase gives r ∈ [0, 1]", { "font-size": 15, fill: C.sub });
      TX(g, 80, 260, "3 · ∇log π(a|o) · (r − V(o))", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 80, 296, "V(o): learned value baseline", { "font-size": 14, fill: C.dim });
      TX(g, 80, 320, "reward is automatic — no human labels", { "font-size": 14, fill: C.dim });
      TX(g, 80, 352, "RL alone (rule search): 55.2 / 17.6", { "font-size": 15, fill: C.dim });
      var rows = [
        { l: "IL only", s: 59.9, sr: 29.1, c: C.blue },
        { l: "IL + RL", s: 62.4, sr: 28.7, c: C.teal },
        { l: "human expert", s: 82.1, sr: 59.6, c: C.gray }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 175 + i * 80;
        TX(g, 700, y, rows[i].l, { "font-size": 16, "font-weight": 700, fill: C.sub });
        S("rect", { x: 560, y: y + 10, width: 320, height: 16, rx: 3, fill: C.line, opacity: 0.55 }, g);
        bars.push(S("rect", { x: 560, y: y + 10, width: 0, height: 16, rx: 3, fill: rows[i].c }, g));
        TX(g, 560, y + 48, "", { "font-size": 14, fill: C.dim, class: "sr" });
      }
      var srs = g.querySelectorAll(".sr");
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var on = clamp(e * 4 - i2 * 0.7, 0, 1);
            bars[i2].setAttribute("width", 320 * rows[i2].s / 100 * on);
            srs[i2].textContent = "score " + rows[i2].s + " · SR " + rows[i2].sr + "%";
            srs[i2].setAttribute("opacity", on);
          }
        }
      };
    });

  /* ============ scene 6 — headline: selection is the bottleneck ============ */
  step("Headline: IL+RL doubles rule success, and the Choice oracle proves picking — not finding — is the wall.",
    "Choice oracle: rule SR 9.6% → 85.4% · human SR 59.6% → 87.8% (Table 4)",
    function (g) {
      var rows = [
        { l: "rule baseline", s: 45.6, sr: "9.6%", c: C.gray },
        { l: "IL (BERT+BART)", s: 59.9, sr: "29.1%", c: C.blue },
        { l: "IL + RL", s: 62.4, sr: "28.7%", c: C.teal },
        { l: "human expert", s: 82.1, sr: "59.6%", c: C.orange }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 56;
        TX(g, 230, y, rows[i].l, { "font-size": 16, fill: C.sub, "text-anchor": "end" });
        S("rect", { x: 242, y: y - 15, width: 560, height: 20, rx: 4, fill: C.line, opacity: 0.55 }, g);
        bars.push(S("rect", { x: 242, y: y - 15, width: 0, height: 20, rx: 4, fill: rows[i].c }, g));
        vals.push(TX(g, 250, y, "", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      }
      var box = S("rect", { x: 55, y: 388, width: 850, height: 92, rx: 12, fill: "#12241f", stroke: C.teal, opacity: 0 }, g);
      var c1 = TX(g, 480, 424, "Give the agent a Choice oracle (pick the gold visible action):",
        { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var c2 = TX(g, 480, 454, "rule SR 9.6% → 85.4%   ·   human SR 59.6% → 87.8%",
        { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var on = clamp(e * 5 - i2 * 0.8, 0, 1);
            bars[i2].setAttribute("width", 560 * rows[i2].s / 100 * on);
            vals[i2].setAttribute("x", 250 + 560 * rows[i2].s / 100 * on);
            vals[i2].textContent = rows[i2].s + " · SR " + rows[i2].sr;
            vals[i2].setAttribute("opacity", on);
          }
          box.setAttribute("opacity", clamp(e * 5 - 4, 0, 1));
          c1.setAttribute("opacity", clamp(e * 5 - 4.2, 0, 1));
          c2.setAttribute("opacity", clamp(e * 5 - 4.5, 0, 1));
        }
      };
    });

  /* ================= mount / controls ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WebShop — shop the web by choosing, not generating", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "NeurIPS 2022 · simulated e-commerce · 1.18M products · 12,087 instructions", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: s.build(g), s: s };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    ctl.innerHTML =
      "<style>.pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:9px;border:1px solid #2b3644;background:#1a222c;color:#dbe4ee;font-size:15px;cursor:pointer;}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff;}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#082620;font-weight:700;}</style>" +
      "<button type='button' data-a='prev'>‹ Prev</button>" +
      "<button type='button' class='pwa-play' data-a='play'>▶ Play</button>" +
      "<button type='button' data-a='next'>Next ›</button>" +
      "<div data-r='cap' style='flex:1 1 320px;font-size:15px;color:#c6d0da;min-width:220px;'></div>" +
      "<div data-r='ind' style='font-size:14px;color:#7d8a97;white-space:nowrap;'></div>";
    root.appendChild(ctl);
    var capTx = ctl.querySelector("[data-r=cap]");
    var indTx = ctl.querySelector("[data-r=ind]");
    var bPlay = ctl.querySelector("[data-a=play]");

    var idx = 0, t = 0, playing = false, last = 0, raf = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var i;
      for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].s.footer;
      capTx.textContent = scenes[idx].s.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPlay.textContent = playing ? "❚❚ Pause" : "▶ Play";
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") { idx = (idx - 1 + STEPS.length) % STEPS.length; t = 1; }
      else if (a === "next") { idx = (idx + 1) % STEPS.length; t = 1; }
      else { playing = !playing; if (playing && t >= 1) t = 0; last = 0; }
      render();
    });

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.parentNode && root.parentNode.removeChild(root);
    };
    render();
  }

  window.PaperAnim = { mount: mount };
})();