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
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function stagger(els, t) {
    var n = els.length || 1;
    els.forEach(function (e, i) {
      var a = i * 0.55 / n;
      fade(e, seg(t, a, a + 0.3));
      if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
    });
  }

  // ---- Scene 1: six English domains ----
  step("SSL speech is pre-trained on audiobooks - the real world sounds different.",
       "Source: paper §2 (domains and data sizes)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 122, "wav2vec 2.0 is usually pre-trained on ~960 h of LibriSpeech audiobooks. What about everything else?", 15, C.sub, 600, "middle"));
    var chips = [
      { x: 40,  y: 150, col: C.teal,   name: "LibriSpeech (LS)", sub: ["audiobooks · ~960 h", "the usual SSL pre-training domain"] },
      { x: 340, y: 150, col: C.slate,  name: "TED-LIUM (TD)",    sub: ["talks · 452 h", "in the pre-training grid"] },
      { x: 640, y: 150, col: C.slate,  name: "Switchboard+Fisher (SF)", sub: ["telephone · ~300 h + 2K h", "8 kHz Fisher, resampled to 16 kHz"] },
      { x: 40,  y: 256, col: C.slate,  name: "Common Voice (CV)", sub: ["web video · ~700 h", "recorded at 48 kHz · test only"] },
      { x: 340, y: 256, col: C.slate,  name: "WSJ (WS)",          sub: ["read speech · >80 h", "test only"] },
      { x: 640, y: 256, col: C.slate,  name: "VoxPopuli (VP)",    sub: ["parliament · 552 h", "test only"] }
    ];
    chips.forEach(function (cd) {
      var grp = [box(g, cd.x, cd.y, 280, 90, cd.col)];
      grp.push(TX(g, cd.x + 14, cd.y + 26, cd.name, 15, cd.col, 700));
      grp.push(TX(g, cd.x + 14, cd.y + 50, cd.sub[0], 12, C.ink));
      grp.push(TX(g, cd.x + 14, cd.y + 70, cd.sub[1], 12, C.dim));
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 392, "All English, resampled to 16 kHz, 27+1 symbols. A domain is a collection process - not a language.", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 430, "Question: does unlabeled in-domain audio close the domain gap?", 16, C.gold, 700, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: three slots varied independently ----
  step("One fixed recipe, three slots varied independently.",
       "Source: paper §3 (experimental setup)", function (g) {
    var flat = [];
    function node(x, y, w, h, name, sub, col) {
      var grp = [box(g, x, y, w, h, col || C.line)];
      grp.push(TX(g, x + w / 2, y + 26, name, 15, col || C.ink, 700, "middle"));
      grp.push(TX(g, x + w / 2, y + 48, sub, 12, C.sub, 400, "middle"));
      return grp;
    }
    flat = flat.concat(node(40, 130, 270, 64, "1. Pre-train (unlabeled)", "7 PT mixes · BASE · 800K steps", C.blue));
    flat = flat.concat(node(345, 130, 270, 64, "2. Fine-tune (CTC)", "10 h labels: LS-10h / TD-10h / SB-10h", C.purple));
    flat = flat.concat(node(650, 130, 270, 64, "3. Decode + test", "domain KenLM n-gram · beam 50 · WER", C.teal));
    var ar = [];
    ar.push(arrowLine(g, 310, 162, 345, 162, C.dim));
    ar.push(arrowLine(g, 615, 162, 650, 162, C.dim));
    flat = flat.concat(ar);
    var slots = [
      { x: 40,  col: C.blue,   name: "Slot A · PT audio", l: ["which domains' unlabeled", "audio enters pre-training", "None -> SF -> LS -> TD -> pairs -> all"] },
      { x: 340, col: C.purple, name: "Slot B · FT labels", l: ["which 10 h labeled subset", "is used for CTC fine-tuning", "(TD-100h repeated in Table 4)"] },
      { x: 640, col: C.gold,   name: "Slot C · test domain", l: ["where WER is measured:", "TD · LS · SB dev sets", "+ unseen WS · CV · VP (Table 3)"] }
    ];
    slots.forEach(function (sd) {
      var grp = [box(g, sd.x, 240, 280, 130, sd.col)];
      grp.push(TX(g, sd.x + 14, 268, sd.name, 15, sd.col, 700));
      sd.l.forEach(function (s, i) { grp.push(TX(g, sd.x + 14, 296 + i * 24, s, 12, C.ink)); });
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 412, "21 fine-tuned models = 7 pre-training mixes × 3 labeled sets; every hyperparameter fixed.", 14, C.sub, 400, "middle"));
    flat.push(TX(g, 480, 444, "Decoding tuned per system: Bayesian optimization, 100 trials, LM weight [0,8].", 14, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) {
      stagger(flat, t);
      ar.forEach(function (ln, i) { reveal(ln, seg(t, 0.15 + i * 0.1, 0.4 + i * 0.1)); });
    };
  });

  // ---- Scene 3: Table 2 contrast bars ----
  step("Adding unlabeled in-domain audio fixes even collapses.",
       "Source: paper Table 2 (§4.1-4.2)", function (g) {
    var flat = [];
    var SC = 5.6, X0 = 290;
    flat.push(S("rect", { x: X0 - 26, y: 110, width: 12, height: 12, fill: C.slate, rx: 2 }, g));
    flat.push(TX(g, X0 - 8, 121, "pre-training never heard the test domain", 12, C.sub));
    flat.push(S("rect", { x: X0 + 268, y: 110, width: 12, height: 12, fill: C.teal, rx: 2 }, g));
    flat.push(TX(g, X0 + 286, 121, "+ unlabeled in-domain audio", 12, C.sub));
    var groups = [
      { y: 150, label: "TD dev · FT SB-10h", a: 99.63, b: 11.04 },
      { y: 250, label: "LS dev-other · FT TD-10h", a: 28.91, b: 14.30 },
      { y: 350, label: "SB RT03 · FT SB-10h", a: 18.70, b: 11.00 }
    ];
    flat.push(S("line", { x1: X0, y1: 140, x2: X0, y2: 428, stroke: C.line, "stroke-width": 1 }, g));
    groups.forEach(function (gr) {
      flat.push(TX(g, 60, gr.y + 17, gr.label, 13, C.ink, 600));
      [[gr.a, C.slate, 0], [gr.b, C.teal, 30]].forEach(function (bb) {
        var w = bb[0] * SC;
        flat.push(S("rect", { x: X0, y: gr.y + bb[2], width: w, height: 24, fill: bb[1], rx: 3 }, g));
        flat.push(TX(g, X0 + w + 8, gr.y + bb[2] + 17, bb[0].toFixed(2), 12, bb[1], 700));
      });
    });
    flat.push(TX(g, 480, 468, "Each pair adds the test domain's unlabeled audio to pre-training; fine-tuning labels stay out-of-domain.", 13, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 4: Table 3 unseen-domain averages ----
  step("Domain diversity also buys robustness on unseen domains.",
       "Source: paper Table 3 (§4.3), average WER over six dev sets", function (g) {
    var flat = [];
    var SC = 26, X0 = 250;
    flat.push(TX(g, 480, 122, "Tested on WS, CV, VP - never seen in pre-training or fine-tuning · FT-TD-10h column", 13, C.sub, 400, "middle"));
    var rows = [
      { name: "PT: TD",        v: 22.65, col: C.slate },
      { name: "PT: LS",        v: 19.98, col: C.slate },
      { name: "PT: SF",        v: 23.60, col: C.red },
      { name: "PT: TD+LS",     v: 17.25, col: C.slate },
      { name: "PT: TD+SF",     v: 17.69, col: C.slate },
      { name: "PT: LS+SF",     v: 15.86, col: C.slate },
      { name: "PT: TD+LS+SF",  v: 15.42, col: C.teal }
    ];
    rows.forEach(function (r, i) {
      var y = 150 + i * 40;
      flat.push(TX(g, 60, y + 17, r.name, 13, r.col === C.teal ? C.teal : C.ink, 600));
      flat.push(S("rect", { x: X0, y: y, width: r.v * SC, height: 24, fill: r.col, rx: 3 }, g));
      flat.push(TX(g, X0 + r.v * SC + 8, y + 17, r.v.toFixed(2), 12, r.col, 700));
    });
    flat.push(TX(g, 480, 456, "More pre-training domains → lower average WER: 22.65 (TD alone) down to 15.42 (all three).", 14, C.gold, 600, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 5: WERR number line ----
  step("WERR: how much of the labeled-data gap does unlabeled audio close?",
       "Source: paper §4.8, Tables 8-9", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 128, "WERR = (proposed − baseline) / (topline − baseline)", 17, C.gold, 700, "middle"));
    function X(v) { return 120 + v * (740 / 30); }
    flat.push(S("line", { x1: 120, y1: 280, x2: 860, y2: 280, stroke: C.dim, "stroke-width": 2 }, g));
    [0, 5, 10, 15, 20, 25, 30].forEach(function (v) {
      flat.push(S("line", { x1: X(v), y1: 276, x2: X(v), y2: 284, stroke: C.dim, "stroke-width": 1 }, g));
      flat.push(TX(g, X(v), 302, String(v), 11, C.dim, 400, "middle"));
    });
    var marks = [
      { v: 7.7,  col: C.teal, stem: 225, ly: 213, name: "topline 7.7 · in-domain labels" },
      { v: 13.0, col: C.blue, stem: 180, ly: 168, name: "proposed 13.0 · unlabeled in-domain PT + OOD FT" },
      { v: 27.5, col: C.red,  stem: 225, ly: 213, name: "baseline 27.5 · [8] on labeled LS" }
    ];
    marks.forEach(function (m) {
      flat.push(S("line", { x1: X(m.v), y1: 280, x2: X(m.v), y2: m.stem, stroke: m.col, "stroke-width": 2 }, g));
      flat.push(S("circle", { cx: X(m.v), cy: 280, r: 5, fill: m.col }, g));
      flat.push(TX(g, X(m.v), m.ly, m.name, 12, m.col, 600, "middle"));
    });
    flat.push(TX(g, 120, 258, "SB RT03 (300M, Table 9)", 12, C.sub));
    var ar = arrowLine(g, X(27.5), 330, X(13.0), 330, C.teal);
    flat.push(ar);
    flat.push(TX(g, 620, 352, "closes 73.2% of the gap", 13, C.teal, 700, "middle"));
    var tiles = [
      { x: 55,  t: "TD dev (Table 8)", v: "81.1% · 98.0%" },
      { x: 345, t: "LS dev-other (Table 8)", v: "75.6% · 95.8%" },
      { x: 635, t: "SB RT03 (Table 8)", v: "73.5% · 76.3%" }
    ];
    tiles.forEach(function (tl) {
      var grp = [box(g, tl.x, 384, 270, 62, C.line)];
      grp.push(TX(g, tl.x + 135, 408, tl.t, 12, C.sub, 400, "middle"));
      grp.push(TX(g, tl.x + 135, 434, tl.v, 16, C.gold, 700, "middle"));
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 478, "At least 73% of the gap closed in every Table 8 setting.", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) {
      stagger(flat, t);
      reveal(ar, seg(t, 0.4, 0.8));
    };
  });

  // ---- Scene 6: headline ----
  step("Unlabeled in-domain audio is the cheapest adaptation lever.",
       "Source: paper §5 (Conclusion), Tables 2-9", function (g) {
    var flat = [];
    var tiles = [
      { x: 50,  y: 140, col: C.gold,   big: "66-73%",        l: ["of the ideal in-domain-labeled gap closed by", "unlabeled in-domain pre-training (Table 9)"] },
      { x: 490, y: 140, col: C.teal,   big: "99.63 → 11.04", l: ["TD-dev WER once TD unlabeled audio joins", "pre-training - labels stay OOD (Table 2)"] },
      { x: 50,  y: 290, col: C.blue,   big: "22.65 → 15.42", l: ["avg unseen-domain WER: one pre-training", "domain vs all three (Table 3)"] },
      { x: 490, y: 290, col: C.purple, big: "10 h + raw audio", l: ["all a practitioner needs for a new domain:", "OOD labels + unlabeled in-domain audio"] }
    ];
    tiles.forEach(function (tl) {
      var grp = [box(g, tl.x, tl.y, 420, 130, tl.col)];
      grp.push(TX(g, tl.x + 210, tl.y + 54, tl.big, 28, tl.col, 800, "middle"));
      grp.push(TX(g, tl.x + 210, tl.y + 86, tl.l[0], 13, C.sub, 400, "middle"));
      grp.push(TX(g, tl.x + 210, tl.y + 106, tl.l[1], 13, C.sub, 400, "middle"));
      flat = flat.concat(grp);
    });
    flat.push(TX(g, 480, 462, "Hsu et al., Interspeech 2021 · code: github.com/pytorch/fairseq", 13, C.sub, 400, "middle"));
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var svg = S("svg", {
      viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Robust wav2vec 2.0: domain shift in self-supervised pre-training in six scenes"
    });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Robust wav2vec 2.0: domain shift in self-supervised pre-training", 22, C.ink, 800);
    var sub = TX(svg, 40, 84, "Hsu et al., Interspeech 2021 - six English domains, one fixed wav2vec 2.0 recipe", 15, C.sub);
    var stage = S("g", {}, svg);
    var sep = S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.dim);
    var scenes = STEPS.map(function (s) {
      var gg = S("g", {}, stage);
      var update = s.build(gg);
      return { step: s, g: gg, update: update };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    svg.parentNode.appendChild(ctl);
    var btns = document.createElement("div");
    btns.className = "pwa-btns";
    ctl.appendChild(btns);
    var idx = 0, raf = 0, t0 = 0, playing = false;
    function mkBtn(label, fn, dis) {
      var b = document.createElement("button");
      b.textContent = label;
      if (dis) b.disabled = true;
      b.addEventListener("click", fn);
      btns.appendChild(b);
      return b;
    }
    var prev = mkBtn("‹ Prev", function () { goto(idx - 1); });
    var play = mkBtn("Pause", function () { playing = !playing; play.textContent = playing ? "Pause" : "Play"; t0 = performance.now() - cur * DUR; if (playing) tick(); });
    var next = mkBtn("Next ›", function () { goto(idx + 1); });
    var cur = 0;
    function render(i) {
      scenes.forEach(function (s, j) {
        s.g.setAttribute("display", j === i ? "inline" : "none");
      });
      footerTx.textContent = scenes[i].step.footer;
      idx = i;
      prev.disabled = i === 0;
      next.disabled = i === scenes.length - 1;
    }
    function goto(i) {
      i = clamp(i, 0, scenes.length - 1);
      render(i);
      cur = 0;
      scenes[i].update(0);
    }
    function tick() {
      cancelAnimationFrame(raf);
      if (!playing) return;
      var el = performance.now() - t0;
      var i = Math.floor(el / (DUR + HOLD));
      if (i >= scenes.length) { playing = false; play.textContent = "Play"; render(scenes.length - 1); scenes[scenes.length - 1].update(1); return; }
      if (i !== idx) { render(i); cur = 0; }
      var local = (el - i * (DUR + HOLD)) / DUR;
      cur = local;
      scenes[i].update(clamp(local, 0, 1));
      raf = requestAnimationFrame(tick);
    }
    var css = document.getElementById("pwa-anim-css");
    if (!css) {
      css = document.createElement("style");
      css.id = "pwa-anim-css";
      css.textContent = ".pwa-ctl{display:flex;gap:8px;justify-content:center;padding:8px}.pwa-ctl button{background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer}.pwa-ctl button:disabled{opacity:.4;cursor:default}";
      document.head.appendChild(css);
    }
    var q = new URLSearchParams(location.search);
    var qs = q.get("step");
    var start = qs == null ? 0 : clamp(parseInt(qs, 10) || 1, 1, scenes.length);
    if (qs == null) start = 1;
    start -= 1;
    render(start);
    scenes[start].update(1);
    cur = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (qs == null && !reduce) {
      playing = true;
      t0 = performance.now();
      tick();
    } else {
      play.textContent = "Play";
    }
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      btns.innerHTML = "";
    };
  }

  window.PaperAnim = { mount: mount };
})();