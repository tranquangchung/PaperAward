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

  // ---- Step 1: the fixed window fills up, memory-pressure warning fires ----
  step("The context window is fixed — and it fills up", "Queue Manager tracks prompt token usage. At the warning token count (e.g. 70% of the window) it injects a memory-pressure alert, the OS-style low-memory interrupt.", function (g) {
    BOX(g, 80, 100, 560, 340, C.blue);
    TX(g, 100, 128, "Main context (the prompt) — fixed window", { fill: C.blue, "font-size": 15, "font-weight": 700 });
    var msgs = ["user: hi, got a question", "assistant: sure, ask away", "user: about my trip…", "assistant: of course", "user: …", "assistant: …", "user: (12th message)", "assistant: (13th reply)"];
    var rows = msgs.map(function (s, i) {
      var r = BOX(g, 100, 430 - (i + 1) * 30, 520, 26, C.line, "#182029");
      r.setAttribute("opacity", 0);
      var l = TX(g, 114, 430 - (i + 1) * 30 + 18, s, { fill: C.sub, "font-size": 12, opacity: 0 });
      return { r: r, l: l, i: i };
    });
    var alert = BOX(g, 100, 142, 520, 34, C.orange, "#241d10");
    alert.setAttribute("opacity", 0);
    var at = TX(g, 360, 164, "⚠ MEMORY PRESSURE — context nearly full", { fill: C.orange, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var ar = ARR(g, 645, 260, 700, 260, C.dim);
    ar.setAttribute("opacity", 0);
    var db = BOX(g, 705, 180, 190, 80, C.teal);
    db.setAttribute("opacity", 0);
    var dbl = TX(g, 800, 214, "Recall storage", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var dbs = TX(g, 800, 236, "full message log", { fill: C.dim, "font-size": 11, "text-anchor": "middle", opacity: 0 });
    var db2 = BOX(g, 705, 300, 190, 80, C.line);
    db2.setAttribute("opacity", 0);
    var db2l = TX(g, 800, 334, "Archival storage", { fill: C.sub, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var db2s = TX(g, 800, 356, "documents + data", { fill: C.dim, "font-size": 11, "text-anchor": "middle", opacity: 0 });
    TX(g, 800, 150, "External context", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var ext = g.lastChild;
    return {
      update: function (t) {
        var te = ease(t);
        ext.setAttribute("opacity", clamp(t * 4, 0, 1));
        rows.forEach(function (row) {
          var tt = clamp((te - row.i * 0.07) / 0.3, 0, 1);
          row.r.setAttribute("opacity", tt);
          row.l.setAttribute("opacity", tt);
        });
        var ta = clamp((te - 0.72) / 0.2, 0, 1);
        alert.setAttribute("opacity", ta);
        at.setAttribute("opacity", ta);
        var td = clamp((te - 0.4) / 0.25, 0, 1);
        ar.setAttribute("opacity", td);
        db.setAttribute("opacity", td); dbl.setAttribute("opacity", td); dbs.setAttribute("opacity", td);
        db2.setAttribute("opacity", td); db2l.setAttribute("opacity", td); db2s.setAttribute("opacity", td);
      }
    };
  });

  // ---- Step 2: at 100% the Queue Manager evicts and summarizes ----
  step("At the flush threshold: evict half, keep a summary", "At the flush token count (e.g. 100%) the Queue Manager evicts ~50% of the window into recall storage. Index 0 of the queue becomes a recursive summary of what left.", function (g) {
    BOX(g, 80, 100, 560, 340, C.blue);
    TX(g, 100, 128, "Main context — full at 100%", { fill: C.blue, "font-size": 15, "font-weight": 700 });
    var kept = ["Σ recursive summary", "assistant: (recent)", "user: (recent)", "assistant: (recent)"];
    var krows = kept.map(function (s, i) {
      var isSum = i === 0;
      var r = BOX(g, 100, 264 + i * 34, 520, 28, isSum ? C.orange : C.line, isSum ? "#241d10" : "#182029");
      var l = TX(g, 114, 264 + i * 34 + 19, s, { fill: isSum ? C.orange : C.sub, "font-size": 12, "font-weight": isSum ? 700 : 400, opacity: 0 });
      return { r: r, l: l };
    });
    var evicted = [];
    for (var i = 0; i < 4; i++) {
      var r2 = BOX(g, 100, 400 - (i + 5) * 34, 520, 28, C.line, "#182029");
      var l2 = TX(g, 114, 400 - (i + 5) * 34 + 19, "old message " + (i + 1), { fill: C.dim, "font-size": 12 });
      evicted.push({ r: r2, l: l2 });
    }
    var db = BOX(g, 705, 150, 190, 220, C.teal);
    TX(g, 800, 180, "Recall storage", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    var chips = [];
    for (var j = 0; j < 4; j++) {
      var ch = BOX(g, 725, 200 + j * 40, 150, 30, C.line, "#182029");
      ch.setAttribute("opacity", 0);
      var chl = TX(g, 800, 220 + j * 40, "old message " + (j + 1), { fill: C.dim, "font-size": 11, "text-anchor": "middle", opacity: 0 });
      chips.push({ ch: ch, chl: chl });
    }
    var arr = ARR(g, 645, 250, 700, 250, C.orange);
    arr.setAttribute("opacity", 0);
    var fl = TX(g, 660, 470, "flush token count reached", { fill: C.orange, "font-size": 12, opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        krows.forEach(function (k, i2) {
          var tt = clamp((te - 0.55 - i2 * 0.05) / 0.2, 0, 1);
          k.r.setAttribute("opacity", tt);
          k.l.setAttribute("opacity", tt);
        });
        evicted.forEach(function (e2, i3) {
          var mv = clamp((te - 0.15 - i3 * 0.08) / 0.3, 0, 1);
          e2.r.setAttribute("x", 100 + mv * 620);
          e2.l.setAttribute("x", 114 + mv * 620);
          var op = 1 - clamp((mv - 0.75) / 0.25, 0, 1);
          e2.r.setAttribute("opacity", op);
          e2.l.setAttribute("opacity", op);
          chips[i3].ch.setAttribute("opacity", clamp((mv - 0.8) / 0.2, 0, 1));
          chips[i3].chl.setAttribute("opacity", clamp((mv - 0.8) / 0.2, 0, 1));
        });
        arr.setAttribute("opacity", clamp((te - 0.1) / 0.15, 0, 1) * (1 - clamp((te - 0.6) / 0.2, 0, 1)));
        fl.setAttribute("opacity", clamp((te - 0.05) / 0.15, 0, 1));
      }
    };
  });

  // ---- Step 3: the model edits its own working context ----
  step("Memory edits are function calls the model chooses", "The main context has three sections: system instructions (read-only), working context (model-editable facts), and the FIFO queue. working_context.insert is how a fact survives eviction.", function (g) {
    BOX(g, 80, 100, 400, 350, C.blue);
    TX(g, 100, 128, "Main context", { fill: C.blue, "font-size": 15, "font-weight": 700 });
    var si = BOX(g, 100, 145, 360, 70, C.line, "#182029");
    TX(g, 114, 172, "System instructions", { fill: C.sub, "font-size": 13, "font-weight": 700 });
    TX(g, 114, 194, "read-only: control flow + how to use memory", { fill: C.dim, "font-size": 11 });
    var wc = BOX(g, 100, 230, 360, 80, C.orange, "#241d10");
    TX(g, 114, 257, "Working context", { fill: C.orange, "font-size": 13, "font-weight": 700 });
    var wct = TX(g, 114, 281, "", { fill: C.ink, "font-size": 11 });
    var fq = BOX(g, 100, 325, 360, 105, C.line, "#182029");
    TX(g, 114, 349, "FIFO queue", { fill: C.teal, "font-size": 13, "font-weight": 700 });
    TX(g, 114, 371, "Σ summary  ·  recent messages  ·  fn I/O", { fill: C.dim, "font-size": 11 });
    var llm = BOX(g, 600, 130, 260, 80, C.teal);
    TX(g, 730, 164, "LLM (fixed window)", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 730, 188, "decides what to remember", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
    var fe = BOX(g, 600, 280, 260, 70, C.blue);
    TX(g, 730, 310, "Function Executor", { fill: C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 730, 332, "parses outputs as calls", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
    var a1 = ARR(g, 730, 212, 730, 276, C.dim);
    TX(g, 745, 248, "completion = call", { fill: C.dim, "font-size": 11 });
    var a2 = ARR(g, 596, 300, 470, 275, C.orange);
    var call = TX(g, 480, 240, "working_context.insert(", { fill: C.orange, "font-size": 12, "font-family": "ui-monospace, monospace", opacity: 0 });
    var call2 = TX(g, 494, 258, "\"daughter: birthday Mar 3\")", { fill: C.orange, "font-size": 12, "font-family": "ui-monospace, monospace", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        var t1 = clamp((te - 0.2) / 0.25, 0, 1);
        a1.setAttribute("opacity", t1);
        var t2 = clamp((te - 0.5) / 0.25, 0, 1);
        a2.setAttribute("opacity", t2);
        call.setAttribute("opacity", t2);
        call2.setAttribute("opacity", clamp((te - 0.65) / 0.2, 0, 1));
        var t3 = clamp((te - 0.75) / 0.2, 0, 1);
        wct.textContent = t3 > 0 ? "daughter: birthday Mar 3" : "";
        wct.setAttribute("opacity", t3);
      }
    };
  });

  // ---- Step 4: self-directed retrieval pulls history back ----
  step("Retrieval: the model searches its own history", "When the user references the past, the model calls recall_storage.search itself; matching messages are re-appended to the FIFO queue. Heartbeat chains calls for multi-step lookups.", function (g) {
    var ub = BOX(g, 80, 110, 380, 56, C.blue, "#141b23");
    TX(g, 100, 144, "user: when should I buy Maya a gift?", { fill: C.ink, "font-size": 14 });
    var llm = BOX(g, 80, 210, 240, 70, C.teal);
    TX(g, 200, 240, "LLM", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 200, 262, "chooses to look it up", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
    var a1 = ARR(g, 200, 170, 200, 206, C.dim);
    var db = BOX(g, 620, 180, 260, 110, C.teal);
    TX(g, 750, 210, "Recall storage", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 750, 234, "old msg: \"…birthday Mar 3…\"", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
    TX(g, 750, 256, "(months old, evicted)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
    var call = TX(g, 352, 205, "recall_storage.search(\"birthday\")", { fill: C.orange, "font-size": 12, "font-family": "ui-monospace, monospace", opacity: 0 });
    var a2 = ARR(g, 324, 235, 616, 230, C.orange);
    a2.setAttribute("opacity", 0);
    var msg = BOX(g, 380, 330, 320, 40, C.line, "#182029");
    msg.setAttribute("opacity", 0);
    var msgl = TX(g, 396, 355, "↩ old message re-appended to queue", { fill: C.sub, "font-size": 12, opacity: 0 });
    var a3 = ARR(g, 640, 294, 560, 326, C.dim);
    a3.setAttribute("opacity", 0);
    var ab = BOX(g, 80, 330, 260, 66, C.teal, "#12211d");
    ab.setAttribute("opacity", 0);
    var abl = TX(g, 100, 358, "assistant: March 3 — plan the", { fill: C.teal, "font-size": 13, opacity: 0 });
    var abl2 = TX(g, 100, 380, "week before! (toy answer)", { fill: C.teal, "font-size": 13, opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        var t1 = clamp((te - 0.15) / 0.2, 0, 1);
        call.setAttribute("opacity", t1);
        a2.setAttribute("opacity", t1);
        var t2 = clamp((te - 0.45) / 0.25, 0, 1);
        a3.setAttribute("opacity", t2);
        msg.setAttribute("opacity", t2);
        msgl.setAttribute("opacity", t2);
        var t3 = clamp((te - 0.75) / 0.2, 0, 1);
        ab.setAttribute("opacity", t3);
        abl.setAttribute("opacity", t3);
        abl2.setAttribute("opacity", t3);
      }
    };
  });

  // ---- Step 5: paginated retrieval keeps document QA flat ----
  step("More documents? Page through, don't truncate", "For document QA, a truncated top-k gets worse as the corpus grows (Fig 5). MemGPT issues chained search calls with pagination and accuracy stays flat, up to 200 documents retrieved.", function (g) {
    var db = BOX(g, 80, 130, 240, 150, C.teal);
    TX(g, 200, 160, "Archival storage", { fill: C.teal, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    var docs = [];
    for (var i = 0; i < 3; i++) {
      var d = BOX(g, 110 + i * 62, 185, 48, 60, C.line, "#182029");
      TX(g, 134 + i * 62, 210, "doc", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
      docs.push(d);
    }
    var llm = BOX(g, 600, 130, 240, 80, C.teal);
    TX(g, 720, 164, "LLM", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g, 720, 188, "multi-step retriever", { fill: C.dim, "font-size": 11, "text-anchor": "middle" });
    var calls = ["search(docs) → page 1", "search(docs) → page 2", "search(docs) → page 3"];
    var callEls = calls.map(function (s, i2) {
      var c = TX(g, 612, 258 + i2 * 24, s, { fill: C.orange, "font-size": 12, "font-family": "ui-monospace, monospace", opacity: 0 });
      return c;
    });
    var arrows = [];
    for (var j = 0; j < 3; j++) {
      var a = ARR(g, 596, 255 + j * 10, 330, 205 + j * 22, C.orange);
      a.setAttribute("opacity", 0);
      arrows.push(a);
    }
    // mini chart: accuracy vs documents retrieved
    BOX(g, 80, 320, 460, 150, C.line, "#10161d");
    TX(g, 100, 345, "accuracy vs docs retrieved (Fig 5, qualitative)", { fill: C.sub, "font-size": 12, "font-weight": 700 });
    var flat = S("path", { d: "M 110 435 L 520 435", stroke: C.teal, "stroke-width": 2.5, fill: "none", "stroke-dasharray": 410, "stroke-dashoffset": 410 }, g);
    var drop = S("path", { d: "M 110 380 L 315 405 L 520 455", stroke: C.red, "stroke-width": 2, fill: "none", "stroke-dasharray": 420, "stroke-dashoffset": 420, opacity: 0.8 }, g);
    var fl = TX(g, 250, 428, "MemGPT: flat", { fill: C.teal, "font-size": 11, opacity: 0 });
    var dl = TX(g, 130, 372, "truncated top-k: drops", { fill: C.red, "font-size": 11, opacity: 0 });
    var xl = TX(g, 300, 462, "0 → 200 documents", { fill: C.dim, "font-size": 11, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        var t1 = clamp((te - 0.1) / 0.2, 0, 1);
        callEls.forEach(function (c, i2) {
          c.setAttribute("opacity", clamp((te - 0.1 - i2 * 0.12) / 0.15, 0, 1));
          arrows[i2].setAttribute("opacity", clamp((te - 0.1 - i2 * 0.12) / 0.15, 0, 1));
        });
        var t2 = clamp((te - 0.5) / 0.3, 0, 1);
        flat.setAttribute("stroke-dashoffset", 410 * (1 - t2));
        drop.setAttribute("stroke-dashoffset", 420 * (1 - t2));
        fl.setAttribute("opacity", t2);
        dl.setAttribute("opacity", t2);
        xl.setAttribute("opacity", clamp((te - 0.45) / 0.2, 0, 1));
      }
    };
  });

  // ---- Step 6: nested KV — a chain of lookups ----
  step("Nested KV: the answer needs a chain of lookups", "Each stored value can itself be a key, so the model must follow 831… → 5b8… → f37… (Fig 7). Baselines return the first value and fail after one level.", function (g) {
    var vals = [
      { key: "831f…ea5", v: "5b8…4c3", x: 100 },
      { key: "5b8…4c3", v: "f37…617", x: 390 },
      { key: "f37…617", v: "final answer", x: 680 }
    ];
    var boxes = [], labels = [];
    vals.forEach(function (v, i) {
      var b = BOX(g, v.x, 150, 200, 110, i === 2 ? C.teal : C.line, i === 2 ? "#12211d" : "#182029");
      b.setAttribute("opacity", 0);
      var k = TX(g, v.x + 100, 185, "key: " + v.key, { fill: C.sub, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var vv = TX(g, v.x + 100, 215, "→ value: " + v.v, { fill: i === 2 ? C.teal : C.dim, "font-size": 13, "text-anchor": "middle", opacity: 0 });
      boxes.push(b); labels.push([k, vv]);
    });
    var a1 = ARR(g, 304, 205, 386, 205, C.orange);
    var a2 = ARR(g, 594, 205, 676, 205, C.orange);
    a1.setAttribute("opacity", 0);
    a2.setAttribute("opacity", 0);
    var fail = BOX(g, 100, 320, 780, 60, C.red, "#241216");
    fail.setAttribute("opacity", 0);
    var faill = TX(g, 490, 348, "baseline: return the first value found → stop", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var faill2 = TX(g, 490, 368, "GPT-3.5 nested-KV accuracy: 0% already at 1 level", { fill: C.red, "font-size": 12, "text-anchor": "middle", opacity: 0 });
    var ok = BOX(g, 100, 400, 780, 60, C.teal, "#12211d");
    ok.setAttribute("opacity", 0);
    var okl = TX(g, 490, 428, "MemGPT: keep chaining until the final value", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var okl2 = TX(g, 490, 448, "MemGPT + GPT-4 stays at 0% failures for 3 levels (Fig 7)", { fill: C.teal, "font-size": 12, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var te = ease(t);
        for (var i = 0; i < 3; i++) {
          var tt = clamp((te - i * 0.16) / 0.22, 0, 1);
          boxes[i].setAttribute("opacity", tt);
          labels[i][0].setAttribute("opacity", tt);
          labels[i][1].setAttribute("opacity", tt);
        }
        a1.setAttribute("opacity", clamp((te - 0.16) / 0.15, 0, 1));
        a2.setAttribute("opacity", clamp((te - 0.32) / 0.15, 0, 1));
        var t3 = clamp((te - 0.55) / 0.2, 0, 1);
        fail.setAttribute("opacity", t3);
        faill.setAttribute("opacity", t3);
        faill2.setAttribute("opacity", t3);
        var t4 = clamp((te - 0.78) / 0.2, 0, 1);
        ok.setAttribute("opacity", t4);
        okl.setAttribute("opacity", t4);
        okl2.setAttribute("opacity", t4);
      }
    };
  });

  // ---- Step 7: results — deep memory retrieval ----
  step("Results: deep memory retrieval (Table 2)", "MSC deep memory retrieval, GPT-4 judge. GPT-4: 32.1% → 92.5%; GPT-4 Turbo: 35.3% → 93.4%; GPT-3.5: 38.7% → 66.9%. Baseline (gray) vs MemGPT (teal).", function (g) {
    var data = [
      { m: "GPT-3.5", a: 38.7, b: 66.9, x: 140 },
      { m: "GPT-4", a: 32.1, b: 92.5, x: 420 },
      { m: "GPT-4 Turbo", a: 35.3, b: 93.4, x: 700 }
    ];
    var base = 420;
    TX(g, 480, 120, "Deep Memory Retrieval accuracy (%)", { fill: C.ink, "font-size": 18, "font-weight": 800, "text-anchor": "middle" });
    S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var bars = [];
    data.forEach(function (d) {
      [["a", d.a, C.dim], ["b", d.b, C.teal]].forEach(function (pair, i2) {
        var h = pair[1] / 100 * 280;
        var r = S("rect", { x: d.x + i2 * 70, y: base, width: 56, height: 0, rx: 4, fill: pair[2] }, g);
        var lab = TX(g, d.x + i2 * 70 + 28, base - 10, pair[1] + "%", { fill: pair[2] === C.teal ? C.teal : C.sub, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
        bars.push({ r: r, lab: lab, h: h });
      });
      TX(g, d.x + 63, base + 28, d.m, { fill: C.sub, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
    });
    TX(g, 148, base + 52, "baseline", { fill: C.dim, "font-size": 11 });
    S("rect", { x: 218, y: base + 42, width: 14, height: 10, rx: 2, fill: C.dim }, g);
    TX(g, 240, base + 52, "MemGPT", { fill: C.dim, "font-size": 11 });
    S("rect", { x: 296, y: base + 42, width: 14, height: 10, rx: 2, fill: C.teal }, g);
    return {
      update: function (t) {
        var te = ease(t);
        bars.forEach(function (b, i) {
          var tt = clamp((te - i * 0.06) / 0.5, 0, 1);
          b.r.setAttribute("height", b.h * tt);
          b.r.setAttribute("y", base - b.h * tt);
          b.lab.setAttribute("y", base - b.h * tt - 10);
          b.lab.setAttribute("opacity", tt);
        });
      }
    };
  });

  // ---- mount ----
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var wrap = document.createElement("div");
    wrap.style.position = "relative";
    wrap.style.width = "100%";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.style.width = "100%";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    wrap.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 12, fill: C.bg }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1.5 }, svg);
    var footerG = S("g", {}, svg);
    function setFooter(str) {
      while (footerG.firstChild) footerG.removeChild(footerG.firstChild);
      var words = str.split(" "), lines = [], cur = "";
      words.forEach(function (w) {
        if ((cur + " " + w).trim().length > 110) { lines.push(cur.trim()); cur = w; }
        else cur += " " + w;
      });
      if (cur.trim()) lines.push(cur.trim());
      lines.slice(0, 2).forEach(function (ln, j) {
        TX(footerG, 40, 514 + j * 17, ln, { fill: C.sub, "font-size": 13 });
      });
    }
    var bar = document.createElement("div");
    bar.style.display = "flex";
    bar.style.gap = "8px";
    bar.style.alignItems = "center";
    bar.style.marginTop = "10px";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.background = "#141b23";
      b.style.color = "#eef3f8";
      b.style.border = "1px solid #27313d";
      b.style.borderRadius = "8px";
      b.style.padding = "6px 14px";
      b.style.fontSize = "13px";
      b.style.cursor = "pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev");
    var pauseB = btn("Pause");
    var nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.color = "#9aa8b6";
    cnt.style.fontSize = "12px";
    cnt.style.marginLeft = "auto";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    el.appendChild(wrap);

    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var q = /(?:\?|&)step=(\d+)/.exec(location.search);
    if (q) { idx = parseInt(q[1], 10) - 1; if (idx < 0) idx = 0; playing = false; pauseB.textContent = "Play"; }
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
      setFooter(s.footer);
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || reduced) cur.update(1);
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur) return;
      if (!playing || reduced) { cur.update(1); return; }
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (now - t0 > DUR + HOLD) show(idx + 1);
      } else {
        cur.update(t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();