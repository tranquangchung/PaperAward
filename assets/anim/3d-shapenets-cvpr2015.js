/* 3d-shapenets-cvpr2015.js — animation for "3D ShapeNets: A Deep
   Representation for Volumetric Shapes" — Wu, Song, Khosla, Yu, Zhang,
   Tang, Xiao — CVPR 2015.
   6 scenes: problem -> voxelization + ModelNet -> CDBN architecture ->
   training -> completion by Gibbs sampling -> headline results. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  /* small isometric-ish voxel cube grid helper: cells 10px */
  function voxelGrid(g, x0, y0, n, filled, colFn, cell) {
    var cs = cell || 9;
    for (var i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) {
        var f = filled(i, j);
        S("rect", { x: x0 + j * cs, y: y0 + i * cs, width: cs - 1, height: cs - 1,
          fill: f ? colFn(i, j) : "#161d26", stroke: "#222b36", "stroke-width": 0.5 }, g);
      }
    }
  }

  /* ================= Scene 1 — problem ================= */
  step("Step 1: Before 2014, 3D recognition was 2.5D: render or detect 2D views, match them to stored views, and stitch the answers. Works until the camera sees a chair from behind - the back view may not match anything, and occlusion hides whole parts. The paper's move: abandon views entirely. Learn one distribution over complete 3D shapes, so any single view is evidence for the whole object.",
    "Views memorize - a 3D distribution generalizes across occlusion and viewpoint",
    function (g) {
      TX(g, 60, 122, "Why was 3D recognition hard before 2014?", { "font-size": 16, "font-weight": 700, fill: C.ink });
      /* left card: view-based */
      S("rect", { x: 40, y: 138, width: 430, height: 176, fill: "#1a1418", stroke: C.red, rx: 8 }, g);
      TX(g, 56, 162, "VIEW-BASED 2.5D PIPELINE", { "font-size": 12, "font-weight": 700, fill: C.red });
      var views = ["front", "side", "back"];
      for (var i = 0; i < views.length; i++) {
        var sx = 56 + i * 132;
        S("rect", { x: sx, y: 176, width: 116, height: 34, rx: 5, fill: "#241d22", stroke: C.red, "stroke-opacity": 0.5 }, g);
        TX(g, sx + 58, 197, views[i] + " view", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
        if (i < 2) arrowHead(sx + 124, 193, "r", C.sub, g);
      }
      TX(g, 56, 236, "match views to stored templates", { "font-size": 11.5, fill: C.ink });
      TX(g, 56, 256, "occlusion + unseen angles break matching", { "font-size": 11.5, fill: C.ink });
      TX(g, 56, 276, "\"a chair from behind looks like a shelf\"", { "font-size": 11.5, fill: C.sub, "font-style": "italic" });
      TX(g, 56, 300, "no single representation of the object itself", { "font-size": 11.5, fill: C.sub });
      /* right card: ShapeNets */
      S("rect", { x: 490, y: 138, width: 430, height: 176, fill: "#12241f", stroke: C.teal, rx: 8 }, g);
      TX(g, 506, 162, "3D SHAPENETS", { "font-size": 12, "font-weight": 700, fill: C.teal });
      S("rect", { x: 506, y: 176, width: 118, height: 34, rx: 5, fill: "#12312a", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 565, 197, "any view", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      arrowHead(632, 193, "r", C.teal, g);
      S("rect", { x: 638, y: 176, width: 130, height: 34, rx: 5, fill: "#12312a", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 703, 197, "3D voxel dist.", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      arrowHead(776, 193, "r", C.teal, g);
      S("rect", { x: 782, y: 176, width: 122, height: 34, rx: 5, fill: "#12312a", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 843, 197, "label + full", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 506, 236, "one distribution over complete shapes", { "font-size": 11.5, fill: C.ink });
      TX(g, 506, 256, "recognition, completion, view planning in one model", { "font-size": 11.5, fill: C.ink });
      TX(g, 506, 276, "the first deep model of 3D shape", { "font-size": 11.5, fill: C.teal, "font-style": "italic" });
      TX(g, 506, 300, "trained on 151,128 CAD models the authors built", { "font-size": 11.5, fill: C.sub });
      strip(g, 344, "Key idea: treat a 3D shape like an image - a grid of binary occupancy variables with a probability on top", C.orange);
      strip(g, 388, "ModelNet: 660 categories, 151,128 models, 22x larger than the 6,670-model Princeton benchmark", C.teal);
    });

  /* ================= Scene 2 — voxelization + ModelNet ================= */
  step("Step 2: Every CAD mesh becomes a binary voxel grid: 1 inside the surface, 0 outside. A 24x24x24 grid plus 3 padding cells in each direction gives 30x30x30 to reduce convolution border artifacts, and each shape carries a one-of-K category label. ModelNet feeds this: 100 models per category over 660 SUN categories, collected from 3D Warehouse, Yobi3D (261 sites) and the Shape Benchmark, cleaned with Mechanical Turk and manual checks.",
    "Shape = binary 3D grid + one-of-K label; ModelNet supplies 151,128 of them",
    function (g) {
      TX(g, 60, 118, "From CAD mesh to binary voxel grid (Figure 1 left)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* mesh card */
      S("rect", { x: 46, y: 136, width: 250, height: 160, rx: 8, fill: "#171d26", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 62, 158, "CAD MESH", { "font-size": 11.5, "font-weight": 700, fill: C.blue });
      /* simple chair silhouette from voxels, 12x12 */
      voxelGrid(g, 70, 168, 12, function (i, j) {
        var seat = (i === 6 && j >= 2 && j <= 9);
        var back = (j === 2 && i <= 5);
        var leg = (i === 9 && (j === 2 || j === 9)) || (i === 10 && (j === 2 || j === 9));
        return seat || back || leg;
      }, function () { return C.orange; }, 11);
      TX(g, 62, 318, "100 models x 12 rotations (30 deg each)", { "font-size": 10.5, fill: C.sub });
      arrowHead(326, 216, "r", C.teal, g);
      /* volume card */
      S("rect", { x: 356, y: 136, width: 250, height: 160, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 372, 158, "VOXELIZE 24^3 + PAD -> 30^3", { "font-size": 11.5, "font-weight": 700, fill: C.teal });
      voxelGrid(g, 380, 168, 12, function (i, j) {
        return (i >= 2 && i <= 9 && j >= 2 && j <= 3) || (i === 2 && j >= 4 && j <= 9) || (i === 9 && j === 9) || (i === 2 && j === 9);
      }, function () { return C.teal; }, 11);
      TX(g, 500, 250, "x = 1 inside", { "font-size": 11, fill: C.ink });
      TX(g, 500, 266, "x = 0 empty", { "font-size": 11, fill: C.ink });
      TX(g, 500, 282, "one-of-K label y", { "font-size": 11, fill: C.ink });
      TX(g, 372, 318, "3D convolution needs volume symmetry", { "font-size": 10.5, fill: C.sub });
      /* DBN input hint */
      arrowHead(616, 216, "r", C.purple, g);
      S("rect", { x: 626, y: 176, width: 100, height: 80, rx: 8, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.6 }, g);
      TX(g, 676, 208, "CDBN", { "font-size": 13, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 676, 226, "stacked", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, 676, 242, "layers", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* ModelNet card */
      S("rect", { x: 750, y: 136, width: 170, height: 160, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 766, 158, "MODELNET (NEW)", { "font-size": 11.5, "font-weight": 700, fill: C.orange });
      TX(g, 766, 182, "660 categories", { "font-size": 11.5, fill: C.ink });
      TX(g, 766, 200, "151,128 models", { "font-size": 11.5, fill: C.ink });
      TX(g, 766, 218, "22x PSB size", { "font-size": 11.5, fill: C.ink });
      TX(g, 766, 240, "3D Warehouse,", { "font-size": 10.5, fill: C.sub });
      TX(g, 766, 254, "Yobi3D (261 sites),", { "font-size": 10.5, fill: C.sub });
      TX(g, 766, 268, "Shape Benchmark", { "font-size": 10.5, fill: C.sub });
      TX(g, 766, 286, "MTurk + manual", { "font-size": 10.5, fill: C.sub });
      strip(g, 344, "SUN categories with >= 20 instances kept; queries to Yobi3D; every model re-rendered and hand-checked", C.orange);
      strip(g, 388, "Same grid as an image, one dimension deeper - that is why 2D CNN machinery transfers", C.teal);
    });

  /* ================= Scene 3 — CDBN architecture ================= */
  step("Step 3: The Convolutional Deep Belief Network (Figure 2a). Three convolutional RBM layers - 48 filters of size 6 stride 2, then 160 filters of size 5 stride 2, then 512 filters of size 4 - feed a 1200-unit fully connected RBM and a 4000-unit top layer that also holds the 40 label units, duplicated 10 times. There is no pooling anywhere: pooling would break reconstruction. Filter visualizations (Figure 2b) show surfaces at L1, parts at L2-L3, whole objects higher up.",
    "48 -> 160 -> 512 conv layers, then 1200 + 4000 units; no pooling so shape stays reconstructable",
    function (g) {
      TX(g, 60, 118, "Convolutional DBN: five layers, no pooling (Figure 2a)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var layers = [
        { t: "INPUT", s: "30x30x30 voxels + label", c: C.blue, w: 96 },
        { t: "L1 conv", s: "48 filters 6x6x6 stride 2", c: C.teal, w: 104 },
        { t: "L2 conv", s: "160 filters 5x5x5 stride 2", c: C.teal, w: 118 },
        { t: "L3 conv", s: "512 filters 4x4x4", c: C.teal, w: 104 },
        { t: "L4 RBM", s: "1200 hidden units", c: C.purple, w: 96 },
        { t: "L5 top", s: "4000 units + 40 labels", c: C.orange, w: 118 }
      ];
      var x = 46, yb = 150;
      for (var i = 0; i < layers.length; i++) {
        var L = layers[i];
        S("rect", { x: x, y: yb, width: L.w, height: 84, rx: 7, fill: "#171d26", stroke: L.c, "stroke-width": 1.5 }, g);
        TX(g, x + L.w / 2, yb + 22, L.t, { "font-size": 12, "font-weight": 700, fill: L.c, "text-anchor": "middle" });
        var words = L.s.split(" ");
        TX(g, x + L.w / 2, yb + 44, words.slice(0, 2).join(" "), { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + L.w / 2, yb + 58, words.slice(2).join(" "), { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
        if (i < layers.length - 1) arrowHead(x + L.w + 9, yb + 42, "r", C.sub, g);
        x += L.w + 18;
      }
      TX(g, 60, 266, "layer energy (Eq. 1):", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(g, 280, 266, "E(v,h) = -sum_f sum_j ( h_j^f (W^f * v)_j + c^f h_j^f ) - sum_l b_l v_l", { "font-size": 12, fill: C.teal });
      TX(g, 60, 292, "shared filter weights per channel, a bias per hidden channel (c^f), and a bias per visible voxel (b_l) that helps reconstruction", { "font-size": 11.5, fill: C.sub });
      S("rect", { x: 40, y: 310, width: 430, height: 60, rx: 7, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 56, 332, "WHY NO POOLING?", { "font-size": 11.5, "font-weight": 700, fill: C.teal });
      TX(g, 56, 352, "pooling buys invariance but destroys the spatial", { "font-size": 11, fill: C.ink });
      TX(g, 56, 366, "detail needed to reconstruct - recognition wants it, completion needs it", { "font-size": 11, fill: C.ink });
      S("rect", { x: 490, y: 310, width: 430, height: 60, rx: 7, fill: "#1c1726", stroke: C.purple, "stroke-opacity": 0.6 }, g);
      TX(g, 506, 332, "TOP LAYER IS BIDIRECTIONAL", { "font-size": 11.5, "font-weight": 700, fill: C.purple });
      TX(g, 506, 352, "an associative memory: labels and shapes bind, so the", { "font-size": 11, fill: C.ink });
      TX(g, 506, 366, "same model recognizes (label from shape) and generates (shape from label)", { "font-size": 11, fill: C.ink });
      strip(g, 388, "Learned filters (Fig 2b): surfaces and corners at L1, object parts at L2-L3, whole objects at L4-L5", C.orange);
    });
  /* ================= Scene 4 — training ================= */
  step("Step 4: Training is layer-wise, like Hinton's DBNs. Each layer is an RBM trained with Contrastive Divergence to reconstruct the layer below; the top label layer uses the more careful Fast Persistent CD. Three practical tricks: first-layer gradients use only receptive fields that contain part of the shape (empty space dominates and carries no signal), the first layer gets sparsity regularization, and label units are duplicated 10 times so 40 categories are not drowned by 4000 feature units. Fine-tuning ties weights and runs wake-sleep: a wake pass propagates data up, a sleep pass runs the top-down generative chain.",
    "CD per layer, FPCD on top; non-empty fields, sparsity, labels x10, then wake-sleep",
    function (g) {
      TX(g, 60, 118, "Layer-wise training with three fixes (Section 3.2)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* pipeline of RBMs */
      var stages = ["L1 conv RBM", "L2 conv RBM", "L3 conv RBM", "L4 RBM", "L5 top RBM"];
      for (var i = 0; i < stages.length; i++) {
        var sx = 46 + i * 176;
        S("rect", { x: sx, y: 140, width: 150, height: 36, rx: 6, fill: "#171d26", stroke: i === 4 ? C.orange : C.teal, "stroke-width": 1.4 }, g);
        TX(g, sx + 75, 163, stages[i], { "font-size": 12, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
        if (i < 4) arrowHead(sx + 162, 158, "r", C.sub, g);
      }
      TX(g, 46, 198, "Contrastive Divergence (CD) on L1-L4", { "font-size": 11.5, fill: C.teal });
      TX(g, 754, 198, "Fast Persistent CD", { "font-size": 11.5, fill: C.orange });
      /* three fix cards */
      var fixes = [
        { t: "NON-EMPTY FIELDS ONLY", c: C.red, lines: ["first-layer error is gathered", "only where a receptive field", "hits part of the shape"] },
        { t: "SPARSITY", c: C.blue, lines: ["L1 hidden activations kept", "near a small constant; a", "sparser code learns parts"] },
        { t: "LABELS x10", c: C.purple, lines: ["40 label units duplicated", "10 times in L5 so the", "category is not drowned"] }
      ];
      for (var f = 0; f < 3; f++) {
        var fx = 46 + f * 300;
        S("rect", { x: fx, y: 218, width: 280, height: 96, rx: 7, fill: "#171d26", stroke: fixes[f].c, "stroke-opacity": 0.7 }, g);
        TX(g, fx + 14, 240, fixes[f].t, { "font-size": 11.5, "font-weight": 700, fill: fixes[f].c });
        TX(g, fx + 14, 262, fixes[f].lines[0], { "font-size": 11, fill: C.ink });
        TX(g, fx + 14, 278, fixes[f].lines[1], { "font-size": 11, fill: C.ink });
        TX(g, fx + 14, 294, fixes[f].lines[2], { "font-size": 11, fill: C.ink });
      }
      /* wake-sleep */
      S("rect", { x: 46, y: 330, width: 874, height: 52, rx: 7, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.7 }, g);
      TX(g, 62, 352, "FINE-TUNING (WAKE-SLEEP, TIED WEIGHTS)", { "font-size": 11.5, "font-weight": 700, fill: C.teal });
      TX(g, 62, 372, "wake pass: data up the stack -> positive phase.   sleep pass: sample down from the top -> negative phase.   ~2 days total on one CPU + one K40c GPU.", { "font-size": 11, fill: C.ink });
      strip(g, 396, "each layer learns to reconstruct the one below - the classic greedy RBM stack, now in 3D", C.orange);
    });

  /* ================= Scene 5 — completion by Gibbs sampling ================= */
  step("Step 5: Recognition and completion are the same operation (Figure 5). A depth map becomes voxels with three labels: free space in front of the visible surface, surface voxels on it, occluded voxels hidden behind. Free and surface cells are clamped to the observation; occluded cells are missing data. Gibbs sampling alternates: sample a label bottom-up, sample voxels top-down, clamp again - 50 iterations. Run many particles in parallel for diverse completions, and read off the majority-vote category.",
    "Clamp what the camera sees, sample what it cannot: 50 Gibbs iterations fill the rest",
    function (g) {
      TX(g, 60, 118, "From one depth map to a full shape (Figure 5, Section 4.2)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* input: depth map card */
      S("rect", { x: 46, y: 136, width: 200, height: 190, rx: 8, fill: "#171d26", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 60, 158, "DEPTH MAP", { "font-size": 11.5, "font-weight": 700, fill: C.blue });
      voxelGrid(g, 66, 170, 10, function (i, j) {
        return (i >= 2 && i <= 7 && j >= 2 && j <= 7) || (i >= 8 && (j === 2 || j === 7));
      }, function () { return C.red; }, 13);
      TX(g, 60, 312, "one 2.5D observation", { "font-size": 10.5, fill: C.sub });
      arrowHead(254, 226, "r", C.teal, g);
      /* voxelization legend */
      S("rect", { x: 264, y: 136, width: 220, height: 190, rx: 8, fill: "#171d26", stroke: C.line }, g);
      TX(g, 278, 158, "VOXEL STATES", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      var st = [
        { c: "#e8ecf1", t: "free space (in front)" },
        { c: C.red, t: "surface (observed)" },
        { c: C.blue, t: "occluded (hidden)" }
      ];
      for (var s = 0; s < st.length; s++) {
        S("rect", { x: 280, y: 172 + s * 30, width: 16, height: 16, rx: 3, fill: st[s].c }, g);
        TX(g, 306, 185 + s * 30, st[s].t, { "font-size": 11.5, fill: C.ink });
      }
      TX(g, 278, 274, "free + surface: clamp", { "font-size": 11, fill: C.teal });
      TX(g, 278, 290, "occluded: missing data,", { "font-size": 11, fill: C.sub });
      TX(g, 278, 304, "to be sampled", { "font-size": 11, fill: C.sub });
      arrowHead(492, 226, "r", C.purple, g);
      /* gibbs loop card */
      S("rect", { x: 502, y: 136, width: 200, height: 190, rx: 8, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 516, 158, "GIBBS SAMPLING", { "font-size": 11.5, "font-weight": 700, fill: C.purple });
      TX(g, 516, 182, "1. sample label (up)", { "font-size": 11, fill: C.ink });
      TX(g, 516, 200, "2. sample voxels (down)", { "font-size": 11, fill: C.ink });
      TX(g, 516, 218, "3. clamp observed cells", { "font-size": 11, fill: C.ink });
      TX(g, 516, 236, "repeat: 50 iterations", { "font-size": 11, fill: C.purple, "font-weight": 700 });
      TX(g, 516, 262, "many particles in parallel", { "font-size": 11, fill: C.sub });
      TX(g, 516, 278, "-> diverse completions", { "font-size": 11, fill: C.sub });
      arrowHead(710, 226, "r", C.orange, g);
      /* output card */
      S("rect", { x: 720, y: 136, width: 200, height: 190, rx: 8, fill: "#221d16", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 734, 158, "OUTPUT", { "font-size": 11.5, "font-weight": 700, fill: C.orange });
      TX(g, 734, 184, "majority-vote label:", { "font-size": 11, fill: C.ink });
      TX(g, 734, 202, "\"it is a chair!\"", { "font-size": 12.5, fill: C.orange, "font-weight": 700, "font-style": "italic" });
      TX(g, 734, 228, "completed volume:", { "font-size": 11, fill: C.ink });
      voxelGrid(g, 736, 238, 6, function (i, j) {
        return (i === 2 && j >= 1 && j <= 4) || (i >= 3 && i <= 4 && j === 1) || (i >= 3 && i <= 4 && j === 4);
      }, function (i, j) { return j === 1 ? C.orange : C.teal; }, 11);
      TX(g, 816, 262, "observed", { "font-size": 10.5, fill: C.orange });
      TX(g, 816, 278, "sampled-in", { "font-size": 10.5, fill: C.teal });
      strip(g, 344, "occluded voxels get sampled from p(x_u | x_o): the model's 3D prior fills what the camera cannot see", C.orange);
      strip(g, 388, "same machinery, three jobs: recognize, complete, and (Section 4.3) pick the next camera view", C.teal);
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: Headline numbers. On the NYU depth benchmark (Table 2, accuracy), ShapeNets beat the depth-only pipeline [29] (0.437 vs 0.376), and discriminative fine-tuning of the same model jumps to 0.579 - ahead of [29]'s RGB (0.334) and RGBD (0.448) systems, and far past ICP at 0.471. On ModelNet classification (Table 1) the generative model reaches 83.54 vs 79.79 for the best 2.5D descriptor. For next-best-view planning, mutual information picks 0.80 of candidates vs 0.78 max-visibility and 0.69 furthest-away (Table 3).",
    "NYU: 0.437 -> 0.579 fine-tuned, beating RGB 0.334 / RGBD 0.448; ModelNet: 83.54 vs 79.79",
    function (g) {
      TX(g, 60, 118, "Accuracy on NYU RGB-D test split (Table 2, 'all' column)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "[29] depth only", v: 0.376, c: C.grey },
        { n: "nearest neighbor", v: 0.374, c: C.grey },
        { n: "ICP", v: 0.471, c: C.grey },
        { n: "[29] RGB", v: 0.334, c: C.grey },
        { n: "[29] RGBD", v: 0.448, c: C.grey },
        { n: "ShapeNets", v: 0.437, c: C.teal },
        { n: "ShapeNets fine-tuned", v: 0.579, c: C.orange }
      ];
      var bx = 470, bw = 370, y = 138;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 458, y + 16, r.n, { "font-size": 11.5, fill: r.c, "text-anchor": "end", "font-weight": 600 });
        S("rect", { x: bx, y: y, width: bw, height: 22, fill: "#161d26", rx: 3 }, g);
        S("rect", { x: bx, y: y, width: Math.round(bw * r.v / 0.65), height: 22, fill: r.c, rx: 3, "fill-opacity": 0.85 }, g);
        TX(g, bx + Math.round(bw * r.v / 0.65) + 8, y + 16, r.v.toFixed(3), { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
        y += 30;
      }
      TX(g, bx + bw / 2, y + 4, "classification accuracy", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      /* side stats */
      S("rect", { x: 46, y: 138, width: 224, height: 100, rx: 7, fill: "#12241f", stroke: C.teal, "stroke-opacity": 0.7 }, g);
      TX(g, 60, 160, "MODELNET CLASS. (TAB. 1)", { "font-size": 11, "font-weight": 700, fill: C.teal });
      TX(g, 60, 182, "ShapeNets  83.54", { "font-size": 11.5, fill: C.ink });
      TX(g, 60, 200, "best 2.5D (SPH) 79.79", { "font-size": 11.5, fill: C.sub });
      TX(g, 60, 222, "same weights, generative prior", { "font-size": 10.5, fill: C.sub });
      S("rect", { x: 46, y: 250, width: 224, height: 100, rx: 7, fill: "#1c1726", stroke: C.purple, "stroke-opacity": 0.7 }, g);
      TX(g, 60, 272, "NEXT-BEST-VIEW (TAB. 3)", { "font-size": 11, "font-weight": 700, fill: C.purple });
      TX(g, 60, 294, "mutual info   0.80", { "font-size": 11.5, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 312, "max-visibility 0.78", { "font-size": 11.5, fill: C.sub });
      TX(g, 60, 330, "furthest away  0.69", { "font-size": 11.5, fill: C.sub });
      strip(g, 440, "one generative 3D model wins at recognition, completion and view planning - the first deep representation of shape", C.orange);
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "3D ShapeNets: A Deep Representation for Volumetric Shapes", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wu, Song, Khosla, Yu, Zhang, Tang, Xiao — CVPR 2015 — first deep model of 3D shapes on voxel grids", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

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