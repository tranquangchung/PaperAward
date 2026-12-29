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

// ---- shared thumbnail painters (crayon guide vs photorealistic scene) ----
function frame(g, x, y, w, h, fill){
  return S("rect", {x:x, y:y, width:w, height:h, rx:8, fill:fill || "#141b24", stroke:C.line, "stroke-width":1.5}, g);
}
function thumbBlob(g, x, y, w, h){ // t0 = 0: the crayon guide survives verbatim
  frame(g, x, y, w, h, "#20242c");
  S("ellipse", {cx:x+w*0.5, cy:y+h*0.62, rx:w*0.30, ry:h*0.22, fill:"#8a6a3f", opacity:0.95}, g);
  S("path", {d:"M"+(x+w*0.2)+" "+(y+h*0.8)+" q "+(w*0.15)+" "+(-h*0.12)+" "+(w*0.3)+" 0", stroke:"#6e5533", "stroke-width":3, fill:"none"}, g);
}
function thumbMorph(g, x, y, w, h){ // mid t0: blob is turning into trees + water
  frame(g, x, y, w, h, "#1b2733");
  S("rect", {x:x+6, y:y+h*0.62, width:w-12, height:h*0.3, fill:"#274a63"}, g);
  S("path", {d:"M"+(x+w*0.28)+" "+(y+h*0.6)+" l "+(w*0.1)+" "+(-h*0.26)+" l "+(w*0.1)+" "+(h*0.26)+" z", fill:"#3f7d5a", opacity:0.9}, g);
  S("path", {d:"M"+(x+w*0.55)+" "+(y+h*0.6)+" l "+(w*0.09)+" "+(-h*0.2)+" l "+(w*0.09)+" "+(h*0.2)+" z", fill:"#3f7d5a", opacity:0.75}, g);
  S("ellipse", {cx:x+w*0.78, cy:y+h*0.72, rx:w*0.12, ry:h*0.1, fill:"#8a6a3f", opacity:0.8}, g);
}
function thumbReal(g, x, y, w, h){ // photorealistic output
  frame(g, x, y, w, h, "#16222e");
  S("rect", {x:x+2, y:y+2, width:w-4, height:h*0.55, fill:"#274a63"}, g);
  S("rect", {x:x+2, y:y+h*0.55, width:w-4, height:h*0.43, fill:"#2c5540"}, g);
  S("ellipse", {cx:x+w*0.3, cy:y+h*0.24, rx:w*0.13, ry:h*0.09, fill:"#3b5a70"}, g);
  S("path", {d:"M"+(x+w*0.22)+" "+(y+h*0.62)+" l "+(w*0.11)+" "+(-h*0.3)+" l "+(w*0.11)+" "+(h*0.3)+" z", fill:"#357a52"}, g);
  S("rect", {x:x+w*0.315, y:y+h*0.62, width:4, height:h*0.12, fill:"#4a3a28"}, g);
  S("path", {d:"M"+(x+w*0.55)+" "+(y+h*0.62)+" l "+(w*0.1)+" "+(-h*0.26)+" l "+(w*0.1)+" "+(h*0.26)+" z", fill:"#2f6c49"}, g);
  S("ellipse", {cx:x+w*0.78, cy:y+h*0.75, rx:w*0.14, ry:h*0.09, fill:"#2e5f80"}, g);
}
function thumbRepaint(g, x, y, w, h){ // t0 = 0.9: even the building is re-invented
  frame(g, x, y, w, h, "#241a26");
  S("rect", {x:x+2, y:y+2, width:w-4, height:h*0.5, fill:"#43304e"}, g);
  S("rect", {x:x+w*0.12, y:y+h*0.2, width:w*0.3, height:h*0.5, fill:"#8a4f6d"}, g);
  S("rect", {x:x+w*0.18, y:y+h*0.3, width:w*0.06, height:h*0.08, fill:"#e8c76a"}, g);
  S("rect", {x:x+w*0.3, y:y+h*0.3, width:w*0.06, height:h*0.08, fill:"#e8c76a"}, g);
  S("rect", {x:x+2, y:y+h*0.7, width:w-4, height:h*0.28, fill:"#3d3050"}, g);
  S("ellipse", {cx:x+w*0.76, cy:y+h*0.32, rx:w*0.1, ry:h*0.1, fill:"#f0d9a0"}, g);
}
function noiseDots(g, x, y, w, h, n, seed){
  var rnd = mulberry32(seed), dots = [], i;
  for (i = 0; i < n; i++){
    dots.push(S("circle", {cx:x + rnd()*w, cy:y + rnd()*h, r:1.6, fill:"#c8d4e0", opacity:0}, g));
  }
  return {
    set: function(o){ for (var j = 0; j < dots.length; j++) dots[j].setAttribute("opacity", o); }
  };
}

