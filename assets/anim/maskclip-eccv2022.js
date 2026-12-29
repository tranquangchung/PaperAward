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

  // ---- Scene 1: frozen CLIP already aligns words to regions ----
  step("CLIP's attention pooling already knows which patch matches which word - the weights just get pooled away",
    "CLIP (400M image-text pairs) knows vocabulary; the dense task is locked inside its attention", function (g) {
      TX(g, 60, 130, "Image + prompt ensemble", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 150, width: 240, height: 150, rx: 8, fill: C.blue, opacity: 0.35 }, img);
      S("rect", { x: 60, y: 240, width: 240, height: 60, rx: 8, fill: C.grey }, img);
      TX(img, 180, 200, "sky region", { "text-anchor": "middle", fill: C.blue, "font-size": 13 });
      TX(img, 180, 275, "road region", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var pr = S("g", { opacity: 0 }, g);
      TX(pr, 60, 336, '"a photo of a sky"', { fill: C.blue, "font-size": 15, "font-weight": 700 });
      TX(pr, 60, 360, '"a photo of a road"', { fill: C.orange, "font-size": 15, "font-weight": 700 });

      var attn = S("g", { opacity: 0 }, g);
      TX(attn, 360, 130, "Attention pooling (Eq. 3)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        var sky = r < 2 ? 0.75 : 0.2;
        S("rect", { x: 360 + c * 30, y: 150 + r * 30, width: 26, height: 26, rx: 4, fill: C.purple, opacity: sky * 0.8 }, attn);
        S("rect", { x: 460 + c * 30, y: 150 + r * 30, width: 26, height: 26, rx: 4, fill: C.orange, opacity: (1 - sky) * 0.8 }, attn);
      }
      TX(attn, 395, 265, '"sky" weights', { "text-anchor": "middle", fill: C.purple, "font-size": 12 });
      TX(attn, 495, 265, '"road" weights', { "text-anchor": "middle", fill: C.orange, "font-size": 12 });
      S("line", { x1: 310, y1: 215, x2: 355, y2: 215, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, attn);

      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 600, y: 150, width: 300, height: 120, rx: 10, fill: C.bg, stroke: C.line }, out);
      TX(out, 620, 180, "One global score per prompt:", { fill: C.sub, "font-size": 14 });
      TX(out, 620, 210, "sim(I, sky) = 0.81   sim(I, road) = 0.19", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(out, 620, 240, "patch identity is averaged away", { fill: C.dim, "font-size": 14 });
      S("line", { x1: 540, y1: 210, x2: 595, y2: 210, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, out);

      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 396, width: 840, height: 60, rx: 10, fill: C.bg, stroke: C.teal }, foot);
      TX(foot, 80, 420, "The per-patch weights ARE a segmentation - but classification pooling throws them away.", { fill: C.teal, "font-size": 15, "font-weight": 700 }, foot);
      TX(foot, 80, 444, "MaskCLIP keeps them: two tiny edits to AttnPool turn CLIP into a dense segmenter.", { "font-size": 14 }, foot);
      return {
        update: function (t) {
          img.setAttribute("opacity", ease(t * 4));
          pr.setAttribute("opacity", ease(t * 3 - 0.6));
          attn.setAttribute("opacity", ease(t * 3 - 1.2));
          out.setAttribute("opacity", ease(t * 3 - 1.7));
          foot.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  // ---- Scene 2: fine-tuning fails on unseen classes ----
  step("Fine-tuning CLIP for segmentation destroys the vocabulary: unseen-class mIoU collapses to 3.7",
    "The failure mode that motivates MaskCLIP: dense fine-tuning overfits seen classes, CLIP alignment dies", function (g) {
      TX(g, 60, 130, "Set up DeepLabv2 + ResNet-101, initialize from CLIP, fine-tune on VOC seen classes", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var base = 380, maxH = 180;
      S("line", { x1: 140, y1: base, x2: 500, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var vals = [3.7, 47.8], cols = [C.red, C.teal], labs = ["unseen mIoU", "seen mIoU"], bars = [];
      for (var k = 0; k < 2; k++) {
        var h = vals[k] / 50 * maxH;
        bars.push({
          rect: S("rect", { x: 180 + k * 170, y: base, width: 90, height: 0, rx: 5, fill: cols[k] }, g),
          h: h,
          lab: TX(g, 225 + k * 170, base - 10, vals[k].toFixed(1), { "text-anchor": "middle", fill: cols[k], "font-size": 20, "font-weight": 800, opacity: 0 }),
          who: TX(g, 225 + k * 170, base + 28, labs[k], { "text-anchor": "middle", fill: C.sub, "font-size": 14 })
        });
      }
      TX(g, 320, 160, "Fine-tuned CLIP, VOC 2012", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });

      var why = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 140, width: 360, height: 200, rx: 10, fill: C.bg, stroke: C.line }, why);
      TX(why, 560, 172, "Why it breaks:", { fill: C.ink, "font-size": 15, "font-weight": 700 }, why);
      TX(why, 560, 200, "Gradient steps chase the 20 seen classes;", {}, why);
      TX(why, 560, 222, "the text-image alignment that carries", {}, why);
      TX(why, 560, 244, "all vocabulary knowledge decays away.", {}, why);
      TX(why, 560, 276, "Result: 3.7 mIoU on the 5-15 classes", { fill: C.red, "font-size": 14, "font-weight": 700 }, why);
      TX(why, 560, 298, "the model never saw - worse than random-ish.", { fill: C.red, "font-size": 14 }, why);
      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 430, width: 840, height: 48, rx: 8, fill: C.bg, stroke: C.red }, foot);
      TX(foot, 80, 458, "Zero-shot CLIP gets 35.6 on the same unseen classes without any training - fine-tuning made it 10x WORSE.", { fill: C.red }, foot);
      return {
        update: function (t) {
          for (var k = 0; k < 2; k++) {
            var b = bars[k], bo = ease(t * 3 - 1.2 - k * 0.5);
            b.rect.setAttribute("height", b.h * bo);
            b.rect.setAttribute("y", base - b.h * bo);
            b.lab.setAttribute("opacity", bo);
            b.lab.setAttribute("y", base - b.h * bo - 10);
          }
          why.setAttribute("opacity", ease(t * 2.5 - 1.5));
          foot.setAttribute("opacity", ease(t * 2.5 - 1.8));
        }
      };
    });

  // ---- Scene 3: the two edits ----
  step("Two edits: drop the query/key embeddings, treat value + linear as 1x1 convs - attention pooling becomes a dense reader",
    "MaskCLIP: same frozen CLIP weights, zero training - the edit works for ViT and ResNet variants", function (g) {
      var top = S("g", { opacity: 0 }, g);
      TX(top, 60, 128, "BEFORE - AttnPool (Eq. 3): one score per image", { fill: C.dim, "font-size": 14, "font-weight": 700 }, top);
      TX(top, 60, 156, "sim = softmax(E_q * E_k^T / sqrt(d)) * E_v  -> pooled over patches", { fill: C.sub, "font-size": 15 }, top);
      var e1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 180, width: 400, height: 52, rx: 8, fill: C.bg, stroke: C.red }, e1);
      TX(e1, 80, 202, "EDIT 1: drop query/key embeddings", { fill: C.red, "font-size": 15, "font-weight": 700 }, e1);
      TX(e1, 80, 222, "softmax now runs over the vocabulary axis, per patch", { fill: C.sub, "font-size": 13 }, e1);
      var e2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 490, y: 180, width: 410, height: 52, rx: 8, fill: C.bg, stroke: C.teal }, e2);
      TX(e2, 510, 202, "EDIT 2: value + linear -> 1x1 convs", { fill: C.teal, "font-size": 15, "font-weight": 700 }, e2);
      TX(e2, 510, 222, "each patch keeps its own mask vector, no pooling", { fill: C.sub, "font-size": 13 }, e2);

      var grid = S("g", { opacity: 0 }, g);
      TX(grid, 60, 286, "Patch features", { fill: C.dim, "font-size": 13 });
      var pat = [[0.8, 0.8, 0.2], [0.8, 0.7, 0.2], [0.3, 0.2, 0.9], [0.2, 0.2, 0.9]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 60 + i * 56, y: 300, width: 48, height: 48, rx: 6, fill: C.grey }, grid);
        TX(grid, 84 + i * 56, 330, "p" + (i + 1), { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      }
      S("line", { x1: 300, y1: 324, x2: 360, y2: 324, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arrT)" }, grid);
      TX(grid, 330, 310, "MaskCLIP", { "text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700 }, grid);
      var mask = S("g", { opacity: 0 }, g);
      for (var j = 0; j < 4; j++) {
        var p = pat[j];
        S("rect", { x: 380 + j * 56, y: 300, width: 48 * p[0], height: 48, rx: 4, fill: C.purple, opacity: 0.85 }, mask);
        S("rect", { x: 380 + j * 56 + 48 * p[0] + 3, y: 300, width: 48 * p[2], height: 48, rx: 4, fill: C.blue, opacity: 0.85 }, mask);
      }
      TX(mask, 440, 372, "sky (purple) vs road (blue) per patch", { "text-anchor": "middle", fill: C.sub, "font-size": 13 }, mask);

      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 400, width: 840, height: 74, rx: 10, fill: C.bg, stroke: C.teal }, foot);
      TX(foot, 80, 426, "Any class name in the frozen text encoder becomes a mask channel: sky, road, dog, chair...", { fill: C.teal, "font-size": 15, "font-weight": 700 }, foot);
      TX(foot, 80, 452, "85 prompt templates average the scores; ViT-16 uses the same trick on class tokens.", { "font-size": 14 }, foot);
      return {
        update: function (t) {
          top.setAttribute("opacity", ease(t * 4));
          e1.setAttribute("opacity", ease(t * 3 - 0.8));
          e2.setAttribute("opacity", ease(t * 3 - 1.2));
          grid.setAttribute("opacity", ease(t * 3 - 1.6));
          mask.setAttribute("opacity", ease(t * 3 - 2.0));
          foot.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  // ---- Scene 4: free masks + training-free sharpeners ----
  step("Free masks sharpen with two training-free tricks: Key Smoothing averages neighboring keys, Prompt Denoising filters low-confidence prompts",
    "Annotation-free PASCAL Context mIoU: ResNet50 8.3 -> 21.8,  ViT-16 9.0 -> 25.5 - still zero training", function (g) {
      var ks = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 122, width: 420, height: 118, rx: 10, fill: C.bg, stroke: C.blue }, ks);
      TX(ks, 80, 150, "Key Smoothing (Eq. 5)", { fill: C.blue, "font-size": 15, "font-weight": 700 }, ks);
      TX(ks, 80, 176, "Each patch key <- its own key + neighbors within", {}, ks);
      TX(ks, 80, 196, "a distance window; noisy key spikes get averaged.", {}, ks);
      TX(ks, 80, 226, "k_i'  <-  mean( k_j  :  |p_i - p_j| <= r )", { fill: C.blue, "font-size": 14 }, ks);

      var pd = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 122, width: 400, height: 118, rx: 10, fill: C.bg, stroke: C.purple }, pd);
      TX(pd, 520, 150, "Prompt Denoising", { fill: C.purple, "font-size": 15, "font-weight": 700 }, pd);
      TX(pd, 520, 176, "Score each prompt template; keep only those", {}, pd);
      TX(pd, 520, 196, "above the median (tau = 0.5), then average.", {}, pd);
      TX(pd, 520, 224, "85 templates -> noisy few are discarded", { fill: C.purple, "font-size": 13 }, pd);

      var base = 430, maxH = 150;
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var groups = [
        { x: 130, name: "Context, ResNet50", vals: [8.3, 12.8, 21.8], labs: ["raw", "+KS", "+KS+PD"] },
        { x: 530, name: "Context, ViT-16", vals: [9.0, 14.6, 25.5], labs: ["raw", "+KS", "+KS+PD"] }
      ];
      var all = [];
      for (var s2 = 0; s2 < 2; s2++) {
        TX(g, groups[s2].x + 130, 290, groups[s2].name, { "text-anchor": "middle", fill: C.ink, "font-size": 14, "font-weight": 700 });
        for (var i3 = 0; i3 < 3; i3++) {
          var v = groups[s2].vals[i3], h2 = v / 30 * maxH;
          all.push({
            rect: S("rect", { x: groups[s2].x + i3 * 95, y: base, width: 62, height: 0, rx: 4, fill: i3 === 2 ? C.teal : C.grey }, g),
            h: h2,
            lab: TX(g, groups[s2].x + 31 + i3 * 95, base - 8, v.toFixed(1), { "text-anchor": "middle", fill: i3 === 2 ? C.teal : C.sub, "font-size": 14, "font-weight": 700, opacity: 0 }),
            who: TX(g, groups[s2].x + 31 + i3 * 95, base + 22, groups[s2].labs[i3], { "text-anchor": "middle", fill: C.dim, "font-size": 12 })
          });
        }
      }
      return {
        update: function (t) {
          ks.setAttribute("opacity", ease(t * 4 - 0.4));
          pd.setAttribute("opacity", ease(t * 4 - 0.8));
          for (var n = 0; n < all.length; n++) {
            var b = all[n], bo = ease(t * 3 - 1.2 - n * 0.15);
            b.rect.setAttribute("height", b.h * bo);
            b.rect.setAttribute("y", base - b.h * bo);
            b.lab.setAttribute("opacity", bo);
            b.lab.setAttribute("y", base - b.h * bo - 8);
          }
        }
      };
    });

  // ---- Scene 5: MaskCLIP+ pipeline ----
  step("MaskCLIP+ spends labels only where they matter: annotation-free masks bootstrap guided learning and self-training",
    "PASCAL VOC unseen-class mIoU: 35.6 -> 72.8 -> 86.1 - hIoU 87.4 rivals a fully-supervised 88.2", function (g) {
      var stages = [
        { x: 60, w: 250, name: "1. Annotation-free", sub: "MaskCLIP masks, zero labels", val: "35.6", col: C.grey },
        { x: 360, w: 250, name: "2. Guided learning", sub: "CLIP-guided loss for first ~1/10", val: "72.8", col: C.blue },
        { x: 660, w: 250, name: "3. Self-training", sub: "pseudo-labels from own masks", val: "86.1", col: C.teal }
      ];
      var cards = [];
      for (var i = 0; i < 3; i++) {
        var st = stages[i];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: st.x, y: 130, width: st.w, height: 150, rx: 10, fill: C.bg, stroke: st.col, "stroke-width": 1.5 }, grp);
        TX(grp, st.x + st.w / 2, 165, st.name, { "text-anchor": "middle", fill: st.col, "font-size": 16, "font-weight": 700 }, grp);
        TX(grp, st.x + st.w / 2, 196, st.sub, { "text-anchor": "middle", fill: C.sub, "font-size": 13 }, grp);
        TX(grp, st.x + st.w / 2, 250, st.val, { "text-anchor": "middle", fill: C.ink, "font-size": 26, "font-weight": 800 }, grp);
        cards.push(grp);
        if (i < 2) S("line", { x1: st.x + st.w + 4, y1: 205, x2: st.x + st.w + 46, y2: 205, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, g);
      }
      TX(g, 60, 115, "PASCAL VOC 2012, unseen classes, mIoU (train on 15k COCO-style, 20 classes unseen)", { fill: C.ink, "font-size": 15, "font-weight": 700 });

      var why = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 310, width: 840, height: 100, rx: 10, fill: C.bg, stroke: C.line }, why);
      TX(why, 80, 340, "Why the plateau? Dense fine-tuning overfits the seen classes fast.", { fill: C.ink, "font-size": 14, "font-weight": 700 }, why);
      TX(why, 80, 364, "MaskCLIP+ runs guided learning only for the first ~1/10 of the schedule -", {}, why);
      TX(why, 80, 386, "longer guidance keeps CLIP's open vocabulary from leaking away.", {}, why);
      TX(why, 80, 408, "Then plain self-training on its own high-confidence pseudo-labels.", { fill: C.teal }, why);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) cards[i].setAttribute("opacity", ease(t * 3 - 0.6 - i * 0.9));
          why.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  // ---- Scene 6: headline results ----
  step("Zero-shot segmentation on PASCAL VOC unseen classes: 86.1 mIoU - within 2 points of the fully-supervised 88.2",
    "Table 2: MaskCLIP+ needs no segmentation training; hIoU 87.4 vs 88.2 - free dense labels from CLIP", function (g) {
      var rows = [
        ["ZS3Net + ST (train, no labels)", 21.2, C.grey],
        ["CaGNet + ST (train, no labels)", 30.3, C.grey],
        ["CLIP STRICT (no training)", 35.6, C.blue],
        ["MaskCLIP+ (no seg training)", 86.1, C.teal],
        ["Fully supervised DeepLabV3", 88.2, C.orange]
      ];
      var x0 = 340, maxW = 520, y0 = 130, rh = 48;
      var bs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh;
        TX(g, 60, y + 22, rows[i][0], { fill: C.sub, "font-size": 15 });
        var w = rows[i][1] / 100 * maxW;
        bs.push({
          rect: S("rect", { x: x0, y: y + 4, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g),
          w: w,
          lab: TX(g, x0 + 12, y + 23, "", { fill: C.bg, "font-size": 15, "font-weight": 700, opacity: 0 }),
          end: TX(g, x0 + 12, y + 23, rows[i][1].toFixed(1), { fill: rows[i][2], "font-size": 15, "font-weight": 700, opacity: 0 })
        });
      }
      S("line", { x1: x0, y1: y0 - 8, x2: x0, y2: y0 + rows.length * rh, stroke: C.line, "stroke-width": 1.5 }, g);
      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 440, width: 840, height: 42, rx: 8, fill: C.bg, stroke: C.teal }, foot);
      TX(foot, 80, 466, "Same axis: hIoU - MaskCLIP+ 87.4 vs fully-supervised 88.2. 20 unseen classes, no masks for them.", { fill: C.teal }, foot);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var o = ease(t * 4 - i * 0.45);
            var b = bs[i];
            b.rect.setAttribute("width", b.w * o);
            b.end.setAttribute("x", x0 + b.w * o + 10);
            b.end.setAttribute("opacity", o);
          }
          foot.setAttribute("opacity", ease(t * 2.5 - 1.5));
        }
      };
    });

  function mount(el) {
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
    TX(svg, 40, 54, "MaskCLIP: Extract Free Dense Labels from CLIP", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two edits to attention pooling turn frozen CLIP into a dense segmenter. ECCV 2022 (oral) - arXiv 2112.01071", { "font-size": 17, fill: C.sub });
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