/* PaperAward reader tools (paper page):
 *   - Scratchpad drawer (left): freehand drawing canvas + Markdown/LaTeX notes
 *     with live preview. Saved per paper in this browser (localStorage).
 *   - Compare drawer (right): open a second paper side by side (?compare=<id>).
 * Opened from the "My marks" panel buttons [data-tool="pad"|"compare"].
 * Plain ES5, no dependencies; uses marked + KaTeX auto-render when loaded. */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  if (params.get('embed') === '1') return;          /* inside the compare iframe */
  var paperId = params.get('id');
  if (!paperId) return;

  var PAD_KEY = 'paperaward-pad';
  function loadPads() {
    try { return JSON.parse(localStorage.getItem(PAD_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function savePad(id, pad) {
    var all = loadPads();
    if (!pad.text && !pad.draw) delete all[id]; else all[id] = pad;
    try { localStorage.setItem(PAD_KEY, JSON.stringify(all)); return true; }
    catch (e) { return false; }                      /* quota full */
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  /* ------------------------------------------------------------ drawers */
  function setBodyState() {
    var b = document.body.classList;
    b.toggle('pad-open', !!(padEl && padEl.classList.contains('open')));
    b.toggle('compare-open', !!(cmpEl && cmpEl.classList.contains('open')));
    if (window.dispatchEvent) window.dispatchEvent(new Event('resize'));
  }

  /* ------------------------------------------------------------ scratchpad */
  var padEl = null, canvas, ctx, pad, undo = [], tool = 'pen', color = '#1f2937', size = 3;
  var saveTimer = null;

  function buildPad() {
    pad = loadPads()[paperId] || { text: '', draw: '' };
    padEl = el(
      '<aside class="drawer drawer-left" id="pad-drawer" aria-label="Scratchpad">' +
        '<div class="drawer-head"><strong>&#9998; Scratchpad</strong>' +
          '<span class="drawer-sub">draw · text · $math$ — saved in this browser</span>' +
          '<button type="button" class="drawer-x" data-close="pad" aria-label="Close scratchpad">&times;</button></div>' +
        '<div class="pad-tools" role="toolbar" aria-label="Drawing tools">' +
          '<button type="button" data-t="pen" class="on" title="Pen">&#9998;</button>' +
          '<button type="button" data-t="hl" title="Highlighter">&#9645;</button>' +
          '<button type="button" data-t="eraser" title="Eraser">&#9003;</button>' +
          '<span class="pad-sep"></span>' +
          ['#1f2937', '#dc2626', '#2563eb', '#16a34a', '#d97706'].map(function (c, i) {
            return '<button type="button" data-c="' + c + '" class="sw' + (i ? '' : ' on') +
              '" style="--sw:' + c + '" title="Colour"></button>';
          }).join('') +
          '<span class="pad-sep"></span>' +
          '<select data-size title="Stroke width"><option value="2">thin</option>' +
            '<option value="3" selected>normal</option><option value="6">thick</option></select>' +
          '<span class="pad-sep"></span>' +
          '<button type="button" data-a="undo" title="Undo (Ctrl+Z)">&#8630;</button>' +
          '<button type="button" data-a="clear" title="Clear drawing">Clear</button>' +
          '<button type="button" data-a="png" title="Download drawing as PNG">&#11015;</button>' +
        '</div>' +
        '<div class="pad-canvas-wrap"><canvas id="pad-canvas"></canvas></div>' +
        '<div class="pad-text-head"><span>Text &amp; math</span>' +
          '<span class="pad-hint">Markdown · <code>$x^2$</code> inline · <code>$$\\sum$$</code> block</span></div>' +
        '<textarea id="pad-text" rows="7" placeholder="Notes, derivations, ideas…  e.g.  $\\mathcal{L} = -\\log \\sigma(\\beta \\Delta)$"></textarea>' +
        '<div class="pad-preview" id="pad-preview" aria-live="polite"></div>' +
        '<p class="pad-status" id="pad-status"></p>' +
      '</aside>');
    document.body.appendChild(padEl);
    canvas = padEl.querySelector('canvas');
    ctx = canvas.getContext('2d');
    var ta = padEl.querySelector('#pad-text');
    ta.value = pad.text || '';
    sizeCanvas();
    renderPreview();
    stamp();

    /* toolbar */
    padEl.querySelector('.pad-tools').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t) {
        tool = b.dataset.t;
        padEl.querySelectorAll('[data-t]').forEach(function (x) { x.classList.toggle('on', x === b); });
      } else if (b.dataset.c) {
        color = b.dataset.c; if (tool === 'eraser') { tool = 'pen'; padEl.querySelector('[data-t="pen"]').click(); }
        padEl.querySelectorAll('[data-c]').forEach(function (x) { x.classList.toggle('on', x === b); });
      } else if (b.dataset.a === 'undo') { doUndo(); }
      else if (b.dataset.a === 'clear') {
        if (!confirm('Clear the drawing for this paper?')) return;
        pushUndo(); ctx.clearRect(0, 0, canvas.width, canvas.height); persistDraw();
      } else if (b.dataset.a === 'png') {
        var a = document.createElement('a'); a.href = canvas.toDataURL('image/png');
        a.download = paperId + '-scratch.png'; document.body.appendChild(a); a.click(); a.remove();
      }
    });
    padEl.querySelector('[data-size]').addEventListener('change', function (e) { size = +e.target.value; });

    /* drawing with pointer events (mouse, pen, touch) */
    var drawing = false, last = null;
    function pos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    }
    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault(); canvas.setPointerCapture(e.pointerId);
      pushUndo(); drawing = true; last = pos(e); stroke(last, last, e);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return; var p = pos(e); stroke(last, p, e); last = p;
    });
    function end() { if (drawing) { drawing = false; persistDraw(); } }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    padEl.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && document.activeElement !== ta) { e.preventDefault(); doUndo(); }
    });

    /* text + live math preview */
    ta.addEventListener('input', function () {
      renderPreview();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { pad.text = ta.value; persist(); }, 400);
    });
    window.addEventListener('resize', function () { if (padEl.classList.contains('open')) sizeCanvas(); });
  }

  function stroke(a, b, e) {
    var dpr = canvas.width / canvas.getBoundingClientRect().width;
    var pressure = e.pointerType === 'pen' && e.pressure ? 0.5 + e.pressure : 1;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = 18 * dpr;
    } else if (tool === 'hl') {
      ctx.globalAlpha = 0.25; ctx.strokeStyle = color; ctx.lineWidth = 16 * dpr;
    } else {
      ctx.strokeStyle = color; ctx.lineWidth = size * dpr * pressure;
    }
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x + 0.01, b.y); ctx.stroke();
    ctx.restore();
  }
  function pushUndo() {
    try { undo.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); if (undo.length > 30) undo.shift(); } catch (e) {}
  }
  function doUndo() {
    var img = undo.pop(); if (!img) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.putImageData(img, 0, 0); persistDraw();
  }
  function sizeCanvas() {
    var wrap = canvas.parentElement, w = wrap.clientWidth || 400, h = Math.round(w * 0.75);
    var dpr = window.devicePixelRatio || 1;
    if (canvas.width === Math.round(w * dpr)) return;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    undo = [];
    if (pad.draw) {
      var img = new Image();
      img.onload = function () { ctx.drawImage(img, 0, 0, canvas.width, canvas.height); };
      img.src = pad.draw;
    }
  }
  function isBlank() {
    try {
      var d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      for (var i = 3; i < d.length; i += 4) if (d[i]) return false;
    } catch (e) { return false; }
    return true;
  }
  function persistDraw() { pad.draw = isBlank() ? '' : canvas.toDataURL('image/png'); persist(); }
  function persist() {
    pad.updated = Date.now();
    var ok = savePad(paperId, pad);
    stamp(ok ? '' : 'Browser storage is full — export your marks or download the drawing.');
  }
  function stamp(msg) {
    var s = padEl.querySelector('#pad-status');
    s.textContent = msg || (pad.updated ? 'Saved ' + new Date(pad.updated).toLocaleString() : '');
  }
  function renderPreview() {
    var src = padEl.querySelector('#pad-text').value, out = padEl.querySelector('#pad-preview');
    if (!src.trim()) { out.innerHTML = ''; out.hidden = true; return; }
    out.hidden = false;
    /* protect math from Markdown (underscores, asterisks) before marked runs */
    var maths = [];
    var guarded = src.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, function (m) { maths.push(m); return '\u0000' + (maths.length - 1) + '\u0000'; });
    var html = window.marked && marked.parse ? marked.parse(guarded) : '<p>' + esc(guarded).replace(/\n/g, '<br>') + '</p>';
    html = html.replace(/\u0000(\d+)\u0000/g, function (_, i) { return esc(maths[+i]); });
    out.innerHTML = html;
    out.querySelectorAll('script, iframe, object, embed').forEach(function (n) { n.remove(); });
    out.querySelectorAll('*').forEach(function (n) {
      for (var i = n.attributes.length - 1; i >= 0; i--) {
        var a = n.attributes[i];
        if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name);
      }
    });
    if (typeof renderMathInElement === 'function') {
      try {
        renderMathInElement(out, { delimiters: [{ left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }], throwOnError: false });
      } catch (e) {}
    }
  }
  function togglePad(force) {
    if (!padEl) buildPad();
    var open = force != null ? force : !padEl.classList.contains('open');
    padEl.classList.toggle('open', open);
    setBodyState();
    if (open) { sizeCanvas(); }
    syncButtons();
  }

  /* ------------------------------------------------------------ compare */
  var cmpEl = null, indexList = null;
  function loadIndex() {
    if (indexList) return Promise.resolve(indexList);
    return fetch('data/index.json').then(function (r) { return r.json(); })
      .then(function (d) { indexList = (d.papers || []).filter(function (p) { return p.id !== paperId; }); return indexList; });
  }
  function buildCompare() {
    cmpEl = el(
      '<aside class="drawer drawer-right" id="compare-drawer" aria-label="Compare with another paper">' +
        '<div class="drawer-head"><strong>&#9707; Compare</strong>' +
          '<input type="search" id="cmp-q" placeholder="Search a paper to compare… (title, author, tag)" autocomplete="off">' +
          '<a class="drawer-link" id="cmp-newtab" target="_blank" rel="noopener" hidden title="Open in a new tab">&#8599;</a>' +
          '<button type="button" class="drawer-x" data-close="compare" aria-label="Close compare">&times;</button></div>' +
        '<ul class="cmp-results" id="cmp-results" hidden></ul>' +
        '<p class="cmp-empty" id="cmp-empty">Pick a paper above to read it next to this one.</p>' +
        '<iframe id="cmp-frame" title="Paper for comparison" hidden></iframe>' +
      '</aside>');
    document.body.appendChild(cmpEl);
    var q = cmpEl.querySelector('#cmp-q'), list = cmpEl.querySelector('#cmp-results');
    q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase();
      if (!s) { list.hidden = true; return; }
      loadIndex().then(function (all) {
        var words = s.split(/\s+/);
        var hits = all.filter(function (p) {
          var hay = [p.title, (p.authors || []).join(' '), (p.tags || []).join(' '), p.venue, p.id].join(' ').toLowerCase();
          return words.every(function (w) { return hay.indexOf(w) !== -1; });
        }).slice(0, 12);
        list.innerHTML = hits.length ? hits.map(function (p) {
          return '<li><button type="button" data-open="' + esc(p.id) + '"><strong>' + esc(p.title) +
            '</strong><span>' + esc(p.venue || '') + '</span></button></li>';
        }).join('') : '<li class="none">No paper matches.</li>';
        list.hidden = false;
      });
    });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var b = list.querySelector('[data-open]'); if (b) b.click(); }
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]'); if (b) openCompare(b.dataset.open);
    });
  }
  function openCompare(id) {
    var f = cmpEl.querySelector('#cmp-frame');
    f.src = 'paper.html?id=' + encodeURIComponent(id) + '&embed=1';
    f.hidden = false;
    cmpEl.querySelector('#cmp-empty').hidden = true;
    cmpEl.querySelector('#cmp-results').hidden = true;
    var nt = cmpEl.querySelector('#cmp-newtab'); nt.href = 'paper.html?id=' + encodeURIComponent(id); nt.hidden = false;
    loadIndex().then(function (all) {
      var p = all.filter(function (x) { return x.id === id; })[0];
      cmpEl.querySelector('#cmp-q').value = p ? p.title : id;
    });
    var u = new URL(location.href); u.searchParams.set('compare', id); history.replaceState(null, '', u);
  }
  function toggleCompare(force) {
    if (!cmpEl) buildCompare();
    var open = force != null ? force : !cmpEl.classList.contains('open');
    cmpEl.classList.toggle('open', open);
    var u = new URL(location.href);
    if (!open) { u.searchParams.delete('compare'); history.replaceState(null, '', u); }
    setBodyState();
    if (open && cmpEl.querySelector('#cmp-frame').hidden) setTimeout(function () { cmpEl.querySelector('#cmp-q').focus(); }, 50);
    syncButtons();
  }

  /* ------------------------------------------------------------ wiring */
  function syncButtons() {
    document.querySelectorAll('[data-tool]').forEach(function (b) {
      var on = b.dataset.tool === 'pad' ? !!(padEl && padEl.classList.contains('open'))
                                        : !!(cmpEl && cmpEl.classList.contains('open'));
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-tool], [data-close]');
    if (!t) return;
    var which = t.dataset.tool || t.dataset.close;
    var force = t.dataset.close ? false : null;
    if (which === 'pad') togglePad(force); else if (which === 'compare') toggleCompare(force);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (cmpEl && cmpEl.classList.contains('open') && document.activeElement && document.activeElement.id === 'cmp-q') toggleCompare(false);
  });
  /* restore a compare view from the URL; reopen the pad if it has content? no:
   * the pad opens only on request, so the page stays clean. */
  var c = params.get('compare');
  if (c) { var go = function () { toggleCompare(true); openCompare(c); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }
})();
