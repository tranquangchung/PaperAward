(function () {
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ---- Scene 1: a box is just coordinates the LLM speaks ----
  step("VLM grounding speaks boxes as text: each box is four numbers, quantized into tokens",
    "LocateAnything quantizes every coordinate to [0, 1000], so a box like [128, 96, 402, 351] becomes six tokens", function (g) {
      // image thumbnail with a stop sign + box
      var img = S("g", {}, g);
      S("rect", { x: 70, y: 130, width: 250, height: 190, rx: 8, fill: "#131a22", stroke: C.line }, img);
      S("circle", { cx: 195, cy: 210, r: 42, fill: "none", stroke: C.red, "stroke-width": 5 }, img);
      TX(img, 195, 217, "STOP", { fill: C.red, "font-size": 17, "font-weight": 800, "text-anchor": "middle" });
      var box = S("rect", { x: 138, y: 153, width: 114, height: 114, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, img);
      TX(img, 195, 350, "native-resolution image", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var q = S("g", { opacity: 0 }, g);
      TX(q, 380, 150, "Query: “locate the stop sign”", { fill: C.ink, "font-size": 17 });
      var toks = S("g", { opacity: 0 }, g);
      TX(toks, 380, 200, "Box [128, 96, 402, 351]  →  quantized tokens:", { fill: C.sub, "font-size": 16 });
      var tt = ["128", "96", "402", "351", "<box>", "</box>"];
      for (var i = 0; i < 6; i++) {
        S("rect", { x: 380 + i * 84, y: 220, width: 74, height: 40, rx: 6, fill: "#16202b", stroke: i < 4 ? C.blue : C.purple, "stroke-width": 1.5 }, toks);
        TX(toks, 417 + i * 84, 246, tt[i], { fill: i < 4 ? C.blue : C.purple, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 380, 300, "four coordinates + two structure tokens = one six-token answer", { fill: C.dim, "font-size": 15 });
      var t1 = ease;
      return { update: function (t) {
        box.setAttribute("opacity", t1(t * 3 - 0.1));
        q.setAttribute("opacity", t1(t * 3 - 0.6));
        toks.setAttribute("opacity", t1(t * 3 - 1.2));
        note.setAttribute("opacity", t1(t * 3 - 1.8));
      } };
    });

  // ---- Scene 2: NTP 6 passes vs PBD 1 pass ----
  step("Standard decoding emits the box token by token - six forward passes for one box",
    "Parallel box decoding emits all six tokens of a block in ONE pass: 16.9 vs 3.9 boxes/s, 1.3 for textual coordinates", function (g) {
      TX(g, 70, 130, "Token-by-token (NTP):", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var tt = ["128", "96", "402", "351", "<box>", "</box>"];
      var chips = [];
      for (var i = 0; i < 6; i++) {
        var ch = S("g", { opacity: 0 }, g);
        S("rect", { x: 320 + i * 96, y: 104, width: 84, height: 46, rx: 6, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5 }, ch);
        TX(ch, 362 + i * 96, 126, tt[i], { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
        TX(ch, 362 + i * 96, 144, "pass " + (i + 1), { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
        chips.push(ch);
      }
      var cnt1 = TX(g, 70, 172, "forward passes: 0", { fill: C.sub, "font-size": 15 });
      var bps1 = S("g", { opacity: 0 }, g);
      TX(bps1, 320, 172, "= 1.3 boxes/s (textual coords) or 3.9 (quantized)", { fill: C.dim, "font-size": 15 });
      // PBD lane
      var pb = S("g", { opacity: 0 }, g);
      TX(pb, 70, 250, "Parallel box decoding (PBD):", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      S("rect", { x: 320, y: 228, width: 564, height: 66, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, pb);
      for (var j = 0; j < 6; j++) {
        S("rect", { x: 336 + j * 88, y: 244, width: 76, height: 34, rx: 6, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, pb);
        TX(pb, 374 + j * 88, 266, tt[j], { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      }
      TX(pb, 70, 294, "ONE pass emits the whole block", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      var bps2 = S("g", { opacity: 0 }, g);
      TX(bps2, 320, 330, "16.9 boxes/s in Fast mode - up to 13x textual decoding", { fill: C.teal, "font-size": 15 });
      var div = S("line", { x1: 70, y1: 200, x2: 890, y2: 200, stroke: C.line }, g);
      div.setAttribute("opacity", 0);
      return { update: function (t) {
        var n = Math.floor(ease(t * 2.2) * 6.001);
        cnt1.textContent = "forward passes: " + n;
        for (var i = 0; i < 6; i++) chips[i].setAttribute("opacity", i < n ? 1 : 0);
        bps1.setAttribute("opacity", ease(t * 3.6 - 1.4));
        div.setAttribute("opacity", ease(t * 3.6 - 1.2));
        pb.setAttribute("opacity", ease(t * 3.6 - 1.6));
        bps2.setAttribute("opacity", ease(t * 3.6 - 2.2));
      } };
    });

  // ---- Scene 3: dual-stream training ----
  step("Training carries the answer twice: one next-token stream and one block stream, jointly",
    "Mask: causal across blocks, bidirectional within a block; loss = L_ntp + L_mtp", function (g) {
      TX(g, 70, 128, "x_all  =  x_vis ⊕ x_q ⊕ x_ntp ⊕ x_blk", { fill: C.ink, "font-size": 19, "font-weight": 700 });
      var segs = [
        { x: 70, w: 190, lab: "x_vis  (visual tokens)", col: C.dim },
        { x: 270, w: 130, lab: "x_q  (query)", col: C.orange },
        { x: 410, w: 190, lab: "x_ntp  (Slow answer)", col: C.blue },
        { x: 610, w: 280, lab: "x_blk  (Fast answer, blocks)", col: C.teal }
      ];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: segs[i].x, y: 148, width: segs[i].w, height: 34, rx: 5, fill: "#16202b", stroke: segs[i].col, "stroke-width": 1.5 }, g);
        TX(g, segs[i].x + segs[i].w / 2, 170, segs[i].lab, { fill: segs[i].col, "font-size": 13, "text-anchor": "middle", "font-weight": 700 });
      }
      // mask grid
      var mg = S("g", { opacity: 0 }, g);
      TX(mg, 70, 230, "attention mask on x_blk:", { fill: C.sub, "font-size": 15 });
      var blocks = [];
      for (var b = 0; b < 3; b++) {
        for (var r = 0; r < 3; r++) {
          var within = r === b;
          var past = r < b;
          var col = within ? C.teal : past ? C.grey : "#1a222c";
          S("rect", { x: 70 + b * 46, y: 248 + r * 46, width: 40, height: 40, fill: col, stroke: C.line }, mg);
          blocks.push(mg);
        }
      }
      TX(mg, 230, 270, "teal = bidirectional inside a block", { fill: C.teal, "font-size": 14 });
      TX(mg, 230, 296, "grey = causal from earlier blocks", { fill: C.sub, "font-size": 14 });
      TX(mg, 230, 322, "dark = invisible", { fill: C.dim, "font-size": 14 });
      var loss = S("g", { opacity: 0 }, g);
      TX(loss, 70, 420, "one forward pass trains both paths:", { fill: C.sub, "font-size": 15 });
      TX(loss, 70, 450, "L = L_ntp + L_mtp", { fill: C.ink, "font-size": 19, "font-weight": 700 });
      var ab = S("g", { opacity: 0 }, g);
      TX(ab, 500, 420, "L_ntp alone caps Slow at 50.1 COCO mean F1;", { fill: C.dim, "font-size": 14 });
      TX(ab, 500, 444, "joint training lifts it to 52.1", { fill: C.dim, "font-size": 14 });
      return { update: function (t) {
        mg.setAttribute("opacity", ease(t * 3.4 - 0.8));
        loss.setAttribute("opacity", ease(t * 3.4 - 1.5));
        ab.setAttribute("opacity", ease(t * 3.4 - 2.1));
      } };
    });

  // ---- Scene 4: hybrid mode catches ambiguous blocks ----
  step("Hybrid mode decodes blocks fast, but rolls back when a block looks unreliable",
    "Triggers: top-1 coordinate prob < 0.7, or top-5 spread > 80 in [0,1000], or a format irregularity", function (g) {
      TX(g, 70, 130, "block 1: confident", { fill: C.teal, "font-size": 16, "font-weight": 700 });
      var p1 = [0.93, 0.9, 0.95, 0.88];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 250 + i * 90, y: 112, width: 78, height: 30, rx: 5, fill: "#12241f", stroke: C.teal }, g);
        TX(g, 289 + i * 90, 132, "p=" + p1[i], { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
      }
      var ok = S("g", { opacity: 0 }, g);
      TX(ok, 630, 133, "emit in parallel", { fill: C.teal, "font-size": 14 });
      TX(g, 70, 200, "block 2: shaky", { fill: C.orange, "font-size": 16, "font-weight": 700 });
      var p2 = [0.62, 0.55, 0.41, 0.58];
      var bad = [];
      for (var j = 0; j < 4; j++) {
        var b = S("g", { opacity: 0 }, g);
        S("rect", { x: 250 + j * 90, y: 182, width: 78, height: 30, rx: 5, fill: "#26171c", stroke: C.orange }, b);
        TX(b, 289 + j * 90, 202, "p=" + p2[j], { fill: C.orange, "font-size": 13, "text-anchor": "middle" });
        bad.push(b);
      }
      var trig = S("g", { opacity: 0 }, g);
      TX(trig, 630, 196, "0.62 < 0.70  →  fallback!", { fill: C.red, "font-size": 15, "font-weight": 700 });
      TX(trig, 630, 220, "(spread rule: max−min > 80)", { fill: C.dim, "font-size": 13 });
      var rb = S("g", { opacity: 0 }, g);
      TX(rb, 70, 280, "rollback to last verified prefix →", { fill: C.sub, "font-size": 15 });
      S("rect", { x: 380, y: 260, width: 170, height: 30, rx: 5, fill: "#16202b", stroke: C.blue }, rb);
      TX(rb, 465, 280, "block 1 kept (KV cache)", { fill: C.blue, "font-size": 12, "text-anchor": "middle" });
      var rd = S("g", { opacity: 0 }, g);
      TX(rd, 70, 330, "block 2 re-decoded token-by-token (NTP),", { fill: C.sub, "font-size": 15 });
      TX(rd, 70, 356, "then hybrid mode resumes with the next block.", { fill: C.sub, "font-size": 15 });
      var res = S("g", { opacity: 0 }, g);
      TX(res, 70, 420, "cost: 12.7 BPS vs 15.3 pure-Fast;  benefit: 54.7 vs 52.2 COCO F1@mIoU", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      return { update: function (t) {
        ok.setAttribute("opacity", ease(t * 4.0 - 0.7));
        for (var j = 0; j < 4; j++) bad[j].setAttribute("opacity", ease(t * 4.0 - 0.9 - j * 0.1));
        trig.setAttribute("opacity", ease(t * 4.0 - 1.4));
        rb.setAttribute("opacity", ease(t * 4.0 - 1.8));
        rd.setAttribute("opacity", ease(t * 4.0 - 2.2));
        res.setAttribute("opacity", ease(t * 4.0 - 2.6));
      } };
    });

  // ---- Scene 5: throughput bars ----
  step("On one H100 at batch size 1, LocateAnything-3B emits 12.7 boxes per second",
    "Rex-Omni-3B: 5.0 BPS. Qwen3-VL-8B: 1.0 BPS. Fast mode in ablations: 16.9 BPS", function (g) {
      var data = [
        { lab: "Qwen3-VL-8B", v: 1.0, col: C.grey },
        { lab: "Rex-Omni-3B", v: 5.0, col: C.blue },
        { lab: "LocateAnything-3B (Hybrid)", v: 12.7, col: C.teal },
        { lab: "LocateAnything-3B (Fast)*", v: 16.9, col: C.purple }
      ];
      var maxV = 18;
      TX(g, 70, 130, "boxes per second (H100, batch 1)", { fill: C.sub, "font-size": 15 });
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var y = 160 + i * 66;
        TX(g, 70, y + 22, data[i].lab, { fill: C.ink, "font-size": 14 });
        var bg = S("rect", { x: 330, y: y, width: 520, height: 30, rx: 5, fill: "#141b23" }, g);
        var bar = S("rect", { x: 330, y: y, width: 0, height: 30, rx: 5, fill: data[i].col }, g);
        var vt = TX(g, 340, y + 21, "0.0", { fill: C.ink, "font-size": 15, "font-weight": 700 });
        bars.push({ bar: bar, vt: vt, v: data[i].v });
      }
      TX(g, 330, 452, "*Fast-mode number is from the COCO ablation (Table 6)", { fill: C.dim, "font-size": 13 });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var e = ease(t * 3.2 - 0.5 - i * 0.35);
          var w = (bars[i].v / maxV) * 520 * e;
          bars[i].bar.setAttribute("width", w);
          bars[i].vt.textContent = (bars[i].v * e).toFixed(1);
          bars[i].vt.setAttribute("x", 340 + w);
        }
      } };
    });

  // ---- Scene 6: headline results ----
  step("Headline: better boxes AND faster boxes - +3.8 mean F1 on LVIS at 2.5x the speed of Rex-Omni",
    "LVIS 50.7 vs 46.9 mean F1; strict LVIS @0.95 31.1 vs 20.7; ScreenSpot-Pro GUI 60.3 beats GUI-Owl-32B", function (g) {
      // LVIS panel
      TX(g, 70, 140, "LVIS zero-shot mean F1", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var panels = [
        { x: 70, name: "Rex-Omni-3B", v: 46.9, col: C.blue },
        { x: 70, name: "LocateAnything-3B", v: 50.7, col: C.teal }
      ];
      var b1 = [];
      for (var i = 0; i < 2; i++) {
        var y = 160 + i * 44;
        var bar = S("rect", { x: 70, y: y, width: 0, height: 30, rx: 5, fill: panels[i].col }, g);
        var vt = TX(g, 80, y + 21, "0", { fill: C.ink, "font-size": 15, "font-weight": 700 });
        b1.push({ bar: bar, vt: vt, v: panels[i].v, name: panels[i].name });
      }
      var d1 = S("g", { opacity: 0 }, g);
      TX(d1, 70, 268, "+3.8 mean F1 at the same 3B size", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      // strict panel
      TX(g, 500, 140, "LVIS @0.95 (strict boxes)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var b2 = [];
      var s2 = [
        { v: 20.7, col: C.blue, name: "Rex-Omni-3B" },
        { v: 31.1, col: C.teal, name: "LocateAnything-3B" }
      ];
      for (var j = 0; j < 2; j++) {
        var y2 = 160 + j * 44;
        var bar2 = S("rect", { x: 500, y: y2, width: 0, height: 30, rx: 5, fill: s2[j].col }, g);
        var vt2 = TX(g, 510, y2 + 21, "0", { fill: C.ink, "font-size": 15, "font-weight": 700 });
        b2.push({ bar: bar2, vt: vt2, v: s2[j].v });
      }
      var d2 = S("g", { opacity: 0 }, g);
      TX(d2, 500, 268, "one coherent box beats four loose numbers", { fill: C.teal, "font-size": 14 });
      // bottom headline row
      var hl = S("g", { opacity: 0 }, g);
      var cards = [
        { x: 70, big: "60.3", lab: "ScreenSpot-Pro GUI,\nbeats GUI-Owl-32B (58.0)" },
        { x: 380, big: "12.7 BPS", lab: "3x Rex-Omni,\n12x Qwen3-VL-8B" },
        { x: 660, big: "2.5x", lab: "faster than competitive\nVLM grounders" }
      ];
      for (var k = 0; k < 3; k++) {
        S("rect", { x: cards[k].x, y: 320, width: 250, height: 130, rx: 10, fill: "#131a22", stroke: C.line }, hl);
        TX(hl, cards[k].x + 125, 370, cards[k].big, { fill: C.teal, "font-size": 30, "font-weight": 800, "text-anchor": "middle" });
        var lines = cards[k].lab.split("\n");
        TX(hl, cards[k].x + 125, 402, lines[0], { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        TX(hl, cards[k].x + 125, 422, lines[1], { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      }
      return { update: function (t) {
        for (var i = 0; i < 2; i++) {
          var e = ease(t * 3.4 - 0.4);
          var w1 = (b1[i].v / 60) * 340 * e;
          b1[i].bar.setAttribute("width", w1);
          b1[i].vt.textContent = (b1[i].v * e).toFixed(1);
          b1[i].vt.setAttribute("x", 80 + w1);
          var w2 = (b2[i].v / 60) * 340 * e;
          b2[i].bar.setAttribute("width", w2);
          b2[i].vt.textContent = (b2[i].v * e).toFixed(1);
          b2[i].vt.setAttribute("x", 510 + w2);
        }
        d1.setAttribute("opacity", ease(t * 3.4 - 1.4));
        d2.setAttribute("opacity", ease(t * 3.4 - 1.4));
        hl.setAttribute("opacity", ease(t * 3.4 - 2.0));
      } };
    });  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    [["arrB", C.blue], ["arrT", C.teal], ["arrP", C.purple], ["arrO", C.orange], ["arrG", C.sub]].forEach(function (m) {
      var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
    });
    TX(svg, 40, 54, "LocateAnything: Parallel Box Decoding", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One box, one forward pass: 12.7 boxes/s from a 3B VLM. ECCV 2026 - arXiv 2605.27365", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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