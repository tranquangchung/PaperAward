(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(x, y, txt, attrs, parent) {
    const t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = txt;
    return t;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44",
    ink: "#e8eefc", dim: "#93a3c0", line: "#33415e",
    blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };

  // scene 1: why one-shot retrieval fails on a multi-step question
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 126, "One query cannot express a second hop", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // question box
    const qb = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 150, width: 360, height: 74, rx: 10, fill: C.panel2, stroke: C.blue }, qb);
    TX(240, 176, "Who wrote the 1970 international", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, qb);
    TX(240, 196, "hit song that Murray Head is most", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, qb);
    TX(240, 216, "recognized for?", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, qb);
    // OneR pipeline
    const pipe = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 252, width: 108, height: 46, rx: 8, fill: C.panel, stroke: C.teal }, pipe);
    TX(114, 272, "Retrieve(Q)", { fill: C.teal, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, pipe);
    TX(114, 289, "one step only", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, pipe);
    el("line", { x1: 168, y1: 275, x2: 210, y2: 275, stroke: C.teal, "stroke-width": 2.5 }, pipe);
    el("polygon", { points: "210,269 224,275 210,281", fill: C.teal }, pipe);
    el("rect", { x: 226, y: 252, width: 194, height: 46, rx: 8, fill: C.panel, stroke: C.line }, pipe);
    TX(323, 272, "Murray Head pages", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, pipe);
    TX(323, 289, "song title NOT in query", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, pipe);
    el("line", { x1: 420, y1: 275, x2: 462, y2: 275, stroke: C.dim, "stroke-width": 2.5 }, pipe);
    el("polygon", { points: "462,269 476,275 462,281", fill: C.dim }, pipe);
    el("rect", { x: 478, y: 252, width: 118, height: 46, rx: 8, fill: C.panel, stroke: C.amber }, pipe);
    TX(537, 272, "NoR: guess", { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, pipe);
    TX(537, 289, "from memory", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, pipe);
    // missing bridge
    const bridge = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 330, width: 536, height: 66, rx: 10, fill: C.panel2, stroke: C.red }, bridge);
    TX(328, 356, "The missing hop: the bridge entity \"Super Star\"", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bridge);
    TX(328, 380, "unknown until hop 1 is answered - so hop 2 is never queried", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, bridge);
    // right panel: the two hops
    const hops = el("g", { opacity: 0 }, g);
    el("rect", { x: 630, y: 150, width: 280, height: 246, rx: 10, fill: C.panel, stroke: C.line }, hops);
    TX(770, 178, "the question is two hops", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, hops);
    el("rect", { x: 652, y: 196, width: 236, height: 52, rx: 8, fill: C.panel2, stroke: C.blue }, hops);
    TX(770, 218, "hop 1: Murray Head → song", { fill: C.blue, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, hops);
    TX(770, 238, "which 1970 hit is he known for?", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, hops);
    el("line", { x1: 770, y1: 248, x2: 770, y2: 268, stroke: C.line, "stroke-width": 2 }, hops);
    el("polygon", { points: "764,268 770,280 776,268", fill: C.line }, hops);
    el("rect", { x: 652, y: 282, width: 236, height: 52, rx: 8, fill: C.panel2, stroke: C.green }, hops);
    TX(770, 304, "hop 2: \"Super Star\" → writers", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, hops);
    TX(770, 324, "who wrote that song?", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, hops);
    TX(770, 366, "what to retrieve depends on hop 1", { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, hops);
    // failure strip
    const fail = el("g", { opacity: 0 }, g);
    TX(480, 440, "OneR retrieves once · NoR never retrieves · both miss hop 2", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, fail);
    return {
      update: function (t) {
        qb.setAttribute("opacity", seg(t, 0.02, 0.14));
        pipe.setAttribute("opacity", seg(t, 0.16, 0.3));
        hops.setAttribute("opacity", seg(t, 0.34, 0.5));
        bridge.setAttribute("opacity", seg(t, 0.56, 0.72));
        fail.setAttribute("opacity", seg(t, 0.78, 0.92));
      }
    };
  }

  // scene 2: the IRCoT loop on the same question
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 126, "IRCoT: reason one sentence, then retrieve with it", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // step boxes along a timeline
    const steps = [
      { x: 50,  w: 150, c: C.teal,  h: "Retrieve(Q)", s: "query = question" },
      { x: 245, w: 150, c: C.blue,  h: "T1 = Reason", s: "\"... is 'Super Star'\"" },
      { x: 440, w: 150, c: C.teal,  h: "Retrieve(T1)", s: "query = T1" },
      { x: 635, w: 150, c: C.blue,  h: "T2 = Reason", s: "\"written by Webber & Rice\"" },
      { x: 830, w: 100, c: C.green, h: "T3: stop", s: "\"answer is...\"" }
    ];
    const boxes = [];
    steps.forEach(function (st, i) {
      const b = el("g", { opacity: 0 }, g);
      el("rect", { x: st.x, y: 158, width: st.w, height: 62, rx: 9, fill: C.panel2, stroke: st.c }, b);
      TX(st.x + st.w / 2, 182, st.h, { fill: st.c, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, b);
      TX(st.x + st.w / 2, 204, st.s, { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, b);
      if (i < steps.length - 1) {
        const x1 = st.x + st.w + 4, x2 = steps[i + 1].x - 6;
        el("line", { x1: x1, y1: 189, x2: x2, y2: 189, stroke: C.line, "stroke-width": 2.5 }, b);
        el("polygon", { points: (x2 - 10) + ",183 " + x2 + ",189 " + (x2 - 10) + ",195", fill: C.line }, b);
      }
      boxes.push(b);
    });
    // document pool accumulating
    const pool = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 250, width: 880, height: 92, rx: 10, fill: C.panel, stroke: C.line }, pool);
    TX(80, 276, "paragraph pool", { fill: C.ink, "font-size": 13, "font-weight": 700 }, pool);
    TX(80, 296, "Retrieve(Q) adds K", { fill: C.dim, "font-size": 11 }, pool);
    TX(80, 314, "Retrieve(T1) adds K", { fill: C.dim, "font-size": 11 }, pool);
    TX(80, 332, "cap: 15 total", { fill: C.amber, "font-size": 11, "font-weight": 700 }, pool);
    const chips = [];
    for (let i = 0; i < 9; i++) {
      const c = el("rect", { x: 330 + (i % 5) * 56, y: 264 + Math.floor(i / 5) * 34, width: 48, height: 24, rx: 5, fill: i < 5 ? C.panel2 : "#173a2b", stroke: i < 5 ? C.line : C.green, opacity: 0 }, pool);
      chips.push(c);
    }
    TX(470, 336, "gray = Retrieve(Q)   ·   green = Retrieve(T1): the hop-2 pages", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, pool);
    // rules strip
    const rules = el("g", { opacity: 0 }, g);
    el("rect", { x: 50, y: 360, width: 880, height: 56, rx: 10, fill: C.panel2, stroke: C.line }, rules);
    TX(490, 384, "stop when the sentence says \"answer is:\"  ·  or 8 steps  ·  only the FIRST generated sentence is kept", { fill: C.ink, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, rules);
    TX(490, 404, "each query is the previous sentence - retrieval is guided by reasoning, and vice-versa", { fill: C.teal, "font-size": 11.5, "text-anchor": "middle" }, rules);
    return {
      update: function (t) {
        boxes.forEach(function (b, i) { b.setAttribute("opacity", seg(t, 0.04 + i * 0.09, 0.12 + i * 0.09)); });
        chips.forEach(function (c, i) { c.setAttribute("opacity", seg(t, 0.14 + i * 0.05, 0.22 + i * 0.05)); });
        pool.setAttribute("opacity", seg(t, 0.12, 0.24));
        rules.setAttribute("opacity", seg(t, 0.72, 0.88));
      }
    };
  }

  // scene 3: answer F1 - NoR vs OneR vs IRCoT on four datasets, two models
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Answer F1: IRCoT wins nearly everywhere (Table 4)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    // legend
    const leg = el("g", { opacity: 0 }, g);
    [["NoR (parametric)", C.line], ["OneR (one-step)", C.blue], ["IRCoT (interleaved)", C.green]].forEach(function (L, i) {
      const x = 250 + i * 190;
      el("rect", { x: x, y: 142, width: 14, height: 14, rx: 3, fill: L[1] }, leg);
      TX(x + 20, 154, L[0], { fill: C.dim, "font-size": 11.5 }, leg);
    });
    // data: [dataset, f5NoR, f5OneR, f5IRCoT, g3NoR, g3OneR, g3IRCoT]
    const data = [
      ["HotpotQA", 25.3, 49.7, 59.1, 47.5, 53.6, 60.7],
      ["2WikiMQA", 32.7, 51.2, 66.5, 41.2, 54.8, 68.0],
      ["MuSiQue", 13.7, 25.8, 30.8, 25.2, 29.4, 36.5],
      ["IIRC", 28.9, 40.0, 42.5, 52.1, 49.8, 49.9]
    ];
    const base = 430, k = 3.6; // px per F1 point
    const cols = [C.line, C.blue, C.green, "#4a5a78", C.blue, C.green];
    // model split labels
    const split = el("g", { opacity: 0 }, g);
    TX(255, 176, "Flan-T5-XXL · Direct reader", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, split);
    TX(725, 176, "GPT3 · CoT reader", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, split);
    el("line", { x1: 480, y1: 190, x2: 480, y2: 440, stroke: C.line, "stroke-dasharray": "4 4" }, split);
    const bars = [], labels = [];
    data.forEach(function (row, gi) {
      const gx = 70 + gi * 216;
      TX(gx + 60, 462, row[0], { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      for (let j = 0; j < 6; j++) {
        const bx = gx + j * 21;
        const h = row[1 + j] * k;
        bars.push(el("rect", { x: bx, y: base, width: 15, height: 0, rx: 2, fill: cols[j], opacity: 0.95 }, g));
        bars[bars.length - 1]._h = h;
        if (j === 2 || j === 5) {
          labels.push({ e: TX(bx + 7, base - h - 5, row[1 + j].toFixed(1), { fill: C.green, "font-size": 9.5, "font-weight": 700, "text-anchor": "middle" }, g), v: row[1 + j] });
        }
      }
    });
    el("line", { x1: 55, y1: base, x2: 905, y2: base, stroke: C.line }, g);
    TX(480, 486, "bars from 0 · best reader per model · only IRCoT values labeled", { fill: C.dim, "font-size": 10.5, "text-anchor": "middle" }, g);
    return {
      update: function (t) {
        leg.setAttribute("opacity", seg(t, 0.02, 0.12));
        split.setAttribute("opacity", seg(t, 0.06, 0.16));
        bars.forEach(function (b, i) {
          const s = seg(t, 0.14 + Math.floor(i / 6) * 0.1, 0.3 + Math.floor(i / 6) * 0.1);
          b.setAttribute("height", b._h * s);
          b.setAttribute("y", base - b._h * s);
        });
        labels.forEach(function (L) { L.e.setAttribute("opacity", seg(t, 0.66, 0.8)); });
      }
    };
  }

  // scene 4: retrieval recall gains
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Better queries → better recall (Figure 3)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 152, "recall gain of IRCoT over OneR, points (budget: 15 paragraphs)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    // data: [dataset, f5gain, g3gain]
    const data = [
      ["HotpotQA", 7.9, 11.3],
      ["2WikiMQA", 14.3, 22.6],
      ["MuSiQue", 3.5, 12.5],
      ["IIRC", 10.2, 21.2]
    ];
    const base = 400, k = 9; // px per point
    const leg = el("g", { opacity: 0 }, g);
    [["Flan-T5-XXL", C.blue], ["GPT3", C.violet]].forEach(function (L, i) {
      const x = 350 + i * 160;
      el("rect", { x: x, y: 164, width: 14, height: 14, rx: 3, fill: L[1] }, leg);
      TX(x + 20, 176, L[0], { fill: C.dim, "font-size": 11.5 }, leg);
    });
    const bars = [], vals = [];
    data.forEach(function (row, gi) {
      const gx = 110 + gi * 190;
      TX(gx + 40, 424, row[0], { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      for (let j = 0; j < 2; j++) {
        const bx = gx + j * 52;
        const h = row[1 + j] * k;
        bars.push(el("rect", { x: bx, y: base, width: 36, height: 0, rx: 3, fill: j === 0 ? C.blue : C.violet }, g));
        bars[bars.length - 1]._h = h;
        vals.push({ e: TX(bx + 18, base - h - 6, "+" + row[1 + j], { fill: j === 0 ? C.blue : C.violet, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g), h: h });
      }
    });
    el("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line }, g);
    TX(480, 462, "the more hops a dataset needs, the bigger the gain (2WikiMQA +22.6)", { fill: C.teal, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, g);
    return {
      update: function (t) {
        leg.setAttribute("opacity", seg(t, 0.04, 0.14));
        bars.forEach(function (b, i) {
          const s = seg(t, 0.16 + Math.floor(i / 2) * 0.11, 0.34 + Math.floor(i / 2) * 0.11);
          b.setAttribute("height", b._h * s);
          b.setAttribute("y", base - b._h * s);
        });
        vals.forEach(function (v) { v.e.setAttribute("opacity", seg(t, 0.7, 0.84)); });
      }
    };
  }

  // scene 5: scaling with LM size (Figure 9 numbers)
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 126, "A 3B model with IRCoT beats 175B without (Figure 9)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    const leg = el("g", { opacity: 0 }, g);
    [["OneR", C.blue], ["IRCoT", C.green]].forEach(function (L, i) {
      const x = 390 + i * 120;
      el("line", { x1: x, y1: 151, x2: x + 22, y2: 151, stroke: L[1], "stroke-width": 3 }, leg);
      TX(x + 28, 156, L[0], { fill: C.dim, "font-size": 11.5 }, leg);
    });
    // [name, ymin, ymax, oner[], ircot[]]
    const panels = [
      ["HotpotQA", 30, 65, [34.8, 43.5, 44.3, 49.7, 53.6], [35.9, 51.4, 56.7, 59.1, 60.7]],
      ["2WikiMQA", 28, 70, [30.9, 40.0, 46.3, 51.2, 54.8], [30.9, 50.2, 55.1, 66.5, 68.0]],
      ["MuSiQue", 10, 40, [14.8, 17.5, 22.8, 25.8, 29.4], [13.3, 25.2, 32.3, 30.8, 36.5]]
    ];
    const xlabels = ["0.2B", "0.7B", "3B", "11B", "175B"];
    const lines = [];
    panels.forEach(function (p, pi) {
      const px = 60 + pi * 300, py = 200, pw = 250, ph = 210;
      el("rect", { x: px, y: py, width: pw, height: ph, rx: 10, fill: C.panel, stroke: C.line }, g);
      TX(px + pw / 2, py + 24, p[0], { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g);
      const k = (ph - 60) / (p[2] - p[1]);
      const X = function (i) { return px + 25 + i * ((pw - 50) / 4); };
      const Y = function (v) { return py + ph - 25 - (v - p[1]) * k; };
      el("line", { x1: px + 15, y1: py + ph - 25, x2: px + pw - 15, y2: py + ph - 25, stroke: C.line }, g);
      xlabels.forEach(function (lb, i) {
        TX(X(i), py + ph - 8, lb, { fill: C.dim, "font-size": 9.5, "text-anchor": "middle" }, g);
      });
      [0, 1].forEach(function (j) {
        const arr = j === 0 ? p[3] : p[4];
        const col = j === 0 ? C.blue : C.green;
        let d = "";
        arr.forEach(function (v, i) { d += (i === 0 ? "M" : "L") + X(i) + " " + Y(v) + " "; });
        const path = el("path", { d: d, fill: "none", stroke: col, "stroke-width": 2.5, "stroke-linecap": "round" }, g);
        lines.push(path);
        arr.forEach(function (v, i) {
          el("circle", { cx: X(i), cy: Y(v), r: 3, fill: col }, g);
        });
      });
    });
    // callout: 3B IRCoT 56.7 vs 175B OneR 53.6 on HotpotQA
    const co = el("g", { opacity: 0 }, g);
    el("circle", { cx: 60 + 25 + 2 * (200 / 4), cy: 200 + 210 - 25 - (56.7 - 30) * (150 / 35), r: 6, fill: "none", stroke: C.amber, "stroke-width": 2 }, co);
    TX(480, 452, "HotpotQA: 3B IRCoT = 56.7 F1 > 175B OneR = 53.6 - retrieval quality beats model scale", { fill: C.amber, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, co);
    TX(480, 476, "IRCoT wins at every size except 0.2B; the gap grows with model size", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, co);
    return {
      update: function (t) {
        leg.setAttribute("opacity", seg(t, 0.04, 0.14));
        lines.forEach(function (p, i) {
          const s = seg(t, 0.12 + (i >> 1) * 0.14, 0.3 + (i >> 1) * 0.14);
          const L = 700;
          p.setAttribute("stroke-dasharray", L);
          p.setAttribute("stroke-dashoffset", L * (1 - s));
        });
        co.setAttribute("opacity", seg(t, 0.72, 0.88));
      }
    };
  }

  // scene 6: headline - factual errors in the CoT (Figure 7)
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Interleaving cuts hallucinated facts (Figure 7)", { fill: C.ink, "font-size": 19, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 152, "of 40 audited questions per dataset, how many GPT3 CoTs contain ≥ 1 factual error", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const leg = el("g", { opacity: 0 }, g);
    [["NoR", C.line], ["OneR", C.amber], ["IRCoT", C.green]].forEach(function (L, i) {
      const x = 340 + i * 110;
      el("rect", { x: x, y: 164, width: 14, height: 14, rx: 3, fill: L[1] }, leg);
      TX(x + 20, 176, L[0], { fill: C.dim, "font-size": 11.5 }, leg);
    });
    // [dataset, nor, oner, ircot]
    const data = [
      ["HotpotQA", 15, 10, 5],
      ["2WikiMQA", 29, 23, 14],
      ["MuSiQue", 28, 27, 23],
      ["IIRC", 15, 14, 11]
    ];
    const base = 415, k = 7.4;
    const cols = [C.line, C.amber, C.green];
    const bars = [], vals = [];
    data.forEach(function (row, gi) {
      const gx = 130 + gi * 190;
      TX(gx + 40, 438, row[0], { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, g);
      for (let j = 0; j < 3; j++) {
        const bx = gx + j * 30;
        const h = row[1 + j] * k;
        bars.push(el("rect", { x: bx, y: base, width: 22, height: 0, rx: 3, fill: cols[j] }, g));
        bars[bars.length - 1]._h = h;
        vals.push({ e: TX(bx + 11, base - h - 5, String(row[1 + j]), { fill: cols[j] === C.line ? C.dim : cols[j], "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, g), h: h });
      }
    });
    el("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line }, g);
    TX(480, 470, "IRCoT halves errors vs OneR on HotpotQA (10→5) and cuts 40% on 2WikiMQA (23→14)", { fill: C.green, "font-size": 12.5, "font-weight": 700, "text-anchor": "middle" }, g);
    return {
      update: function (t) {
        leg.setAttribute("opacity", seg(t, 0.04, 0.14));
        bars.forEach(function (b, i) {
          const s = seg(t, 0.14 + Math.floor(i / 3) * 0.1, 0.32 + Math.floor(i / 3) * 0.1);
          b.setAttribute("height", b._h * s);
          b.setAttribute("y", base - b._h * s);
        });
        vals.forEach(function (v) { v.e.setAttribute("opacity", seg(t, 0.68, 0.82)); });
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "Multi-step QA needs hop 2 - but its query only exists after hop 1.", caption: "Problem: OneR queries with the question alone; NoR guesses from memory; both miss the bridge entity." },
    { build: scene2, footer: "IRCoT: each reasoning sentence becomes the next retrieval query.", caption: "Method: Retrieve → Reason → Retrieve … until \"answer is\" or 8 steps; pool capped at 15 paragraphs." },
    { build: scene3, footer: "GPT3 F1: HotpotQA 47.5→60.7 · 2WikiMQA 41.2→68.0 with IRCoT (Table 4).", caption: "Results: IRCoT QA beats OneR QA on every dataset except GPT3 on IIRC - and crushes NoR everywhere." },
    { build: scene4, footer: "Recall gains +3.5 to +22.6 points over OneR (Figure 3).", caption: "Mechanism: hop-aware queries find gold paragraphs that one-shot retrieval never surfaces." },
    { build: scene5, footer: "3B + IRCoT > 175B + OneR on all datasets (Figure 9).", caption: "Scaling: even a 0.2B CoT helps retrieval; the IRCoT advantage grows with model size." },
    { build: scene6, footer: "Headline: fewer hallucinations - 5 vs 15 errors on HotpotQA out of 40 (Figure 7).", caption: "Headline: grounding each sentence in fresh evidence keeps the chain factually cleaner." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "IRCoT: Reason, Then Retrieve, Repeat", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Trivedi et al. (ACL 2023): chain-of-thought steps guide retrieval, and retrieved text grounds each step", { "font-size": 15, fill: C.dim }, svg);
    el("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(40, 522, "", { "font-size": 15, fill: C.dim }, svg);
    var scenes = STEPS.map(function (st) {
      var gr = el("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = Math.min(Math.max(parseInt(q, 10) - 1, 0), scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp01(t));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    host._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();