(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};

function S(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, opts) {
  opts = opts || {};
  var e = S("text", {x: x, y: y, fill: opts.fill || C.ink, "font-size": opts.fs || 15,
    "font-weight": opts.w || 400, "text-anchor": opts.anchor || "start",
    "font-family": "ui-monospace, Menlo, Consolas, monospace"}, parent);
  e.textContent = str;
  return e;
}
function clamp(t) { return t < 0 ? 0 : (t > 1 ? 1 : t); }
function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
function fade(els, t) {
  for (var i = 0; i < els.length; i++) {
    var o = typeof t === "number" ? t : 1;
    els[i].setAttribute("opacity", o);
  }
}
function panel(g, x, y, w, h, label, color) {
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: C.panel, stroke: color || C.line, "stroke-width": 1.2}, p);
  if (label) TX(p, x + 12, y + 20, label, {fill: color || C.sub, fs: 13, w: 700});
  return p;
}
function chip(g, x, y, str, color, fs) {
  fs = fs || 13;
  var wch = str.length * fs * 0.62 + 18;
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: wch, height: fs + 14, rx: (fs + 14) / 2, fill: "none", stroke: color, "stroke-width": 1.2}, p);
  TX(p, x + wch / 2, y + fs + 4, str, {fill: color, fs: fs, anchor: "middle"});
  return p;
}
function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
  var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6, fill: "none"};
  if (dash) a["stroke-dasharray"] = dash;
  if (markerId) a["marker-end"] = "url(#" + markerId + ")";
  return S("line", a, g);
}
function bar(g, x, yTop, w, yBase, color, valTx, label) {
  var p = S("g", {}, g);
  var h = Math.max(0, yBase - yTop);
  S("rect", {x: x, y: yTop, width: w, height: h, rx: 3, fill: color, opacity: 0.85}, p);
  if (valTx) TX(p, x + w / 2, yTop - 6, valTx, {fill: color, fs: 13, anchor: "middle", w: 700});
  if (label) TX(p, x + w / 2, yBase + 16, label, {fill: C.sub, fs: 12, anchor: "middle"});
  return p;
}

