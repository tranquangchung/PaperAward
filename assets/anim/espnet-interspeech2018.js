(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function head(g, x, y, color) {
    return TX(g, x, y, "\u25B6", 12, color || C.dim, 400, "middle");
  }
  function dot(g, x, y, color) {
    return S("circle", { cx: x, cy: y, r: 3.5, fill: color || C.teal }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      style: "background:" + C.bg + ";border-radius:12px;display:block"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Watanabe et al. 2018 (Interspeech): ESPnet — end-to-end ASR toolkit", 22, C.ink, 800);
    TX(svg, 40, 84, "Hybrid CTC/attention ASR: Kaldi data tools + Chainer/PyTorch + 5.4K lines of Python", 15, C.sub);
    var scenes = STEPS.map(function (st) {
      var g = S("g", { opacity: 0 }, svg);
      var built = st.build(g);
      return { g: g, st: st, upd: built && built.update };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.sub);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      '<button class="pwa-b" data-a="prev" aria-label="Previous step">\u25C0</button>' +
      '<button class="pwa-b" data-a="play" aria-label="Play or pause">\u23F8</button>' +
      '<button class="pwa-b" data-a="next" aria-label="Next step">\u25B6</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent =
        ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:8px;font:13px/1.4 inherit;color:#9aa8b6}" +
        ".pwa-b{background:#141b23;border:1px solid #27313d;color:#eef3f8;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:13px}" +
        ".pwa-b:hover{border-color:#2dd4a7}" +
        ".pwa-cap{flex:1;min-width:0}" +
        ".pwa-ind{color:#66737f;white-space:nowrap}";
      document.head.appendChild(css);
    }
    var bPrev = ctl.querySelector('[data-a="prev"]');
    var bPlay = ctl.querySelector('[data-a="play"]');
    var bNext = ctl.querySelector('[data-a="next"]');
    var capTx = ctl.querySelector(".pwa-cap");
    var indTx = ctl.querySelector(".pwa-ind");

    var idx = 0, playing = true, t0 = null, raf = null;
    var q = new URLSearchParams(location.search);
    var qstep = parseInt(q.get("step"), 10);
    if (!isNaN(qstep)) { idx = clamp(qstep - 1, 0, scenes.length - 1); playing = false; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) playing = false;

    function render() {
      scenes.forEach(function (sc, i) {
        sc.g.setAttribute("opacity", i === idx ? 1 : 0);
      });
      var st = scenes[idx].st;
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      footerTx.textContent = st.footer;
      bPlay.textContent = playing ? "\u23F8" : "\u25B6";
    }
    function tick(ts) {
      if (t0 == null) t0 = ts;
      var t = ((ts - t0) / (DUR + HOLD)) % 1;
      var sc = scenes[idx];
      if (sc.upd) sc.upd(clamp(t * (DUR + HOLD) / DUR, 0, 1));
      if (playing && !reduced) raf = requestAnimationFrame(tick);
    }
    function play() {
      playing = true; t0 = null;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      render();
    }
    function goto(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t0 = null;
      cancelAnimationFrame(raf);
      var sc = scenes[idx];
      if (sc.upd) sc.upd(1);
      render();
      if (playing) raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPlay.addEventListener("click", function () {
      if (playing) { playing = false; cancelAnimationFrame(raf); render(); }
      else play();
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    render();
    if (scenes[idx].upd) scenes[idx].upd(playing ? 0 : 1);
    if (playing) raf = requestAnimationFrame(tick);
    else render();
  }

  // Scene 1: classic pipeline vs one network
  step(
    "Classic ASR is a chain of specialized stages; end-to-end replaces them with one network.",
    "ESPnet keeps Kaldi's data tools — everything neural collapses into ~5.4K lines of Python.",
    function (g) {
      TX(g, 60, 132, "Classic hybrid pipeline (Kaldi: 330K lines C++)", 15, C.sub, 700);
      var names = ["GMM acoustics", "HMM states", "Context phones", "Lexicon / FST", "Lattice decode"];
      var bx = [], by = [], blab = [];
      for (var i = 0; i < 5; i++) {
        var col = i % 3, row = (i / 3) | 0;
        var x = 60 + col * 150, y = 160 + row * 90;
        bx.push(x); by.push(y);
        var b = box(g, x, y, 132, 46, C.red, "#1a1216", 6);
        b.setAttribute("opacity", 0);
        var lt = TX(g, x + 66, y + 28, names[i], 12, C.ink, 600, "middle");
        lt.setAttribute("opacity", 0);
        blab.push(lt);
      }
      var arrows = [];
      for (var j = 0; j < 4; j++) {
        var ax, ay, bx2, by2;
        if (j < 2) { ax = bx[j] + 132; ay = by[j] + 23; bx2 = bx[j + 1]; by2 = ay; }
        else { ax = bx[j] + 66; ay = by[j] + 46; bx2 = ax; by2 = by[j + 1]; }
        arrows.push(arrowLine(g, ax, ay, bx2, by2, C.red));
      }
      TX(g, 560, 132, "ESPnet end-to-end (5.4K lines Python)", 15, C.teal, 700);
      var ebox = box(g, 580, 165, 320, 120, C.teal, "#0f1d1a", 10);
      ebox.setAttribute("opacity", 0);
      var etx = TX(g, 740, 215, "One neural network", 16, C.ink, 700, "middle");
      var etx2 = TX(g, 740, 240, "shared encoder + decoders", 12, C.sub, 400, "middle");
      etx.setAttribute("opacity", 0); etx2.setAttribute("opacity", 0);
      var a1 = arrowLine(g, 580, 225, 545, 225, C.dim);
      var a2 = arrowLine(g, 900, 225, 930, 225, C.dim);
      var inTx = TX(g, 540, 215, "audio", 12, C.sub, 400, "end");
      var outTx = TX(g, 920, 205, "text", 12, C.sub, 400, "middle");
      inTx.setAttribute("opacity", 0); outTx.setAttribute("opacity", 0);
      var strike = S("line", {
        x1: 50, y1: 150, x2: 520, y2: 310,
        stroke: C.red, "stroke-width": 4, opacity: 0
      }, g);
      strike.__len = Math.hypot(470, 160);
      return {
        update: function (t) {
          var rects = g.querySelectorAll("rect");
          for (var i2 = 0; i2 < 5; i2++) {
            var e2 = seg(t, 0.02 + i2 * 0.06, 0.08 + i2 * 0.06);
            rects[i2].setAttribute("opacity", e2);
          }
          for (var k = 0; k < 5; k++) blab[k].setAttribute("opacity", seg(t, 0.04 + k * 0.06, 0.1 + k * 0.06));
          for (var a = 0; a < arrows.length; a++) reveal(arrows[a], seg(t, 0.1 + a * 0.05, 0.16 + a * 0.05));
          var ee = seg(t, 0.45, 0.6);
          ebox.setAttribute("opacity", ee);
          etx.setAttribute("opacity", ee); etx2.setAttribute("opacity", ee);
          reveal(a1, seg(t, 0.55, 0.62)); reveal(a2, seg(t, 0.58, 0.65));
          inTx.setAttribute("opacity", seg(t, 0.55, 0.62));
          outTx.setAttribute("opacity", seg(t, 0.58, 0.65));
          var se = seg(t, 0.78, 0.95);
          strike.setAttribute("opacity", se > 0 ? 0.9 : 0);
          strike.setAttribute("stroke-dasharray", strike.__len);
          strike.setAttribute("stroke-dashoffset", strike.__len * (1 - se));
        }
      };
    }
  );

  // Scene 2: six-stage recipe flow
  step(
    "A recipe is six run.sh stages — Kaldi does data, Chainer/PyTorch does the rest.",
    "No lexicon, no FST compilation, no HMM/GMM training, no lattice generation.",
    function (g) {
      var stages = [
        ["0 Data prep", "Kaldi format"],
        ["1 Features", "83-dim mel+pitch"],
        ["2 data.json", "ESPnet index"],
        ["3 char-RNNLM", "optional"],
        ["4 E2E training", "CTC+attention"],
        ["5 Recognize", "joint beam search"]
      ];
      var cols = [C.blue, C.orange, C.slate, C.gold, C.blue, C.teal];
      var rects = [], labs = [], subs = [];
      for (var i = 0; i < 6; i++) {
        var x = 55 + i * 148;
        var r = box(g, x, 170, 128, 96, cols[i], "#141b23", 8);
        r.setAttribute("opacity", 0);
        labs.push(TX(g, x + 64, 205, stages[i][0], 13, C.ink, 700, "middle"));
        subs.push(TX(g, x + 64, 230, stages[i][1], 11, C.sub, 400, "middle"));
        labs[i].setAttribute("opacity", 0); subs[i].setAttribute("opacity", 0);
        if (i < 5) {
          var ar = arrowLine(g, x + 128, 218, x + 148, 218, C.dim);
          rects.push(ar);
        }
      }
      var kaldi = S("line", { x1: 60, y1: 300, x2: 340, y2: 300, stroke: C.slate, "stroke-width": 2, opacity: 0 }, g);
      var ktx = TX(g, 200, 322, "Kaldi", 13, C.slate, 700, "middle");
      ktx.setAttribute("opacity", 0);
      var be = S("line", { x1: 500, y1: 300, x2: 920, y2: 300, stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      var btx = TX(g, 710, 322, "Chainer or PyTorch backend", 13, C.purple, 700, "middle");
      btx.setAttribute("opacity", 0);
      TX(g, 55, 380, "Stage -1 (optional) downloads corpora: Librispeech, TED-LIUM, VoxForge, AMI…", 13, C.dim);
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var e = seg(t, 0.03 + i * 0.1, 0.09 + i * 0.1);
            var r = g.querySelectorAll("rect")[i];
            r.setAttribute("opacity", e);
            labs[i].setAttribute("opacity", e);
            subs[i].setAttribute("opacity", e);
          }
          var all = g.querySelectorAll("line");
          for (var a = 0; a < 5; a++) reveal(all[a], seg(t, 0.08 + a * 0.1, 0.14 + a * 0.1));
          var ke = seg(t, 0.68, 0.8);
          kaldi.setAttribute("opacity", ke); ktx.setAttribute("opacity", ke);
          var beE = seg(t, 0.78, 0.9);
          be.setAttribute("opacity", beE); btx.setAttribute("opacity", beE);
        }
      };
    }
  );

  // Scene 3: hybrid CTC/attention model
  step(
    "One shared encoder feeds two decoders; one interpolated loss trains both.",
    "Default encoder: pyramid BLSTM (or VGG2-BLSTM). warp-CTC gives 5–10% faster training.",
    function (g) {
      var inb = box(g, 55, 235, 130, 80, C.dim, "#141b23", 8);
      inb.setAttribute("opacity", 0);
      TX(g, 120, 268, "83-dim", 14, C.ink, 700, "middle").setAttribute("opacity", 0);
      TX(g, 120, 290, "log-mel+pitch", 11, C.sub, 400, "middle").setAttribute("opacity", 0);
      var enc = box(g, 265, 225, 190, 100, C.blue, "#101725", 8);
      enc.setAttribute("opacity", 0);
      TX(g, 360, 262, "Encoder", 16, C.ink, 700, "middle").setAttribute("opacity", 0);
      TX(g, 360, 288, "VGG2-BLSTM (shared)", 12, C.sub, 400, "middle").setAttribute("opacity", 0);
      var aIn = arrowLine(g, 185, 275, 265, 275, C.dim);
      var aCtc = arrowLine(g, 455, 255, 560, 190, C.dim);
      var aAtt = arrowLine(g, 455, 295, 560, 355, C.dim);
      var ctc = box(g, 560, 150, 190, 66, C.teal, "#0f1d1a", 8);
      ctc.setAttribute("opacity", 0);
      TX(g, 655, 178, "CTC decoder", 14, C.ink, 700, "middle").setAttribute("opacity", 0);
      TX(g, 655, 200, "monotonic alignment", 11, C.sub, 400, "middle").setAttribute("opacity", 0);
      var att = box(g, 560, 320, 190, 66, C.purple, "#171025", 8);
      att.setAttribute("opacity", 0);
      TX(g, 655, 348, "Attention decoder", 14, C.ink, 700, "middle").setAttribute("opacity", 0);
      TX(g, 655, 370, "location-aware", 11, C.sub, 400, "middle").setAttribute("opacity", 0);
      var oC = arrowLine(g, 750, 183, 830, 183, C.dim);
      var oA = arrowLine(g, 750, 353, 830, 353, C.dim);
      TX(g, 838, 188, "text", 12, C.sub).setAttribute("opacity", 0);
      TX(g, 838, 358, "text", 12, C.sub).setAttribute("opacity", 0);
      var lossTx = TX(g, 480, 445, "L = 0.5·L_CTC + 0.5·L_ATT", 18, C.gold, 700, "middle");
      lossTx.setAttribute("opacity", 0);
      var b1 = TX(g, 60, 140, "warp-CTC: 5–10% faster training", 13, C.teal);
      var b2 = TX(g, 60, 165, "unigram label smoothing", 13, C.teal);
      b1.setAttribute("opacity", 0); b2.setAttribute("opacity", 0);
      var bullets = [lossTx, b1, b2, oC, oA];
      return {
        update: function (t) {
          var texts = g.querySelectorAll("text");
          var e0 = seg(t, 0.02, 0.1);
          inb.setAttribute("opacity", e0);
          texts[0].setAttribute("opacity", e0); texts[1].setAttribute("opacity", e0);
          reveal(aIn, seg(t, 0.1, 0.18));
          var e1 = seg(t, 0.16, 0.26);
          enc.setAttribute("opacity", e1);
          texts[2].setAttribute("opacity", e1); texts[3].setAttribute("opacity", e1);
          reveal(aCtc, seg(t, 0.3, 0.4)); reveal(aAtt, seg(t, 0.34, 0.44));
          var e2 = seg(t, 0.4, 0.5);
          ctc.setAttribute("opacity", e2);
          texts[4].setAttribute("opacity", e2); texts[5].setAttribute("opacity", e2);
          var e3 = seg(t, 0.5, 0.6);
          att.setAttribute("opacity", e3);
          texts[6].setAttribute("opacity", e3); texts[7].setAttribute("opacity", e3);
          reveal(oC, seg(t, 0.55, 0.62)); reveal(oA, seg(t, 0.58, 0.65));
          texts[8].setAttribute("opacity", seg(t, 0.6, 0.66));
          texts[9].setAttribute("opacity", seg(t, 0.62, 0.68));
          lossTx.setAttribute("opacity", seg(t, 0.68, 0.78));
          b1.setAttribute("opacity", seg(t, 0.78, 0.86));
          b2.setAttribute("opacity", seg(t, 0.84, 0.92));
        }
      };
    }
  );

  // Scene 4: joint decoding + shallow fusion
  step(
    "Recognition is one beam search scoring every hypothesis with attention AND CTC.",
    "An optional char-RNNLM re-scores at decode time — shallow fusion, no retraining.",
    function (g) {
      var card = box(g, 55, 120, 850, 56, C.gold, "#1a1710", 8);
      card.setAttribute("opacity", 0);
      var ftx = TX(g, 480, 155, "score(i) = w_att·logP_att(i) + w_ctc·logP_ctc(i)  +  β·logP_LM(i)", 16, C.gold, 700, "middle");
      ftx.setAttribute("opacity", 0);
      var rows = [
        ["\u201cthe cat\u201d", 0.85, 0.70, C.teal],
        ["\u201cthe cut\u201d", 0.60, 0.75, C.blue],
        ["\u201cthe act\u201d", 0.90, 0.40, C.purple]
      ];
      var bars = [], vals = [], rowTx = [];
      for (var i = 0; i < 3; i++) {
        var y = 220 + i * 78;
        TX(g, 70, y + 20, rows[i][0], 15, C.ink, 600);
        var bA = S("rect", { x: 240, y: y, width: 300 * rows[i][1], height: 18, rx: 4, fill: C.blue, opacity: 0 }, g);
        var bC = S("rect", { x: 240, y: y + 24, width: 300 * rows[i][2], height: 18, rx: 4, fill: C.teal, opacity: 0 }, g);
        bars.push(bA, bC);
        var v = TX(g, 560, y + 34, "", 13, C.sub);
        v.__full = Math.round((rows[i][1] + rows[i][2]) * 50);
        vals.push(v);
        rowTx.push(TX(g, 660, y + 34, "", 12, rows[i][3], 700));
      }
      TX(g, 240, 205, "attention logP", 11, C.blue, 600);
      TX(g, 380, 205, "CTC logP", 11, C.teal, 600);
      TX(g, 560, 205, "combined score", 11, C.sub, 600);
      var note = TX(g, 70, 460, "One-pass beam search: CTC votes eliminate irregular alignments; RNNLM (stage 3) only re-scores.", 13, C.dim);
      note.setAttribute("opacity", 0);
      var maxW = [300 * 0.85, 300 * 0.75, 300 * 0.9];
      return {
        update: function (t) {
          card.setAttribute("opacity", seg(t, 0.02, 0.1));
          ftx.setAttribute("opacity", seg(t, 0.05, 0.14));
          for (var i = 0; i < 3; i++) {
            var e = seg(t, 0.16 + i * 0.16, 0.26 + i * 0.16);
            bars[i * 2].setAttribute("opacity", e > 0 ? 1 : 0);
            bars[i * 2 + 1].setAttribute("opacity", e > 0 ? 1 : 0);
            bars[i * 2].setAttribute("width", maxW[i] * e);
            bars[i * 2 + 1].setAttribute("width", 300 * rows[i][2] * e);
            if (e >= 1) {
              vals[i].textContent = String(vals[i].__full);
              rowTx[i].textContent = i === 0 ? "winner" : "";
            } else { vals[i].textContent = ""; rowTx[i].textContent = ""; }
          }
          note.setAttribute("opacity", seg(t, 0.72, 0.85));
        }
      };
    }
  );

  // Scene 5: WSJ ablation ladder (eval92 CER)
  step(
    "Every piece of the hybrid recipe helps: 7.6 → 3.6 CER on WSJ eval92 (Table 2).",
    "Full model trains in 20 h on one GPU (Chainer) or 5 h (PyTorch, gtx1080ti).",
    function (g) {
      TX(g, 70, 135, "WSJ eval92 CER (%)", 15, C.sub, 700);
      var vals = [7.6, 5.9, 5.2, 3.8, 3.6];
      var labs = ["VGG2-BLSTM", "+BLSTM 4x6", "+char-LM", "+joint dec", "+label sm."];
      var base = 420, scale = 32, w = 92, gap = 168, x0 = 90;
      var rects = [], vt = [];
      for (var i = 0; i < 5; i++) {
        var x = x0 + i * gap;
        var col = i === 4 ? C.teal : (i === 3 ? C.blue : C.slate);
        var r = S("rect", {
          x: x, y: base, width: w, height: 0, rx: 4,
          fill: col, opacity: 0.9
        }, g);
        rects.push(r);
        var v = TX(g, x + w / 2, base - 10, String(vals[i]), 15, C.ink, 700, "middle");
        v.setAttribute("opacity", 0);
        vt.push(v);
        TX(g, x + w / 2, base + 24, labs[i], 12, C.sub, 400, "middle");
      }
      S("line", { x1: 70, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 70, 474, "seq2seq+CNN baseline (no LM): 10.5 WER on 10 GPUs", 12, C.dim);
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          note.setAttribute("opacity", seg(t, 0.05, 0.15));
          for (var i = 0; i < 5; i++) {
            var e = seg(t, 0.1 + i * 0.13, 0.2 + i * 0.13);
            var h = vals[i] * scale * e;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", base - h);
            vt[i].setAttribute("y", base - h - 10);
            vt[i].setAttribute("opacity", e);
          }
        }
      };
    }
  );

  // Scene 6: headline
  step(
    "End-to-end catches the hybrids — with 1/60th of the code and one GPU.",
    "ESPnet became the reference open-source baseline for hybrid CTC/attention ASR.",
    function (g) {
      var h1 = TX(g, 480, 150, "ESPnet: hybrid CTC/attention ASR, reproducible in six stages", 24, C.ink, 800, "middle");
      h1.setAttribute("opacity", 0);
      var cards = [
        [80, 195, "HKUST CER 28.3", "vs best HMM/TDNN LF-MMI 28.2 · Kaldi nnet3: 33.5", C.teal],
        [500, 195, "CSJ CER 8.7", "beats HMM/DNN Kaldi (9.0) — no lexicon, no analyzer", C.blue],
        [80, 330, "5.4K lines Python", "vs Kaldi 330K C++ · model ≤1K · recognizer ≤500", C.purple],
        [500, 330, "5 h / 1 GPU", "WSJ: PyTorch (Chainer 20 h) · CSJ 581 h in 26 h / 5 GPUs", C.gold]
      ];
      var els = [];
      for (var i = 0; i < 4; i++) {
        var c = cards[i];
        var grp = S("g", { opacity: 0 }, g);
        box(grp, c[0], c[1], 380, 105, c[4], "#141b23", 10);
        TX(grp, c[0] + 20, c[1] + 38, c[2], 19, c[4], 800);
        TX(grp, c[0] + 20, c[1] + 68, c[3], 11.5, C.sub);
        els.push(grp);
      }
      return {
        update: function (t) {
          h1.setAttribute("opacity", seg(t, 0.02, 0.12));
          for (var i = 0; i < 4; i++) {
            els[i].setAttribute("opacity", seg(t, 0.15 + i * 0.15, 0.28 + i * 0.15));
          }
        }
      };
    }
  );

  window.PaperAnim = { mount: mount };
})();