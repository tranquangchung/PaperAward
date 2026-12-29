/* ChatDev: Communicative Agents for Software Development (Qian et al. — ACL 2024, 2024.acl-long.810) — 6 scenes.
   All numbers from the paper (arXiv 2307.07924): Tables 1–4, Figure 3, Sections 3–4. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---------- Scene 1: one prompt, a company ---------- */
  step(
    "One prompt in, a five-role company chats",
    "ChatDev — Qian et al., ACL 2024 · arXiv 2307.07924 · all numbers from the paper",
    function (g) {
      heading(g, "The setup: one LLM is not enough");
      card(g, 60, 140, 390, 150, C.red, "Single-model coding", [
        "one prompt \u2192 one shot, no structure",
        "placeholders, hallucinated APIs",
        "GPT-Engineer quality: 0.1419"
      ]);
      card(g, 510, 140, 390, 150, C.teal, "ChatDev: virtual software co.", [
        "5 social roles, 1 frozen LLM",
        "role = system prompt (Eq. 2)",
        "ChatDev quality: 0.3953"
      ]);
      arrow(g, 456, 215, 504, 215, C.teal);
      var roles = ["CEO", "CTO", "Programmer", "Reviewer", "Tester"];
      for (var i = 0; i < roles.length; i++) {
        var cx = 160 + i * 160;
        node(g, cx, 395, 36, roles[i], i < 2 ? C.blue : C.teal);
        if (i > 0) arrow(g, cx - 160 + 40, 395, cx - 40, 395, C.line);
      }
      TX(g, 480, 470, "Inception prompting \u03c1: instructor = \u03c1(LLM, P_I), assistant = \u03c1(LLM, P_A)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return { update: function () {} };
    }
  );
  /* ---------- Scene 2: the chat chain ---------- */
  step(
    "The chat chain: 3 phases, 5 subtasks, one recursive pattern",
    "ChatDev — Qian et al., ACL 2024 · arXiv 2307.07924 · all numbers from the paper",
    function (g) {
      heading(g, "Chat chain C (Eq. 1): phases \u2192 subtasks \u2192 chats");
      function phaseBox(x, w, title, chips) {
        S("rect", { x: x, y: 148, width: w, height: 128, rx: 10, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, 172, title, { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", "font-weight": 600 });
        for (var i = 0; i < chips.length; i++) {
          var c = chips[i];
          S("rect", { x: c[0], y: 196, width: c[2], height: 44, rx: 8, fill: "#0e1217", stroke: C.teal, "stroke-width": 1.5 }, g);
          TX(g, c[0] + c[2] / 2, 223, c[1], { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
        }
      }
      phaseBox(70, 200, "Phase 1 · Design", [[100, "Design", 140]]);
      phaseBox(330, 330, "Phase 2 · Coding", [[345, "Coding", 90], [450, "Complete", 95], [560, "Review", 85]]);
      phaseBox(720, 180, "Phase 3 · Testing", [[740, "Sys. Testing", 140]]);
      arrow(g, 276, 218, 324, 218, C.teal);
      TX(g, 300, 208, "\u03c4", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 666, 218, 714, 218, C.teal);
      TX(g, 690, 208, "\u03c4", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      card(g, 60, 316, 840, 132, C.blue, "One recursive pattern, three levels", [
        "subtask = \u27e8I \u2192 A, A ; I\u27e9 loop \u2014 instructor asks, assistant answers",
        "coding replies start with <SOLUTION> so extraction \u03c4 is mechanical",
        "stop rule: 2 rounds with unchanged code, or 10 communication rounds"
      ]);
      return { update: function () {} };
    }
  );
  /* ---------- Scene 3: communicative dehallucination ---------- */
  step(
    "Communicative dehallucination: the assistant asks before answering",
    "ChatDev — Qian et al., ACL 2024 · arXiv 2307.07924 · all numbers from the paper",
    function (g) {
      heading(g, "Fixing hallucination: ask first (Eqs. 6\u20137)");
      card(g, 60, 148, 400, 180, C.red, "Vanilla chat (Eq. 6)", [
        "\u27e8I \u2192 A, A ; I\u27e9 loops without end",
        "vague instruction \u2192 invented specifics",
        "without CDH: quality 0.3953 \u2192 0.3094"
      ]);
      card(g, 500, 148, 400, 180, C.teal, "Dehallucination (Eq. 7)", [
        "assistant flips to instructor: A \u2192 I",
        "asks clarifying questions until concrete",
        "then reverts to assistant and answers"
      ]);
      arrow(g, 466, 238, 494, 238, C.orange);
      TX(g, 480, 372, "Reviewer agents catch each other's shortcuts:", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      TX(g, 480, 400, "'Method Not Implemented' = 34.85% of review discussions (Fig. 4)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return { update: function () {} };
    }
  );
  /* ---------- Scene 4: memory ---------- */
  step(
    "Memory: raw chat stays local, only solutions travel",
    "ChatDev — Qian et al., ACL 2024 · arXiv 2307.07924 · all numbers from the paper",
    function (g) {
      heading(g, "Two memories, one direction (Eqs. 3\u20135)");
      card(g, 60, 152, 360, 168, C.blue, "Short-term M\u1d62\u209c (per subtask)", [
        "(I\u2081,A\u2081), (I\u2082,A\u2082), \u2026 every round",
        "both sides read the same transcript",
        "discarded at the phase boundary"
      ]);
      card(g, 540, 152, 360, 168, C.teal, "Long-term M\u0303\u1d62 (across phases)", [
        "solutions only \u2014 never raw chat",
        "\u03c4(M) extracts deliverables at the end",
        "seeds the next subtask's first message"
      ]);
      arrow(g, 428, 236, 532, 236, C.teal);
      TX(g, 480, 222, "\u03c4", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 372, "Document handoffs, not transcripts \u2014 the design doc is all coding reads.", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 400, "Small context, but early mistakes propagate forward.", { "font-size": 15.5, fill: C.sub, "text-anchor": "middle" });
      return { update: function () {} };
    }
  );
  /* ---------- Scene 5: SRDD results ---------- */
  step(
    "SRDD results: quality nearly triples both baselines",
    "ChatDev — Qian et al., ACL 2024 · arXiv 2307.07924 · Tables 1\u20133",
    function (g) {
      heading(g, "Quality on SRDD (1,200 requests, Table 1)");
      var rows = [
        ["ChatDev", 0.3953, C.teal],
        ["MetaGPT", 0.1523, C.blue],
        ["GPT-Engineer", 0.1419, C.blue]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 60, 172 + i * 54, 300, 24, rows[i][2], rows[i][0], rows[i][1].toFixed(4)));
      }
      card(g, 470, 148, 430, 168, C.blue, "Pairwise wins (Table 2)", [
        "human vs GPT-Engineer: 90.16%",
        "human vs MetaGPT: 88.00%",
        "GPT-4 judge: 77.08% / 57.08%"
      ]);
      TX(g, 480, 380, "Executability: 0.8800 vs 0.3583 / 0.4145 \u2014 the biggest gap of all four metrics.", { "font-size": 15.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 408, "Cost: 22,949 tokens/request \u2014 3\u00d7 GPT-Engineer, less than MetaGPT's 29,279.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = clamp((t - 0.08 - i * 0.12) * 3, 0, 1);
            bars[i].set(f * rows[i][1] / 0.45, f >= 1);
          }
        }
      };
    }
  );
  /* ---------- Scene 6: ablations + headline ---------- */
  step(
    "Ablations: roles and dehallucination carry the result",
    "ChatDev — Qian et al., ACL 2024 · arXiv 2307.07924 · Tables 3\u20134, Fig. 3",
    function (g) {
      heading(g, "Quality ablations (Table 4)");
      var rows = [
        ["ChatDev full", 0.3953, C.teal],
        ["halt after Review", 0.3717, C.blue],
        ["w/o CDH", 0.3094, C.orange],
        ["halt after Coding", 0.2512, C.orange],
        ["w/o Roles", 0.2212, C.red]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        bars.push(hbar(g, 60, 164 + i * 46, 300, 22, rows[i][2], rows[i][0], rows[i][1].toFixed(4)));
      }
      card(g, 470, 148, 430, 150, C.blue, "What agents talk about (Fig. 3)", [
        "57.20% natural vs 42.80% code",
        "code talk: testing 61.09%, review 18.53%",
        "top error: ModuleNotFound 45.76%"
      ]);
      var note = TX(g, 480, 400, "Structure beats size: one frozen LLM + a chat chain nearly triples quality.", { "font-size": 19, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var note2 = TX(g, 480, 428, "Roles: executability 0.8800 \u2192 0.5800 without them.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      note2.setAttribute("opacity", 0);
      var st = {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = clamp((t - 0.08 - i * 0.09) * 3, 0, 1);
            bars[i].set(f * rows[i][1] / 0.45, f >= 1);
          }
          var op = clamp((t - 0.7) * 4, 0, 1);
          note.setAttribute("opacity", op);
          note2.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
      return st;
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ChatDev: Communicative Agents for Software Development", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Qian et al., ACL 2024 — LLM agents as a virtual software company: chat chains, roles, dehallucination.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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