var STEPS = [
  {
    cap: "Condition by replacement: overwrite the known pixels",
    foot: "the network never sees the mask - it only appears in the merge",
    build: function (g, t) {
      var top = [], bot = [], merge = [], i;
      var src = panel(g, 40, 120, 100, 48, null, C.red);
      TX(src, 90, 149, "Input x0", {fs: 13, w: 700, anchor: "middle"});
      var noised = panel(g, 300, 120, 130, 48, null, C.teal);
      TX(noised, 365, 142, "sqrt(alpha_b)*x0", {fs: 12, anchor: "middle"});
      TX(noised, 365, 159, "+ noise  (closed form)", {fs: 10, fill: C.sub, anchor: "middle"});
      var msk = panel(g, 470, 120, 80, 48, null, C.line);
      TX(msk, 510, 149, "x mask m", {fs: 12, anchor: "middle"});
      var known = panel(g, 590, 120, 120, 48, null, C.teal);
      TX(known, 650, 142, "known pixels", {fs: 12, w: 700, anchor: "middle"});
      TX(known, 650, 158, "always TRUE", {fs: 10, fill: C.sub, anchor: "middle"});
      var xt = panel(g, 40, 250, 100, 48, null, C.blue);
      TX(xt, 90, 279, "x_t", {fs: 13, w: 700, anchor: "middle"});
      var den = panel(g, 300, 250, 130, 48, null, C.blue);
      TX(den, 365, 279, "mu_theta(x_t, t)", {fs: 12, anchor: "middle"});
      var msk2 = panel(g, 470, 250, 80, 48, null, C.line);
      TX(msk2, 510, 279, "x (1-m)", {fs: 12, anchor: "middle"});
      var hole = panel(g, 590, 250, 120, 48, null, C.purple);
      TX(hole, 650, 272, "hole pixels", {fs: 12, w: 700, anchor: "middle"});
      TX(hole, 650, 288, "generated", {fs: 10, fill: C.sub, anchor: "middle"});
      top.push(src, noised, msk, known);
      bot.push(xt, den, msk2, hole);
      var tf = [arrow(g, 140, 144, 296, 144, C.sub, "arrS"), arrow(g, 430, 144, 466, 144, C.sub, "arrS"), arrow(g, 550, 144, 586, 144, C.sub, "arrS")];
      var bf = [arrow(g, 140, 274, 296, 274, C.sub, "arrS"), arrow(g, 430, 274, 466, 274, C.sub, "arrS"), arrow(g, 550, 274, 586, 274, C.sub, "arrS")];
      var add = S("g", {}, g);
      S("circle", {cx: 782, cy: 223, r: 14, fill: C.bg, stroke: C.ink, "stroke-width": 1.6}, add);
      TX(add, 782, 229, "+", {fs: 17, w: 700, anchor: "middle"});
      var out = panel(g, 730, 320, 130, 48, null, C.orange);
      TX(out, 795, 342, "x_{t-1}", {fs: 13, w: 700, anchor: "middle"});
      TX(out, 795, 358, "merged image", {fs: 10, fill: C.sub, anchor: "middle"});
      merge.push(add, out, arrow(g, 710, 144, 770, 216, C.teal, "arrT"), arrow(g, 710, 274, 770, 231, C.purple, "arrP"), arrow(g, 795, 320, 795, 300, C.orange, "arrO"));
      var loop = [arrow(g, 730, 344, 90, 344, C.orange, "arrO", "4 4"), arrow(g, 90, 344, 90, 302, C.orange, "arrO", "4 4"), TX(g, 360, 336, "Next iteration: merged image becomes x_t", {fs: 12, fill: C.orange})];
      var note = [TX(g, 40, 410, "one reverse step = re-sample known from q, denoise unknown with the net, merge with m", {fs: 13, fill: C.sub}),
                  TX(g, 40, 434, "no mask-conditional training - ANY mask shape works, because m only gates the merge", {fs: 13, fill: C.ink})];
      for (var ti = 0; ti < top.length; ti++) fade([top[ti]], ease((t - ti * 0.06) / 0.16));
      fade(tf, ease((t - 0.28) / 0.15));
      for (var bi = 0; bi < bot.length; bi++) fade([bot[bi]], ease((t - 0.4 - bi * 0.05) / 0.15));
      fade(bf, ease((t - 0.62) / 0.12));
      fade(merge, ease((t - 0.72) / 0.14));
      fade(loop.concat(note), ease((t - 0.85) / 0.15));
    }
  },
  {
    cap: "DDPM: noise the image, then learn to denoise it back",
    foot: "RePaint reuses an OFF-THE-SHELF unconditional DDPM - T = 250 steps",
    build: function (g, t) {
      var els = [];
      var clean = panel(g, 60, 170, 95, 60, null, C.teal);
      TX(clean, 107, 196, "x_0", {fs: 14, w: 700, anchor: "middle"});
      TX(clean, 107, 214, "clean image", {fs: 10, fill: C.sub, anchor: "middle"});
      var dots = [[1,2],[3,5],[6,9],[11,14],[16,20],[22,28]];
      var nx = [200, 300, 400, 500, 600, 690];
      for (var i = 0; i < 6; i++) {
        var sq = S("g", {}, g);
        S("rect", {x: nx[i], y: 172, width: 62, height: 56, rx: 6, fill: C.panel, stroke: C.line, "stroke-width": 1.2}, sq);
        for (var d = 0; d < dots[i][0]; d++) {
          var px = nx[i] + 6 + ((d * 17) % 50), py = 178 + ((d * 23) % 44);
          S("circle", {cx: px, cy: py, r: 1.4, fill: C.dim}, sq);
        }
        els.push(sq);
      }
      var noisy = panel(g, 790, 170, 110, 60, null, C.purple);
      TX(noisy, 845, 196, "x_T", {fs: 14, w: 700, anchor: "middle"});
      TX(noisy, 845, 214, "pure noise", {fs: 10, fill: C.sub, anchor: "middle"});
      var fwd = [arrow(g, 165, 150, 830, 150, C.orange, "arrO"), TX(g, 400, 138, "forward q: add noise, T steps (fixed, no learning)", {fs: 13, fill: C.orange})];
      var rev = [arrow(g, 830, 260, 165, 260, C.teal, "arrT"), TX(g, 400, 284, "reverse p_theta: denoise with a trained network", {fs: 13, fill: C.teal})];
      var eq1 = TX(g, 60, 340, "q(x_t | x_{t-1}) = N( sqrt(1 - beta_t) x_{t-1},  beta_t I )        (Eq. 1)", {fs: 14, fill: C.ink});
      var eq2 = TX(g, 60, 370, "q(x_t | x_0)   = N( sqrt(alpha_bar_t) x_0,  (1 - alpha_bar_t) I )   (Eq. 7, closed form)", {fs: 14, fill: C.orange});
      var note = TX(g, 60, 410, "Eq. 7 is the enabler: noised versions of the TRUE image can be sampled directly at any t.", {fs: 13, fill: C.sub});
      fade([clean].concat(els.slice(0, 2)), ease(t / 0.3));
      fade(els.slice(2).concat([noisy]), ease((t - 0.2) / 0.3));
      fade(fwd, ease((t - 0.45) / 0.18));
      fade(rev, ease((t - 0.6) / 0.18));
      fade([eq1], ease((t - 0.72) / 0.14));
      fade([eq2, note], ease((t - 0.84) / 0.16));
    }
  },
  {
    cap: "One pass is not enough: texture yes, semantics no",
    foot: "the known region is re-drawn WITHOUT seeing the fill - so the image never harmonizes",
    build: function (g, t) {
      var L = [], R = [], i;
      var pL = panel(g, 50, 120, 400, 230, "one pass (n = 1)", C.line);
      var img1 = S("g", {}, pL);
      S("rect", {x: 80, y: 160, width: 120, height: 110, rx: 6, fill: "#1a2330", stroke: C.line}, img1);
      S("circle", {cx: 120, cy: 200, r: 16, fill: "none", stroke: C.sub, "stroke-width": 1.4}, img1);
      S("circle", {cx: 165, cy: 200, r: 16, fill: "none", stroke: C.sub, "stroke-width": 1.4}, img1);
      var h1 = S("rect", {x: 115, y: 225, width: 60, height: 38, rx: 4, fill: C.red, opacity: 0.25}, img1);
      TX(img1, 145, 248, "mask", {fs: 10, fill: C.red, anchor: "middle"});
      var img2 = S("g", {}, pL);
      S("rect", {x: 280, y: 160, width: 120, height: 110, rx: 6, fill: "#1a2330", stroke: C.line}, img2);
      S("circle", {cx: 320, cy: 200, r: 16, fill: "none", stroke: C.sub, "stroke-width": 1.4}, img2);
      S("circle", {cx: 365, cy: 200, r: 16, fill: "none", stroke: C.sub, "stroke-width": 1.4}, img2);
      for (i = 0; i < 7; i++) {
        S("path", {d: "M " + (288 + i * 14) + " 230 q 4 -8 8 0 q 4 8 8 0", fill: "none", stroke: C.red, "stroke-width": 1.3, opacity: 0.8}, img2);
      }
      var xr = S("g", {}, pL);
      arrow(pL, 210, 215, 268, 215, C.sub, "arrS");
      S("line", {x1: 292, y1: 232, x2: 388, y2: 262, stroke: C.red, "stroke-width": 2.4}, xr);
      S("line", {x1: 388, y1: 232, x2: 292, y2: 262, stroke: C.red, "stroke-width": 2.4}, xr);
      TX(pL, 110, 300, "fill = more fur", {fs: 12, fill: C.red, w: 700});
      TX(pL, 110, 320, "right texture, wrong content", {fs: 11, fill: C.sub});
      var c1 = chip(g, 280, 300, "texture OK", C.teal, 12);
      var c2 = chip(g, 280, 330, "semantics WRONG", C.red, 12);
      L.push(pL, img1, img2, xr, c1, c2);
      var pR = panel(g, 490, 120, 420, 230, "why: the context forgets the fill", C.line);
      var nA = S("g", {}, pR);
      S("rect", {x: 520, y: 160, width: 170, height: 44, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.2}, nA);
      TX(nA, 605, 178, "re-sample known", {fs: 12, anchor: "middle", fill: C.teal});
      TX(nA, 605, 194, "from x0  (Eq. 7)", {fs: 10, anchor: "middle", fill: C.sub});
      var nB = S("g", {}, pR);
      S("rect", {x: 730, y: 160, width: 160, height: 44, rx: 8, fill: C.panel, stroke: C.blue, "stroke-width": 1.2}, nB);
      TX(nB, 810, 178, "denoise whole", {fs: 12, anchor: "middle", fill: C.blue});
      TX(nB, 810, 194, "image -> fresh fill", {fs: 10, anchor: "middle", fill: C.sub});
      var nC = S("g", {}, pR);
      S("rect", {x: 615, y: 255, width: 180, height: 44, rx: 8, fill: C.panel, stroke: C.red, "stroke-width": 1.2}, nC);
      TX(nC, 705, 273, "next step: known re-drawn", {fs: 11, anchor: "middle", fill: C.red});
      TX(nC, 705, 289, "fill ignored -> loop", {fs: 10, anchor: "middle", fill: C.sub});
      var fl = [arrow(pR, 690, 182, 726, 182, C.sub, "arrS"), arrow(pR, 810, 204, 810, 240, C.dim, "arrS"), arrow(pR, 810, 240, 800, 255, C.dim, "arrS"), arrow(pR, 615, 277, 560, 277, C.dim, "arrS"), arrow(pR, 560, 277, 560, 208, C.dim, "arrS")];
      R.push(pR, nA, nB, nC);
      var note = [TX(g, 50, 390, "and beta_t shrinks per step: late mistakes can no longer be corrected", {fs: 13, fill: C.sub}),
                  TX(g, 50, 414, "the two halves never converge to one consistent image", {fs: 13, fill: C.red})];
      for (var li = 0; li < L.length; li++) fade([L[li]], ease((t - li * 0.05) / 0.16));
      fade(fl, ease((t - 0.4) / 0.2));
      for (var ri = 0; ri < R.length; ri++) fade([R[ri]], ease((t - 0.3 - ri * 0.08) / 0.18));
      fade(note, ease((t - 0.75) / 0.25));
    }
  },
  {
    cap: "The fix: resample - jump back and forth in time",
    foot: "re-noise the MERGED image; generated structure survives, so the next round harmonizes",
    build: function (g, t) {
      var els = [], i;
      var pL = panel(g, 50, 120, 380, 250, "one timestep, U = 10 rounds", C.line);
      var ax = S("g", {}, pL);
      S("line", {x1: 90, y1: 260, x2: 390, y2: 260, stroke: C.dim, "stroke-width": 1.4}, ax);
      TX(ax, 82, 280, "t", {fs: 12, fill: C.sub});
      TX(ax, 382, 280, "t-1", {fs: 12, fill: C.sub});
      var dn = arrow(pL, 110, 245, 350, 245, C.teal, "arrT");
      TX(pL, 180, 232, "denoise", {fs: 12, fill: C.teal});
      var jb = [];
      jb.push(S("path", {d: "M 330 238 C 310 195 230 195 210 238", fill: "none", stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "4 3"}, pL));
      jb.push(arrow(pL, 212, 236, 210, 240, C.orange, "arrO"));
      TX(pL, 225, 190, "re-noise: jump BACK", {fs: 12, fill: C.orange});
      var rounds = [];
      for (i = 0; i < 10; i++) rounds.push(chip(pL, 85 + i * 30, 310, "r" + (i + 1), i === 9 ? C.teal : C.dim, 11));
      TX(pL, 85, 350, "each round: replace known, denoise, merge, jump back", {fs: 11, fill: C.sub});
      els.push(pL, ax, dn);
      var pR = panel(g, 470, 120, 440, 250, "fill harmonizes with more rounds", C.line);
      var clarity = [
        {x: 500, hatch: 7, feat: 0, lab: "n = 1"},
        {x: 605, hatch: 4, feat: 1, lab: "n = 2"},
        {x: 710, hatch: 2, feat: 2, lab: "n = 5"},
        {x: 815, hatch: 0, feat: 3, lab: "n = 10"}
      ];
      for (i = 0; i < clarity.length; i++) {
        var c = clarity[i];
        var img = S("g", {}, pR);
        S("rect", {x: c.x, y: 160, width: 85, height: 110, rx: 6, fill: "#1a2330", stroke: C.line}, img);
        S("circle", {cx: c.x + 28, cy: 195, r: 10, fill: "none", stroke: C.sub, "stroke-width": 1.2}, img);
        S("circle", {cx: c.x + 58, cy: 195, r: 10, fill: "none", stroke: C.sub, "stroke-width": 1.2}, img);
        for (var h = 0; h < c.hatch; h++) {
          S("path", {d: "M " + (c.x + 18 + h * 11) + " 232 q 4 -7 8 0 q 4 7 8 0", fill: "none", stroke: C.red, "stroke-width": 1.2, opacity: 0.7}, img);
        }
        if (c.feat >= 1) S("circle", {cx: c.x + 43, cy: 228, r: 5, fill: "none", stroke: C.teal, "stroke-width": 1.4}, img);
        if (c.feat >= 2) {
          S("circle", {cx: c.x + 28, cy: 195, r: 3, fill: C.teal}, img);
          S("circle", {cx: c.x + 58, cy: 195, r: 3, fill: C.teal}, img);
        }
        if (c.feat >= 3) S("path", {d: "M " + (c.x + 28) + " 245 q 15 10 30 0", fill: "none", stroke: C.teal, "stroke-width": 1.6}, img);
        TX(pR, c.x + 42, 292, c.lab, {fs: 12, anchor: "middle", fill: i === 3 ? C.teal : C.sub, w: i === 3 ? 700 : 400});
        els.push(img);
      }
      var c1 = chip(g, 520, 315, "saturates ~ n = 10", C.teal, 12);
      var c2 = chip(g, 700, 315, "paper default: r = 10, j = 10", C.orange, 12);
      var note = [TX(g, 50, 410, "re-noising preserves most generated structure - one noise addition is enough to let it inform the fill", {fs: 13, fill: C.sub}),
                  TX(g, 50, 434, "unlike 'slowing down' (more, smaller steps), which never re-exposes the context to the fill", {fs: 13, fill: C.red})];
      var ti;
      for (ti = 0; ti < 3; ti++) fade([els[ti]], ease((t - ti * 0.08) / 0.2));
      fade(jb, ease((t - 0.3) / 0.2));
      fade(rounds, ease((t - 0.42) / 0.25));
      for (ti = 0; ti < 4; ti++) fade([els[3 + ti]], ease((t - 0.5 - ti * 0.08) / 0.15));
      fade([c1, c2], ease((t - 0.8) / 0.12));
      fade(note, ease((t - 0.88) / 0.12));
    }
  },
  {
    cap: "Users prefer RePaint - above all on masks GANs fail",
    foot: "CelebA-HQ, 100 test images, blinded 5-vote study: share of votes for the best challenger vs RePaint as reference",
    build: function (g, t) {
      var rows = [
        {m: "Wide", v: 41.8, who: "LaMa", c: C.dim},
        {m: "Narrow", v: 33.8, who: "LaMa", c: C.dim},
        {m: "SR 2x", v: 9.8, who: "DeepFill", c: C.dim},
        {m: "Alt. Lines", v: 20.6, who: "LaMa", c: C.dim},
        {m: "Half", v: 35.6, who: "LaMa", c: C.orange},
        {m: "Expand", v: 24.7, who: "LaMa", c: C.orange}
      ];
      var els = [], i;
      var scale = 620 / 100;
      var ref = S("g", {}, g);
      S("line", {x1: 230 + 100 * scale, y1: 118, x2: 230 + 100 * scale, y2: 396, stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "5 4"}, ref);
      TX(ref, 230 + 100 * scale + 8, 132, "RePaint = 100% (reference)", {fs: 12, fill: C.teal});
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 40;
        var row = S("g", {}, g);
        TX(row, 60, y + 15, rows[i].m, {fs: 13, fill: C.ink, w: 700});
        S("rect", {x: 230, y: y, width: rows[i].v * scale, height: 22, rx: 3, fill: rows[i].c, opacity: 0.85}, row);
        TX(row, 236 + rows[i].v * scale, y + 16, rows[i].v.toFixed(1) + "%  " + rows[i].who, {fs: 12, fill: rows[i].c, w: 700});
        els.push(row);
      }
      var c1 = chip(g, 60, 415, "wins Wide + Narrow at 95% significance", C.teal, 12);
      var c2 = chip(g, 380, 415, "thin masks: 73 - 99% of votes", C.teal, 12);
      var note = [TX(g, 60, 460, "LaMa beats RePaint's LPIPS on Half/Expand: valid alternative completions, penalized by distance metrics", {fs: 12, fill: C.sub})];
      for (i = 0; i < els.length; i++) fade([els[i], ], ease((t - i * 0.09) / 0.14));
      fade([ref], ease((t - 0.1) / 0.2));
      fade([c1, c2], ease((t - 0.75) / 0.15));
      fade(note, ease((t - 0.87) / 0.13));
    }
  },
  {
    cap: "Spend compute on resampling, not on more steps",
    foot: "Table 2 (ImageNet, LaMa-Wide, 32 images): LPIPS, lower is better",
    build: function (g, t) {
      var p1 = panel(g, 55, 115, 405, 225, "slowing down: more diffusion steps", C.line);
      var sd = [[250, 0.168], [500, 0.167], [750, 0.179], [1000, 0.161]];
      var e1 = [], i;
      for (i = 0; i < 4; i++) {
        var h1 = (sd[i][1] - 0.10) * 1800;
        e1.push(bar(p1, 100 + i * 90, 310 - h1, 56, 310, C.dim, sd[i][1].toFixed(3), "T=" + sd[i][0]));
      }
      var p2 = panel(g, 500, 115, 405, 225, "resampling: more jump rounds", C.line);
      var rs = [[1, 0.168], [2, 0.148], [3, 0.142], [4, 0.134]];
      var e2 = [];
      for (i = 0; i < 4; i++) {
        var h2 = (rs[i][1] - 0.10) * 1800;
        e2.push(bar(p2, 545 + i * 90, 310 - h2, 56, 310, i === 3 ? C.teal : C.blue, rs[i][1].toFixed(3), "r=" + rs[i][0]));
      }
      var d1 = TX(g, 300, 375, "4x steps: 0.168 -> 0.161", {fs: 15, fill: C.dim, w: 700, anchor: "middle"});
      var d2 = TX(g, 745, 375, "4x rounds: 0.168 -> 0.134", {fs: 15, fill: C.teal, w: 700, anchor: "middle"});
      var c1 = chip(g, 60, 405, "same budget, resampling wins", C.teal, 13);
      var note = [TX(g, 60, 445, "vs SDEdit's resampling schedule: over 53% lower LPIPS on super-resolution masks (Table 4)", {fs: 13, fill: C.sub}),
                  TX(g, 60, 467, "final schedule: T = 250 steps, r = 10 rounds, jump j = 10", {fs: 13, fill: C.orange})];
      fade([p1].concat(e1), ease(t / 0.35));
      fade([d1], ease((t - 0.25) / 0.15));
      fade([p2].concat(e2), ease((t - 0.4) / 0.3));
      fade([d2, c1], ease((t - 0.7) / 0.15));
      fade(note, ease((t - 0.85) / 0.15));
    }
  }
];

