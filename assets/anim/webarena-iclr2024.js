/* WebArena (ICLR 2024, arXiv 2307.13854)
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/webarena-iclr2024.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - y2 + (y2 - y1));
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }

  /* ============ scene 1 — the self-hostable environment ============ */
  step("Scene 1: the environment - four functional site categories plus tools and knowledge resources.",
    "Self-hostable with Docker; every site runs real backend logic, so actions mutate persistent state.",
    function (g) {
      var env = S("rect", { x: 40, y: 108, width: 880, height: 332, rx: 12, fill: "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var envLab = TX(g, 60, 136, "Self-hostable web environment", { "font-size": 15, "font-weight": 700, fill: C.sub, opacity: 0 });
      var cells = [
        ["E-commerce", "catalog, cart, checkout, orders", C.teal, 70, 156],
        ["Social forum", "posts, comments, voting", C.blue, 360, 156],
        ["Dev platform", "repos, issues, commits, CI", C.orange, 650, 156],
        ["CMS / admin", "author, edit, publish content", C.red, 70, 286],
        ["Tools", "map for routes, calculator", C.blue, 360, 286],
        ["Knowledge", "wiki-style manuals", C.teal, 650, 286]
      ];
      var boxes = [], subs = [], i;
      for (i = 0; i < cells.length; i++) {
        var c = cells[i];
        boxes.push(box(g, c[3], c[4], 240, 86, c[0], c[2], 16));
        subs.push(TX(g, c[3] + 120, c[4] + 86 + 22, c[1], { "font-size": 13, "text-anchor": "middle", opacity: 0 }));
      }
      var note = TX(g, 480, 466, "Each category mirrors a real-world service - and the sites talk to each other inside one episode.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(env, ease(clamp(t / 0.12, 0, 1)));
          show(envLab, ease(clamp((t - 0.06) / 0.1, 0, 1)));
          for (i = 0; i < cells.length; i++) {
            show(boxes[i], ease(clamp((t - 0.14 - i * 0.07) / 0.12, 0, 1)));
            show(subs[i], ease(clamp((t - 0.18 - i * 0.07) / 0.12, 0, 1)));
          }
          show(note, ease(clamp((t - 0.72) / 0.16, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — one intent, three sites ============ */
  step("Scene 2: one high-level intent forces the agent across three different sites.",
    "The Pittsburgh museums task (Figure 2): find, route, then commit - long-horizon planning by construction.",
    function (g) {
      var goal = box(g, 130, 112, 700, 62, "Goal: plan a Pittsburgh art-museum trip and commit the route", C.orange, 15);
      var stages = [
        box(g, 80, 230, 230, 110, "Wikipedia", C.blue, 17),
        box(g, 365, 230, 230, 110, "Map site", C.teal, 17),
        box(g, 650, 230, 230, 110, "Dev platform", C.orange, 17)
      ];
      var subs = [
        TX(g, 195, 316, "find the museums", { "font-size": 13, "text-anchor": "middle", opacity: 0 }),
        TX(g, 480, 316, "optimize the itinerary", { "font-size": 13, "text-anchor": "middle", opacity: 0 }),
        TX(g, 765, 316, "commit the README", { "font-size": 13, "text-anchor": "middle", opacity: 0 })
      ];
      var nums = [
        TX(g, 195, 262, "1", { "font-size": 14, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 }),
        TX(g, 480, 262, "2", { "font-size": 14, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 }),
        TX(g, 765, 262, "3", { "font-size": 14, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 })
      ];
      var a1 = arrow(g, 315, 285, 360, 285, C.dim);
      var a2 = arrow(g, 600, 285, 645, 285, C.dim);
      var note = TX(g, 480, 408, "One intent, three sites: success requires sophisticated, long-term planning and reasoning.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 434, "241 templates instantiate into 812 tasks like this; some are deliberately unachievable.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(goal, ease(clamp(t / 0.14, 0, 1)));
          show([stages[0], subs[0], nums[0]], ease(clamp((t - 0.18) / 0.12, 0, 1)));
          show(a1, ease(clamp((t - 0.34) / 0.1, 0, 1)));
          show([stages[1], subs[1], nums[1]], ease(clamp((t - 0.42) / 0.12, 0, 1)));
          show(a2, ease(clamp((t - 0.58) / 0.1, 0, 1)));
          show([stages[2], subs[2], nums[2]], ease(clamp((t - 0.66) / 0.12, 0, 1)));
          show(note, ease(clamp((t - 0.8) / 0.12, 0, 1)));
          show(note2, ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });
  /* ============ scene 3 — the observation: accessibility tree ============ */
  step("Scene 3: the agent sees the URL plus an accessibility tree with element IDs.",
    "Actions like click [1582] target elements directly - no pixels required.",
    function (g) {
      var page = S("rect", { x: 60, y: 150, width: 290, height: 250, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var pbar = S("line", { x1: 60, y1: 182, x2: 350, y2: 182, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var purl = TX(g, 76, 172, "onestopshop.com/item", { "font-size": 12, fill: C.dim, opacity: 0 });
      var pt = TX(g, 80, 214, "Product page", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 });
      var plines = [
        S("rect", { x: 80, y: 230, width: 180, height: 10, rx: 3, fill: C.line, opacity: 0 }, g),
        S("rect", { x: 80, y: 250, width: 230, height: 10, rx: 3, fill: C.line, opacity: 0 }, g),
        S("rect", { x: 80, y: 270, width: 150, height: 10, rx: 3, fill: C.line, opacity: 0 }, g)
      ];
      var pbtn = S("rect", { x: 80, y: 300, width: 130, height: 30, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      var pbtnT = TX(g, 145, 320, "Add to Cart", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var plab = TX(g, 205, 428, "the live site", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var a0 = arrow(g, 355, 275, 420, 275, C.dim);
      var panel = S("rect", { x: 425, y: 130, width: 475, height: 290, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var hlab = TX(g, 445, 160, "Observation = URL + accessibility tree", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      var rows = [
        ["banner", C.dim, 192],
        ["  [42]    textbox   'Search'", C.sub, 222],
        ["  [1582]  button    'Add to Cart'", C.ink, 252],
        ["  [1590]  link      'Checkout'", C.sub, 282],
        ["  ...     (trimmed for space)", C.dim, 312]
      ];
      var rowN = [], i;
      for (i = 0; i < rows.length; i++) {
        rowN.push(TX(g, 445, rows[i][2] + 18, rows[i][0], { "font-size": 14, fill: rows[i][1], opacity: 0 }));
      }
      var chip = box(g, 445, 356, 300, 44, "agent issues:  click [1582]", C.orange, 14);
      var note = TX(g, 540, 456, "Compact enough for an LLM prompt - unlike screenshots or raw HTML.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([page, pbar, purl], ease(clamp(t / 0.12, 0, 1)));
          show([pt, plines, pbtn, pbtnT, plab], ease(clamp((t - 0.08) / 0.12, 0, 1)));
          show(a0, ease(clamp((t - 0.22) / 0.08, 0, 1)));
          show(panel, ease(clamp((t - 0.28) / 0.1, 0, 1)));
          show(hlab, ease(clamp((t - 0.32) / 0.1, 0, 1)));
          for (i = 0; i < rows.length; i++) {
            show(rowN[i], ease(clamp((t - 0.38 - i * 0.06) / 0.1, 0, 1)));
          }
          show(chip, ease(clamp((t - 0.72) / 0.12, 0, 1)));
          show(note, ease(clamp((t - 0.86) / 0.12, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — the action space ============ */
  step("Scene 4: a tiny imperative action space - any LLM can be plugged in as the policy.",
    "13 actions cover clicking, typing, scrolling, tabs, navigation, noop, and stopping.",
    function (g) {
      TX(g, 60, 122, "Action space (Figure 4)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var acts = [
        ["click(elem)", C.dim], ["type(elem, text)", C.dim], ["hover(elem)", C.dim], ["press(key)", C.dim],
        ["scroll(dir)", C.dim], ["tab_focus(index)", C.dim], ["new_tab", C.dim], ["tab_close", C.dim],
        ["go_back", C.dim], ["go_forward", C.dim], ["goto(URL)", C.blue], ["noop", C.dim], ["stop", C.red]
      ];
      var chips = [], i;
      for (i = 0; i < acts.length; i++) {
        var cx = 70 + (i % 4) * 215, cy = 146 + Math.floor(i / 4) * 62;
        chips.push(box(g, cx, cy, 190, 46, acts[i][0], acts[i][1], 14.5));
      }
      var note = TX(g, 480, 442, "The policy is whatever LLM sits in the loop - the interface never changes.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (i = 0; i < acts.length; i++) {
            show(chips[i], ease(clamp((t - 0.06 - i * 0.045) / 0.12, 0, 1)));
          }
          show(note, ease(clamp((t - 0.76) / 0.16, 0, 1)));
        }
      };
    });
  /* ============ scene 5 — the agent loop and the validators ============ */
  step("Scene 5: an observe-act loop on the live sites, then validators check functional correctness.",
    "A task is solved only when every r_prog state check and r_info answer check passes.",
    function (g) {
      var n1 = box(g, 70, 140, 230, 66, "Observe: URL + tree", C.teal, 14.5);
      var n2 = box(g, 70, 300, 230, 66, "LLM picks next action", C.blue, 14.5);
      var n3 = box(g, 390, 300, 230, 66, "Execute on live site", C.orange, 14.5);
      var n4 = box(g, 390, 140, 230, 66, "Site state updates", C.red, 14.5);
      var ex = TX(g, 185, 392, "e.g. click [1582]", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var r1 = arrow(g, 185, 206, 185, 295, C.dim);
      var r2 = arrow(g, 300, 333, 385, 333, C.dim);
      var r3 = arrow(g, 505, 295, 505, 211, C.dim);
      var r4 = arrow(g, 390, 173, 305, 173, C.dim);
      var vpanel = S("rect", { x: 680, y: 140, width: 220, height: 226, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var vlab = TX(g, 790, 168, "Validators", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var v1 = TX(g, 700, 208, "r_prog: state checks", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var v1b = TX(g, 700, 230, "must_include(URL, ...) etc.", { "font-size": 12, fill: C.dim, opacity: 0 });
      var v2 = TX(g, 700, 268, "r_info: answer checks", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var v2b = TX(g, 700, 290, "exact_match, Must_include,", { "font-size": 12, fill: C.dim, opacity: 0 });
      var v2c = TX(g, 700, 308, "Must_not on the answer", { "font-size": 12, fill: C.dim, opacity: 0 });
      var vnote = TX(g, 790, 344, "run on the resulting state", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var va = arrow(g, 620, 200, 675, 200, C.dim);
      var solved = box(g, 680, 400, 220, 52, "all checks pass = solved", C.teal, 14);
      var va2 = arrow(g, 790, 371, 790, 395, C.dim);
      var note = TX(g, 300, 462, "A plausible answer alone never scores - only the state you actually created counts.", { "font-size": 14.5, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          show(n1, ease(clamp(t / 0.1, 0, 1)));
          show(r1, ease(clamp((t - 0.08) / 0.08, 0, 1)));
          show(n2, ease(clamp((t - 0.14) / 0.1, 0, 1)));
          show(ex, ease(clamp((t - 0.2) / 0.08, 0, 1)));
          show(r2, ease(clamp((t - 0.24) / 0.08, 0, 1)));
          show(n3, ease(clamp((t - 0.3) / 0.1, 0, 1)));
          show(r3, ease(clamp((t - 0.36) / 0.08, 0, 1)));
          show(n4, ease(clamp((t - 0.42) / 0.1, 0, 1)));
          show(r4, ease(clamp((t - 0.48) / 0.08, 0, 1)));
          show(va, ease(clamp((t - 0.56) / 0.08, 0, 1)));
          show(vpanel, ease(clamp((t - 0.6) / 0.1, 0, 1)));
          show(vlab, ease(clamp((t - 0.64) / 0.08, 0, 1)));
          show([v1, v1b], ease(clamp((t - 0.68) / 0.08, 0, 1)));
          show([v2, v2b, v2c], ease(clamp((t - 0.74) / 0.08, 0, 1)));
          show(vnote, ease(clamp((t - 0.78) / 0.08, 0, 1)));
          show(va2, ease(clamp((t - 0.82) / 0.06, 0, 1)));
          show(solved, ease(clamp((t - 0.86) / 0.08, 0, 1)));
          show(note, ease(clamp((t - 0.9) / 0.1, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Scene 6: the gap that framed the agent race - 14.41% for the best GPT-4 agent vs 78.24% for humans.",
    "Table 2: end-to-end success rate on 812 tasks; SRAC and SRUA split achievable vs unachievable tasks.",
    function (g) {
      TX(g, 60, 118, "End-to-end task success rate (Table 2)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var names = ["Human", "GPT-4 CoT + UA", "GPT-4 no hint"];
      var vals = [78.24, 11.70, 14.41];
      var cols = [C.teal, C.blue, C.orange];
      var base = 400, i, bars = [], hs = [], vls = [];
      for (i = 0; i < 3; i++) {
        var cx = 250 + i * 230;
        var h = vals[i] * 3.1;
        hs.push(h);
        bars.push(S("rect", { x: cx - 45, y: base, width: 90, height: 0, rx: 4, fill: cols[i], opacity: 0.9 }, g));
        vls.push(TX(g, cx, base - h - 8, vals[i].toFixed(2), { "font-size": 15, "font-weight": 800, fill: cols[i], "text-anchor": "middle", opacity: 0 }));
        TX(g, cx, 421, names[i], { "font-size": 13.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      }
      var ax = S("line", { x1: 60, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var ctrs = makeCounters(g, [
        { x: 118, c: C.teal, label: "human SR" },
        { x: 845, c: C.orange, label: "best GPT-4 SR" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          show(ax, ease(clamp(t / 0.1, 0, 1)));
          for (i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.12 - i * 0.12) / 0.24, 0, 1));
            var h = hs[i] * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vls[i].setAttribute("opacity", ease(clamp((t - 0.28 - i * 0.12) / 0.1, 0, 1)));
          }
          var ce = ease(clamp((t - 0.62) / 0.28, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([(78.24 * ce).toFixed(2), (14.41 * ce).toFixed(2)]);
        }
      };
    });
  /* ---------- mount ---------- */
  function mount(el) {
    var W = 960, H = 540;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "WebArena animated explainer" });
    el.innerHTML = "";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    TX(svg, 40, 54, "WebArena: a realistic environment for web agents", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Functional sites, 812 validated intents, and scoring by functional correctness - not answer text.", { "font-size": 17 });

    var groups = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: i === 0 ? "inline" : "none" }, svg);
      groups.push(g);
    }
    var insts = STEPS.map(function (s, i2) { return s.build(groups[i2]); });

    S("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    /* control bar (HTML) */
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px/1.4 sans-serif;color:#9aa8b6;";
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPause = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#eef3f8;";
    var stepTx = document.createElement("span");
    stepTx.style.cssText = "color:#66737f;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(stepTx);
    el.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = parseInt(new URLSearchParams(location.search).get("step"), 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    } catch (e) { /* no location */ }
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia */ }
    if (reduced) { playing = false; t = 1; }

    function renderScene() {
      for (var i3 = 0; i3 < groups.length; i3++) groups[i3].setAttribute("display", i3 === idx ? "inline" : "none");
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPause.textContent = playing ? "Pause" : "Play";
      insts[idx].update(clamp(t, 0, 1));
    }
    function frame(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === STEPS.length - 1) { t = 1; playing = false; renderScene(); bPause.textContent = "Replay"; return; }
          idx++; t = 0;
        }
        insts[idx].update(clamp(t, 0, 1));
        footerTx.textContent = STEPS[idx].footer;
        capTx.textContent = STEPS[idx].caption;
        stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function goto(i2) {
      idx = clamp(i2, 0, STEPS.length - 1);
      t = 0; last = 0; playing = true;
      if (reduced) { playing = false; t = 1; }
      renderScene();
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPause.addEventListener("click", function () {
      if (bPause.textContent === "Replay") { idx = 0; }
      playing = !playing; last = 0;
      if (!playing && t >= 1) t = 1;
      renderScene();
    });
    renderScene();
    return { destroy: function () { cancelAnimationFrame(raf); el.innerHTML = ""; } };
  }

  window.PaperAnim = { mount: mount };
})();