// ---- scene 1: the t0 dial ----
step("t0 is the whole method: the more noise the guide absorbs, the less it survives — structure coarser than the noise remains, fine detail is re-invented.",
  "Sweeping t0 from 0 to 0.9 on a stroke guide; the paper hand-picks t0 in the 0.35–0.5 range.",
  function(g){
    heading(g, "One knob, t0: fidelity to the guide vs realism from the model");
    var xs = [100, 315, 530, 745], tw = 160, th = 110, ty = 205;
    var track = S("line", {x1:120, y1:158, x2:840, y2:158, stroke:C.line, "stroke-width":6, "stroke-linecap":"round"}, g);
    var ticks = [0, 0.35, 0.5, 0.9], txs = [], i;
    for (i = 0; i < 4; i++){
      var kx = 120 + (ticks[i]/0.9)*720;
      txs.push(kx);
      S("line", {x1:kx, y1:150, x2:kx, y2:166, stroke:C.sub, "stroke-width":2}, g);
      TX(g, kx, 186, String(ticks[i]), {"font-size":15, "text-anchor":"middle", fill:C.sub});
    }
    var paint = [thumbBlob, thumbMorph, thumbReal, thumbRepaint];
    var thG = [];
    for (i = 0; i < 4; i++) thG.push(paint[i](g, xs[i], ty, tw, th));
    var lab = ["guide survives verbatim", "trees emerge from the blob", "photorealistic scene", "everything re-invented"];
    for (i = 0; i < 4; i++)
      TX(g, xs[i]+tw/2, ty+th+24, lab[i], {"font-size":13, "text-anchor":"middle", fill:C.dim});
    var marker = S("circle", {cx:120, cy:158, r:10, fill:C.blue, stroke:C.bg, "stroke-width":3}, g);
    var ctr = makeCounters(g, [
      {x:480, v:"t₀ = 0.00", c:C.blue, label:"noise level added before denoising starts"}
    ]);
    return { update: function(t){
      var u = ease(clamp(t*1.25, 0, 1));
      var mx = lerp(120, 840, u);
      marker.setAttribute("cx", mx);
      var tv = u*0.9;
      ctr.set(["t₀ = " + tv.toFixed(2)]);
      for (var j = 0; j < 4; j++){
        var on = mx >= txs[j] - 4 ? 1 : 0.18;
        thG[j].setAttribute("opacity", on);
      }
    } };
  });

