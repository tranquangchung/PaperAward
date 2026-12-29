/* osttrack-eccv2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osttrack-eccv2022.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - three pipeline taxonomies ============ */
  step("Two-stream trackers extract features separately, then pay for relation modeling on top; OSTrack keeps one stream.",
        "Fig. 2 · Sec. 1", function (g) {
      var cols = [
        [40, "(a) two-stream · light RM"],
        [350, "(b) two-stream · heavy RM"],
        [660, "(c) one-stream · OSTrack"]
      ];
      for (var i = 0; i < 3; i++) {
        var x0 = cols[i][0];
        S("rect", { x: x0, y: 116, width: 260, height: 270, rx: 10, fill: "#151c24", stroke: i === 2 ? C.teal : C.line, "stroke-opacity": i === 2 ? 0.7 : 1, opacity: 0 }, g);
        TX(g, x0 + 130, 140, cols[i][1], { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: i === 2 ? C.teal : C.sub, opacity: 0 });
      }
      S("rect", { x: 70, y: 156, width: 200, height: 16, rx: 8, fill: C.grey, "fill-opacity": 0.6, stroke: C.line, opacity: 0 }, g);
      S("rect", { x: 70, y: 190, width: 92, height: 110, rx: 8, fill: C.blue, "fill-opacity": 0.3, stroke: C.blue, opacity: 0 }, g);
      TX(g, 116, 240, "Template", { "font-size": 10.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 116, 254, "features", { "font-size": 10.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 178, y: 190, width: 92, height: 110, rx: 8, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal, opacity: 0 }, g);
      TX(g, 224, 240, "Search", { "font-size": 10.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 224, 254, "features", { "font-size": 10.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 170, 330, "thin relation bar on top", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 380, y: 156, width: 200, height: 46, rx: 8, fill: C.orange, "fill-opacity": 0.3, stroke: C.orange, opacity: 0 }, g);
      TX(g, 480, 184, "Relation Modeling", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 380, y: 216, width: 92, height: 90, rx: 8, fill: C.blue, "fill-opacity": 0.3, stroke: C.blue, opacity: 0 }, g);
      TX(g, 426, 258, "Template", { "font-size": 10.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 488, y: 216, width: 92, height: 90, rx: 8, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal, opacity: 0 }, g);
      TX(g, 534, 258, "Search", { "font-size": 10.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 330, "STARK-S50: RM 14.1 ms > extraction 7.5 ms", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 690, y: 156, width: 200, height: 150, rx: 8, fill: C.teal, "fill-opacity": 0.2, stroke: C.teal, opacity: 0 }, g);
      TX(g, 790, 212, "Joint feature", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 790, 230, "extraction &", { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 790, 248, "relation modeling", { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 790, 268, "one ViT encoder", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 790, 330, "no separate connector at all", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 40, y: 410, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 438, "the 'extra' relation stage dominates two-stream runtime - so remove the split entirely.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - patchify, project, concatenate ============ */
  step("Both images are patchified and projected by the SAME matrix, then concatenated into one token sequence.",
        "Fig. 3a · Eq. 1-2", function (g) {
      S("rect", { x: 70, y: 120, width: 100, height: 100, rx: 6, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal, opacity: 0 }, g);
      TX(g, 120, 165, "template", { "font-size": 11.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 120, 181, "128 x 128", { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 250, y: 110, width: 120, height: 120, rx: 6, fill: C.blue, "fill-opacity": 0.25, stroke: C.blue, opacity: 0 }, g);
      TX(g, 310, 165, "search region", { "font-size": 11.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 310, 181, "256 x 256", { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 420, 150, "split into P x P patches,", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 420, 170, "flatten, one shared linear E,", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 420, 190, "add positional embeddings", { "font-size": 12, fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 70 + i * 56, y: 280, width: 48, height: 30, rx: 5, fill: C.teal, "fill-opacity": 0.4, stroke: C.teal, opacity: 0 }, g);
      }
      TX(g, 182, 330, "template tokens", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var j = 0; j < 8; j++) {
        S("rect", { x: 330 + j * 56, y: 280, width: 48, height: 30, rx: 5, fill: C.blue, "fill-opacity": 0.4, stroke: C.blue, opacity: 0 }, g);
      }
      TX(g, 554, 330, "search tokens", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(120, 230, 150, 270, C.dim, g);
      ar(310, 240, 420, 270, C.dim, g);
      TX(g, 70, 368, "concatenate:  H0 = [H_z ; H_x] + P  →  one sequence", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      for (var k = 0; k < 12; k++) {
        S("rect", { x: 70 + k * 56, y: 380, width: 48, height: 30, rx: 5, fill: k < 4 ? C.teal : C.blue, "fill-opacity": 0.45, stroke: k < 4 ? C.teal : C.blue, opacity: 0 }, g);
      }
      S("rect", { x: 750, y: 372, width: 130, height: 46, rx: 8, fill: C.grey, "fill-opacity": 0.5, stroke: C.line, opacity: 0 }, g);
      TX(g, 815, 392, "ViT-Base", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 815, 408, "encoder (MAE init)", { "font-size": 9.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(737, 395, 746, 395, C.dim, g);
      S("rect", { x: 40, y: 430, width: 880, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 456, "one sequence feeds one stream - every layer sees template and search tokens together.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - attention blocks split the two jobs ============ */
  step("One joint attention op does both jobs: diagonal blocks refine features, off-diagonal blocks model the relation.",
        "Fig. 3a · Eq. 3-5", function (g) {
      var b = [[80, 150, "W_zz", C.teal, "template features"], [200, 150, "W_zx", C.orange, "search -> template"], [80, 270, "W_xz", C.orange, "template -> search"], [200, 270, "W_xx", C.teal, "search features"]];
      for (var i = 0; i < 4; i++) {
        var c = b[i];
        S("rect", { x: c[0], y: c[1], width: 112, height: 112, rx: 6, fill: c[3], "fill-opacity": 0.28, stroke: c[3], opacity: 0 }, g);
        TX(g, c[0] + 56, c[1] + 50, c[2], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, c[0] + 56, c[1] + 72, c[4], { "font-size": 9.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 196, 130, "template rows", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 196, 410, "search rows", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 52, 262, "tmpl", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 52, 322, "search", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 80, y: 150, width: 232, height: 112, rx: 6, fill: "none", stroke: C.teal, "stroke-dasharray": "5 4", opacity: 0 }, g);
      S("rect", { x: 80, y: 270, width: 232, height: 112, rx: 6, fill: "none", stroke: C.teal, "stroke-dasharray": "5 4", opacity: 0 }, g);
      TX(g, 460, 170, "A = Softmax( [Q_z ; Q_x][K_z ; K_x]^T / sqrt(d_k) )", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 460, 192, "        · [V_z ; V_x]", { "font-size": 12.5, fill: C.ink, opacity: 0 });
      TX(g, 460, 230, "queries, keys, values from BOTH streams", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 460, 250, "are concatenated before attention -", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 460, 270, "similarity is a byproduct of mixing.", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 460, y: 300, width: 420, height: 40, rx: 8, fill: C.orange, "fill-opacity": 0.15, stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 670, 325, "off-diagonal W_zx , W_xz = relation modeling", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      S("rect", { x: 460, y: 352, width: 420, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 670, 377, "diagonal W_zz , W_xx = feature extraction", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 40, y: 430, width: 880, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 456, "two-stream trackers pay twice for what one matrix already contains.", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - early candidate elimination ============ */
  step("Early layers already know where the target is: score every search candidate and mask the low ones.",
        "Fig. 3b, 5 · Sec. 3.3 · Eq. 6", function (g) {
      S("rect", { x: 60, y: 170, width: 110, height: 110, rx: 6, fill: C.blue, "fill-opacity": 0.2, stroke: C.blue, opacity: 0 }, g);
      S("circle", { cx: 115, cy: 225, r: 14, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      TX(g, 115, 155, "template", { "font-size": 11.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 115, 305, "center token q", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(180, 225, 240, 225, C.dim, g);
      TX(g, 210, 210, "score", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var keep = [0,0,1,1,1,1,1,1,1,0,0,0, 0,1,1,1,1,1,1,1,1,1,1,0, 0,1,1,1,1,1,1,1,1,1,1,0, 0,0,1,1,1,1,1,1,1,0,0,0];
      var tgt = [0,0,0,0,1,0,0,0,0,0,0,0, 0,0,0,1,1,1,0,0,0,0,0,0, 0,0,0,1,1,1,0,0,0,0,0,0, 0,0,0,0,1,0,0,0,0,0,0,0];
      for (var r = 0; r < 4; r++) {
        for (var cI = 0; cI < 12; cI++) {
          var idx = r * 12 + cI;
          var kept = keep[idx] === 1;
          S("rect", { x: 260 + cI * 42, y: 130 + r * 42, width: 38, height: 38, rx: 4, fill: kept ? C.teal : C.grey, "fill-opacity": kept ? 0.4 : 0.12, stroke: tgt[idx] ? C.orange : (kept ? C.teal : C.dim), "stroke-opacity": kept ? 1 : 0.4, opacity: 0 }, g);
        }
      }
      TX(g, 512, 320, "search-region candidates", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 382, y: 126, width: 134, height: 134, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4", opacity: 0 }, g);
      TX(g, 780, 160, "keep top 70%", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 780, 180, "(rho = 0.7)", { "font-size": 11, fill: C.sub, opacity: 0 });
      TX(g, 780, 210, "grey = masked", { "font-size": 11, fill: C.dim, opacity: 0 });
      TX(g, 780, 228, "to zero", { "font-size": 11, fill: C.dim, opacity: 0 });
      TX(g, 780, 254, "orange dashed:", { "font-size": 11, fill: C.sub, opacity: 0 });
      TX(g, 780, 272, "target region", { "font-size": 11, fill: C.sub, opacity: 0 });
      TX(g, 260, 355, "repeated after encoder layers 4 · 7 · 10 - background disappears stage by stage (Fig. 5).", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 400, width: 880, height: 52, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 422, "OSTrack-384: 41.4 -> 58.1 FPS (+40.3%), MACs -26%, AO 73.5 -> 73.7", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 442, "speed comes free - accuracy even improves (Table 3).", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - decode box, train end-to-end ============ */
  step("A focal head scores every position; the peak plus offset and scale maps give the final box.",
        "Sec. 3.2 · Eq. 7-8", function (g) {
      var heat = [0.05,0.1,0.05,0.3,0.5,0.15, 0.1,0.2,0.1,0.4,0.9,0.3, 0.05,0.3,0.15,0.5,1.0,0.5, 0.1,0.15,0.2,0.35,0.6,0.25, 0.05,0.1,0.1,0.2,0.3,0.1, 0.05,0.05,0.1,0.15,0.2,0.05];
      for (var r = 0; r < 6; r++) {
        for (var c = 0; c < 6; c++) {
          S("rect", { x: 70 + c * 30, y: 140 + r * 30, width: 28, height: 28, rx: 3, fill: C.teal, "fill-opacity": 0.1 + heat[r * 6 + c] * 0.8, stroke: C.line, "stroke-opacity": 0.4, opacity: 0 }, g);
        }
      }
      S("rect", { x: 187, y: 197, width: 34, height: 34, rx: 3, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 160, 345, "confidence map P", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(260, 230, 320, 200, C.dim, g);
      ar(260, 250, 320, 260, C.dim, g);
      S("rect", { x: 330, y: 170, width: 130, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.25, stroke: C.blue, opacity: 0 }, g);
      TX(g, 395, 190, "offset map O", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 395, 206, "center refinement", { "font-size": 9.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 330, y: 240, width: 130, height: 44, rx: 8, fill: C.purple, "fill-opacity": 0.25, stroke: C.purple, opacity: 0 }, g);
      TX(g, 395, 260, "scale map S", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 395, 276, "width & height", { "font-size": 9.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(470, 195, 540, 210, C.dim, g);
      ar(470, 260, 540, 240, C.dim, g);
      S("rect", { x: 550, y: 140, width: 200, height: 160, rx: 6, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, opacity: 0 }, g);
      S("rect", { x: 618, y: 190, width: 64, height: 44, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      S("circle", { cx: 650, cy: 212, r: 4, fill: C.orange, opacity: 0 }, g);
      TX(g, 650, 325, "search region + decoded box", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 550, 352, "peak (x_d , y_d) = argmax P → box = peak + O, S", { "font-size": 11.5, fill: C.ink, opacity: 0 });
      S("rect", { x: 790, y: 170, width: 130, height: 100, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 855, 195, "heads:", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 855, 215, "4x Conv-BN", { "font-size": 11, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 855, 232, "-ReLU blocks,", { "font-size": 11, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 855, 249, "focal + L1 + GIoU", { "font-size": 10, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 380, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 400, "L = L_cls(focal) + 2 · L_iou(GIoU) + 5 · L1 - one loss over the whole one-stream model", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 417, "MAE init is critical: from scratch LaSOT drops 68.7 -> 60.4 (Table 4).", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline results ============ */
  step("One stream, one stage: state of the art on all four benchmarks, at up to 105.4 FPS.",
        "Tables 1, 3-5", function (g) {
      var tiles = [
        [40, "73.7%", "GOT-10k one-shot AO", "SOTA · +4.3 over SwinTrack-B", C.teal],
        [260, "71.1", "LaSOT success AUC", "new SOTA · LaSOText 50.5 too", C.teal],
        [480, "105.4", "FPS (OSTrack-256)", "~2x SwinTrack-B at 52 FPS", C.blue],
        [700, "18M", "training image pairs", "vs 39.3M SwinTrack-aligned", C.purple]
      ];
      for (var i = 0; i < 4; i++) {
        var t = tiles[i];
        S("rect", { x: t[0], y: 130, width: 200, height: 130, rx: 10, fill: "#151c24", stroke: t[4], "stroke-opacity": 0.7, opacity: 0 }, g);
        TX(g, t[0] + 100, 185, t[1], { "font-size": 30, "font-weight": 700, "text-anchor": "middle", fill: t[4], opacity: 0 });
        TX(g, t[0] + 100, 212, t[2], { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, t[0] + 100, 232, t[3], { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      var bars = [["SwinTrack-B", 69.4, C.grey], ["OSTrack-384", 73.7, C.teal]];
      TX(g, 60, 305, "GOT-10k one-shot AO:", { "font-size": 12.5, "font-weight": 700, fill: C.ink, opacity: 0 });
      for (var j = 0; j < 2; j++) {
        var bw = (bars[j][1] - 60) * 9;
        S("rect", { x: 220, y: 318 + j * 40, width: bw, height: 26, rx: 4, fill: bars[j][2], "fill-opacity": 0.5, stroke: bars[j][2], opacity: 0 }, g);
        TX(g, 230, 336 + j * 40, bars[j][0] + "  " + bars[j][1], { "font-size": 11.5, fill: C.ink, opacity: 0 });
      }
      TX(g, 620, 330, "TrackingNet 83.9 · NFS 66.5", { "font-size": 12, fill: C.sub, opacity: 0 });
      TX(g, 620, 350, "UAV123 70.7 · TNL2K 55.9", { "font-size": 12, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 410, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 438, "simpler than two-stream, faster, and more accurate everywhere it was tested.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Joint Feature Learning and Relation Modeling for Tracking: A One-Stream Framework", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Botao Ye, Hong Chang, Bingpeng Ma, et al. · UCAS / ICT-CAS / Huawei · ECCV 2022", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();