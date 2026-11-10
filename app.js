(function () {
  'use strict';
  var SECTIONS = ['home','schedule','map','chat','more','phrases','docs','city','contacts','profile','admin','login'];
  var NAV = ['home','schedule','map','chat','more'];
  var ICONS = {
    home:'<path d="M3 11 12 3l9 8M5 10v10h14V10M10 20v-6h4v6"/>',
    map:'<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>',
    phrases:'<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    docs:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    contacts:'<path d="M5 3h4l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v4c0 1-1 2-2 2A16 16 0 0 1 3 5c0-1 1-2 2-2z"/>'
  };
  var state = { lang:'ru', section:'home', cat:'all', query:'', place:null, pcat:'hello', pquery:'' };
  var audio = new Audio(), playing = null;

  function $(s) { return document.querySelector(s); }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  function li() { return LANGS.map(function (l) { return l.code; }).indexOf(state.lang); }
  function t(key) { var row = T[key]; return row ? (row[li()] || row[1] || row[0]) : key; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c];
    });
  }
  function tel(p) { return 'tel:' + p.replace(/[^+\d]/g, ''); }
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, 'е').trim(); }
  function bdi(s) { return '<bdi dir="ltr">' + esc(s) + '</bdi>'; }
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { el.hidden = true; }, 2500);
  }

  /* ---------- Места ---------- */
  function placeName(p) {
    var name = T[p.name] ? t(p.name) : p.name;
    return p.n ? name + ' ' + p.n : name;
  }
  function findPlace(ref) {
    var parts = ref.split(':');
    for (var i = 0; i < PLACES.length; i++) {
      if (PLACES[i].name === parts[0] && (!parts[1] || PLACES[i].n === parts[1])) return i;
    }
    return -1;
  }
  function hoursText(h) {
    return h.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, function (d) { return t(d.toLowerCase()); }).replace(/-/g, '–');
  }
  function query(p) { return p.addr || 'ЯГТУ ' + (T[p.name] ? T[p.name][0] : p.name); }
  function mapsLink(p) {
    return p.ll ? 'https://yandex.ru/maps/?rtext=~' + p.ll[0] + ',' + p.ll[1] + '&rtt=pd'
                : 'https://yandex.ru/maps/?text=' + encodeURIComponent('Ярославль, ' + query(p));
  }
  function visiblePlaces() {
    var q = norm(state.query);
    return PLACES.map(function (p, i) { return { p:p, i:i }; }).filter(function (x) {
      if (state.cat !== 'all' && x.p.cat !== state.cat) return false;
      return !q || norm(placeName(x.p) + ' ' + x.p.addr + ' ' + t(x.p.cat)).indexOf(q) !== -1;
    });
  }
  function widgetUrl() {
    var base = 'https://yandex.ru/map-widget/v1/?lang=' + (state.lang === 'ru' ? 'ru_RU' : 'en_US');
    var sel = state.place != null ? PLACES[state.place] : null;
    if (sel && !sel.ll) return base + '&z=16&text=' + encodeURIComponent('Ярославль, ' + query(sel));
    var list = (sel ? [{ p:sel }] : visiblePlaces()).filter(function (x) { return x.p.ll; });
    var pt = list.map(function (x) {
      return x.p.ll[1] + ',' + x.p.ll[0] + ',pm2' + CATS[x.p.cat][1] + 'm';
    }).join('~');
    var c = sel ? sel.ll : [57.5872, 39.8560];
    return base + '&ll=' + c[1] + ',' + c[0] + '&z=' + (sel ? 17 : 15) + (pt ? '&pt=' + pt : '');
  }
  function renderPlaceList() {
    var list = visiblePlaces();
    $('#places').innerHTML = list.length ? list.map(function (x) {
      var p = x.p, open = state.place === x.i;
      return '<li class="place' + (open ? ' open' : '') + '" style="--c:' + CATS[p.cat][0] + '">' +
        '<button type="button" data-place="' + x.i + '" aria-expanded="' + open + '"><strong>' + esc(placeName(p)) + '</strong>' +
        '<span lang="ru">' + esc(p.addr || t(p.cat)) + '</span></button>' +
        (open ? '<div class="more">' +
          (p.hours ? '<p>' + esc(hoursText(p.hours)) + '</p>' : '') +
          (p.phone ? '<p><a href="' + tel(p.phone) + '">' + bdi(p.phone) + '</a></p>' : '') +
          '<a class="btn" target="_blank" rel="noopener" href="' + mapsLink(p) + '">' + esc(t(p.ll ? 'route' : 'openMaps')) + '</a></div>' : '') +
        '</li>';
    }).join('') : '<li class="empty">' + esc(t('nothing')) + '</li>';
  }
  function refreshMap() {
    var frame = $('#frame'), url = widgetUrl();
    if (frame.getAttribute('src') !== url) frame.setAttribute('src', url);
  }

  /* ---------- Разделы ---------- */
  var views = {
    home: function () {
      var done = (store('ystu_steps') || '').split(',');
      var steps = [1,2,3,4,5].map(function (n) {
        return '<li><label><input type="checkbox" data-step="' + n + '"' + (done.indexOf(String(n)) > -1 ? ' checked' : '') + '><span>' + esc(t('step' + n)) + '</span></label></li>';
      }).join('');
      return '<section class="hero"><h1>' + esc(t('hello')) + '</h1><p>' + esc(t('lead')) + '</p>' +
        '<div class="quick">' + ['map','phrases','docs','contacts'].map(function (s) {
          return '<a href="#' + s + '" class="q q-' + s + '">' + icon(s) + '<b>' + esc(t(s)) + '</b></a>';
        }).join('') + '</div></section>' +
        '<div class="wrap two"><section class="card deadline"><h2>' + esc(t('deadlineTitle')) + '</h2>' +
        '<label class="field">' + esc(t('entryDate')) + '<input type="date" id="entry" value="' + esc(store('ystu_entry') || '') + '"></label>' +
        '<div id="result" aria-live="polite"></div><p class="muted">' + esc(t('deadlineNote')) + '</p></section>' +
        '<section class="card"><h2>' + esc(t('checklist')) + '</h2><ol class="steps">' + steps + '</ol></section></div>';
    },
    map: function () {
      return '<div class="mapview"><aside><input type="search" id="q" placeholder="' + esc(t('search')) + '" aria-label="' + esc(t('search')) + '" value="' + esc(state.query) + '">' +
        '<div class="chips">' + ['all'].concat(Object.keys(CATS)).map(function (c) {
          return '<button type="button" data-cat="' + c + '" aria-pressed="' + (state.cat === c) + '">' + esc(t(c)) + '</button>';
        }).join('') + '</div><ul id="places"></ul><p class="muted">' + esc(t('mapNote')) + '</p></aside>' +
        '<iframe id="frame" title="' + esc(t('map')) + '" allowfullscreen></iframe></div>';
    },
    phrases: function () {
      return '<div class="wrap"><h1>' + esc(t('phrases')) + '</h1><p class="muted">' + esc(t('phraseHint')) + '</p>' +
        '<input type="search" id="pq" placeholder="' + esc(t('searchPhrase')) + '" aria-label="' + esc(t('searchPhrase')) + '" value="' + esc(state.pquery) + '">' +
        '<div class="chips">' + PHRASE_CATS.map(function (c) {
          return '<button type="button" data-pcat="' + c + '" aria-pressed="' + (state.pcat === c) + '">' + esc(t('c_' + c)) + '</button>';
        }).join('') + '</div><div class="grid" id="plist"></div></div>';
    },
    docs: function () {
      function row(label, value) { return value ? '<dt>' + esc(t(label)) + '</dt><dd>' + value + '</dd>' : ''; }
      return '<div class="wrap"><h1>' + esc(t('docs')) + '</h1>' +
        (state.lang !== 'ru' ? '<p class="muted">' + esc(t('translationNote')) + '</p>' : '') +
        '<div class="grid">' + DOCS.map(function (d) {
          return '<article class="card"><h2>' + esc(t(d.title)) + '</h2><p>' + esc(t(d.text)) + '</p><dl>' +
            row('when', d.when && '<mark>' + esc(t(d.when)) + '</mark>') +
            row('where', esc(d.whereKey ? t(d.whereKey) : d.where)) +
            row('hours', d.hours ? esc(t(d.hours)) : d.hoursKey && esc(t(d.hoursKey))) +
            row('bring', d.bring && esc(t(d.bring))) + '</dl>' +
            '<p class="ask">' + esc(t('verify')) + '</p>' +
            '<div class="row"><button type="button" class="btn" data-goto="' + d.place + '">' + esc(t('map')) + '</button>' +
            (d.phone ? '<a class="btn alt" href="' + tel(d.phone) + '">' + esc(t('call')) + '</a>' : '') + '</div>' +
            (d.checked ? '<p class="muted small">' + esc(t('checked')) + ': ' + bdi(d.checked) + '</p>' : '') + '</article>';
        }).join('') + '</div></div>';
    },
    contacts: function () {
      return '<div class="wrap"><h1>' + esc(t('contacts')) + '</h1><div class="grid">' + CONTACTS.map(function (c, i) {
        return '<article class="card"><h2>' + esc(t(c.title)) + '</h2><p>' + esc(t(c.addr)) + '</p>' +
          (c.hours ? '<p>' + esc(t(c.hours)) + '</p>' : '') +
          '<p class="phone">' + bdi(c.phone) + '</p>' +
          c.emails.map(function (m) { return '<p><a href="mailto:' + m + '">' + bdi(m) + '</a></p>'; }).join('') +
          (c.note ? '<p class="muted">' + esc(t(c.note)) + '</p>' : '') +
          '<div class="row"><a class="btn" href="' + tel(c.phone) + '">' + esc(t('call')) + '</a>' +
          (c.emails[0] ? '<a class="btn alt" href="mailto:' + c.emails[0] + '">' + esc(t('write')) + '</a>' : '') +
          '<button type="button" class="btn alt" data-copy="' + i + '">' + esc(t('copy')) + '</button></div></article>';
      }).join('') + '<article class="card sos"><h2>' + esc(t('emergency')) + '</h2>' + ['112','101','102','103'].map(function (n) {
        return '<a href="tel:' + n + '"><b>' + n + '</b><span>' + esc(t('e' + n)) + '</span></a>';
      }).join('') + '</article></div></div>';
    }
  };

  function renderPhrases() {
    var q = norm(state.pquery);
    var list = PHRASES.map(function (p, i) { return { p:p, i:i }; }).filter(function (x) {
      if (!q) return x.p.cat === state.pcat;
      return norm(x.p.ru + ' ' + x.p.tr + ' ' + x.p.t.join(' ')).indexOf(q) !== -1;
    });
    $('#plist').innerHTML = list.length ? list.map(function (x) {
      var p = x.p, tr = state.lang === 'ru' ? '' : p.t[li() - 1];
      return '<article class="card phrase"><p class="ru" lang="ru" dir="ltr">' + esc(p.ru) + '</p><p class="tr" dir="ltr">' + esc(p.tr) + '</p>' +
        (tr ? '<p>' + esc(tr) + '</p>' : '') +
        '<div class="row"><button type="button" class="btn play" data-play="' + x.i + '">▶ ' + esc(t('play')) + '</button>' +
        '<button type="button" class="btn alt" data-play="' + x.i + '" data-rate="0.7">' + esc(t('slow')) + '</button>' +
        '<button type="button" class="btn alt" data-show="' + x.i + '">' + esc(t('show')) + '</button></div></article>';
    }).join('') : '<p>' + esc(t('nothing')) + '</p>';
  }

  function updateDeadline() {
    var v = $('#entry').value, box = $('#result');
    if (!v) { box.innerHTML = ''; return; }
    var end = new Date(v + 'T00:00:00'); end.setDate(end.getDate() + 30);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var left = Math.round((end - today) / 864e5);
    var date = end.toLocaleDateString(state.lang === 'uz' ? 'ru' : state.lang, { day:'numeric', month:'long', year:'numeric' });
    box.innerHTML = left < 0 ? '<p class="late">' + esc(t('overdue')) + '</p>'
      : '<p>' + esc(t('until')) + ': <strong>' + esc(date) + '</strong></p><p class="days"><b>' + left + '</b> ' + esc(t('daysLeft')) + '</p>';
  }

  function play(i, rate, btn) {
    audio.pause();
    if (playing) playing.classList.remove('on');
    playing = btn; btn.classList.add('on');
    audio.src = PHRASES[i].audio;
    audio.defaultPlaybackRate = rate; audio.playbackRate = rate;
    audio.play().catch(function (e) {
      if (e.name === 'AbortError') return;
      btn.classList.remove('on'); toast(t('audioError'));
    });
  }
  audio.addEventListener('ended', function () { if (playing) playing.classList.remove('on'); });

  /* ---------- Каркас ---------- */
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>'; }
  function render() {
    var meta = LANGS[li()];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = meta.rtl ? 'rtl' : 'ltr';
    document.title = t('appName');
    $('[data-t="appName"]').textContent = t('appName');
    $('#lang').setAttribute('aria-label', t('language'));
    $('#overlayClose').textContent = t('close');
    $('#nav').innerHTML = NAV.map(function (s) {
      return '<a href="#' + s + '"' + (s === state.section || (s === 'more' && NAV.indexOf(state.section) < 0) ? ' aria-current="page"' : '') + '>' + icon(s) + '<span>' + esc(t(s)) + '</span></a>';
    }).join('');
    audio.pause();
    document.body.dataset.section = state.section;
    $('#view').innerHTML = views[state.section]();
    if (state.section === 'home') updateDeadline();
    if (state.section === 'map') { renderPlaceList(); refreshMap(); }
    if (state.section === 'phrases') renderPhrases();
    if (after[state.section]) after[state.section]();
  }
  function route() {
    var h = location.hash.slice(1);
    state.section = SECTIONS.indexOf(h) > -1 ? h : 'home';
    if (!window.APP.user()) state.section = 'login';
    render(); window.scrollTo(0, 0);
  }
  function pressed(attr, value) {
    document.querySelectorAll('[' + attr + ']').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute(attr) === value);
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var d = b.dataset;
    if (d.cat) { state.cat = d.cat; state.place = null; pressed('data-cat', d.cat); renderPlaceList(); refreshMap(); }
    else if (d.place) { state.place = state.place === +d.place ? null : +d.place; renderPlaceList(); refreshMap(); }
    else if (d.pcat) { state.pcat = d.pcat; state.pquery = ''; $('#pq').value = ''; pressed('data-pcat', d.pcat); renderPhrases(); }
    else if (d.play) play(+d.play, +(d.rate || 1), b);
    else if (d.show) {
      var p = PHRASES[+d.show];
      $('#bigRu').textContent = p.ru;
      $('#bigTr').textContent = state.lang === 'ru' ? '' : p.t[li() - 1];
      $('#overlay').hidden = false; $('#overlayClose').focus();
    }
    else if (b.id === 'overlayClose') $('#overlay').hidden = true;
    else if (d.goto) {
      var i = findPlace(d.goto);
      state.place = i; state.cat = PLACES[i].cat; state.query = '';
      location.hash = 'map';
    }
    else if (d.copy) {
      var c = CONTACTS[+d.copy];
      var text = [t(c.title), t(c.addr), c.phone].concat(c.emails).join('\n');
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject())
        .then(function () { toast(t('copied')); }, function () { toast(t('copyFail')); });
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#overlay').hidden = true; });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'q') { state.query = e.target.value; state.place = null; renderPlaceList(); refreshMap(); }
    if (e.target.id === 'pq') { state.pquery = e.target.value; renderPhrases(); }
    if (e.target.id === 'entry') { store('ystu_entry', e.target.value); updateDeadline(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'lang') { state.lang = e.target.value; store('ystu_lang', state.lang); render(); }
    if (e.target.dataset.step) {
      store('ystu_steps', [].map.call(document.querySelectorAll('[data-step]:checked'), function (x) { return x.dataset.step; }).join(','));
    }
  });

  var after = {};
  window.APP = { state:state, views:views, after:after, ICONS:ICONS, t:t, li:li, esc:esc, bdi:bdi, tel:tel, store:store, icon:icon, render:render, toast:toast, findPlace:findPlace, placeName:placeName, mapsLink:mapsLink };
  window.FEATURES(window.APP);

  var codes = LANGS.map(function (l) { return l.code; });
  var wanted = store('ystu_lang') || (navigator.language || 'ru').slice(0, 2);
  state.lang = codes.indexOf(wanted) > -1 ? wanted : 'en';
  $('#lang').innerHTML = LANGS.map(function (l) { return '<option value="' + l.code + '">' + l.label + '</option>'; }).join('');
  $('#lang').value = state.lang;
  window.addEventListener('hashchange', route);
  route();
})();
