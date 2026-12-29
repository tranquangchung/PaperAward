/* driving-on-registers-cvpr2026.js - step-by-step animation.
 * Paper: "Driving on Registers: End-to-End Autonomous Driving with Vision
 * Language Models" (DrivoR)
 * arXiv:2601.05083. CVPR 2026.
 * Classical encoder-decoder, no BEV, no trajectory dictionary: DINOv2 +
 * 16 per-camera registers -> 64 scene tokens; disentangled trajectory and
 * scoring decoders; behavior re-weighting at inference.
 * Usage: PaperAnim.mount(document.getElementById('anim'))
 * Snapshots: ?step=N (1-based) on the anim-test harness.
 * Engine (S/TX/CARD/BAR/ARR/ph/step) shared with mtrag-tacl2025.js.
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function op(el, v) { el.setAttribute("opacity", v.toFixed(3)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: registers compress the scene ---- */
  step(
    "Step 1: Four cameras feed a frozen DINOv2 ViT-S (LoRA-tuned). 16 learned registers per camera are appended to the patches - they soak up the clutter - and the final-layer registers become just 64 scene tokens.",
    "Step 1 of 5 — perception: 16 registers per camera -> 64 scene tokens (~250x fewer than ~16k patches)",
    function (g) {
      var cams = ["front", "front-left", "front-right", "back"];
      var camGs = [];
      for (var i = 0; i < 4; i++) {
        var cy = 118 + i * 74;
        var cg = S("g", {}, g);
        camGs.push(cg);
        CARD(cg, 44, cy, 118, 58, C.blue);
        TX(cg, 58, cy + 24, cams[i], { "font-size": 14, fill: C.ink });
        TX(cg, 58, cy + 44, "image tokens", { "font-size": 11, fill: C.dim });
        /* 16 register chips appear under each camera */
        for (var r = 0; r < 16; r++) {
          S("rect", {
            x: 174 + (r % 8) * 13, y: cy + 8 + Math.floor(r / 8) * 13, width: 10, height: 10, rx: 2,
            fill: C.purple, opacity: 0
          }, cg);
        }
        ARR(cg, 162, cy + 29, 172, cy + 29, C.purple, 2);
        TX(cg, 174, cy + 56, "16 registers", { "font-size": 10, fill: C.purple });
      }
      /* backbone card */
      var bk = S("g", {}, g);
      op(bk, 0);
      CARD(bk, 300, 150, 190, 150, C.teal);
      TX(bk, 318, 182, "DINOv2 ViT-S", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      TX(bk, 318, 208, "frozen + LoRA r=32", { "font-size": 14, fill: C.sub });
      TX(bk, 318, 234, "final layer", { "font-size": 14, fill: C.sub });
      TX(bk, 318, 258, "keep registers only", { "font-size": 14, fill: C.sub });
      TX(bk, 318, 286, "(no BEV, no LiDAR)", { "font-size": 12, fill: C.dim });
      var a1 = ARR(g, 268, 220, 298, 220, C.teal, 3); op(a1, 0);

      /* right: compression visual */
      var comp = S("g", {}, g); op(comp, 0);
      /* dense patch grid (many small squares) */
      for (var r2 = 0; r2 < 16; r2++) for (var c2 = 0; c2 < 24; c2++) {
        S("rect", { x: 560 + c2 * 9, y: 130 + r2 * 9, width: 7, height: 7, rx: 1, fill: C.grey }, comp);
      }
      TX(comp, 560, 296, "~16,000 patch tokens / frame", { "font-size": 14, fill: C.dim });
      var a2 = ARR(comp, 792, 200, 828, 200, C.teal, 3);
      var tok = S("g", {}, comp); op(tok, 0);
      for (var k = 0; k < 4; k++) for (var m = 0; m < 16; m++) {
        S("rect", {
          x: 836 + (k % 2) * 44 + (m % 4) * 10, y: 140 + Math.floor(k / 2) * 66 + Math.floor(m / 4) * 10,
          width: 8, height: 8, rx: 2, fill: C.purple
        }, tok);
      }
      TX(tok, 830, 262, "64 scene", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(tok, 830, 282, "tokens", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var big = TX(g, 420, 360, "", { "font-size": 20, fill: C.teal, "font-weight": 800 });

      return {
        update: function (t) {
          var p1 = ph(t, 0.05, 0.3), p2 = ph(t, 0.35, 0.6), p3 = ph(t, 0.6, 0.9);
          for (var i = 0; i < 4; i++) {
            op(camGs[i], p1);
            var regs = camGs[i].querySelectorAll("rect[fill='" + C.purple + "']");
            for (var q = 0; q < regs.length; q++) op(regs[q], ph(t, 0.12 + i * 0.04, 0.3 + i * 0.04));
          }
          op(bk, p2); op(a1, p2);
          op(comp, p2);
          op(tok, p3);
          big.textContent = p3 > 0.6 ? "~250x fewer tokens for the decoders" : "";
          op(big, p3);
        }
      };
    }
  );
  /* ---- Scene 2: trajectory decoder + WTA specialization ---- */
  step(
    "Step 2: The trajectory decoder is a 4-layer vanilla transformer. 64 learnable queries plus ego status (pose, velocity, acceleration, command) decode a fan of candidate trajectories. Winner-take-all: only the candidate closest to the driver's path gets the L1 loss - so each query learns one role.",
    "Step 2 of 5 — trajectory decoder: 64 queries, ego status, winner-take-all min-L1 loss",
    function (g) {
      /* left: queries + ego status */
      var qs = S("g", {}, g);
      TX(qs, 44, 128, "64 trajectory queries", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      var dots = [];
      for (var i = 0; i < 16; i++) {
        dots.push(S("circle", { cx: 56 + i * 14, cy: 152, r: 5, fill: C.blue, opacity: 0 }, qs));
      }
      TX(qs, 285, 158, "... x64", { "font-size": 13, fill: C.dim });
      var ego = S("g", {}, g); op(ego, 0);
      CARD(ego, 44, 196, 230, 96, C.orange);
      TX(ego, 60, 224, "ego status", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(ego, 60, 250, "pose | velocity", { "font-size": 13, fill: C.sub });
      TX(ego, 60, 272, "acceleration | command", { "font-size": 13, fill: C.sub });

      /* middle: decoder card */
      var dec = S("g", {}, g); op(dec, 0);
      CARD(dec, 340, 130, 170, 162, C.teal);
      TX(dec, 358, 162, "Trajectory", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(dec, 358, 186, "decoder", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(dec, 358, 216, "4-layer transformer", { "font-size": 13, fill: C.sub });
      TX(dec, 358, 238, "inner dim 256", { "font-size": 13, fill: C.sub });
      TX(dec, 358, 260, "dilation 4", { "font-size": 13, fill: C.sub });
      var a1 = ARR(g, 288, 175, 336, 190, C.blue, 3); op(a1, 0);
      var a2 = ARR(g, 280, 244, 336, 244, C.orange, 3); op(a2, 0);

      /* right: mini road with candidate trajectories */
      var road = S("g", {}, g); op(road, 0);
      CARD(road, 590, 116, 320, 270, C.line);
      S("rect", { x: 640, y: 116, width: 90, height: 270, fill: "#1a222c" }, road);
      S("line", { x1: 685, y1: 116, x2: 685, y2: 386, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "10 12" }, road);
      /* ego car at bottom */
      S("rect", { x: 672, y: 350, width: 26, height: 34, rx: 6, fill: C.ink }, road);
      /* candidate paths fanning out */
      var paths = [];
      var ends = [[610, 140], [648, 132], [686, 128], [724, 132], [764, 142], [800, 158], [842, 180], [876, 210]];
      for (var j = 0; j < ends.length; j++) {
        var mx = (686 + ends[j][0]) / 2 + (ends[j][0] - 686) * 0.15;
        var d = "M686 350 Q" + mx.toFixed(0) + " " + ((350 + ends[j][1]) / 2).toFixed(0) + " " + ends[j][0] + " " + ends[j][1];
        paths.push(S("path", { d: d, fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-linecap": "round", opacity: 0 }, road));
      }
      var lblCand = TX(road, 600, 408, "candidate trajectories (x, y, theta in ego frame)", { "font-size": 12, fill: C.dim });
      /* WTA note */
      var wta = S("g", {}, g); op(wta, 0);
      CARD(wta, 340, 320, 570, 64, C.red);
      TX(wta, 358, 346, "Winner-take-all loss:  L_traj = min_i ||tau_i - tau_hat||_1", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(wta, 358, 372, "Only the best pays the loss -> 64 queries split behaviors, not average them.", { "font-size": 13, fill: C.sub });
      var winner = paths[2];

      return {
        update: function (t) {
          var p0 = ph(t, 0.02, 0.15), p1 = ph(t, 0.1, 0.3), p2 = ph(t, 0.25, 0.45), p3 = ph(t, 0.45, 0.7), p4 = ph(t, 0.7, 0.95);
          op(qs, p0);
          for (var i = 0; i < dots.length; i++) op(dots[i], ph(t, 0.03 + i * 0.006, 0.12 + i * 0.006));
          op(ego, p1); op(dec, p1); op(a1, p1); op(a2, p1);
          op(road, p2);
          for (var j = 0; j < paths.length; j++) op(paths[j], ph(t, 0.45 + j * 0.03, 0.6 + j * 0.03));
          /* winner lights up in teal, others fade */
          var w = ph(t, 0.72, 0.9);
          winner.setAttribute("stroke", w > 0.5 ? C.teal : C.dim);
          winner.setAttribute("stroke-width", (2.5 + 2 * w).toFixed(1));
          for (var j2 = 0; j2 < paths.length; j2++) {
            if (paths[j2] !== winner) op(paths[j2], ph(t, 0.45 + j2 * 0.03, 0.6 + j2 * 0.03) * (1 - 0.65 * w));
          }
          op(wta, p4);
        }
      };
    }
  );

  /* ---- Scene 3: disentangled scoring decoder ---- */
  step(
    "Step 3: A mirrored scoring decoder re-embeds the trajectories (stop-gradient, so the trajectory decoder is untouched) and attends to the same 64 scene tokens. Six heads predict PDMS-style sub-scores with BCE against an oracle - the planner never sees this supervision, and the critic never breaks it.",
    "Step 3 of 5 — scoring decoder: 6 sub-scores, BCE vs oracle, disentangled from planning",
    function (g) {
      /* scene tokens feed (top) */
      var sc = S("g", {}, g); op(sc, 0);
      var toks = [];
      for (var i = 0; i < 16; i++) toks.push(S("rect", { x: 60 + i * 13, y: 126, width: 10, height: 10, rx: 2, fill: C.purple }, sc));
      TX(sc, 60, 116, "64 scene tokens (K, V)", { "font-size": 14, fill: C.purple, "font-weight": 700 });

      /* trajectory decoder box (left bottom) */
      var td = S("g", {}, g); op(td, 0);
      CARD(td, 60, 300, 180, 74, C.teal);
      TX(td, 76, 330, "Trajectory decoder", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(td, 76, 354, "plans tau_i", { "font-size": 13, fill: C.sub });

      /* stop-gradient path */
      var sg = S("g", {}, g); op(sg, 0);
      var a1 = ARR(g, 244, 337, 316, 337, C.orange, 3);
      CARD(sg, 320, 310, 150, 54, C.orange);
      TX(sg, 334, 332, "re-embed MLP", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(sg, 334, 352, "STOP-GRADIENT", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      var a2 = ARR(g, 474, 337, 540, 300, C.orange, 3);

      /* scoring decoder card */
      var sd = S("g", {}, g); op(sd, 0);
      CARD(sd, 544, 230, 190, 144, C.blue);
      TX(sd, 562, 262, "Scoring decoder", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(sd, 562, 288, "4-layer transformer", { "font-size": 13, fill: C.sub });
      TX(sd, 562, 310, "cross-attends scene", { "font-size": 13, fill: C.sub });
      TX(sd, 562, 332, "queries = trajectories", { "font-size": 13, fill: C.sub });
      var a3 = ARR(g, 165, 132, 540, 260, C.purple, 2.5); op(a3, 0);

      /* 6 sub-score heads */
      var heads = ["collision (TTC)", "ego progress", "lane keeping", "drivable area", "comfort", "time-to-collision"];
      var hgs = [];
      for (var h = 0; h < 6; h++) {
        var hx = 774 + (h % 2) * 84, hy = 150 + Math.floor(h / 2) * 84;
        var hgg = S("g", {}, g); op(hgg, 0); hgs.push(hgg);
        CARD(hgg, hx, hy, 76, 64, C.red);
        TX(hgg, hx + 38, hy + 26, String(h + 1), { "font-size": 17, fill: C.red, "font-weight": 800, "text-anchor": "middle" });
        TX(hgg, hx + 38, hy + 46, "BCE head", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 774, 138, "6 PDMS-style sub-scores", { "font-size": 13, fill: C.red, "font-weight": 700 });
      var a4 = ARR(g, 738, 280, 770, 240, C.red, 2.5); op(a4, 0);

      /* takeaway strip */
      var take = S("g", {}, g); op(take, 0);
      CARD(take, 60, 414, 840, 58, C.teal);
      TX(take, 80, 440, "L = L_traj + lambda_s * L_score   (all weights 1)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(take, 80, 462, "Disentangling matters: one shared decoder 84.7 PDMS; disentangled + 6 scores 90.0.", { "font-size": 13, fill: C.sub });
      var legend = TX(g, 552, 402, "trained vs oracle", { "font-size": 11, fill: C.dim });

      return {
        update: function (t) {
          op(sc, ph(t, 0.02, 0.15));
          op(td, ph(t, 0.08, 0.22));
          op(sg, ph(t, 0.2, 0.35)); op(a1, ph(t, 0.2, 0.35)); op(a2, ph(t, 0.25, 0.4));
          op(sd, ph(t, 0.3, 0.45)); op(a3, ph(t, 0.3, 0.45));
          for (var h = 0; h < 6; h++) op(hgs[h], ph(t, 0.42 + h * 0.04, 0.55 + h * 0.04));
          op(a4, ph(t, 0.42, 0.55));
          op(take, ph(t, 0.72, 0.9)); op(legend, ph(t, 0.5, 0.65));
        }
      };
    }
  );
  /* ---- Scene 4: behavior re-weighting at inference ---- */
  step(
    "Step 4: At inference the six scores re-weight the candidates: a re-weighted score kappa = product of the group-1 exponents x normalized weighted mean of group 2, and the argmax is driven. Turn the dial toward safety and the car brakes earlier; toward progress and it pushes further.",
    "Step 4 of 5 — behavior control: re-weighted score kappa picks the trajectory; the dial tunes cautious vs. aggressive",
    function (g) {
      /* two candidates on a mini road */
      var road = S("g", {}, g);
      CARD(road, 44, 120, 300, 260, C.line);
      S("line", { x1: 194, y1: 120, x2: 194, y2: 380, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "10 12" }, road);
      S("rect", { x: 181, y: 344, width: 26, height: 34, rx: 6, fill: C.ink }, road);
      /* obstacle */
      var obst = S("rect", { x: 218, y: 168, width: 24, height: 32, rx: 5, fill: C.red }, road);
      TX(road, 250, 190, "slow car", { "font-size": 12, fill: C.dim });
      var pA = S("path", { d: "M194 344 Q196 240 200 132", fill: "none", stroke: C.teal, "stroke-width": 3.5, "stroke-linecap": "round" }, road);
      var pB = S("path", { d: "M194 344 Q240 250 290 150", fill: "none", stroke: C.blue, "stroke-width": 3.5, "stroke-linecap": "round", opacity: 0.35 }, road);
      TX(road, 56, 400, "A: lane change (faster)", { "font-size": 13, fill: C.teal });
      TX(road, 214, 400, "B: follow (safer)", { "font-size": 13, fill: C.blue });

      /* score table */
      var tbl = S("g", {}, g);
      TX(tbl, 400, 138, "sub-score  |  A", { "font-size": 13, fill: C.dim });
      TX(tbl, 560, 138, "B", { "font-size": 13, fill: C.dim });
      var rows = [
        ["collision-free", 0.9, 1.0], ["progress", 1.0, 0.45],
        ["lane keeping", 0.95, 0.9], ["comfort", 0.8, 1.0]
      ];
      var barsA = [], barsB = [];
      for (var i = 0; i < rows.length; i++) {
        TX(tbl, 400, 168 + i * 34, rows[i][0], { "font-size": 13, fill: C.sub });
        var bA = BAR(tbl, 540, 156 + i * 34, 120, 12, C.teal);
        var bB = BAR(tbl, 690, 156 + i * 34, 120, 12, C.blue);
        barsA.push(bA); barsB.push(bB);
        TX(tbl, 668, 168 + i * 34, String(rows[i][1]), { "font-size": 12, fill: C.dim });
      }
      var kappaTx = TX(tbl, 400, 330, "", { "font-size": 16, fill: C.ink, "font-weight": 700 });

      /* dial */
      var dial = S("g", {}, g); op(dial, 0);
      CARD(dial, 400, 356, 480, 84, C.orange);
      TX(dial, 420, 384, "safety knob (inference only)", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(dial, 420, 428, "cautious", { "font-size": 13, fill: C.sub });
      TX(dial, 812, 428, "progress", { "font-size": 13, fill: C.sub });
      S("line", { x1: 500, y1: 420, x2: 800, y2: 420, stroke: C.grey, "stroke-width": 5, "stroke-linecap": "round" }, dial);
      var knob = S("circle", { cx: 500, cy: 420, r: 11, fill: C.orange, stroke: C.ink, "stroke-width": 2 }, dial);
      var pickTx = TX(g, 400, 468, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });

      return {
        update: function (t) {
          var p1 = ph(t, 0.02, 0.2), p2 = ph(t, 0.15, 0.45);
          op(pA, p1); op(tbl, p2);
          for (var i = 0; i < rows.length; i++) {
            barsA[i].set(ph(t, 0.2 + i * 0.05, 0.38 + i * 0.05) * rows[i][1]);
            barsB[i].set(ph(t, 0.25 + i * 0.05, 0.43 + i * 0.05) * rows[i][2]);
          }
          kappaTx.textContent = "kappa = prod(group 1) x wmean(group 2)";
          op(kappaTx, ph(t, 0.45, 0.6));
          op(dial, ph(t, 0.5, 0.65));
          /* knob slides: cautious -> drives B; progress -> drives A */
          var k = ph(t, 0.62, 0.95);
          knob.setAttribute("cx", (500 + 300 * k).toFixed(0));
          var driveA = k > 0.55;
          pB.setAttribute("opacity", driveA ? 0.25 : 1);
          pA.setAttribute("opacity", driveA ? 1 : 0.25);
          pB.setAttribute("stroke-width", driveA ? 2.5 : 4.5);
          pA.setAttribute("stroke-width", driveA ? 4.5 : 2.5);
          pickTx.textContent = driveA ? "driving: A - lane change" : "driving: B - cautious follow";
          op(pickTx, ph(t, 0.75, 0.9));
        }
      };
    }
  );

  /* ---- Scene 5: headline results ---- */
  step(
    "Step 5: The payoff - a ~40M-parameter classical encoder-decoder tops NAVSIM-v1 navtest at 93.7 PDMS (humans: 94.8), leads the harder NAVSIM-v2 navhard benchmark (48.3 EPDMS), and transfers zero-shot to HUGSIM (49.8 avg) - no BEV, no LiDAR, no trajectory dictionary.",
    "Step 5 of 5 — results: 93.7 PDMS navtest / 48.3 EPDMS navhard / 49.8 avg HUGSIM zero-shot",
    function (g) {
      var mk = function (x, title, color, rowsData, note) {
        var gr = S("g", {}, g); op(gr, 0);
        CARD(gr, x, 120, 280, 250, color);
        TX(gr, x + 18, 150, title, { "font-size": 15, fill: C.ink, "font-weight": 700 });
        var bars = [];
        for (var i = 0; i < rowsData.length; i++) {
          TX(gr, x + 18, 184 + i * 46, rowsData[i][0], { "font-size": 12, fill: C.sub });
          var b = BAR(gr, x + 18, 192 + i * 46, 180, 13, i === 0 ? color : C.grey);
          bars.push(b);
          TX(gr, x + 206, 204 + i * 46, rowsData[i][1], { "font-size": 14, fill: i === 0 ? color : C.dim, "font-weight": i === 0 ? 800 : 400 });
        }
        TX(gr, x + 18, 352, note, { "font-size": 11, fill: C.dim });
        return { g: gr, bars: bars };
      };
      var c1 = mk(44, "NAVSIM-v1 navtest (PDMS)", C.teal,
        [["DrivoR", "93.7"], ["RAP-DINO (10x data)", "93.8"], ["DriveSuprim", "93.5"], ["Human", "94.8"]],
        "4 cameras, no LiDAR - rivals big data");
      var c2 = mk(340, "NAVSIM-v2 navhard (EPDMS)", C.blue,
        [["DrivoR", "48.3"], ["ZTRS", "48.1"], ["GTRS-A", "45.4"], ["RAP-DINO", "39.6"]],
        "hard two-stage split: best of all methods");
      var c3 = mk(636, "HUGSIM, zero-shot (RC avg)", C.purple,
        [["DrivoR", "49.8"], ["UniAD", "45.9"], ["LTF", "38.9"], ["VAD", "31.4"]],
        "zero-shot; HD-Score 35.7 also best");
      var punch = TX(g, 44, 424, "", { "font-size": 20, fill: C.ink, "font-weight": 800 });
      var punch2 = TX(g, 44, 456, "", { "font-size": 14, fill: C.sub });

      return {
        update: function (t) {
          var cs = [c1, c2, c3];
          for (var i = 0; i < 3; i++) {
            var st = ph(t, 0.05 + i * 0.14, 0.25 + i * 0.14);
            op(cs[i].g, st);
            for (var j = 0; j < cs[i].bars.length; j++) {
              var vals = [[0.937, 0.938, 0.935, 0.948], [0.483, 0.481, 0.454, 0.396], [0.498, 0.459, 0.389, 0.314]][i];
              cs[i].bars[j].set(st * vals[j] / (i === 0 ? 1 : 0.55));
            }
          }
          var p = ph(t, 0.6, 0.85);
          punch.textContent = "Registers beat the dictionary era.";
          punch2.textContent = "~40M params | DINOv2 + 16 registers/camera | disentangled scoring = controllable driving.";
          op(punch, p); op(punch2, p);
        }
      };
    }
  );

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
    TX(svg, 40, 54, "DrivoR: driving on registers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "End-to-end driving from 64 register tokens - no BEV, no LiDAR, no trajectory dictionary.", { "font-size": 17, fill: C.sub });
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