/* vllm-sosp2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vllm-sosp2023.js.js"></script>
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

  /* ============ scene 1 — contiguous reservation waste ============ */
  step("Step 1 — contiguous serving reserves each request's max length; most of it never holds tokens.",
    "Profiled: only 20.4%–38.2% of KV-cache memory holds real tokens; the rest starves the batch",
    function (g) {
      var i, a = [];
      TX(g, 60, 140, "req A — 10 reserved, 6 real (toy)", { "font-size": 14, fill: C.sub });
      for (i = 0; i < 10; i++) a.push(S("rect", { x: 60 + i * 40, y: 150, width: 34, height: 34, rx: 4, fill: i < 6 ? "rgba(45,212,167,0.35)" : "rgba(238,243,248,0.04)", stroke: i < 6 ? C.teal : C.grey, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 300, 206, "4 wasted (toy)", { "font-size": 14, fill: C.red, opacity: 0 }));
      TX(g, 60, 242, "req B — 10 reserved, 4 real (toy)", { "font-size": 14, fill: C.sub });
      for (i = 0; i < 10; i++) a.push(S("rect", { x: 60 + i * 40, y: 252, width: 34, height: 34, rx: 4, fill: i < 4 ? "rgba(45,212,167,0.35)" : "rgba(238,243,248,0.04)", stroke: i < 4 ? C.teal : C.grey, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 300, 308, "6 wasted (toy)", { "font-size": 14, fill: C.red, opacity: 0 }));
      TX(g, 560, 150, "three kinds of waste:", { "font-size": 15, fill: C.sub });
      var chips = [["reserved — max length held upfront", 166], ["internal — round-up inside last block", 204], ["external — gaps between sequences", 242]];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 560, y: chips[i][1], width: 340, height: 30, rx: 6, fill: "rgba(244,88,122,0.08)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 572, chips[i][1] + 20, chips[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      var note = TX(g, 60, 366, "free KV memory caps the batch: fewer sequences in flight → slower serving", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.grey, label: "reserved slots (toy)" },
        { x: 480, c: C.teal, label: "real tokens (toy)" },
        { x: 760, c: C.red, label: "KV memory with real tokens" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.025) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["10", "6", "20-38%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — blocks + block table ============ */
  step("Step 2 — PagedAttention: KV cache lives in fixed-size blocks; a block table maps logical to physical.",
    "The attention kernel sums scores over whichever blocks the table points at — contiguity is gone",
    function (g) {
      var i, r, c, a = [];
      TX(g, 60, 140, "logical blocks of one request", { "font-size": 15, fill: C.sub });
      a.push(S("rect", { x: 60, y: 152, width: 184, height: 54, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      for (i = 0; i < 4; i++) a.push(S("rect", { x: 68 + i * 44, y: 164, width: 38, height: 30, rx: 4, fill: "rgba(45,212,167,0.35)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 230, width: 184, height: 54, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      for (i = 0; i < 2; i++) a.push(S("rect", { x: 68 + i * 44, y: 242, width: 38, height: 30, rx: 4, fill: "rgba(45,212,167,0.35)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 60, 308, "block size = 4 tokens (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 332, "kernel: exp(qKᵀ) per block → scores summed → softmax across blocks", { "font-size": 14, fill: C.dim, opacity: 0 }));
      TX(g, 320, 140, "block table", { "font-size": 15, fill: C.sub });
      a.push(S("rect", { x: 320, y: 152, width: 160, height: 86, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 334, 184, "logical 0 → 7", { "font-size": 15, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 334, 214, "logical 1 → 2", { "font-size": 15, fill: C.blue, opacity: 0 }));
      TX(g, 560, 140, "physical GPU blocks", { "font-size": 15, fill: C.sub });
      for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) {
        var id = r * 5 + c, hot = (id === 7 || id === 2);
        a.push(S("rect", { x: 560 + c * 68, y: 152 + r * 44, width: 60, height: 36, rx: 5, fill: hot ? "rgba(45,212,167,0.35)" : "rgba(238,243,248,0.04)", stroke: hot ? C.teal : C.grey, "stroke-width": 1.4, opacity: 0 }, g));
        if (hot) a.push(TX(g, 590 + c * 68, 176 + r * 44, String(id), { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 560, 308, "matching colors = the table's mapping", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var note = TX(g, 60, 372, "on-demand: a block is allocated only when the current one fills; waste ≤ one partial block", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "tokens per block (toy)" },
        { x: 480, c: C.orange, label: "max waste slots (toy)" },
        { x: 760, c: C.blue, label: "external fragmentation" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["4", "≤3", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — sharing + copy-on-write ============ */
  step("Step 3 — the same indirection gives sharing: samples, beams and prefixes hit one physical block.",
    "Copy-on-write plus reference counts keep shared blocks safe; beam search saves up to 55% of KV memory",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 120, y: 180, width: 140, height: 70, rx: 8, fill: "rgba(45,212,167,0.22)", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 190, 210, "phys block", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 190, 232, "prompt KV", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      TX(g, 480, 142, "sample 1 (logical 0)", { "font-size": 14, fill: C.sub });
      TX(g, 480, 242, "sample 2 (logical 0)", { "font-size": 14, fill: C.sub });
      a.push(S("rect", { x: 480, y: 152, width: 150, height: 50, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("rect", { x: 480, y: 252, width: 150, height: 50, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("path", { d: "M480 180 L268 206", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M268 206 L280 198 L282 210 z", fill: C.teal, opacity: 0 }, g));
      a.push(S("path", { d: "M480 274 L268 226", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M268 226 L282 224 L278 212 z", fill: C.teal, opacity: 0 }, g));
      a.push(S("path", { d: "M190 250 L190 316", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M184 316 L190 326 L196 316 z", fill: C.orange, opacity: 0 }, g));
      a.push(S("rect", { x: 120, y: 326, width: 140, height: 48, rx: 8, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 190, 356, "private copy", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 290, 292, "5th token → copy once", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 290, 316, "refcount 2 → 1", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 480, 342, "beam search: up to 55% KV saved", { "font-size": 15, fill: C.teal, opacity: 0 }));
      var note = TX(g, 60, 396, "parallel samples, beams and system prefixes all point logical blocks at shared physical ones", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "samples, 1 shared block" },
        { x: 480, c: C.orange, label: "COW copy on write" },
        { x: 760, c: C.teal, label: "KV saved (beam search)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["2", "1", "55%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — preemption and scheduling ============ */
  step("Step 4 — when memory runs out, the scheduler preempts whole sequences.",
    "Swap to CPU or recompute in one prompt-phase pass; shared sequences are gang-scheduled together",
    function (g) {
      var i, a = [];
      TX(g, 60, 140, "GPU KV memory: full", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 12; i++) a.push(S("rect", { x: 60 + i * 58, y: 150, width: 52, height: 34, rx: 4, fill: "rgba(45,212,167,0.30)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 240, width: 150, height: 40, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 135, 266, "req 7 (running)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M135 280 L135 316", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M129 316 L135 326 L141 316 z", fill: C.orange, opacity: 0 }, g));
      a.push(TX(g, 152, 306, "swap out", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 326, width: 150, height: 40, rx: 6, fill: "rgba(238,243,248,0.05)", stroke: C.grey, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 135, 352, "CPU memory", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 300, y: 240, width: 150, height: 40, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 375, 266, "req 8 (shared)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M330 240 C 330 218, 420 218, 420 240", fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M420 240 L414 230 L426 230 z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 316, 210, "recompute: 1 prompt pass", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 560, 250, "output lengths unknown", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 276, "upfront → reclaim", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 302, "without corrupting", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 328, "shared state", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var note = TX(g, 560, 366, "gang scheduling: shared sequences preempt together", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "paths: swap / recompute" },
        { x: 480, c: C.teal, label: "prompt pass to recompute" },
        { x: 760, c: C.red, label: "corrupted shared blocks" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["2", "1", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — decode loop + kernel ============ */
  step("Step 5 — decode loop: fill the last free slot, page a new block only when the block fills.",
    "Kernel walks the table: per-block scores, one denominator across blocks, weighted V accumulate",
    function (g) {
      var i, a = [];
      TX(g, 60, 150, "current block (4 slots)", { "font-size": 14, fill: C.sub });
      for (i = 0; i < 4; i++) a.push(S("rect", { x: 60 + i * 48, y: 170, width: 42, height: 40, rx: 5, fill: i < 3 ? "rgba(45,212,167,0.30)" : "rgba(245,166,35,0.25)", stroke: i < 3 ? C.teal : C.orange, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 60, 236, "slot 4 filling now", { "font-size": 14, fill: C.orange, opacity: 0 }));
      a.push(S("path", { d: "M252 190 L300 190", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M300 184 L310 190 L300 196 z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 250, 176, "full?", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 316, y: 166, width: 200, height: 48, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 416, 196, "allocate_next_block()", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M416 214 L416 252 L160 252 L160 214", fill: "none", stroke: C.dim, "stroke-width": 1.6, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(S("path", { d: "M154 224 L160 214 L166 224 z", fill: C.dim, opacity: 0 }, g));
      a.push(TX(g, 220, 274, "next logical block", { "font-size": 14, fill: C.dim, opacity: 0 }));
      TX(g, 560, 150, "kernel per step", { "font-size": 15, fill: C.sub });
      var chips = ["exp(q·Kᵀ) in block", "scores s", "denom = Σ s", "o = Σ V·p"];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 560, y: 166 + i * 52, width: 200, height: 40, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, 660, 192 + i * 52, chips[i], { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
        if (i < 3) a.push(S("path", { d: "M660 " + (206 + i * 52) + " L660 " + (216 + i * 52), stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      }
      var note = TX(g, 60, 382, "write KV into the last free slot first; the next block is fetched only through the table", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "slots per block" },
        { x: 480, c: C.orange, label: "alloc per full block" },
        { x: 760, c: C.blue, label: "score terms summed" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["4", "1", "Σ"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline throughput ============ */
  step("Headline: near-zero waste lifts sustained serving throughput 2–4x at similar latency.",
    "OPT-13B, ShareGPT (Sec 6.2, Figs 12-13): vLLM 1.7-2.7x Orca (Oracle), 2.7-8x Orca (Max)",
    function (g) {
      var i, a = [];
      TX(g, 60, 150, "Orca (Max): 2048 reserved per request", { "font-size": 14, fill: C.sub });
      for (i = 0; i < 10; i++) a.push(S("rect", { x: 60 + i * 40, y: 160, width: 34, height: 34, rx: 4, fill: i < 3 ? "rgba(238,243,248,0.14)" : "rgba(238,243,248,0.03)", stroke: i < 3 ? C.sub : C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 470, 183, "7 wasted", { "font-size": 14, fill: C.red, opacity: 0 }));
      TX(g, 60, 240, "vLLM: on-demand blocks", { "font-size": 14, fill: C.sub });
      for (i = 0; i < 10; i++) a.push(S("rect", { x: 60 + i * 40, y: 250, width: 34, height: 34, rx: 4, fill: i < 9 ? "rgba(45,212,167,0.35)" : "rgba(245,166,35,0.20)", stroke: i < 9 ? C.teal : C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 470, 273, "≤1 partial", { "font-size": 14, fill: C.orange, opacity: 0 }));
      var chips = ["1.7 - 2.7x  vs Orca (Oracle)", "2.7 - 8x  vs Orca (Max)", "up to 22x vs FasterTransformer"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 560, y: 160 + i * 46, width: 340, height: 36, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, 574, 184 + i * 46, chips[i], { "font-size": 15, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 60, 366, "same latency, bigger batch: memory efficiency is the lever, not FLOPs", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "serving throughput" },
        { x: 480, c: C.teal, label: "wasted KV memory" },
        { x: 760, c: C.orange, label: "max waste per request" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["2-4x", "~0", "1 block"] : ["", "", ""]);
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
    TX(svg, 40, 54, "vLLM: paging for the KV cache", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "KV cache in fixed-size blocks via a block table: near-zero waste, sharing, 2-4x throughput", { "font-size": 17, fill: C.sub });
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