// ---- scene 2: noise up / denoise down on a stroke guide ----
step("SDEdit noises the guide with a forward SDE up to time t0, then runs the reverse SDE with an off-the-shelf score network until the image lands back on the natural-image manifold.",
  "Nothing is trained per task: the same pretrained score net serves strokes, compositing and editing.",
  function(g){
    heading(g, "Noise the guide up to t0, then denoise it back onto the manifold");
    var y0 = 175, h0 = 120, w0 = 185;
    var xa = 70, xb = 388, xc = 706;
    var ga = S("g", {}, g), gb = S("g", {}, g), gc = S("g", {}, g);
    thumbBlob(ga, xa, y0, w0, h0);
    frame(gb, xb, y0, w0, h0, "#1b2733");
    S("path", {d:"M"+(xb+w0*0.28)+" "+(y0+h0*0.7)+" l "+(w0*0.12)+" "+(-h0*0.3)+" l "+(w0*0.12)+" "+(h0*0.3)+" z", stroke:"#8a6a3f", "stroke-width":3, fill:"none", opacity:0.8}, gb);
    var nd = noiseDots(gb, xb+4, y0+4, w0-8, h0-8, 160, 7);
    thumbReal(gc, xc, y0, w0, h0);
    gc.setAttribute("opacity", 0.12);
    function arrow(x1, x2, label, sub){
      S("line", {x1:x1, y1:y0+h0/2, x2:x2, y2:y0+h0/2, stroke:C.sub, "stroke-width":2}, g);
      S("polygon", {points:(x2)+","+(y0+h0/2-6)+" "+(x2+14)+","+(y0+h0/2)+" "+(x2)+","+(y0+h0/2+6), fill:C.sub}, g);
      TX(g, (x1+x2)/2, y0-26, label, {"font-size":15, "text-anchor":"middle", fill:C.ink, "font-weight":600});
      TX(g, (x1+x2)/2, y0-6, sub, {"font-size":13, "text-anchor":"middle", fill:C.dim});
    }
    arrow(xa+w0+6, xb-18, "forward SDE", "add noise up to t0");
    arrow(xb+w0+6, xc-18, "reverse SDE", "score net, N steps");
    TX(g, xa+w0/2, y0+h0+28, "your guide x̃ (crayon strokes)", {"font-size":14, "text-anchor":"middle", fill:C.dim});
    TX(g, xb+w0/2, y0+h0+28, "x_t0 : guide dissolving in noise", {"font-size":14, "text-anchor":"middle", fill:C.dim});
    TX(g, xc+w0/2, y0+h0+28, "output: faithful yet photographic", {"font-size":14, "text-anchor":"middle", fill:C.dim});
    var ban = S("rect", {x:120, y:352, width:720, height:40, rx:10, fill:"#123128", stroke:C.teal, "stroke-width":1.5}, g);
    var banTx = TX(g, 480, 378, "Structure coarser than the noise survives; finer detail is re-invented.", {"font-size":16, "font-weight":700, fill:C.ink, "text-anchor":"middle"});
    ban.setAttribute("opacity", 0); banTx.setAttribute("opacity", 0);
    var ctr = makeCounters(g, [
      {x:250, v:"0", c:C.teal, label:"task-specific models trained"},
      {x:710, v:"N = 500", c:C.blue, label:"Euler–Maruyama steps (VP, t0 = 0.5)"}
    ]);
    return { update: function(t){
      var up = ease(clamp(t*2.4, 0, 1));
      nd.set(up*0.85);
      var dn = ease(clamp((t-0.45)*2.2, 0, 1));
      gc.setAttribute("opacity", 0.12 + 0.88*dn);
      nd.set(up*0.85*(1 - 0.55*dn));
      var b = ease(clamp((t-0.7)*2.5, 0, 1));
      ban.setAttribute("opacity", b); banTx.setAttribute("opacity", b);
    } };
  });

