// Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments (MADDPG) - Lowe et al., NIPS 2017
// assets/anim/maddpg-neurips2017.js
// engine: edm-neurips2022.js (PaperAnim scene contract)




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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


// ---- scene helpers (local) ----
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function box(g, x, y, w, h, fill, stroke) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: fill, stroke: stroke || "none", "stroke-width": 1.2 }, g);
}

// ---- scene 1: non-stationarity ----
step("The problem: N agents learn at once, so every agent's target keeps moving. A simple cooperative task shows why decentralized learning drowns: the chance a single-sample gradient points the right way is proportional to (0.5)^N (Proposition 1).", "Scene 1 - why decentralized multi-agent RL fails", function (svg) {
  var g = S("g", {}, svg);
  panel(g, 60, 120, 380, 260, C.line);
  TX(g, 250, 145, "the world (fully observed by no one)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  var lm = dot(g, 380, 320, 14, "#3aa76d");
  TX(g, 380, 374, "landmark", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  var a1 = dot(g, 140, 200, 16, C.blue);
  var a2 = dot(g, 220, 300, 16, C.purple);
  var cone1 = S("circle", { cx: 140, cy: 200, r: 70, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-dasharray": "4 4" }, g);
  var cone2 = S("circle", { cx: 220, cy: 300, r: 70, fill: "rgba(167,139,250,0.08)", stroke: C.purple, "stroke-dasharray": "4 4" }, g);
  TX(g, 140, 168, "agent 1", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
  TX(g, 220, 264, "agent 2", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
  TX(g, 250, 405, "each agent sees only its local observation o_i (dashed circles)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  var t1 = TX(g, 500, 150, "while agent 2 updates...", { "font-size": 16, fill: C.ink });
  var t2 = TX(g, 500, 180, "agent 1's reward distribution shifts", { "font-size": 15, fill: C.sub });
  var t3 = TX(g, 500, 210, "-> a moving regression target", { "font-size": 15, fill: C.sub });
  panel(g, 500, 240, 400, 150, C.line);
  TX(g, 520, 268, "P(single-sample gradient is right) ~ (0.5)^N", { "font-size": 15, fill: C.orange });
  var rows = [["N = 2", "25%"], ["N = 4", "6.25%"], ["N = 8", "0.39%"]];
  var rts = [];
  rows.forEach(function (r, i) {
    var tx1 = TX(g, 530, 300 + i * 28, r[0], { "font-size": 15, fill: C.ink, opacity: 0 });
    var tx2 = TX(g, 640, 300 + i * 28, r[1], { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
    rts.push(tx1); rts.push(tx2);
  });
  var note = TX(g, 520, 380, "Proposition 1: uninformed binary-action agents", { "font-size": 12, fill: C.dim, opacity: 0 });
  return {
    update: function (t) {
      var dx = 30 * Math.sin(t * 6.283);
      a1.setAttribute("cx", (140 + dx).toFixed(1));
      cone1.setAttribute("cx", (140 + dx).toFixed(1));
      a2.setAttribute("cy", (300 - dx * 0.6).toFixed(1));
      cone2.setAttribute("cy", (300 - dx * 0.6).toFixed(1));
      var lmY = 320 + 25 * Math.sin(t * 6.283 + 2);
      lm.setAttribute("cy", lmY.toFixed(1));
      t2.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
      t3.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
      rts.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 3 - 1.2 - i * 0.25, 0, 1)); });
      note.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
    }
  };
});

// ---- scene 2: DDPG refresher ----
step("Baseline refresher - single-agent DDPG: an actor maps observations to continuous actions; a critic is regressed on TD targets computed from delayed target networks. MADDPG changes exactly one thing: what the critic sees.", "Scene 2 - DDPG refresher: actor, critic, target", function (svg) {
  var g = S("g", {}, svg);
  function node(x, y, w, h, label, col) {
    box(g, x, y, w, h, "#131a22", col);
    TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": 15, fill: col, "text-anchor": "middle" });
  }
  node(70, 180, 150, 46, "observation o", C.sub);
  node(290, 180, 150, 46, "actor  mu(o)", C.teal);
  node(510, 180, 130, 46, "action a", C.sub);
  node(700, 180, 190, 46, "critic  Q(s, a)", C.orange);
  arrow(g, 220, 203, 288, 203, C.line);
  arrow(g, 440, 203, 508, 203, C.line);
  arrow(g, 640, 203, 698, 203, C.line);
  arrow(g, 795, 180, 365, 130, C.dim, "5 4");
  TX(g, 560, 130, "gradient  d mu / d theta  *  dQ/da", { "font-size": 13, fill: C.dim });
  node(290, 300, 200, 46, "TD target  y = r + g Q'", C.purple);
  arrow(g, 795, 226, 490, 310, C.dim, "5 4");
  TX(g, 620, 290, "targets from delayed copy", { "font-size": 12, fill: C.dim });
  var t1 = TX(g, 70, 400, "replay buffer D stores (s, a, r, s'); critic minimized on  (Q - y)^2", { "font-size": 14, fill: C.sub, opacity: 0 });
  var t2 = TX(g, 70, 428, "works great - until a second agent makes s' depend on someone else's changing policy", { "font-size": 14, fill: C.orange, opacity: 0 });
  return {
    update: function (t) {
      t1.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
      t2.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
    }
  };
});

// ---- scene 3: centralized critics ----
step("MADDPG's one change: each agent's critic takes ALL agents' actions as input. Training is centralized - the replay buffer stores everyone's observations, actions and rewards - while each actor still acts on its local observation alone.", "Scene 3 - centralized critic, decentralized actor", function (svg) {
  var g = S("g", {}, svg);
  // agents row (execution)
  box(g, 80, 130, 180, 90, "rgba(90,167,240,0.08)", C.blue);
  TX(g, 170, 152, "agent 1", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
  TX(g, 170, 180, "o1 -> mu1 -> a1", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  box(g, 300, 130, 180, 90, "rgba(167,139,250,0.08)", C.purple);
  TX(g, 390, 152, "agent 2", { "font-size": 14, fill: C.purple, "text-anchor": "middle" });
  TX(g, 390, 180, "o2 -> mu2 -> a2", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  TX(g, 530, 180, "... agent N", { "font-size": 14, fill: C.dim });
  TX(g, 300, 115, "execution: local observations only", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  // joint tuple
  box(g, 120, 260, 560, 52, "#131a22", C.line);
  TX(g, 400, 282, "shared replay buffer:  (x,  a1, ..., aN,  r1, ..., rN,  x')", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
  TX(g, 400, 302, "every agent's action and reward, stored together", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  arrow(g, 170, 220, 300, 258, C.dim, "4 4");
  arrow(g, 390, 220, 400, 258, C.dim, "4 4");
  // critics
  box(g, 120, 350, 260, 56, "rgba(245,166,35,0.10)", C.orange);
  TX(g, 250, 373, "critic Q1(x, a1, ..., aN)", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
  TX(g, 250, 394, "trained for agent 1's reward r1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  box(g, 420, 350, 260, 56, "rgba(245,166,35,0.10)", C.orange);
  TX(g, 550, 373, "critic Q2(x, a1, ..., aN)", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
  TX(g, 550, 394, "trained for agent 2's reward r2", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  arrow(g, 300, 312, 250, 348, C.orange, "4 4");
  arrow(g, 460, 312, 550, 348, C.orange, "4 4");
  var t1 = TX(g, 730, 300, "conditioning on all agents'", { "font-size": 13, fill: C.sub });
  var t2 = TX(g, 730, 322, "actions makes the world", { "font-size": 13, fill: C.sub });
  var t3 = TX(g, 730, 344, "stationary for each critic:", { "font-size": 13, fill: C.sub });
  var t4 = TX(g, 730, 366, "P(s'|s,a) no longer", { "font-size": 13, fill: C.sub });
  var t5 = TX(g, 730, 388, "depends on other policies", { "font-size": 13, fill: C.sub });
  var t6 = TX(g, 80, 448, "each agent keeps its own actor -> mixed cooperative AND competitive rewards", { "font-size": 14, fill: C.teal });
  return {
    update: function (t) {
      [t1, t2, t3, t4, t5].forEach(function (n, i) { n.setAttribute("opacity", clamp(t * 2 - 0.4 - i * 0.15, 0, 1)); });
      t6.setAttribute("opacity", clamp(t * 2 - 1.4, 0, 1));
    }
  };
});

// ---- scene 4: the update loop ----
step("One training iteration (Algorithm 1): execute decentralized, store the joint tuple, then for each agent regress the centralized critic on y = r_i + gamma * Q'(x', all target actions), take the deterministic policy gradient through the critic, and soft-update targets with tau = 0.01.", "Scene 4 - the MADDPG update loop", function (svg) {
  var g = S("g", {}, svg);
  var steps = [
    ["1", "execute  a_i = mu_i(o_i) + noise;  store joint tuple", C.blue],
    ["2", "target:  y = r_i + 0.95 * Q_i'(x', all target actions)", C.purple],
    ["3", "critic:  minimize ( Q_i(x, a_1..a_N) - y )^2", C.orange],
    ["4", "actor:   grad = d mu_i * dQ_i/d a_i  (chain rule)", C.teal],
    ["5", "targets:  theta' <- 0.01*theta + 0.99*theta'  (soft)", C.sub]
  ];
  var rows = [];
  steps.forEach(function (s, i) {
    var y = 140 + i * 62;
    box(g, 90, y, 46, 46, "#131a22", s[2]);
    TX(g, 113, y + 30, s[0], { "font-size": 20, fill: s[2], "text-anchor": "middle", "font-weight": 800 });
    var tx = TX(g, 160, y + 30, s[1], { "font-size": 14, fill: C.ink });
    rows.push(tx);
    if (i < steps.length - 1) arrow(g, 113, y + 46, 113, y + 60, C.dim);
  });
  panel(g, 600, 140, 300, 250, C.line);
  TX(g, 620, 170, "hyperparameters (paper)", { "font-size": 15, fill: C.sub });
  var hp = ["Adam, lr = 0.01", "gamma = 0.95,  tau = 0.01", "replay buffer = 1e6", "batch = 1024 episodes", "2-layer MLP, 64 units"];
  var hps = [];
  hp.forEach(function (h, i) {
    var tx = TX(g, 620, 205 + i * 32, h, { "font-size": 14, fill: C.ink });
    hps.push(tx);
  });
  var note = TX(g, 90, 470, "joint tuple = (x, a_1..a_N, r_1..r_N, x');   hidden opponents: use learned mu_hat (Eqs. 7-8)", { "font-size": 13, fill: C.dim });
  return {
    update: function (t) {
      rows.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 2 - i * 0.18, 0, 1)); });
      hps.forEach(function (r, i) { r.setAttribute("opacity", clamp(t * 2 - 0.5 - i * 0.15, 0, 1)); });
      note.setAttribute("opacity", clamp(t * 2 - 1.4, 0, 1));
    }
  };
});

// ---- scene 5: cooperative communication results ----
step("The cleanest test - cooperative communication: a speaker must tell a listener which landmark to reach. Decentralized learners park the listener between landmarks; MADDPG's centralized critic makes the protocol learnable: 84.0% vs 32.0% target reach after 25,000 episodes.", "Scene 5 - Table 1: cooperative communication, target reach %", function (svg) {
  var g = S("g", {}, svg);
  var data = [["MADDPG", 84.0, C.teal], ["DDPG", 32.0, C.red], ["DQN", 24.8, C.blue], ["TRPO", 20.6, C.purple], ["Actor-Critic", 17.2, C.sub], ["REINFORCE", 13.6, C.dim]];
  var base = 420, maxH = 250;
  var bars = [], vts = [], lbs = [];
  data.forEach(function (d, i) {
    var x = 100 + i * 140;
    var h = d[1] / 100 * maxH;
    var b = box(g, x, base - h, 74, h, d[2]);
    b.setAttribute("opacity", 0);
    var v = TX(g, x + 37, base - h - 10, d[1].toFixed(1) + "%", { "font-size": 15, fill: d[2], "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    var l = TX(g, x + 37, base + 24, d[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    bars.push(b); vts.push(v); lbs.push(l);
  });
  S("line", { x1: 80, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
  var note = TX(g, 480, 470, "avg distance to target: 0.133 (MADDPG) vs 0.456 (DDPG); DDPG listeners hover between landmarks", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return {
    update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(clamp(t * 2 - i * 0.12, 0, 1));
        var h = data[i][1] / 100 * maxH * e;
        b.setAttribute("y", (base - h).toFixed(1));
        b.setAttribute("height", h.toFixed(1));
        b.setAttribute("opacity", clamp(t * 2 - i * 0.12, 0, 1));
        vts[i].setAttribute("y", (base - h - 10).toFixed(1));
        vts[i].setAttribute("opacity", clamp(t * 2 - i * 0.12 - 0.3, 0, 1));
        lbs[i].setAttribute("opacity", clamp(t * 2 - i * 0.12, 0, 1));
      });
      note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
    }
  };
});

// ---- scene 6: headline - mixed games ----
step("Headline: MADDPG wins where incentives clash, not just where they align. In physical deception, MADDPG agents cover all landmarks and fool a DDPG adversary 92.2% vs 16.4%; MADDPG beats DDPG in the Figure 3 matchups shown, across cooperative, competitive and mixed settings.", "Scene 6 - Table 4 + Figure 3: mixed cooperative-competitive results", function (svg) {
  var g = S("g", {}, svg);
  TX(g, 240, 140, "physical deception, L = 2", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
  TX(g, 240, 165, "MADDPG agents  vs  DDPG adversary", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  var b1 = box(g, 120, 190, 100, 184, C.teal);
  var b2 = box(g, 260, 190, 100, 184, C.red);
  b1.setAttribute("height", 0); b2.setAttribute("height", 0);
  var v1 = TX(g, 170, 0, "92.2%", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
  var v2 = TX(g, 310, 0, "16.4%", { "font-size": 17, fill: C.red, "text-anchor": "middle", "font-weight": 800, opacity: 0 });
  TX(g, 170, 398, "agents succeed", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g, 310, 398, "adversary succeeds", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g, 700, 400, "agents learn to cover ALL landmarks to deceive", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  panel(g, 500, 130, 400, 240, C.line);
  TX(g, 520, 160, "and elsewhere in the paper:", { "font-size": 15, fill: C.sub });
  var lines = ["MADDPG > DDPG in the Figure 3 matchups", "covert comm: 96.5% message reconstruction", "nav collisions lower: 0.209 vs 0.375 (N=3)", "ensembles help against adapting opponents (Table 6)"];
  var lts = [];
  lines.forEach(function (l, i) {
    var tx = TX(g, 520, 195 + i * 32, "-  " + l, { "font-size": 14, fill: C.ink });
    lts.push(tx);
  });
  var counters = makeCounters(g, [
    { x: 170, label: "MADDPG agents (L=2)", c: C.teal },
    { x: 700, label: "centralized training / decentralized execution", c: C.orange }
  ]);
  return {
    update: function (t) {
      var e = ease(clamp(t * 1.6, 0, 1));
      var h1 = 184 * 0.922 * e, h2 = 184 * 0.164 * e;
      b1.setAttribute("y", (374 - h1).toFixed(1)); b1.setAttribute("height", h1.toFixed(1));
      b2.setAttribute("y", (374 - h2).toFixed(1)); b2.setAttribute("height", h2.toFixed(1));
      v1.setAttribute("y", (364 - h1).toFixed(1)); v1.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
      v2.setAttribute("y", (364 - h2).toFixed(1)); v2.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
      lts.forEach(function (l, i) { l.setAttribute("opacity", clamp(t * 2 - 0.6 - i * 0.2, 0, 1)); });
      counters.set([
        (92.2 * e).toFixed(1) + "%",
        e > 0.95 ? "CTDE" : "..."
      ]);
    }
  };
});


  /* ============ mount ============ */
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
    TX(svg, 40, 54, "MADDPG: MULTI-AGENT ACTOR-CRITIC", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Centralized critics, decentralized actors (NIPS 2017, Lowe et al., OpenAI)", { fill: C.sub, "font-size": 16 });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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