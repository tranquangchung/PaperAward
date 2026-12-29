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

  // scene 1: the problem - one tutor bot vs a real class
  function scene1(root) {
    const g = el("g", {}, root);
    const left = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 112, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.line }, left);
    TX(260, 138, "today: a single LLM tutor", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, left);
    el("rect", { x: 100, y: 160, width: 140, height: 36, rx: 8, fill: C.panel2, stroke: C.blue }, left);
    TX(170, 183, "question box", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);
    arrow(244, 178, 296, 178, C.blue, left);
    el("rect", { x: 300, y: 160, width: 120, height: 36, rx: 8, fill: C.panel2, stroke: C.blue }, left);
    TX(360, 183, "one answer", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);
    TX(260, 226, "no teacher, no peers, no rhythm", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);
    TX(260, 248, "nothing like a classroom process", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, left);
    TX(260, 292, "task-specific agents exist -", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, left);
    TX(260, 312, "but never one class, with real users,", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, left);
    TX(260, 332, "under anyone's control", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, left);

    const right = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 112, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.green }, right);
    TX(700, 138, "a real class", { fill: C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, right);
    const seats = [
      { x: 560, y: 190, t: "teacher" }, { x: 660, y: 170, t: "peers" },
      { x: 760, y: 190, t: "you" }, { x: 660, y: 240, t: "discussion" }
    ];
    seats.forEach(function (s) {
      el("rect", { x: s.x - 44, y: s.y, width: 88, height: 32, rx: 16, fill: C.panel2, stroke: C.line }, right);
      TX(s.x, s.y + 21, s.t, { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, right);
    });
    arrow(604, 206, 616, 206, C.line, right);
    arrow(704, 202, 716, 202, C.line, right);
    arrow(704, 222, 680, 240, C.line, right);
    arrow(640, 196, 620, 214, C.line, right);
    TX(700, 312, "four behaviors a class needs:", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, right);
    TX(700, 334, "teaching - discussion - encouragement - management", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, right);

    const b = banner(g, "Can LLM agents staff an actual classroom?", "a multi-agent class with a real student inside, plus measurable learning outcomes - unexplored.", C.amber);
    return {
      update: function (t) {
        fade(left, t, 0.05, 0.25);
        fade(right, t, 0.35, 0.55);
        fade(b, t, 0.65, 0.83);
      }
    };
  }

  // scene 2: staff the classroom with roles
  function scene2(root) {
    const g = el("g", {}, root);
    TX(480, 116, "SimClass staffs the class with two kinds of agents - one LLM plus a persona prompt each", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const teach = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 134, width: 400, height: 120, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, teach);
    TX(260, 160, "Teaching agents", { fill: C.blue, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, teach);
    TX(160, 196, "Teacher", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, teach);
    TX(360, 196, "Assistant", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, teach);
    TX(260, 224, "lecture from scripts - supplement - keep discipline", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, teach);
    TX(260, 242, "the authority side of the room", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, teach);

    const mates = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 134, width: 400, height: 120, rx: 10, fill: C.panel, stroke: C.violet, "stroke-width": 1.5 }, mates);
    TX(700, 160, "Classmate agents (4)", { fill: C.violet, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, mates);
    TX(700, 190, "Class Clown - Deep Thinker - Note Taker - Inquisitive Mind", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, mates);
    TX(700, 216, "enliven - challenge - summarize - ask questions", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, mates);
    TX(700, 240, "users can customize more classmates on the platform", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, mates);

    const mid = el("g", { opacity: 0 }, g);
    arrow(464, 194, 496, 194, C.line, mid);
    el("rect", { x: 200, y: 280, width: 560, height: 74, rx: 10, fill: C.panel2, stroke: C.line }, mid);
    TX(480, 308, "the user sits inside the class", { fill: C.ink, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, mid);
    TX(480, 332, "sees only the current slide, the role avatars, and the chat - never the control machinery", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, mid);
    arrow(260, 258, 340, 276, C.line, mid);
    arrow(700, 258, 620, 276, C.line, mid);

    const b = banner(g, "Same model, different personas", "role customization wraps one LLM in a prompt: A = rho(LLM, P_A) tied to the role set.", C.green);
    return {
      update: function (t) {
        fade(teach, t, 0.05, 0.22);
        fade(mates, t, 0.25, 0.42);
        fade(mid, t, 0.45, 0.62);
        fade(b, t, 0.68, 0.86);
      }
    };
  }

  // scene 3: the session controller
  function scene3(root) {
    const g = el("g", {}, root);
    TX(480, 116, "a classroom has no fixed workflow - a hidden manager schedules it like a stage director", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const state = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 140, width: 250, height: 130, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, state);
    TX(185, 166, "class state S(t)", { fill: C.blue, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, state);
    TX(185, 194, "materials taught so far", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, state);
    TX(185, 214, "full dialogue history", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, state);
    TX(185, 234, "the role roster", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, state);
    TX(185, 258, "one snapshot, always current", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, state);

    const mgr = el("g", { opacity: 0 }, g);
    arrow(314, 205, 366, 205, C.amber, mgr);
    el("rect", { x: 370, y: 160, width: 200, height: 90, rx: 10, fill: C.panel, stroke: C.amber, "stroke-width": 1.5 }, mgr);
    TX(470, 186, "manager agent", { fill: C.amber, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, mgr);
    TX(470, 210, "reads S(t), outputs:", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, mgr);
    TX(470, 228, "next speaker,", { fill: C.green, "font-size": 11.5, "font-weight": 700, "text-anchor": "middle" }, mgr);
    TX(470, 244, "next function", { fill: C.green, "font-size": 11.5, "font-weight": 700, "text-anchor": "middle" }, mgr);

    const act = el("g", { opacity: 0 }, g);
    arrow(574, 205, 626, 205, C.green, act);
    el("rect", { x: 630, y: 150, width: 270, height: 110, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, act);
    TX(765, 176, "action executes", { fill: C.green, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, act);
    TX(765, 202, "teacher lectures a script page", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, act);
    TX(765, 222, "or any agent interacts with it", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, act);
    TX(765, 244, "user may interject at any time", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, act);

    const loop = el("g", { opacity: 0 }, g);
    arrow(765, 264, 765, 300, C.dim, loop);
    el("line", { x1: 765, y1: 300, x2: 185, y2: 300, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, loop);
    arrow(185, 300, 185, 276, C.dim, loop);
    el("rect", { x: 330, y: 282, width: 300, height: 36, rx: 8, fill: C.panel2, stroke: C.line }, loop);
    TX(480, 305, "wait a window - user speaks or timeout", { fill: C.ink, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, loop);

    const b = banner(g, "Observe, decide, direct - in a loop", "every action refreshes the state; the re-decision cycle is the rhythm of the class.", C.green);
    return {
      update: function (t) {
        fade(state, t, 0.05, 0.2);
        fade(mgr, t, 0.22, 0.38);
        fade(act, t, 0.4, 0.55);
        fade(loop, t, 0.55, 0.72);
        fade(b, t, 0.72, 0.9);
      }
    };
  }
  // scene 4: function hierarchy - what each role can do
  function scene4(root) {
    const g = el("g", {}, root);
    TX(480, 116, "every agent draws actions from a function hierarchy: teaching tasks, then interaction tasks", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const fx = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 136, width: 400, height: 150, rx: 10, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, fx);
    TX(260, 162, "Teaching functions f(X) - teacher only", { fill: C.blue, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, fx);
    TX(260, 190, "f(0): deliver the next script passage", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, fx);
    TX(260, 212, "f(1): advance to the next page", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, fx);
    TX(260, 240, "tied to the lecture script and slide flow", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fx);
    TX(260, 262, "the class never loses its lesson plan", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fx);

    const fy = el("g", { opacity: 0 }, g);
    el("rect", { x: 500, y: 136, width: 400, height: 150, rx: 10, fill: C.panel, stroke: C.violet, "stroke-width": 1.5 }, fy);
    TX(700, 162, "Interaction functions f(Y) - everyone", { fill: C.violet, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, fy);
    TX(700, 190, "f(n): answer, question, summarize,", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, fy);
    TX(700, 212, "encourage, or manage - with the history", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, fy);
    TX(700, 240, "conditioned on dialogue history H(t)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fy);
    TX(700, 262, "this is where the user enters the class", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, fy);

    const flow = el("g", { opacity: 0 }, g);
    el("rect", { x: 120, y: 316, width: 720, height: 60, rx: 10, fill: C.panel2, stroke: C.line }, flow);
    TX(180, 341, "example turn:", { fill: C.dim, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, flow);
    TX(500, 341, "user asks - assistant answers - teacher adds detail - class clown reframes it", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, flow);
    TX(500, 363, "the manager picks which of these happens next, turn by turn", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, flow);

    const b = banner(g, "Structure for the lesson, freedom for the talk", "the hierarchy keeps a scripted course coherent while every agent can still converse.", C.green);
    return {
      update: function (t) {
        fade(fx, t, 0.05, 0.22);
        fade(fy, t, 0.25, 0.42);
        fade(flow, t, 0.45, 0.62);
        fade(b, t, 0.68, 0.86);
      }
    };
  }

  // scene 5: FIAS - measuring a simulated class
  function scene5(root) {
    const g = el("g", {}, root);
    TX(480, 116, "FIAS: code every 10 s of class into 9 categories - then compare to human teachers", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    const cats = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 134, width: 260, height: 190, rx: 10, fill: C.panel, stroke: C.line }, cats);
    TX(190, 158, "9 behavior categories", { fill: C.ink, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, cats);
    TX(190, 184, "1-4 indirect influence", { fill: C.blue, "font-size": 12, "text-anchor": "middle" }, cats);
    TX(190, 202, "praise - confirm - organize", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, cats);
    TX(190, 228, "5-7 direct influence", { fill: C.amber, "font-size": 12, "text-anchor": "middle" }, cats);
    TX(190, 246, "lecture - ask - respond", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, cats);
    TX(190, 272, "8-9 student talk", { fill: C.violet, "font-size": 12, "text-anchor": "middle" }, cats);
    TX(190, 290, "initiate - respond to a peer", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, cats);
    TX(190, 314, "GPT-4 coder, 92% expert match", { fill: C.green, "font-size": 12, "font-weight": 700, "text-anchor": "middle" }, cats);

    const bars = el("g", { opacity: 0 }, g);
    el("rect", { x: 360, y: 134, width: 540, height: 190, rx: 10, fill: C.panel, stroke: C.line }, bars);
    TX(630, 158, "student agency: two simulated courses vs a human class", { fill: C.ink, "font-size": 13, "font-weight": 800, "text-anchor": "middle" }, bars);
    const rows = [
      { y: 196, lab: "TT - student-talk share", v1: "0.816%", v2: "1.473%", c1: C.blue, c2: C.red },
      { y: 250, lab: "SIR - interaction ratio", v1: "0.896", v2: "0.121", c1: C.green, c2: C.red }
    ];
    rows.forEach(function (r) {
      TX(380, r.y, r.lab, { fill: C.dim, "font-size": 12 }, bars);
      el("rect", { x: 560, y: r.y - 13, width: 120, height: 18, rx: 4, fill: r.c1 }, bars);
      TX(690, r.y, "TAGI course: " + r.v1, { fill: C.ink, "font-size": 12 }, bars);
      el("rect", { x: 560, y: r.y + 9, width: 120, height: 18, rx: 4, fill: r.c2, opacity: 0.75 }, bars);
      TX(690, r.y + 22, "NT course: " + r.v2, { fill: C.ink, "font-size": 12 }, bars);
    });
    TX(630, 310, "Table 2: FIAS-based metrics; NT = non-technical elective, less talkative class", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, bars);

    const b = banner(g, "Simulated classes look like human ones", "TT / ST / SIR match human-teacher baselines; the four classmates lift student talk.", C.green);
    return {
      update: function (t) {
        fade(cats, t, 0.05, 0.22);
        fade(bars, t, 0.3, 0.5);
        fade(b, t, 0.6, 0.78);
      }
    };
  }

  // scene 6: headline results
  function scene6(root) {
    const g = el("g", {}, root);
    const tiles = el("g", { opacity: 0 }, g);
    const data = [
      { x: 60, n: "400+", d: "students across", d2: "two university courses" },
      { x: 350, n: "r = 0.33", d: "engagement vs quiz gain", d2: "p < 0.001, per-message" },
      { x: 640, n: "-26/-45%", d: "user speech without", d2: "classmate agents (ablation)" }
    ];
    data.forEach(function (d) {
      el("rect", { x: d.x, y: 130, width: 260, height: 120, rx: 10, fill: C.panel, stroke: C.green, "stroke-width": 1.5 }, tiles);
      TX(d.x + 130, 176, d.n, { fill: C.green, "font-size": 28, "font-weight": 800, "text-anchor": "middle" }, tiles);
      TX(d.x + 130, 206, d.d, { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, tiles);
      TX(d.x + 130, 226, d.d2, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, tiles);
    });
    const detail = el("g", { opacity: 0 }, g);
    el("rect", { x: 60, y: 274, width: 840, height: 106, rx: 10, fill: C.panel, stroke: C.line }, detail);
    TX(480, 300, "what the study measured", { fill: C.ink, "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, detail);
    TX(480, 326, "quiz accuracy 0.64-0.82 per quiz; FIAS coding by GPT-4 matches experts 92%;", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, detail);
    TX(480, 348, "118 of 400+ enrolled students finished both courses; users rated the class as real;", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, detail);
    TX(480, 370, "removing classmates cut user message length most of all - peers drive participation", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, detail);
    const b = banner(g, "Headline: LLM agents can staff a real class", "controlled content, scripted lesson, LLM classmates - and measurable student engagement.", C.green);
    return {
      update: function (t) {
        fade(tiles, t, 0.05, 0.25);
        fade(detail, t, 0.35, 0.55);
        fade(b, t, 0.65, 0.85);
      }
    };
  }

  const STEPS = [
    {
      build: scene1,
      title: "A Tutor Bot Is Not a Classroom",
      subtitle: "Existing LLM tutors answer questions - none run an actual class with a teacher, peers, and a student inside",
      footer: "Motivation: classroom education is a multi-party process; single-agent tutoring omits it.",
      caption: "The gap: no prior system simulates an entire classroom where a real user attends as a student."
    },
    {
      build: scene2,
      title: "SimClass: Staff the Room with Agents",
      subtitle: "A teacher, an assistant, four custom classmates, and the user - each agent one LLM wrapped in a persona",
      footer: "Section 3: role customization defines each agent from the role set; users see only slides and chat.",
      caption: "The cast: teaching agents carry the lesson, classmates carry the social life of the room."
    },
    {
      build: scene3,
      title: "A Hidden Manager Runs the Show",
      subtitle: "Classrooms have no fixed workflow - a session controller reads the class state and picks who acts next",
      footer: "Section 3.3: manager L maps state S(t) to the next speaker a(t) and function f(t); wait, then re-decide.",
      caption: "The control loop: state receptor, manager decision, action, wait window - the rhythm of a class."
    },
    {
      build: scene4,
      title: "Two Function Tiers Keep It Coherent",
      subtitle: "Teaching functions advance the scripted lesson; interaction functions let any agent converse with the history",
      footer: "Section 3.2: f = f(X) union f(Y); f(0) delivers script, f(n) interacts - structure plus freedom.",
      caption: "The hierarchy: a scripted spine keeps the course on track; open interaction fills the gaps."
    },
    {
      build: scene5,
      title: "Measuring a Simulated Class with FIAS",
      subtitle: "FIAS codes every 10 s into 9 behavior categories; SimClass's metrics land in human-teacher ranges",
      footer: "Tables 1-2: TT, ST and SIR vs two human classes; GPT-4 FIAS coding agrees with experts on 92% of points.",
      caption: "The evidence: simulated classes reproduce human teaching patterns, including student-talk dynamics."
    },
    {
      build: scene6,
      title: "Headline: Agents Can Teach, Peers Drive Talk",
      subtitle: "Engagement predicts quiz gains, classmates boost participation, and students believed the class was real",
      footer: "Figures 3-4 and Table 10: r = 0.33 message-level correlation; ablations remove 26-45% of user speech.",
      caption: "The result: a multi-agent classroom with real users - engagement, learning signal, and a real feeling of class."
    }
  ];

  function mount(host) {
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
    prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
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