// ---- scene 3: per-step mask re-blending ----
step("Inside the reverse loop, every step re-blends the guide's unmasked pixels back in, so untouched regions stay literally the original while only the scribbled area is resynthesized.",
  "Interleaving the mask with denoising (K = 1–3 passes) instead of masking once at the end.",
  function(g){
    heading(g, "Re-blend the mask after every reverse step");
    var y0 = 165, h0 = 118, w0 = 170;
    var cols = ["#22303c", "#1d2a36", "#182430", "#141e29"];
    var xs = [90, 300, 510, 720], i;
    for (i = 0; i < 4; i++){
      frame(g, xs[i], y0, w0, h0, cols[i]);
      TX(g, xs[i]+w0/2, y0-12, "reverse step " + (i+1), {"font-size":14, "text-anchor":"middle", fill:C.dim});
    }
    // face-ish guide: skin block + scribbled hair region (the mask)
    var face = S("g", {}, g);
    S("rect", {x:xs[0]+30, y:y0+28, width:w0-60, height:h0-50, rx:26, fill:"#c9a184"}, face);
    S("circle", {cx:xs[0]+w0*0.38, cy:y0+58, r:5, fill:"#4a3a2e"}, face);
    S("circle", {cx:xs[0]+w0*0.62, cy:y0+58, r:5, fill:"#4a3a2e"}, face);
    var maskR = S("rect", {x:xs[0]+24, y:y0+14, width:w0-48, height:34, rx:16, fill:"none", stroke:C.teal, "stroke-width":2, "stroke-dasharray":"6 5"}, face);
    var hair = [];
    hair.push(S("path", {d:"M"+(xs[0]+30)+" "+(y0+34)+" q "+(w0/2-30)+" -"+(h0*0.42)+" "+(w0-60)+" 0", stroke:"#7a4b2a", "stroke-width":9, fill:"none", opacity:0.9}, face));
    TX(g, xs[0]+w0/2, y0+h0+26, "guide + mask (hair region)", {"font-size":13, "text-anchor":"middle", fill:C.dim});
    for (i = 1; i < 4; i++){
      S("line", {x1:xs[i-1]+w0+4, y1:y0+h0/2, x2:xs[i]-16, y2:y0+h0/2, stroke:C.sub, "stroke-width":2}, g);
      S("polygon", {points:(xs[i]-16)+","+(y0+h0/2-6)+" "+(xs[i]-2)+","+(y0+h0/2)+" "+(xs[i]-16)+","+(y0+h0/2+6), fill:C.sub}, g);
      var chip = TX(g, (xs[i-1]+w0+xs[i])/2, y0+h0/2-14, "re-blend", {"font-size":14, "font-weight":700, fill:C.teal, "text-anchor":"middle"});
      chip.setAttribute("opacity", 0);
      var chip2 = TX(g, (xs[i-1]+w0+xs[i])/2, y0+h0/2+30, "guide pixels back", {"font-size":12, "text-anchor":"middle", fill:C.dim});
      chip2.setAttribute("opacity", 0);
      hair.push(chip); hair.push(chip2);
    }
    // progressive: hair scribble becomes a realistic hairstyle
    var newHair = S("path", {d:"M"+(xs[3]+26)+" "+(y0+40)+" q "+(w0/2-26)+" -"+(h0*0.5)+" "+(w0-52)+" 4 q -"+(w0*0.2)+" "+(h0*0.16)+" -"+(w0-52)+" -4", fill:"#5a3620", stroke:"#7a4b2a", "stroke-width":2}, g);
    newHair.setAttribute("opacity", 0);
    TX(g, xs[3]+w0/2, y0+h0+26, "edited: new hair, original face", {"font-size":13, "text-anchor":"middle", fill:C.dim});
    var keepTx = TX(g, 480, 356, "Unmasked pixels are never touched — they stay the exact original photo pixels.", {"font-size":16, "font-weight":700, fill:C.ink, "text-anchor":"middle"});
    keepTx.setAttribute("opacity", 0);
    var ctr = makeCounters(g, [
      {x:250, v:"K = 1–3", c:C.blue, label:"full noise-up / denoise-down passes"},
      {x:710, v:"every step", c:C.teal, label:"when the guide's unmasked pixels return"}
    ]);
    return { update: function(t){
      var p = clamp(t*1.3, 0, 1);
      for (var j = 0; j < 3; j++){
        var th = (j+1)/3.4;
        var o = ease(clamp((p-th)*4, 0, 1));
        hair[j*2].setAttribute("opacity", o);
        hair[j*2+1].setAttribute("opacity", o);
      }
      var hf = ease(clamp((p-0.75)*4, 0, 1));
      newHair.setAttribute("opacity", hf);
      hair[0].setAttribute("opacity", 0.9*(1-hf*0.85));
      keepTx.setAttribute("opacity", ease(clamp((t-0.8)*3, 0, 1)));
    } };
  });

