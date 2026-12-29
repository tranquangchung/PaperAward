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

  // scene 1: the problem - general models are laypeople on biomedical images
  function scene1(root) {
    const g = el("g", {}, root);
    TX(480, 130, "A CT scan walks into a general-domain VLM...", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle" }, g);
    const img = el("rect", { x: 120, y: 170, width: 200, height: 150, rx: 10, fill: C.panel2, stroke: C.line }, g);
    TX(220, 240, "chest CT", { fill: C.dim, "font-size": 15, "text-anchor": "middle" }, g);
    TX(220, 262, "(cavitating lesion, RUL)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    const q = el("g", { opacity: 0 }, g);
    TX(220, 360, "Q: What do you see?", { fill: C.ink, "font-size": 15, "text-anchor": "middle" }, q);
    const bad = el("g", { opacity: 0 }, g);
    el("rect", { x: 420, y: 160, width: 420, height: 110, rx: 10, fill: "#3a1d24", stroke: C.red, "stroke-width": 1.5 }, bad);
    TX(630, 195, "general model answer", { fill: C.red, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, bad);
    TX(630, 222, "\"This looks like a photo of a chest...\"", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, bad);
    TX(630, 246, "web captions taught it layperson vocabulary", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, bad);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 400, "Biomedical VQA existed only as closed-set classification:", { fill: C.dim, "font-size": 15, "text-anchor": "middle" }, note);
    TX(480, 428, "pick from answers seen in training - no conversation.", { fill: C.amber, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, note);
    const fix = el("g", { opacity: 0 }, g);
    TX(480, 470, "What biomedicine needs: an open-ended multimodal assistant.", { fill: C.blue, "font-size": 16, "font-weight": 700, "text-anchor": "middle" }, fix);
    return {
      update: function (t) {
        q.setAttribute("opacity", seg(t, 0.1, 0.3));
        bad.setAttribute("opacity", seg(t, 0.35, 0.55));
        note.setAttribute("opacity", seg(t, 0.6, 0.8));
        fix.setAttribute("opacity", seg(t, 0.82, 1));
      }
    };
  }

  // scene 2: the raw material - PMC-15M figure-caption pairs
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 130, "The fix starts with 15M figures that already exist", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 158, "PMC-15M: figures + captions harvested from PubMed Central articles", { fill: C.dim, "font-size": 14, "text-anchor": "middle" }, g);
    const rows = [];
    const captions = ["Fig 3. Contrast CT, right upper lobe lesion.", "Fig 1. Histology slide, H&E stain x400.", "Fig 2. Gross specimen, resected colon.", "Fig 4. MRI, axial T2-weighted view."];
    for (let i = 0; i < 4; i++) {
      const y = 190 + i * 68;
      const r = el("g", { opacity: 0 }, g);
      el("rect", { x: 140, y: y, width: 60, height: 52, rx: 6, fill: C.panel2, stroke: C.line }, r);
      TX(170, y + 30, "img", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, r);
      el("rect", { x: 220, y: y, width: 600, height: 52, rx: 6, fill: C.panel, stroke: C.line }, r);
      TX(240, y + 26, captions[i], { fill: C.ink, "font-size": 13 }, r);
      TX(240, y + 44, "caption already describes the finding in medical language", { fill: C.dim, "font-size": 11 }, r);
      rows.push(r);
    }
    const pick = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 452, width: 720, height: 40, rx: 8, fill: "#16301f", stroke: C.green, "stroke-width": 1.5 }, pick);
    TX(480, 478, "sample 600K pairs -> free supervision the general model has never seen", { fill: C.green, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, pick);
    return {
      update: function (t) {
        rows.forEach(function (r, i) { r.setAttribute("opacity", seg(t, 0.08 + i * 0.12, 0.2 + i * 0.12)); });
        pick.setAttribute("opacity", seg(t, 0.7, 0.9));
      }
    };
  }  // scene 3: stage 1 - freeze encoder + LM, train only the projection
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 126, "Stage 1 - concept alignment: train ONLY the connector", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle" }, g);
    const boxes = [
      { x: 90, label: "CLIP vision encoder", sub: "frozen", color: C.red },
      { x: 380, label: "projection W", sub: "TRAIN", color: C.green },
      { x: 660, label: "Vicuna 7B LM", sub: "frozen", color: C.red }
    ];
    boxes.forEach(function (b) {
      el("rect", { x: b.x, y: 170, width: 210, height: 96, rx: 10, fill: C.panel2, stroke: b.color, "stroke-width": 2 }, g);
      TX(b.x + 105, 210, b.label, { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, g);
      TX(b.x + 105, 240, b.sub, { fill: b.color, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, g);
    });
    el("line", { x1: 300, y1: 218, x2: 380, y2: 218, stroke: C.line, "stroke-width": 2 }, g);
    el("line", { x1: 590, y1: 218, x2: 660, y2: 218, stroke: C.line, "stroke-width": 2 }, g);
    const ex = el("g", { opacity: 0 }, g);
    el("rect", { x: 140, y: 310, width: 680, height: 92, rx: 10, fill: C.panel, stroke: C.line }, ex);
    TX(480, 338, "one training example:", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, ex);
    TX(480, 364, "Human: describe the image <image>   Assistant: <caption>", { fill: C.teal, "font-size": 14, "text-anchor": "middle" }, ex);
    TX(480, 388, "600K PMC-15M pairs, caption cut short or detailed (30-word split)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, ex);
    const why = el("g", { opacity: 0 }, g);
    TX(480, 440, "Why frozen?", { fill: C.amber, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, why);
    TX(480, 466, "the encoder and LM already hold the knowledge;", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, why);
    TX(480, 488, "only the map between pixels and biomedical words must change.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, why);
    return {
      update: function (t) {
        ex.setAttribute("opacity", seg(t, 0.25, 0.5));
        why.setAttribute("opacity", seg(t, 0.65, 0.9));
      }
    };
  }

  // scene 4: stage 2 - GPT-4 writes dialogues from text; train projection + LM
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 120, "Stage 2 - GPT-4 invents the consultations, from text alone", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle" }, g);
    const feed = el("g", { opacity: 0 }, g);
    el("rect", { x: 70, y: 150, width: 250, height: 120, rx: 10, fill: C.panel, stroke: C.line }, feed);
    TX(195, 178, "inputs to GPT-4", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, feed);
    TX(195, 204, "- figure caption", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, feed);
    TX(195, 226, "- citances (mentions in paper)", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, feed);
    TX(195, 252, "the image is NEVER shown", { fill: C.red, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, feed);
    const gen = el("g", { opacity: 0 }, g);
    el("rect", { x: 400, y: 150, width: 490, height: 120, rx: 10, fill: C.panel, stroke: C.violet, "stroke-width": 1.5 }, gen);
    TX(645, 178, "GPT-4 role-plays a consultation", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, gen);
    TX(645, 204, "Q: Which device is visible on this X-ray?", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, gen);
    TX(645, 226, "A: A pacemaker lead crossing the right heart...", { fill: C.ink, "font-size": 13, "text-anchor": "middle" }, gen);
    TX(645, 250, "60K figures: CXR / CT / MRI / histology / gross", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, gen);
    el("line", { x1: 320, y1: 210, x2: 400, y2: 210, stroke: C.violet, "stroke-width": 2 }, gen);
    const tune = el("g", { opacity: 0 }, g);
    el("rect", { x: 140, y: 310, width: 680, height: 86, rx: 10, fill: "#16301f", stroke: C.green, "stroke-width": 1.5 }, tune);
    TX(480, 340, "end-to-end instruction tuning", { fill: C.green, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, tune);
    TX(480, 366, "vision encoder frozen  |  projection TRAIN  |  LM TRAIN", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, tune);
    TX(480, 388, "60K-IM inlines the citances into the prompt (best variant)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, tune);
    const res = el("g", { opacity: 0 }, g);
    TX(480, 448, "Result: an image describer becomes an open-ended assistant", { fill: C.blue, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, res);
    TX(480, 474, "chat score 36.1 (LLaVA) -> 50.2 (60K-IM), GPT-4 judged", { fill: C.ink, "font-size": 14, "text-anchor": "middle" }, res);
    return {
      update: function (t) {
        feed.setAttribute("opacity", seg(t, 0.05, 0.25));
        gen.setAttribute("opacity", seg(t, 0.25, 0.5));
        tune.setAttribute("opacity", seg(t, 0.55, 0.75));
        res.setAttribute("opacity", seg(t, 0.78, 0.95));
      }
    };
  }  // scene 5: ablation - what actually matters (Table 4b averages)
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 122, "Ablation: the curriculum + the dialogues do the work", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 150, "average accuracy over VQA-RAD / SLAKE / PathVQA (%)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const data = [
      { label: "LLaVA", v: 35.23, c: C.dim },
      { label: "+10K", v: 39.08, c: C.blue },
      { label: "+60K", v: 40.72, c: C.blue },
      { label: "+60K-IM", v: 41.22, c: C.blue },
      { label: "+fine-tune", v: 73.90, c: C.green },
      { label: "BioMedCLIP", v: 75.40, c: C.green }
    ];
    const base = 430, maxH = 210, maxV = 80;
    const bars = [];
    data.forEach(function (d, i) {
      const x = 130 + i * 125;
      const h = d.v / maxV * maxH;
      const r = el("rect", { x: x, y: base, width: 86, height: 0, rx: 4, fill: d.c }, g);
      const vt = TX(x + 43, base - 8, String(d.v), { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g);
      TX(x + 43, base + 22, d.label, { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
      bars.push({ r: r, vt: vt, h: h });
    });
    el("line", { x1: 110, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    const note = el("g", { opacity: 0 }, g);
    TX(480, 480, "no dialogues: stuck near general LLaVA (~35-41); dialogues + fine-tuning: ~74-75", { fill: C.amber, "font-size": 14, "text-anchor": "middle" }, note);
    return {
      update: function (t) {
        bars.forEach(function (b, i) {
          const p = seg(t, 0.08 + i * 0.09, 0.3 + i * 0.09);
          b.r.setAttribute("height", b.h * p);
          b.r.setAttribute("y", base - b.h * p);
          b.vt.setAttribute("y", base - b.h * p - 8);
          b.vt.setAttribute("opacity", p);
        });
        note.setAttribute("opacity", seg(t, 0.75, 0.95));
      }
    };
  }

  // scene 6: headline result - beats supervised VQA baselines, in under 15 hours
  function scene6(root) {
    const g = el("g", {}, root);
    TX(480, 118, "Headline: biomedical VQA state of the art - trained in one day", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(480, 146, "open-ended accuracy (%) after fine-tuning: LLaVA vs LLaVA-Med (Table 4a)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const groups = [
      { name: "VQA-RAD", a: 50.00, b: 61.52 },
      { name: "SLAKE", a: 78.18, b: 83.08 },
      { name: "PathVQA", a: 7.74, b: 37.95 }
    ];
    const base = 400, maxH = 200, maxV = 100;
    const bars = [];
    groups.forEach(function (gr, i) {
      const cx = 240 + i * 240;
      [["a", gr.a, C.dim, -34], ["b", gr.b, C.green, 34]].forEach(function (pair, j) {
        const h = pair[1] / maxV * maxH;
        const r = el("rect", { x: cx + pair[3] - 28, y: base, width: 56, height: 0, rx: 4, fill: pair[2] }, g);
        const vt = TX(cx + pair[3], base - 8, pair[1].toFixed(2), { fill: pair[2] === C.dim ? C.dim : C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 }, g);
        bars.push({ r: r, vt: vt, h: h, d: i * 0.12 + j * 0.05 });
      });
      TX(cx, base + 24, gr.name, { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    });
    el("line", { x1: 110, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    const leg = el("g", { opacity: 0 }, g);
    el("rect", { x: 300, y: 440, width: 14, height: 14, rx: 3, fill: C.dim }, leg);
    TX(322, 452, "LLaVA (general)", { fill: C.dim, "font-size": 13 }, leg);
    el("rect", { x: 480, y: 440, width: 14, height: 14, rx: 3, fill: C.green }, leg);
    TX(502, 452, "LLaVA-Med (biomedicine)", { fill: C.green, "font-size": 13 }, leg);
    const fin = el("g", { opacity: 0 }, g);
    el("rect", { x: 170, y: 466, width: 620, height: 26, rx: 6, fill: "#16301f", stroke: C.green, "stroke-width": 1 }, fin);
    TX(480, 484, "entire curriculum: < 15 hours on 8x A100s - a domain assistant in one day", { fill: C.green, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, fin);
    return {
      update: function (t) {
        bars.forEach(function (b) {
          const p = seg(t, 0.06 + b.d, 0.3 + b.d);
          b.r.setAttribute("height", b.h * p);
          b.r.setAttribute("y", base - b.h * p);
          b.vt.setAttribute("y", base - b.h * p - 8);
          b.vt.setAttribute("opacity", p);
        });
        leg.setAttribute("opacity", seg(t, 0.55, 0.75));
        fin.setAttribute("opacity", seg(t, 0.75, 0.95));
      }
    };
  }

  const STEPS = [
    { build: scene1, footer: "General VLMs talk like laypeople on biomedical images; biomedical VQA was closed-set only.", caption: "The problem: no open-ended biomedical image assistant." },
    { build: scene2, footer: "PMC-15M already pairs 15M figure-caption pairs from PubMed Central articles.", caption: "Free domain supervision already exists in the literature." },
    { build: scene3, footer: "Stage 1: encoder + LM frozen, only the projection learns on 600K caption pairs.", caption: "Concept alignment without touching pretrained knowledge." },
    { build: scene4, footer: "Stage 2: GPT-4 writes 60K dialogues from text; projection + LM are tuned.", caption: "Synthetic consultations teach the model to converse." },
    { build: scene5, footer: "Ablation: dialogues + fine-tuning lift the average from 35.2 to 75.4.", caption: "Every piece of the curriculum earns its place (Table 4b)." },
    { build: scene6, footer: "Fine-tuned LLaVA-Med beats supervised baselines on all three VQA sets.", caption: "Headline result: state of the art, trained in under 15 hours." }
  ];

  /* ---------- mount ---------- */
  function mount(host) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    host.appendChild(root);
    var svg = el("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    el("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(40, 54, "LLaVA-Med: A Biomedical Assistant in One Day", { "font-size": 24, "font-weight": 800, fill: C.ink }, svg);
    TX(40, 84, "Li et al. (NeurIPS 2023): freeze the encoder, align concepts, then tune on GPT-4-written dialogues", { "font-size": 15, fill: C.dim }, svg);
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