(function () {
  "use strict";
  var C = { bg:"#0e1217", panel:"#16202b", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", grey:"#3d4956" };
  var DUR = 2600, HOLD = 500;
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(g, x, y, str, size, fill, anchor, weight) {
    var t = S("text", { x: x, y: y, "font-size": size, fill: fill, "text-anchor": anchor || "middle", "font-family": "Inter,system-ui,sans-serif", "font-weight": weight || "normal" }, g);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // Scene 1: the hypothesis - knowledge is already in pretraining
  step("Hypothesis: a large pretrained model already has the skills; alignment only teaches it the right format.", "Superficial alignment hypothesis (Section 2).", function (g) {
    TX(g, 480, 140, "Llama-65B was pretrained on ~1T tokens", 22, C.ink, "middle", "600");
    var panel = S("rect", { x: 130, y: 175, width: 300, height: 190, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 280, 205, "Knowledge (already there)", 16, C.blue, "middle", "600");
    var skills = ["math", "code", "writing", "reasoning", "world facts"];
    var chips = [];
    skills.forEach(function (s, i) {
      var cx = 170 + (i % 2) * 130, cy = 225 + Math.floor(i / 2) * 42;
      var r = S("rect", { x: cx, y: cy, width: 115, height: 32, rx: 16, fill: C.blue, opacity: 0 }, g);
      var t = TX(g, cx + 57, cy + 21, s, 13, C.ink, "middle", "500");
      t.setAttribute("opacity", 0);
      chips.push({ r: r, t: t, i: i });
    });
    var panel2 = S("rect", { x: 530, y: 175, width: 300, height: 190, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 680, 205, "Format (learned by SFT)", 16, C.teal, "middle", "600");
    var fmt = S("rect", { x: 560, y: 225, width: 240, height: 120, rx: 8, fill: C.teal, opacity: 0 }, g);
    var fmtTx = TX(g, 680, 275, "instruction in,", 14, C.bg, "middle", "600");
    var fmtTx2 = TX(g, 680, 297, "helpful answer out", 14, C.bg, "middle", "600");
    fmtTx.setAttribute("opacity", 0); fmtTx2.setAttribute("opacity", 0);
    var arrow = S("path", { d: "M440 270 L520 270", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)", opacity: 0 }, g);
    var punch = TX(g, 480, 420, "If true, a handful of careful examples can unlock the rest", 16, C.orange, "middle", "600");
    punch.setAttribute("opacity", 0);
    return { update: function (t) {
      var f = ease(seg(t, 0, 0.45));
      panel.setAttribute("opacity", f);
      chips.forEach(function (c) { var cf = ease(seg(t, 0.1 + c.i * 0.06, 0.3 + c.i * 0.06)); c.r.setAttribute("opacity", cf * 0.25); c.t.setAttribute("opacity", cf); });
      var f2 = ease(seg(t, 0.35, 0.7));
      panel2.setAttribute("opacity", f2);
      arrow.setAttribute("opacity", f2);
      fmt.setAttribute("opacity", f2 * 0.85);
      fmtTx.setAttribute("opacity", f2); fmtTx2.setAttribute("opacity", f2);
      var f3 = ease(seg(t, 0.7, 0.95));
      punch.setAttribute("opacity", f3);
    } };
  });

  // Scene 2: curation funnel - 1,000 examples total
  step("Curation: 750 examples filtered from community sources plus 250 hand-written - no model-generated data.", "1,000 total; diversity of intent beats per-source quality.", function (g) {
    TX(g, 480, 135, "Where the 1,000 examples come from (Table 1)", 21, C.ink, "middle", "600");
    var rows = [
      { lab: "StackExchange STEM", n: 200, tok: "523 avg tokens", col: C.blue, kind: "community" },
      { lab: "StackExchange Other", n: 200, tok: "530 avg tokens", col: C.blue, kind: "community" },
      { lab: "wikiHow", n: 200, tok: "1,811 avg tokens", col: C.teal, kind: "community" },
      { lab: "Reddit WP (filtered)", n: 150, tok: "274 avg tokens", col: C.orange, kind: "community" },
      { lab: "News Industry (NI)", n: 50, tok: "92 avg tokens", col: C.purple, kind: "manual" },
      { lab: "Group A (hand-written)", n: 200, tok: "334 avg tokens", col: C.red, kind: "manual" }
    ];
    var baseX = 260, maxW = 480, els = [];
    rows.forEach(function (r, i) {
      var y = 170 + i * 42;
      var lab = TX(g, baseX - 12, y + 18, r.lab, 14, C.sub, "end");
      var w = maxW * r.n / 250;
      var rect = S("rect", { x: baseX, y: y, width: 0, height: 26, rx: 4, fill: r.col, opacity: 0.85 }, g);
      var val = TX(g, baseX + w + 10, y + 18, r.n + "  (" + r.tok + ")", 13, C.ink, "start", "500");
      val.setAttribute("opacity", 0);
      els.push({ rect: rect, val: val, w: w, r: r });
    });
    var total = TX(g, 480, 448, "750 community + 250 hand-written = 1,000 examples", 16, C.orange, "middle", "600");
    total.setAttribute("opacity", 0);
    var note = TX(g, 480, 470, "filters: score >= 10, 1200-4096 chars, first-person/reference prompts removed", 12, C.dim);
    note.setAttribute("opacity", 0);
    return { update: function (t) {
      els.forEach(function (e, i) {
        var f = ease(seg(t, i * 0.08, 0.35 + i * 0.08));
        e.rect.setAttribute("width", e.w * f);
        e.val.setAttribute("opacity", ease(seg(t, 0.3 + i * 0.08, 0.5 + i * 0.08)));
      });
      var f2 = ease(seg(t, 0.75, 0.95));
      total.setAttribute("opacity", f2);
      note.setAttribute("opacity", f2 * 0.9);
    } };
  });

  // Scene 3: plain SFT, 15 epochs, checkpoint picked by eye
  step("Training is plain supervised fine-tuning: 15 epochs, one loss on the answer tokens.", "Checkpoint chosen by manual inspection between epochs 5 and 10.", function (g) {
    TX(g, 480, 140, "Supervised fine-tuning of Llama-65B", 21, C.ink, "middle", "600");
    var box = S("rect", { x: 150, y: 170, width: 300, height: 150, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 300, 200, "One pass per example", 15, C.teal, "middle", "600");
    var l1 = TX(g, 300, 230, "loss = -sum log P(answer | prompt)", 14, C.ink);
    var l2 = TX(g, 300, 256, "lr 1e-5 -> 1e-6 (linear decay)", 13, C.sub);
    var l3 = TX(g, 300, 280, "batch 32, 2048-token trim, EOT stop", 13, C.sub);
    var l4 = TX(g, 300, 304, "residual dropout 0.0 -> 0.3", 13, C.sub);
    // epoch strip
    var ex = 500, ew = 22, ey = 210, dots = [];
    TX(g, 660, 195, "15 epochs", 14, C.sub, "middle", "600");
    for (var i = 0; i < 15; i++) {
      var inPick = i >= 4 && i <= 9;
      var d = S("rect", { x: ex + i * (ew + 6), y: ey, width: ew, height: 26, rx: 4, fill: inPick ? C.orange : C.grey, opacity: 0 }, g);
      dots.push(d);
    }
    var pick = TX(g, 660, 268, "epochs 5-10 inspected by hand", 13, C.orange, "middle", "500");
    pick.setAttribute("opacity", 0);
    var foot3 = TX(g, 480, 400, "No RLHF, no reward model, no model-generated data", 16, C.ink, "middle", "600");
    foot3.setAttribute("opacity", 0);
    return { update: function (t) {
      var f = ease(seg(t, 0, 0.4));
      box.setAttribute("opacity", f);
      l1.setAttribute("opacity", f); l2.setAttribute("opacity", f);
      l3.setAttribute("opacity", ease(seg(t, 0.1, 0.45))); l4.setAttribute("opacity", ease(seg(t, 0.1, 0.45)));
      dots.forEach(function (d, i) { d.setAttribute("opacity", ease(seg(t, 0.35 + i * 0.02, 0.5 + i * 0.02)) * 0.9); });
      var f2 = ease(seg(t, 0.7, 0.9));
      pick.setAttribute("opacity", f2);
      foot3.setAttribute("opacity", ease(seg(t, 0.8, 0.98)));
    } };
  });

  // Scene 4: ablations - diversity and quality beat quantity
  step("Ablations: 2K diverse examples beat 2K homogeneous ones, and 32K Stack Exchange data plateaus.", "Diversity of intent and filtering matter; raw quantity stops paying.", function (g) {
    TX(g, 480, 135, "ChatGPT score vs data (7B models, quality-filtered StackExchange)", 19, C.ink, "middle", "600");
    // left: mini bars for Figure 5 style comparison - only labeled qualitatively
    var pairs = [
      { lab: "homogeneous", v: 1.1, col: C.grey, txt: "worse" },
      { lab: "diverse", v: 1.6, col: C.teal, txt: "+0.5 pt, significant" }
    ];
    var baseY = 350, bx = 180;
    TX(g, 300, 170, "2K homogeneous vs 2K diverse", 14, C.sub, "middle", "600");
    var bars = [];
    pairs.forEach(function (p, i) {
      var x = bx + i * 150;
      var h = p.v * 90;
      var rect = S("rect", { x: x, y: baseY, width: 90, height: 0, rx: 5, fill: p.col, opacity: 0.9 }, g);
      var lab = TX(g, x + 45, baseY + 24, p.lab, 13, C.sub);
      var val = TX(g, x + 45, baseY - h - 10, p.txt, 13, p.col === C.teal ? C.teal : C.dim, "middle", "600");
      val.setAttribute("opacity", 0);
      bars.push({ rect: rect, val: val, h: h });
    });
    // right: plateau curve (Figure 6): 2K -> 32K barely moves, ~3.8
    var px = 560, pw = 320, py0 = 380, ph = 200;
    var axis = S("path", { d: "M" + px + " " + (py0 - ph) + " L" + px + " " + py0 + " L" + (px + pw) + " " + py0, stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
    TX(g, px + pw / 2, py0 + 26, "data size (exponential, 2K -> 32K)", 12, C.dim);
    var pts = [[0, 0.55], [0.33, 0.72], [0.66, 0.82], [1, 0.88]];
    var dpath = "M" + px + " " + (py0 - pts[0][1] * ph);
    pts.forEach(function (p) { dpath += " L" + (px + p[0] * pw) + " " + (py0 - p[1] * ph); });
    var curve = S("path", { d: dpath, stroke: C.orange, "stroke-width": 3, fill: "none", opacity: 0 }, g);
    var endDot = S("circle", { cx: px + pw, cy: py0 - 0.88 * ph, r: 5, fill: C.orange, opacity: 0 }, g);
    var endTx = TX(g, px + pw - 6, py0 - 0.88 * ph - 14, "plateau ~3.8", 13, C.orange, "end", "600");
    endTx.setAttribute("opacity", 0);
    var msg = TX(g, 480, 448, "Quality filter: +0.5 over unfiltered. More data: no.", 16, C.ink, "middle", "600");
    msg.setAttribute("opacity", 0);
    return { update: function (t) {
      bars.forEach(function (b, i) {
        var f = ease(seg(t, i * 0.1, 0.35 + i * 0.1));
        b.rect.setAttribute("y", baseY - b.h * f);
        b.rect.setAttribute("height", b.h * f);
        b.val.setAttribute("opacity", ease(seg(t, 0.3 + i * 0.1, 0.45 + i * 0.1)));
      });
      var f2 = ease(seg(t, 0.45, 0.8));
      curve.setAttribute("opacity", f2);
      endDot.setAttribute("opacity", ease(seg(t, 0.75, 0.9)));
      endTx.setAttribute("opacity", ease(seg(t, 0.75, 0.9)));
      msg.setAttribute("opacity", ease(seg(t, 0.85, 1)));
    } };
  });

  // Scene 5: multi-turn - 30 hand-written dialogues unlock conversations
  step("Zero-shot multi-turn is the weak spot; just 30 hand-written dialogues fix most of it.", "Human win/tie rates over 10 test chats (Figure 7).", function (g) {
    TX(g, 480, 135, "Multi-turn chats: before vs after 30 dialogues", 20, C.ink, "middle", "600");
    var baseY = 390, maxH = 190;
    function stack(x, label, parts) {
      var y = baseY, acc = 0;
      var rects = [];
      parts.forEach(function (p) {
        var h = maxH * p.v / 100;
        var r = S("rect", { x: x, y: baseY, width: 110, height: 0, rx: 3, fill: p.col, opacity: 0.9 }, g);
        var vt = TX(g, x + 55, 0, p.v + "% " + p.name, 12, C.ink, "middle", "500");
        vt.setAttribute("opacity", 0);
        rects.push({ r: r, vt: vt, h: h, p: p });
        acc += h;
      });
      var lab = TX(g, x + 55, baseY + 24, label, 14, C.sub);
      return { rects: rects };
    }
    var A = stack(250, "zero-shot (1,000 prompts)", [
      { name: "win", v: 45.2, col: C.teal }, { name: "tie", v: 35.7, col: C.grey }, { name: "lose", v: 19.1, col: C.red }
    ]);
    var B = stack(600, "+30 dialogues", [
      { name: "win", v: 76.1, col: C.teal }, { name: "tie", v: 21.7, col: C.grey }, { name: "lose", v: 2.2, col: C.red }
    ]);
    var fails = TX(g, 480, 448, "Failed turns across 46 turns: 15 -> 1", 15, C.orange, "middle", "600");
    fails.setAttribute("opacity", 0);
    return { update: function (t) {
      function draw(grp, delay) {
        var yAcc = 0;
        grp.rects.forEach(function (e, i) {
          var f = ease(seg(t, delay + i * 0.08, delay + 0.3 + i * 0.08));
          var h = e.h * f;
          yAcc += h;
          e.r.setAttribute("y", baseY - yAcc);
          e.r.setAttribute("height", h);
          e.vt.setAttribute("y", baseY - yAcc + h / 2 + 4);
          e.vt.setAttribute("opacity", ease(seg(t, delay + 0.25 + i * 0.08, delay + 0.45 + i * 0.08)));
        });
      }
      draw(A, 0);
      draw(B, 0.25);
      fails.setAttribute("opacity", ease(seg(t, 0.85, 1)));
    } };
  });

  // Scene 6: headline - blind battles vs GPT-4 and friends
  step("Headline: in blind human battles LIMA wins-or-ties GPT-4 43% of the time - and 74% vs Alpaca-65B.", "300 test prompts, win+tie rates (Figure 1).", function (g) {
    TX(g, 480, 130, "Human blind preference: LIMA win + tie rate", 21, C.ink, "middle", "600");
    var rows = [
      { lab: "GPT-4", v: 43, col: C.red },
      { lab: "Claude", v: 46, col: C.orange },
      { lab: "Bard", v: 58, col: C.blue },
      { lab: "DaVinci003", v: 65, col: C.purple },
      { lab: "Alpaca-65B", v: 74, col: C.teal }
    ];
    var baseX = 250, maxW = 520, els = [];
    rows.forEach(function (r, i) {
      var y = 165 + i * 46;
      TX(g, baseX - 12, y + 19, r.lab, 14, C.sub, "end", "500");
      var w = maxW * r.v / 100;
      var rect = S("rect", { x: baseX, y: y, width: 0, height: 28, rx: 5, fill: r.col, opacity: 0.88 }, g);
      var val = TX(g, baseX + w + 12, y + 19, r.v + "%", 15, r.col, "start", "700");
      val.setAttribute("opacity", 0);
      els.push({ rect: rect, val: val, w: w });
    });
    var punch = TX(g, 480, 430, "A 1,000-example model stands with GPT-4 on presentation", 17, C.ink, "middle", "700");
    punch.setAttribute("opacity", 0);
    var sub = TX(g, 480, 455, "content still trails - the gap is format, not knowledge", 13, C.dim);
    sub.setAttribute("opacity", 0);
    return { update: function (t) {
      els.forEach(function (e, i) {
        var f = ease(seg(t, i * 0.1, 0.4 + i * 0.1));
        e.rect.setAttribute("width", e.w * f);
        e.val.setAttribute("opacity", ease(seg(t, 0.3 + i * 0.1, 0.5 + i * 0.1)));
      });
      var f2 = ease(seg(t, 0.75, 0.95));
      punch.setAttribute("opacity", f2);
      sub.setAttribute("opacity", ease(seg(t, 0.85, 1)));
    } };
  });

  // ---- mount ----
  function mount(el) {
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "background:" + C.bg + ";border-radius:12px" }, el);
    var defs = S("defs", {}, svg);
    var marker = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.sub }, marker);
    var titleTx = TX(svg, 480, 50, "LIMA: Less Is More for Alignment", 24, C.ink, "middle", "700");
    var subTx = TX(svg, 480, 78, "Zhou et al., NeurIPS 2023", 14, C.sub);
    var capTx = TX(svg, 480, 496, "", 15, C.ink);
    var footTx = TX(svg, 480, 522, "", 13, C.dim);
    var sceneG = null, ctrl = null;
    var cur = 0, t0 = 0, raf = 0, upd = null, paused = false;
    var params = new URLSearchParams(location.search);
    var wantStep = parseInt(params.get("step") || "0", 10);
    var staticMode = params.get("t") === "1" || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (wantStep >= 1 && wantStep <= STEPS.length) cur = wantStep - 1;

    function showScene(i) {
      if (sceneG) sceneG.remove();
      sceneG = S("g", {}, svg);
      var st = STEPS[i];
      capTx.textContent = st.caption;
      footTx.textContent = st.footer;
      upd = st.build(sceneG);
      if (staticMode) { upd.update(1); } else { t0 = performance.now(); upd.update(0); }
    }
    function tick(now) {
      if (upd) {
        var t = (now - t0) / DUR;
        upd.update(clamp(t, 0, 1));
        if (t >= 1 + HOLD / DUR) { cur = (cur + 1) % STEPS.length; showScene(cur); }
      }
      raf = requestAnimationFrame(tick);
    }
    function buildCtl() {
      ctrl = document.createElement("div");
      ctrl.className = "pwa-ctl";
      STEPS.forEach(function (s, i) {
        var b = document.createElement("button");
        b.textContent = String(i + 1);
        b.onclick = function () { cur = i; showScene(cur); paintBtns(); };
        ctrl.appendChild(b);
      });
      el.appendChild(ctrl);
      paintBtns();
    }
    function paintBtns() {
      if (!ctrl) return;
      Array.prototype.forEach.call(ctrl.children, function (b, i) {
        b.style.opacity = i === cur ? "1" : "0.45";
      });
    }
    showScene(cur);
    if (!staticMode) { buildCtl(); raf = requestAnimationFrame(tick); }
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }
  window.PaperAnim = { mount: mount };
})();