// ---- scene 4: stroke-generation numbers ----
step("On stroke-to-image benchmarks SDEdit is the most faithful method measured: closest to the guide (L2) while every GAN baseline drifts further away in distribution (KID).",
  "LSUN bedrooms: human strokes, L2 faithfulness and KID vs GAN inversion and in-domain GANs (Tables 1–2).",
  function(g){
    heading(g, "Faithful to the guide, realistic to the model — GANs manage only one");
    var data = [
      {name:"SDEdit", v:32.55, c:C.teal},
      {name:"e4e (GAN inversion)", v:53.76, c:C.orange},
      {name:"in-domain GAN", v:101.18, c:C.red}
    ];
    var maxV = 110, bx = 300, bw = 520, by = 165, bh = 34, gap = 52, i;
    var bars = [];
    for (i = 0; i < 3; i++){
      TX(g, bx-16, by+i*gap+23, data[i].name, {"font-size":15, "text-anchor":"end", fill:C.sub});
      S("rect", {x:bx, y:by+i*gap, width:bw, height:bh, rx:6, fill:"#141b24"}, g);
      bars.push(S("rect", {x:bx, y:by+i*gap, width:0, height:bh, rx:6, fill:data[i].c}, g));
    }
    var valTx = [];
    for (i = 0; i < 3; i++) valTx.push(TX(g, bx+8, by+i*gap+23, "", {"font-size":15, "font-weight":700, fill:C.ink}));
    TX(g, bx, by-14, "L2 distance to the guide  (lower = more faithful)", {"font-size":14, fill:C.dim});
    S("line", {x1:bx, y1:by+3*gap-8, x2:bx+bw, y2:by+3*gap-8, stroke:C.line, "stroke-width":1}, g);
    var kid = [
      {name:"SDEdit", v:"0.0030", c:C.teal},
      {name:"e4e", v:"0.0464", c:C.orange},
      {name:"StyleGAN2-ADA", v:"0.1750", c:C.red}
    ];
    var kx = 300, kw = 250, ky = 300;
    TX(g, kx-16, ky+40, "KID (distribution match, lower = better)", {"font-size":14, "text-anchor":"end", fill:C.dim});
    var kb = [], kv = [];
    for (i = 0; i < 3; i++){
      TX(g, kx-16, ky+i*22+5, kid[i].name, {"font-size":14, "text-anchor":"end", fill:C.sub});
      S("rect", {x:kx, y:ky+i*22-8, width:kw, height:16, rx:4, fill:"#141b24"}, g);
      kb.push(S("rect", {x:kx, y:ky+i*22-8, width:0, height:16, rx:4, fill:kid[i].c}, g));
      kv.push(TX(g, kx+8, ky+i*22+5, "", {"font-size":13, "font-weight":700, fill:C.ink}));
    }
    var ctr = makeCounters(g, [
      {x:200, v:"32.55", c:C.teal, label:"SDEdit L2 to the guide (bedrooms)"},
      {x:620, v:"0.0030", c:C.blue, label:"SDEdit KID — GANs ≥ 0.0464"},
      {x:880, v:"98.09%", c:C.orange, label:"MTurk realism preference vs StyleGAN2-ADA"}
    ]);
    return { update: function(t){
      var p = ease(clamp(t*1.4, 0, 1));
      for (var j = 0; j < 3; j++){
        var w = bw*(data[j].v/maxV)*p;
        bars[j].setAttribute("width", w);
        valTx[j].textContent = data[j].v.toFixed(2);
        valTx[j].setAttribute("x", bx + Math.max(w, 40) + 10);
        var wk = kw*(parseFloat(kid[j].v)/0.175)*p;
        kb[j].setAttribute("width", wk);
        kv[j].textContent = kid[j].v;
        kv[j].setAttribute("x", kx + Math.max(wk, 34) + 8);
      }
    } };
  });

