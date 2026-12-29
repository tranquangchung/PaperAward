/* Persona-Chat (Zhang, Dinan, Urbanek, Szlam, Kiela, Weston, ACL 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/persona-chat-acl2018.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(2), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: bland chit-chat ---------- */
  step("Pre-2018 chatbots were famously bland: no identity, no memory of you, and replies any bot could give. The fix starts with giving the agent a character.", "", function (g) {
    panel(g, 40, 110, 430, 300, "The bland baseline");
    S("rect", { x: 62, y: 160, width: 386, height: 56, rx: 10, fill: C.bg, stroke: C.line }, g);
    TX(g, 80, 184, "You: What do you do for fun?", { "font-size": 14, fill: C.sub });
    TX(g, 80, 206, "Bot: Nice! Tell me more.", { "font-size": 14, "font-weight": 700, fill: C.red });
    bullets(g, 62, 250, [
      "Generic replies, any bot could say them",
      "No consistent personality across turns",
      "Nothing specific to remember about you",
      "Raters find them unengaging (fluency 3.17,",
      "detection 0.51 - easy to spot as a bot)"
    ], C.sub, 14, 28);
    xmark(g, 430, 370, 14);

    panel(g, 500, 110, 420, 300, "The fix: a character sheet", C.teal);
    S("rect", { x: 522, y: 160, width: 376, height: 84, rx: 10, fill: C.bg, stroke: C.teal }, g);
    TX(g, 540, 186, "\"I am a vegetarian. I like swimming.", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 540, 206, "My father used to work for Ford.", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 540, 228, "My favorite band is Maroon 5.\"", { "font-size": 14, "font-weight": 700, fill: C.teal });
    bullets(g, 522, 278, [
      "5 sentences of fictional identity",
      "agent conditions replies on it",
      "and tries to learn YOUR profile back",
      "\"I have a dog, do you have pets too?\""
    ], C.sub, 14, 28);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Persona-Chat: chit-chat with a persona - plus 162k role-played chats to train on.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: the dataset pipeline ---------- */
  step("Three-stage collection: 1,155 five-sentence personas, a rewritten 'revised' set with no word overlap, then 10,907 chats between paired workers role-playing them.", "", function (g) {
    panel(g, 40, 110, 880, 300, "How 162,064 utterances of personal chat were collected");
    S("rect", { x: 70, y: 170, width: 230, height: 90, rx: 10, fill: C.bg, stroke: C.blue }, g);
    TX(g, 185, 200, "1. Personas", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 185, 224, "1,155 workers write", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 185, 242, "5-sentence characters", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 304, 215, 356, 215, C.blue);
    S("rect", { x: 360, y: 170, width: 230, height: 90, rx: 10, fill: C.bg, stroke: C.purple }, g);
    TX(g, 475, 200, "2. Revised personas", { "font-size": 16, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 475, 224, "rephrase / generalize /", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 475, 242, "specialize - no word overlap", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 594, 215, 646, 215, C.purple);
    S("rect", { x: 650, y: 170, width: 230, height: 90, rx: 10, fill: C.bg, stroke: C.teal }, g);
    TX(g, 765, 200, "3. The chats", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 765, 224, "paired Turkers, random", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 765, 242, "personas, 'get to know each other'", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    bullets(g, 70, 300, [
      "162,064 utterances over 10,907 dialogs (val: 1,000 dialogs / 15,602 utts; test: 968 / 15,024)",
      "100 never-seen personas reserved for validation, 100 for test",
      "Revised set exists to block lexical cheating: spotting 'swimming' is not understanding"
    ], C.sub, 14, 30);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "First large corpus where speakers role-play assigned identities - released openly in ParlAI.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 3: the model ladder ---------- */
  step("The bake-off: generative seq2seq and a profile-memory decoder vs ranking IR, Starspace, and two memory nets - the winner attends over profile sentences, not just prepends them.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Generative: decode a reply");
    bullets(g, 62, 160, [
      "Seq2Seq: LSTM encoder-decoder,",
      "persona just prepended to input",
      "Profile Memory: each profile line",
      "is a TF-weighted memory the",
      "decoder attends to every step:",
      "a(t) = softmax(F W(a) h(t)),",
      "c(t) = a(t)^T F"
    ], C.sub, 14, 28);
    TX(g, 62, 366, "best ppl 34.54, hits@1 0.125", { "font-size": 14, "font-weight": 700, fill: C.blue });

    panel(g, 500, 110, 420, 300, "Ranking: pick the best of 100", C.teal);
    bullets(g, 522, 160, [
      "IR baseline: tf-idf cosine to the",
      "most similar training utterance",
      "Starspace: embeddings, margin-rank loss",
      "Profile Memory: q+ = q + SUM s(i) p(i),",
      "s(i) = softmax(sim(q, p(i)))",
      "KV Memory: hop 2 borrows replies",
      "from similar past dialogs"
    ], C.sub, 14, 28);
    TX(g, 522, 366, "best hits@1 0.511 (KV Profile Memory)", { "font-size": 14, "font-weight": 700, fill: C.teal });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Same trick twice: attend over the profile (hop 1), then over past conversations (hop 2).",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 4: revised personas block cheating ---------- */
  step("Swap original personas for rewritten ones with zero word overlap: lexical models collapse (IR 0.410 to 0.207 hits@1), but attention over the profile survives and still gains.", "", function (g) {
    panel(g, 40, 110, 880, 290, "hits@1, original persona vs revised persona (Table 3)");
    hbar(g, 360, 165, 240, 0.410, 0.55, C.dim, "IR baseline (orig)");
    hbar(g, 360, 205, 240, 0.207, 0.55, C.red, "IR baseline (revised)");
    hbar(g, 360, 245, 240, 0.509, 0.55, C.blue, "Profile Mem (orig)");
    hbar(g, 360, 285, 240, 0.354, 0.55, C.teal, "Profile Mem (revised)");
    bullets(g, 62, 350, [
      "IR loses 49% of its score with no words to match - it never understood the persona",
      "Profile Memory keeps 0.354, above its own 0.318 no-persona floor: real persona use"
    ], C.sub, 14, 28);

    S("rect", { x: 40, y: 420, width: 880, height: 56, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 455, "The revised set is the paper's honesty check: what survives is understanding, not vocabulary.",
      { "font-size": 16, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: headline result ---------- */
  step("Result: ranking with a persona hits 0.511 vs 0.092 for the bland baseline, and in human eval the KV profile-memory agent reaches detection 0.81 - close to the 0.95 of real humans.", "", function (g) {
    panel(g, 40, 110, 880, 250, "hits@1 and human detection (Tables 3-4)");
    TX(g, 62, 160, "Ranking hits@1, original persona:", { "font-size": 14, "font-weight": 700, fill: C.sub });
    hbar(g, 360, 175, 240, 0.511, 0.55, C.teal, "KV Profile Memory");
    hbar(g, 360, 211, 240, 0.092, 0.55, C.red, "Seq2Seq (generative)");
    TX(g, 62, 268, "Detection (0.5 = chance, 1.0 = passes as human):", { "font-size": 14, "font-weight": 700, fill: C.sub });
    hbar(g, 360, 283, 240, 0.95, 1.0, C.dim, "real humans");
    hbar(g, 360, 319, 240, 0.81, 1.0, C.purple, "KV Profile Memory");

    S("rect", { x: 40, y: 380, width: 880, height: 40, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 406, "Human eval: KV profile memory fluency 3.97 / engagingness 3.50 vs humans 4.31 / 4.25.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Personas work: specific, engaging, nearly human - DialoGPT and BlenderBot built on it.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Chit-chat was bland", "Personas + 162k role-played chats", "The model ladder", "Revised personas block cheating", "Nearly human, measurably better"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Persona-Chat (Zhang, Dinan, Urbanek, Szlam, Kiela, Weston, ACL 2018)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();