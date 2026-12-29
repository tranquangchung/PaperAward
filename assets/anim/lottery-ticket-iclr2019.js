(function(){ "use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent){ var el = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]); if (parent) parent.appendChild(el); return el; }
function TX(parent, x, y, str, attrs){ var d = {x:x, y:y, fill:C.sub, "font-size":16}; if (attrs) for (var k in attrs) d[k] = attrs[k]; var el = S("text", d, parent); el.textContent = str; return el; }
function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
function lerp(a,b,t){ return a + (b-a)*t; }
function ease(t){ t = clamp(t,0,1); return t*t*(3-2*t); }
function fmt(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function mulberry32(a){ return function(){ a|=0; a = (a + 0x6D2B79F5)|0; var t = Math.imul(a ^ (a>>>15), 1|a); t = (t + Math.imul(t ^ (t>>>7), 61|t)) ^ t; return ((t ^ (t>>>14))>>>0)/4294967296; }; }
var C = { bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0" };
var UNITS = ["#f5a623","#2dd4a7","#5aa7f0","#c084fc","#f472b6","#facc15","#34d399","#fb923c"];
function legend(parent, items, y){
  var x = 40;
  for (var i = 0; i < items.length; i++){
    S("rect", {x:x, y:y-11, width:13, height:13, rx:3, fill:items[i].c}, parent);
    TX(parent, x+19, y, items[i].label, {"font-size":15});
    x += 19 + items[i].label.length*7.6 + 26;
  }
}
function makeCounters(parent, defs){
  var bigs = [], i;
  for (i = 0; i < defs.length; i++){
    (function(d){
      var b = TX(parent, d.x, 442, d.v, {"font-size":40, "font-weight":800, fill:d.c, "text-anchor":"middle"});
      TX(parent, d.x, 468, d.label, {"font-size":15, fill:C.dim, "text-anchor":"middle"});
      bigs.push(b);
    })(defs[i]);
  }
  return {
    set: function(vals){ for (var j = 0; j < bigs.length; j++) bigs[j].textContent = vals[j]; },
    hide: function(v){ for (var j = 0; j < bigs.length; j++) bigs[j].setAttribute("opacity", j === v ? 0 : 1); }
  };
}
var STEPS = [];
function step(caption, footer, build){ STEPS.push({caption:caption, footer:footer, build:build}); }
function heading(g, str){ TX(g, 480, 118, str, {"font-size":17, "font-weight":600, fill:C.ink, "text-anchor":"middle"}); }

// ---- scene 1: the hypothesis, dense net vs ticket ----
function drawNet(g, cx, keep){
  var layers = [4,6,4], dx = 90, dy = 38, cy = 240;
  var rnd = mulberry32(42), pts = [], xs = [cx-dx, cx, cx+dx], li, ni;
  for (li = 0; li < layers.length; li++){
    var col = [];
    for (ni = 0; ni < layers[li]; ni++) col.push({x: xs[li], y: cy - (layers[li]-1)*dy/2 + ni*dy});
    pts.push(col);
  }
  var alive = [], i, aliveEls = [];
  for (li = 0; li < pts.length-1; li++)
    for (ni = 0; ni < pts[li].length; ni++)
      for (var mj = 0; mj < pts[li+1].length; mj++){
        var on = !keep || keep(rnd(), li, ni, mj);
        var e = S("line", {x1:pts[li][ni].x, y1:pts[li][ni].y, x2:pts[li+1][mj].x, y2:pts[li+1][mj].y,
          stroke: on ? C.teal : "#1c2530", "stroke-width": on ? 1.4 : 1, opacity: on ? 0.9 : 0.5}, g);
        if (on) aliveEls.push(e);
      }
  for (li = 0; li < pts.length; li++)
    for (ni = 0; ni < pts[li].length; ni++)
      S("circle", {cx:pts[li][ni].x, cy:pts[li][ni].y, r:8, fill:"#12202c", stroke:C.teal, "stroke-width":1.6}, g);
  return {alive: aliveEls};
}
step("Inside a trained dense net hides a subnetwork: the winning ticket. Kept at its original weights it must relearn the same accuracy from scratch.",
  "MNIST Lenet: winning tickets exist down to Pm = 21.1% and still reach the original test accuracy.",
  function(g){
    heading(g, "A dense net is trained. The ticket is the sparse subnetwork inside it.");
    drawNet(g, 200, null);
    var rn = drawNet(g, 700, function(r){ return r < 0.3; });
    S("line", {x1:330, y1:240, x2:560, y2:240, stroke:C.sub, "stroke-width":2}, g);
    S("polygon", {points:"560,234 576,240 560,246", fill:C.sub}, g);
    TX(g, 450, 226, "mask m: keep large |w|", {"font-size":15, "text-anchor":"middle"});
    TX(g, 450, 268, "reset survivors to θ₀", {"font-size":15, "text-anchor":"middle", fill:C.dim});
    TX(g, 200, 368, "Dense net  f(x; θ)", {"font-size":17, "font-weight":700, fill:C.ink, "text-anchor":"middle"});
    TX(g, 200, 390, "trained from random init", {"font-size":14, "text-anchor":"middle", fill:C.dim});
    TX(g, 700, 368, "Ticket  f(x; m ⊙ θ₀)", {"font-size":17, "font-weight":700, fill:C.teal, "text-anchor":"middle"});
    TX(g, 700, 390, "kept values stay at the original θ₀", {"font-size":14, "text-anchor":"middle", fill:C.dim});
    var ctr = makeCounters(g, [
      {x:170, v:"50,000", c:C.blue, label:"Lenet training iterations (MNIST)"},
      {x:790, v:"21.1%", c:C.teal, label:"winning-ticket size Pm (Lenet)"}
    ]);
    return { update: function(t){
      var u = ease(clamp((t-0.2)*2.2, 0, 1));
      for (var i = 0; i < rn.alive.length; i++) rn.alive[i].setAttribute("opacity", 0.15 + 0.75*u);
    } };
  });

// ---- scene 2: the four-step recipe ----
step("The recipe: train the dense net, prune the smallest weights, RESET the survivors to their original values, retrain the sparse net from scratch.",
  "Iterative pruning repeats the cycle; one-shot pruning keeps the trained values instead of resetting.",
  function(g){
    heading(g, "The winning-ticket recipe — four steps, one reset");
    var boxes = [
      ["1. Train dense", "SGD from random θ₀", "until min validation loss", "record iteration j"],
      ["2. Prune p% each layer", "delete the smallest |w|", "per layer (or globally", "across the network)"],
      ["3. Reset survivors", "restore kept weights", "to the original θ₀", "— the lottery step"],
      ["4. Retrain sparse", "train mask from θ₀", "is j′ ≤ j ?  is a′ ≥ a ?", "same accuracy, faster?"]
    ];
    var bxs = [40, 260, 480, 700], i;
    var rects = [], badges = [], texts = [];
    for (i = 0; i < 4; i++){
      var r = S("rect", {x:bxs[i], y:140, width:200, height:128, rx:10, fill:"#10161d", stroke:C.line, "stroke-width":1.5}, g);
      rects.push(r);
      badges.push(S("circle", {cx:bxs[i]+26, cy:168, r:14, fill:"none", stroke:C.line, "stroke-width":1.5}, g));
      texts.push(TX(g, bxs[i]+26, 174, String(i+1), {"font-size":16, "font-weight":800, fill:C.dim, "text-anchor":"middle"}));
      TX(g, bxs[i]+50, 174, boxes[i][0], {"font-size":15, "font-weight":700, fill:C.ink});
      for (var k = 1; k <= 3; k++) TX(g, bxs[i]+18, 174+26+k*17, boxes[i][k], {"font-size":13, fill:C.sub});
    }
    // weight strip
    var sq = [], x0 = 120;
    for (i = 0; i < 40; i++) sq.push(S("rect", {x:x0+i*18, y:330, width:12, height:12, rx:2, fill:C.teal}, g));
    TX(g, 480, 316, "one layer's weights  (|w| small = red)", {"font-size":13, "text-anchor":"middle", fill:C.dim});
    var ctr = makeCounters(g, [
      {x:300, v:"4", c:C.blue, label:"steps: train, prune, reset, retrain"},
      {x:660, v:"1", c:C.teal, label:"reset to θ₀ — the key ingredient"}
    ]);
    return { update: function(t){
      var ph = t*4.35;
      for (var i2 = 0; i2 < 4; i2++){
        var on = ph >= i2 && ph < i2 + 1.05, done = ph >= i2 + 1.05;
        rects[i2].setAttribute("stroke", on ? C.teal : (done ? "#2f4a44" : C.line));
        badges[i2].setAttribute("stroke", on || done ? C.teal : C.line);
        texts[i2].setAttribute("fill", on || done ? C.teal : C.dim);
      }
      var u = ease(clamp((ph-1)*2, 0, 1));
      for (var j = 0; j < sq.length; j++){
        if (j % 5 === 0){ sq[j].setAttribute("fill", C.red); sq[j].setAttribute("opacity", 1 - 0.75*u); }
        else { sq[j].setAttribute("stroke", u > 0 ? C.ink : "none"); sq[j].setAttribute("stroke-width", 1.2); }
      }
    } };
  });

// ---- scene 3: iterative pruning, Lenet MNIST ----
function accCurve(x0, x1, y0, yTop, rate){
  var d = "", i, n = 40;
  for (i = 0; i <= n; i++){
    var u = i/n, x = lerp(x0, x1, u), y = y0 - (y0-yTop)*(1 - Math.exp(-rate*u));
    d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1) + " ";
  }
  return d;
}
step("Iterative pruning wins: pruning 21.1% of Lenet's weights, the ticket early-stops 38% earlier than the original network and matches its accuracy.",
  "One-shot pruning is worse; below Pm ≈ 2.9% even winning tickets stop beating the original net.",
  function(g){
    heading(g, "Lenet on MNIST — iterative pruning: sparser tickets converge faster");
    var px = 100, py0 = 360, pyTop = 150, pw = 460;
    S("line", {x1:px, y1:py0, x2:px+pw+20, y2:py0, stroke:C.line, "stroke-width":1.5}, g);
    S("line", {x1:px, y1:py0, x2:px, y2:pyTop-14, stroke:C.line, "stroke-width":1.5}, g);
    TX(g, px+6, pyTop-20, "test accuracy", {"font-size":13, fill:C.dim});
    TX(g, px+pw-6, py0-8, "0 → 50,000 iterations", {"font-size":13, "text-anchor":"end", fill:C.dim});
    var curves = [
      {d: accCurve(px, px+pw, py0, 178, 2.2), c: C.dim,  w: 2,   lab:"original"},
      {d: accCurve(px, px+pw, py0, 168, 3.2), c: C.blue, w: 2.2, lab:"ticket Pm = 51.3%"},
      {d: accCurve(px, px+pw, py0, 160, 4.6), c: C.teal, w: 2.6, lab:"ticket Pm = 21.1%"}
    ];
    var paths = [];
    for (var i = 0; i < curves.length; i++){
      var p = S("path", {d:curves[i].d, fill:"none", stroke:curves[i].c, "stroke-width":curves[i].w, "stroke-linecap":"round"}, g);
      paths.push({el:p, len:p.getTotalLength ? p.getTotalLength() : 1000});
    }
    var xStop = px + pw*0.62;
    var v1 = S("line", {x1:xStop, y1:py0, x2:xStop, y2:158, stroke:C.teal, "stroke-dasharray":"4 5", "stroke-width":1.4}, g);
    var v2 = S("line", {x1:px+pw, y1:py0, x2:px+pw, y2:176, stroke:C.dim, "stroke-dasharray":"4 5", "stroke-width":1.4}, g);
    TX(g, xStop-8, 148, "early stop ≈31,000", {"font-size":14, fill:C.teal, "text-anchor":"end"});
    TX(g, xStop-8, 166, "(−38% vs original)", {"font-size":12, fill:C.dim, "text-anchor":"end"});
    TX(g, px+pw-4, 142, "50,000", {"font-size":13, fill:C.dim, "text-anchor":"end"});
    legend(g, [{c:C.dim, label:"original"}, {c:C.blue, label:"Pm = 51.3%"}, {c:C.teal, label:"Pm = 21.1%"}], 392);
    TX(g, 620, 160, "iterative vs one-shot", {"font-size":16, "font-weight":700, fill:C.ink});
    var notes = ["one-shot: prune everything", "at once, then retrain once", "", "iterative: prune p%, retrain,", "repeat — smaller rounds,", "steadily better tickets", "", "51.3% tickets beat the original", "21.1% tickets beat both"];
    for (var k = 0; k < notes.length; k++) TX(g, 620, 190 + k*20, notes[k], {"font-size":14, fill: C.sub});
    var ctr = makeCounters(g, [
      {x:250, v:"38%", c:C.teal, label:"earlier early-stopping at Pm = 21.1%"},
      {x:700, v:"2.9%", c:C.blue, label:"sparsest winning ticket on Lenet"}
    ]);
    return { update: function(t){
      var u = ease(clamp(t*1.6, 0, 1));
      for (var i = 0; i < paths.length; i++){
        paths[i].el.setAttribute("stroke-dasharray", paths[i].len);
        paths[i].el.setAttribute("stroke-dashoffset", paths[i].len*(1-u));
      }
      v1.setAttribute("opacity", ease(clamp((t-0.6)*3, 0, 1)));
      v2.setAttribute("opacity", ease(clamp((t-0.5)*3, 0, 1)));
    } };
  });

// ---- scene 4: the reinitialization control ----
step("The control that proves the point: randomize the SURVIVING weights of the same mask and training collapses. The original values are the ticket.",
  "At Pm = 21%: minimum validation loss 2.51× faster than reinitialized controls, +0.5pp more accurate.",
  function(g){
    heading(g, "Same mask, two inits — only the original weights make a ticket");
    var px = 70, py0 = 350, pyTop = 160, pw = 330, i, k;
    var panels = [[px, "winning ticket (θ₀)", C.teal], [px+460, "reinitialized (θ₀′)", C.red]];
    var leftPaths = [], rightPaths = [];
    for (k = 0; k < 2; k++){
      var qx = panels[k][0];
      TX(g, qx+pw/2, 150, panels[k][1], {"font-size":15, "font-weight":700, fill:panels[k][2], "text-anchor":"middle"});
      S("line", {x1:qx, y1:py0, x2:qx+pw, y2:py0, stroke:C.line, "stroke-width":1.5}, g);
      S("line", {x1:qx, y1:py0, x2:qx, y2:pyTop-10, stroke:C.line, "stroke-width":1.5}, g);
      S("path", {d: accCurve(qx, qx+pw, py0, pyTop+16, 3.0), fill:"none", stroke:C.dim, "stroke-width":2}, g);
      if (k === 0){
        leftPaths.push(S("path", {d: accCurve(qx, qx+pw, py0, pyTop, 4.4), fill:"none", stroke:C.teal, "stroke-width":2.6}, g));
      } else {
        rightPaths.push(S("path", {d: accCurve(qx, qx+pw, py0, pyTop+40, 3.4), fill:"none", stroke:C.red, "stroke-width":2.2}, g));
        rightPaths.push(S("path", {d: accCurve(qx, qx+pw, py0, pyTop+66, 2.6), fill:"none", stroke:C.orange, "stroke-width":2.2, "stroke-dasharray":"5 4"}, g));
        TX(g, qx+8, pyTop+18, "randomized & retrained", {"font-size":13, fill:C.red});
        TX(g, qx+8, pyTop+40, "same mask, smaller Pm", {"font-size":13, fill:C.orange});
      }
      TX(g, qx+pw/2, py0+24, "iterations →", {"font-size":13, "text-anchor":"middle", fill:C.dim});
    }
    legend(g, [{c:C.dim, label:"original net"}, {c:C.teal, label:"ticket"}, {c:C.red, label:"reinit control"}], 392);
    var ctr = makeCounters(g, [
      {x:250, v:"2.51×", c:C.teal, label:"faster to min val loss at Pm = 21%"},
      {x:710, v:"+0.5pp", c:C.blue, label:"more test accuracy than reinit control"}
    ]);
    return { update: function(t){
      var u = ease(clamp(t*1.7, 0, 1));
      for (i = 0; i < leftPaths.length; i++) leftPaths[i].setAttribute("opacity", u);
      for (i = 0; i < rightPaths.length; i++) rightPaths[i].setAttribute("opacity", ease(clamp((t-0.25)*1.8, 0, 1)));
    } };
  });

// ---- scene 5: CIFAR-10 convolutional nets ----
step("On CIFAR-10 the effect grows: Conv-2 trains 3.5× faster with only 8.8% of its weights, and tickets beat the original accuracy by up to 3.5 points.",
  "Figure 5 — speedups to minimum validation loss and accuracy gains over the unpruned networks.",
  function(g){
    heading(g, "CIFAR-10 — smaller tickets, bigger wins");
    var rows = [
      ["Conv-2", 8.8,  "3.5× faster @ Pm = 8.8%",       "+3.4pp @ Pm = 4.6%"],
      ["Conv-4", 9.2,  "3.5× faster @ Pm = 9.2%",       "+3.5pp @ Pm = 11.1%"],
      ["Conv-6", 15.1, "2.5× faster @ Pm = 15.1%",      "+3.3pp @ Pm = 26.4%"]
    ];
    var bx = 280, bw = 360, fills = [], i;
    for (i = 0; i < 3; i++){
      var y = 160 + i*54;
      TX(g, 60, y+16, rows[i][0], {"font-size":16, "font-weight":700, fill:C.ink});
      S("rect", {x:bx, y:y, width:bw, height:24, rx:5, fill:"#1a222c", stroke:C.line}, g);
      fills.push(S("rect", {x:bx, y:y, width:1, height:24, rx:5, fill:UNITS[i]}, g));
      TX(g, bx+bw+16, y+17, rows[i][2], {"font-size":15, fill:C.sub});
    }
    TX(g, bx, 142, "full bar = original network size;  colored part = surviving weights", {"font-size":13, fill:C.dim});
    var chips = [];
    for (i = 0; i < 3; i++){
      var cx0 = 90 + i*270;
      var r = S("rect", {x:cx0, y:328, width:250, height:36, rx:9, fill:"#12241e", stroke:"#2f5c4d"}, g);
      var tx = TX(g, cx0+125, 351, "acc. " + rows[i][3], {"font-size":14, "font-weight":600, fill:C.teal, "text-anchor":"middle"});
      chips.push(r, tx);
    }
    var ctr = makeCounters(g, [
      {x:250, v:"3.5×", c:C.teal, label:"best speedup (Conv-2 and Conv-4)"},
      {x:700, v:"+3.5pp", c:C.blue, label:"best accuracy gain over original (Conv-4)"}
    ]);
    return { update: function(t){
      for (var j = 0; j < 3; j++){
        var u = ease(clamp(t*2.2 - j*0.18, 0, 1));
        fills[j].setAttribute("width", Math.max(1, bw * (rows[j][1]/100) * u));
      }
      var v = ease(clamp((t-0.55)*2.6, 0, 1));
      for (var m = 0; m < chips.length; m++) chips[m].setAttribute("opacity", v);
    } };
  });

// ---- scene 6: deep nets need warmup — headline ----
step("For deep nets, plain pruning kills training — a short learning-rate warmup revives it, and ResNet-18 keeps 90.5% accuracy at 27.1% of its weights.",
  "VGG-19 warmup k = 10,000: tickets at Pm ≥ 1.5%.  ResNet-18: 90.5% accuracy at Pm = 27.1%.",
  function(g){
    heading(g, "Deep networks need learning-rate warmup before tickets appear");
    S("rect", {x:60, y:142, width:400, height:150, rx:12, fill:"#1a1218", stroke:"#5c2f3d"}, g);
    TX(g, 260, 176, "no warmup (LR 0.1)", {"font-size":16, "font-weight":700, fill:C.red, "text-anchor":"middle"});
    TX(g, 86, 212, "✗  VGG-19 & ResNet-18:", {"font-size":15, fill:C.sub});
    TX(g, 86, 236, "no winning tickets found —", {"font-size":15, fill:C.sub});
    TX(g, 86, 260, "pruning ≈ random reinit", {"font-size":15, fill:C.sub});
    S("rect", {x:500, y:142, width:400, height:150, rx:12, fill:"#101d1a", stroke:"#2f5c4d"}, g);
    TX(g, 700, 176, "with LR warmup", {"font-size":16, "font-weight":700, fill:C.teal, "text-anchor":"middle"});
    TX(g, 526, 212, "VGG-19, k = 10,000:", {"font-size":15, fill:C.sub});
    TX(g, 526, 236, "tickets when Pm ≥ 1.5%", {"font-size":15, fill:C.sub});
    TX(g, 526, 258, "ResNet-18, LR 0.03, k = 20,000:", {"font-size":15, fill:C.sub});
    TX(g, 526, 282, "90.5% accuracy at Pm = 27.1%", {"font-size":15, "font-weight":700, fill:C.ink});
    var ban = S("rect", {x:40, y:330, width:880, height:44, rx:10, fill:"#123128", stroke:C.teal, "stroke-width":1.5}, g);
    TX(g, 480, 358, "Sparse from scratch: a small subnetwork matches the big net it came from.", {"font-size":17, "font-weight":800, fill:C.ink, "text-anchor":"middle"});
    var ctr = makeCounters(g, [
      {x:250, v:"90.5%", c:C.teal, label:"ResNet-18 ticket accuracy @ Pm = 27.1%"},
      {x:710, v:"20,000", c:C.blue, label:"warmup iterations k (ResNet-18)"}
    ]);
    return { update: function(t){
      var u = ease(clamp((t-0.35)*2.2, 0, 1));
      ban.setAttribute("opacity", 0.25 + 0.75*u);
    } };
  });

var DUR = 2600, HOLD = 500;
function mount(el){
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var root = document.createElement("div");
  root.style.cssText = "background:"+C.bg+";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:"+C.ink+";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
  el.appendChild(root);
  var svg = S("svg", {viewBox:"0 0 960 540", width:"100%", style:"display:block;height:auto;"}, root);
  S("rect", {x:0, y:0, width:960, height:540, fill:C.bg}, svg);
  TX(svg, 40, 54, "The Lottery Ticket Hypothesis", {"font-size":33, "font-weight":800, fill:C.ink});
  TX(svg, 40, 84, "Frankle & Carbin, ICLR 2019 — sparse subnetworks can match the dense net they come from.", {"font-size":17, fill:C.sub});
  S("line", {x1:40, y1:496, x2:920, y2:496, stroke:C.line, "stroke-width":1});
  var footerTx = TX(svg, 40, 522, "", {"font-size":16, fill:C.dim});
  var scenes = STEPS.map(function(st){
    var g = S("g", {display:"none"}, svg);
    return {g:g, api: st.build(g), st: st};
  });
  var style = document.createElement("style");
  style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}.pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}.pwa-ctl button:hover{filter:brightness(1.15)}.pwa-ctl button:active{transform:translateY(1px)}.pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}.pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}.pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
  root.appendChild(style);
  var bar = document.createElement("div");
  bar.className = "pwa-ctl";
  root.appendChild(bar);
  function btn(label, cls, title){
    var b = document.createElement("button");
    b.textContent = label; b.className = cls; b.title = title || "";
    bar.appendChild(b);
    return b;
  }
  var bPrev = btn("◀ Prev", "pwa-nav", "previous step");
  var bPlay = btn("Pause", "pwa-play", "play/pause");
  var bNext = btn("Next ▶", "pwa-nav", "next step");
  var capTx = document.createElement("div");
  capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
  bar.appendChild(capTx);
  var indTx = document.createElement("div");
  indTx.style.cssText = "font-size:14px;color:"+C.dim+";font-variant-numeric:tabular-nums;white-space:nowrap;";
  bar.appendChild(indTx);
  var idx = 0, t = 0, playing = true, last = null, raf = 0;
  var q = new URLSearchParams(window.location.search).get("step");
  if (q){ var qs = parseInt(q, 10); if (qs >= 1){ idx = clamp(qs-1, 0, scenes.length-1); t = 1; playing = false; } }
  else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches){ t = 1; playing = false; }
  function render(){
    var i;
    for (i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
    var sc = scenes[idx];
    sc.api.update(clamp(t, 0, 1));
    footerTx.textContent = sc.st.footer;
    capTx.textContent = sc.st.caption;
    indTx.textContent = "step " + (idx+1) + " / " + scenes.length;
    bPlay.textContent = playing ? "Pause" : "Play";
  }
  function tick(ts){
    raf = requestAnimationFrame(tick);
    if (last === null){ last = ts; return; }
    var dt = ts - last; last = ts;
    if (!playing) return;
    t += dt/DUR;
    if (t >= 1 + HOLD/DUR){ t = 0; idx = (idx+1) % scenes.length; }
    render();
  }
  bPrev.onclick = function(){ idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
  bNext.onclick = function(){ idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
  bPlay.onclick = function(){ playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
  render();
  raf = requestAnimationFrame(tick);
  el._pwaDestroy = function(){ cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  return {destroy: el._pwaDestroy};
}
window.PaperAnim = { mount: mount };
})();