var DUR = 2600, HOLD = 500;
var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var idx = 0, t0 = 0, raf = 0, playing = true, btnG = null, btnTx = null;

function draw() {
  while (stage.lastChild) stage.removeChild(stage.lastChild);
  var s = STEPS[idx];
  titleTx.textContent = s.cap;
  footerTx.textContent = s.foot;
  btnTx.textContent = playing ? "pause" : "play";
  var g = S("g", {}, stage);
  s.build(g, playing ? clamp((performance.now() - t0) / DUR) : 1);
}
function frame() {
  if (playing) {
    var el = performance.now() - t0;
    if (el > DUR + HOLD) { idx = (idx + 1) % STEPS.length; t0 = performance.now(); draw(); }
  }
  raf = requestAnimationFrame(frame);
}
function go(i) { idx = ((i % STEPS.length) + STEPS.length) % STEPS.length; t0 = performance.now(); draw(); }
function btn(parent, x, label, fn) {
  var g = S("g", {cursor: "pointer"}, parent);
  S("rect", {x: x, y: 452, width: 74, height: 26, rx: 13, fill: C.panel, stroke: C.line, "stroke-width": 1.2}, g);
  var tx = S("text", {x: x + 37, y: 470, fill: C.sub, "font-size": 13, "text-anchor": "middle", "font-family": "ui-monospace, Menlo, monospace"}, g);
  tx.textContent = label;
  g.onclick = fn;
  return tx;
}

