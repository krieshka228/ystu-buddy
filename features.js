/* Разделы из ТЗ: вход, расписание, чат, город, профиль, админка */
var SUBJECTS = { rus:['Русский язык','Russian'], math:['Математика','Mathematics'], it:['Информатика','Computer science'], phys:['Физика','Physics'], hist:['История России','History of Russia'] };
/* Демо-данные: преподаватели вымышленные. d: 1 = понедельник */
var SCHEDULE = [
  {d:1,time:'08:30–10:05',s:'rus',teacher:'Иванова А. П. (демо)',room:'Г-305'},
  {d:1,time:'10:15–11:50',s:'math',teacher:'Петров С. И. (демо)',room:'А-214'},
  {d:2,time:'10:15–11:50',s:'it',teacher:'Смирнова О. В. (демо)',room:'Г-412'},
  {d:3,time:'08:30–10:05',s:'rus',teacher:'Иванова А. П. (демо)',room:'Г-305'},
  {d:3,time:'12:40–14:15',s:'phys',teacher:'Козлов Д. А. (демо)',room:'В-201'},
  {d:4,time:'10:15–11:50',s:'math',teacher:'Петров С. И. (демо)',room:'А-214'},
  {d:5,time:'08:30–10:05',s:'hist',teacher:'Орлова Е. Н. (демо)',room:'А-310'},
  {d:5,time:'10:15–11:50',s:'rus',teacher:'Иванова А. П. (демо)',room:'Г-305'}
];
var DEFAULT_SCHEDULE = JSON.parse(JSON.stringify(SCHEDULE));
var ADMIN_TEXTS = ['d_medText','d_fingerText','d_regText','d_visaText','d_insText','d_dormText'];

