/* Video-ChatGPT (ACL 2024)
 * — Maaz, Rasheed, Khan & Khan Shahbaz.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/video-chatgpt-acl2024.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ================= Scene 1: the starting point ================= */
  step("LLaVA already chats about images. Can the same recipe chat about video - without retraining the backbones?",
       "Starting point: LLaVA = CLIP visual encoder + Vicuna 7B decoder, fine-tuned on image instruction data.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 300, 350, { title: "A video arrives", tcolor: C.teal });
         var frames = [];
         for (var i = 0; i < 4; i++) {
           frames.push(S("rect", { x: 62 + i * 68, y: 165, width: 60, height: 40, rx: 4,
             fill: "#1b2530", stroke: C.blue, "stroke-width": 1.5 }, p1));
           frames.push(TX(p1, 92 + i * 68, 225, "t" + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
         }
         var bub = S("rect", { x: 60, y: 260, width: 260, height: 54, rx: 12, fill: "#141b23", stroke: C.line }, p1);
         var btxt = TX(p1, 76, 284, "USER: describe this video", { "font-size": 14, fill: C.ink });
         var btxt2 = TX(p1, 76, 303, "in detail. what happens?", { "font-size": 14, fill: C.ink });
         var warn = TX(p1, 60, 360, "video has TIME:", { "font-size": 15, "font-weight": 700, fill: C.orange });
         var warn2 = TX(p1, 60, 384, "events unfold, order", { "font-size": 14, fill: C.sub });
         var warn3 = TX(p1, 60, 406, "matters between frames", { "font-size": 14, fill: C.sub });
         var p2 = panel(gr, 380, 110, 540, 350, { title: "LLaVA - the image-only foundation", tcolor: C.blue });
         var enc = S("rect", { x: 420, y: 170, width: 200, height: 60, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, p2);
         var enct = TX(p2, 520, 196, "CLIP visual encoder", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
         var enct2 = TX(p2, 520, 216, "(one image at a time)", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
         var a0 = sarr(p2, 520, 232, 520, 268, C.blue, 2.5);
         var dec = S("rect", { x: 420, y: 270, width: 200, height: 60, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 2 }, p2);
         var dect = TX(p2, 520, 296, "Vicuna LLM (7B)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
         var dect2 = TX(p2, 520, 316, "frozen", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
         var q = TX(p2, 420, 380, "Both were tuned for still images.", { "font-size": 15 });
         var q2 = TX(p2, 420, 406, "No temporal module exists.", { "font-size": 15 });
         var q3 = TX(p2, 420, 440, "Freeze both. Add video where?", { "font-size": 16, "font-weight": 700, fill: C.orange });
         var all = frames.concat([bub, btxt, btxt2, warn, warn2, warn3, enc, enct, enct2, dec, dect, dect2, q, q2, q3]);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
             }
             a0.grow(clamp((t - 0.4) / 0.3, 0, 1));
           }
         };
       });

  /* ================= Scene 2: encode frames, get grids ================= */
  step("The frozen CLIP ViT-L/14 encoder just looks at each frame like a photo: 14-pixel patches, N tokens per frame.",
       "ViT-L/14: patch size p=14; each frame becomes an h-by-w grid of N = h x w visual tokens.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 420, 350, { title: "Frozen encoder, batch of frames", tcolor: C.teal });
         var strip = [];
         for (var i = 0; i < 5; i++) {
           strip.push(S("rect", { x: 64 + i * 76, y: 160, width: 68, height: 44, rx: 4,
             fill: "#1b2530", stroke: C.blue, "stroke-width": 1.5 }, p1));
         }
         var cap = TX(p1, 64, 226, "T frames, encoded independently", { "font-size": 14, fill: C.sub });
         var a0 = sarr(p1, 210, 240, 210, 268, C.teal, 2.5);
         var grid = [];
         for (var r = 0; r < 3; r++) {
           for (var c = 0; c < 3; c++) {
             grid.push(S("rect", { x: 160 + c * 34, y: 272 + r * 34, width: 30, height: 30, rx: 3,
               fill: "#14202b", stroke: C.teal, "stroke-width": 1 }, p1));
           }
         }
         var gt = TX(p1, 280, 290, "one frame's grid:", { "font-size": 14, fill: C.sub });
         var gt2 = TX(p1, 280, 312, "h rows x w cols", { "font-size": 14 });
         var gt3 = TX(p1, 280, 334, "= N visual tokens", { "font-size": 14 });
         var eq = eqLine(p1, 64, 420, [
           { t: "x" }, { t: "i", m: "sub" }, { t: " in R" }, { t: "T x h x w x D", m: "sup" }
         ], { "font-size": 16, fill: C.ink });
         var p2 = panel(gr, 500, 110, 420, 350, { title: "What time would need", tcolor: C.orange });
         var w1 = TX(p2, 524, 170, "The encoder output is a", { "font-size": 15 });
         var w2 = TX(p2, 524, 194, "4-D stack: frames x", { "font-size": 15 });
         var w3 = TX(p2, 524, 218, "patches x patch size.", { "font-size": 15 });
         var w4 = TX(p2, 524, 262, "Nothing in it mixes", { "font-size": 15, fill: C.orange });
         var w5 = TX(p2, 524, 286, "frames together yet -", { "font-size": 15, fill: C.orange });
         var w6 = TX(p2, 524, 310, "time is still implicit.", { "font-size": 15, fill: C.orange });
         var w7 = TX(p2, 524, 360, "Trick: extract BOTH views", { "font-size": 15, "font-weight": 700, fill: C.ink });
         var w8 = TX(p2, 524, 384, "of this stack by pooling", { "font-size": 15, "font-weight": 700, fill: C.ink });
         var w9 = TX(p2, 524, 408, "along its two axes.", { "font-size": 15, "font-weight": 700, fill: C.ink });
         var all = strip.concat([cap, gt, gt2, gt3, eq, w1, w2, w3, w4, w5, w6, w7, w8, w9]);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
             }
             a0.grow(clamp((t - 0.3) / 0.25, 0, 1));
             for (var j = 0; j < grid.length; j++) {
               grid[j].setAttribute("opacity", clamp((t - 0.45 - j * 0.01) / 0.2, 0, 1));
             }
           }
         };
       });

  /* ================= Scene 3: two pooling directions ================= */
  step("Pool across space and you get a timeline; pool across time and you get a scene. Concatenate both streams.",
       "t_i: frame embeddings averaged over patches (one vector per frame). z_i: averaged over frames (one per patch).",
       function (gr) {
         var grid = [];
         for (var r = 0; r < 3; r++) {
           for (var c = 0; c < 4; c++) {
             grid.push(S("rect", { x: 400 + c * 34, y: 130 + r * 34, width: 30, height: 30, rx: 3,
               fill: "#14202b", stroke: C.dim, "stroke-width": 1 }, gr));
           }
         }
         grid.push(TX(gr, 400, 118, "x_i: T frames x h x w patches", { "font-size": 13, fill: C.sub }));
         var p1 = panel(gr, 40, 270, 420, 190, { title: "Pool over SPACE (within frame)", tcolor: C.teal });
         var t1 = TX(p1, 62, 316, "average the patch tokens", { "font-size": 14, fill: C.sub });
         var t2 = TX(p1, 62, 338, "of each frame:", { "font-size": 14, fill: C.sub });
         var trow = [];
         for (var i = 0; i < 4; i++) {
           trow.push(S("rect", { x: 62 + i * 90, y: 356, width: 76, height: 30, rx: 5,
             fill: "#12251f", stroke: C.teal, "stroke-width": 1.5 }, p1));
           trow.push(TX(p1, 100 + i * 90, 376, "frame " + (i + 1), { "font-size": 12, "text-anchor": "middle", fill: C.ink }));
         }
         var t3 = TX(p1, 62, 416, "t_i : one vector per frame = the TIMELINE", { "font-size": 15, "font-weight": 700, fill: C.teal });
         var p2 = panel(gr, 500, 270, 420, 190, { title: "Pool over TIME (across frames)", tcolor: C.blue });
         var s1 = TX(p2, 522, 316, "average frames at each", { "font-size": 14, fill: C.sub });
         var s2 = TX(p2, 522, 338, "patch position:", { "font-size": 14, fill: C.sub });
         var srow = [];
         for (var j = 0; j < 4; j++) {
           srow.push(S("rect", { x: 522 + j * 90, y: 356, width: 76, height: 30, rx: 5,
             fill: "#121a26", stroke: C.blue, "stroke-width": 1.5 }, p2));
           srow.push(TX(p2, 560 + j * 90, 376, "patch " + (j + 1), { "font-size": 12, "text-anchor": "middle", fill: C.ink }));
         }
         var s3 = TX(p2, 522, 416, "z_i : one vector per patch = the SCENE", { "font-size": 15, "font-weight": 700, fill: C.blue });
         var aL = sarr(gr, 430, 240, 250, 268, C.teal, 2.5);
         var aR = sarr(gr, 530, 240, 710, 268, C.blue, 2.5);
         var eq = eqLine(gr, 60, 180, [
           { t: "v" }, { t: "i", m: "sub" }, { t: " = [t" }, { t: "i", m: "sub" }, { t: " z" }, { t: "i", m: "sub" },
           { t: "] in R", m: "sup" }, { t: "(T+N) x D", m: "sup" }
         ], { "font-size": 17 });
         var all = t1, list = [t1, t2, t3, s1, s2, s3, eq].concat(trow, srow);
         return {
           update: function (t) {
             for (var i = 0; i < list.length; i++) {
               list[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
             }
             var e = clamp((t - 0.35) / 0.3, 0, 1);
             aL.grow(e); aR.grow(e);
             grid.forEach(function (g) { g.setAttribute("opacity", clamp(t / 0.2, 0, 1)); });
           }
         };
       });  /* ================= Scene 4: one trainable bridge ================= */
  step("Concatenated tokens pass through ONE trainable linear layer g; the frozen Vicuna answers - that is the whole model.",
       "Only g is trained: 3 epochs, learning rate 2e-5, batch 32 - about 3 hours on 8 A100 (40GB) GPUs.",
       function (gr) {
         var v = S("rect", { x: 40, y: 200, width: 150, height: 80, rx: 8, fill: "#141b23", stroke: C.dim, "stroke-width": 2 }, gr);
         var v1 = TX(gr, 115, 232, "v_i = [t_i z_i]", { "font-size": 16, "text-anchor": "middle", fill: C.ink });
         var v2 = TX(gr, 115, 258, "(T+N) tokens", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
         var q = S("rect", { x: 40, y: 330, width: 150, height: 80, rx: 8, fill: "#141b23", stroke: C.dim, "stroke-width": 2 }, gr);
         var q1 = TX(gr, 115, 362, "USER prompt", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
         var q2 = TX(gr, 115, 386, "+ question", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
         var g = S("rect", { x: 290, y: 200, width: 160, height: 80, rx: 8, fill: "#2a1c10", stroke: C.orange, "stroke-width": 3 }, gr);
         var g1 = TX(gr, 370, 232, "linear layer g", { "font-size": 16, "text-anchor": "middle", fill: C.orange });
         var g2 = TX(gr, 370, 256, "TRAINABLE", { "font-size": 12, "text-anchor": "middle", fill: C.orange });
         var g3 = TX(gr, 370, 300, "the only part", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
         var g4 = TX(gr, 370, 318, "that updates", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
         var a1 = sarr(gr, 190, 240, 288, 240, C.orange, 2.5);
         var a2 = sarr(gr, 190, 370, 288, 260, C.dim, 2);
         var qv = S("rect", { x: 540, y: 160, width: 130, height: 46, rx: 8, fill: "#12251f", stroke: C.teal, "stroke-width": 2 }, gr);
         TX(gr, 605, 188, "Q_v video tokens", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
         var qt = S("rect", { x: 540, y: 230, width: 130, height: 46, rx: 8, fill: "#121a26", stroke: C.blue, "stroke-width": 2 }, gr);
         TX(gr, 605, 258, "Q_t text tokens", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
         var a3 = sarr(gr, 450, 230, 538, 190, C.teal, 2);
         var a4 = sarr(gr, 450, 250, 538, 253, C.blue, 2);
         var vic = S("rect", { x: 730, y: 170, width: 190, height: 100, rx: 10, fill: "#141b23", stroke: C.dim, "stroke-width": 2 }, gr);
         var vi1 = TX(gr, 825, 205, "Vicuna 7B", { "font-size": 17, "text-anchor": "middle", fill: C.ink });
         var vi2 = TX(gr, 825, 230, "FROZEN", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
         var a5 = sarr(gr, 670, 190, 728, 205, C.dim, 2);
         var a6 = sarr(gr, 670, 255, 728, 240, C.dim, 2);
         var ans = S("rect", { x: 700, y: 330, width: 220, height: 70, rx: 10, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.5 }, gr);
         var an1 = TX(gr, 810, 358, "Assistant:", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
         var an2 = TX(gr, 810, 382, "the answer to your", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var an3 = TX(gr, 810, 398, "question about the clip", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var a7 = sarr(gr, 825, 272, 815, 326, C.teal, 2);
         var note = TX(gr, 40, 452, "prompt format: USER: <Instruction> <video tokens> Assistant:", { "font-size": 14, fill: C.sub });
         var all = [v, v1, v2, q, q1, q2, g, g1, g2, g3, g4, qv, qt, vic, vi1, vi2, ans, an1, an2, an3, note];
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
             }
             var e = clamp((t - 0.3) / 0.3, 0, 1);
             a1.grow(e); a2.grow(e); a3.grow(e); a4.grow(e); a5.grow(e); a6.grow(e); a7.grow(e);
             g.setAttribute("stroke-width", 3 + 1.5 * Math.sin(t * 20));
           }
         };
       });

  /* ================= Scene 5: where the 100K pairs come from ================= */
  step("Training data: 100,000 video-instruction pairs - 30% enriched by human annotators, 70% built semi-automatically.",
       "Captions come from BLIP-2 and GRiT, tags from Tag2Text; GPT-3.5 merges them into question-answer pairs.",
       function (gr) {
         var p1 = panel(gr, 40, 110, 330, 200, { title: "100K instruction pairs", tcolor: C.teal });
         var hb = S("rect", { x: 62, y: 160, width: 87, height: 34, rx: 4, fill: "#12251f", stroke: C.teal, "stroke-width": 1.5 }, p1);
         var ht = TX(p1, 105, 182, "30%", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
         var hl = TX(p1, 62, 216, "human-enriched", { "font-size": 13, fill: C.sub });
         var hl2 = TX(p1, 62, 236, "ActivityNet-200", { "font-size": 13, fill: C.sub });
         var hl3 = TX(p1, 62, 256, "annot. add detail", { "font-size": 13, fill: C.sub });
         var ab = S("rect", { x: 162, y: 160, width: 186, height: 34, rx: 4, fill: "#121a26", stroke: C.blue, "stroke-width": 1.5 }, p1);
         var at = TX(p1, 255, 182, "70%", { "font-size": 14, "text-anchor": "middle", fill: C.blue });
         var al = TX(p1, 190, 216, "semi-automatic", { "font-size": 13, fill: C.sub });
         var al2 = TX(p1, 190, 236, "(Katna keyframes", { "font-size": 13, fill: C.sub });
         var al3 = TX(p1, 190, 256, "selection)", { "font-size": 13, fill: C.sub });
         var p2 = panel(gr, 410, 110, 510, 300, { title: "Semi-automatic route", tcolor: C.blue });
         var b1 = S("rect", { x: 432, y: 160, width: 220, height: 40, rx: 6, fill: "#141b23", stroke: C.dim }, p2);
         var b1t = TX(p2, 542, 185, "BLIP-2 + GRiT captions", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var b2 = S("rect", { x: 432, y: 216, width: 220, height: 40, rx: 6, fill: "#141b23", stroke: C.dim }, p2);
         var b2t = TX(p2, 542, 241, "Tag2Text object tags", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var b3 = S("rect", { x: 432, y: 272, width: 220, height: 40, rx: 6, fill: "#141b23", stroke: C.dim }, p2);
         var b3t = TX(p2, 542, 297, "keep words in tag list", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var b4 = S("rect", { x: 700, y: 216, width: 190, height: 40, rx: 6, fill: "#2a1c10", stroke: C.orange }, p2);
         var b4t = TX(p2, 795, 241, "GPT-3.5 merge", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
         var b4t2 = TX(p2, 795, 272, "+ postprocessing", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
         var e1 = sarr(p2, 652, 180, 698, 226, C.dim, 2);
         var e2 = sarr(p2, 652, 236, 698, 236, C.dim, 2);
         var e3 = sarr(p2, 652, 292, 698, 246, C.dim, 2);
         var blind = TX(gr, 40, 350, "Blind test on 50 videos: humans told the", { "font-size": 15 });
         var blind2 = TX(gr, 40, 374, "automatic and human data apart only", { "font-size": 15 });
         var blind3 = TX(gr, 40, 398, "52% of the time - quality is close.", { "font-size": 15, "font-weight": 700, fill: C.teal });
         var all = [hb, ht, hl, hl2, hl3, ab, at, al, al2, al3, b1, b1t, b2, b2t, b3, b3t, b4, b4t, b4t2, blind, blind2, blind3];
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
             }
             var e = clamp((t - 0.4) / 0.3, 0, 1);
             e1.grow(e); e2.grow(e); e3.grow(e);
             hb.setAttribute("width", 87 * clamp((t - 0.15) / 0.3, 0, 1));
             ab.setAttribute("width", 186 * clamp((t - 0.2) / 0.3, 0, 1));
           }
         };
       });

  /* ================= Scene 6: headline - results ================= */
  step("Frozen backbones + one linear layer + 100K pairs beat every baseline on 4 zero-shot video QA benchmarks.",
       "Zero-shot QA accuracy, scored by GPT-3.5 - Video-ChatGPT leads all four benchmarks.",
       function (gr) {
         var base = 430;
         var names = ["MSVD-QA", "MSRVTT-QA", "TGIF-QA", "ActivityNet-QA"];
         var prev = [56.3, 45.0, 34.4, 26.5];
         var ours = [64.9, 49.3, 51.4, 35.2];
         var bars = [], labs = [], vls = [];
         for (var i = 0; i < 4; i++) {
           var x = 120 + i * 210;
           bars.push(S("rect", { x: x, y: base, width: 44, height: 0, fill: "#3a4753" }, gr));
           bars.push(S("rect", { x: x + 54, y: base, width: 44, height: 0, fill: C.teal }, gr));
           labs.push(TX(gr, x + 49, base + 26, names[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
           vls.push(TX(gr, x + 76, base - ours[i] * 2.4 - 8, ours[i].toFixed(1), { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: C.teal }));
           vls.push(TX(gr, x + 22, base - prev[i] * 2.4 - 8, prev[i].toFixed(1), { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
         }
         var ax = S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, gr);
         var lg = TX(gr, 620, 150, "grey: Video Chat (prior)   teal: Video-ChatGPT", { "font-size": 14, fill: C.sub });
         var h1 = TX(gr, 480, 205, "One linear layer. No backbone retraining.", { "font-size": 24, "text-anchor": "middle", "font-weight": 800, fill: C.ink });
         var h2 = TX(gr, 480, 245, "New state of the art on all four benchmarks", { "font-size": 20, "text-anchor": "middle", "font-weight": 700, fill: C.teal });
         var h3 = TX(gr, 480, 285, "and 52% human-indistinguishable training data.", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
         var all = [h1, h2, h3, lg].concat(labs);
         return {
           update: function (t) {
             for (var i = 0; i < all.length; i++) {
               all[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.2, 0, 1));
             }
             for (var j = 0; j < 8; j++) {
               var bar = bars[j];
               var isOurs = j % 2 === 1;
               var idx = j >> 1;
               var val = isOurs ? ours[idx] : prev[idx];
               var e = clamp((t - 0.25 - idx * 0.05) / 0.3, 0, 1);
               bar.setAttribute("height", val * 2.4 * e);
               bar.setAttribute("y", base - val * 2.4 * e);
             }
             for (var k = 4; k < vls.length; k++) {
               vls[k].setAttribute("opacity", clamp((t - 0.6) / 0.25, 0, 1));
             }
           }
         };
       });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Video-ChatGPT", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Maaz et al. — ACL 2024 — a frozen CLIP encoder and a frozen LLM joined by one trainable linear layer", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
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
    function btn(label, cls, title) {
      var b = document.createElement("button");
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
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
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
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
