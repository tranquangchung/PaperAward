/* PaperAward figure animation player.
 * Animates ON TOP of the paper's own figure: each step dims everything except
 * the focus boxes, draws arrows/labels, and shows a caption.
 *
 * Spec (paper JSON field "figure_anim"):
 * { "figure": "assets/figs/<id>/fig1.png",
 *   "source": "Figure 1 of the paper",
 *   "steps": [
 *     { "caption": "Markdown-free text, $math$ allowed",
 *       "focus":  [[x0, y0, x1, y1], ...],        // fractions of width/height
 *       "arrows": [[xa, ya, xb, yb], ...],        // optional, fractions
 *       "labels": [{"x": .5, "y": .1, "text": "…"}] } ] }
 * A step with no focus shows the whole figure (overview).
 * Usage: FigAnim.mount(el, spec, {typeset: fn}) */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  var uid = 0;

  function mount(el, spec, opts) {
    opts = opts || {};
    var steps = (spec && spec.steps) || [];
    if (!spec || !spec.figure || !steps.length) throw new Error('figure_anim: missing figure or steps');
    var id = 'fa' + (++uid);
    el.classList.add('figanim');
    el.innerHTML =
      '<div class="fa-stage">' +
        '<img class="fa-img" alt="' + esc(spec.source || 'Figure from the paper') + '">' +
        '<svg class="fa-svg" preserveAspectRatio="none" aria-hidden="true"></svg>' +
      '</div>' +
      '<div class="fa-bar">' +
        '<button type="button" class="fa-btn fa-prev">&#9664; Prev</button>' +
        '<button type="button" class="fa-btn fa-play">Pause</button>' +
        '<button type="button" class="fa-btn fa-next">Next &#9654;</button>' +
        '<p class="fa-cap" aria-live="polite"></p>' +
        '<span class="fa-count"></span>' +
      '</div>' +
      '<div class="fa-dots"></div>' +
      (spec.source ? '<p class="fa-src">Animated on ' + esc(spec.source) + '</p>' : '');
    var img = el.querySelector('.fa-img'), svg = el.querySelector('.fa-svg');
    var cap = el.querySelector('.fa-cap'), count = el.querySelector('.fa-count');
    var dots = el.querySelector('.fa-dots'), playBtn = el.querySelector('.fa-play');
    var W = 1000, H = 600, cur = 0, timer = null, playing = true;

    dots.innerHTML = steps.map(function (_, i) {
      return '<button type="button" data-i="' + i + '" aria-label="Step ' + (i + 1) + '"></button>';
    }).join('');

    img.onload = function () {
      H = Math.round(W * img.naturalHeight / img.naturalWidth);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var stepParam = +(new URLSearchParams(location.search).get('step') || 0);
      if (stepParam >= 1 && stepParam <= steps.length) { playing = false; show(stepParam - 1); }
      else show(0);
      sched();
    };
    img.src = spec.figure;

    function rect(b) { return { x: b[0] * W, y: b[1] * H, w: (b[2] - b[0]) * W, h: (b[3] - b[1]) * H }; }

    function show(i) {
      cur = (i + steps.length) % steps.length;
      var st = steps[cur];
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var defs = S('defs', {}, svg);
      var mk = S('marker', { id: id + 'ah', viewBox: '0 0 10 10', refX: 8, refY: 5,
        markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      S('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#e11d48' }, mk);
      var focus = st.focus || [];
      if (focus.length) {
        var mask = S('mask', { id: id + 'm' }, defs);
        S('rect', { x: 0, y: 0, width: W, height: H, fill: 'white' }, mask);
        focus.forEach(function (b) {
          var r = rect(b);
          S('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 8, fill: 'black' }, mask);
        });
        S('rect', { x: 0, y: 0, width: W, height: H, fill: 'rgba(15,23,42,0.62)',
          mask: 'url(#' + id + 'm)', 'class': 'fa-dim' }, svg);
        focus.forEach(function (b) {
          var r = rect(b);
          S('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 8, 'class': 'fa-ring' }, svg);
        });
      }
      (st.arrows || []).forEach(function (a) {
        var x1 = a[0] * W, y1 = a[1] * H, x2 = a[2] * W, y2 = a[3] * H;
        var len = Math.hypot(x2 - x1, y2 - y1);
        S('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': 'fa-arrow',
          'marker-end': 'url(#' + id + 'ah)', style: '--len:' + len }, svg);
      });
      (st.labels || []).forEach(function (l) {
        var g = S('g', { 'class': 'fa-label' }, svg);
        var t = S('text', { x: l.x * W, y: l.y * H, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, g);
        t.textContent = l.text;
        try {
          var bb = t.getBBox();
          var bg = S('rect', { x: bb.x - 8, y: bb.y - 4, width: bb.width + 16, height: bb.height + 8, rx: 8 });
          g.insertBefore(bg, t);
        } catch (e) {}
      });
      cap.innerHTML = esc(st.caption || '');
      if (opts.typeset) opts.typeset(cap);
      count.textContent = 'step ' + (cur + 1) + ' / ' + steps.length;
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === cur); });
    }
    function sched() {
      clearTimeout(timer);
      playBtn.textContent = playing ? 'Pause' : 'Play';
      if (!playing) return;
      var words = String(steps[cur].caption || '').split(/\s+/).length;
      timer = setTimeout(function () { show(cur + 1); sched(); }, Math.max(3500, words * 330));
    }
    el.querySelector('.fa-prev').onclick = function () { playing = false; show(cur - 1); sched(); };
    el.querySelector('.fa-next').onclick = function () { playing = false; show(cur + 1); sched(); };
    playBtn.onclick = function () { playing = !playing; if (playing) show(cur + 1); sched(); };
    dots.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      playing = false; show(+b.dataset.i); sched();
    };
    /* pause while off-screen, so a long page does not keep cycling */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (!e.isIntersecting) clearTimeout(timer); else sched(); });
      }).observe(el);
    }
  }
  window.FigAnim = { mount: mount };
})();
