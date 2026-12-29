/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  // ---- Scene 1: two pipelines for the same job ----
  step("Mask R-CNN finds boxes first, then crops and segments each one; SOLO drops the box stage entirely.", "The box pipeline's job - conditioning masks by location - is taken over by grid cells.", function (g) {
    var top = S('g', {}, g), bot = S('g', {}, g);
    // top row: Mask R-CNN chain
    function box(parent, x, y, w, h, fill, stroke) {
      return S('rect', {x: x, y: y, width: w, height: h, rx: 4, fill: fill, stroke: stroke || C.line, 'stroke-width': 1.5}, parent);
    }
    var t1 = box(top, 70, 150, 120, 84, '#3a4552');
    TX(top, 130, 252, 'image', {fill: C.sub, 'font-size': 14, 'text-anchor': 'middle'});
    arrow(top, 195, 192, 255, 192, C.sub);
    TX(top, 225, 182, 'RPN', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    var t2 = box(top, 260, 150, 120, 84, '#465362');
    S('rect', {x: 285, y: 170, width: 40, height: 30, fill: 'none', stroke: C.red, 'stroke-width': 2}, top);
    S('rect', {x: 330, y: 178, width: 30, height: 24, fill: 'none', stroke: C.blue, 'stroke-width': 2}, top);
    arrow(top, 385, 192, 445, 192, C.sub);
    TX(top, 415, 182, 'crop', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    var t3 = box(top, 450, 158, 70, 68, '#2b3644');
    TX(top, 485, 244, 'RoIAlign', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    arrow(top, 525, 192, 585, 192, C.sub);
    var t4 = box(top, 590, 158, 70, 68, '#3a2b33');
    S('path', {d: 'M 605 205 q 10 -22 22 -14 q 14 8 18 20 q -18 8 -40 -6 z', fill: C.red, opacity: 0.85}, top);
    TX(top, 625, 244, 'FCN mask', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    TX(top, 700, 197, '35.7 AP', {fill: C.ink, 'font-size': 16});
    TX(top, 700, 218, '11.1 FPS', {fill: C.sub, 'font-size': 13});
    TX(top, 70, 130, 'Mask R-CNN (two-stage)', {fill: C.red, 'font-size': 16, 'font-weight': 'bold'});
    // bottom row: SOLO
    var b1 = box(bot, 70, 330, 120, 84, '#3a4552');
    TX(bot, 130, 432, 'image', {fill: C.sub, 'font-size': 14, 'text-anchor': 'middle'});
    arrow(bot, 195, 372, 255, 372, C.teal);
    TX(bot, 225, 362, 'FPN', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    // grid cube S=4
    var gx = 260, gy = 330, gw = 170, gh = 84;
    box(bot, gx, gy, gw, gh, '#22303c', C.teal);
    for (var i = 1; i < 4; i++) {
      S('line', {x1: gx + i * gw / 4, y1: gy, x2: gx + i * gw / 4, y2: gy + gh, stroke: C.teal, 'stroke-width': 0.7, opacity: 0.55}, bot);
      S('line', {x1: gx, y1: gy + i * gh / 4, x2: gx + gw, y2: gy + i * gh / 4, stroke: C.teal, 'stroke-width': 0.7, opacity: 0.55}, bot);
    }
    S('ellipse', {cx: gx + 60, cy: gy + 40, rx: 16, ry: 11, fill: C.red, opacity: 0.9}, bot);
    S('ellipse', {cx: gx + 122, cy: gy + 56, rx: 13, ry: 9, fill: C.blue, opacity: 0.9}, bot);
    TX(bot, gx + gw / 2, gy + gh + 20, 'S x S grid: cell of the center owns the mask', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    arrow(bot, 435, 372, 495, 372, C.teal);
    TX(bot, 465, 362, 'k = i S + j', {fill: C.sub, 'font-size': 12, 'text-anchor': 'middle'});
    var b2 = box(bot, 500, 338, 90, 68, '#1e3a34', C.teal);
    S('ellipse', {cx: 545, cy: 372, rx: 26, ry: 17, fill: C.red, opacity: 0.8}, bot);
    TX(bot, 545, 424, 'channel k mask', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    TX(bot, 640, 377, '37.8 AP', {fill: C.teal, 'font-size': 17, 'font-weight': 'bold'});
    TX(bot, 640, 398, '10.4 FPS', {fill: C.sub, 'font-size': 13});
    TX(bot, 70, 310, 'SOLO (one-stage, no boxes)', {fill: C.teal, 'font-size': 16, 'font-weight': 'bold'});
    TX(bot, 700, 440, 'no RPN, no anchors,', {fill: C.dim, 'font-size': 12});
    TX(bot, 700, 456, 'no RoIAlign', {fill: C.dim, 'font-size': 12});
    var st = [top, bot];
    return { update: function (t) {
      for (var i = 0; i < st.length; i++) st[i].setAttribute('opacity', ease(clamp(t * 2.4 - i * 0.9, 0, 1)));
    } };
  });
  // ---- Scene 2: CoordConv mask branch ----
  step("The mask branch gets two extra input channels - normalized x and y coordinates - so convolutions know where they sit.", "CoordConv lifts mask AP from 32.2 to 35.8: one channel pair is already enough.", function (g) {
    var inp = S('g', {}, g), mid = S('g', {}, g), out = S('g', {}, g);
    function slab(parent, x, y, w, h, fill, stroke) {
      S('rect', {x: x, y: y, width: w, height: h, rx: 3, fill: fill, stroke: stroke || C.line, 'stroke-width': 1.5}, parent);
    }
    // input stack
    slab(inp, 90, 170, 130, 150, '#2b3644');
    TX(inp, 155, 250, 'FPN features', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    TX(inp, 155, 268, 'H x W x 256', {fill: C.dim, 'font-size': 12, 'text-anchor': 'middle'});
    slab(inp, 235, 170, 40, 150, '#173d34', C.teal);
    TX(inp, 255, 158, 'x', {fill: C.teal, 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 'bold'});
    slab(inp, 285, 170, 40, 150, '#173d34', C.blue);
    TX(inp, 305, 158, 'y', {fill: C.blue, 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 'bold'});
    TX(inp, 280, 345, 'coords in [-1, 1]', {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
    TX(inp, 280, 363, 'H x W x (256+2)', {fill: C.dim, 'font-size': 12, 'text-anchor': 'middle'});
    // conv stack
    arrow(mid, 340, 245, 420, 245, C.sub);
    for (var i = 0; i < 4; i++) slab(mid, 425 + i * 26, 190, 16, 110, '#33404e');
    TX(mid, 477, 175, '7 conv blocks', {fill: C.sub, 'font-size': 14, 'text-anchor': 'middle'});
    TX(mid, 477, 320, 'stride 2 between blocks', {fill: C.dim, 'font-size': 12, 'text-anchor': 'middle'});
    arrow(mid, 535, 245, 610, 245, C.sub);
    TX(mid, 572, 233, 'upsample x2', {fill: C.dim, 'font-size': 11, 'text-anchor': 'middle'});
    // output cube S^2 channels
    slab(out, 615, 160, 150, 170, '#22303c', C.teal);
    for (var r = 1; r < 4; r++) {
      S('line', {x1: 615, y1: 160 + r * 42.5, x2: 765, y2: 160 + r * 42.5, stroke: C.teal, 'stroke-width': 0.6, opacity: 0.5}, out);
      S('line', {x1: 615 + r * 37.5, y1: 160, x2: 615 + r * 37.5, y2: 330, stroke: C.teal, 'stroke-width': 0.6, opacity: 0.5}, out);
    }
    TX(out, 690, 352, '2H x 2W x S^2 channels', {fill: C.ink, 'font-size': 14, 'text-anchor': 'middle'});
    TX(out, 690, 372, 'channel k = i S + j -> mask of cell (i, j)', {fill: C.sub, 'font-size': 12, 'text-anchor': 'middle'});
    var ab = [];
    ab.push(TX(inp, 90, 420, 'no coordinates:', {fill: C.dim, 'font-size': 14}));
    ab.push(TX(inp, 240, 420, '32.2 AP', {fill: C.red, 'font-size': 15, 'font-weight': 'bold'}));
    ab.push(TX(inp, 330, 420, 'with CoordConv:', {fill: C.dim, 'font-size': 14}));
    ab.push(TX(inp, 480, 420, '35.8 AP', {fill: C.teal, 'font-size': 15, 'font-weight': 'bold'}));
    var st = [inp, mid, out];
    return { update: function (t) {
      for (var i = 0; i < st.length; i++) st[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.45, 0, 1)));
      for (var j = 0; j < ab.length; j++) ab[j].setAttribute('opacity', ease(clamp(t * 3.2 - 1.6, 0, 1)));
    } };
  });
  // ---- Scene 3: label assignment by center location ----
  step("A grid cell is positive when it falls inside the mask's center region - no IoU matching, no anchors.", "The region is (cx, cy, epsilon w, epsilon h) with epsilon = 0.2: about 3 positive cells per instance on COCO.", function (g) {
    var grid = S('g', {}, g), obj = S('g', {}, g), pos = S('g', {}, g);
    var x0 = 150, y0 = 130, cw = 60, ch = 60, cols = 6, rows = 4;
    for (var r = 0; r <= rows; r++) S('line', {x1: x0, y1: y0 + r * ch, x2: x0 + cols * cw, y2: y0 + r * ch, stroke: C.line, 'stroke-width': 1}, grid);
    for (var c = 0; c <= cols; c++) S('line', {x1: x0 + c * cw, y1: y0, x2: x0 + c * cw, y2: y0 + rows * ch, stroke: C.line, 'stroke-width': 1}, grid);
    // object: bbox center at the corner shared by cells (2,1),(3,1),(2,2),(3,2)
    var cx = x0 + 3 * cw, cy = y0 + 2 * ch, ow = 2.6 * cw, oh = 1.8 * ch;
    S('rect', {x: cx - ow / 2, y: cy - oh / 2, width: ow, height: oh, fill: '#3a4552', stroke: C.ink, 'stroke-width': 1.5, rx: 3}, obj);
    S('ellipse', {cx: cx, cy: cy, rx: 30, ry: 18, fill: C.blue, opacity: 0.8}, obj);
    S('circle', {cx: cx, cy: cy, r: 4, fill: C.orange}, obj);
    TX(obj, cx + 12, cy - 22, 'center', {fill: C.orange, 'font-size': 12});
    // epsilon center region drawn as the dashed box around the center
    var ew = 2.0 * cw, eh = 2.0 * ch;
    S('rect', {x: cx - ew / 2, y: cy - eh / 2, width: ew, height: eh, fill: 'none', stroke: C.orange, 'stroke-width': 2, 'stroke-dasharray': '5 4'}, obj);
    TX(obj, cx, cy - eh / 2 - 8, '(cx, cy, ew, eh) center region', {fill: C.orange, 'font-size': 12, 'text-anchor': 'middle'});
    // positive cells: the four cells fully inside the center region
    var pcells = [[2, 1], [3, 1], [2, 2], [3, 2]];
    for (var p = 0; p < pcells.length; p++) {
      S('rect', {x: x0 + pcells[p][0] * cw, y: y0 + pcells[p][1] * ch, width: cw, height: ch, fill: C.teal, opacity: 0.3}, pos);
      S('rect', {x: x0 + pcells[p][0] * cw, y: y0 + pcells[p][1] * ch, width: cw, height: ch, fill: 'none', stroke: C.teal, 'stroke-width': 2}, pos);
    }
    TX(grid, x0 + cols * cw + 24, y0 + 30, 'cell (i, j)', {fill: C.sub, 'font-size': 13});
    TX(grid, x0 + cols * cw + 24, y0 + 48, 'k = i S + j', {fill: C.dim, 'font-size': 12});
    var notes = [];
    notes.push(TX(g, 150, 415, 'cells inside the center region are positive; each owns a category + mask channel', {fill: C.ink, 'font-size': 15}));
    notes.push(TX(g, 150, 440, 'epsilon = 0.2 sets the region size  |  on average ~3 positive cells per instance', {fill: C.sub, 'font-size': 13}));
    var st = [grid, obj, pos];
    return { update: function (t) {
      for (var i = 0; i < st.length; i++) st[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.45, 0, 1)));
      for (var j = 0; j < notes.length; j++) notes[j].setAttribute('opacity', ease(clamp(t * 2.6 - 0.9, 0, 1)));
    } };
  });
  // ---- Scene 4: losses ----
  step("Categories get focal loss; the positive mask channels get Dice loss, weighted three times more.", "Dice beats BCE and focal by 4-6 AP because S^2 channels are almost all background.", function (g) {
    var cards = S('g', {}, g), bars = [], vals = [];
    function card(x, title, body, color) {
      S('rect', {x: x, y: 120, width: 300, height: 110, rx: 6, fill: '#1a222c', stroke: color, 'stroke-width': 1.5}, cards);
      TX(cards, x + 150, 150, title, {fill: color, 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 'bold'});
      TX(cards, x + 150, 180, body, {fill: C.ink, 'font-size': 14, 'text-anchor': 'middle'});
    }
    card(110, 'Category branch', 'focal loss over S x S x C', C.blue);
    card(550, 'Mask branch (positive cells only)', 'Dice loss  =  1 - D(p, q)', C.teal);
    TX(g, 480, 180, '+', {fill: C.sub, 'font-size': 26, 'text-anchor': 'middle'});
    var tot = TX(g, 480, 270, 'L  =  L_cate  +  3 * L_mask', {fill: C.ink, 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 'bold'});
    TX(g, 480, 296, 'lambda = 3: masks get more weight (Table 1 setting)', {fill: C.dim, 'font-size': 12, 'text-anchor': 'middle'});
    // horizontal bars: mask loss ablation (Table 4 AP)
    var data = [['BCE', 30.0, C.red], ['Focal loss', 31.6, C.orange], ['Dice loss', 35.8, C.teal]];
    TX(g, 150, 345, 'mask loss ablation (COCO AP):', {fill: C.sub, 'font-size': 14});
    for (var i = 0; i < data.length; i++) {
      TX(g, 150, 375 + i * 34, data[i][0], {fill: C.ink, 'font-size': 14});
      bars.push(S('rect', {x: 280, y: 362 + i * 34, width: 0, height: 20, rx: 3, fill: data[i][2], opacity: 0.85}, g));
      vals.push(TX(g, 0, 377 + i * 34, data[i][1].toFixed(1), {fill: C.ink, 'font-size': 13}));
    }
    return { update: function (t) {
      cards.setAttribute('opacity', ease(clamp(t * 2.6, 0, 1)));
      tot.setAttribute('opacity', ease(clamp(t * 2.6 - 0.4, 0, 1)));
      for (var i = 0; i < bars.length; i++) {
        var gr = ease(clamp(t * 2.2 - i * 0.18, 0, 1));
        var w = (data[i][1] - 25) * 14 * gr;
        bars[i].setAttribute('width', w);
        vals[i].setAttribute('x', 288 + w);
        vals[i].setAttribute('opacity', ease(clamp(t * 2.6 - i * 0.18 - 0.5, 0, 1)));
      }
    } };
  });
  // ---- Scene 5: per-level grids + Table 2 ----
  step("Grid counts follow object size across FPN levels: dense grids for small objects, coarse grids for large ones.", "Table 2: any single grid stalls near 29 AP; the pyramid [40, 36, 24, 16, 12] reaches 35.8.", function (g) {
    var levels = S('g', {}, g), chart = [], vals = [], note = [];
    var names = ['P2', 'P3', 'P4', 'P5', 'P6'], gs = [40, 36, 24, 16, 12];
    TX(g, 130, 130, 'per-level grids', {fill: C.ink, 'font-size': 16, 'font-weight': 'bold'});
    for (var i = 0; i < 5; i++) {
      var w = 170 - i * 26;
      S('rect', {x: 130, y: 150 + i * 52, width: w, height: 34, rx: 3, fill: C.teal, opacity: 0.25 + i * 0.1}, levels);
      TX(levels, 140, 172 + i * 52, names[i], {fill: C.ink, 'font-size': 14});
      TX(levels, 145 + w, 172 + i * 52, 'S = ' + gs[i], {fill: C.teal, 'font-size': 14});
    }
    TX(levels, 130, 435, 'small objects -> fine levels, dense grids', {fill: C.dim, 'font-size': 12});
    // right: Table 2 bars
    TX(g, 470, 130, 'COCO mask AP (Table 2)', {fill: C.ink, 'font-size': 16, 'font-weight': 'bold'});
    var data = [['S=12', 27.2, C.dim], ['S=24', 29.0, C.dim], ['S=36', 28.6, C.dim], ['Pyramid', 35.8, C.teal]];
    var base = 420;
    for (var j = 0; j < data.length; j++) {
      var x = 490 + j * 95;
      chart.push(S('rect', {x: x, y: base, width: 60, height: 0, rx: 3, fill: data[j][2], opacity: 0.85}, g));
      TX(g, x + 30, base + 22, data[j][0], {fill: C.sub, 'font-size': 13, 'text-anchor': 'middle'});
      vals.push(TX(g, x + 30, 0, data[j][1].toFixed(1), {fill: C.ink, 'font-size': 14, 'text-anchor': 'middle'}));
    }
    note.push(TX(g, 470, 468, 'single grids plateau; per-level grids jump +6.8 AP', {fill: C.sub, 'font-size': 13}));
    return { update: function (t) {
      levels.setAttribute('opacity', ease(clamp(t * 2.4, 0, 1)));
      for (var j = 0; j < chart.length; j++) {
        var gr = ease(clamp(t * 2.4 - j * 0.15 - 0.3, 0, 1));
        var h = (data[j][1] - 20) * 7.5 * gr;
        chart[j].setAttribute('y', base - h);
        chart[j].setAttribute('height', h);
        vals[j].setAttribute('y', base - h - 8);
        vals[j].setAttribute('opacity', gr);
      }
      for (var k = 0; k < note.length; k++) note[k].setAttribute('opacity', ease(clamp(t * 3.2 - 2, 0, 1)));
    } };
  });
  // ---- Scene 6: headline results (Table 1) ----
  step("On COCO test-dev, SOLO matches two-stage Mask R-CNN, beats every one-stage rival, and D-SOLO pushes to 40.5 AP.", "One stage, no boxes: 37.8 AP at 10.4 FPS with R101, or 22.5 FPS at 512 px.", function (g) {
    var bars = [], vals = [], names = [], ctr = null;
    var data = [
      ['YOLACT', 31.2, C.dim], ['Mask R-CNN', 35.7, C.dim], ['TensorMask', 37.1, C.dim],
      ['SOLO', 37.8, C.teal], ['D-SOLO', 38.4, C.teal], ['D-SOLO DCN', 40.5, C.orange]
    ];
    var base = 372;
    TX(g, 90, 130, 'COCO test-dev mask AP (Table 1)', {fill: C.ink, 'font-size': 16, 'font-weight': 'bold'});
    for (var i = 0; i < data.length; i++) {
      var x = 100 + i * 128;
      bars.push(S('rect', {x: x, y: base, width: 76, height: 0, rx: 3, fill: data[i][2], opacity: 0.9}, g));
      names.push(TX(g, x + 38, base + 20, data[i][0], {fill: C.sub, 'font-size': 12, 'text-anchor': 'middle'}));
      vals.push(TX(g, x + 38, 0, data[i][1].toFixed(1), {fill: C.ink, 'font-size': 15, 'text-anchor': 'middle', 'font-weight': 'bold'}));
    }
    ctr = makeCounters(g, [
      {x: 160, c: C.teal, label: 'SOLO R101-FPN'},
      {x: 480, c: C.orange, label: 'D-SOLO + DCN-101'},
      {x: 800, c: C.blue, label: 'FPS (R101, V100)'}
    ]);
    ctr.set(['37.8', '40.5', '10.4']);
    return { update: function (t) {
      for (var i = 0; i < bars.length; i++) {
        var gr = ease(clamp(t * 2.4 - i * 0.12 - 0.2, 0, 1));
        var h = (data[i][1] - 25) * 8.5 * gr;
        bars[i].setAttribute('y', base - h);
        bars[i].setAttribute('height', h);
        vals[i].setAttribute('y', base - h - 8);
        vals[i].setAttribute('opacity', gr);
      }
      ctr.hide(ease(clamp(t * 2.6 - 1.2, 0, 1)));
    } };
  });
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SOLO: masks from grid locations", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "The cell owning an object's center predicts its category and mask - no boxes, no RoI ops.",
      { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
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