/* bdd100k-cvpr2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/cityscapes-cvpr2016.js.
 * Usage: <script src="assets/anim/bdd100k-cvpr2020.js"></script>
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
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var DUR = 2600, HOLD = 500;

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function card(g, x, y, w, h, title, color) {
    var grp = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#161d26", stroke: color, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 12, y + 24, title, { fill: color, "font-size": 13, "font-weight": 700 });
    return grp;
  }
  function line(g, x, y, str, attrs) {
    var a = { "font-size": 14, fill: C.sub };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    a.x = x; a.y = y;
    return TX(g, x, y, str, a);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S("path", {
      d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: color || C.dim,
      "stroke-width": 2, fill: "none", "marker-end": "url(#bdArr)"
    }, g);
  }
  /* horizontal bar with a pre-formatted value label */
  function barF(g, x, y, w, label, v, maxV, color, txt) {
    var grp = S("g", { opacity: 0 }, g);
    TX(grp, x, y - 6, label, { fill: C.ink, "font-size": 13, "font-weight": 700 });
    var b = S("rect", { x: x, y: y, width: 0, height: 16, rx: 3, fill: color }, grp);
    var l = TX(grp, x + w + 10, y + 13, txt, { fill: color, "font-size": 12 });
    var px = w / maxV;
    grp.__set = function (u) {
      grp.setAttribute("opacity", u);
      b.setAttribute("width", Math.max(0, v * px * u));
      l.setAttribute("opacity", u);
    };
    return grp;
  }

  /* ============ scene 1: the rig and the rides ============ */
  step("Step 1 — The rig: 50K+ rides become 100K 40-second videos at 720p / 30 fps.",
    "Roof camera + GPS/IMU traces synchronized to video; 100K clips split 70K train / 10K val / 20K test.",
    function (g) {
      var rig = card(g, 40, 110, 280, 190, "Roof-mounted recording rig", C.blue);
      S("rect", { x: 90, y: 200, width: 140, height: 44, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, rig);
      S("circle", { cx: 120, cy: 250, r: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, rig);
      S("circle", { cx: 200, cy: 250, r: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, rig);
      S("rect", { x: 140, y: 182, width: 40, height: 16, rx: 4, fill: C.blue, opacity: 0.85 }, rig);
      line(rig, 60, 288, "720p video, 30 fps", { "font-size": 13 });
      line(rig, 60, 308, "GPS + IMU synchronized", { "font-size": 13, fill: C.dim });

      var rides = card(g, 360, 110, 250, 190, "50,000+ rides", C.teal);
      var gx = 384, gy = 152, i;
      for (i = 0; i < 48; i++) {
        S("circle", { cx: gx + (i % 8) * 28, cy: gy + Math.floor(i / 8) * 26, r: 5, fill: C.teal, opacity: 0.9 }, rides);
      }
      line(rides, 384, 272, "100K videos × ~40 s", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(rides, 384, 292, "routes spread over geography", { "font-size": 12, fill: C.dim });

      var split = card(g, 650, 110, 270, 190, "Clip-level split", C.purple);
      line(split, 662, 150, "train  70K images", { "font-size": 13 });
      line(split, 662, 170, "val  10K images", { "font-size": 13 });
      line(split, 662, 190, "test  20K withheld", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(split, 662, 222, "same clips carry every task", { "font-size": 12, fill: C.dim });
      line(split, 662, 240, "annotation, not re-recording,", { "font-size": 12, fill: C.dim });
      line(split, 662, 258, "defines each benchmark", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 340, 880, 70, null, C.grey);
      TX(note, 52, 370, "The largest available dataset of annotated driving scenes — over 100K diverse video clips", { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(note, 52, 394, "Scale, diversity and video context — the axes prior driving sets lacked", { "font-size": 12 });

      return {
        update: function (t) {
          rig.setAttribute("opacity", win(t, 0, 0.25));
          rides.setAttribute("opacity", win(t, 0.2, 0.45));
          split.setAttribute("opacity", win(t, 0.4, 0.65));
          note.setAttribute("opacity", win(t, 0.6, 0.85));
        }
      };
    });

  /* ============ scene 2: three diversity axes ============ */
  step("Step 2 — Diversity is designed in: 6 weather, 6 scene types, 3 day-hour categories.",
    "Roughly equal day and night images; the auto-tagger hits only ~50-60% accuracy.",
    function (g) {
      var wx = card(g, 40, 110, 280, 210, "Weather — 6", C.blue);
      var wl = ["sunny", "rainy", "snowy", "foggy", "cloudy", "unclear"], i;
      for (i = 0; i < 6; i++) line(wx, 60, 150 + i * 26, wl[i], { "font-size": 13 });
      line(wx, 60, 302, "≈ equal counts per axis", { "font-size": 12, fill: C.dim });

      var sc = card(g, 360, 110, 280, 210, "Scene — 6", C.teal);
      var sl = ["city street", "residential", "highway", "parking lot", "gas station", "tunnel"];
      for (i = 0; i < 6; i++) line(sc, 380, 150 + i * 26, sl[i], { "font-size": 13 });
      line(sc, 380, 302, "urban ↔ rural ↔ highway", { "font-size": 12, fill: C.dim });

      var dh = card(g, 680, 110, 240, 210, "Day-hour — 3", C.orange);
      line(dh, 700, 150, "dawn / dusk", { "font-size": 13 });
      line(dh, 700, 176, "daytime", { "font-size": 13 });
      line(dh, 700, 202, "night", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      line(dh, 700, 238, "≈ equal day and night,", { "font-size": 12, fill: C.dim });
      line(dh, 700, 256, "so night is never an", { "font-size": 12, fill: C.dim });
      line(dh, 700, 274, "afterthought", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 360, 880, 60, null, C.grey);
      TX(note, 52, 388, "Each axis becomes a measurable domain split — robustness stops being a vibe.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 410, "Cityscapes: German cities; KITTI and Mapillary each limited in variation or annotation richness.", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          wx.setAttribute("opacity", win(t, 0, 0.25));
          sc.setAttribute("opacity", win(t, 0.2, 0.45));
          dh.setAttribute("opacity", win(t, 0.4, 0.65));
          note.setAttribute("opacity", win(t, 0.65, 0.9));
        }
      };
    });

  /* ============ scene 3: ten tasks, tiered density ============ */
  step("Step 3 — Ten tasks on the same clips: tagging, boxes, lanes, masks, tracking.",
    "Boxes on 100K frames; seg on 10K clips (40 classes); MOT on 2,000 clips; imitation on GPS/IMU.",
    function (g) {
      var rows = [
        ["Scene tagging", "weather · scene · day-hour on every video", C.purple],
        ["Detection", "10 categories · 100K reference frames (1 per 10 s)", C.blue],
        ["Lane + drivable", "lanes 8 categories · drivable 2 classes", C.teal],
        ["Sem + instance seg", "10K clips · 40 classes · 7K/1K/2K split", C.orange],
        ["Multiple object tracking", "2,000 clips · 5 fps · 130.6K ids · 3.3M boxes", C.red],
        ["MOTS + imitation", "90 tracking-and-seg clips · GPS/IMU demos", C.grey]
      ];
      var cards = [], i;
      for (i = 0; i < rows.length; i++) {
        var c = card(g, 40, 108 + i * 56, 880, 48, null, rows[i][2]);
        TX(c, 56, 130 + i * 56, rows[i][0], { fill: rows[i][2], "font-size": 14, "font-weight": 700 });
        TX(c, 300, 130 + i * 56, rows[i][1], { "font-size": 13 });
        cards.push(c);
      }
      var note = card(g, 40, 452, 880, 44, null, C.grey);
      TX(note, 52, 480, "Annotation cost forces tiered density — the richest labels see 1-2% of the data.", { fill: C.ink, "font-size": 13, "font-weight": 700 });

      return {
        update: function (t) {
          for (var j = 0; j < cards.length; j++) cards[j].setAttribute("opacity", win(t, j * 0.11, j * 0.11 + 0.22));
          note.setAttribute("opacity", win(t, 0.75, 0.95));
        }
      };
    });

  /* ============ scene 4: tracking scale — Table 2 ============ */
  step("Step 4 — Table 2: BDD100K tracking holds 318K frames and 131K ids, ~40× KITTI's 8K.",
    "Table 2 (train+val): KITTI 8K/917/47K · MOT17 34K/1,638/337K · BDD100K 318K/131K/3.3M.",
    function (g) {
      TX(g, 60, 132, "Tracking datasets — Table 2 (train + val): frames / ids / boxes", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      var b1 = barF(g, 170, 165, 420, "KITTI", 8, 318, C.grey, "8K frames · 917 ids · 47K boxes");
      var b2 = barF(g, 170, 215, 420, "MOT17", 34, 318, C.blue, "34K frames · 1,638 ids · 337K boxes");
      var b3 = barF(g, 170, 265, 420, "BDD100K", 318, 318, C.teal, "318K frames · 131K ids · 3.3M boxes");

      var note = card(g, 60, 330, 840, 110, null, C.grey);
      TX(note, 76, 360, "Why not just use Waymo Open? It has more boxes — 9.9M vs 3.3M — but fewer scenes.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      line(note, 76, 388, "Waymo: 1,150 sequences · 230K frames · 9.9M boxes", { "font-size": 13 });
      line(note, 76, 408, "BDD100K: 1,600 sequences · 318K frames · 3.3M boxes", { "font-size": 13, fill: C.teal });
      line(note, 76, 428, "Denser annotation, narrower coverage — diversity is the trade.", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          b1.__set(win(t, 0.05, 0.3));
          b2.__set(win(t, 0.2, 0.45));
          b3.__set(win(t, 0.35, 0.6));
          note.setAttribute("opacity", win(t, 0.6, 0.85));
        }
      };
    });

  /* ============ scene 5: domain discrepancy — Table 4 ============ */
  step("Step 5 — Table 4: train on one domain, test on the opposite — daytime→night costs 7.0 AP.",
    "Train on Daytime-30K: 30.6 AP on daytime, 23.6 on non-daytime — the largest Table 4 gap.",
    function (g) {
      var a = card(g, 40, 110, 430, 240, "Train on City-30K", C.blue);
      var a1 = barF(a, 70, 175, 260, "Test: City", 29.5, 32, C.teal, "29.5 AP");
      var a2 = barF(a, 70, 235, 260, "Test: Non-City", 26.5, 32, C.orange, "26.5 AP");
      line(a, 70, 300, "val AP 28.8 — same-domain wins by 3.0", { "font-size": 12, fill: C.dim });

      var b = card(g, 490, 110, 430, 240, "Train on Daytime-30K", C.purple);
      var b1 = barF(b, 520, 175, 260, "Test: Daytime", 30.6, 32, C.teal, "30.6 AP");
      var b2 = barF(b, 520, 235, 260, "Test: Non-Daytime", 23.6, 32, C.red, "23.6 AP");
      line(b, 520, 300, "val AP 28.1 — gap of 7.0 AP, the largest", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 380, 880, 70, null, C.grey);
      TX(note, 52, 408, "Models overfit domain characteristics — every axis split is a measurable robustness test.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 432, "Night is not a corner case; it is 7 points of detection AP.", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          a.setAttribute("opacity", win(t, 0, 0.2));
          a1.__set(win(t, 0.1, 0.3));
          a2.__set(win(t, 0.2, 0.4));
          b.setAttribute("opacity", win(t, 0.35, 0.55));
          b1.__set(win(t, 0.45, 0.65));
          b2.__set(win(t, 0.55, 0.75));
          note.setAttribute("opacity", win(t, 0.75, 0.95));
        }
      };
    });

  /* ============ scene 6: HEADLINE — Table 5 multitask payoff ============ */
  step("Step 6 — Headline (Table 5): the multitask bonus is real, but only at small data.",
    "Table 5: joint lane+drivable lifts ODS-F 45.41→50.40 at 10K, but 54.24<54.48 lane-only at 70K.",
    function (g) {
      var a = card(g, 40, 110, 430, 250, "10K training images — lane mean ODS-F", C.teal);
      var a1 = barF(a, 70, 175, 240, "Lane only", 45.41, 60, C.grey, "45.41");
      var a2 = barF(a, 70, 235, 240, "Joint + drivable", 50.40, 60, C.teal, "50.40  (+4.99)");
      line(a, 70, 300, "drivable mean IoU 64.23 → 64.37: barely moves", { "font-size": 12, fill: C.dim });
      line(a, 70, 320, "joint helps the minority task, not the majority", { "font-size": 12, fill: C.dim });

      var b = card(g, 490, 110, 430, 250, "70K training images — lane mean ODS-F", C.orange);
      var b1 = barF(b, 520, 175, 240, "Lane only", 54.48, 60, C.teal, "54.48");
      var b2 = barF(b, 520, 235, 240, "Joint", 54.24, 60, C.grey, "54.24  (−0.24)");
      line(b, 520, 300, "At scale the bonus vanishes — single task wins", { "font-size": 12, fill: C.dim });
      line(b, 520, 320, "joint drivable IoU reaches 72.21", { "font-size": 12, fill: C.dim });

      var note = card(g, 40, 390, 880, 60, null, C.grey);
      TX(note, 52, 416, "Shared DLA-34 backbone — heterogeneous multitask pays off only while data is scarce.", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(note, 52, 438, "The dataset's real gift: letting you measure when transfer helps — and when it doesn't.", { "font-size": 12, fill: C.dim });

      return {
        update: function (t) {
          a.setAttribute("opacity", win(t, 0, 0.2));
          a1.__set(win(t, 0.1, 0.3));
          a2.__set(win(t, 0.2, 0.4));
          b.setAttribute("opacity", win(t, 0.4, 0.6));
          b1.__set(win(t, 0.5, 0.7));
          b2.__set(win(t, 0.6, 0.8));
          note.setAttribute("opacity", win(t, 0.8, 1));
        }
      };
    });

  /* ---------- engine (same as cityscapes template) ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;overflow:hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", null, svg);
    var mk = S("marker", {
      id: "bdArr", viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"
    }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);

    TX(svg, 40, 54, "BDD100K: A Diverse Driving Dataset for Heterogeneous Multitask Learning", { fill: C.ink, "font-size": 17, "font-weight": 800 });
    TX(svg, 40, 84, "Yu et al. — CVPR 2020 — 100K driving videos · 10 annotated tasks · domain-discrepancy benchmark · ODS-F / IoU / mAP", { "font-size": 15 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 14 });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var len = scenes.length;

    var stx = null;
    stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#0b0e12;border-top:1px solid #27313d}" +
      ".pwa-ctl button{min-height:44px;padding:0 14px;border:none;border-radius:8px;background:#3d4956;color:#eef3f8;font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#0e1217;font-weight:700}" +
      ".pwa-ctl .pwa-cap{flex:1;color:#9aa8b6;font-size:13px;min-width:0}" +
      ".pwa-ctl .pwa-ind{color:#66737f;font-size:12px;white-space:nowrap}";
    document.head.appendChild(stx);

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav">\u2190 Prev</button>' +
      '<button class="pwa-play">Pause</button>' +
      '<button class="pwa-nav">Next \u2192</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    root.appendChild(bar);
    var btns = bar.querySelectorAll("button");
    var capTx = bar.querySelector(".pwa-cap");
    var indTx = bar.querySelector(".pwa-ind");

    var q = new URLSearchParams(location.search);
    var qs = parseInt(q.get("step") || "", 10);
    var idx = (!isNaN(qs) && qs >= 1 && qs <= len) ? qs - 1 : 0;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var playing = isNaN(qs) && !reduced;
    var t = isNaN(qs) ? 0 : 1;
    btns[1].textContent = playing ? "Pause" : "Play";

    btns[0].addEventListener("click", function () { if (idx > 0) { idx--; t = 1; } render(); });
    btns[2].addEventListener("click", function () { if (idx < len - 1) { idx++; t = 1; } render(); });
    btns[1].addEventListener("click", function () { playing = !playing; btns[1].textContent = playing ? "Pause" : "Play"; render(); });

    function render() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
      var tt = clamp(t, 0, 1);
      scenes[idx].api.update(tt);
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + len;
    }

    var last = null, raf = 0;
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % len; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (stx && stx.parentNode) stx.parentNode.removeChild(stx);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();