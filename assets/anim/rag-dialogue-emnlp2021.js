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

  // scene 1: the problem — fluent but fabricated replies
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Fluent but fabricated: how dialogue models hallucinate", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    // left chat panel
    const chat = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 148, width: 520, height: 300, rx: 10, fill: C.panel2, stroke: C.line }, chat);
    TX(60, 180, "Apprentice", { fill: C.dim, "font-size": 13, "font-weight": 700 }, chat);
    el("rect", { x: 60, y: 190, width: 480, height: 52, rx: 8, fill: C.panel }, chat);
    TX(75, 212, "Thierry Henry is one of my all time favorite", { fill: C.ink, "font-size": 14 }, chat);
    TX(75, 232, "players. What about you?", { fill: C.ink, "font-size": 14 }, chat);
    TX(60, 278, "BART-Large (no retrieval)", { fill: C.dim, "font-size": 13, "font-weight": 700 }, chat);
    el("rect", { x: 60, y: 288, width: 480, height: 72, rx: 8, fill: C.panel }, chat);
    TX(75, 312, "Yes, he is a great player. He was born in 1931", { fill: C.ink, "font-size": 14 }, chat);
    TX(75, 334, "and played for England's youth teams.", { fill: C.ink, "font-size": 14 }, chat);
    TX(60, 392, "Table 4 example — false claims verified against Wikipedia.", { fill: C.dim, "font-size": 12, "font-style": "italic" }, chat);
    // red highlights on the fabricated phrases
    const hl = el("g", { opacity: 0 }, g);
    el("rect", { x: 297, y: 298, width: 108, height: 20, rx: 4, fill: C.red, opacity: 0.28 }, hl);
    el("rect", { x: 130, y: 320, width: 175, height: 20, rx: 4, fill: C.red, opacity: 0.28 }, hl);
    TX(420, 313, "← invented", { fill: C.red, "font-size": 12, "font-weight": 700 }, hl);
    // right stat tiles
    const t1 = el("g", { opacity: 0 }, g);
    el("rect", { x: 600, y: 148, width: 320, height: 88, rx: 10, fill: C.panel, stroke: C.line }, t1);
    TX(620, 190, "68.2%", { fill: C.red, "font-size": 30, "font-weight": 800 }, t1);
    TX(620, 214, "of BART-Large replies judged hallucinating", { fill: C.dim, "font-size": 13 }, t1);
    TX(620, 230, "(human eval, WoW test unseen — Table 3)", { fill: C.dim, "font-size": 12 }, t1);
    const t2 = el("g", { opacity: 0 }, g);
    el("rect", { x: 600, y: 252, width: 320, height: 88, rx: 10, fill: C.panel, stroke: C.line }, t2);
    TX(620, 288, "F1 21.0 → 22.5", { fill: C.amber, "font-size": 21, "font-weight": 800 }, t2);
    TX(620, 310, "plain F1 barely moves, but Knowledge F1", { fill: C.dim, "font-size": 13 }, t2);
    TX(620, 326, "jumps 17.7 → 26.0 (Table 1)", { fill: C.dim, "font-size": 12 }, t2);
    const t3 = el("g", { opacity: 0 }, g);
    el("rect", { x: 600, y: 356, width: 320, height: 92, rx: 10, fill: C.panel, stroke: C.line }, t3);
    TX(620, 392, "GPT-3 too", { fill: C.violet, "font-size": 21, "font-weight": 800 }, t3);
    TX(620, 414, "Figure 1: yellow blocks are demonstrably", { fill: C.dim, "font-size": 13 }, t3);
    TX(620, 430, "false statements in default GPT-3 output", { fill: C.dim, "font-size": 12 }, t3);
    return {
      update: function (t) {
        chat.setAttribute("opacity", seg(t, 0, 0.2));
        hl.setAttribute("opacity", seg(t, 0.45, 0.6));
        t1.setAttribute("opacity", seg(t, 0.55, 0.7));
        t2.setAttribute("opacity", seg(t, 0.7, 0.85));
        t3.setAttribute("opacity", seg(t, 0.82, 0.95));
      }
    };
  }

  // scene 2: the fix — retrieve the evidence, then generate
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 124, "The fix: retrieve the evidence, then generate", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const boxes = [];
    function box(x, w, title, sub, col) {
      const bg = el("g", { opacity: 0 }, g);
      el("rect", { x: x, y: 200, width: w, height: 78, rx: 10, fill: C.panel2, stroke: col, "stroke-width": 1.5 }, bg);
      TX(x + w / 2, 232, title, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bg);
      TX(x + w / 2, 256, sub, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, bg);
      boxes.push(bg);
      return bg;
    }
    function arrow(x0, x1, y) {
      const a = el("g", { opacity: 0 }, g);
      el("line", { x1: x0, y1: y, x2: x1 - 8, y2: y, stroke: C.dim, "stroke-width": 2 }, a);
      el("polygon", { points: points0(x1 - 8, y), fill: C.dim }, a);
      return a;
    }
    function points0(x, y) { return (x) + "," + (y - 5) + " " + (x) + "," + (y + 5) + " " + (x + 9) + "," + y; }
    box(40, 145, "Dialogue", "multi-turn context", C.blue);
    const a1 = arrow(185, 222, 239);
    box(222, 135, "Query encoder", "q(x) — DPR", C.violet);
    const a2 = arrow(357, 395, 239);
    box(395, 140, "FAISS index", "all of Wikipedia", C.teal);
    const a3 = arrow(535, 573, 239);
    box(573, 125, "Top-5 docs", "k = 5 passages", C.amber);
    const a4 = arrow(698, 736, 239);
    box(736, 184, "BART-Large", "marginalizes over docs", C.green);
    // document chips fanned under the Top-5 box
    const docs = [];
    for (let i = 0; i < 5; i++) {
      const d = el("g", { opacity: 0 }, g);
      const dx = 578 + i * 24, dy = 300 + (i % 2) * 6;
      el("rect", { x: dx, y: dy, width: 18, height: 24, rx: 3, fill: C.amber, opacity: 0.8 }, d);
      el("line", { x1: dx + 4, y1: dy + 7, x2: dx + 14, y2: dy + 7, stroke: C.bg, "stroke-width": 1.5 }, d);
      el("line", { x1: dx + 4, y1: dy + 12, x2: dx + 14, y2: dy + 12, stroke: C.bg, "stroke-width": 1.5 }, d);
      el("line", { x1: dx + 4, y1: dy + 17, x2: dx + 11, y2: dy + 17, stroke: C.bg, "stroke-width": 1.5 }, d);
      docs.push(d);
    }
    // grounded reply
    const rep = el("g", { opacity: 0 }, g);
    el("line", { x1: 828, y1: 278, x2: 828, y2: 320, stroke: C.green, "stroke-width": 2 }, rep);
    el("rect", { x: 250, y: 330, width: 670, height: 76, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, rep);
    TX(270, 354, "Grounded reply:  “I love him too! He was born in 1977", { fill: C.green, "font-size": 14, "font-weight": 700 }, rep);
    TX(270, 374, "and is a French professional football coach and former player.”", { fill: C.green, "font-size": 14, "font-weight": 700 }, rep);
    TX(270, 396, "— every clause checkable in the retrieved docs", { fill: C.dim, "font-size": 12 }, rep);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 448, "RAG: document vectors are frozen and precomputed; only the query side q(x) is trained.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        for (let i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", seg(t, 0.05 + i * 0.12, 0.17 + i * 0.12));
        const arrows = [a1, a2, a3, a4];
        for (let i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", seg(t, 0.16 + i * 0.12, 0.26 + i * 0.12));
        for (let i = 0; i < docs.length; i++) docs[i].setAttribute("opacity", seg(t, 0.5 + i * 0.04, 0.58 + i * 0.04));
        rep.setAttribute("opacity", seg(t, 0.72, 0.86));
        note.setAttribute("opacity", seg(t, 0.86, 0.97));
      }
    };
  }
  // scene 3: RAG-Sequence vs RAG-Token — two ways to fuse documents
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Two ways to fuse documents: RAG-Sequence vs RAG-Token", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const tokens = ["He", "was", "born", "in", "1977", "..."];
    const docCols = [C.blue, C.amber, C.violet, C.blue, C.teal, C.violet];
    function docStack(x0, y0, parent) {
      const st = [];
      for (let i = 0; i < 5; i++) {
        const r = el("rect", { x: x0, y: y0 + i * 19, width: 56, height: 16, rx: 4, fill: C.panel, stroke: C.line }, parent);
        TX(x0 + 28, y0 + i * 19 + 12, "doc " + (i + 1), { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, parent);
        st.push(r);
      }
      return st;
    }
    // top panel: RAG-Sequence — one document for the whole reply
    const top = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 150, width: 880, height: 140, rx: 10, fill: C.panel2, stroke: C.line }, top);
    TX(60, 178, "RAG-Sequence — one document weighted into the whole reply", { fill: C.blue, "font-size": 14, "font-weight": 700 }, top);
    const topDocs = docStack(70, 190, top);
    topDocs[1].setAttribute("stroke", C.green);
    topDocs[1].setAttribute("fill", "#1c3a2a");
    TX(70 + 28, 190 + 1 * 19 + 12, "doc 2", { fill: C.green, "font-size": 10, "text-anchor": "middle", "font-weight": 700 }, top);
    const topSent = el("g", {}, top);
    TX(200, 210, "reply:", { fill: C.dim, "font-size": 12 }, topSent);
    for (let i = 0; i < tokens.length; i++) {
      TX(250 + i * 96, 212, tokens[i], { fill: C.ink, "font-size": 15, "font-weight": 700 }, topSent);
      if (i < tokens.length - 1) el("line", { x1: 250 + i * 96 + 40, y1: 207, x2: 250 + (i + 1) * 96 - 14, y2: 207, stroke: C.green, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, topSent);
    }
    const topLine = el("g", { opacity: 0 }, top);
    el("line", { x1: 130, y1: 209, x2: 240, y2: 212, stroke: C.green, "stroke-width": 2 }, topLine);
    TX(250, 250, "probability of doc 2 is spread across every token (marginalized over the sequence)", { fill: C.dim, "font-size": 12, "font-style": "italic" }, topLine);
    // bottom panel: RAG-Token — each word picks its document
    const bot = el("g", { opacity: 0 }, g);
    el("rect", { x: 40, y: 306, width: 880, height: 150, rx: 10, fill: C.panel2, stroke: C.line }, bot);
    TX(60, 334, "RAG-Token — each token marginalizes over the documents itself", { fill: C.teal, "font-size": 14, "font-weight": 700 }, bot);
    const botDocs = docStack(70, 350, bot);
    const botLine = el("g", { opacity: 0 }, bot);
    // color-code each doc row; each token carries the color of its chosen doc
    const rowCols = [C.blue, C.amber, C.teal, C.violet, C.blue];
    for (let i = 0; i < 5; i++) {
      el("circle", { cx: 82, cy: 350 + i * 19 + 8, r: 4, fill: rowCols[i] }, botLine);
    }
    const connRows = [1, 1, 3, 1, 0, 3];
    for (let i = 0; i < tokens.length; i++) {
      el("rect", { x: 250 + i * 96 - 8, y: 356, width: 66, height: 26, rx: 6, fill: C.panel, stroke: C.line }, botLine);
      TX(250 + i * 96, 374, tokens[i], { fill: C.ink, "font-size": 14, "font-weight": 700 }, botLine);
      el("circle", { cx: 250 + i * 96 + 50, cy: 362, r: 4, fill: rowCols[connRows[i]] }, botLine);
    }
    TX(250, 428, "each word's dot marks the document it leans on — “1977” and the filler words pick different evidence", { fill: C.dim, "font-size": 12, "font-style": "italic" }, botLine);
    return {
      update: function (t) {
        top.setAttribute("opacity", seg(t, 0, 0.15));
        topLine.setAttribute("opacity", seg(t, 0.2, 0.35));
        bot.setAttribute("opacity", seg(t, 0.45, 0.6));
        botLine.setAttribute("opacity", seg(t, 0.6, 0.8));
      }
    };
  }

  // scene 4: RAG-Turn — retrieval that follows the conversation
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 124, "RAG-Turn: retrieval that follows the conversation", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    const turns = [
      { who: "Turn 1", txt: "“Thierry Henry is my favorite player.”", topic: "docs: football", col: C.blue },
      { who: "Turn 2", txt: "“I'm planning a vacation to Graceland!”", topic: "docs: Graceland", col: C.amber },
      { who: "Turn 3", txt: "“Which song is your favorite?”", topic: "docs: Elvis songs", col: C.violet }
    ];
    const rows = [];
    for (let i = 0; i < 3; i++) {
      const r = el("g", { opacity: 0 }, g);
      const y = 156 + i * 96;
      el("rect", { x: 40, y: y, width: 330, height: 82, rx: 10, fill: C.panel2, stroke: turns[i].col, "stroke-width": 1.5 }, r);
      TX(58, y + 26, turns[i].who + "  ·  Apprentice", { fill: turns[i].col, "font-size": 12, "font-weight": 700 }, r);
      TX(58, y + 50, turns[i].txt, { fill: C.ink, "font-size": 13 }, r);
      TX(58, y + 70, turns[i].topic, { fill: C.dim, "font-size": 12, "font-style": "italic" }, r);
      rows.push(r);
    }
    // left strategy: one query for all turns
    const old = el("g", { opacity: 0 }, g);
    el("rect", { x: 410, y: 150, width: 240, height: 300, rx: 10, fill: C.panel, stroke: C.line }, old);
    TX(530, 178, "One query for all turns", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, old);
    const oldDocs = el("g", {}, old);
    for (let i = 0; i < 4; i++) {
      el("rect", { x: 452, y: 200 + i * 30, width: 156, height: 22, rx: 4, fill: C.panel2, stroke: i === 0 ? C.blue : C.line }, oldDocs);
      TX(530, 215 + i * 30, ["Elisabeth Shue films", "Wikipedia: Thierry Henry", "Wikipedia: Graceland", "Wikipedia: Elvis"][i], { fill: i === 0 ? C.ink : C.dim, "font-size": 11, "text-anchor": "middle" }, oldDocs);
    }
    const oldMiss = el("g", { opacity: 0 }, old);
    TX(530, 348, "new topic arrives →", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, oldMiss);
    TX(530, 368, "stale documents still dominate", { fill: C.red, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, oldMiss);
    TX(530, 408, "retrieval weights reflect the", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, oldMiss);
    TX(530, 424, "whole context, biased to early turns", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, oldMiss);
    // right strategy: per-turn retrieval
    const per = el("g", { opacity: 0 }, g);
    el("rect", { x: 690, y: 150, width: 230, height: 300, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, per);
    TX(805, 178, "RAG-Turn: per-turn", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, per);
    const perDocs = [
      ["Wikipedia: Thierry Henry", C.blue],
      ["Wikipedia: Graceland", C.amber],
      ["Wikipedia: Elvis songs", C.violet]
    ];
    for (let i = 0; i < 3; i++) {
      el("rect", { x: 712, y: 200 + i * 62, width: 186, height: 24, rx: 4, fill: C.panel2, stroke: perDocs[i][1], "stroke-width": 1.5 }, per);
      TX(805, 216 + i * 62, perDocs[i][0], { fill: C.ink, "font-size": 11, "text-anchor": "middle" }, per);
    }
    const perNote = el("g", { opacity: 0 }, per);
    TX(805, 408, "each turn gets fresh documents;", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, perNote);
    TX(805, 424, "T*=1 window per turn", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, perNote);
    return {
      update: function (t) {
        for (let i = 0; i < rows.length; i++) rows[i].setAttribute("opacity", seg(t, 0 + i * 0.1, 0.12 + i * 0.1));
        old.setAttribute("opacity", seg(t, 0.3, 0.45));
        oldMiss.setAttribute("opacity", seg(t, 0.45, 0.6));
        per.setAttribute("opacity", seg(t, 0.55, 0.7));
        perNote.setAttribute("opacity", seg(t, 0.8, 0.92));
      }
    };
  }
  // scene 5: human evaluation — hallucination rate by model (Table 3)
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 124, "Human evaluation (Table 3): hallucination rate by model", { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" }, g);
    // legend
    const leg = el("g", {}, g);
    el("rect", { x: 700, y: 96, width: 12, height: 12, rx: 2, fill: C.red }, leg);
    TX(717, 106, "none", { fill: C.dim, "font-size": 12 }, leg);
    el("rect", { x: 768, y: 96, width: 12, height: 12, rx: 2, fill: C.green }, leg);
    TX(785, 106, "5 docs", { fill: C.dim, "font-size": 12 }, leg);
    el("rect", { x: 846, y: 96, width: 12, height: 12, rx: 2, fill: C.amber }, leg);
    TX(863, 106, "worse", { fill: C.dim, "font-size": 12 }, leg);
    const data = [
      ["BART-Large (no retrieval)", 68.2, C.red],
      ["RAG-Sequence (5 docs)", 9.6, C.green],
      ["FiD-RAG (5 docs)", 7.9, C.green],
      ["RAG-Turn-DTT (5 docs)", 15.6, C.green],
      ["RAG-Token (5 docs)", 17.0, C.green],
      ["RAG-Token DPR-Poly (5)", 20.9, C.amber],
      ["RAG-Turn-DO (5 docs)", 21.0, C.amber],
      ["RAG-Token (25 docs)", 21.5, C.amber],
      ["FiD-RAG (25 docs)", 19.8, C.amber]
    ];
    const x0 = 360, k = 7.0;
    el("line", { x1: x0, y1: 140, x2: x0, y2: 470, stroke: C.line, "stroke-width": 1.5 }, g);
    const bars = [];
    for (let i = 0; i < data.length; i++) {
      const y = 152 + i * 35;
      TX(x0 - 12, y + 17, data[i][0], { fill: C.ink, "font-size": 13, "text-anchor": "end" }, g);
      const bar = el("rect", { x: x0, y: y, width: 0, height: 22, rx: 3, fill: data[i][2], opacity: 0.9 }, g);
      const val = TX(x0 + data[i][1] * k + 10, y + 17, data[i][1].toFixed(1) + "%", { fill: data[i][2], "font-size": 13, "font-weight": 700, opacity: 0 }, g);
      bars.push([bar, val, data[i][1]]);
    }
    return {
      update: function (t) {
        for (let i = 0; i < bars.length; i++) {
          const s = seg(t, 0.05 + i * 0.09, 0.2 + i * 0.09);
          bars[i][0].setAttribute("width", bars[i][2] * k * s);
          bars[i][1].setAttribute("opacity", s);
        }
      }
    };
  }

  // scene 6: headline — paired bars, plain BART-Large vs FiD-RAG (5 docs)
  function scene6(root) {
    const g = el("g", {}, root);
    TX(60, 126, "Headline (Table 3): hallucination collapses, knowledge soars", { fill: C.ink, "font-size": 17, "font-weight": 700 }, g);
    const y0 = 440, k = 2.9;
    el("line", { x1: 120, y1: y0, x2: 920, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    function pair(x, label, vA, colA, vB, colB) {
      const p = el("g", { opacity: 0 }, g);
      const hA = vA * k, hB = vB * k;
      const bA = el("rect", { x: x, y: y0, width: 78, height: 0, rx: 3, fill: colA }, p);
      const bB = el("rect", { x: x + 108, y: y0, width: 78, height: 0, rx: 3, fill: colB }, p);
      TX(x + 39, y0 - hA - 8, vA + "%", { fill: colA, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, p);
      TX(x + 147, y0 - hB - 8, vB + "%", { fill: colB, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, p);
      TX(x + 39, y0 + 24, "BART-Large", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p);
      TX(x + 147, y0 + 24, "FiD-RAG (5)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, p);
      TX(x + 93, y0 + 48, label, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, p);
      return { g: p, bA: bA, bB: bB, hA: hA, hB: hB };
    }
    const p1 = pair(180, "Hallucination (lower is better)", 68.2, C.red, 7.9, C.green);
    const p2 = pair(500, "Knowledgeable (higher is better)", 34.1, C.violet, 96.1, C.teal);
    const note = el("g", { opacity: 0 }, g);
    el("rect", { x: 760, y: 150, width: 160, height: 74, rx: 8, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, note);
    TX(840, 174, "More docs can hurt:", { fill: C.amber, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, note);
    TX(840, 194, "25 docs → 19.8%", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, note);
    TX(840, 212, "hallucination rate", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        const s1 = seg(t, 0.05, 0.3);
        p1.g.setAttribute("opacity", s1);
        p1.bA.setAttribute("height", p1.hA * s1); p1.bA.setAttribute("y", y0 - p1.hA * s1);
        p1.bB.setAttribute("height", p1.hB * s1); p1.bB.setAttribute("y", y0 - p1.hB * s1);
        const s2 = seg(t, 0.35, 0.65);
        p2.g.setAttribute("opacity", s2);
        p2.bA.setAttribute("height", p2.hA * s2); p2.bA.setAttribute("y", y0 - p2.hA * s2);
        p2.bB.setAttribute("height", p2.hB * s2); p2.bB.setAttribute("y", y0 - p2.hB * s2);
        note.setAttribute("opacity", seg(t, 0.7, 0.85));
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "Retrieval Augmentation Reduces Hallucination",
      subtitle: "Shuster et al. (EMNLP 2021): retrieval grounding cuts human-judged hallucination 68.2% → 7.9%",
      footer: "BART-Large invents a birth year; standard F1 would barely notice.",
      caption: "A plain dialogue model fills knowledge gaps with plausible fiction — 68.2% of its WoW test-unseen replies are judged hallucinating."
    },
    {
      build: scene2,
      title: "Retrieval Augmentation Reduces Hallucination",
      subtitle: "Shuster et al. (EMNLP 2021): retrieval grounding cuts human-judged hallucination 68.2% → 7.9%",
      footer: "RAG: document vectors are frozen; only the query encoder q(x) is trained.",
      caption: "The retriever picks the 5 Wikipedia paragraphs for the conversation and hands them to the generator as evidence."
    },
    {
      build: scene3,
      title: "Retrieval Augmentation Reduces Hallucination",
      subtitle: "Shuster et al. (EMNLP 2021): retrieval grounding cuts human-judged hallucination 68.2% → 7.9%",
      footer: "RAG-Token fuses per token; RAG-Sequence commits to one document.",
      caption: "Marginalization over retrieved documents: sequence-level averages one document over the whole reply; token-level lets each word pick its document."
    },
    {
      build: scene4,
      title: "Retrieval Augmentation Reduces Hallucination",
      subtitle: "Shuster et al. (EMNLP 2021): retrieval grounding cuts human-judged hallucination 68.2% → 7.9%",
      footer: "RAG-Turn: retrieve per turn, marginalize within turns, then across turns.",
      caption: "One context vector over-weights early turns; per-turn retrieval keeps documents relevant as the conversation shifts (T*=1 window)."
    },
    {
      build: scene5,
      title: "Retrieval Augmentation Reduces Hallucination",
      subtitle: "Shuster et al. (EMNLP 2021): retrieval grounding cuts human-judged hallucination 68.2% → 7.9%",
      footer: "Table 3: human-judged hallucination rates, WoW test unseen, BART-Large generator.",
      caption: "Every retrieval model crushes the baseline's 68.2% hallucination rate — but 25 documents make things worse than 5."
    },
    {
      build: scene6,
      title: "Retrieval Augmentation Reduces Hallucination",
      subtitle: "Shuster et al. (EMNLP 2021): retrieval grounding cuts human-judged hallucination 68.2% → 7.9%",
      footer: "FiD-RAG (5 docs): 7.9% hallucination, 96.1% judged knowledgeable.",
      caption: "Headline (Table 3): hallucination collapses from 68.2% to 7.9% while knowledgeable ratings climb from 34.1% to 96.1%."
    }
  ];

  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    const footDiv = el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    // controls
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    // pause on specific step via ?step=N
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();