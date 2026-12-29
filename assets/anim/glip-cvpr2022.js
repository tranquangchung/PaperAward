(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 14, "font-family": "ui-sans-serif, system-ui, sans-serif" }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    var p1 = [x2 - ah * Math.cos(ang - 0.4), y2 - ah * Math.sin(ang - 0.4)];
    var p2 = [x2 - ah * Math.cos(ang + 0.4), y2 - ah * Math.sin(ang + 0.4)];
    S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Step 1: detection becomes grounding ----
  step("Detection becomes grounding: the class list becomes a prompt", "Classical detector: S = O W^T against a fixed class matrix. GLIP: S = O P^T against token features, so the vocabulary is any text you can write.", function (g) {
    TX(g, 480, 96, "Same detector idea, different right-hand side", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var head = g.lastChild;
    // classical row
    var rowA = S("g", { opacity: 0 }, g);
    TX(rowA, 70, 160, "Classical", { fill: C.dim, "font-size": 15, "font-weight": 700 });
    var cls = ["car", "dog", "person", "+77 more"];
    cls.forEach(function (c, i) {
      var b = BOX(rowA, 70 + i * 118, 176, 104, 34, C.line, "#141b23");
      TX(rowA, 122 + i * 118, 198, c, { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    });
    TX(rowA, 585, 198, "x  W (fixed, 80 classes)", { fill: C.dim, "font-size": 14 });
    var aArr = ARR(rowA, 340, 226, 340, 262, C.dim);
    TX(rowA, 360, 252, "S = O W^T", { fill: C.dim, "font-size": 14 });
    // glip row
    var rowB = S("g", { opacity: 0 }, g);
    TX(rowB, 70, 300, "GLIP", { fill: C.teal, "font-size": 15, "font-weight": 700 });
    var pr = BOX(rowB, 70, 316, 460, 38, C.teal, "#141b23");
    TX(rowB, 300, 341, "\"two syringes and a small vial.\"", { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-style": "italic" });
    TX(rowB, 585, 341, "x  P (any phrase)", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    var bArr = ARR(rowB, 340, 370, 340, 406, C.teal);
    TX(rowB, 360, 396, "S = O P^T  -> regions matched to words", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    var note = TX(g, 480, 456, "New dataset? Write a new prompt. No new classifier head.", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        rowA.setAttribute("opacity", clamp(te * 2, 0, 1));
        rowB.setAttribute("opacity", clamp((te - 0.25) * 2.4, 0, 1));
        note.setAttribute("opacity", clamp((te - 0.6) * 3, 0, 1));
        pr.setAttribute("stroke-width", 1.5 + te);
      }
    };
  });

  // ---- Step 2: tokenize the prompt ----
  step("The prompt is tokenized into subwords plus a [NoObj] sink", "Toy prompt: 'person. bicycle. dog.' Periods separate phrases; BERT keeps subwords; [NoObj] absorbs regions that match no phrase.", function (g) {
    TX(g, 480, 100, "Prompt  ->  BERT tokens", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var head = g.lastChild;
    var pt = BOX(g, 200, 128, 560, 44, C.line, "#141b23");
    TX(g, 480, 156, "\"person. bicycle. dog.\"", { fill: C.ink, "font-size": 18, "text-anchor": "middle", "font-style": "italic", opacity: 0 });
    var ptx = g.lastChild;
    var arr = ARR(g, 480, 180, 480, 214, C.dim);
    arr.setAttribute("opacity", 0);
    var toks = [
      { s: "[person]", c: C.teal }, { s: "[.]", c: C.dim }, { s: "[bicycle]", c: C.blue },
      { s: "[.]", c: C.dim }, { s: "[dog]", c: C.orange }, { s: "[.]", c: C.dim }, { s: "[NoObj]", c: C.dim }
    ];
    var tw = 104, gap = 12, x0 = 62, ty = 240;
    var chips = toks.map(function (tk, i) {
      var grp = S("g", { opacity: 0 }, g);
      BOX(grp, x0 + i * (tw + gap), ty, tw, 40, tk.c, "#141b23");
      TX(grp, x0 + i * (tw + gap) + tw / 2, ty + 26, tk.s, { fill: tk.c, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      return grp;
    });
    var n1 = TX(g, 480, 330, "7 toy tokens (real prompts use BERT subwords)", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 360, "Multi-word phrases stay intact: 'traffic light' is matched through its subwords.", { fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
    var n3 = TX(g, 480, 420, "[NoObj]: background regions score here and are dropped at inference.", { fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        pt.setAttribute("opacity", clamp(t * 3, 0, 1));
        ptx.setAttribute("opacity", clamp(t * 3, 0, 1));
        arr.setAttribute("opacity", clamp((te - 0.15) * 3, 0, 1));
        chips.forEach(function (c, i) { c.setAttribute("opacity", clamp((te - 0.2 - i * 0.09) * 3, 0, 1)); });
        n1.setAttribute("opacity", clamp((te - 0.75) * 4, 0, 1));
        n2.setAttribute("opacity", clamp((te - 0.85) * 5, 0, 1));
        n3.setAttribute("opacity", clamp((te - 0.9) * 6, 0, 1));
      }
    };
  });

  // ---- Step 3: score every region-word pair ----
  step("One dot product per region-word pair: S = O P^T", "Toy scene: 4 regions x 7 tokens. The rider scores 0.91 on 'person', the bicycle 0.87 on 'bicycle'; unmatched regions peak on [NoObj].", function (g) {
    TX(g, 480, 92, "Region-word alignment (toy)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var head = g.lastChild;
    // left: toy image with 4 regions
    var img = BOX(g, 56, 116, 300, 250, C.line, "#10161d");
    var rider = S("rect", { x: 92, y: 150, width: 70, height: 90, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
    var bic = S("rect", { x: 210, y: 250, width: 110, height: 66, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2.5, opacity: 0 }, g);
    var sky = S("rect", { x: 92, y: 124, width: 228, height: 20, rx: 4, fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0, "stroke-dasharray": "5 4" }, g);
    var pav = S("rect", { x: 92, y: 334, width: 228, height: 22, rx: 4, fill: "none", stroke: C.dim, "stroke-width": 1.5, opacity: 0, "stroke-dasharray": "5 4" }, g);
    var labR = TX(g, 96, 168, "rider", { fill: C.teal, "font-size": 12, opacity: 0 });
    var labB = TX(g, 210, 332, "bicycle", { fill: C.blue, "font-size": 12, opacity: 0 });
    var arr1 = ARR(g, 366, 240, 388, 240, C.dim);
    arr1.setAttribute("opacity", 0);
    TX(g, 366, 226, "O", { fill: C.sub, "font-size": 14, "font-weight": 700, opacity: 0 });
    var otx = g.lastChild;
    // right: 4x7 grid
    var cols = ["person", ".", "bicycle", ".", "dog", ".", "NoObj"];
    var colC = [C.teal, C.dim, C.blue, C.dim, C.orange, C.dim, C.dim];
    var rows = ["rider", "bicycle", "sky", "pavement"];
    var x0 = 428, y0 = 150, cw = 68, chh = 40;
    var hdr = S("g", { opacity: 0 }, g);
    cols.forEach(function (c, j) {
      TX(hdr, x0 + j * cw + cw / 2, y0 - 14, c, { fill: colC[j], "font-size": 11, "text-anchor": "middle" });
    });
    var grid = S("g", { opacity: 0 }, g);
    rows.forEach(function (r, i) {
      TX(grid, x0 - 8, y0 + i * chh + chh / 2 + 5, r, { fill: C.sub, "font-size": 12, "text-anchor": "end" });
    });
    for (var i2 = 0; i2 < 4; i2++)
      for (var j2 = 0; j2 < 7; j2++)
        S("rect", { x: x0 + j2 * cw + 2, y: y0 + i2 * chh + 2, width: cw - 4, height: chh - 4, rx: 5, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, grid);
    // highlighted cells: (rider,person)=0.91, (bicycle,bicycle)=0.87, (sky,NoObj) & (pavement,NoObj)
    var hi = [
      { i: 0, j: 0, c: C.teal, v: "0.91" }, { i: 1, j: 2, c: C.blue, v: "0.87" },
      { i: 2, j: 6, c: C.dim, v: "hi" }, { i: 3, j: 6, c: C.dim, v: "hi" }
    ].map(function (h) {
      var cell = S("rect", { x: x0 + h.j * cw + 2, y: y0 + h.i * chh + 2, width: cw - 4, height: chh - 4, rx: 5, fill: h.c, opacity: 0 }, g);
      var vt = TX(g, x0 + h.j * cw + cw / 2, y0 + h.i * chh + chh / 2 + 5, h.v, { fill: C.bg, "font-size": 12, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      return [cell, vt];
    });
    var n1 = TX(g, 428, 118, "P: 7 tokens", { fill: C.sub, "font-size": 13, opacity: 0 });
    var n2 = TX(g, 480, 400, "Matched cells push up in training; the 'dog' column stays low - no dog in the photo.", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
    var n3 = TX(g, 480, 428, "Sky/pavement peak on [NoObj]: background is absorbed there and dropped at inference.", { fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        img.setAttribute("opacity", clamp(te * 2, 0, 1));
        var r1 = clamp((te - 0.15) * 3, 0, 1);
        rider.setAttribute("opacity", r1); labR.setAttribute("opacity", r1);
        var r2 = clamp((te - 0.25) * 3, 0, 1);
        bic.setAttribute("opacity", r2); labB.setAttribute("opacity", r2);
        sky.setAttribute("opacity", clamp((te - 0.3) * 3, 0, 1) * 0.7);
        pav.setAttribute("opacity", clamp((te - 0.32) * 3, 0, 1) * 0.7);
        arr1.setAttribute("opacity", clamp((te - 0.3) * 3, 0, 1));
        otx.setAttribute("opacity", clamp((te - 0.3) * 3, 0, 1));
        grid.setAttribute("opacity", clamp((te - 0.35) * 3, 0, 1));
        hdr.setAttribute("opacity", clamp((te - 0.45) * 3, 0, 1));
        n1.setAttribute("opacity", clamp((te - 0.45) * 3, 0, 1));
        hi.forEach(function (pair, k) {
          var o = clamp((te - 0.55 - k * 0.07) * 4, 0, 1);
          pair[0].setAttribute("opacity", o * 0.85);
          pair[1].setAttribute("opacity", o);
        });
        n2.setAttribute("opacity", clamp((te - 0.8) * 4, 0, 1));
        n3.setAttribute("opacity", clamp((te - 0.9) * 5, 0, 1));
      }
    };
  });

  // ---- Step 4: expand targets to subwords ----
  step("Phrase targets are expanded to every subword they span", "Training: a phrase label applies to each subword token it contains. Inference: a phrase score is the average of its token scores.", function (g) {
    TX(g, 480, 92, "From phrases to subwords (toy)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var head = g.lastChild;
    // phrase box
    var ph = BOX(g, 120, 120, 260, 44, C.orange, "#141b23");
    var pht = TX(g, 250, 148, "\"traffic light\"", { fill: C.ink, "font-size": 17, "text-anchor": "middle", "font-style": "italic", opacity: 0 });
    var arr = ARR(g, 250, 172, 250, 206, C.orange);
    arr.setAttribute("opacity", 0);
    // subword chips
    var sw = ["[tra]", "[ffi]", "[c]", "[ light]"];
    var chips = sw.map(function (s, i) {
      var grp = S("g", { opacity: 0 }, g);
      BOX(grp, 96 + i * 108, 214, 96, 40, C.orange, "#141b23");
      TX(grp, 144 + i * 108, 240, s, { fill: C.orange, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      return grp;
    });
    var ex1 = TX(g, 560, 240, "target expands:", { fill: C.sub, "font-size": 13, opacity: 0 });
    var ex2 = TX(g, 560, 262, "1 phrase -> 4 tokens", { fill: C.orange, "font-size": 14, "font-weight": 700, opacity: 0 });
    // averaging side
    var av = BOX(g, 120, 300, 720, 120, C.line, "#10161d");
    av.setAttribute("opacity", 0);
    var avt = TX(g, 140, 330, "At inference, phrase score = average of subword scores:", { fill: C.sub, "font-size": 14, opacity: 0 });
    var late = [avt];
    ["0.90", "0.85", "0.88"].forEach(function (v, i) {
      late.push(TX(g, 150 + i * 90, 378, v, { fill: C.orange, "font-size": 16, "font-weight": 700, opacity: 0 }));
    });
    late.push(TX(g, 384, 378, "->", { fill: C.dim, "font-size": 16, opacity: 0 }));
    late.push(TX(g, 424, 378, "(0.90 + 0.85 + 0.88) / 3 =", { fill: C.sub, "font-size": 14, opacity: 0 }));
    late.push(TX(g, 640, 378, "0.88  (toy)", { fill: C.teal, "font-size": 17, "font-weight": 800, opacity: 0 }));
    var n1 = TX(g, 480, 452, "No new classifier rows: adding 'traffic light' only adds tokens, not a head.", { fill: C.sub, "font-size": 13, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        ph.setAttribute("opacity", clamp(t * 3, 0, 1));
        pht.setAttribute("opacity", clamp(t * 3, 0, 1));
        arr.setAttribute("opacity", clamp((te - 0.15) * 3, 0, 1));
        chips.forEach(function (c, i) { c.setAttribute("opacity", clamp((te - 0.2 - i * 0.08) * 3, 0, 1)); });
        ex1.setAttribute("opacity", clamp((te - 0.45) * 3, 0, 1));
        ex2.setAttribute("opacity", clamp((te - 0.5) * 3, 0, 1));
        av.setAttribute("opacity", clamp((te - 0.55) * 3, 0, 1));
        var mid = clamp((te - 0.65) * 3, 0, 1);
        late.forEach(function (e, i) { e.setAttribute("opacity", clamp((mid - i * 0.05) * 1.4, 0, 1)); });
        n1.setAttribute("opacity", clamp((te - 0.85) * 5, 0, 1));
      }
    };
  });

  // ---- Step 5: deep fusion X-MHA ----
  step("Deep fusion: X-MHA runs at every layer, not just the end", "Fusion blocks mix text into vision (O + O_t2i) and vision into text (P + P_i2t) at every layer of both backbones.", function (g) {
    TX(g, 480, 88, "Two chains, fused layer by layer", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var head = g.lastChild;
    var LX = 150, RX = 690, LW = 190, layers = [140, 240, 340], LH = 62;
    TX(g, LX + LW / 2, 122, "Vision chain (Swin + DyHead)", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    TX(g, RX + LW / 2, 122, "Language chain (BERT)", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var hdr2 = g.lastChild;
    var vBoxes = [], tBoxes = [], fus = [], aR = [], aL = [];
    layers.forEach(function (y) {
      var vb = BOX(g, LX, y, LW, LH, C.blue, "#141b23");
      TX(g, LX + LW / 2, y + 37, "O  region tokens", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      var tb = BOX(g, RX, y, LW, LH, C.teal, "#141b23");
      TX(g, RX + LW / 2, y + 37, "P  word tokens", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      vBoxes.push(vb); tBoxes.push(tb);
    });
    vBoxes.concat(tBoxes).forEach(function (e) { e.setAttribute("opacity", 0); });
    layers.forEach(function (y) {
      var fc = S("g", { opacity: 0 }, g);
      BOX(fc, 400, y + 6, 160, 50, C.orange, "#141b23");
      TX(fc, 480, y + 36, "Fusion (X-MHA)", { fill: C.orange, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
      fus.push(fc);
      aL.push(ARR(g, LX + LW, y + 22, 396, y + 22, C.teal));
      aR.push(ARR(g, 564, y + 44, RX, y + 44, C.blue));
      aL[aL.length - 1].setAttribute("opacity", 0);
      aR[aR.length - 1].setAttribute("opacity", 0);
    });
    var f1 = TX(g, 480, 440, "O(i+1) = DyHead(O(i) + O_t2i)   |   P side: P + P_i2t", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
    var f2 = TX(g, 480, 466, "t2i: text-to-image context   i2t: image-to-text context", { fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        hdr2.setAttribute("opacity", clamp(t * 3, 0, 1));
        vBoxes.forEach(function (e, i) { e.setAttribute("opacity", clamp((te - i * 0.08) * 3, 0, 1)); });
        tBoxes.forEach(function (e, i) { e.setAttribute("opacity", clamp((te - i * 0.08) * 3, 0, 1)); });
        fus.forEach(function (e, i) {
          var o = clamp((te - 0.35 - i * 0.1) * 3, 0, 1);
          e.setAttribute("opacity", o);
          aL[i].setAttribute("opacity", o);
          aR[i].setAttribute("opacity", o);
          var pulse = 0.5 + 0.5 * Math.sin(t * 12 + i * 2.1);
          e.firstChild.setAttribute("stroke-width", 1.5 + pulse * o);
        });
        f1.setAttribute("opacity", clamp((te - 0.75) * 4, 0, 1));
        f2.setAttribute("opacity", clamp((te - 0.85) * 5, 0, 1));
      }
    };
  });

  // ---- Step 6: self-train on the web ----
  step("Self-training: the teacher labels 24M web pairs itself", "A teacher GLIP boxes web images; noun phrases above 0.5 confidence become 78.1M pseudo-labels - 3x more grounding data than all human boxes.", function (g) {
    TX(g, 480, 88, "Grounding pretraining on web-scale pairs", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var head = g.lastChild;
    var stages = [
      { x: 60, t: "24M web pairs", s: "image + caption\nno boxes", c: C.sub },
      { x: 290, t: "Teacher GLIP", s: "predicts boxes\nfor each phrase", c: C.teal },
      { x: 520, t: "Filter >= 0.5", s: "keep confident\nphrase-box pairs", c: C.orange },
      { x: 750, t: "78.1M labels", s: "58.4M unique\nnoun phrases", c: C.blue }
    ];
    var boxes = stages.map(function (st, i) {
      var grp = S("g", { opacity: 0 }, g);
      BOX(grp, st.x, 150, 170, 110, st.c, "#141b23");
      TX(grp, st.x + 85, 186, st.t, { fill: st.c, "font-size": 15, "font-weight": 800, "text-anchor": "middle" });
      st.s.split("\n").forEach(function (ln, j) {
        TX(grp, st.x + 85, 212 + j * 20, ln, { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      });
      if (i < 3) ARR(g, st.x + 174, 205, st.x + 224, 205, C.dim);
      return grp;
    });
    var n1 = TX(g, 480, 320, "Total: 27M grounded pairs = 3M human-annotated + 24M web (self-labeled).", { fill: C.sub, "font-size": 14, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 350, "Human box labels cap how far detection can scale; captions are unlimited.", { fill: C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
    // bottom: teacher -> student loop
    var lg = S("g", { opacity: 0 }, g);
    BOX(lg, 240, 386, 480, 58, C.line, "#10161d");
    TX(lg, 480, 410, "student GLIP trains on the pseudo-labels, then becomes the next teacher", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(lg, 480, 432, "(iterative self-training, as in the paper's pipeline)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
    ARR(lg, 300, 448, 300, 466, C.dim);
    ARR(lg, 660, 466, 660, 448, C.dim);
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        boxes.forEach(function (e, i) { e.setAttribute("opacity", clamp((te - 0.1 - i * 0.15) * 3, 0, 1)); });
        n1.setAttribute("opacity", clamp((te - 0.7) * 4, 0, 1));
        n2.setAttribute("opacity", clamp((te - 0.8) * 5, 0, 1));
        lg.setAttribute("opacity", clamp((te - 0.85) * 6, 0, 1));
      }
    };
  });

  // ---- Step 7: new tasks are new prompts (zero-shot ODinW + prompt tuning) ----
  step("New tasks are new prompts: 13 unseen datasets, one model", "One pretrained model, zero task-specific data: GLIP-L reaches 52.1 average AP on the 13 ODinW datasets, and 68.9 when all task data is used (Fig. 4). Prompt tuning updates only the prompt embeddings.", function (g) {
    var head = TX(g, 480, 100, "New dataset = new prompt (no new classifier head)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    // left: frozen pretrained model
    var left = S("g", { opacity: 0 }, g);
    BOX(left, 50, 140, 200, 150, C.line, "#141b23");
    TX(left, 150, 172, "GLIP (pretrained)", { fill: C.ink, "font-size": 16, "font-weight": 700, "text-anchor": "middle" });
    TX(left, 150, 200, "on a new task:", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(left, 150, 226, "BERT + DyHead", { fill: C.blue, "font-size": 15, "text-anchor": "middle" });
    TX(left, 150, 258, "one model, many vocabularies", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    ARR(left, 258, 215, 302, 215, C.teal);
    // middle: the tasks are prompts
    var mid = S("g", { opacity: 0 }, g);
    var tasks = ["fine-grained species", "drone-view", "ego-centric hands"];
    tasks.forEach(function (t, i) {
      BOX(mid, 308, 140 + i * 56, 234, 42, C.teal, "#141b23");
      TX(mid, 425, 166 + i * 56, t, { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
    });
    TX(mid, 425, 320, "+ 10 more datasets (13 ODinW total)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    ARR(mid, 548, 215, 604, 215, C.teal);
    // right: bar chart (52.1 -> 68.9 average AP)
    var chart = S("g", { opacity: 0 }, g);
    S("line", { x1: 616, y1: 332, x2: 900, y2: 332, stroke: C.line, "stroke-width": 1.5 }, chart);
    var b1 = S("rect", { x: 640, y: 332, width: 70, height: 0, rx: 4, fill: C.orange }, chart);
    var b2 = S("rect", { x: 770, y: 332, width: 70, height: 0, rx: 4, fill: C.teal }, chart);
    var v1 = TX(chart, 675, 324, "52.1 AP", { fill: C.orange, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var v2 = TX(chart, 805, 324, "68.9 AP", { fill: C.teal, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    TX(chart, 675, 356, "zero-shot", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(chart, 805, 356, "all task data", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(chart, 758, 382, "GLIP-L average AP on ODinW (Fig. 4)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    // bottom: prompt tuning
    var note = S("g", { opacity: 0 }, g);
    BOX(note, 120, 412, 720, 58, C.line, "#141b23");
    TX(note, 480, 436, "Prompt tuning: update only the prompt embeddings, then discard the language backbone", { fill: C.ink, "font-size": 13, "font-weight": 600, "text-anchor": "middle" });
    TX(note, 480, 458, "stays close to full-model tuning for GLIP-T and GLIP-L (Fig. 7) - a cheaper way to deploy", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        left.setAttribute("opacity", clamp((te - 0.05) * 3, 0, 1));
        mid.setAttribute("opacity", clamp((te - 0.2) * 3, 0, 1));
        chart.setAttribute("opacity", clamp((te - 0.35) * 3, 0, 1));
        var e1 = clamp((te - 0.4) * 2.2, 0, 1), e2 = clamp((te - 0.55) * 2.2, 0, 1);
        b1.setAttribute("height", 135 * e1);
        b1.setAttribute("y", 332 - 135 * e1);
        b2.setAttribute("height", 179 * e2);
        b2.setAttribute("y", 332 - 179 * e2);
        v1.setAttribute("y", 332 - 135 * e1 - 8);
        v1.setAttribute("opacity", e1);
        v2.setAttribute("y", 332 - 179 * e2 - 8);
        v2.setAttribute("opacity", e2);
        note.setAttribute("opacity", clamp((te - 0.75) * 4, 0, 1));
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) { el._pwaDestroy(); }
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    var svg = S("svg", { viewBox: "0 0 960 540", style: "width:100%;display:block;background:" + C.bg + ";border-radius:12px;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 12 }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerG = S("g", {}, svg);
    function setFooter(str) {
      while (footerG.firstChild) footerG.removeChild(footerG.firstChild);
      var words = str.split(" "), lines = [], cur = "";
      words.forEach(function (w) {
        if (cur && (cur + " " + w).length > 110) { lines.push(cur); cur = w; }
        else { cur = cur ? cur + " " + w : w; }
      });
      if (cur) lines.push(cur);
      lines.slice(0, 2).forEach(function (ln, j) {
        TX(footerG, 40, 514 + j * 17, ln, { fill: C.sub, "font-size": 13 });
      });
    }
    wrap.appendChild(svg);
    el.appendChild(wrap);
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:13px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev"), pauseB = btn("Pause"), nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:auto;";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) {
      var q = parseInt(m[1], 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; playing = false; pauseB.textContent = "Play"; }
    }
    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      if (sceneG) { while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild); }
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
      setFooter(s.footer);
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.update(1); }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur || !playing) return;
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (playing && now - t0 > DUR + HOLD) { show(idx + 1); }
      } else {
        cur.update(reduced ? 1 : t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { playing = false; pauseB.textContent = "Play"; }
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();