function mount(rootEl) {
  root = rootEl;
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "background:" + C.bg + ";border-radius:10px;overflow:hidden;font-family:system-ui,sans-serif;";
  svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block"}, wrap);
  var defs = S("defs", {}, svg);
  var mk = function (id, color) {
    var m = S("marker", {id: id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0,0 L10,5 L0,10 z", fill: color}, m);
  };
  mk("arrS", C.sub); mk("arrT", C.teal); mk("arrR", C.red); mk("arrP", C.purple); mk("arrB", C.blue); mk("arrO", C.orange);
  S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
  titleTx = TX(svg, 40, 54, "", {fs: 26, w: 800});
  subTx = TX(svg, 40, 84, "Lugmayr et al., CVPR 2022 - RePaint: Inpainting using Denoising Diffusion Probabilistic Models", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  var prev = btn(svg, 740, "prev", function () { go(idx - 1); });
  btnTx = btn(svg, 824, "pause", function () { playing = !playing; if (playing) t0 = performance.now(); btnTx.textContent = playing ? "pause" : "play"; });
  btn(svg, 908, "next", function () { go(idx + 1); });
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
  t0 = performance.now();
  draw();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
  root._pwaDestroy = function () { cancelAnimationFrame(raf); };
  root.appendChild(wrap);
}
window.PaperAnim = {mount: mount};
})();