/* BLIP-2 (ICML 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/blip2-icml2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* ---------- scene 1: two frozen giants, one gap ---------- */
  step("A huge vision encoder and a huge language model are already trained. Wiring them together naively leaves a modality gap; fine-tuning both costs billions of updates and can wreck their features. BLIP-2 freezes both and trains only a small bridge.",
    "Both giants frozen: the gap between them is the problem",
    function (g) {
      panel(g, 40, 110, 880, 250, "Two giants, one gap", C.blue);
      box(g, 90, 180, 210, 70, "image encoder", C.dim, 15);
      TX(g, 195, 232, "ViT-g, 1B - frozen", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      box(g, 660, 180, 210, 70, "LLM", C.dim, 15);
      TX(g, 765, 232, "OPT-6.7B / FlanT5-XXL - frozen", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 300, 215, 420, 215);
      arrow(g, 540, 215, 660, 215);
      var qm = TX(g, 480, 235, "?", { "font-size": 46, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 275, "modality gap", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      var l1 = TX(g, 40, 400, "Fine-tune both? billions of pairs x 7B+ weights - costly, risks wrecking", { "font-size": 15, fill: C.sub });
      var l2 = TX(g, 40, 424, "pre-trained features. Keep them frozen; train a small bridge instead.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          qm.setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(t * 6)));
          l1.setAttribute("opacity", ease(clamp(t * 2 - 0.4, 0, 1)));
          l2.setAttribute("opacity", ease(clamp(t * 2 - 0.7, 0, 1)));
        }
      };
    });

  /* ---------- scene 2: the Q-Former bridge ---------- */
  step("The Q-Former is one small BERT-like transformer, 188M parameters: 32 learnable query vectors attend to the frozen image encoder via cross-attention. Three self-attention masks give it three jobs - ITC aligns queries with text, ITG generates captions, ITM matches image-text pairs.",
    "32 queries x 768-d: the only trainable part, 188M params",
    function (g) {
      panel(g, 40, 110, 880, 300, "Q-Former: the trainable bridge", C.teal);
      box(g, 70, 160, 170, 56, "image encoder", C.dim, 14);
      TX(g, 155, 236, "frozen ViT-g", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 240, 188, 288, 188);
      box(g, 288, 160, 150, 56, "cross-attn", C.blue, 14);
      box(g, 560, 160, 150, 56, "text tokens", C.sub, 14);
      arrow(g, 560, 188, 512, 188);
      var chips = [], i;
      for (i = 0; i < 10; i++) {
        chips.push(S("rect", { x: 250 + i * 30, y: 262, width: 24, height: 30, rx: 5,
          fill: C.teal, opacity: 0.15 }, g));
      }
      arrow(g, 362, 216, 362, 258, C.teal);
      TX(g, 560, 282, "32 queries x 768-d (learnable)", { "font-size": 14, fill: C.teal });
      var masks = [
        { x: 90, name: "ITC", desc: "unimodal masks: align", c: C.teal },
        { x: 370, name: "ITG", desc: "causal mask: generate", c: C.orange },
        { x: 650, name: "ITM", desc: "bi-directional: match", c: C.purple }
      ];
      var mEls = [];
      for (i = 0; i < 3; i++) {
        var m = masks[i], gg = S("g", { opacity: 0 }, g);
        box(gg, m.x, 330, 230, 44, m.name + ": " + m.desc, m.c, 14);
        mEls.push(gg);
      }
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) {
            chips[i].setAttribute("opacity", 0.15 + 0.75 * ease(clamp(t * 2.2 - i * 0.08, 0, 1)));
          }
          for (var j = 0; j < mEls.length; j++) {
            mEls[j].setAttribute("opacity", ease(clamp(t * 2.2 - 1.0 - j * 0.25, 0, 1)));
          }
        }
      };
    });

  /* ---------- scene 3: stage 2, soft visual prompts ---------- */
  step("Stage two bootstraps from frozen LLMs. One fully-connected layer maps the 32 query vectors into the LLM's word-embedding space, so the image arrives as soft visual prompts. OPT generates the whole caption; FlanT5 reads prompts plus a prefix and writes the suffix.",
    "Images enter the LLM as 32 soft prompts through one FC layer",
    function (g) {
      panel(g, 40, 110, 880, 260, "Stage 2: prompts feed a frozen LLM", C.orange);
      var nodes = [
        { x: 70, w: 150, s: "Q-Former out", c: C.teal },
        { x: 260, w: 110, s: "FC layer", c: C.orange },
        { x: 410, w: 130, s: "soft prompts", c: C.orange },
        { x: 580, w: 130, s: "frozen LLM", c: C.blue },
        { x: 750, w: 120, s: "caption", c: C.ink }
      ];
      var es = [], i;
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        es.push(box(g, n.x, 180, n.w, 56, n.s, n.c, 14));
        if (i < nodes.length - 1) arrow(g, n.x + n.w, 208, nodes[i + 1].x, 208);
      }
      var l1 = TX(g, 70, 300, "OPT (decoder): prompts + text go in, the model generates the whole caption.", { "font-size": 15, fill: C.sub });
      var l2 = TX(g, 70, 326, "FlanT5 (enc-dec): encoder reads prompts + caption prefix, decoder writes suffix.", { "font-size": 15, fill: C.sub });
      var l3 = TX(g, 70, 352, "Retrieval skips the LLM entirely - the stage-one model is finetuned instead.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < es.length; i++) {
            var on = ease(clamp(t * 2.4 - i * 0.3, 0, 1));
            es[i].setAttribute("stroke-width", 1.8 + 1.6 * on);
          }
          l1.setAttribute("opacity", ease(clamp(t * 2 - 0.5, 0, 1)));
          l2.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
          l3.setAttribute("opacity", ease(clamp(t * 2 - 1.1, 0, 1)));
        }
      };
    });
  /* ---------- scene 4: cheap pre-training ---------- */
  step("Pre-training is cheap because only 188M weights update. Corpus: 129M image-text pairs, cleaned by CapFilt - 10 synthetic captions per web image, ranked by CLIP similarity, top two kept. Stage one: 250k steps, under 6 days. Stage two: 80k steps, under 3 days. One 16x A100-40G machine.",
    "Under 9 days on one 16x A100 machine: only the bridge learns",
    function (g) {
      panel(g, 40, 110, 880, 250, "Two stages, one small module to train", C.blue);
      var lines = [
        "Corpus: 129M image-text pairs (CapFilt: 10 synthetic captions/image, keep top 2)",
        "Stage 1: 250k steps - ITC + ITG + ITM on the Q-Former alone, under 6 days",
        "Stage 2: 80k steps - soft prompts into frozen OPT or FlanT5, under 3 days",
        "Better frozen backbones? Swap them and retrain only the 188M bridge."
      ];
      var els = [], i;
      for (i = 0; i < lines.length; i++) {
        els.push(TX(g, 70, 185 + i * 42, lines[i], { "font-size": 15, fill: i === 3 ? C.teal : C.sub }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "image-text pairs" },
        { x: 480, c: C.blue, label: "steps: 250k then 80k" },
        { x: 760, c: C.teal, label: "trainable params" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", ease(clamp(t * 2.2 - i * 0.18, 0, 1)));
          }
          if (t > 0.65) { ctr.hide(1); ctr.set(["129M", "330k", "188M"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 5: zero-shot VQAv2 bars ---------- */
  step("On zero-shot VQAv2 test-dev, BLIP-2 beats Flamingo80B by 8.7 points with 54x fewer trainable parameters: 65.0 versus 56.3. The decoder-LLM variant (ViT-g + FlanT5-XXL, 108M trainable) tops every model in the table without ever seeing VQA training data.",
    "Zero-shot VQAv2: 65.0 with 188M trainable vs 56.3 with 10.2B",
    function (g) {
      panel(g, 40, 110, 880, 300, "Zero-shot VQAv2 test-dev (%)", C.teal);
      var bars = [
        { x: 110, v: 49.2, name: "Flamingo3B", tp: "1.4B trainable", c: C.dim },
        { x: 300, v: 51.8, name: "Flamingo9B", tp: "1.8B trainable", c: C.dim },
        { x: 490, v: 56.3, name: "Flamingo80B", tp: "10.2B trainable", c: C.blue },
        { x: 680, v: 65.0, name: "BLIP-2", tp: "188M trainable", c: C.teal }
      ];
      var base = 360, maxh = 170, maxv = 70, rects = [], vals = [], i;
      for (i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.x, y: base, width: 110, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g));
        vals.push(TX(g, b.x + 55, base - 12, "", { "font-size": 18, "font-weight": 800,
          fill: b.c, "text-anchor": "middle", opacity: 0 }));
        TX(g, b.x + 55, 384, b.name, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(g, b.x + 55, 402, b.tp, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: base, x2: 880, y2: base, stroke: C.line }, g);
      var note = TX(g, 70, 168, "+8.7 over Flamingo80B with 54x fewer trainable params", { "font-size": 15, fill: C.teal });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var h = bars[i].v / maxv * maxh * ease(clamp(t * 1.8 - i * 0.12, 0, 1));
            rects[i].setAttribute("y", base - h);
            rects[i].setAttribute("height", h);
            vals[i].setAttribute("y", base - h - 10);
            vals[i].textContent = bars[i].v.toFixed(1);
            vals[i].setAttribute("opacity", clamp(t * 1.8 - i * 0.12 - 0.3, 0, 1));
          }
          note.setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)));
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("One small bridge, three frozen components: 65.0 zero-shot VQAv2, state-of-the-art NoCaps captioning (121.6 CIDEr), and top Flickr retrieval - all with 188M trainable parameters. The same recipe keeps working as better frozen encoders and LLMs appear.",
    "BLIP-2: 188M trainable params rival 10B-parameter models",
    function (g) {
      panel(g, 40, 110, 880, 240, "Headline results", C.teal);
      var lines = [
        "Zero-shot instruction following with no task training (visual chat, storytelling)",
        "SOTA NoCaps captioning: 121.6 CIDEr with zero-shot transfer (Table 1)",
        "Retrieval: I2T R@1 rises to 85.4 on COCO when ITG joins ITC + ITM",
        "The bridge is swappable: better frozen backbones upgrade BLIP-2 for free."
      ];
      var els = [], i;
      for (i = 0; i < lines.length; i++) {
        els.push(TX(g, 70, 180 + i * 40, lines[i], { "font-size": 15, fill: i === 3 ? C.teal : C.sub }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "zero-shot VQAv2 test-dev" },
        { x: 480, c: C.orange, label: "NoCaps CIDEr (zero-shot)" },
        { x: 760, c: C.blue, label: "fewer trainable params" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.15, 0, 1)));
          }
          if (t > 0.6) { ctr.hide(1); ctr.set(["65.0", "121.6", "54x"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- mount / playback ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "BLIP-2: a tiny bridge between two frozen giants", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "188M trainable params link a frozen image encoder to a frozen LLM", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
