/* instructgpt-neurips2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/instructgpt-neurips2022.js.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — SFT: labeler demonstrations ============ */
  step("Step 1 — Fine-tune on demonstrations: labelers write ideal answers to ~13k prompts; the base model SFTs on them.",
    "first the format of a good answer — taste comes later from the reward model",
    function (g) {
      var i, a = [], ln = [];
      a.push(S("rect", { x: 60, y: 130, width: 250, height: 44, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 185, 150, "prompt (toy)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 185, 168, "\"Summarize this email.\"", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 320 152 L 344 152 L 344 144 L 356 160 L 344 176 L 344 168 L 320 168 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 366, y: 118, width: 240, height: 92, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 486, 138, "labeler writes ideal answer", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      ln.push(TX(g, 380, 160, "1 line: sender charged twice", { "font-size": 14, fill: C.sub, opacity: 0 }));
      ln.push(TX(g, 380, 180, "2 line: refund requested", { "font-size": 14, fill: C.sub, opacity: 0 }));
      ln.push(TX(g, 380, 200, "3 line: reply sent today (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 612 160 L 624 160 L 624 152 L 638 168 L 624 184 L 624 176 L 612 176 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 642, y: 122, width: 118, height: 40, rx: 8, fill: "rgba(61,73,86,0.5)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 701, 147, "GPT-3 175B", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 764 160 L 776 160 L 776 152 L 790 168 L 776 184 L 776 176 L 764 176 Z", fill: C.teal, opacity: 0 }, g));
      a.push(S("rect", { x: 794, y: 122, width: 118, height: 40, rx: 8, fill: "rgba(45,212,167,0.14)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 853, 140, "SFT model", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 853, 158, "~13k demos", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 268, "one (prompt, ideal answer) pair × ~13,000 prompts — plain supervised fine-tuning", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 312, "what breaks without it: the base model answers with more text, never with the asked task", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "labeler demos (SFT)" },
        { x: 480, c: C.blue, label: "stage of 3" },
        { x: 760, c: C.grey, label: "base model params" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 3; i++) ln[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.06) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["13k", "1/3", "175B"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — reward model from human rankings ============ */
  step("Step 2 — Train a reward model: humans rank K = 4–9 sampled outputs; a Bradley-Terry loss lifts the winner's score.",
    "human taste becomes one scalar per output — the thing PPO can climb",
    function (g) {
      var i, a = [], cards = [];
      var outs = [["A", 0.82], ["B", 0.41], ["C", 0.30], ["D", 0.18]];
      a.push(TX(g, 60, 120, "rank K samples → pairwise loss  L = −log σ(r_win − r_lose)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 4; i++) {
        var y = 146 + i * 46;
        cards.push(S("rect", { x: 60, y: y, width: 300, height: 36, rx: 6, fill: i === 0 ? "rgba(45,212,167,0.12)" : "rgba(61,73,86,0.35)", stroke: i === 0 ? C.teal : C.grey, "stroke-width": i === 0 ? 1.4 : 1, opacity: 0 }, g));
        cards.push(TX(g, 76, y + 23, (i + 1) + ".  summary " + outs[i][0], { "font-size": 14, fill: i === 0 ? C.teal : C.sub, opacity: 0 }));
        cards.push(S("rect", { x: 190, y: y + 11, width: outs[i][1] * 150, height: 14, rx: 3, fill: i === 0 ? C.teal : C.grey, "fill-opacity": 0.8, opacity: 0 }, g));
        cards.push(TX(g, 196 + outs[i][1] * 150, y + 23, outs[i][1].toFixed(2), { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      a.push(S("path", { d: "M 372 200 L 400 200 L 400 190 L 414 208 L 400 226 L 400 216 L 372 216 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 424, y: 150, width: 250, height: 100, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 549, 176, "reward model", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 549, 198, "one scalar r per output", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 549, 222, "6G params (paper)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 684 200 L 712 200 L 712 190 L 726 208 L 712 226 L 712 216 L 684 216 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 736, y: 140, width: 174, height: 120, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 823, 162, "toy: σ(0.82−0.18)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 823, 186, "= 0.65 → L = 0.42", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 823, 210, "win by 0.64 stays", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 823, 232, "rewarded (toy)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 350, "humans rank K = 4–9 outputs per prompt; every pair trains the scalar (toy numbers)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "outputs ranked (K)" },
        { x: 480, c: C.purple, label: "reward scalar" },
        { x: 760, c: C.teal, label: "toy BT loss" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 16; i++) cards[i].setAttribute("opacity", clamp((t - 0.15 - Math.floor(i / 4) * 0.06 - (i % 4) * 0.02) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["4–9", "1 per out", "0.42"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — PPO with a KL leash ============ */
  step("Step 3 — Optimize with PPO: the policy writes, the reward model scores, and a KL penalty (β = 0.02) tethers it to SFT.",
    "reward − β·KL: climb human taste without drifting off the language the base model knew",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 60, y: 130, width: 150, height: 44, rx: 8, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 135, 157, "policy (SFT)", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 220 152 L 244 152 L 244 144 L 256 160 L 244 176 L 244 168 L 220 168 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 266, y: 118, width: 200, height: 68, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 366, 142, "writes a new answer", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 366, 166, "(toy summary again)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 476 152 L 500 152 L 500 144 L 512 160 L 500 176 L 500 168 L 476 168 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 522, y: 118, width: 170, height: 68, rx: 8, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 607, 142, "reward model", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 607, 166, "r = 0.90 (toy)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 702 152 L 726 152 L 726 144 L 738 160 L 726 176 L 726 168 L 702 168 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 748, y: 110, width: 162, height: 84, rx: 10, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 829, 136, "0.90 − 0.02·0.30", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 829, 162, "= 0.894", { "font-size": 17, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 829, 184, "toy numbers", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 60, y: 250, width: 150, height: 40, rx: 8, fill: "rgba(61,73,86,0.5)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 135, 275, "SFT anchor", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 118, y: 178, width: 34, height: 68, rx: 6, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 162, 216, "KL leash  KL = 0.30 (toy)", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(S("rect", { x: 300, y: 250, width: 420, height: 40, rx: 8, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 510, 275, "per-token penalty keeps the policy near the SFT distribution", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 340, "31k prompts from the API distribution feed the loop; gradient ascent on 0.894-style scores", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "KL weight β" },
        { x: 480, c: C.blue, label: "API prompts" },
        { x: 760, c: C.teal, label: "toy reward − β·KL" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["0.02", "31k", "0.894"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — alignment tax and PPO-ptx ============ */
  step("Step 4 — Check the alignment tax: public benchmarks regress; PPO-ptx mixes pretraining updates back in and they recover.",
    "alignment is not free — the fix is to keep training on public text while aligning",
    function (g) {
      var i, a = [], rb = [], tb = [];
      var bms = [["SQuAD", 0.45, 0.78], ["DROP", 0.52, 0.80], ["HellaSwag", 0.60, 0.83], ["WMT (14→en)", 0.40, 0.75]];
      a.push(TX(g, 60, 120, "after PPO alone: bar shrinks (red). After PPO-ptx (γ = 27.8): bar recovers (teal).", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 4; i++) {
        var y = 152 + i * 52;
        a.push(TX(g, 60, y + 14, bms[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        rb.push(S("rect", { x: 220, y: y, width: bms[i][1] * 300, height: 15, rx: 3, fill: C.red, "fill-opacity": 0.75, opacity: 0 }, g));
        tb.push(S("rect", { x: 220, y: y + 19, width: bms[i][2] * 300, height: 15, rx: 3, fill: C.teal, "fill-opacity": 0.85, opacity: 0 }, g));
      }
      a.push(TX(g, 220, 368, "red = PPO only (regression)   teal = PPO-ptx (pretraining mix restores)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 560 160 L 584 160 L 584 152 L 596 168 L 584 184 L 584 176 L 560 176 Z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 610, 150, "mix pretraining", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 610, 170, "updates back in", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 610, 210, "γ = 27.8 weights", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 610, 230, "the public-text loss", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "benchmarks regressed" },
        { x: 480, c: C.teal, label: "PPO-ptx γ" },
        { x: 760, c: C.blue, label: "pretraining mix" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 8; i++) (i < 4 ? rb : tb)[i % 4].setAttribute("opacity", clamp((t - 0.2 - Math.floor(i / 4) * 0.12 - (i % 4) * 0.04) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["4", "27.8", "on"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — results: humans prefer the aligned 1.3B ============ */
  step("Step 5 — Headline: the 1.3B aligned model beats the raw 175B GPT-3 85±3% of the time; hallucinations halve, 41% → 21%.",
    "175B / 1.3B ≈ 135× smaller model, preferred by humans — alignment beats scale alone",
    function (g) {
      var i, a = [], pb = [], hb = [];
      var pref = [["1.3B vs 175B base", 85, "±3"], ["1.3B vs few-shot 175B", 71, "±4"]];
      a.push(TX(g, 60, 120, "human preference (Section 4.1)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 2; i++) {
        var y = 146 + i * 52;
        a.push(TX(g, 60, y + 14, pref[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        pb.push(S("rect", { x: 280, y: y, width: pref[i][1] * 2.4, height: 18, rx: 4, fill: C.teal, "fill-opacity": 0.9, opacity: 0 }, g));
        a.push(TX(g, 288 + pref[i][1] * 2.4, y + 14, pref[i][1] + "%", { "font-size": 15, fill: C.teal, "font-weight": "bold", opacity: 0 }));
        a.push(TX(g, 288 + pref[i][1] * 2.4 + 44, y + 14, pref[i][2], { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      a.push(TX(g, 60, 268, "closed-domain hallucination (Section 4.2)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var hal = [["GPT-3 175B", 41, C.grey], ["InstructGPT 1.3B", 21, C.teal]];
      for (i = 0; i < 2; i++) {
        var y2 = 292 + i * 46;
        a.push(TX(g, 60, y2 + 14, hal[i][0], { "font-size": 14, fill: i ? C.teal : C.sub, "font-weight": i ? "bold" : "normal", opacity: 0 }));
        hb.push(S("rect", { x: 280, y: y2, width: hal[i][1] * 2.4, height: 18, rx: 4, fill: hal[i][2], "fill-opacity": i ? 0.9 : 0.6, opacity: 0 }, g));
        a.push(TX(g, 288 + hal[i][1] * 2.4, y2 + 14, hal[i][1] + "%", { "font-size": 15, fill: i ? C.teal : C.dim, "font-weight": i ? "bold" : "normal", opacity: 0 }));
      }
      a.push(S("rect", { x: 600, y: 140, width: 310, height: 190, rx: 12, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 755, 176, "1.3B  >  175B", { "font-size": 24, fill: C.teal, "text-anchor": "middle", "font-weight": "bold", opacity: 0 }));
      a.push(TX(g, 755, 208, "85% of human comparisons", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 755, 236, "toxic outputs −25%", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 755, 258, "TruthfulQA ~2× more often", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 755, 286, "bias benchmarks unchanged", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 755, 312, "(Sections 4.1–4.2, real numbers)", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "pref. 1.3B vs 175B" },
        { x: 480, c: C.teal, label: "vs few-shot 175B" },
        { x: 760, c: C.red, label: "hallucination 175B" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.016) / 0.1, 0, 1));
          for (i = 0; i < 4; i++) (i < 2 ? pb : hb)[i % 2].setAttribute("opacity", clamp((t - 0.2 - Math.floor(i / 2) * 0.1 - (i % 2) * 0.05) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["85%", "71%", "41%"] : ["", "", ""]);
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
    TX(svg, 40, 54, "InstructGPT: align GPT-3 with RLHF", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Demos, reward model, PPO with a KL leash: 1.3B aligned beats raw 175B 85% of the time", { "font-size": 17, fill: C.sub });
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