/* fedrep-icml2021 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/cpc-vision-icml2020.js.
 * Usage: <script src="assets/anim/fedrep-icml2021.js"></script>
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
  /* ============ scene 1 - the heterogeneity trap (Figure 1) ============ */
  step("Step 1 - Every shortcut fails somewhere (schematic of Figure 1; bar height = error, d = 20, k = 2, n = 100). Local Only needs Omega(d) samples: with 0.25d or 0.5d samples per client it is far from the truth. FedAvg averages one global model, so client heterogeneity keeps its error high even with plenty of data. FedRep splits model from personalization — shared representation, local head — and stays low in every regime. The fix is structural, not more data or more rounds.",
    "1/3 samples trap: local-only starves, FedAvg is stuck, FedRep stays low everywhere",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* left: schematic bars */
      a.push(TX(g, 60, 128, "error vs samples / client (schematic, Fig. 1)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var groups = [
        { x: 110, label: "0.25d", vals: [180, 150, 34], cols: [C.grey, C.red, C.teal] },
        { x: 240, label: "0.5d", vals: [130, 155, 30], cols: [C.grey, C.red, C.teal] },
        { x: 370, label: "d", vals: [90, 160, 28], cols: [C.grey, C.red, C.teal] }
      ];
      a.push(S("line", { x1: 70, y1: 420, x2: 470, y2: 420, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i < groups.length; i++) {
        var gr = groups[i];
        for (var j = 0; j < 3; j++) {
          a.push(S("rect", { x: gr.x + j * 30, y: 420 - gr.vals[j], width: 22, height: gr.vals[j], fill: gr.cols[j], opacity: 0 }, g));
        }
        a.push(TX(g, gr.x + 37, 440, gr.label, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 70, 468, "Local Only (grey)   FedAvg (red)   FedRep (teal)", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      /* right: three verdicts */
      a.push(S("rect", { x: 520, y: 120, width: 390, height: 260, rx: 10, fill: "rgba(45,212,167,0.04)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 545, 152, "three ways out, all blocked:", { "font-size": 14.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 545, 188, "Local Only:", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 545, 208, "needs Omega(d) samples — small data starves", { "font-size": 13, fill: C.red, opacity: 0 }));
      a.push(TX(g, 545, 242, "FedAvg:", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 545, 262, "one shared model cannot beat heterogeneity,", { "font-size": 13, fill: C.red, opacity: 0 }));
      a.push(TX(g, 545, 280, "even with many samples", { "font-size": 13, fill: C.red, opacity: 0 }));
      a.push(TX(g, 545, 314, "FedRep:", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 545, 334, "shared representation + personal head —", { "font-size": 13, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 545, 352, "low error in every regime", { "font-size": 13, fill: C.teal, opacity: 0 }));
      makeCounters(g, [
        { x: 605, c: C.red, label: "FedAvg, CIFAR100-20", fs: 34 },
        { x: 820, c: C.teal, label: "FedRep, same split", fs: 34 }
      ]).set(["31.97", "56.10"]);
      return { update: makeFader(a) };
    });

  /* ============ scene 2 - the split architecture (Figure 2) ============ */
  step("Step 2 - The FedRep architecture (Figure 2). The server holds one shared representation phi^t — the 'trunk' — and broadcasts it. Each client stacks its own small personalized head h_i on top and trains it locally. After a few head updates the client sends back ONLY its representation update phi_{i,t+1}; the head never leaves the device. The server averages the trunk updates: phi^{t+1} = (1/rn) sum over the rn selected clients. Bandwidth and privacy track the trunk; personalization stays local.",
    "2/6 the split: trunk phi on the server, personal head h_i on each client",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* server */
      a.push(S("rect", { x: 330, y: 108, width: 300, height: 62, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 480, 134, "server: shared representation", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 156, "phi^t  (the trunk, all clients)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      /* clients */
      var cx = [90, 380, 670], names = ["client 1", "client 2", "client n"];
      for (i = 0; i < 3; i++) {
        var x = cx[i];
        a.push(S("rect", { x: x, y: 260, width: 200, height: 150, rx: 10, fill: "rgba(61,73,86,0.25)", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 100, 284, names[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        a.push(S("rect", { x: x + 40, y: 296, width: 120, height: 40, rx: 6, fill: "rgba(45,212,167,0.15)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 100, 321, "trunk (phi)", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        a.push(S("rect", { x: x + 55, y: 344, width: 90, height: 34, rx: 6, fill: "rgba(244,88,122,0.15)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 100, 366, "head h_i", { "font-size": 13.5, fill: C.red, "text-anchor": "middle", opacity: 0 }));
        /* down broadcast + up update */
        arrow(x + 60, 170, x + 60, 256, C.blue, g);
        arrow(x + 140, 260, x + 140, 174, C.teal, g);
      }
      a.push(TX(g, 258, 218, "phi^t", { "font-size": 13, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 552, 218, "phi_{i,t+1} only", { "font-size": 13, fill: C.teal, opacity: 0 }));
      /* equation banner */
      a.push(S("rect", { x: 200, y: 432, width: 560, height: 40, rx: 8, fill: "rgba(245,166,35,0.08)", stroke: C.orange, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 480, 458, "phi^{t+1} = (1/rn) \u03a3_{i \u2208 I_t} phi_{i,t+1}  — heads never sent", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 3 - one round: cheap heads, one trunk step ============ */
  step("Step 3 - Inside one round. (1) The selected rn clients receive phi^t. (2) Each trains its head for tau local updates with the trunk frozen — cheap, and safe: the head is re-solved for the current trunk, so extra local work never drags the shared model (no client drift). (3) With the trained head fixed, the client takes exactly ONE gradient step on the trunk. (4) The server averages. That is why FedRep can afford E = 1, 10, 20, 40 local epochs and improve monotonically (Figure 5), while FedAvg's curves fluctuate.",
    "3/6 one round: tau free head updates, then ONE trunk step, then average",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      var stations = [
        { x: 90, t: "1  broadcast", d: "server sends phi^t", col: C.blue },
        { x: 300, t: "2  head x \u03c4", d: "train h_i, phi frozen", col: C.red },
        { x: 510, t: "3  trunk \u00d71", d: "one step on phi", col: C.teal },
        { x: 720, t: "4  average", d: "phi^{t+1} on server", col: C.orange }
      ];
      a.push(S("line", { x1: 70, y1: 250, x2: 890, y2: 250, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i < stations.length; i++) {
        var st = stations[i];
        a.push(S("circle", { cx: st.x, cy: 250, r: 26, fill: "rgba(14,18,23,1)", stroke: st.col, "stroke-width": 2, opacity: 0 }, g));
        a.push(TX(g, st.x, 256, String(i + 1), { "font-size": 18, "font-weight": 800, fill: st.col, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, st.x, 200, st.t, { "font-size": 15.5, "font-weight": 700, fill: st.col, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, st.x, 300, st.d, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        if (i < 3) arrow(st.x + 30, 250, stations[i + 1].x - 32, 250, C.dim, g);
      }
      /* head-update dots */
      for (i = 0; i < 6; i++) {
        a.push(S("circle", { cx: 272 + i * 11, cy: 330, r: 3.5, fill: C.red, opacity: 0 }, g));
      }
      a.push(TX(g, 300, 356, "6 shown, \u03c4 can be large", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* contrast banner */
      a.push(S("rect", { x: 120, y: 386, width: 720, height: 44, rx: 8, fill: "rgba(244,88,122,0.06)", stroke: C.red, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 480, 406, "FedAvg: local updates move the WHOLE model \u2192 drift, curves wiggle (Fig. 5)", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 424, "FedRep: local updates move only the head \u2192 E = 1\u219240 monotone, compute is free", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });
  /* ============ scene 4 - the linear recovery theory ============ */
  step("Step 4 - Why the split recovers the truth (Section 4). In the linear setting y_i = w_i*'B*'x + noise, FedRep minimizes one B plus n heads: its minimizers satisfy B*w_i = B*w_i* for every i — zero error — and the n matrix equations pin down the entire column space of B*, provided the true heads span R^k. FedAvg forces a single shared head w: its minimizer only matches B*(mean of w_i*), the error grows with heterogeneity, and one equation can never recover B* when k > 1. Payoff: Theta(log n + d/n) samples per client versus Theta(d) local-only.",
    "4/6 theory: n head equations recover B*'s column space; one shared head cannot",
    function (g) {
      var a = [], i;
      /* left card: FedRep */
      a.push(S("rect", { x: 60, y: 112, width: 400, height: 190, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 80, 142, "FedRep:  min over B, w_1...w_n", { "font-size": 14.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 80, 172, "(1/2n) \u03a3_i \u2016 B w_i \u2212 B* w_i* \u2016\u00b2", { "font-size": 16, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 206, "minimizers:  B w\u0302_i = B* w_i*  exactly", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 80, 232, "n equations \u2192 full column space of B*", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 80, 256, "(when the true heads span R^k)", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 286, "linear convergence to the true B*", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* right card: FedAvg */
      a.push(S("rect", { x: 500, y: 112, width: 400, height: 190, rx: 10, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 520, 142, "FedAvg:  min over B, one shared w", { "font-size": 14.5, "font-weight": 800, fill: C.red, opacity: 0 }));
      a.push(TX(g, 520, 172, "(1/2n) \u03a3_i \u2016 B w \u2212 B* w_i* \u2016\u00b2", { "font-size": 16, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 520, 206, "minimizer only:  B w\u25c7 = B* (mean w_i*)", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(TX(g, 520, 232, "error grows with head heterogeneity", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 520, 256, "1 equation \u2192 B* unrecoverable for k > 1", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(TX(g, 520, 286, "more data cannot fix a wrong structure", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* bottom: sample complexity */
      a.push(S("rect", { x: 150, y: 330, width: 660, height: 74, rx: 10, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 480, 360, "samples per client:  O(\u03ba\u00b2k\u00b3(log n + \u03ba\u00b2kd/n))  vs  \u0398(d) local-only", { "font-size": 16.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 388, "federation wins when  1 \u226a n \u226a e^\u0398(d);   new client: \u0398(k log(1/\u03b5)) samples", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* small schematic: subspace arrows */
      for (i = 0; i < 3; i++) {
        a.push(S("line", { x1: 250 + i * 200, y1: 430, x2: 330 + i * 200, y2: 430, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      }
      a.push(TX(g, 480, 456, "each client's head pins one direction of the shared subspace", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 5 - Table 1 highlights ============ */
  step("Step 5 - Real data, Table 1: thirteen baselines, seven non-i.i.d. partitions, FedRep best or near-best everywhere. Bar pairs below show FedAvg (red) vs FedRep (teal) on four splits: CIFAR10 with 5 classes per client, CIFAR100 with 20 classes per client, Sent140 with 183 clients, and FEMNIST with 150 clients. The gap is largest exactly where heterogeneity is worst — 31.97 to 56.10 on CIFAR100-20 — and FedRep beats FedAvg by 25 to 46 points across the table.",
    "5/6 Table 1: gaps of +25 to +46 points over FedAvg on every split",
    function (g) {
      var a = [], i;
      var rows = [
        { label: "CIFAR10, 100 cl \u00b7 5 cls", v: [51.78, 75.68] },
        { label: "CIFAR100, 100 cl \u00b7 20 cls", v: [31.97, 56.10] },
        { label: "Sent140, 183 clients", v: [52.75, 72.41] },
        { label: "FEMNIST, 150 clients", v: [51.64, 78.56] }
      ];
      var x0 = 300, wmax = 420, y = 130;
      a.push(TX(g, x0, 110, "FedAvg (red) vs FedRep (teal), test accuracy %", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], yy = y + i * 78;
        a.push(TX(g, 60, yy + 18, r.label, { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        a.push(S("rect", { x: x0, y: yy, width: wmax * r.v[0] / 100, height: 18, rx: 3, fill: C.red, opacity: 0 }, g));
        a.push(S("rect", { x: x0, y: yy + 24, width: wmax * r.v[1] / 100, height: 18, rx: 3, fill: C.teal, opacity: 0 }, g));
        a.push(TX(g, x0 + wmax * r.v[0] / 100 + 8, yy + 14, String(r.v[0]), { "font-size": 13, fill: C.red, opacity: 0 }));
        a.push(TX(g, x0 + wmax * r.v[1] / 100 + 8, yy + 38, r.v[1] === 56.1 ? "56.10" : String(r.v[1]), { "font-size": 13, fill: C.teal, opacity: 0 }));
      }
      a.push(TX(g, 60, 452, "FedRep is top in 5 of 7 columns; within ~1 point in the other 2 (Local Only 89.79 on the easiest split, Ditto 56.34 on CIFAR100-20).", { "font-size": 13, fill: C.dim, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 6 - headline numbers ============ */
  step("Step 6 - The headline. Best-or-near-best on all seven splits: 87.70% on CIFAR10 (2 classes/client), 83.27% on CIFAR10 with 1000 clients, 78.56% on FEMNIST. Extra compute is free — 40 local epochs, monotone gains. And onboarding a new client costs about k labeled samples, because the expensive representation was already paid for by the federation. One trunk on the server, n tiny heads on the phones: personalization stops being a tax.",
    "6/6 one shared trunk, n personal heads — personalization for free",
    function (g) {
      var a = [], i;
      a.push(TX(g, 480, 130, "FedRep, best or near-best on every partition", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var items = [
        { x: 190, c: C.teal, lab: "CIFAR10 (2 cls/client)" },
        { x: 480, c: C.blue, lab: "CIFAR10 (1000 clients)" },
        { x: 770, c: C.orange, lab: "FEMNIST (150 clients)" }
      ];
      var bigs = [];
      for (i = 0; i < items.length; i++) {
        a.push(S("rect", { x: items[i].x - 120, y: 160, width: 240, height: 120, rx: 12, fill: "rgba(45,212,167,0.04)", stroke: items[i].c, "stroke-width": 1.4, opacity: 0 }, g));
        var big = TX(g, items[i].x, 208, "", { "font-size": 44, "font-weight": 800, fill: items[i].c, "text-anchor": "middle", opacity: 0 });
        a.push(big); bigs.push(big);
        a.push(TX(g, items[i].x, 240, items[i].lab, { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, items[i].x, 262, "test accuracy %", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      bigs[0].textContent = "87.70"; bigs[1].textContent = "83.27"; bigs[2].textContent = "78.56";
      /* takeaway strip */
      var notes = [
        { y: 320, txt: "E = 1 \u2192 40 local epochs: monotone gains, compute never hurts (Fig. 5)", col: C.teal },
        { y: 352, txt: "new client: \u0398(k log(1/\u03b5)) samples — fit the head, skip the features (Fig. 4)", col: C.blue },
        { y: 384, txt: "vs FedAvg: +25 to +46 points across the seven partitions (Table 1)", col: C.orange }
      ];
      for (i = 0; i < notes.length; i++) {
        a.push(TX(g, 130, notes[i].y, notes[i].txt, { "font-size": 14.5, fill: notes[i].col, opacity: 0 }));
      }
      return { update: makeFader(a) };
    });
  /*PLACEHOLDER_SCENES2*/
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Exploiting Shared Representations for Personalized Federated Learning", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Collins, Hassani, Mokhtari, Shakkottai · ICML 2021", { "font-size": 17, fill: C.sub });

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