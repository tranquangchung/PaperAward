/* PaperAward site logic.
 *
 * One file serves all pages:
 *   - index.html  (body data-page="index")  -> card grid + filters
 *   - paper.html  (body data-page="paper")  -> single paper, Markdown + KaTeX
 *   - about.html  (body data-page="about")  -> static page; only the theme
 *     toggle needs JavaScript
 *
 * No build step: plain ES2017+, loaded with `defer`.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                        */
  /* ------------------------------------------------------------------ */

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function $(id) { return document.getElementById(id); }

  var SITE_URL = 'https://paperaward.pages.dev';

  /* Plain text from a Markdown/Math field, for meta descriptions. */
  function plainText(value, maxLen) {
    var text = String(value == null ? '' : value)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/\*\*|__|\*|_|`|\$\$/g, '')
      .replace(/\$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (maxLen && text.length > maxLen) {
      text = text.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
    }
    return text;
  }

  function setMeta(attr, key, content) {
    var sel = 'meta[' + attr + '="' + key + '"]';
    var el = document.querySelector(sel);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }

  function setCanonical(url) {
    var el = document.querySelector('link[rel="canonical"]');
    if (!el) {
      el = document.createElement('link');
      el.setAttribute('rel', 'canonical');
      document.head.appendChild(el);
    }
    el.setAttribute('href', url);
  }

  /* Per-page SEO from the paper JSON (title, description, Open Graph,
   * Twitter card, canonical URL). Static placeholders live in paper.html. */
  function updatePaperMeta(paper) {
    var desc = plainText(paper.tldr, 160) ||
      (domainLabel(paper.domain) + ' paper, ' + paper.venue + '.');
    var url = SITE_URL + '/paper.html?id=' + encodeURIComponent(paper.id);
    document.title = paper.title + ' — PaperAward';
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', paper.title + ' — PaperAward');
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:type', 'article');
    setMeta('property', 'og:site_name', 'PaperAward');
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:card', 'summary');
    setMeta('name', 'twitter:title', paper.title + ' — PaperAward');
    setMeta('name', 'twitter:description', desc);
    setCanonical(url);
  }

  /* Markdown -> HTML.
   * Math spans ($...$ / $$...$$) are swapped for placeholders before marked
   * runs, then restored, so Markdown never mangles LaTeX. KaTeX auto-render
   * typesets the result afterwards. If marked is unavailable (e.g. CDN down),
   * fall back to a <pre> block with the raw text. */
  function renderMarkdown(md) {
    if (typeof marked === 'undefined') {
      return '<pre class="raw-fallback">' + esc(md) + '</pre>';
    }
    var math = [];
    var text = String(md == null ? '' : md);
    text = text.replace(/\$\$[\s\S]+?\$\$/g, function (m) {
      math.push(m); return '\u0000M' + (math.length - 1) + '\u0000';
    });
    text = text.replace(/\$[^$\n]+?\$/g, function (m) {
      math.push(m); return '\u0000M' + (math.length - 1) + '\u0000';
    });
    var html = marked.parse(text);
    html = html.replace(/\u0000M(\d+)\u0000/g, function (_, i) {
      return math[Number(i)];
    });
    return html;
  }

  function typesetMath(root) {
    if (typeof renderMathInElement !== 'function') return;
    try {
      renderMathInElement(root, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (e) { /* keep raw text if KaTeX fails on some span */ }
  }

  function difficultyLabel(level) {
    var n = Number(level) || 0;
    var dots = '';
    for (var i = 1; i <= 5; i++) dots += i <= n ? '●' : '○';
    return dots + '  ' + n + '/5';
  }

  function showError(container, message) {
    container.innerHTML = '<div class="error">' + ICON_WARN + ' ' + esc(message) + '</div>';
  }

  function fetchJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status + ' for ' + url);
      return resp.json();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Icons & field formatting                                            */
  /* ------------------------------------------------------------------ */

  /* Emoji render as empty boxes on systems without an emoji font, so every
   * icon in the UI is a small inline SVG stroked with currentColor. */
  var SVG_OPEN = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ' +
    'focusable="false">';
  var ICON_TROPHY = SVG_OPEN +
    '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/>' +
    '<path d="M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10"/>' +
    '<path d="M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10"/>' +
    '<path d="M12 14v4"/><path d="M9 18h6"/><path d="M7 21h10"/></svg>';
  var ICON_CHECK = SVG_OPEN +
    '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>';
  var ICON_WARN = SVG_OPEN +
    '<path d="M10.3 4.3 2.6 17.5a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z"/>' +
    '<path d="M12 9.5v4"/><path d="M12 17h.01"/></svg>';
  var ICON_STAR = SVG_OPEN +
    '<path d="M12 3.5 14.6 9l6 .7-4.4 4.1 1.2 5.9-5.4-3-5.4 3 1.2-5.9L3.4 9.7l6-.7z"/></svg>';

  /* Award labels should stay short (tools/validate.py enforces this), but
   * some files embed verification notes like "(verified at https://…)".
   * Those blow the badge out of the card, so the UI strips any parenthetical
   * that mentions verification or a URL. */
  function cleanAward(award) {
    return String(award == null ? '' : award)
      .replace(/\(([^)]*)\)/g, function (m, inner) {
        return /verified|https?:|www\./i.test(inner) ? '' : m;
      })
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  /* "Must-read" badge (SPEC_V2 must_read): shown on cards and paper pages
   * when a paper carries the field. The citation count comes from Semantic
   * Scholar (data written by tools, never guessed) and is abbreviated:
   * 120000 -> "120k", 1234567 -> "1.2M". */
  function formatCitations(n) {
    if (typeof n !== 'number' || !isFinite(n) || n < 0) return '';
    if (n >= 1000000) {
      var m = Math.round(n / 100000) / 10;
      return (m % 1 === 0 ? m.toFixed(0) : m.toFixed(1)) + 'M';
    }
    if (n >= 1000) {
      var k = Math.round(n / 100) / 10;
      return (k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)) + 'k';
    }
    return String(n);
  }

  function citationCount(p) {
    if (!p) return null;
    var c = p.citations;
    if (c && typeof c === 'object') c = c.count;
    if (typeof c === 'number') return c;
    return (p.must_read && typeof p.must_read.citations === 'number') ? p.must_read.citations : null;
  }

  function mustReadBadge(p) {
    /* Live count (data/citations.json, refreshed at every deploy) first,
     * then the older must_read.citations snapshot. */
    var n = citationCount(p);
    var cit = formatCitations(n);
    /* Owner: no "Must-read" label — show only the citation count. */
    if (!cit) return '';
    return '<span class="badge badge-mustread">' + esc(cit + ' citations') + '</span>';
  }

  /* Domain values are lowercase slugs in the data; the UI shows proper
   * labels ("nlp" -> "NLP", not "Nlp"). */
  var DOMAIN_LABELS = { speech: 'Speech', nlp: 'NLP', vision: 'Vision', ml: 'ML' };
  function domainLabel(domain) {
    return DOMAIN_LABELS[domain] || String(domain == null ? '' : domain);
  }

  /* Inline Markdown for single-line fields (tldr): emphasis, code and links
   * via marked.parseInline, with the same math-placeholder protection as
   * renderMarkdown so LaTeX survives Markdown. Falls back to a tiny built-in
   * parser when the marked CDN is unavailable. KaTeX typesets any $…$ span
   * afterwards (typesetMath runs on the grid / the paper article). */
  function mdInline(text) {
    var src = String(text == null ? '' : text);
    var math = [];
    src = src.replace(/\$\$[\s\S]+?\$\$/g, function (m) {
      math.push(m); return '\u0000M' + (math.length - 1) + '\u0000';
    });
    src = src.replace(/\$[^$\n]+?\$/g, function (m) {
      math.push(m); return '\u0000M' + (math.length - 1) + '\u0000';
    });
    var html;
    if (typeof marked !== 'undefined' && typeof marked.parseInline === 'function') {
      html = marked.parseInline(src);
    } else {
      html = esc(src)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
    }
    return html.replace(/\u0000M(\d+)\u0000/g, function (_, i) {
      return math[Number(i)];
    });
  }

  /* ------------------------------------------------------------------ */
  /* Theme toggle (light / dark, persisted)                               */
  /* ------------------------------------------------------------------ */

  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') ||
      (systemPrefersDark() ? 'dark' : 'light');
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('pa-theme'); } catch (e) { /* ignore */ }
    if (saved !== 'light' && saved !== 'dark') saved = systemPrefersDark() ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', saved);

    var btn = $('theme-toggle');
    if (!btn) return;
    /* The button holds two inline SVG icons (moon + sun) and CSS picks the
     * right one per theme. Writing textContent here would destroy the SVGs,
     * so JS only maintains the accessible name. */
    function updateBtn() {
      var dark = currentTheme() === 'dark';
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
    }
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('pa-theme', next); } catch (e) { /* ignore */ }
      updateBtn();
      /* v2 paper pages redraw Mermaid diagrams so they match the theme. */
      if (typeof window.paOnThemeChange === 'function') window.paOnThemeChange();
    });
    updateBtn();
  }

  /* ------------------------------------------------------------------ */
  /* Index page                                                           */
  /* ------------------------------------------------------------------ */

  var allPapers = [];
  /* Full paper list of the page being rendered (index.json entries), used by
   * v2 pages to resolve read_first / read_next / prerequisite site ids. */
  var indexListCache = [];
  /* Learning paths (data/paths.json): array of {id,title,description,papers[]}
   * plus difficulty_legend. Loaded on the index page; null when unavailable. */
  var pathsData = null;
  /* id -> best position in any learning path (lower = read earlier). */
  var learningRank = {};

  /* Cards show the plain-language one_liner when present (v2 papers);
   * older papers fall back to the v1 tldr. */
  function cardText(p) {
    return (p.one_liner && String(p.one_liner).trim()) || p.tldr;
  }

  /* Per-reader pins (owner request): "top" = keep at the top to re-read,
   * "bottom" = already know it, push it down. Stored only in this browser. */
  var PIN_KEY = 'paperaward-pins';
  function loadPins() {
    try { return JSON.parse(localStorage.getItem(PIN_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  var pins = loadPins();
  function setPin(id, where) {
    if (!where || pins[id] === where) delete pins[id]; else pins[id] = where;
    try { localStorage.setItem(PIN_KEY, JSON.stringify(pins)); } catch (e) {}
  }
  var FAV_KEY = 'paperaward-favs', SEEN_KEY = 'paperaward-seen';
  function loadObj(k) {
    try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveObj(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  var NOTES_KEY = 'paperaward-notes';
  var favs = loadObj(FAV_KEY), seen = loadObj(SEEN_KEY), notes = loadObj(NOTES_KEY);
  function setNote(id, text) {
    text = String(text || '');
    if (text.trim()) notes[id] = { text: text, updated: Date.now() }; else delete notes[id];
    saveObj(NOTES_KEY, notes);
  }
  function noteText(id) { return notes[id] && notes[id].text || ''; }
  function toggleFav(id) {
    if (favs[id]) delete favs[id]; else favs[id] = Date.now();
    saveObj(FAV_KEY, favs);
  }
  function markSeen(id) { if (!seen[id]) { seen[id] = Date.now(); saveObj(SEEN_KEY, seen); } }
  /* Export / import of all reader marks (they live only in this browser). */
  function exportMarks() {
    var data = { app: 'paperaward', version: 1, exported: new Date().toISOString(),
                 pins: pins, favs: favs, seen: seen, notes: notes, pads: loadObj('paperaward-pad') };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'paperaward-my-list-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function importMarks(file, done) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!d || d.app !== 'paperaward') throw new Error('not a PaperAward list');
        Object.keys(d.pins || {}).forEach(function (k) { pins[k] = d.pins[k]; });
        Object.keys(d.favs || {}).forEach(function (k) { favs[k] = d.favs[k]; });
        Object.keys(d.seen || {}).forEach(function (k) { if (!seen[k]) seen[k] = d.seen[k]; });
        /* notes: keep the newer copy of each note */
        Object.keys(d.notes || {}).forEach(function (k) {
          var n = d.notes[k];
          if (n && n.text && (!notes[k] || (n.updated || 0) > (notes[k].updated || 0))) notes[k] = n;
        });
        var pads = loadObj('paperaward-pad');
        Object.keys(d.pads || {}).forEach(function (k) {
          var n = d.pads[k];
          if (n && (!pads[k] || (n.updated || 0) > (pads[k].updated || 0))) pads[k] = n;
        });
        saveObj('paperaward-pad', pads);
        saveObj(PIN_KEY, pins); saveObj(FAV_KEY, favs); saveObj(SEEN_KEY, seen); saveObj(NOTES_KEY, notes);
        done(null, Object.keys(d.favs || {}).length + Object.keys(d.pins || {}).length +
                   Object.keys(d.notes || {}).length);
      } catch (e) { done(e); }
    };
    r.readAsText(file);
  }
  function pinRank(p) { return pins[p.id] === 'top' ? 0 : pins[p.id] === 'bottom' ? 2 : 1; }
  function pinButtons(p) {
    var st = pins[p.id] || '';
    var fav = !!favs[p.id];
    return '<span class="pin-btns">' +
      '<span role="button" tabindex="0" class="pin-btn fav' + (fav ? ' is-on' : '') +
        '" data-pin="fav" data-id="' + esc(p.id) + '" aria-label="' +
        (fav ? 'Remove from favourites' : 'Add to favourites') + '" title="' +
        (fav ? 'Remove from favourites' : 'Add to favourites') + '">' + (fav ? '&#9733;' : '&#9734;') + '</span>' +
      '<span role="button" tabindex="0" class="pin-btn' + (st === 'top' ? ' is-on' : '') +
        '" data-pin="top" data-id="' + esc(p.id) + '" aria-label="' +
        (st === 'top' ? 'Unpin from top' : 'Keep at top (read again)') + '" title="' +
        (st === 'top' ? 'Unpin from top' : 'Keep at top (read again)') + '">&#8679;</span>' +
      '<span role="button" tabindex="0" class="pin-btn' + (st === 'bottom' ? ' is-on' : '') +
        '" data-pin="bottom" data-id="' + esc(p.id) + '" aria-label="' +
        (st === 'bottom' ? 'Move back to normal order' : 'I know this one, move to bottom') + '" title="' +
        (st === 'bottom' ? 'Move back to normal order' : 'I know this one, move to bottom') + '">&#8681;</span>' +
      '</span>';
  }

  /* Same reader buttons (favourite / keep at top / push down) for any card on the site.
   * Callers pass a namespaced id, e.g. "ds:librispeech", "ch:mosaic". */
  window.PAMarks = {
    buttons: function (id) { return pinButtons({ id: id }); },
    rank: function (id) { return pinRank({ id: id }); },
    cls: function (id) { return (pins[id] ? ' pinned-' + pins[id] : '') + (favs[id] ? ' is-fav' : ''); },
    handle: function (e) {
      var b = e.target.closest && e.target.closest('.pin-btn');
      if (!b) return false;
      e.preventDefault(); e.stopPropagation();
      if (b.getAttribute('data-pin') === 'fav') toggleFav(b.getAttribute('data-id'));
      else setPin(b.getAttribute('data-id'), b.getAttribute('data-pin'));
      return true;
    }
  };
  function paperCard(p) {
    var awardText = cleanAward(p.award);
    var awardBadge = awardText
      ? '<span class="badge badge-award">' + ICON_TROPHY + esc(awardText) + '</span>'
      : '';
    var mrBadge = '';  /* owner: citations only on the paper page, not on homepage cards */
    var tags = (p.tags || []).map(function (t) {
      return '<span class="tag">' + esc(t) + '</span>';
    }).join('');
    var authors = (p.authors || []).slice(0, 3).join(', ') +
      ((p.authors || []).length > 3 ? ' et al.' : '');

    return '' +
      '<a class="card' + (pins[p.id] ? ' pinned-' + pins[p.id] : '') +
        '" href="paper.html?id=' + encodeURIComponent(p.id) + '">' +
        '<div class="card-top">' +
          '<span class="badge badge-domain domain-' + esc(p.domain) + '">' + esc(domainLabel(p.domain)) + '</span>' +
          awardBadge +
          mrBadge +
          '<span class="card-year">' +
            (notes[p.id] ? '<span class="seen-mark note-mark" title="' + esc(noteText(p.id).slice(0, 200)) + '">&#9998; Note</span> ' : '') +
            (seen[p.id] ? '<span class="seen-mark" title="You opened this paper">&#10003; Read</span> ' : '') +
            esc(p.year) + '</span>' +
        '</div>' +
        '<h2 class="card-title">' + esc(p.title) + '</h2>' +
        '<p class="card-venue">' + esc(p.venue) + ' · ' + esc(authors) + '</p>' +
        '<p class="card-tldr">' + mdInline(cardText(p)) + '</p>' +
        '<div class="card-tags">' + tags + '</div>' +
        '<div class="card-foot">' +
          '<span class="difficulty" title="Reading difficulty: ' +
            esc((pathsData && pathsData.difficulty_legend &&
                 pathsData.difficulty_legend[String(p.difficulty)]) ||
                '1 = undergrad with one ML course … 5 = specialist') + '">' +
            difficultyLabel(p.difficulty) + '</span>' +
          pinButtons(p) +
        '</div>' +
      '</a>';
  }

  function fillSelectOptions(select, values, labelPrefix) {
    values.forEach(function (v) {
      var opt = document.createElement('option');
      opt.value = v;
      opt.textContent = labelPrefix ? labelPrefix + v : String(v);
      select.appendChild(opt);
    });
  }

  function uniqueSorted(values) {
    var seen = {};
    var out = [];
    values.forEach(function (v) {
      if (v != null && v !== '' && !seen[v]) { seen[v] = true; out.push(v); }
    });
    return out;
  }

  function initIndexControls() {
    var conferences = uniqueSorted(allPapers.map(function (p) { return p.conference; })).sort();
    var years = uniqueSorted(allPapers.map(function (p) { return p.year; }))
      .sort(function (a, b) { return b - a; });
    fillSelectOptions($('conference-list') || $('filter-conference'), conferences);  /* searchable: <input list> + <datalist> */
    fillSelectOptions($('filter-year'), years);

    ['search-input', 'filter-mine', 'filter-domain', 'filter-conference', 'filter-year',
     'sort-select'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('input', renderGrid);
    });
  }

  /* Filters live in the query string (?q=…&domain=…&year=…)
   * so any view can be bookmarked or shared. writeStateToUrl() keeps the URL in
   * sync (called from renderGrid, via history.replaceState); readStateFromUrl()
   * restores it on load — after the selects have been populated. */
  function readStateFromUrl() {
    var params = new URLSearchParams(window.location.search);
    if (params.has('q') && $('search-input')) $('search-input').value = params.get('q');
    if (params.has('domain')) $('filter-domain').value = params.get('domain');
    if (params.has('conference')) $('filter-conference').value = params.get('conference');
    if (params.has('year')) $('filter-year').value = params.get('year');
    if (params.has('mine') && $('filter-mine')) $('filter-mine').value = params.get('mine');
    if (params.has('sort')) $('sort-select').value = params.get('sort');
  }

  function writeStateToUrl() {
    var params = new URLSearchParams();
    var q = $('search-input').value.trim();
    if (q) params.set('q', q);
    var domain = $('filter-domain').value;
    if (domain) params.set('domain', domain);
    var conference = $('filter-conference').value;
    if (conference) params.set('conference', conference);
    var year = $('filter-year').value;
    if (year) params.set('year', year);
    var mineV = $('filter-mine') ? $('filter-mine').value : '';
    if (mineV) params.set('mine', mineV);
    var sort = $('sort-select').value;
    /* 'cited-desc' is the default; keep it out of the URL. */
    if (sort && sort !== 'cited-desc') params.set('sort', sort);
    var qs = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
  }

  /* "/" focuses the search box, like most search-driven sites. Ignored while
   * typing in any field and when modifier keys are held (browser shortcuts
   * keep working). */
  function initSearchShortcut() {
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var input = $('search-input');
      if (!input) return;
      e.preventDefault();
      input.focus();
      input.select();
    });
  }

  function filteredPapers() {
    var q = $('search-input').value.trim().toLowerCase();
    var domain = $('filter-domain').value;
    var conference = $('filter-conference').value;
    var year = $('filter-year').value;
    var sort = $('sort-select').value;

    var mine = $('filter-mine') ? $('filter-mine').value : '';
    var out = allPapers.filter(function (p) {
      if (mine === 'fav' && !favs[p.id]) return false;
      if (mine === 'top' && pins[p.id] !== 'top') return false;
      if (mine === 'known' && pins[p.id] !== 'bottom') return false;
      if (mine === 'unread' && (seen[p.id] || pins[p.id] === 'bottom')) return false;
      if (mine === 'read' && !seen[p.id]) return false;
      if (mine === 'notes' && !notes[p.id]) return false;
      if (domain && p.domain !== domain) return false;
      if (conference && String(p.conference || '').toLowerCase().indexOf(conference.trim().toLowerCase()) < 0) return false;  /* substring, case-insensitive */
      if (year && String(p.year) !== year) return false;
      if (q) {
        var hay = [
          p.title, (p.authors || []).join(' '), (p.tags || []).join(' '),
          p.one_liner, p.tldr, p.venue, noteText(p.id)
        ].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    /* Default sort is "learning order": papers that appear in a learning
     * path come first, in path order; everything else follows by year
     * (newest first). Papers outside any path keep their relative year
     * order, so the grid never looks arbitrary. */
    function learningKey(p) {
      var r = learningRank[p.id];
      return r == null ? 1000 : r;
    }
    out.sort(function (a, b) {
      var pr = pinRank(a) - pinRank(b);
      if (pr) return pr;
      if (sort === 'year-asc') return (a.year || 0) - (b.year || 0) ||
        String(a.title).localeCompare(String(b.title));
      if (sort === 'title-asc') return String(a.title).localeCompare(String(b.title));
      if (sort === 'cited-desc') return (citationCount(b) || 0) - (citationCount(a) || 0) ||
        (b.year || 0) - (a.year || 0);
      if (sort === 'learning') {
        return learningKey(a) - learningKey(b) ||
          (b.year || 0) - (a.year || 0) ||
          String(a.title).localeCompare(String(b.title));
      }
      return (b.year || 0) - (a.year || 0) || String(a.title).localeCompare(String(b.title));
    });
    return out;
  }

  function renderGrid() {
    var grid = $('grid');
    var papers = filteredPapers();
    if (!papers.length) {
      grid.innerHTML = '<p class="empty">No papers match your filters. ' +
        'Try clearing the search box or choosing “All …”.</p>';
    } else {
      /* Thousands of papers: render in batches of 60 as the reader scrolls
         (owner: "kéo chuột xuống vài nghìn paper, có nặng ko"). Filters and
         search still run over the full list. */
      var BATCH = 60, shown = 0;
      grid.innerHTML = '';
      if (grid._moreObserver) grid._moreObserver.disconnect();
      var sentinel = document.createElement('button');
      sentinel.type = 'button';
      sentinel.className = 'grid-sentinel btn-more';
      sentinel.style.cssText = 'grid-column:1/-1;justify-self:center;margin:1.5rem auto;padding:.6rem 1.4rem;font-size:1rem;cursor:pointer;';
      var addBatch = function () {
        var tmp = document.createElement('div');
        tmp.innerHTML = papers.slice(shown, shown + BATCH).map(paperCard).join('');
        shown += BATCH;
        typesetMath(tmp);   /* TL;DRs may contain $…$ math (e.g. ResNet) */
        while (tmp.firstChild) grid.insertBefore(tmp.firstChild, sentinel);
        var left = papers.length - shown;
        if (left <= 0) { if (grid._moreObserver) grid._moreObserver.disconnect(); sentinel.remove(); }
        else sentinel.textContent = 'Show more papers (' + left + ' left)';
      };
      sentinel.addEventListener('click', addBatch);
      grid.appendChild(sentinel);
      addBatch();
      if (shown < papers.length && 'IntersectionObserver' in window) {
        grid._moreObserver = new IntersectionObserver(function (es) {
          if (es.some(function (e) { return e.isIntersecting; })) addBatch();
        }, { rootMargin: '600px 0px' });
        grid._moreObserver.observe(sentinel);
      }
    }
    $('result-count').textContent = papers.length + ' of ' + allPapers.length +
      ' paper' + (allPapers.length === 1 ? '' : 's');
    writeStateToUrl();
  }

  function initIndex() {
    var grid = $('grid');
    function onPin(e) {
      var b = e.target.closest && e.target.closest('.pin-btn');
      if (!b) return;
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); e.stopPropagation();
      if (b.getAttribute('data-pin') === 'fav') toggleFav(b.getAttribute('data-id'));
      else setPin(b.getAttribute('data-id'), b.getAttribute('data-pin'));
      renderGrid();
    }
    grid.addEventListener('click', onPin);
    var ex = $('export-marks'), im = $('import-marks'), imf = $('import-file');
    if (ex) ex.addEventListener('click', exportMarks);
    if (im && imf) {
      im.addEventListener('click', function () { imf.click(); });
      imf.addEventListener('change', function () {
        if (!imf.files[0]) return;
        importMarks(imf.files[0], function (err, n) {
          var st = $('marks-status');
          if (st) st.textContent = err ? 'Import failed: ' + err.message : 'Imported ' + n + ' marks.';
          imf.value = '';
          renderGrid();
        });
      });
    }
    grid.addEventListener('keydown', onPin);
    /* paths.json is optional and only feeds the learning-order rank below
     * (the "Start here" section was removed by owner request); the grid
     * must work without it. */
    var pathsPromise = fetchJSON('data/paths.json').then(function (data) {
      pathsData = data;
    }, function () { pathsData = null; });
    Promise.all([pathsPromise, fetchJSON('data/index.json')]).then(function (res) {
      var data = res[1];
      allPapers = data.papers || [];
      if (!allPapers.length) {
        grid.innerHTML = '<p class="empty">The index is empty. Run ' +
          '<code>python3 tools/build_index.py</code> after adding papers under ' +
          '<code>data/papers/</code>.</p>';
        $('result-count').textContent = '';
        return;
      }
      /* Build the learning-order rank map (first position wins per paper). */
      if (pathsData && Array.isArray(pathsData.paths)) {
        pathsData.paths.forEach(function (path) {
          (path.papers || []).forEach(function (id, i) {
            if (learningRank[id] == null || i < learningRank[id]) learningRank[id] = i;
          });
        });
      }
      initIndexControls();
      initSearchShortcut();
      readStateFromUrl();
      renderGrid();
    }).catch(function (err) {
      showError(grid, 'Could not load data/index.json (' + err.message + '). ' +
        'Run `python3 tools/build_index.py` first.');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Paper page: v2 learning layers                                       */
  /* ------------------------------------------------------------------ */

  /* A paper is "v2" when it carries at least one SPEC_V2 field. Everything
   * else renders the v1 layout unchanged (gradual migration). */
  var V2_FIELDS = ['one_liner', 'time_to_read', 'read_first', 'read_next',
    'diagram', 'idea_in_5', 'analogy', 'toy_example', 'walkthrough',
    'metrics', 'results_takeaways', 'remember', 'self_check',
    'prerequisites_v2', 'pseudocode'];
  function hasV2(paper) {
    return !!(paper && V2_FIELDS.some(function (k) { return paper[k] != null; }));
  }

  function strOr(v) { return v == null ? '' : String(v).trim(); }

  /* First sentence of a glossary explanation, for the "Terms on this page"
   * box and the tooltips (full text stays in the Glossary section). */
  function firstSentence(text) {
    var s = String(text == null ? '' : text).trim();
    var m = s.match(/^([^.!?]*[.!?])(\s|$)/);
    return m ? m[1] : s;
  }

  /* Candidate surface forms for tooltip matching: the term itself plus the
   * acronym inside parentheses, e.g. "CTC (Connectionist Temporal
   * Classification)" -> also match "CTC" and the parenthesised phrase. */
  function termForms(term) {
    var forms = [String(term || '').trim()];
    var m = String(term || '').match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    if (m) {
      forms.push(m[1].trim(), m[2].trim());
    }
    return forms.filter(function (f) { return f.length >= 3; })
      .sort(function (a, b) { return b.length - a.length; });
  }

  /* Wrap the FIRST use of every glossary term in the article with a
   * tooltip. Only text nodes outside links, headings, KaTeX output, the
   * terms box, the glossary, code blocks and <pre>/<code> are touched —
   * code comments must stay verbatim. */
  function applyTermTooltips(root, glossary) {
    if (!Array.isArray(glossary) || !glossary.length || !root) return;
    var entries = [];
    glossary.forEach(function (g) {
      if (!g || !g.term) return;
      termForms(g.term).forEach(function (form) {
        entries.push({ form: form, def: firstSentence(g.explanation) });
      });
    });
    var used = {};
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!p || !node.nodeValue || !node.nodeValue.trim()) {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest('a, h1, h2, h3, .katex, .terms-box, .glossary, ' +
                        '.card, script, style, .toc, .keyword-chips, .keywords-list, ' +
                        'pre, code')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach(function (node) {
      if (used.__done) return;
      var text = node.nodeValue;
      var lower = text.toLowerCase();
      var best = null;
      entries.forEach(function (e) {
        if (used[e.form.toLowerCase()]) return;
        var i = lower.indexOf(e.form.toLowerCase());
        if (i === -1) return;
        if (!best || i < best.i || (i === best.i && e.form.length > best.e.form.length)) {
          best = { i: i, e: e };
        }
      });
      if (!best) return;
      used[best.e.form.toLowerCase()] = true;
      var span = document.createElement('span');
      span.className = 'term-tooltip';
      span.setAttribute('tabindex', '0');
      span.setAttribute('data-def', best.e.def);
      span.textContent = text.slice(best.i, best.i + best.e.form.length);
      span.setAttribute('aria-label', span.textContent + ': ' + best.e.def);
      var frag = document.createDocumentFragment();
      if (best.i > 0) frag.appendChild(document.createTextNode(text.slice(0, best.i)));
      frag.appendChild(span);
      if (best.i + best.e.form.length < text.length) {
        frag.appendChild(document.createTextNode(text.slice(best.i + best.e.form.length)));
      }
      node.parentNode.replaceChild(frag, node);
    });
  }

  /* Read-first / read-next / prerequisites navigation for v2 papers. */
  function paperLinkHtml(id, label) {
    var p = null;
    (indexListCache || []).forEach(function (x) { if (x.id === id) p = x; });
    if (!p) {
      return '<span class="read-link missing">' + esc(label || id) + '</span>';
    }
    return '<a class="read-link" href="paper.html?id=' + encodeURIComponent(id) + '">' +
      esc(p.title) + ' <span class="read-meta">(' + esc(p.year) + ')</span></a>';
  }

  function learningPathNavHtml(paper) {
    var parts = [];
    if (Array.isArray(paper.read_first) && paper.read_first.length) {
      parts.push('<div class="read-row"><span class="read-label">Read first:</span> ' +
        paper.read_first.map(function (id) { return paperLinkHtml(id); })
          .join(' ') + '</div>');
    }
    if (Array.isArray(paper.read_next) && paper.read_next.length) {
      parts.push('<div class="read-row"><span class="read-label">Read next:</span> ' +
        paper.read_next.map(function (id) { return paperLinkHtml(id); })
          .join(' ') + '</div>');
    }
    if (!parts.length) return '';
    return '<nav class="reading-path" aria-label="Where to read this paper">' +
      parts.join('') + '</nav>';
  }

  /* prerequisites_v2: one line per concept + where to learn it (site id,
   * URL, or null). Replaces the v1 checklist on v2 pages. */
  function prerequisitesV2Html(items) {
    if (!Array.isArray(items) || !items.length) return '';
    var rows = items.map(function (it) {
      var learn = '';
      var l = strOr(it.learn);
      if (l) {
        if (/^https?:\/\//i.test(l)) {
          learn = ' <a href="' + esc(l) + '" target="_blank" rel="noopener">learn more</a>';
        } else if (foundationById(l)) {
          /* SPEC_FOUNDATIONS: learn is an AI Foundations id when one fits —
           * link the foundation page instead of a paper. */
          var fnd = foundationById(l);
          learn = ' <a class="prereq-foundation" href="foundation.html?id=' +
            encodeURIComponent(l) + '">Foundation: ' +
            esc(strOr(fnd.title) || l) + '</a>';
        } else {
          var p = null;
          (indexListCache || []).forEach(function (x) { if (x.id === l) p = x; });
          learn = p
            ? ' <a href="paper.html?id=' + encodeURIComponent(l) + '">Read: ' +
              esc(p.title) + '</a>'
            : ' <a href="index.html?q=' + encodeURIComponent(l) + '">Read: ' +
              esc(l) + '</a>';
        }
      }
      return '<li class="prereq-item"><strong>' + esc(it.concept) + '</strong> — ' +
        esc(it.one_line) + learn + '</li>';
    }).join('');
    return sectionHtml('prerequisites-v2', 'What you need to know',
      '<p class="section-intro">One line per concept. Skipped anything? Fix it here ' +
      'before or after reading.</p><ul class="prereq-list">' + rows + '</ul>');
  }

  /* ------------------------------------------------------------------ */
  /* Mermaid diagram (v2 "diagram" field)                                 */
  /* ------------------------------------------------------------------ */

  var mermaidRendered = 0;

  /* Long left-to-right chains shrink to unreadable sizes inside a card:
   * convert "flowchart LR" / "graph LR" with more than 4 nodes to TD so the
   * diagram grows downward at full size instead. */
  function readableMermaidSrc(src) {
    var arrows = (src.match(/-->/g) || []).length;
    if (arrows > 3 && /^\s*(flowchart|graph)\s+LR\b/.test(src)) {
      return src.replace(/^(\s*(?:flowchart|graph)\s+)LR\b/, '$1TD');
    }
    return src;
  }

  function renderMermaidDiagrams() {
    var els = document.querySelectorAll('.mermaid-src');
    if (!els.length || typeof mermaid === 'undefined') return;
    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: currentTheme() === 'dark' ? 'dark' : 'default',
        securityLevel: 'strict',
        /* Never scale the diagram down to the container width — it scrolls
         * horizontally instead, keeping labels at their natural ~16px. */
        flowchart: { useMaxWidth: false },
        themeVariables: { fontSize: '16px' }
      });
    } catch (e) { /* keep defaults if init fails */ }
    els.forEach(function (el) {
      if (el.getAttribute('data-rendered') === '1') {
        /* Re-render on theme change: reset first. */
        el.removeAttribute('data-rendered');
      }
      var src = readableMermaidSrc(el.getAttribute('data-src') || '');
      var id = 'pa-mermaid-' + (mermaidRendered += 1);
      var promise;
      try {
        promise = mermaid.render(id, src);
      } catch (e) {
        promise = Promise.reject(e);
      }
      promise.then(function (out) {
        el.innerHTML = out.svg;
        var svg = el.querySelector('svg');
        if (svg) {
          /* Strip the max-width mermaid adds so the SVG keeps natural size. */
          svg.removeAttribute('style');
          svg.style.maxWidth = 'none';
        }
        el.setAttribute('data-rendered', '1');
      }).catch(function () {
        el.innerHTML = '<pre class="raw-fallback">' + esc(src) + '</pre>';
        el.setAttribute('data-rendered', '1');
      });
    });
  }

  /* Re-run when the theme toggle fires (see initTheme): Mermaid colours are
   * baked in at render time, so diagrams must be redrawn per theme. */
  window.paOnThemeChange = function () {
    renderMermaidDiagrams();
  };

  /* ------------------------------------------------------------------ */
  /* Paper page                                                           */
  /* ------------------------------------------------------------------ */

  var TOC_SECTIONS = [
    ['why-it-matters', 'Why this paper matters'],
    ['prerequisites', 'Prerequisites'],
    ['problem', 'Problem'],
    ['method', 'Method'],
    ['key-equations', 'Key equations'],
    ['experiments', 'Experiments'],
    ['limitations', 'Limitations'],
    ['impact', 'Impact'],
    ['reading-guide', 'Reading guide'],
    ['glossary', 'Glossary'],
    ['discussion-questions', 'Discussion questions'],
    ['sources', 'Sources']
  ];

  /* v2 pages: the two learning layers. No deep dive — the page ends with
   * the "Read the paper" call-to-action (not listed in Contents). */
  var V2_TOC_SECTIONS = [
    ['understand-5', 'Understand in 5 minutes'],
    ['paper-figures', 'The paper in figures'],
    ['prerequisites-v2', 'What you need to know'],
    ['walkthrough', 'Step-by-step method'],
    ['key-equations', 'Key equations'],
    ['metrics', 'How to read the numbers'],
    ['takeaways', 'What the results prove'],
    ['self-check', 'Check your understanding']
  ];

  /* Same list with metrics + takeaways merged into one "Results" entry —
   * used only when the paper carries a results_table (SPEC_V2.md: Results is
   * ONE section; without the table the old two-section rendering remains). */
  var V2_TOC_MERGED = [];
  V2_TOC_SECTIONS.forEach(function (pair) {
    if (pair[0] === 'metrics') V2_TOC_MERGED.push(['results', 'Results']);
    else if (pair[0] !== 'takeaways') V2_TOC_MERGED.push(pair);
  });

  function sectionHtml(id, title, bodyHtml) {
    return '<section class="paper-section" id="' + id + '">' +
      '<h2>' + esc(title) + '</h2>' + bodyHtml + '</section>';
  }

  function mdSection(id, title, md) {
    return sectionHtml(id, title, '<div class="md">' + renderMarkdown(md) + '</div>');
  }

  /* why_it_matters is prose (blank-line paragraphs, occasional **bold**),
   * so it renders with mdInline per paragraph — marked.parseInline + KaTeX.
   * If the field ever grows real block Markdown (headings, lists, tables,
   * fenced code), fall back to the full renderer so nothing is mangled. */
  function mdSectionInline(id, title, text) {
    var src = String(text == null ? '' : text);
    var body = /^\s*(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|\||```)/m.test(src)
      ? renderMarkdown(src)
      : src.split(/\n\s*\n/).map(function (para) {
          return '<p>' + mdInline(para) + '</p>';
        }).join('');
    return sectionHtml(id, title, '<div class="md">' + body + '</div>');
  }

  function keyEquationsSection(eqs) {
    if (!Array.isArray(eqs) || !eqs.length) {
      return sectionHtml('key-equations', 'Key equations',
        '<p>No key equations recorded.</p>');
    }
    var items = eqs.map(function (eq, i) {
      var mathHtml;
      if (typeof katex !== 'undefined') {
        try {
          mathHtml = '<div class="equation">' + katex.renderToString(eq.latex, {
            displayMode: true, throwOnError: false
          }) + '</div>';
        } catch (e) {
          mathHtml = '<pre class="raw-fallback">' + esc(eq.latex) + '</pre>';
        }
      } else {
        mathHtml = '<pre class="raw-fallback">' + esc(eq.latex) + '</pre>';
      }
      return '<div class="equation-block"><p class="equation-label">Equation ' +
        (i + 1) + '</p>' + mathHtml +
        '<div class="md">' + renderMarkdown(eq.explanation) + '</div></div>';
    }).join('');
    return sectionHtml('key-equations', 'Key equations', items);
  }

  function glossarySection(items) {
    if (!Array.isArray(items) || !items.length) return '';
    var rows = items.map(function (g) {
      return '<dt>' + esc(g.term) + '</dt><dd>' + esc(g.explanation) + '</dd>';
    }).join('');
    return sectionHtml('glossary', 'Glossary', '<dl class="glossary">' + rows + '</dl>');
  }

  function discussionSection(questions) {
    if (!Array.isArray(questions) || !questions.length) return '';
    var lis = questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('');
    return sectionHtml('discussion-questions', 'Discussion questions',
      '<ol class="questions">' + lis + '</ol>');
  }

  function sourcesSection(sources) {
    if (!Array.isArray(sources) || !sources.length) return '';
    var lis = sources.map(function (s) {
      return '<li><a href="' + esc(s) + '" target="_blank" rel="noopener">' + esc(s) + '</a></li>';
    }).join('');
    return sectionHtml('sources', 'Sources', '<ul class="sources">' + lis + '</ul>');
  }

  function buildToc(sections) {
    sections = sections || TOC_SECTIONS;
    var list = $('toc-list');
    var html = sections.map(function (pair) {
      return '<li><a href="#' + pair[0] + '">' + esc(pair[1]) + '</a></li>';
    }).join('');
    list.innerHTML = html;
    /* Related papers is rendered at the end of the article, after Sources —
     * append it unless the section list already covers it (v2 does). */
    var alreadyListed = sections.some(function (pair) {
      return pair[0] === 'related-papers';
    });
    if (!alreadyListed && $('related-papers')) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#related-papers';
      a.textContent = 'Related papers';
      li.appendChild(a);
      list.appendChild(li);
    }

    // Highlight the current section while scrolling.
    if (!('IntersectionObserver' in window)) return;
    var links = {};
    list.querySelectorAll('a').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = links[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
          link.classList.add('active');
        }
      });
    }, { rootMargin: '-10% 0px -80% 0px' });
    sections.forEach(function (pair) {
      var el = $(pair[0]);
      if (el) observer.observe(el);
    });
  }

  /* Prev/next links in index order (newest first) so readers can browse the
   * whole collection without returning to the grid. */
  function paperNavHtml(list, id) {
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { idx = i; break; }
    }
    if (idx === -1) return '';
    var newer = list[idx - 1];
    var older = list[idx + 1];
    if (!newer && !older) return '';
    var html = '<nav class="paper-nav" aria-label="Nearby papers">';
    html += newer
      ? '<a class="paper-nav-link prev" href="paper.html?id=' + encodeURIComponent(newer.id) +
          '" title="' + esc(newer.title) + ' (' + esc(newer.year) + ')">← ' + esc(newer.title) + '</a>'
      : '<span aria-hidden="true"></span>';
    html += older
      ? '<a class="paper-nav-link next" href="paper.html?id=' + encodeURIComponent(older.id) +
          '" title="' + esc(older.title) + ' (' + esc(older.year) + ')">' + esc(older.title) + ' →</a>'
      : '<span aria-hidden="true"></span>';
    return html + '</nav>';
  }

  /* ------------------------------------------------------------------ */
  /* BibTeX citation                                                     */
  /* ------------------------------------------------------------------ */

  function bibtexEscape(value) {
    return String(value == null ? '' : value)
      .replace(/\\/g, '\\\\')
      .replace(/[{}%#_&$]/g, function (c) { return '\\' + c; })
      .replace(/"/g, '\\"');
  }

  /* "Alexei Baevski" -> "Baevski, Alexei"; keep an already-comma form. */
  function bibtexAuthor(name) {
    var s = String(name || '').trim();
    if (!s || s.indexOf(',') !== -1) return s;
    var parts = s.split(/\s+/);
    if (parts.length < 2) return s;
    return parts.pop() + ', ' + parts.join(' ');
  }

  function bibtexKey(paper) {
    var first = (paper.authors || [])[0] || '';
    var surname = first.split(',')[0].split(/\s+/).pop() || 'paper';
    var word = String(paper.title || '').replace(/[^A-Za-z0-9 ]/g, ' ')
      .split(/\s+/).filter(function (w) {
        return w && !/^(a|an|the|for|of|on|in|to|and|with|from)$/i.test(w);
      })[0] || 'paper';
    return (surname + (paper.year || '') + word).toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function buildBibTeX(paper) {
    var journalLike = /IEEE|ACM|TMLR|JMLR|TACL|TPAMI|Transactions|Journal|TASLP|Computational Linguistics/i
      .test(String(paper.venue || '') + ' ' + String(paper.conference || ''));
    var arxivOnly = /^arxiv$/i.test(String(paper.conference || '').trim()) ||
      /^arxiv\b/i.test(String(paper.venue || '').trim());
    var type = arxivOnly ? 'misc' : journalLike ? 'article' : 'inproceedings';
    var lines = ['@' + type + '{' + bibtexKey(paper) + ','];
    lines.push('  title = {' + bibtexEscape(paper.title) + '},');
    if ((paper.authors || []).length) {
      lines.push('  author = {' + paper.authors.map(bibtexAuthor).join(' and ') + '},');
    }
    if (paper.venue && !arxivOnly) {
      lines.push(journalLike
        ? '  journal = {' + bibtexEscape(paper.venue) + '},'
        : '  booktitle = {' + bibtexEscape(paper.venue) + '},');
    }
    if (paper.year) lines.push('  year = {' + paper.year + '},');
    if (paper.arxiv_id) {
      lines.push('  eprint = {' + bibtexEscape(paper.arxiv_id) + '},');
      lines.push('  archivePrefix = {arXiv},');
    }
    if (paper.pdf_url) lines.push('  url = {' + bibtexEscape(paper.pdf_url) + '},');
    lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, '');
    return lines.join('\n') + '\n}';
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  /* Paper page: pin buttons + a small private note (autosaved locally). */
  function bindPaperMarks(paper) {
    var id = paper.id;
    /* Sidebar panel under Contents (desktop); the same buttons also sit in
     * the header row, shown only on narrow screens where the TOC collapses. */
    var side = $('toc-actions');
    if (side) {
      side.innerHTML =
        '<p class="toc-title">My marks</p>' +
        '<button type="button" class="side-btn" data-mark="fav"></button>' +
        '<button type="button" class="side-btn" data-mark="top"></button>' +
        '<button type="button" class="side-btn" data-mark="bottom"></button>' +
        '<button type="button" class="side-btn" data-mark="note"></button>' +
        '<button type="button" class="side-btn" data-mark="bib">&#10063; Copy BibTeX</button>' +
        '<p class="toc-title side-gap">Reading tools</p>' +
        '<button type="button" class="side-btn" data-tool="pad">&#9998; Scratchpad (draw, math)</button>' +
        '<button type="button" class="side-btn" data-tool="compare">&#9707; Compare with another paper</button>';
      side.hidden = false;
    }
    var LABELS = {
      fav: ['&#9734; Add to favourites', '&#9733; Favourite'],
      top: ['&#8679; Read again later', '&#8679; Pinned to top'],
      bottom: ['&#8681; I know this', '&#8681; Marked as known']
    };
    function isOn(m) {
      return m === 'fav' ? !!favs[id] : m === 'note' ? !!noteText(id) : pins[id] === m;
    }
    function draw() {
      Array.prototype.forEach.call(document.querySelectorAll('[data-mark]'), function (b) {
        var m = b.getAttribute('data-mark');
        if (LABELS[m]) b.innerHTML = LABELS[m][isOn(m) ? 1 : 0];
        if (m === 'note') b.innerHTML = isOn('note') ? '&#9998; My note (saved)' : '&#9998; Write a note';
        if (m !== 'bib') {
          b.classList.toggle('is-on', isOn(m));
          b.setAttribute('aria-pressed', isOn(m) ? 'true' : 'false');
        }
      });
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-mark]');
      if (!b) return;
      var m = b.getAttribute('data-mark');
      if (m === 'fav') toggleFav(id);
      else if (m === 'top' || m === 'bottom') setPin(id, m);
      else if (m === 'note') {
        var box = $('note-box');
        if (box) {
          box.open = true;
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(function () { $('note-text').focus({ preventScroll: true }); }, 350);
        }
      } else if (m === 'bib') {
        copyText(buildBibTeX(paper)).then(function () {
          b.innerHTML = '&#10003; Copied!';
          setTimeout(function () { b.innerHTML = '&#10063; Copy BibTeX'; }, 1800);
        });
        return;
      }
      draw();
    });
    draw();

    var header = document.querySelector('.paper-header');
    if (!header || $('note-box')) return;
    var has = !!noteText(id);
    header.insertAdjacentHTML('afterend',
      '<details class="note-box" id="note-box"' + (has ? ' open' : '') + '>' +
        '<summary>&#9998; My note' + (has ? '' : ' <span class="note-hint">(private, saved in this browser)</span>') + '</summary>' +
        '<textarea id="note-text" rows="4" placeholder="Ideas for my research, questions, which section to re-read…"></textarea>' +
        '<p class="note-status" id="note-status" aria-live="polite"></p>' +
      '</details>');
    var ta = $('note-text'), st = $('note-status'), timer = null;
    ta.value = noteText(id);
    function stamp() {
      var n = notes[id];
      st.textContent = n ? 'Saved ' + new Date(n.updated).toLocaleString() : '';
    }
    stamp();
    ta.addEventListener('input', function () {
      st.textContent = 'Saving…';
      clearTimeout(timer);
      timer = setTimeout(function () { setNote(id, ta.value); stamp(); draw(); }, 400);
    });
  }

  function bindCiteButton(paper) {
    var btn = $('cite-btn');
    if (!btn) return;
    var status = $('cite-status');
    btn.addEventListener('click', function () {
      copyText(buildBibTeX(paper)).then(function () {
        btn.textContent = 'Copied!';
        if (status) status.textContent = 'BibTeX citation copied to clipboard.';
        window.setTimeout(function () {
          btn.textContent = 'Copy BibTeX';
          if (status) status.textContent = '';
        }, 2000);
      }).catch(function () {
        if (status) status.textContent = 'Could not copy — your browser blocked clipboard access.';
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Related papers (from data/index.json)                                */
  /* ------------------------------------------------------------------ */

  /* Score = 2 for the same domain, +1 per shared tag, +1 for the same
   * conference. Ties break by year (newest first), then title. */
  function relatedPapers(list, paper, limit) {
    var tags = {};
    (paper.tags || []).forEach(function (t) { tags[String(t).toLowerCase()] = true; });
    var scored = [];
    (list || []).forEach(function (p) {
      if (!p || p.id === paper.id) return;
      var score = 0;
      if (p.domain && p.domain === paper.domain) score += 2;
      if (p.conference && p.conference === paper.conference) score += 1;
      var shared = (p.tags || []).filter(function (t) { return tags[String(t).toLowerCase()]; });
      score += shared.length;
      if (score > 0) scored.push({ paper: p, score: score, shared: shared });
    });
    scored.sort(function (a, b) {
      return b.score - a.score ||
        (b.paper.year || 0) - (a.paper.year || 0) ||
        String(a.paper.title).localeCompare(String(b.paper.title));
    });
    return scored.slice(0, limit || 4);
  }

  function relatedSection(list, paper) {
    var rel = relatedPapers(list, paper);
    if (!rel.length) return '';
    var items = rel.map(function (r) {
      var p = r.paper;
      var reasons = [];
      if (p.domain === paper.domain) reasons.push('Same domain');
      if (r.shared.length) reasons.push(r.shared.length + ' shared tag' + (r.shared.length > 1 ? 's' : ''));
      if (p.conference === paper.conference) reasons.push('Same conference');
      var chips = r.shared.map(function (t) {
        return '<span class="tag">' + esc(t) + '</span>';
      }).join('');
      return '<li class="related-item">' +
        '<a class="related-title" href="paper.html?id=' + encodeURIComponent(p.id) + '">' +
          esc(p.title) + '</a>' +
        '<p class="related-meta">' + esc(domainLabel(p.domain)) + ' · ' +
          esc(p.venue) + ' · ' + esc(p.year) + '</p>' +
        '<p class="related-tldr">' + mdInline(p.tldr) + '</p>' +
        '<p class="related-reason">' + esc(reasons.join(' · ')) + '</p>' +
        (chips ? '<div class="related-tags">' + chips + '</div>' : '') +
      '</li>';
    }).join('');
    return sectionHtml('related-papers', 'Related papers',
      '<ul class="related-list">' + items + '</ul>');
  }

  /* ---- v2 layer 1: "Understand in 5 minutes" ------------------------- */

  function timeToReadBadges(paper) {
    var t = paper.time_to_read;
    if (!t || typeof t !== 'object') return '';
    var bits = [];
    if (t.quick) bits.push('Quick read: ~' + t.quick + ' min');
    if (t.full) bits.push('Full read: ~' + t.full + ' min');
    if (!bits.length) return '';
    return '<p class="time-badges">' + bits.join(' · ') + '</p>';
  }

  /* v2 "keywords" (SHORT FIRST): the words a reader must know to talk about
   * this paper. Chips under the one_liner; the meaning shows on hover/tap
   * and in a collapsed list underneath. */
  function keywordsChipsHtml(keywords) {
    if (!Array.isArray(keywords) || !keywords.length) return '';
    var items = keywords.filter(function (k) {
      return k && typeof k === 'object' && strOr(k.term);
    });
    if (!items.length) return '';
    var chips = items.map(function (k) {
      var meaning = strOr(k.meaning);
      var attrs = meaning
        ? ' data-def="' + esc(meaning) + '" aria-label="' + esc(strOr(k.term)) + ': ' + esc(meaning) + '"'
        : '';
      /* "foundation": "<id>" — this term (or a direct building block of it)
       * has an AI Foundations page: the chip becomes a link with a small
       * "Foundation" marker (SPEC_FOUNDATIONS). */
      var fid = strOr(k.foundation);
      if (fid) {
        return '<a class="keyword-chip keyword-chip-link" href="foundation.html?id=' +
          encodeURIComponent(fid) + '"' + attrs + '>' + esc(strOr(k.term)) +
          ' <span class="foundation-marker">Foundation</span></a>';
      }
      return '<span class="keyword-chip" tabindex="0"' + attrs + '>' +
        esc(strOr(k.term)) + '</span>';
    }).join('');
    var listItems = items.map(function (k) {
      var meaning = strOr(k.meaning);
      return '<li><strong>' + esc(strOr(k.term)) + '</strong>' +
        (meaning ? ' — ' + esc(meaning) : '') + '</li>';
    }).join('');
    return '<div class="keyword-chips">' + chips + '</div>' +
      '<details class="keywords-list"><summary>What do these keywords mean?</summary>' +
      '<ul class="keywords-list-items">' + listItems + '</ul></details>';
  }

  /* Visual centerpiece: the paper's animation when it declares one
   * (animation {src, caption}; the script at src defines
   * window.PaperAnim.mount(el), loaded after insertion in
   * mountHeroAnimation), else the Mermaid diagram as fallback. */
  var SHOW_HAND_ANIM = false;
  /* No figure animation yet: show the paper's own overview figure (prefer
   * Figure 1 / an "idea" or "method" figure) with its verbatim caption. */
  function heroFigureHtml(paper) {
    var figs = (Array.isArray(paper.paper_figures) ? paper.paper_figures : [])
      .filter(function (f) { return f && strOr(f.file); });
    if (!figs.length) return '';
    var rank = function (f) {
      var sec = strOr(f.section), n = strOr(f.label).replace(/[^0-9]/g, '');
      return (sec === 'idea' ? 0 : sec === 'method' ? 1 : sec === 'story' ? 2 : 3) * 100 + (parseInt(n, 10) || 50);
    };
    var f = figs.slice().sort(function (a, b) { return rank(a) - rank(b); })[0];
    return '<div class="hero-fig" id="hero-fig">' +
      paperFiguresHtml({ paper_figures: [Object.assign({}, f, { section: 'x' })], title: paper.title,
        year: paper.year, arxiv_id: paper.arxiv_id, url: paper.url }, 'x') + '</div>';
  }

  function centerpieceHtml(paper) {
    var fa = paper.figure_anim;
    if (fa && fa.figure && (fa.steps || []).length) {
      /* Owner (2026-12-26): the hand-drawn SVG animations look templated and
       * ugly; never show them. Files stay in assets/anim/ unused. */
      var hasOld = SHOW_HAND_ANIM && paper.animation && strOr(paper.animation.src);
      return '<figure class="diagram-block anim-block fa-block" id="fa-figure">' +
        (hasOld
          ? '<div class="fa-tabs" role="tablist">' +
              '<button type="button" role="tab" class="fa-tab on" data-fa-tab="fig" aria-selected="true">On the paper\'s figure</button>' +
              '<button type="button" role="tab" class="fa-tab" data-fa-tab="old" aria-selected="false">Simplified animation</button>' +
            '</div>'
          : '') +
        '<div class="fa-mount" id="fa-mount"></div>' +
        (hasOld ? '<div class="anim-mount" id="anim-mount" hidden></div>' : '') +
        '</figure>';
    }
    var hero = heroFigureHtml(paper);
    if (hero) return hero;
    var anim = paper.animation;
    var src = SHOW_HAND_ANIM && anim && strOr(anim.src);
    if (src) {
      var cap = strOr(anim.caption) || (paper.diagram && strOr(paper.diagram.caption));
      return '<figure class="diagram-block anim-block" id="anim-figure">' +
        '<div class="anim-mount" id="anim-mount" role="img" ' +
          'aria-label="' + esc(cap || 'Paper animation') + '"></div>' +
        (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') +
        '</figure>';
    }
    return diagramHtml(paper.diagram);
  }

  /* Load the animation script and mount it into the hero placeholder.
   * Any failure (404, missing PaperAnim, mount throws) falls back to the
   * Mermaid diagram so the picture is never missing. */
  function loadScript(src, ok, fail) {
    var s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = fail || function () {};
    document.body.appendChild(s);
  }
  /* Figure animation (on the paper's own figure); the old SVG animation is a
   * second tab, loaded only when opened. */
  function mountFigureAnimation(paper) {
    var m = $('fa-mount');
    if (!m) return false;
    var fail = function () {
      var fig = $('fa-figure');
      if (fig) { fig.outerHTML = (SHOW_HAND_ANIM && paper.animation && strOr(paper.animation.src))
        ? centerpieceHtml(Object.assign({}, paper, { figure_anim: null })) : (heroFigureHtml(paper) || diagramHtml(paper.diagram));
        if (SHOW_HAND_ANIM && paper.animation && strOr(paper.animation.src)) mountHeroAnimation(paper); else renderMermaidDiagrams(); }
    };
    loadScript('assets/figanim.js', function () {
      try { window.FigAnim.mount(m, paper.figure_anim, { typeset: typesetMath }); } catch (e) { fail(); }
    }, fail);
    var fig = $('fa-figure'), oldLoaded = false;
    if (fig) fig.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-fa-tab]');
      if (!t) return;
      var which = t.getAttribute('data-fa-tab');
      Array.prototype.forEach.call(fig.querySelectorAll('[data-fa-tab]'), function (b) {
        var on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      m.hidden = which !== 'fig';
      var am = $('anim-mount');
      if (am) am.hidden = which !== 'old';
      if (which === 'old' && !oldLoaded) { oldLoaded = true; mountHeroAnimation(paper); }
    });
    return true;
  }

  function mountHeroAnimation(paper) {
    var mount = $('anim-mount');
    var src = paper.animation && strOr(paper.animation.src);
    if (!mount || !src) return;
    var fallback = function () {
      var fig = document.getElementById('anim-figure');
      if (fig) {
        fig.outerHTML = diagramHtml(paper.diagram);
        renderMermaidDiagrams();
      }
    };
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () {
      var ok = false;
      try {
        if (window.PaperAnim && typeof window.PaperAnim.mount === 'function') {
          window.PaperAnim.mount(mount);
          ok = true;
        }
      } catch (e) { ok = false; }
      if (!ok) fallback();
    };
    s.onerror = fallback;
    document.body.appendChild(s);
  }

  function diagramHtml(diagram) {
    var src = diagram && strOr(diagram.mermaid);
    if (!src) return '';
    var cap = diagram && strOr(diagram.caption);
    return '<figure class="diagram-block">' +
      '<div class="mermaid-src" data-src="' + esc(src) + '">' +
        '<pre class="raw-fallback">' + esc(src) + '</pre></div>' +
      (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') +
      '</figure>';
  }


  /* Figures cropped from the paper itself (paper_figures [{file, label,
   * section: idea|method|results, what_to_see, caption}]). Shown inside the
   * matching section, always credited to the paper with a link; click to
   * open full size. */
  function paperFiguresHtml(paper, section) {
    var figs = Array.isArray(paper.paper_figures) ? paper.paper_figures : [];
    figs = figs.filter(function (f) {
      return f && strOr(f.file) && (strOr(f.section) || 'method') === section;
    });
    if (!figs.length) return '';
    var link = paper.arxiv_id ? 'https://arxiv.org/abs/' + paper.arxiv_id : strOr(paper.url);
    return figs.map(function (f) {
      var label = strOr(f.label) || 'Figure';
      var credit = label + ' from \u201c' + esc(strOr(paper.title)) + '\u201d' +
        (paper.year ? ' (' + esc(String(paper.year)) + ')' : '') +
        (link ? ' \u2014 <a href="' + esc(link) + '" target="_blank" rel="noopener">source</a>' : '');
      return '<figure class="paper-fig">' +
        '<a class="paper-fig-img" href="' + esc(f.file) + '" target="_blank" rel="noopener" title="Open full size">' +
        '<img loading="lazy" src="' + esc(f.file) + '" alt="' + esc(label + ': ' + (strOr(f.caption) || '')) + '"></a>' +
        /* Owner: the paper's ORIGINAL caption, verbatim and in full, is the
         * key text; our plain-words hint comes after it. */
        (strOr(f.caption) ? '<p class="paper-fig-cap">' + esc(f.caption) + '</p>' : '') +
        (strOr(f.what_to_see) ? '<p class="paper-fig-see"><span class="io-label">In plain words:</span> ' +
          mdInline(f.what_to_see) + '</p>' : '') +
        '<figcaption>' + credit + '</figcaption></figure>';
    }).join('');
  }

  /* "The paper in figures": the paper's own figures in reading order
   * (paper_figures entries with section "story"). */
  function storyFiguresHtml(paper) {
    var html = paperFiguresHtml(paper, 'story');
    return html ? sectionHtml('paper-figures', 'The paper in figures', html) : '';
  }


  /* v3 FREESTYLE: paper.article = Markdown written by the worker after
   * reading the paper, in the paper's own logical order. [[fig:N]] inserts
   * the paper_figures entry labelled "Figure N" (original caption verbatim). */
  function articleHtml(paper) {
    var md = strOr(paper.article);
    if (!md) return '';
    var figs = Array.isArray(paper.paper_figures) ? paper.paper_figures : [];
    var parts = md.split(/\[\[fig:(\d+)\]\]/);
    var html = '';
    for (var i = 0; i < parts.length; i++) {
      if (i % 2 === 0) { html += renderMarkdown(parts[i]); continue; }
      var n = parts[i];
      var f = figs.filter(function (x) {
        return x && strOr(x.label).replace(/[^0-9]/g, '') === n;
      })[0];
      if (f) html += paperFiguresHtml({ paper_figures: [Object.assign({}, f, { section: 'x' })],
        title: paper.title, year: paper.year, arxiv_id: paper.arxiv_id, url: paper.url }, 'x');
    }
    return sectionHtml('article', 'The paper explained', '<div class="md article-body">' + html + '</div>');
  }

  function layer1Html(paper) {
    /* PICTURE FIRST: the diagram is rendered in the hero (see renderPaper),
     * right under one_liner + keywords — not down here in layer 1. */
    var parts = [];
    if (strOr(paper.idea_in_5)) {
      parts.push('<div class="callout callout-idea" id="idea-in-5">' +
        '<p class="callout-label">The key idea</p>' +
        '<p>' + mdInline(paper.idea_in_5) + '</p></div>');
    }
    if (strOr(paper.analogy)) {
      parts.push('<div class="callout callout-analogy">' +
        '<p class="callout-label">An analogy</p>' +
        '<p>' + mdInline(paper.analogy) + '</p></div>');
    }
    if (strOr(paper.toy_example)) {
      parts.push('<div class="callout callout-toy" id="toy-example">' +
        '<p class="callout-label">A tiny worked example</p>' +
        '<div class="md">' + renderMarkdown(paper.toy_example) + '</div></div>');
    }
    if (Array.isArray(paper.remember) && paper.remember.length) {
      var lis = paper.remember.map(function (b) {
        return '<li>' + mdInline(b) + '</li>';
      }).join('');
      parts.push('<div class="callout callout-remember" id="remember">' +
        '<p class="callout-label">Remember this</p>' +
        '<ul class="remember-list">' + lis + '</ul></div>');
    }
    var ideaFigs = paperFiguresHtml(paper, 'idea');
    if (ideaFigs) parts.splice(1, 0, ideaFigs);
    if (!parts.length) return '';
    return sectionHtml('understand-5', 'Understand in 5 minutes', parts.join(''));
  }

  /* ---- v2 layer 2: lab-meeting level ---------------------------------- */

  /* OWNER: compact numbered list — big coloured step number, bold title,
   * one-line what, small grey why. No cards, no Input/Output. Clicking a
   * step scrolls to (and flashes) the "# Step N" line in the code block. */
  function stepListHtml(steps) {
    if (!Array.isArray(steps) || !steps.length) return '';
    var items = steps.map(function (s, i) {
      var n = i + 1;
      var why = strOr(s.why) ? '<p class="step-why">' + esc(s.why) + '</p>' : '';
      return '<li class="step-item step-color-' + (i % 6) +
        '" data-step="' + n + '">' +
        '<span class="step-num">' + n + '</span>' +
        '<div class="step-body">' +
          '<p class="step-title">' + esc(s.title || '') + '</p>' +
          (strOr(s.what) ? '<p class="step-what">' + mdInline(s.what) + '</p>' : '') +
          why +
        '</div></li>';
    }).join('');
    return '<ol class="step-list">' + items + '</ol>';
  }

  /* OWNER PREFERS CODE OVER TEXT: when the paper carries a pseudocode
   * block {lang, code, caption}, the method section becomes ONE highlighted
   * code block; the step cards remain the fallback. */
  function hasPseudocode(paper) {
    var pc = paper && paper.pseudocode;
    return !!(pc && strOr(pc.code));
  }

  function pseudocodeHtml(pc) {
    /* Code is rendered VERBATIM (indentation, spacing untouched) — the only
     * processing is syntax highlighting. Lines are highlighted individually
     * and each becomes a block with a CSS-counter line number: long lines
     * wrap (pre-wrap) instead of scrolling, and a whole-block highlight
     * could not survive wrapping. Pseudocode has no multi-line tokens, so
     * per-line highlighting is faithful. */
    var code = String(pc.code).replace(/\n+$/, '');
    var lang = strOr(pc.lang) || 'python';
    var language = lang.toLowerCase();
    var canHl = typeof hljs !== 'undefined' && hljs.getLanguage &&
      hljs.getLanguage(language);
    var lines = code.split('\n').map(function (line) {
      var html = null;
      if (canHl) {
        try {
          html = hljs.highlight(line, { language: language }).value;
        } catch (e) { /* CDN offline or bad language — plain escaped code */ }
      }
      var body = html === null ? esc(line) : html;
      /* "# Step N" comment lines: NO extra nodes (badges broke indentation
       * in <pre>) — the line just gets the step's colour class (CSS paints
       * the comment text) and a data-step hook for click-to-scroll. */
      var m = line.match(/^\s*#\s*[Ss]tep\s+(\d+)\b/);
      if (m) {
        var n = parseInt(m[1], 10);
        return '<span class="cl step-color-' + ((n - 1) % 6) +
          '" data-step="' + n + '">' + body + '</span>';
      }
      return '<span class="cl">' + body + '</span>';
    }).join('');
    return '<figure class="code-block">' +
      '<div class="code-head">' +
        '<span class="code-lang">' + esc(lang) + '</span>' +
        '<button class="code-copy" type="button">Copy</button>' +
      '</div>' +
      '<pre class="code-pre"><code class="language-' + esc(lang) + '">' +
        lines + '</code></pre>' +
      (strOr(pc.caption)
        ? '<figcaption>' + esc(pc.caption) + '</figcaption>' : '') +
      '</figure>';
  }

  /* BOTH side by side: steps left, pseudocode right (sticky, see CSS);
   * only the part that exists is rendered, so a paper with just one of the
   * two fields still shows a clean single-column section. */
  function methodSectionHtml(paper) {
    /* Always stacked: steps list (two compact columns on wide screens,
     * via CSS) on top, full-width pseudocode below. */
    var steps = stepListHtml(paper.walkthrough);
    var code = hasPseudocode(paper) ? pseudocodeHtml(paper.pseudocode) : '';
    return sectionHtml('walkthrough', 'Step-by-step method',
      paperFiguresHtml(paper, 'method') + steps + code);
  }

  function keyEquationsV2Html(eqs) {
    if (!Array.isArray(eqs) || !eqs.length) return '';
    var items = eqs.map(function (eq, i) {
      var mathHtml;
      if (typeof katex !== 'undefined') {
        try {
          mathHtml = '<div class="equation">' + katex.renderToString(eq.latex, {
            displayMode: true, throwOnError: false
          }) + '</div>';
        } catch (e) {
          mathHtml = '<pre class="raw-fallback">' + esc(eq.latex) + '</pre>';
        }
      } else {
        mathHtml = '<pre class="raw-fallback">' + esc(eq.latex) + '</pre>';
      }
      var intuition = strOr(eq.intuition)
        ? '<p class="equation-intuition"><span class="io-label">In plain words:</span> ' +
          esc(eq.intuition) + '</p>'
        : '';
      var symbols = '';
      if (Array.isArray(eq.symbols) && eq.symbols.length) {
        var rows = eq.symbols.map(function (s) {
          var sym;
          if (typeof katex !== 'undefined') {
            try {
              sym = katex.renderToString(String(s.symbol || ''), { throwOnError: false });
            } catch (e) {
              sym = '<code>' + esc(s.symbol) + '</code>';
            }
          } else {
            sym = '<code>' + esc(s.symbol) + '</code>';
          }
          return '<tr><td class="symbol-cell">' + sym + '</td><td>' +
            esc(s.meaning) + '</td></tr>';
        }).join('');
        symbols = '<table class="symbol-table">' +
          '<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>' +
          '<tbody>' + rows + '</tbody></table>';
      }
      /* SHORT FIRST: when the plain-words line and the symbol table both
       * exist, the long explanation goes behind a small "More" toggle. */
      var explanation = strOr(eq.explanation)
        ? '<div class="md">' + renderMarkdown(eq.explanation) + '</div>'
        : '';
      if (intuition && symbols && explanation) {
        explanation = '<details class="eq-more"><summary>More</summary>' +
          explanation + '</details>';
      }
      return '<div class="equation-block"><p class="equation-label">Equation ' +
        (i + 1) + '</p>' + mathHtml + intuition + explanation + symbols + '</div>';
    }).join('');
    return sectionHtml('key-equations', 'Key equations', items);
  }

  function metricsHtml(metrics) {
    if (!Array.isArray(metrics) || !metrics.length) return '';
    var chips = metrics.map(function (m) {
      var arrow = m.better === 'lower' ? '▼ lower is better'
        : m.better === 'higher' ? '▲ higher is better' : '';
      return '<div class="metric-chip">' +
        '<p class="metric-name">' + esc(m.name) +
          (arrow ? ' <span class="metric-better">' + arrow + '</span>' : '') + '</p>' +
        '<p class="metric-meaning">' + esc(m.meaning) + '</p>' +
        (strOr(m.context) ? '<p class="metric-context">' + esc(m.context) + '</p>' : '') +
        '</div>';
    }).join('');
    return sectionHtml('metrics', 'How to read the numbers', chips);
  }

  function takeawaysHtml(items) {
    if (!Array.isArray(items) || !items.length) return '';
    /* SHORT FIRST: claim + evidence only (no Source line), smaller cards. */
    var cards = items.map(function (t) {
      return '<div class="takeaway-card">' +
        '<p class="takeaway-claim">' + ICON_CHECK + ' ' + esc(t.claim) + '</p>' +
        '<p class="takeaway-evidence">' + esc(t.evidence) + '</p>' +
        '</div>';
    }).join('');
    return sectionHtml('takeaways', 'What the results prove',
      '<div class="takeaway-grid">' + cards + '</div>');
  }

  /* ---- v2 "Results": merged section (SPEC_V2.md line 72) ---------------
   * metric one-liners → results_table (zebra, right-aligned numbers, row
   * best bolded, caption + source under) → ≤3 short takeaway bullets.
   * Without results_table the page keeps the old two-section rendering. */

  /* Results may have SEVERAL tables (owner): results_tables [..] and/or
   * the older single results_table. */
  function okTable(t) {
    return !!(t && Array.isArray(t.columns) && Array.isArray(t.rows) && t.rows.length);
  }
  function resultTables(paper) {
    var list = [];
    if (paper && Array.isArray(paper.results_tables)) list = paper.results_tables.filter(okTable);
    if (!list.length && paper && okTable(paper.results_table)) list = [paper.results_table];
    return list;
  }
  function hasResultsTable(paper) {
    return resultTables(paper).length > 0;
  }

  function metricLineHtml(metrics) {
    if (!Array.isArray(metrics) || !metrics.length) return '';
    var lines = metrics.map(function (m) {
      var badge = m.better === 'lower' ? '<span class="metric-badge">▼ lower is better</span>'
        : m.better === 'higher' ? '<span class="metric-badge">▲ higher is better</span>' : '';
      /* The badge already states the direction — drop a trailing
       * "— lower/higher is better" from the meaning to avoid saying it twice. */
      var meaning = strOr(m.meaning);
      if (badge) meaning = meaning.replace(/\s*[—–-]\s*(lower|higher) is better\.?$/i, '');
      return '<p class="metric-line"><strong>' + esc(m.name) + '</strong> ' + badge +
        (meaning ? ' — ' + esc(meaning) : '') + '</p>';
    }).join('');
    return '<div class="metric-lines">' + lines + '</div>';
  }

  /* First number of a cell: "16.3 / 25.2 (Discrete BERT)" → 16.3. */
  function firstNumber(v) {
    var m = /^(-?\d[\d,]*(?:\.\d+)?)/.exec(String(v == null ? '' : v).trim());
    return m ? parseFloat(m[1].replace(/,/g, '')) : null;
  }

  /* Which end of the range is "best"? Prefer the paper's own metrics data;
   * fall back to a keyword scan (accuracy → higher, else assume lower-is-
   * better error metrics like WER/PER, which dominate these tables). */
  function lowerIsBetter(t, paper) {
    var ms = (paper && paper.metrics) || [];
    for (var i = 0; i < ms.length; i++) {
      if (ms[i].better === 'lower') return true;
      if (ms[i].better === 'higher') return false;
    }
    var text = (strOr(t.caption) + ' ' + (t.columns || []).join(' ')).toLowerCase();
    return !/accur/.test(text);
  }

  function resultsTableHtml(t, paper) {
    var lower = lowerIsBetter(t, paper);
    /* A column is numeric when every value cell starts with a number —
     * the wav2vec2 table writes "16.3 / 25.2 (method)" pairs, so the first
     * number of each cell is what counts. */
    var numCols = t.columns.map(function (c, i) {
      if (i === 0) return false;
      return t.rows.every(function (row) { return firstNumber(row[i]) !== null; });
    });
    var heads = t.columns.map(function (c, i) {
      return '<th' + (numCols[i] ? ' class="num"' : '') + '>' + esc(c) + '</th>';
    }).join('');
    var rows = t.rows.map(function (row) {
      /* Best value of the row: lowest first number (highest when the
       * metric is better-higher), across the numeric columns. */
      var best = -1;
      row.forEach(function (v, i) {
        if (i === 0 || !numCols[i] || firstNumber(v) === null) return;
        if (best === -1 ||
            (lower ? firstNumber(v) < firstNumber(row[best])
                   : firstNumber(v) > firstNumber(row[best]))) {
          best = i;
        }
      });
      var cells = row.map(function (v, i) {
        var cls = [];
        if (i === 0) cls.push('row-head');
        else if (numCols[i]) {
          cls.push('num');
          if (i === best) cls.push('best');
        }
        return '<td' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + '>' +
          esc(v) + '</td>';
      }).join('');
      return '<tr>' + cells + '</tr>';
    }).join('');
    return '<figure class="results-table-block">' +
      '<table class="results-table">' +
      '<thead><tr>' + heads + '</tr></thead>' +
      '<tbody>' + rows + '</tbody></table>' +
      '<figcaption>' + esc(strOr(t.caption)) +
        (strOr(t.source) ? ' <span class="table-source">Source: ' + esc(t.source) + '</span>' : '') +
      '</figcaption></figure>';
  }

  function resultsClaimsHtml(items) {
    if (!Array.isArray(items) || !items.length) return '';
    var lis = items.slice(0, 3).map(function (t) {
      return '<li>' + esc(t.claim) +
        (strOr(t.evidence) ? '<span class="claim-evidence">' + esc(t.evidence) + '</span>' : '') +
        '</li>';
    }).join('');
    return '<ul class="results-claims">' + lis + '</ul>';
  }

  function resultsSection(paper) {
    if (!hasResultsTable(paper)) {
      /* Fallback: the old two-section rendering, untouched. */
      return metricsHtml(paper.metrics) + takeawaysHtml(paper.results_takeaways);
    }
    return sectionHtml('results', 'Results',
      metricLineHtml(paper.metrics) +
      resultTables(paper).map(function (t) { return resultsTableHtml(t, paper); }).join('') +
      paperFiguresHtml(paper, 'results') +
      resultsClaimsHtml(paper.results_takeaways));
  }

  function selfCheckHtml(items) {
    if (!Array.isArray(items) || !items.length) return '';
    var qs = items.map(function (it, i) {
      return '<details class="self-check-item">' +
        '<summary><span class="self-check-q">Q' + (i + 1) + '. ' + esc(it.q) + '</span></summary>' +
        '<div class="self-check-a md">' + renderMarkdown(it.a) + '</div>' +
        '</details>';
    }).join('');
    return sectionHtml('self-check', 'Check your understanding',
      '<p class="section-intro">Click a question to reveal the answer. If you can ' +
      'answer these, you can present this paper.</p>' + qs);
  }

  /* ---- v2 ending: no deep-dive layer — link to the paper instead ------ */

  function readPaperBox(paper) {
    var btns = [];
    if (paper.arxiv_id) {
      btns.push('<a class="ext-link" href="https://arxiv.org/abs/' + esc(paper.arxiv_id) +
        '" target="_blank" rel="noopener">arXiv:' + esc(paper.arxiv_id) + '</a>');
    }
    if (paper.pdf_url) {
      btns.push('<a class="ext-link" href="' + esc(paper.pdf_url) +
        '" target="_blank" rel="noopener">PDF</a>');
    }
    if (paper.code_url) {
      btns.push('<a class="ext-link" href="' + esc(paper.code_url) +
        '" target="_blank" rel="noopener">Code</a>');
    }
    var srcs = Array.isArray(paper.sources) ? paper.sources.filter(strOr) : [];
    var sourcesLine = srcs.length
      ? '<p class="sources-line">Sources: ' + srcs.map(function (s) {
          return '<a href="' + esc(s) + '" target="_blank" rel="noopener">' +
            esc(s) + '</a>';
        }).join(' &middot; ') + '</p>'
      : '';
    return '<section class="paper-section read-paper" id="read-paper">' +
      '<h2>Want the details? Read the paper</h2>' +
      '<p>This page is the lesson. For the full method, every experiment and ' +
      'the open questions, go straight to the source.</p>' +
      '<p class="read-paper-btns">' + btns.join(' ') + '</p>' +
      sourcesLine +
      '</section>';
  }

  /* Workers wrote "animation" three ways: {"src": "assets/anim/x.js"},
   * "x" (bare id) and {"file": "x.js"}. Normalise to {src, caption}. */
  function normAnimation(a) {
    if (!a) return a;
    if (typeof a === 'string') {
      return { src: /\.js$/.test(a) ? (a.indexOf('/') === -1 ? 'assets/anim/' + a : a) : 'assets/anim/' + a + '.js' };
    }
    if (typeof a === 'object' && !a.src && a.file) {
      var f = String(a.file);
      return { src: f.indexOf('/') === -1 ? 'assets/anim/' + f : f, caption: a.caption };
    }
    return a;
  }

  function renderPaper(paper, indexList) {
    indexListCache = indexList || [];
    paper.animation = normAnimation(paper.animation);
    updatePaperMeta(paper);

    var awardText = cleanAward(paper.award);
    var awardBadge = awardText
      ? '<span class="badge badge-award">' + ICON_TROPHY + esc(awardText) + '</span>'
      : '';
    var mrBadge = mustReadBadge(paper);
    var links = [];
    if (paper.arxiv_id) {
      links.push('<a class="ext-link" href="https://arxiv.org/abs/' + esc(paper.arxiv_id) +
        '" target="_blank" rel="noopener">arXiv:' + esc(paper.arxiv_id) + '</a>');
    }
    if (paper.pdf_url) {
      links.push('<a class="ext-link" href="' + esc(paper.pdf_url) +
        '" target="_blank" rel="noopener">PDF</a>');
    }
    if (paper.code_url) {
      links.push('<a class="ext-link" href="' + esc(paper.code_url) +
        '" target="_blank" rel="noopener">Code</a>');
    }
    var tags = (paper.tags || []).map(function (t) {
      return '<span class="tag">' + esc(t) + '</span>';
    }).join('');

    var rp = paper.review_passes || 0;
    var verifiedNote = rp > 0
      ? '<p class="verified">' + ICON_CHECK + ' Checked against the paper text by ' + rp + ' review pass' + (rp > 1 ? 'es' : '') + '.</p>'
      : '<p class="verified unverified">' + ICON_WARN + ' Not yet reviewed against the paper text.</p>';

    var header = '' +
      '<header class="paper-header">' +
        '<div class="paper-meta-row">' +
          '<span class="badge badge-domain domain-' + esc(paper.domain) + '">' + esc(domainLabel(paper.domain)) + '</span>' +
          awardBadge +
          mrBadge +
          '<span class="badge badge-venue">' + esc(paper.venue) + '</span>' +
        '</div>' +
        '<h1 class="paper-title">' + esc(paper.title) + '</h1>' +
        '<p class="paper-authors">' + esc((paper.authors || []).join(', ')) + '</p>' +
        (hasV2(paper) && strOr(paper.one_liner)
          ? '<p class="one-liner-hero">' + esc(paper.one_liner) + '</p>' +
            keywordsChipsHtml(paper.keywords) +
            /* PICTURE FIRST: the centerpiece (animation or Mermaid diagram)
             * sits right under one_liner + keywords; the text below explains
             * the picture. */
            centerpieceHtml(paper) +
            timeToReadBadges(paper)
          : (hasV2(paper) ? centerpieceHtml(paper) : '')) +
        '<p class="paper-links">' + links.join(' ') +
          ' <button type="button" class="cite-btn" id="cite-btn">Copy BibTeX</button>' +
          ' <span class="marks-inline">' +
            '<button type="button" class="fav-btn" data-mark="fav"></button> ' +
            '<button type="button" class="fav-btn" data-mark="top"></button> ' +
            '<button type="button" class="fav-btn" data-mark="bottom"></button>' +
          '</span>' +
          ' <span class="tools-inline">' +
            '<button type="button" class="fav-btn" data-tool="pad">&#9998; Scratchpad</button> ' +
            '<button type="button" class="fav-btn" data-tool="compare">&#9707; Compare</button>' +
          '</span>' +
          ' <span class="cite-status" id="cite-status" aria-live="polite"></span></p>' +
        /* SHORT FIRST on v2: no TL;DR box, no tag chips (the one_liner +
         * keyword chips + animation say it); Difficulty/Year/Conference
         * collapse into one small grey line. v1 pages keep the old header. */
        (hasV2(paper)
          ? '<p class="paper-facts-line">Difficulty: ' + difficultyLabel(paper.difficulty) +
            ' &middot; Year: ' + esc(paper.year) +
            ' &middot; Conference: ' + esc(paper.conference) + '</p>'
          : '<div class="tldr"><strong>TL;DR.</strong> ' + mdInline(paper.tldr) + '</div>' +
            '<div class="paper-facts">' +
              '<span><strong>Difficulty:</strong> ' + difficultyLabel(paper.difficulty) + '</span>' +
              '<span><strong>Year:</strong> ' + esc(paper.year) + '</span>' +
              '<span><strong>Conference:</strong> ' + esc(paper.conference) + '</span>' +
            '</div>' +
            '<div class="paper-tags">' + tags + '</div>') +
        verifiedNote +
      '</header>';

    var body;
    var tocSections = TOC_SECTIONS;
    if (hasV2(paper)) {
      /* v2: 3 learning layers. Every builder degrades to '' when its field
       * is missing, so partially-migrated papers still render fully. */
      tocSections = hasResultsTable(paper) ? V2_TOC_MERGED : V2_TOC_SECTIONS;
      if (strOr(paper.article)) {
        /* v3 freestyle page: the article replaces the template layers. */
        tocSections = [['understand-5', 'Understand in 5 minutes'],
          ['article', 'The paper explained'], ['results', 'Results'],
          ['metrics', 'How to read the numbers'], ['takeaways', 'What the results prove'],
          ['self-check', 'Check your understanding']];
        /* owner: keep The key idea / An analogy / A tiny worked example
         * (layer 1) above the article. */
        body = layer1Html(paper) + articleHtml(paper) + resultsSection(paper) + selfCheckHtml(paper.self_check) +
          readPaperBox(paper);
      } else
      body =
        learningPathNavHtml(paper) +
        layer1Html(paper) +
        storyFiguresHtml(paper) +
        prerequisitesV2Html(paper.prerequisites_v2) +
        methodSectionHtml(paper) +
        keyEquationsV2Html(paper.key_equations) +
        resultsSection(paper) +
        selfCheckHtml(paper.self_check) +
        /* SHORT FIRST: no deep-dive layer on v2 pages — the v1 long fields
         * stay in the JSON but are not rendered; the page ends by linking
         * to the paper itself. */
        readPaperBox(paper);
    } else {
      body =
        mdSectionInline('why-it-matters', 'Why this paper matters', paper.why_it_matters) +
        mdSection('prerequisites', 'Prerequisites', paper.prerequisites) +
        mdSection('problem', 'Problem', paper.problem) +
        mdSection('method', 'Method', paper.method) +
        keyEquationsSection(paper.key_equations) +
        mdSection('experiments', 'Experiments', paper.experiments) +
        mdSection('limitations', 'Limitations', paper.limitations) +
        mdSection('impact', 'Impact', paper.impact) +
        mdSection('reading-guide', 'Reading guide', paper.reading_guide) +
        glossarySection(paper.glossary) +
        discussionSection(paper.discussion_questions) +
        sourcesSection(paper.sources) +
        relatedSection(indexList, paper);
    }

    var article = $('paper');
    article.innerHTML = header + body;
    bindCiteButton(paper);
    buildToc(tocSections);
    typesetMath(article);
    if (hasV2(paper)) {
      applyTermTooltips(article, paper.glossary);
      renderMermaidDiagrams();
      if (!mountFigureAnimation(paper) && SHOW_HAND_ANIM) mountHeroAnimation(paper);
      initDetailsAnchors(article);
    }
  }

  /* Anchors inside a collapsed <details> cannot be scrolled to (the browser
   * finds no visible target). Open every ancestor <details> of the link
   * target when a hash link is clicked, and once on load for #… URLs. */
  function openAncestors(el) {
    var d = el && el.closest ? el.closest('details') : null;
    while (d) {
      d.open = true;
      d = d.parentElement && d.parentElement.closest
        ? d.parentElement.closest('details') : null;
    }
  }

  function initDetailsAnchors(article) {
    function handleHash() {
      var hash = window.location.hash;
      if (!hash || hash.length < 2) return;
      var target;
      try { target = document.querySelector(hash); } catch (e) { return; }
      if (target) openAncestors(target);
    }
    article.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.length < 2) return;
      var target;
      try { target = document.querySelector(href); } catch (e2) { return; }
      if (target) openAncestors(target);
    });
    window.addEventListener('hashchange', handleHash);
    handleHash();
  }

  function initPaper() {
    var article = $('paper');
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    if (!id) {
      /* Static, trusted markup — showError() would escape the link. */
      article.innerHTML =
        '<div class="error">' + ICON_WARN + ' No paper id given. ' +
        'Open a paper from the <a href="index.html">landing page</a>.</div>';
      return;
    }
    fetchJSON('data/index.json').then(function (data) {
      var entry = (data.papers || []).find(function (p) { return p.id === id; });
      if (!entry) {
        throw new Error('No paper with id "' + id + '" in data/index.json. ' +
          'Run `python3 tools/build_index.py` if the file was just added.');
      }
      /* The foundations index lets prerequisites_v2 link foundation ids to
       * foundation.html; a missing file degrades to the old behaviour. */
      return Promise.all([fetchJSON(entry.path), loadFoundationsIndex()])
        .then(function (res) {
          var paper = res[0];
          if (!paper || paper.id !== entry.id) {
            throw new Error('Paper file at ' + entry.path +
              ' does not match id "' + id + '".');
          }
          renderPaper(paper, data.papers || []);
          markSeen(paper.id);
          bindPaperMarks(paper);
          var nav = paperNavHtml(data.papers || [], id);
          if (nav) article.insertAdjacentHTML('beforeend', nav);
        });
    }).catch(function (err) {
      showError(article, err.message);
    });
  }

  /* On narrow screens the TOC collapses behind the toggle button (CSS
   * hides it below 900px unless the column has .toc-open). Choosing a
   * link closes it again so the article is visible. */
  function initTocToggle() {
    var btn = $('toc-toggle');
    if (!btn) return;
    var col = btn.closest ? btn.closest('.toc-col') : btn.parentElement;
    btn.addEventListener('click', function () {
      var open = col.classList.toggle('toc-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var toc = $('toc');
    if (toc) {
      toc.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) {
          col.classList.remove('toc-open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* Copy button on the pseudocode block. Delegated: the button is
   * rendered long after DOMContentLoaded (fetch → render). */
  function initCopyButtons() {
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest
        ? e.target.closest('.code-copy') : null;
      if (!btn) return;
      var block = btn.closest('.code-block');
      var pre = block && block.querySelector('.code-pre');
      if (!pre) return;
      /* Rebuild raw code: one .cl block per line, joined with newlines
       * (textContent alone would lose the line breaks). */
      var spans = pre.querySelectorAll('.cl');
      var text = spans.length
        ? Array.prototype.map.call(spans, function (s) {
            return s.textContent;
          }).join('\n')
        : pre.textContent;
      function done() {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e2) { /* ignore */ }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  }

  /* Clicking a step scrolls to its "# Step N" code line and flashes it. */
  function initStepLinks() {
    document.addEventListener('click', function (e) {
      var item = e.target && e.target.closest
        ? e.target.closest('.step-item') : null;
      if (!item) return;
      var line = document.querySelector(
        '.cl[data-step="' + item.getAttribute('data-step') + '"]');
      if (!line) return;
      line.scrollIntoView({ behavior: 'smooth', block: 'center' });
      line.classList.add('flash');
      setTimeout(function () { line.classList.remove('flash'); }, 1600);
    });
  }

  /* ------------------------------------------------------------------ */
  /* AI Foundations (foundations.html grid + foundation.html?id= page)   */
  /* ------------------------------------------------------------------ */

  var FOUNDATION_GROUPS = ['Core math', 'NLP', 'Architectures', 'Training',
    'Generative', 'Speech', 'Metrics'];

  /* Entries from data/foundations_index.json (written by build_index.py):
   * {id, title, group, one_liner, used_in[paper ids]}. null = not loaded
   * yet; [] = loaded and empty (or the file is missing — the site still
   * works, papers just link nowhere extra). */
  var foundationIndexCache = null;

  function loadFoundationsIndex() {
    if (foundationIndexCache) return Promise.resolve(foundationIndexCache);
    return fetchJSON('data/foundations_index.json').then(function (data) {
      foundationIndexCache = (data && Array.isArray(data.foundations))
        ? data.foundations : [];
      return foundationIndexCache;
    }).catch(function () {
      foundationIndexCache = [];
      return foundationIndexCache;
    });
  }

  function foundationById(id) {
    var f = null;
    (foundationIndexCache || []).forEach(function (x) {
      if (x && x.id === id) f = x;
    });
    return f;
  }

  /* foundations.html — grouped grid of small cards. */
  function initFoundations() {
    var grid = $('grid');
    loadFoundationsIndex().then(function (list) {
      if (!list.length) {
        grid.innerHTML = '<p class="empty-note">The AI Foundations pages are ' +
          'being written right now — check back soon.</p>';
        return;
      }
      var byGroup = {};
      list.forEach(function (f) {
        if (!f || !strOr(f.id)) return;
        var g = strOr(f.group) || 'Other';
        if (!byGroup[g]) byGroup[g] = [];
        byGroup[g].push(f);
      });
      /* Spec order first, any unexpected group names after (alphabetical). */
      var groups = FOUNDATION_GROUPS.concat(Object.keys(byGroup).filter(
        function (g) { return FOUNDATION_GROUPS.indexOf(g) === -1; }).sort());
      var html = groups.filter(function (g) {
        return byGroup[g] && byGroup[g].length;
      }).map(function (g) {
        var cards = byGroup[g].slice().sort(function (a, b) { return pinRank({ id: 'fd:' + a.id }) - pinRank({ id: 'fd:' + b.id }); }).map(function (f) {
          return '<a class="card foundation-card' + window.PAMarks.cls('fd:' + f.id) + '" href="foundation.html?id=' +
            encodeURIComponent(f.id) + '">' +
            '<div class="card-mini-actions">' + pinButtons({ id: 'fd:' + f.id }) + '</div>' +
            '<h3 class="foundation-card-title">' +
              esc(strOr(f.title) || f.id) + '</h3>' +
            '<p class="foundation-card-oneliner">' + esc(strOr(f.one_liner)) + '</p>' +
            '</a>';
        }).join('');
        return '<section class="foundation-group">' +
          '<h2 class="foundation-group-title">' + esc(g) + '</h2>' +
          '<div class="grid foundation-grid">' + cards + '</div>' +
          '</section>';
      }).join('');
      grid.innerHTML = html;
      if (!grid._marks) { grid._marks = 1; grid.addEventListener('click', function (e) { if (window.PAMarks.handle(e)) initFoundations(); }); }
    }).catch(function (err) {
      showError(grid, err.message);
    });
  }

  /* foundation.html?id=<id> — same components as the v2 paper pages. */
  function updateFoundationMeta(f) {
    var title = strOr(f.title) || f.id;
    var desc = plainText(f.one_liner, 160) ||
      (title + ' — the AI foundation every paper builds on.');
    var url = SITE_URL + '/foundation.html?id=' + encodeURIComponent(f.id);
    document.title = title + ' — AI Foundations — PaperAward';
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', title + ' — AI Foundations — PaperAward');
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title + ' — AI Foundations — PaperAward');
    setMeta('name', 'twitter:description', desc);
    setCanonical(url);
  }

  function renderFoundation(f, entry) {
    updateFoundationMeta(f);
    var usedIn = (entry && Array.isArray(entry.used_in)) ? entry.used_in : [];

    var header = '<header class="paper-header">' +
      '<div class="paper-meta-row">' +
        '<span class="badge badge-foundation">' +
          esc(strOr(f.group) || 'AI Foundation') + '</span>' +
      '</div>' +
      '<h1 class="paper-title">' + esc(strOr(f.title) || f.id) + '</h1>' +
      (strOr(f.one_liner)
        ? '<p class="one-liner-hero">' + esc(f.one_liner) + '</p>' : '') +
      keywordsChipsHtml(f.keywords) +
      /* PICTURE FIRST, same as paper pages: animation when it exists,
       * else the Mermaid diagram. */
      centerpieceHtml(f) +
      '</header>';

    /* Each section is added only when its field exists; the TOC mirrors
     * exactly what was rendered. */
    var secs = [];
    if (strOr(f.key_idea)) {
      secs.push(['key-idea', 'The key idea',
        '<div class="callout callout-idea"><p>' + mdInline(f.key_idea) +
        '</p></div>']);
    }
    if (strOr(f.toy_example)) {
      secs.push(['toy-example', 'A tiny worked example',
        '<div class="callout callout-toy"><div class="md">' +
        renderMarkdown(f.toy_example) + '</div></div>']);
    }
    if (f.pseudocode && strOr(f.pseudocode.code)) {
      secs.push(['code', 'The code', pseudocodeHtml(f.pseudocode)]);
    }
    if (Array.isArray(f.key_equations) && f.key_equations.length) {
      /* keyEquationsV2Html renders latex + intuition + symbol tables and
       * returns its own <section id="key-equations">. */
      secs.push(['key-equations', 'Key equations', null]);
    }
    if (Array.isArray(f.remember) && f.remember.length) {
      var lis = f.remember.map(function (b) {
        return '<li>' + mdInline(b) + '</li>';
      }).join('');
      secs.push(['remember', 'Remember this',
        '<div class="callout callout-remember"><ul class="remember-list">' +
        lis + '</ul></div>']);
    }
    if (Array.isArray(f.pitfalls) && f.pitfalls.length) {
      var plis = f.pitfalls.map(function (p) {
        return '<li class="pitfall-item">' + ICON_WARN + ' ' + mdInline(p) + '</li>';
      }).join('');
      secs.push(['pitfalls', 'Common pitfalls',
        '<ul class="pitfalls-list">' + plis + '</ul>']);
    }
    /* Owner: the used_in list only counts papers that LINK here, not every
     * paper that uses the concept — misleading, so it is not shown. */
    if (false && usedIn.length) {
      var ulis = usedIn.map(function (pid) {
        return '<li>' + paperLinkHtml(pid) + '</li>';
      }).join('');
      secs.push(['used-in-papers', 'Used in these papers',
        '<p class="section-intro">Every paper on this site that builds on ' +
        esc(strOr(f.title) || f.id) + '.</p>' +
        '<ul class="used-in-list">' + ulis + '</ul>']);
    }
    var learnParts = [];
    if (f.origin && (strOr(f.origin.paper) || strOr(f.origin.url))) {
      var otext = strOr(f.origin.paper) || 'the original paper';
      learnParts.push('<p class="origin-line"><span class="origin-label">Introduced in:</span> ' +
        (strOr(f.origin.url)
          ? '<a href="' + esc(f.origin.url) + '" target="_blank" rel="noopener">' +
            esc(otext) + '</a>'
          : esc(otext)) + '</p>');
    }
    if (Array.isArray(f.learn_more) && f.learn_more.length) {
      var llis = f.learn_more.map(function (lm) {
        if (!lm || !strOr(lm.url)) return '';
        return '<li><a href="' + esc(lm.url) + '" target="_blank" rel="noopener">' +
          esc(strOr(lm.title) || lm.url) + '</a>' +
          (strOr(lm.type) ? ' <span class="lm-type">' + esc(lm.type) + '</span>' : '') +
          '</li>';
      }).join('');
      if (llis) {
        learnParts.push('<ul class="learn-more-list">' + llis + '</ul>');
      }
    }
    if (learnParts.length) {
      secs.push(['origin', 'Origin & further learning', learnParts.join('')]);
    }

    var body = secs.map(function (s) {
      if (s[2] === null) {
        return keyEquationsV2Html(f.key_equations);
      }
      return sectionHtml(s[0], s[1], s[2]);
    }).join('');

    var article = $('foundation');
    article.innerHTML = header + body;
    buildToc(secs.map(function (s) { return [s[0], s[1]]; }));
    typesetMath(article);
    renderMermaidDiagrams();
    mountHeroAnimation(f);
    initDetailsAnchors(article);
  }

  function initFoundation() {
    var article = $('foundation');
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    if (!id) {
      /* Static, trusted markup — showError() would escape the link. */
      article.innerHTML =
        '<div class="error">' + ICON_WARN + ' No foundation id given. ' +
        'Open one from the <a href="foundations.html">AI Foundations</a> page.</div>';
      return;
    }
    Promise.all([
      loadFoundationsIndex(),
      /* Paper titles/years for the "Used in these papers" list. A missing
       * index must not sink the page. */
      fetchJSON('data/index.json').catch(function () { return { papers: [] }; })
    ]).then(function (res) {
      indexListCache = res[1].papers || [];
      var entry = foundationById(id);
      return fetchJSON('data/foundations/' + encodeURIComponent(id) + '.json')
        .catch(function (err) {
          /* The writer workers add foundation pages over time — a missing
           * file is "not written yet", not a build problem. */
          throw new Error(/404/.test(err.message)
            ? 'The foundation page "' + id + '" has not been written yet.'
            : err.message + ' Run `python3 tools/build_index.py` if the ' +
              'file was just added.');
        })
        .then(function (f) {
          if (!f || f.id !== id) {
            throw new Error('Foundation file at data/foundations/' + id +
              '.json does not match id "' + id + '".');
          }
          renderFoundation(f, entry);
        });
    }).catch(function (err) {
      showError(article, err.message);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Datasets                                                             */
  /* ------------------------------------------------------------------ */

  var DATASET_GROUPS = ['Speech', 'NLP', 'Vision', 'ML'];
  var DATASET_GROUP_DISPLAY = { speech: 'Speech', nlp: 'NLP', vision: 'Vision', ml: 'ML' };

  function normalizeDatasetGroup(g) {
    var s = strOr(g);
    if (!s) return 'Other';
    return DATASET_GROUP_DISPLAY[s.toLowerCase()] || s;
  }

  var datasetIndexCache = null;
  function loadDatasetsIndex() {
    if (datasetIndexCache) return Promise.resolve(datasetIndexCache);
    return fetchJSON('data/datasets_index.json').then(function (data) {
      datasetIndexCache = (data && Array.isArray(data.datasets)) ? data.datasets : [];
      return datasetIndexCache;
    }).catch(function () {
      datasetIndexCache = [];
      return datasetIndexCache;
    });
  }

  function datasetById(id) {
    var d = null;
    (datasetIndexCache || []).forEach(function (x) {
      if (x && x.id === id) d = x;
    });
    return d;
  }

  function initDatasets() {
    var grid = $('grid');
    loadDatasetsIndex().then(function (list) {
      if (!list.length) {
        grid.innerHTML = '<p class="empty-note">The dataset pages are being written right now — check back soon.</p>';
        return;
      }
      var byGroup = {};
      list.forEach(function (d) {
        var g = normalizeDatasetGroup(d.group);
        (byGroup[g] = byGroup[g] || []).push(d);
      });
      var groups = DATASET_GROUPS.concat(Object.keys(byGroup).filter(function (g) {
        return DATASET_GROUPS.indexOf(g) === -1;
      }).sort());
      var html = '';
      groups.forEach(function (g) {
        var items = byGroup[g];
        if (!items || !items.length) return;
        var cards = items.slice().sort(function (a, b) { return pinRank({ id: 'ds:' + a.id }) - pinRank({ id: 'ds:' + b.id }); }).map(function (d) {
          var n = (d && Array.isArray(d.used_in)) ? d.used_in.length : 0;
          return '<a class="card foundation-card' + window.PAMarks.cls('ds:' + d.id) + '" href="dataset.html?id=' + encodeURIComponent(d.id) + '">' +
            '<div class="card-mini-actions">' + pinButtons({ id: 'ds:' + d.id }) + '</div>' +
            '<h3 class="foundation-card-title">' + esc(strOr(d.title) || d.id) + '</h3>' +
            '<p class="foundation-card-oneliner">' + esc(strOr(d.one_liner)) + '</p>' +
            (strOr(d.task) ? '<p class="dataset-card-task">' + esc(strOr(d.task)) + '</p>' : '') +
            '<p class="dataset-card-count">' + n + ' paper' + (n === 1 ? '' : 's') + '</p></a>';
        }).join('');
        html += '<section class="foundation-group"><h2 class="foundation-group-title">' + esc(g) +
          '</h2><div class="grid foundation-grid">' + cards + '</div></section>';
      });
      grid.innerHTML = html;
      if (!grid._marks) { grid._marks = 1; grid.addEventListener('click', function (e) { if (window.PAMarks.handle(e)) initDatasets(); }); }
    }).catch(function (err) { showError(grid, err.message); });
  }

  function updateDatasetMeta(d) {
    var title = strOr(d.title) || d.id;
    var desc = plainText(d.one_liner, 160) || (title + ' — a benchmark dataset explained on PaperAward.');
    var url = SITE_URL + '/dataset.html?id=' + encodeURIComponent(d.id);
    document.title = title + ' — PaperAward';
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', title + ' — PaperAward');
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title + ' — PaperAward');
    setMeta('name', 'twitter:description', desc);
    setCanonical(url);
  }

  function renderDataset(d, entry) {
    var usedIn = (entry && Array.isArray(entry.used_in)) ? entry.used_in : [];
    var title = strOr(d.title) || d.id;
    var header = '<header class="paper-header"><div class="paper-meta-row"><span class="badge badge-foundation">' +
      esc(normalizeDatasetGroup(d.group)) + '</span></div><h1 class="paper-title">' + esc(title) + '</h1>' +
      (strOr(d.one_liner) ? '<p class="one-liner-hero">' + esc(d.one_liner) + '</p>' : '') + '</header>';
    var secs = [];
    var FACT_LABELS = [['task', 'Task'], ['size', 'Size'], ['content', 'Content'], ['splits', 'Splits'],
      ['metric', 'Metric'], ['license', 'License'], ['year', 'Year']];
    if (d.facts && typeof d.facts === 'object') {
      var rows = '';
      FACT_LABELS.forEach(function (kv) {
        var v = d.facts[kv[0]];
        if (v === undefined || v === null || strOr(v) === '') return;
        rows += '<tr><th>' + esc(kv[1]) + '</th><td>' + esc(strOr(v)) + '</td></tr>';
      });
      if (rows) secs.push(['facts', 'At a glance', '<table class="symbol-table"><tbody>' + rows + '</tbody></table>']);
    }
    var originParts = [];
    if (d.origin && (strOr(d.origin.paper) || strOr(d.origin.url))) {
      var otext = strOr(d.origin.paper) || 'the original paper';
      originParts.push('<p class="origin-line"><span class="origin-label">Introduced in:</span> ' +
        (strOr(d.origin.url) ? '<a href="' + esc(d.origin.url) + '" target="_blank" rel="noopener">' + esc(otext) + '</a>' : esc(otext)) + '</p>');
    }
    if (Array.isArray(d.get_it) && d.get_it.length) {
      var glis = d.get_it.map(function (g) {
        var u = (typeof g === 'string') ? g : (g && strOr(g.url));
        if (!u) return '';
        var label = (typeof g === 'string') ? u : (strOr(g.title) || u);
        return '<li><a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(label) + '</a></li>';
      }).join('');
      if (glis) originParts.push('<p class="origin-label">Get it:</p><ul class="learn-more-list">' + glis + '</ul>');
    }
    if (originParts.length) secs.push(['origin', 'Origin & where to get it', originParts.join('')]);
    if (usedIn.length) {
      var ulis = usedIn.map(function (pid) { return '<li>' + paperLinkHtml(pid) + '</li>'; }).join('');
      secs.push(['used-in-papers', 'Papers that use ' + title,
        '<p class="section-intro">Every paper on this site that works with ' + esc(title) + '.</p>' +
        '<ul class="used-in-list">' + ulis + '</ul>']);
    }
    var body = secs.map(function (s) { return sectionHtml(s[0], s[1], s[2]); }).join('');
    var article = $('dataset');
    article.innerHTML = header + body;
    updateDatasetMeta(d);
    buildToc(secs.map(function (s) { return [s[0], s[1]]; }));
    initDetailsAnchors(article);
  }

  function initDataset() {
    var article = $('dataset');
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    if (!id) {
      article.innerHTML = '<div class="error">' + ICON_WARN +
        ' No dataset id given. Open one from the <a href="datasets.html">Datasets</a> page.</div>';
      return;
    }
    Promise.all([
      loadDatasetsIndex(),
      fetchJSON('data/index.json').catch(function () { return { papers: [] }; })
    ]).then(function (res) {
      indexListCache = res[1].papers || [];
      var entry = datasetById(id);
      return fetchJSON('data/datasets/' + encodeURIComponent(id) + '.json')
        .catch(function (err) {
          throw new Error(/404/.test(err.message)
            ? 'The dataset page "' + id + '" has not been written yet.'
            : err.message + ' Run `python3 tools/build_index.py` if the file was just added.');
        })
        .then(function (d) {
          if (!d || d.id !== id) {
            throw new Error('Dataset file at data/datasets/' + id + '.json does not match id "' + id + '".');
          }
          renderDataset(d, entry);
        });
    }).catch(function (err) { showError(article, err.message); });
  }

  /* ------------------------------------------------------------------ */
  /* Arena (leaderboards)                                                */
  /* ------------------------------------------------------------------ */

  var arenaIndexCache = null;
  function loadArenaIndex() {
    if (arenaIndexCache) return Promise.resolve(arenaIndexCache);
    return fetchJSON('data/arena_index.json').then(function (list) {
      arenaIndexCache = Array.isArray(list) ? list : [];
      return arenaIndexCache;
    }).catch(function () {
      arenaIndexCache = [];
      return arenaIndexCache;
    });
  }

  function fmtArenaNum(v) {
    var n = Number(v);
    if (!isFinite(n)) return strOr(v);
    return String(Math.round(n * 1000) / 1000);
  }

  function arenaBetterLabel(better) {
    return better === 'lower' ? 'lower is better' : 'higher is better';
  }

  /* Best-first order: rank 1 = smallest value (better=lower) or largest (higher). */
  function arenaRanked(entries, better) {
    var idx = (entries || []).map(function (e, i) { return { e: e, i: i }; });
    idx.sort(function (a, b) {
      var av = Number(a.e.value), bv = Number(b.e.value);
      if (better === 'higher') return bv - av;
      return av - bv;
    });
    idx.forEach(function (row, r) { row.rank = r + 1; });
    return idx;
  }

  var arenaTitles = null;
  var arenaTitlesLoading = null;
  var arenaPaths = {};
  function arenaTitleMap() {
    if (arenaTitles) return arenaTitles;
    if (!arenaTitlesLoading) {
      arenaTitlesLoading = fetchJSON('data/index.json').then(function (idx) {
        arenaTitles = {};
        var list = idx && Array.isArray(idx.papers) ? idx.papers : [];
        list.forEach(function (p) {
          if (p && p.id) {
            arenaTitles[p.id] = strOr(p.title) || p.id;
            if (p.path) arenaPaths[p.id] = strOr(p.path);
          }
        });
      }).catch(function () { arenaTitlesLoading = null; });
    }
    return arenaTitles;
  }

  function arenaLoadCodeIcons(root) {
    if (!arenaTitles || !root || !root.querySelectorAll) return;
    var pids = {};
    Array.prototype.forEach.call(root.querySelectorAll('.arena-code[data-pid]'), function (el) {
      pids[el.getAttribute('data-pid')] = el;
    });
    Object.keys(pids).forEach(function (pid) {
      var path = arenaPaths[pid];
      if (!path) return;
      fetchJSON(path).then(function (pj) {
        var cu = pj && strOr(pj.code_url);
        if (!cu) return;
        var a = document.createElement('a');
        a.className = 'arena-code-link';
        a.href = cu;
        a.target = '_blank';
        a.rel = 'noopener';
        a.title = 'Code';
        a.textContent = '</>';
        pids[pid].appendChild(a);
      }).catch(function () {});
    });
  }

  function arenaPaperCell(e) {
    if (e && e.paper_id) {
      var pid = strOr(e.paper_id);
      var t = arenaTitleMap();
      var label = t && t[pid] ? t[pid] : pid;
      return '<a class="arena-paper-link" href="paper.html?id=' + encodeURIComponent(pid) +
        '" target="_blank" rel="noopener">' + esc(label) + '</a>' +
        '<span class="chip-explainer">Explainer</span>';
    }
    if (e && e.url) {
      return '<a href="' + esc(strOr(e.url)) + '" target="_blank" rel="noopener">paper ↗</a>';
    }
    return '—';
  }

  var arenaIdxGroup = 'All';
  var arenaIdxQuery = '';
  var arenaIndexRows = [];

  function arenaSparkSvg(spark, flip) {
    if (!spark || spark.length < 2) return '';
    var W = 80, H = 24, P = 3;
    var lo = Math.min.apply(null, spark), hi = Math.max.apply(null, spark);
    var pad = (hi - lo) * 0.15 || Math.abs(hi) * 0.05 || 1;
    lo -= pad; hi += pad;
    var pts = spark.map(function (v, i) {
      var x = P + (i / (spark.length - 1)) * (W - 2 * P);
      var yy = (v - lo) / (hi - lo);
      if (flip) yy = 1 - yy;
      var y = P + (1 - yy) * (H - 2 * P);
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    return '<svg class="arena-spark" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H +
      '" aria-hidden="true"><polyline points="' + pts.join(' ') + '" fill="none"/></svg>';
  }

  function renderArenaIndex() {
    var root = $('arena-root');
    var q = arenaIdxQuery.toLowerCase();
    var rows = arenaIndexRows.filter(function (r) {
      if (arenaIdxGroup !== 'All' && r.domain !== arenaIdxGroup) return false;
      if (!q) return true;
      var hay = (r.title + ' ' + r.metric + ' ' + (r.best ? strOr(r.best.system) : '')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    var ready = rows.filter(function (r) { return !r.draft; });
    var drafts = rows.filter(function (r) { return r.draft; });
    var byGroup = {};
    ready.forEach(function (r) { (byGroup[r.domain] = byGroup[r.domain] || []).push(r); });
    var groups = DATASET_GROUPS.concat(Object.keys(byGroup).filter(function (g) {
      return DATASET_GROUPS.indexOf(g) === -1;
    }).sort());
    function tableHtml(items) {
      return '<div class="arena-idx-scroll"><table class="arena-index-table"><thead><tr>' +
        '<th>Benchmark</th><th>Metric</th><th>SOTA model</th><th class="num">Score</th>' +
        '<th class="num">Year</th><th class="num">#</th><th>Trend</th>' +
        '</tr></thead><tbody>' + items.map(function (r) {
          var best = r.best;
          return '<tr class="arena-row" data-id="' + esc(r.id) + '">' +
            '<td class="arena-index-name"><a href="arena.html?id=' + encodeURIComponent(r.id) + '">' + esc(r.title) + '</a></td>' +
            '<td class="arena-index-metric">' + esc(r.metric) + ' <span class="arena-dir ' + (r.better === 'lower' ? 'dir-down' : 'dir-up') + '">' + (r.better === 'lower' ? '↓' : '↑') + '</span></td>' +
            '<td>' + (best ? esc(strOr(best.system)) : '—') + '</td>' +
            '<td class="num"><strong>' + (best ? esc(fmtArenaNum(best.value)) : '—') + '</strong></td>' +
            '<td class="num">' + (best && best.year != null ? esc(String(best.year)) : '—') + '</td>' +
            '<td class="num">' + r.n + '</td>' +
            '<td class="arena-index-spark">' + arenaSparkSvg(r.spark, r.better === 'lower') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    var chips = ['All'].concat(DATASET_GROUPS).map(function (g) {
      return '<button type="button" class="arena-chip' + (g === arenaIdxGroup ? ' active' : '') +
        '" data-group="' + esc(g) + '">' + esc(g) + '</button>';
    }).join('');
    var html = '<div class="arena-idx-bar"><div class="arena-chips">' + chips + '</div>' +
      '<input type="search" class="arena-idx-search" placeholder="Filter benchmarks…" value="' + esc(arenaIdxQuery) + '"></div>';
    if (!ready.length && !drafts.length) html += '<p class="empty-note">No leaderboards match.</p>';
    groups.forEach(function (g) {
      var items = byGroup[g];
      if (!items || !items.length) return;
      html += '<section class="arena-idx-group"><h2 class="arena-idx-title">' + esc(g) + '</h2>' + tableHtml(items) + '</section>';
    });
    if (drafts.length) {
      html += '<section class="arena-idx-group arena-idx-wip"><h2 class="arena-idx-title">In progress</h2>' + tableHtml(drafts) + '</section>';
    }
    root.innerHTML = html;
    root.querySelectorAll('.arena-chip').forEach(function (btn) {
      btn.addEventListener('click', function () { arenaIdxGroup = btn.getAttribute('data-group') || 'All'; renderArenaIndex(); });
    });
    var s = root.querySelector('.arena-idx-search');
    if (s) s.addEventListener('input', function () {
      arenaIdxQuery = s.value;
      var hadFocus = document.activeElement === s;
      renderArenaIndex();
      if (hadFocus) {
        var t = root.querySelector('.arena-idx-search');
        if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
      }
    });
    root.querySelectorAll('tr.arena-row').forEach(function (tr) {
      tr.addEventListener('click', function (ev) {
        if (ev.target.closest && ev.target.closest('a')) return;
        window.location.href = 'arena.html?id=' + encodeURIComponent(tr.getAttribute('data-id') || '');
      });
    });
  }

  function initArena() {
    var root = $('arena-root');
    var params = new URLSearchParams(window.location.search);
    var id = strOr(params.get('id'));
    if (id) {
      loadArenaBoard(id).then(function (b) {
        if (!b) throw new Error('No leaderboard "' + id + '". Open one from the <a href="arena.html">Leaderboards</a> page.');
        updateArenaBoardMeta(b);
        renderArenaBoard(b, root);
      }).catch(function (err) { showError(root, err.message); });
      return;
    }
    loadArenaIndex().then(function (boards) {
      if (!boards.length) {
        root.innerHTML = '<p class="empty-note">Leaderboards are being built right now — check back soon.</p>';
        return;
      }
      return Promise.all(boards.map(function (m) {
        return loadArenaBoard(strOr(m.id)).then(function (full) { return full || m; }).catch(function () { return m; });
      })).then(function (fulls) {
        arenaIndexRows = fulls.map(function (b) {
          var list = Array.isArray(b.entries) ? b.entries : [];
          var entries = list.filter(function (e) {
            return isFinite(Number(e.value)) && isFinite(Number(e.year));
          });
          var better = strOr(b.better) === 'higher' ? 'higher' : 'lower';
          entries.sort(function (x, y) { return Number(x.year) - Number(y.year); });
          var best = null, run = null;
          var spark = [];
          entries.forEach(function (e) {
            var v = Number(e.value);
            if (!best || (better === 'higher' ? v > Number(best.value) : v < Number(best.value))) best = e;
            if (run === null || (better === 'higher' ? v > run : v < run)) run = v;
            spark.push(run);
          });
          return {
            id: strOr(b.id),
            title: strOr(b.title) || strOr(b.id),
            domain: normalizeDatasetGroup(b.domain),
            metric: strOr(b.metric),
            better: better,
            n: list.length,
            draft: !!b.draft || list.length < 5,
            best: best,
            spark: spark
          };
        });
        renderArenaIndex();
      });
    }).catch(function (err) { showError(root, err.message); });
  }

  function loadArenaBoard(id) {
    return fetchJSON('data/arena/' + encodeURIComponent(id) + '.json').then(function (b) {
      if (!b || b.id !== id) {
        throw new Error('Arena file at data/arena/' + id + '.json does not match id "' + id + '".');
      }
      return b;
    }).catch(function (err) {
      if (/Failed to fetch|404|not found/i.test(String(err && err.message))) return null;
      throw err;
    });
  }

  function updateArenaBoardMeta(b) {
    var title = (strOr(b.title) || b.id) + ' leaderboard';
    var desc = plainText(strOr(b.setting), 160) ||
      ('Leaderboards: ' + (strOr(b.title) || b.id) + ' — entries, current best and best result over time.');
    var url = SITE_URL + '/arena.html?id=' + encodeURIComponent(b.id);
    document.title = title + ' — PaperAward';
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', title + ' — PaperAward');
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title + ' — PaperAward');
    setMeta('name', 'twitter:description', desc);
    setCanonical(url);
  }

  function arenaStepChart(entries, better, metric) {
    var pts = (entries || []).filter(function (e) {
      return isFinite(Number(e.year)) && isFinite(Number(e.value));
    }).map(function (e) { return { x: Number(e.year), y: Number(e.value), e: e }; });
    if (pts.length < 2) return '';
    pts.sort(function (a, b) { return a.x - b.x; });
    var W = 720, H = 320, L = 64, R = 20, T = 26, B = 34;
    var xs = pts.map(function (p) { return p.x; });
    var ys = pts.map(function (p) { return p.y; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (x1 === x0) { x0 -= 1; x1 += 1; }
    var pad = (y1 - y0) * 0.08 || Math.abs(y1) * 0.05 || 1;
    y0 -= pad; y1 += pad;
    var flip = better === 'lower';
    function sx(x) { return L + (x - x0) / (x1 - x0) * (W - L - R); }
    function sy(y) {
      var t = (y - y0) / (y1 - y0);
      return T + (flip ? t : 1 - t) * (H - T - B);
    }
    /* Running best (step line): keep the best value seen so far. */
    var best = better === 'higher' ? -Infinity : Infinity;
    var steps = [];
    pts.forEach(function (p) {
      var improved = better === 'higher' ? p.y > best : p.y < best;
      if (improved) best = p.y;
      steps.push({ x: p.x, y: best, improved: improved });
    });
    var changes = [];
    steps.forEach(function (s, i2) {
      if (s.improved) changes.push({ x: s.x, y: s.y, name: strOr(pts[i2].e.system) });
    });
    var path = 'M' + sx(steps[0].x).toFixed(1) + ' ' + sy(steps[0].y).toFixed(1);
    for (var i = 1; i < steps.length; i++) {
      path += ' H' + sx(steps[i].x).toFixed(1) + ' V' + sy(steps[i].y).toFixed(1);
    }
    /* Y grid lines + labels. */
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var vy = y0 + (y1 - y0) * g / 4;
      var yy = sy(vy).toFixed(1);
      grid += '<line x1="' + L + '" y1="' + yy + '" x2="' + (W - R) + '" y2="' + yy +
        '" class="arena-chart-grid"/><text x="' + (L - 8) + '" y="' + (+yy + 4) +
        '" text-anchor="end" class="arena-chart-tick">' + esc(fmtArenaNum(vy)) + '</text>';
    }
    /* X ticks: one per year, thinned if the range is wide. */
    var step = Math.max(1, Math.ceil((x1 - x0) / 8));
    var xt = '';
    for (var yr = Math.ceil(x0); yr <= x1; yr += step) {
      xt += '<text x="' + sx(yr).toFixed(1) + '" y="' + (H - B + 20) +
        '" text-anchor="middle" class="arena-chart-tick">' + yr + '</text>';
    }
    var dots = pts.map(function (p) {
      return '<circle cx="' + sx(p.x).toFixed(1) + '" cy="' + sy(p.y).toFixed(1) +
        '" r="3.5" class="arena-chart-dot"><title>' + esc(strOr(p.e.system) || 'entry') +
        ' (' + p.x + '): ' + esc(fmtArenaNum(p.y)) + '</title></circle>';
    }).join('');
    /* Blue SOTA dots + labels on the entries that changed the running best. */
    var sotaDots = '';
    var labels = '';
    var nLab = Math.min(6, changes.length);
    changes.forEach(function (c, i3) {
      var cx = sx(c.x).toFixed(1), cy = sy(c.y).toFixed(1);
      sotaDots += '<circle cx="' + cx + '" cy="' + cy + '" r="5.5" class="arena-chart-sota">' +
        '<title>SOTA ' + c.x + ': ' + esc(fmtArenaNum(c.y)) + '</title></circle>';
      if (i3 % Math.ceil(changes.length / nLab) === 0 || (nLab > 1 && i3 === changes.length - 1)) {
        var anchor = +cx < L + 40 ? 'start' : (+cx > W - R - 40 ? 'end' : 'middle');
        var ly = +cy < T + 16 ? +cy + 20 : +cy - 12;
        labels += '<text x="' + cx + '" y="' + ly.toFixed(1) + '" text-anchor="' + anchor +
          '" class="arena-chart-label">' + esc(c.name) + '</text>';
      }
    });
    return '<svg class="arena-chart arena-hero" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Best result over time for ' +
      esc(strOr(metric)) + '">' + grid +
      '<path d="' + path + '" class="arena-chart-best" fill="none"/>' + dots + sotaDots + labels + xt +
      '<text x="' + (L - 8) + '" y="' + (T - 6) + '" text-anchor="end" class="arena-chart-tick">' + esc(strOr(metric)) + '</text></svg>';
  }

  function arenaMedal(rank) {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return String(rank);
  }

  function arenaScoreBar(e, better, min, max) {
    var v = Number(e.value);
    var pct;
    if (!isFinite(v) || max === min) pct = 100;
    else {
      pct = better === 'lower' ? (max - v) / (max - min) * 100 : (v - min) / (max - min) * 100;
    }
    pct = Math.max(4, Math.min(100, pct));
    return '<span class="arena-score-bar"><span style="width:' + pct.toFixed(1) + '%"></span></span>';
  }

  function arenaRowsHtml(rows, better) {
    var vals = rows.map(function (r) { return Number(r.e.value); })
      .filter(function (v) { return isFinite(v); });
    var min = vals.length ? Math.min.apply(null, vals) : 0;
    var max = vals.length ? Math.max.apply(null, vals) : 0;
    return rows.map(function (row) {
      var e = row.e;
      var isBest = row.rank === 1;
      var pid = strOr(e.paper_id);
      var notes = strOr(e.notes);
      return '<tr' + (isBest ? ' class="arena-row-best"' : '') + '>' +
        '<td class="arena-rank">' + arenaMedal(row.rank) + '</td>' +
        '<td class="arena-system"><span class="arena-model">' + esc(strOr(e.system)) + '</span>' +
        (notes ? '<span class="arena-notes">' + esc(notes) + '</span>' : '') + '</td>' +
        '<td class="arena-value"><span class="arena-score">' + esc(fmtArenaNum(e.value)) + '</span>' +
        arenaScoreBar(e, better, min, max) + '</td>' +
        '<td class="arena-year">' + esc(strOr(e.year)) + '</td>' +
        '<td class="arena-paper">' + arenaPaperCell(e) +
        (pid ? ' <span class="arena-code" data-pid="' + esc(pid) + '"></span>' : '') + '</td></tr>';
    }).join('');
  }

  var arenaSort = { key: 'rank', dir: 1 };
  var arenaBoardQuery = '';

  function arenaSortRows(entries, better) {
    var rows = arenaRanked(entries, better);
    var k = arenaSort.key;
    rows.sort(function (a, b) {
      var av, bv;
      if (k === 'system') { av = strOr(a.e.system).toLowerCase(); bv = strOr(b.e.system).toLowerCase(); return av < bv ? -arenaSort.dir : (av > bv ? arenaSort.dir : 0); }
      if (k === 'year') { av = Number(a.e.year) || 0; bv = Number(b.e.year) || 0; }
      else if (k === 'value') { av = Number(a.e.value); bv = Number(b.e.value); }
      else { av = a.rank; bv = b.rank; }
      return (av - bv) * arenaSort.dir;
    });
    return rows;
  }

  function renderArenaBoard(b, root) {
    var titlesReady = !!arenaTitles;
    arenaTitleMap();
    var better = b.better === 'higher' ? 'higher' : 'lower';
    var entries = Array.isArray(b.entries) ? b.entries : [];
    var title = strOr(b.title) || b.id;
    var pills = '<span class="arena-pill">' + esc(normalizeDatasetGroup(b.domain)) + '</span>';
    if (strOr(b.metric)) pills += '<span class="arena-pill">' + esc(strOr(b.metric)) + '</span>';
    pills += '<span class="arena-pill">' + (better === 'lower' ? '↓ lower is better' : '↑ higher is better') + '</span>';
    if (strOr(b.dataset)) pills += '<a class="arena-pill" href="dataset.html?id=' +
      encodeURIComponent(strOr(b.dataset)) + '">' + esc(strOr(b.dataset)) + '</a>';
    pills += '<span class="arena-pill">' + entries.length + ' results</span>';
    var header = '<div class="arena-head"><div><h1 class="arena-title">' + esc(title) + '</h1>' +
      '<div class="arena-pills">' + pills + '</div>' +
      (strOr(b.setting) ? '<p class="arena-setting">' + esc(strOr(b.setting)) + '</p>' : '') +
      '</div></div>';
    var chart = arenaStepChart(entries, better, b.metric);
    var hero = chart ? '<div class="arena-hero">' + chart + '</div>' : '';
    var allRows = arenaSortRows(entries, better);
    var q = arenaBoardQuery.trim().toLowerCase();
    var rows = q ? allRows.filter(function (r) {
      return strOr(r.e.system).toLowerCase().indexOf(q) !== -1;
    }) : allRows;
    var cols = [['rank', 'Rank'], ['system', 'Model'], ['value', 'Score'], ['year', 'Year'], ['', 'Paper']];
    var thead = '<thead><tr>' + cols.map(function (c) {
      var sortable = c[0] !== '';
      var cls = sortable ? ' class="arena-sortable" data-key="' + c[0] + '"' +
        (arenaSort.key === c[0] ? ' aria-sort="' + (arenaSort.dir === 1 ? 'ascending' : 'descending') + '"' : '') : '';
      var arrow = sortable && arenaSort.key === c[0] ? (arenaSort.dir === 1 ? ' ▲' : ' ▼') : '';
      return '<th' + cls + '>' + esc(c[1]) + arrow + '</th>';
    }).join('') + '</tr></thead>';
    var table = '<table class="symbol-table arena-table">' + thead +
      '<tbody id="arena-tbody">' + arenaRowsHtml(rows, better) + '</tbody></table>';
    root.innerHTML = header + hero +
      '<div class="arena-board-tools"><input type="search" class="arena-idx-search" id="arena-filter" placeholder="Filter models…" value="' + esc(arenaBoardQuery) + '" aria-label="Filter models"></div>' +
      '<div class="arena-idx-scroll">' + table + '</div>' +
      '<p class="origin-line"><a href="arena.html">← All leaderboards</a></p>';
    arenaLoadCodeIcons(root);
    var filterEl = root.querySelector('#arena-filter');
    if (filterEl) {
      filterEl.addEventListener('input', function () {
        arenaBoardQuery = filterEl.value;
        renderArenaBoard(b, root);
        var el2 = root.querySelector('#arena-filter');
        if (el2) { el2.focus(); var n = el2.value.length; if (el2.setSelectionRange) el2.setSelectionRange(n, n); }
      });
    }
    var tableEl = root.querySelector('.arena-table');
    if (tableEl) {
      tableEl.addEventListener('click', function (ev) {
        var th = ev.target.closest ? ev.target.closest('th.arena-sortable') : null;
        if (!th) return;
        var key = th.getAttribute('data-key');
        if (arenaSort.key === key) arenaSort.dir = -arenaSort.dir;
        else { arenaSort.key = key; arenaSort.dir = 1; }
        renderArenaBoard(b, root);
      });
    }
    if (!titlesReady && arenaTitlesLoading) {
      arenaTitlesLoading.then(function () { renderArenaBoard(b, root); });
    }
  }

  function initBoard() {
    var root = $('board');
    var params = new URLSearchParams(window.location.search);
    var id = strOr(params.get('id'));
    if (!id) {
      root.innerHTML = '<div class="error">' + ICON_WARN + ' No leaderboard id given. Open one from the <a href="arena.html">Leaderboards</a> page.</div>';
      return;
    }
    loadArenaBoard(id).then(function (b) {
      if (!b) throw new Error('No leaderboard "' + id + '". Open one from the <a href="arena.html">Leaderboards</a> page.');
      updateArenaBoardMeta(b);
      renderArenaBoard(b, root);
    }).catch(function (err) { showError(root, err.message); });
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                 */
  /* ------------------------------------------------------------------ */

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    var page = document.body.getAttribute('data-page');
    if (page === 'index') initIndex();
    else if (page === 'paper') {
      initTocToggle();
      initCopyButtons();
      initStepLinks();
      initPaper();
    } else if (page === 'foundations') {
      initFoundations();
    } else if (page === 'foundation') {
      initTocToggle();
      initCopyButtons();
      initFoundation();
    } else if (page === 'datasets') {
      initDatasets();
    } else if (page === 'dataset') {
      initTocToggle();
      initCopyButtons();
      initDataset();
    } else if (page === 'arena') {
      initArena();
    } else if (page === 'board') {
      initBoard();
    }
  });

  /* Long equations: shrink the KaTeX font (down to 60%) until the formula
   * fits its box; anything still wider scrolls inside .equation. */
  function fitEquations() {
    var eqs = document.querySelectorAll('.equation');
    for (var i = 0; i < eqs.length; i++) {
      var box = eqs[i], k = box.querySelector('.katex');
      if (!k) continue;
      k.style.fontSize = '';
      var avail = box.clientWidth, need = k.scrollWidth;
      if (avail > 0 && need > avail) {
        k.style.fontSize = Math.max(0.6, avail / need * 0.98).toFixed(3) + 'em';
      }
    }
  }
  window.addEventListener('resize', fitEquations);
  window.addEventListener('load', fitEquations);
  document.addEventListener('toggle', fitEquations, true);
  var fitTimer = null;
  new MutationObserver(function (muts) {
    var hit = muts.some(function (m) {
      return Array.prototype.some.call(m.addedNodes, function (n) {
        return n.nodeType === 1 && (n.classList.contains('equation') ||
          (n.querySelector && n.querySelector('.equation')));
      });
    });
    if (!hit) return;
    clearTimeout(fitTimer); fitTimer = setTimeout(fitEquations, 150);
  }).observe(document.body, { childList: true, subtree: true });
})();
/* Prize ticker: one scrolling line at the very top of every page (data/challenges.json). */
(function () {
  function start() {
    if (document.getElementById('prize-ticker')) return;
    fetch('data/challenges.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (c) {
      var val = function (t) { var m = String(t).replace(/,/g, '').match(/(?:US\$|\$|EUR|JPY|CNY)\s*([\d.]+)\s*(M\b|million)?/i); if (!m) return 0; var v = parseFloat(m[1]) * (m[2] ? 1e6 : 1); if (/JPY/.test(t)) v /= 150; else if (/CNY/.test(t)) v /= 7; else if (/EUR/.test(t)) v *= 1.1; return v; };
      var total = (c.challenges || []).reduce(function (t, it) { return t + (it.prize ? val(it.prize) : 0); }, 0);
      var totalTxt = total >= 1e6 ? '$' + (total / 1e6).toFixed(1) + 'M+' : '$' + Math.round(total / 1e3) + 'k+';
      var items = (c.challenges || []).filter(function (it) { return it.prize; })
        .sort(function (a, b) { return val(b.prize) - val(a.prize); }).slice(0, 10);
      if (!items.length) return;
      var e = function (t) { return String(t).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };
      var line = items.map(function (it) {
        return '<span class="pt-item">💰 <b>' + e(it.prize) + '</b> — ' + e(it.title) + (it.dates ? ' <span class="pt-date">(' + e(it.dates) + ')</span>' : '') + '</span>';
      }).join('<span class="pt-sep">•</span>');
      var st = document.createElement('style');
      st.textContent = '#prize-ticker{display:block;overflow:hidden;white-space:nowrap;background:#1f2937;color:#fde68a;font-size:.9rem;line-height:2.1rem;text-decoration:none;position:relative;z-index:50}' +
        '#prize-ticker .pt-track{display:inline-flex;margin-left:11rem;animation:pt-scroll ' + Math.max(40, items.length * 7) + 's linear infinite}#prize-ticker .pt-half{flex:none}' +
        '#prize-ticker:hover .pt-track{animation-play-state:paused}' +
        '#prize-ticker .pt-item b{color:#fff}#prize-ticker .pt-date{color:#cbd5e1}#prize-ticker .pt-sep{margin:0 1.4rem;color:#94a3b8}' +
        '#prize-ticker .pt-label{position:absolute;left:0;top:0;bottom:0;z-index:1;background:#b45309;color:#fff;font-weight:700;padding:0 .8rem}' +
        '@keyframes pt-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}' +
        '@media (prefers-reduced-motion: reduce){#prize-ticker .pt-track{animation:none}}';
      document.head.appendChild(st);
      var a = document.createElement('a');
      a.id = 'prize-ticker'; a.href = 'deadlines.html#challenges';
      a.setAttribute('aria-label', 'Open AI challenges with prize money');
      a.innerHTML = '<span class="pt-label">💰 ' + totalTxt + ' in prizes</span><span class="pt-track"><span class="pt-half">' + line + '<span class="pt-sep">•</span></span><span class="pt-half" aria-hidden="true">' + line + '<span class="pt-sep">•</span></span></span>';
      document.body.insertBefore(a, document.body.firstChild);
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