window.FEATURES = function (A) {
  var t = A.t, esc = A.esc, $ = function (s) { return document.querySelector(s); };
  var DAYS = ['mo','tu','we','th','fr','sa'];
  var view = { mode:'day', day:Math.min(Math.max(new Date().getDay(), 1), 6), subject:'rus' };

  function read(storage, key, fallback) { try { return JSON.parse(storage.getItem(key)) || fallback; } catch (e) { return fallback; } }
  function write(storage, key, v) { try { storage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }

  /* ---- правки админа: content.js, поверх него localStorage ---- */
  var local = read(window.localStorage || {}, 'ystu_admin', null);
  var edits = local || JSON.parse(JSON.stringify(CONTENT || {}));
  function applyEdits(e) {
    Object.keys(e.texts || {}).forEach(function (k) {
      Object.keys(e.texts[k]).forEach(function (i) { if (T[k]) T[k][+i] = e.texts[k][i]; });
    });
    if (e.phone) CONTACTS[0].phone = e.phone;
    if (e.emails) CONTACTS[0].emails = e.emails;
    if (e.schedule) SCHEDULE = e.schedule;
    if (e.canteen) PLACES.forEach(function (p) { if (p.name === 'canteen') p.addr = e.canteen; });
  }
  applyEdits(edits);
  function persist() { write(localStorage, 'ystu_admin', edits); applyEdits(edits); A.toast(t('saved')); }

  /* ---- пользователь: своя сессия в каждой вкладке (удобно показывать чат) ---- */
  A.user = function () {
    try { return read(sessionStorage, 'ystu_user', null) || read(localStorage, 'ystu_user', null); } catch (e) { return A.memUser || null; }
  };
  function signIn(u) {
    A.memUser = u;
    try { write(sessionStorage, 'ystu_user', u); write(localStorage, 'ystu_user', u); } catch (e) {}
    if (location.hash === '#home') window.dispatchEvent(new Event('hashchange')); else location.hash = 'home';
  }
  function field(label, name, type, value, extra) {
    return '<label class="field">' + esc(t(label)) + '<input name="' + name + '" type="' + type + '" value="' + esc(value || '') + '" ' + (extra || '') + '></label>';
  }
  function parseRoom(q) {
    var map = { 'A':'А','B':'Б','V':'В','G':'Г','E':'Е','ZH':'Ж','K':'К','S':'С' };
    var m = String(q).trim().toUpperCase().match(/^(ZH|[ABVGEKSАБВГЕЖКС])\s*-?\s*([1-9])(\d{2})$/);
    if (!m) return null;
    var letter = map[m[1]] || m[1];
    var index = letter === 'Г' ? A.findPlace('mainBuilding') : A.findPlace('building:' + letter);
    return index < 0 ? null : { room: letter + '-' + m[2] + m[3], letter:letter, floor:m[2], index:index };
  }
  A.parseRoom = parseRoom;

  /* ---- экраны ---- */
  A.ICONS.schedule = '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>';
  A.ICONS.chat = '<path d="M3 5h13v10H8l-5 4z"/><path d="M19 9h2v12l-4-3h-6"/>';
  A.ICONS.more = '<path d="M4 6h16M4 12h16M4 18h16"/>';
  A.ICONS.city = '<path d="M4 21V8l6-3v16M10 21h10V11l-10-3M14 13h2M14 17h2"/>';
  A.ICONS.profile = '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>';
  A.ICONS.admin = '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>';

  A.views.login = function () {
    return '<div class="wrap narrow"><h1>' + esc(t('loginTitle')) + '</h1><p class="muted">' + esc(t('loginNote')) + '</p>' +
      '<section class="card"><h2>' + esc(t('testAccounts')) + '</h2><div class="row">' + ['student','starosta','teacher'].map(function (r) {
        return '<button type="button" class="btn" data-test="' + r + '">' + esc(t('r_' + r)) + '</button>';
      }).join('') + '</div></section><form class="card" data-form="login"><h2>' + esc(t('byEmail')) + '</h2>' +
      field('name','name','text','','required') + field('email','email','email','','required') + field('group','group','text','','required') +
      '<div class="row"><button class="btn">' + esc(t('signIn')) + '</button></div></form></div>';
  };
  A.views.more = function () {
    return '<div class="wrap"><h1>' + esc(t('more')) + '</h1><div class="quick">' + ['phrases','docs','city','contacts','profile','admin'].map(function (s, i) {
      return '<a href="#' + s + '" class="q ' + ['q-map','q-phrases','q-docs','q-contacts'][i % 4] + '">' + A.icon(s) + '<b>' + esc(t(s)) + '</b></a>';
    }).join('') + '</div></div>';
  };
  A.views.schedule = function () {
    var u = A.user();
    function lesson(l) {
      var r = parseRoom(l.room);
      return '<article class="card lesson"><p class="muted">' + A.bdi(l.time) + '</p><h2>' + esc(SUBJECTS[l.s] ? SUBJECTS[l.s][A.state.lang === 'ru' ? 0 : 1] : l.s) + '</h2><p>' + esc(l.teacher) + '</p>' +
        '<p><b>' + esc(t('room')) + ' ' + A.bdi(l.room) + '</b>' + (r ? ' · ' + esc(t('building')) + ' ' + r.letter + ' · ' + esc(t('floor')) + ' ' + r.floor : '') + '</p>' +
        (r ? '<button type="button" class="btn alt" data-room="' + esc(l.room) + '">' + esc(t('map')) + '</button>' : '') + '</article>';
    }
    function dayList(d) {
      var list = SCHEDULE.filter(function (l) { return l.d === d; }).sort(function (a, b) { return a.time.localeCompare(b.time); });
      return list.length ? '<div class="grid">' + list.map(lesson).join('') + '</div>' : '<p>' + esc(t('noClasses')) + '</p>';
    }
    return '<div class="wrap"><h1>' + esc(t('schedule')) + '</h1><p class="muted">' + esc(u.name + ' · ' + u.group) + '. ' + esc(t('demoData')) + '</p>' +
      '<div class="chips">' + ['day','week'].map(function (m) { return '<button type="button" data-mode="' + m + '" aria-pressed="' + (view.mode === m) + '">' + esc(t(m)) + '</button>'; }).join('') + '</div>' +
      (view.mode === 'day'
        ? '<div class="chips">' + DAYS.map(function (k, i) { return '<button type="button" data-day="' + (i + 1) + '" aria-pressed="' + (view.day === i + 1) + '">' + esc(t(k)) + '</button>'; }).join('') + '</div>' + dayList(view.day)
        : DAYS.map(function (k, i) { return '<h2 class="dayhead">' + esc(t(k)) + '</h2>' + dayList(i + 1); }).join('')) + '</div>';
  };
  A.views.chat = function () {
    var u = A.user(), all = read(localStorage, 'ystu_chat', {});
    var msgs = all[view.subject] || [];
    return '<div class="wrap narrow"><h1>' + esc(t('chat')) + '</h1><p class="muted">' + esc(t('chatNote')) + '</p><div class="chips">' +
      Object.keys(SUBJECTS).map(function (k) { return '<button type="button" data-subject="' + k + '" aria-pressed="' + (view.subject === k) + '">' + esc(SUBJECTS[k][A.state.lang === 'ru' ? 0 : 1]) + '</button>'; }).join('') +
      '</div><div class="msgs" id="msgs" aria-live="polite">' + msgs.map(function (m) {
        return '<div class="msg' + (m.role === u.role ? ' mine' : '') + '"><small>' + esc(m.name + ' · ' + t('r_' + m.role)) + '</small><p dir="auto">' + esc(m.text) + '</p></div>';
      }).join('') + '</div><form data-form="chat" class="send"><input name="text" type="text" maxlength="500" required autocomplete="off" placeholder="' + esc(t('message')) + '"><button class="btn">' + esc(t('send')) + '</button></form></div>';
  };
  A.after.chat = function () { var m = $('#msgs'); m.scrollTop = m.scrollHeight; };
  window.addEventListener('storage', function (e) {
    if (e.key !== 'ystu_chat' || A.state.section !== 'chat') return;
    var draft = $('[data-form="chat"] input').value; A.render(); $('[data-form="chat"] input').value = draft;
  });

  A.views.city = function () {
    function place(key, q) {
      return '<li><a target="_blank" rel="noopener" href="https://yandex.ru/maps/?text=' + encodeURIComponent('Ярославль, ' + q) + '">' + esc(t(key)) + '</a></li>';
    }
    return '<div class="wrap"><h1>' + esc(t('city')) + '</h1><div class="grid"><article class="card"><h2>' + esc(t('transport')) + '</h2><p><b>' + esc(t('stop')) + '</b></p><p>' + esc(t('stopText')) + '</p>' +
      '<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://www.yargortrans.ru/station.php?id=256">' + esc(t('schedLink')) + '</a></div></article>' +
      '<article class="card"><h2>' + esc(t('keyPlaces')) + '</h2><ul class="links">' + place('stop','остановка Технический университет') + place('pl_bus','Автовокзал') + place('pl_station','вокзал Ярославль-Главный') +
      place('pl_arena','Арена 2000') + place('pl_mall','ТЦ Фараон') + place('pl_hosp','улица Гагарина, 12') + '</ul><div class="row"><button type="button" class="btn" data-shops>' + esc(t('shopsOnMap')) + '</button></div></article></div></div>';
  };
  A.views.profile = function () {
    var u = A.user();
    return '<div class="wrap narrow"><h1>' + esc(t('profile')) + '</h1><form class="card" data-form="profile">' + field('name','name','text',u.name,'required') + field('group','group','text',u.group,'required') +
      '<label class="field">' + esc(t('language')) + '<select name="lang">' + LANGS.map(function (l) { return '<option value="' + l.code + '"' + (l.code === A.state.lang ? ' selected' : '') + '>' + l.label + '</option>'; }).join('') + '</select></label>' +
      '<p class="muted">' + esc(t('r_' + u.role)) + (u.email ? ' · ' + A.bdi(u.email) : '') + '</p><div class="row"><button class="btn">' + esc(t('save')) + '</button><button type="button" class="btn alt" data-signout>' + esc(t('signOut')) + '</button></div></form></div>';
  };
  A.views.admin = function () {
    var i = A.li();
    return '<div class="wrap"><h1>' + esc(t('admin')) + '</h1><p class="ask">' + esc(t('adminNote')) + '</p><form class="card" data-form="texts"><h2>' + esc(t('a_texts')) + '</h2>' +
      '<label class="field">' + esc(t('a_announce')) + '<textarea name="announce">' + esc((edits.announce || {})[i] || '') + '</textarea></label>' +
      ADMIN_TEXTS.map(function (k) { return '<label class="field">' + esc(t(k.replace('Text', ''))) + '<textarea name="' + k + '">' + esc(t(k)) + '</textarea></label>'; }).join('') +
      '<h2>' + esc(t('contacts')) + '</h2>' + field('call','phone','tel',CONTACTS[0].phone,'required') + field('email','emails','text',CONTACTS[0].emails.join(', '),'required') +
      field('a_canteen','canteen','text',edits.canteen || '') + '<div class="row"><button class="btn">' + esc(t('save')) + '</button></div></form>' +
      '<section class="card"><h2>' + esc(t('schedule')) + '</h2><ul class="links">' + SCHEDULE.map(function (l, n) {
        return '<li>' + esc(t(DAYS[l.d - 1]) + ' ' + l.time + ' · ' + (SUBJECTS[l.s] ? SUBJECTS[l.s][A.state.lang === 'ru' ? 0 : 1] : l.s) + ' · ' + l.room) + ' <button type="button" class="btn alt" data-del="' + n + '">' + esc(t('del')) + '</button></li>';
      }).join('') + '</ul><form data-form="lesson"><label class="field">' + esc(t('day')) + '<select name="d">' + DAYS.map(function (k, n) { return '<option value="' + (n + 1) + '">' + esc(t(k)) + '</option>'; }).join('') + '</select></label>' +
      field('time','time','text','','required placeholder="14:25–16:00"') + field('subject','s','text','','required') + field('teacher','teacher','text','','required') + field('room','room','text','','required placeholder="Г-216"') +
      '<div class="row"><button class="btn">' + esc(t('add')) + '</button></div></form></section>' +
      '<div class="row"><button type="button" class="btn" data-download>' + esc(t('download')) + '</button><button type="button" class="btn alt" data-reset>' + esc(t('reset')) + '</button></div></div>';
  };

  A.after.home = function () {
    var text = (edits.announce || {})[A.li()];
    if (text) $('.hero').insertAdjacentHTML('afterend', '<div class="wrap"><p class="card" dir="auto">' + esc(text) + '</p></div>');
    $('.hero .quick').innerHTML = ['schedule','map','phrases','docs'].map(function (s, i) {
      return '<a href="#' + s + '" class="q ' + ['q-map','q-phrases','q-docs','q-contacts'][i] + '">' + A.icon(s) + '<b>' + esc(t(s)) + '</b></a>';
    }).join('');
  };

  /* поиск аудитории и маршрут на карте */
  A.after.map = function () {
    var options = PLACES.map(function (p, i) { return p.ll ? '<option value="' + i + '">' + esc(A.placeName(p)) + '</option>' : ''; }).join('');
    $('.mapview aside').insertAdjacentHTML('afterbegin',
      '<details class="tools"' + (view.room ? ' open' : '') + '><summary>' + esc(t('room')) + ' · ' + esc(t('route')) + '</summary>' +
      '<input id="roomq" type="text" placeholder="' + esc(t('findRoom')) + '" aria-label="' + esc(t('findRoom')) + '" value="' + esc(view.room || '') + '"><div id="roomres" aria-live="polite"></div>' +
      '<label class="field">' + esc(t('from')) + '<select id="from">' + options + '</select></label><label class="field">' + esc(t('to')) + '<select id="to">' + options + '</select></label>' +
      '<button type="button" class="btn" data-go>' + esc(t('buildRoute')) + '</button></details>');
    $('#to').selectedIndex = 1;
    showRoom(view.room || ''); view.room = '';
  };
  function showRoom(q) {
    var r = parseRoom(q), box = $('#roomres');
    box.innerHTML = r ? '<p><b>' + esc(r.room) + '</b>: ' + esc(t('building') + ' ' + r.letter + ', ' + t('floor') + ' ' + r.floor) + '<br><a target="_blank" rel="noopener" href="' + A.mapsLink(PLACES[r.index]) + '">' + esc(t('route')) + '</a></p>' : '';
    if (r) $('#to').value = r.index;
  }

  document.addEventListener('input', function (e) { if (e.target.id === 'roomq') showRoom(e.target.value); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var d = b.dataset;
    if (d.test) signIn({ role:d.test, name:{ student:'Ali', starosta:'Maria', teacher:'Анна Петровна' }[d.test], group:'ДЕМО-11' });
    else if ('signout' in d) { A.memUser = null; sessionStorage.removeItem('ystu_user'); localStorage.removeItem('ystu_user'); location.hash = 'login'; }
    else if (d.mode) { view.mode = d.mode; A.render(); }
    else if (d.day) { view.day = +d.day; A.render(); }
    else if (d.subject) { view.subject = d.subject; A.render(); }
    else if (d.room) { view.room = d.room; A.state.cat = 'all'; A.state.query = ''; A.state.place = parseRoom(d.room).index; location.hash = 'map'; }
    else if ('shops' in d) { A.state.cat = 'shop'; A.state.place = null; location.hash = 'map'; }
    else if ('go' in d) {
      var a = PLACES[+$('#from').value].ll, z = PLACES[+$('#to').value].ll;
      $('#frame').src = 'https://yandex.ru/map-widget/v1/?mode=routes&rtt=pd&lang=' + (A.state.lang === 'ru' ? 'ru_RU' : 'en_US') + '&rtext=' + a + '~' + z;
      $('#frame').scrollIntoView({ block:'nearest' });
    }
    else if (d.del) { edits.schedule = SCHEDULE.filter(function (x, n) { return n !== +d.del; }); persist(); A.render(); }
    else if ('download' in d) {
      var link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(['var CONTENT = ' + JSON.stringify(edits, null, 2) + ';\n'], { type:'text/javascript' }));
      link.download = 'content.js'; link.click();
    }
    else if ('reset' in d) { localStorage.removeItem('ystu_admin'); location.reload(); }
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    var kind = e.target.dataset.form, f = Object.fromEntries(new FormData(e.target));
    if (kind === 'login') signIn({ role:'student', name:f.name.trim(), email:f.email.trim(), group:f.group.trim() });
    if (kind === 'profile') {
      var u = A.user(); u.name = f.name.trim(); u.group = f.group.trim();
      write(sessionStorage, 'ystu_user', u); write(localStorage, 'ystu_user', u);
      A.state.lang = f.lang; A.store('ystu_lang', f.lang); $('#lang').value = f.lang; A.render(); A.toast(t('saved'));
    }
    if (kind === 'chat' && f.text.trim()) {
      var me = A.user(), all = read(localStorage, 'ystu_chat', {});
      (all[view.subject] = all[view.subject] || []).push({ name:me.name, role:me.role, text:f.text.trim() });
      write(localStorage, 'ystu_chat', all); A.render(); $('[data-form="chat"] input').focus();
    }
    if (kind === 'texts') {
      var i = A.li(); edits.texts = edits.texts || {}; edits.announce = edits.announce || {};
      edits.announce[i] = f.announce.trim();
      ADMIN_TEXTS.forEach(function (k) { if (f[k] !== t(k)) (edits.texts[k] = edits.texts[k] || {})[i] = f[k]; });
      edits.phone = f.phone.trim(); edits.emails = f.emails.split(',').map(function (x) { return x.trim(); }).filter(function (x) { return /^[^\s@"'<>]+@[^\s@"'<>]+$/.test(x); });
      edits.canteen = f.canteen.trim(); persist(); A.render();
    }
    if (kind === 'lesson') {
      f.d = +f.d; edits.schedule = SCHEDULE.concat([f]); persist(); A.render();
    }
  });

  /* мини-гид по учебному общению под разговорником */
  A.after.phrases = function () {
    $('#view .wrap').insertAdjacentHTML('beforeend', '<section class="card guide"><h2>' + esc(t('guide')) + '</h2><ul>' + [1,2,3,4,5].map(function (n) { return '<li>' + esc(t('g' + n)) + '</li>'; }).join('') + '</ul></section>');
  };

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
};
