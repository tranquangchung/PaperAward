(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  // ---------- Scene 1: editing by inversion is a detour ----------
  function build1(g) {
    picGlyph(g, 90, 190, 130, 100);
    TX(155, 316, "X_src", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(155, 336, "source image + prompt", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    picGlyph(g, 740, 190, 130, 100);
    TX(805, 316, "X_tar", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(805, 336, "target prompt", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    const blob = el("g", { opacity: 0 }, g);
    el("ellipse", { cx: 480, cy: 240, rx: 82, ry: 56, fill: C.violet, opacity: 0.16 }, blob);
    el("ellipse", { cx: 480, cy: 240, rx: 54, ry: 37, fill: C.violet, opacity: 0.24 }, blob);
    el("ellipse", { cx: 480, cy: 240, rx: 27, ry: 19, fill: C.violet, opacity: 0.4 }, blob);
    TX(480, 246, "N(0,1)", { fill: C.violet, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, blob);
    TX(480, 318, "one shared noise", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, blob);
    const a1 = el("g", { opacity: 0 }, g);
    arrow(235, 240, 390, 240, C.red, a1);
    TX(312, 224, "forward ODE", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, a1);
    TX(312, 264, "prompt: source", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, a1);
    const a2 = el("g", { opacity: 0 }, g);
    arrow(570, 240, 727, 240, C.red, a2);
    TX(648, 224, "reverse ODE", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, a2);
    TX(648, 264, "prompt: target", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, a2);
    const cost = el("g", { opacity: 0 }, g);
    TX(480, 366, "two full ODE solves per edit - and paired samples forced through the SAME noise", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, cost);
    const bn = banner(g, "Editing by inversion is a detour", "invert with the source prompt, then re-generate with the target prompt", C.red, 400);
    return {
      update: function (t) {
        fade(bn, t, 0.08, 0.3);
        fade(a1, t, 0.15, 0.35);
        fade(blob, t, 0.35, 0.55);
        fade(a2, t, 0.55, 0.75);
        fade(cost, t, 0.78, 0.95);
      }
    };
  }

  // ---------- Scene 2: FlowEdit's direct velocity-difference path ----------
  function build2(g) {
    picGlyph(g, 90, 160, 120, 92);
    TX(150, 274, "X_src", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(150, 292, "source image", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    picGlyph(g, 750, 160, 120, 92);
    TX(810, 274, "X_tar", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(810, 292, "edited image", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    const pth = el("g", { opacity: 0 }, g);
    el("line", { x1: 225, y1: 206, x2: 728, y2: 206, stroke: C.green, "stroke-width": 5, opacity: 0.85 }, pth);
    arrow(690, 206, 742, 206, C.green, pth);
    TX(480, 188, "Z_FE: direct, noise-free path", { fill: C.green, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, pth);
    const lp = el("g", { opacity: 0 }, g);
    TX(480, 300, "one loop iteration:", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, lp);
    const labels = [
      ["fresh noise  N ~ N(0,1)", C.blue],
      ["Z_src = (1-t)*X_src + t*N", C.blue],
      ["Z_tar = Z_FE + Z_src - X_src", C.teal],
      ["V_delta = V_tar - V_src", C.violet],
      ["Z_FE += dt * V_delta", C.green]
    ];
    const bw = [160, 175, 195, 160, 145];
    const bxs = [];
    let cx0 = 38;
    for (let i = 0; i < 5; i++) { bxs.push(cx0); cx0 += bw[i] + 12; }
    const boxes = [];
    for (let i = 0; i < 5; i++) {
      const bx = bxs[i];
      const bg = el("g", { opacity: 0 }, g);
      box(bg, bx, 310, bw[i], 48, labels[i][0], labels[i][1], i === 2 ? 11 : 11.5);
      boxes.push(bg);
      if (i < 4) arrow(bx + bw[i], 334, bx + bw[i] + 12, 334, C.dim, bg);
    }
    const bn = banner(g, "FlowEdit replaces the detour with a velocity difference", "same five operations, repeated nmax times - the model stays frozen", C.green, 400);
    return {
      update: function (t) {
        fade(bn, t, 0.08, 0.3);
        fade(pth, t, 0.15, 0.45);
        fade(lp, t, 0.4, 0.5);
        for (let i = 0; i < 5; i++) fade(boxes[i], t, 0.45 + i * 0.1, 0.58 + i * 0.1);
      }
    };
  }

  // ---------- Scene 3: toy 2-D modes (Fig. 3 concept) ----------
  function build3(g) {
    panel(g, 50, 120, 400, 240, C.line);
    TX(250, 148, "editing by inversion", { fill: C.red, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, g);
    panel(g, 510, 120, 400, 240, C.line);
    TX(710, 148, "FlowEdit", { fill: C.green, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, g);
    const blob = el("g", { opacity: 0 }, g);
    el("ellipse", { cx: 250, cy: 245, rx: 58, ry: 40, fill: C.violet, opacity: 0.18 }, blob);
    el("ellipse", { cx: 250, cy: 245, rx: 32, ry: 22, fill: C.violet, opacity: 0.3 }, blob);
    TX(250, 250, "Gaussian", { fill: C.violet, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, blob);
    const arrs = el("g", { opacity: 0 }, g);
    arrow(120, 296, 226, 258, C.red, arrs);
    arrow(330, 196, 272, 234, C.red, arrs);
    arrow(228, 234, 292, 176, C.red, arrs);
    arrow(272, 258, 158, 246, C.red, arrs);
    const arrs2 = el("g", { opacity: 0 }, g);
    arrow(580, 296, 630, 258, C.green, arrs2);
    arrow(820, 196, 772, 172, C.green, arrs2);
    function mkDot(parent, sx, sy, tx, ty, c1, c2, via, mx, my) {
      const d = { el: el("circle", { cx: sx, cy: sy, r: 7, fill: c1, opacity: 0 }, parent), sx: sx, sy: sy, tx: tx, ty: ty, c1: c1, c2: c2, via: via, mx: mx || 0, my: my || 0 };
      return d;
    }
    const dotsL = [
      mkDot(g, 110, 300, 300, 160, C.blue, C.red, true, 244, 250),
      mkDot(g, 132, 316, 300, 160, C.blue, C.red, true, 256, 242),
      mkDot(g, 330, 190, 150, 245, C.red, C.blue, true, 256, 240),
      mkDot(g, 352, 206, 150, 245, C.red, C.blue, true, 244, 248)
    ];
    const dotsR = [
      mkDot(g, 570, 300, 620, 245, C.blue, C.blue, false),
      mkDot(g, 592, 316, 640, 232, C.blue, C.blue, false),
      mkDot(g, 820, 190, 760, 160, C.red, C.red, false),
      mkDot(g, 842, 206, 782, 172, C.red, C.red, false)
    ];
    function moveAll(list, t, a, b) {
      const p = seg(t, a, b);
      const fo = seg(t, 0.12, 0.28);
      for (let i = 0; i < list.length; i++) {
        const d = list[i];
        let x, y, f;
        if (d.via) {
          if (p < 0.5) { const q = p * 2; x = d.sx + (d.mx - d.sx) * q; y = d.sy + (d.my - d.sy) * q; f = d.c1; }
          else { const q = (p - 0.5) * 2; x = d.mx + (d.tx - d.mx) * q; y = d.my + (d.ty - d.my) * q; f = d.c2; }
        } else { x = d.sx + (d.tx - d.sx) * p; y = d.sy + (d.ty - d.sy) * p; f = d.c1; }
        d.el.setAttribute("cx", x);
        d.el.setAttribute("cy", y);
        d.el.setAttribute("fill", f);
        d.el.setAttribute("opacity", fo);
      }
    }
    const lab1 = el("g", { opacity: 0 }, g);
    TX(250, 344, "modes intermix through one Gaussian", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, lab1);
    const lab2 = el("g", { opacity: 0 }, g);
    TX(710, 344, "modes stay separated - lower transport cost", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, lab2);
    const bn = banner(g, "Toy experiment: the detour costs more", "2-D source modes -> target modes; transport cost = average squared distance (Fig. 3)", C.violet, 400);
    return {
      update: function (t) {
        fade(bn, t, 0.05, 0.25);
        fade(blob, t, 0.1, 0.3);
        fade(arrs, t, 0.15, 0.4);
        fade(arrs2, t, 0.2, 0.45);
        moveAll(dotsL, t, 0.25, 0.85);
        moveAll(dotsR, t, 0.25, 0.85);
        fade(lab1, t, 0.8, 0.92);
        fade(lab2, t, 0.8, 0.92);
      }
    };
  }  // ---------- Scene 4: Algorithm 1 in full ----------
  function build4(g) {
    panel(g, 50, 110, 560, 280, C.line);
    const lines = [
      "# Step 1   Z_fe[t_nmax] = X_src            (init at image)",
      "# Step 2   for i = nmax down to 1:",
      "# Step 3     N ~ Normal(0, 1)               (fresh noise)",
      "# Step 4     Z_src[ti] = (1-ti)*X_src + ti*N",
      "# Step 5     Z_tar[ti] = Z_fe[ti] + Z_src[ti] - X_src",
      "# Step 6     V_d = V_tar(Z_tar,ti) - V_src(Z_src,ti)",
      "# Step 7     Z_fe[t(i-1)] = Z_fe[ti] + (t(i-1)-ti)*V_d",
      "# Step 8   decode Z_fe[0]  ->  X_tar"
    ];
    const mono = { "font-family": "ui-monospace, Menlo, Consolas, monospace", "font-size": 13.5 };
    const lgs = [];
    for (let i = 0; i < 8; i++) {
      const lg = el("g", { opacity: 0 }, g);
      TX(68, 152 + i * 30, lines[i], Object.assign({ fill: i === 1 || i === 7 ? C.dim : C.ink }, mono), lg);
      lgs.push(lg);
    }
    const hi = el("rect", { x: 58, y: 132, width: 544, height: 26, rx: 5, fill: C.amber, opacity: 0 }, g);
    panel(g, 640, 110, 270, 280, C.line);
    box(g, 665, 140, 220, 40, "edit path  Z_fe", C.blue, 13);
    arrow(775, 182, 775, 212, C.dim, g);
    box(g, 665, 214, 220, 40, "+ dt * (V_tar - V_src)", C.violet, 13);
    arrow(775, 256, 775, 286, C.dim, g);
    box(g, 665, 288, 220, 40, "next Z_fe   (t decreases)", C.green, 13);
    const note = el("g", { opacity: 0 }, g);
    TX(775, 356, "N_t fresh each step;", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    TX(775, 374, "the SAME noise feeds both sides", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, note);
    const bn = banner(g, "Eight lines, frozen weights", "the loop is the whole method - no inversion, no optimization, no training", C.amber, 400);
    return {
      update: function (t) {
        fade(bn, t, 0.05, 0.25);
        for (let i = 0; i < 8; i++) fade(lgs[i], t, 0.08 + i * 0.07, 0.2 + i * 0.07);
        const idx = Math.min(7, Math.floor(clamp01(t * 1.05) * 8));
        hi.setAttribute("y", 132 + idx * 30);
        hi.setAttribute("opacity", 0.13 * seg(t, 0.1, 0.2));
        fade(note, t, 0.7, 0.85);
      }
    };
  }

  // ---------- Scene 5: practical settings ----------
  function build5(g) {
    panel(g, 60, 120, 380, 230, C.line);
    TX(250, 152, "SD3 medium", { fill: C.blue, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(250, 172, "official weights", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, g);
    panel(g, 470, 120, 380, 230, C.line);
    TX(660, 152, "FLUX.1 dev", { fill: C.violet, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(660, 172, "official weights", { fill: C.dim, "font-size": 11.5, "text-anchor": "middle" }, g);
    function rows(x0, x1, data, t0) {
      const gs = [];
      for (let i = 0; i < data.length; i++) {
        const r = el("g", { opacity: 0 }, g);
        const y = t0 + i * 30;
        TX(x0, y, data[i][0], { fill: C.dim, "font-size": 13 }, r);
        TX(x1, y, data[i][1], { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "end" }, r);
        gs.push(r);
      }
      return gs;
    }
    const rs = rows(90, 410, [["T (timesteps)", "50"], ["nmax (edit starts here)", "33"], ["CFG scale  src / tar", "3.5 / 13.5"], ["navg (noise draws)", "1"]], 206);
    const rs2 = rows(500, 820, [["T (timesteps)", "28"], ["nmax (edit starts here)", "24"], ["guidance  src / tar", "1.5 / 5.5"], ["navg (noise draws)", "1"]], 206);
    const knob = el("g", { opacity: 0 }, g);
    TX(480, 378, "nmax < T skips early timesteps -> weaker edit (the SDEdit-style strength knob)", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, knob);
    const bn = banner(g, "Drop-in for any pretrained flow model", "same equations on SD3 and FLUX - only guidance scales and step counts differ", C.teal, 400);
    return {
      update: function (t) {
        fade(bn, t, 0.05, 0.25);
        for (let i = 0; i < 4; i++) { fade(rs[i], t, 0.15 + i * 0.1, 0.3 + i * 0.1); fade(rs2[i], t, 0.15 + i * 0.1, 0.3 + i * 0.1); }
        fade(knob, t, 0.65, 0.85);
      }
    };
  }

  // ---------- Scene 6: headline result - cats to dogs ----------
  function build6(g) {
    const lg = el("g", { opacity: 0 }, g);
    el("rect", { x: 620, y: 114, width: 14, height: 14, rx: 3, fill: C.red }, lg);
    TX(642, 126, "inversion", { fill: C.dim, "font-size": 12.5 }, lg);
    el("rect", { x: 740, y: 114, width: 14, height: 14, rx: 3, fill: C.green }, lg);
    TX(762, 126, "FlowEdit", { fill: C.dim, "font-size": 12.5 }, lg);
    const groups = [
      { name: "transport MSE", a: 2239, b: 1376, at: "2239", bt: "1376" },
      { name: "LPIPS", a: 0.25, b: 0.15, at: "0.25", bt: "0.15" },
      { name: "FID", a: 55.88, b: 51.14, at: "55.88", bt: "51.14" },
      { name: "KID", a: 0.023, b: 0.017, at: "0.023", bt: "0.017" }
    ];
    const baseY = 380, maxH = 165;
    const bars = [];
    for (let i = 0; i < 4; i++) {
      const cx = 175 + i * 200;
      TX(cx, 168, groups[i].name, { fill: C.ink, "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" }, g);
      const ha = maxH, hb = maxH * groups[i].b / groups[i].a;
      bars.push({ v: vbar(g, cx - 45, baseY, ha, C.red, groups[i].at), i: i, which: "a" });
      bars.push({ v: vbar(g, cx + 45, baseY, hb, C.green, groups[i].bt), i: i, which: "b" });
      el("line", { x1: cx - 88, y1: baseY, x2: cx + 88, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    }
    const note = el("g", { opacity: 0 }, g);
    TX(480, 410, "1000 SD3-generated cats edited to dogs (Sec. 5.3); each pair scaled to its own maximum", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" }, note);
    const bn = banner(g, "FlowEdit wins on every metric", "MSE 1376 vs 2239  |  LPIPS 0.15 vs 0.25  |  FID 51.14 vs 55.88  |  KID 0.017 vs 0.023", C.green, 428);
    return {
      update: function (t) {
        fade(lg, t, 0.05, 0.2);
        fade(bn, t, 0.55, 0.78);
        for (let k = 0; k < bars.length; k++) {
          const b = bars[k];
          const a0 = 0.1 + b.i * 0.11 + (b.which === "b" ? 0.13 : 0);
          grow(b.v, t, a0, a0 + 0.22);
        }
        fade(note, t, 0.85, 0.97);
      }
    };
  }

  const STEPS = [
    {
      build: build1,
      title: "Editing by inversion is a detour",
      subtitle: "The standard paradigm: invert, then re-generate",
      footer: "FlowEdit - ICCV 2025 - Kulikov, Kleiner, Huberman-Spiegelglas, Michaeli - arXiv 2412.08629",
      caption: "Inversion-based editing solves two ODEs: the source image to noise under the source prompt, then noise back to an image under the target prompt. Paired samples must traverse the same Gaussian."
    },
    {
      build: build2,
      title: "FlowEdit: a direct velocity-difference path",
      subtitle: "One ODE from image to image, driven by the prompt difference",
      footer: "FlowEdit - ICCV 2025 - Kulikov, Kleiner, Huberman-Spiegelglas, Michaeli - arXiv 2412.08629",
      caption: "FlowEdit skips inversion: fresh noise interpolated with the source image gives the two velocity fields, whose difference drives a direct, noise-free edit path."
    },
    {
      build: build3,
      title: "Toy problem: who keeps the modes apart?",
      subtitle: "A 2-D toy shows why the detour costs more (Fig. 3)",
      footer: "FlowEdit - ICCV 2025 - Kulikov, Kleiner, Huberman-Spiegelglas, Michaeli - arXiv 2412.08629",
      caption: "Toy experiment (Fig. 3): inversion forces samples through one Gaussian and intermixes the modes; FlowEdit's shared-noise coupling keeps source and target modes separated - a lower transport cost."
    },
    {
      build: build4,
      title: "The whole algorithm: eight lines",
      subtitle: "Algorithm 1 - every symbol as in the paper",
      footer: "FlowEdit - ICCV 2025 - Kulikov, Kleiner, Huberman-Spiegelglas, Michaeli - arXiv 2412.08629",
      caption: "Algorithm 1: initialize at the source image, then loop fresh noise, straight interpolation, shared-noise coupling, the velocity difference, and an exact-width Euler step."
    },
    {
      build: build5,
      title: "Practical settings (paper defaults)",
      subtitle: "Hyperparameters used for the results in Figs. 5-7",
      footer: "FlowEdit - ICCV 2025 - Kulikov, Kleiner, Huberman-Spiegelglas, Michaeli - arXiv 2412.08629",
      caption: "Defaults from Sec. 6: SD3 medium with T=50, nmax=33; FLUX.1 dev with T=28, nmax=24; navg=1 for all main results."
    },
    {
      build: build6,
      title: "Headline result: cats to dogs",
      subtitle: "Quantitative comparison against exact inversion (Fig. 4)",
      footer: "FlowEdit - ICCV 2025 - Kulikov, Kleiner, Huberman-Spiegelglas, Michaeli - arXiv 2412.08629",
      caption: "Cats-to-dogs experiment (Fig. 4): FlowEdit beats exact inversion on transport cost (MSE), LPIPS, FID, and KID over 1000 generated images."
    }
  ];  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