// ---- scene 5: headline — masked LPIPS on face compositing ----
step("Headline result: on CelebA-HQ compositing, masked LPIPS of 0.03 — an order of magnitude below GAN baselines — and classifier-guided edits keep semantics, hitting 0.8928 attribute accuracy.",
  "CelebA-HQ compositing (Table 3): masked LPIPS measures the edited region alone.",
  function(g){
    heading(g, "Masked LPIPS on the edited region: SDEdit 0.03 vs 0.21–0.33 for GANs");
    var data = [
      {name:"SDEdit (re-blend each step)", v:0.03, c:C.teal},
      {name:"StyleGAN2-ADA", v:0.21, c:C.orange},
      {name:"in-domain GAN", v:0.23, c:C.red},
      {name:"e4e", v:0.33, c:"#c084fc"}
    ];
    var maxV = 0.36, bx = 320, bw = 480, by = 158, bh = 32, gap = 50, i;
    var bars = [];
    for (i = 0; i < 4; i++){
      TX(g, bx-16, by+i*gap+22, data[i].name, {"font-size":15, "text-anchor":"end", fill:C.sub});
      S("rect", {x:bx, y:by+i*gap, width:bw, height:bh, rx:6, fill:"#141b24"}, g);
      bars.push(S("rect", {x:bx, y:by+i*gap, width:0, height:bh, rx:6, fill:data[i].c}, g));
    }
    var valTx = [];
    for (i = 0; i < 4; i++) valTx.push(TX(g, bx+8, by+i*gap+22, "", {"font-size":15, "font-weight":700, fill:C.ink}));
    TX(g, bx, by-14, "masked LPIPS in the edit region  (lower = better)", {"font-size":14, fill:C.dim});
    var ban = S("rect", {x:120, y:368, width:720, height:40, rx:10, fill:"#123128", stroke:C.teal, "stroke-width":1.5}, g);
    var banTx = TX(g, 480, 394, "Re-blending every step: edit stays realistic, the rest stays the original photo.", {"font-size":16, "font-weight":800, fill:C.ink, "text-anchor":"middle"});
    ban.setAttribute("opacity", 0); banTx.setAttribute("opacity", 0);
    var ctr = makeCounters(g, [
      {x:200, v:"0.03", c:C.teal, label:"masked LPIPS — SDEdit"},
      {x:480, v:"0.8928", c:C.blue, label:"attribute accuracy (blonde), guided"},
      {x:780, v:"0.7490", c:C.red, label:"best baseline attribute accuracy"}
    ]);
    return { update: function(t){
      var p = ease(clamp(t*1.35, 0, 1));
      for (var j = 0; j < 4; j++){
        var w = bw*(data[j].v/maxV)*p;
        bars[j].setAttribute("width", w);
        valTx[j].textContent = data[j].v.toFixed(2);
        valTx[j].setAttribute("x", bx + Math.max(w, 36) + 10);
      }
      var b = ease(clamp((t-0.6)*2.5, 0, 1));
      ban.setAttribute("opacity", b); banTx.setAttribute("opacity", b);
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
  TX(svg, 40, 54, "SDEdit", {"font-size":33, "font-weight":800, fill:C.ink});
  TX(svg, 40, 84, "Meng et al., ICLR 2021 — noise a coarse guide up to t0, denoise it with an off-the-shelf score net.", {"font-size":17, fill:C.sub});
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