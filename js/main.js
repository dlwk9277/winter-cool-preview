(function () {
  var S = window.SITE || {};
  var I = window.I18N;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.add('js');

  /* Preview from admin.html: ?draft uses the owner's saved, unpublished edits */
  if (/[?&]draft\b/.test(location.search)) {
    try { var d = JSON.parse(localStorage.getItem('wintercool-draft-4')); if (d) S = Object.assign({}, S, d); } catch (e) { /* ignore */ }
  }
  var UP = S.uploads || {};
  var img = function (src) { return UP[src] || src; };
  var T = function (s) { return I.t(s); };
  I.setZh(S.zh);

  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var digits = function (x) { return String(x || '').replace(/\D/g, ''); };
  var money = function (n) { n = Number(n); return '$' + (n % 1 ? n.toFixed(2) : n); };
  var range = function (a, b) { a = Number(a); b = Number(b); return a === b ? money(a) : money(a) + '–' + money(b); };
  var each = function (v) { return I.lang === 'zh' ? '每台 ' + v : v + ' each'; };
  var unitWord = function (n) { return I.lang === 'zh' ? n + '台' : n + (Number(n) === 1 ? ' unit' : ' units'); };
  var waLink = function (msg) { return 'https://wa.me/' + digits(S.whatsappNumber) + '?text=' + encodeURIComponent(msg); };
  var P = function () { return S.prices || {}; };

  /* ---------- Calculator: only the owner's prices. An exact row is a total; an "and above" row is a price for each unit ---------- */
  var calc = { svc: 'oneTime', qty: null }, MAX = 20;
  function services() {
    var p = P(), list = [];
    if (p.oneTime && p.oneTime.rows.length) list.push({ id: 'oneTime', name: 'Normal servicing', sub: p.oneTime.brands, rows: p.oneTime.rows });
    if (p.chem && p.chem.rows.length) list.push({ id: 'chem', name: 'Chemical wash', sub: p.chem.time, rows: p.chem.rows, note: p.chem.note });
    if (p.gas && p.gas.length) list.push({ id: 'gas', name: 'Gas top-up', sub: p.gas.map(function (g) { return g.type; }).join(', '), gas: p.gas });
    if (p.other && p.other.rows.length) list.push({ id: 'other', name: 'Other brands and models', sub: 'Servicing, one-time', rows: p.other.rows, note: p.other.note });
    list.push({ id: 'contract', name: 'Servicing contract', sub: '1 year, 4 services', note: p.contract && p.contract.note });
    list.push({ id: 'quote', name: 'Installation or repair', sub: 'Contact us for a quote' });
    return list;
  }
  function current() { var l = services(); return l.filter(function (s) { return s.id === calc.svc; })[0] || l[0]; }
  function result() {
    var s = current(), r = { svc: T(s.name), qty: '', price: '', note: '' };
    if (s.rows) {
      var n = Number(calc.qty) || 1;
      var exact = s.rows.filter(function (x) { return !x.andUp && Number(x.units) === n; })[0];
      var tier = s.rows.filter(function (x) { return x.andUp && Number(x.units) <= n; }).sort(function (a, b) { return b.units - a.units; })[0];
      var extra = s.id === 'chem' ? T(s.sub) : '';
      r.qty = unitWord(n);
      if (exact || tier) {
        r.price = money(exact ? exact.price : Number(tier.price) * n);
        var per = n < 2 ? '' : each(money(exact ? Number(exact.price) / n : tier.price));
        r.note = [per, extra, T(s.note || '')].filter(Boolean).join(' · ');
      } else { r.price = T('Ask for a quote'); r.note = T('Ask us for the price for this number of units.'); }
    } else if (s.gas) {
      var g = s.gas.filter(function (x) { return x.type === calc.qty; })[0] || s.gas[0];
      r.qty = g.type; r.price = range(g.min, g.max); r.note = T('Final price depends on how much gas your unit needs.');
    } else if (s.id === 'contract') {
      var cp = String((P().contract || {}).price || '').trim();
      r.price = cp ? (isNaN(cp) ? cp : money(cp)) : T('Ask for a quote'); r.note = T(s.note || '');
    } else { r.price = T('Ask for a quote'); r.note = T('Tell us what you need and we reply with a price.'); }
    return r;
  }
  function drawCalc() {
    var list = services(), s = current();
    $('#c-service').innerHTML = list.map(function (x) {
      return '<button type="button" class="opt" data-svc="' + x.id + '" aria-pressed="' + (x.id === s.id) + '"><b>' + esc(T(x.name)) + '</b><small>' + esc(T(x.sub || '')) + '</small></button>';
    }).join('');
    var q = $('#c-qty'), held = q.contains(document.activeElement) ? document.activeElement.getAttribute('data-step') || document.activeElement.getAttribute('data-qty') : null;
    var gas = s.gas ? s.gas.map(function (g) { return g.type; }) : null;
    if (gas && gas.indexOf(calc.qty) < 0) calc.qty = gas[0];
    if (s.rows) calc.qty = Math.min(MAX, Math.max(1, Number(calc.qty) || 1));
    $('#c-qty-wrap').hidden = !(s.rows || gas);
    $('#c-qty-label').textContent = T(gas ? 'Which gas?' : 'How many units?');
    q.className = gas ? 'seg' : 'step';
    var step = function (d, sign, label, off) { return '<button type="button" data-step="' + d + '" aria-label="' + esc(T(label)) + '" aria-disabled="' + off + '">' + sign + '</button>'; };
    q.innerHTML = gas ? gas.map(function (g) { return '<button type="button" data-qty="' + esc(g) + '" aria-pressed="' + (g === calc.qty) + '">' + esc(g) + '</button>'; }).join('')
      : s.rows ? step(-1, '−', 'Remove a unit', calc.qty <= 1) + '<output>' + esc(unitWord(calc.qty)) + '</output>' + step(1, '+', 'Add a unit', calc.qty >= MAX) : '';
    if (held !== null) { var back = $$('button', q).filter(function (b) { return (b.getAttribute('data-step') || b.getAttribute('data-qty')) === held; })[0]; if (back) back.focus({ preventScroll: true }); }
    var r = result(), el = $('#r-price');
    $('#r-label').textContent = r.svc + (r.qty ? (I.lang === 'zh' ? '，' : ', ') + r.qty : '');
    if (el.textContent !== r.price) { el.classList.add('tick'); el.textContent = r.price; void el.offsetWidth; el.classList.remove('tick'); }
    $('#r-note').textContent = r.note; $('#r-note').hidden = !r.note;
    $('#r-wa').href = waLink([T(S.whatsappMessage), T('Service') + ': ' + r.svc + (r.qty ? ', ' + r.qty : ''), T('Price on website') + ': ' + r.price].join('\n'));
    $('#r-wa').hidden = !digits(S.whatsappNumber);
  }

  /* ---------- Page text ---------- */
  function fillText() {
    $$('[data-i]').forEach(function (el) {
      if (!el.dataset.en) el.dataset.en = el.textContent;
      el.textContent = T(el.dataset.en);
    });
    $$('[data-i-aria]').forEach(function (el) { el.setAttribute('aria-label', T(el.dataset.iAria)); });
    Object.keys(S.text || {}).forEach(function (k) { var el = document.getElementById('t-' + k); if (el) el.textContent = T(S.text[k]); });
    /* a two-part headline ("Price first. Then cold air.") gets its second part on a red block */
    var h1 = $('#t-heroTitle'), two = h1.textContent.match(/^(.+?(?:[.!?,](?=\s)|[。！？，]))\s*(.+)$/);
    if (two) h1.innerHTML = '<span>' + esc(two[1]) + '</span> <span class="pop">' + esc(two[2]) + '</span>';
  }

  /* "1 unit $50" or "3 units and above $30 each" ("Per unit" when the each-price starts at 1) */
  function tiles(list) {
    return (list || []).map(function (r) {
      var from = Number(r.units), label = !r.andUp ? unitWord(from) : from <= 1 ? T('Per unit') : I.lang === 'zh' ? from + '台及以上' : from + ' units and above';
      return '<li><span class="u">' + esc(label) + '</span><span class="p">' + money(r.price) + '</span>' + (r.andUp && from > 1 ? '<span class="e">' + esc(T('each')) + '</span>' : '') + '</li>';
    }).join('');
  }

  var GAUGE = '<svg class="big-ic" aria-hidden="true"><use href="#i-gauge"/></svg>';

  function render() {
    var p = P(), lang = I.lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-SG' : 'en';
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); });
    fillText();

    /* one number for every call and WhatsApp button */
    var call = 'tel:+' + digits(S.phoneIntl);
    $$('[data-call]').forEach(function (a) { a.href = call; });
    $$('[data-phone]').forEach(function (el) { el.textContent = S.phoneDisplay; });
    var waShown = digits(S.whatsappNumber).replace(/^65(\d{4})(\d{4})$/, '+65 $1 $2');
    $$('[data-wa-number]').forEach(function (el) { el.textContent = waShown; });
    $('#c-wa-li').hidden = !waShown;
    $$('[data-wa]').forEach(function (a) {
      var m = a.dataset.msg === 'quote-contract' ? 'Hi, I would like a quote for a 1-year servicing contract.'
        : a.dataset.msg === 'quote-other' ? 'Hi, I would like a quote for installation, checking or repair.'
        : S.whatsappMessage;
      a.href = waLink(T(m));
      a.hidden = !digits(S.whatsappNumber);
    });
    $('#c-address').textContent = S.address; $('#f-address').textContent = S.address;
    $('#c-area').textContent = T(S.areaText); $('#c-area').closest('li').hidden = !S.areaText;
    $('#c-hours-li').hidden = !(S.hoursOn && S.hoursText); $('#c-hours').textContent = T(S.hoursText);
    var map = $('#map'), src = 'https://www.google.com/maps?q=' + encodeURIComponent(S.mapQuery || S.address) + '&z=15&output=embed';
    $('#maplink').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(S.mapQuery || S.address);
    if (map.getAttribute('src') !== src) map.src = src;
    map.title = lang === 'zh' ? '地图：' + S.address : 'Map: ' + S.address;
    $('#year').textContent = new Date().getFullYear();

    /* banner */
    var bt = S.banner && S.banner.on && S.banner.text && sget('wc-banner') !== S.banner.text;
    $('#banner').hidden = !bt; $('#banner-text').textContent = T(S.banner && S.banner.text);
    $('#banner-x').setAttribute('aria-label', T('Close'));

    /* hero */
    $('#hero-img').src = img(S.heroImg); $('#hero-img').alt = T(S.heroAlt || '');
    var O = p.oneTime || {};
    $('#pcard').hidden = !(O.rows && O.rows.length);
    $('#pc-brands').textContent = T(O.brands);
    $('#pc-rows').innerHTML = tiles(O.rows);
    /* the hand-drawn circle goes on the cheapest price per unit (the deal), whichever row that is */
    var unit = (O.rows || []).map(function (r) { return r.andUp ? Number(r.price) : Number(r.price) / Number(r.units); });
    var best = $$('#pc-rows li .p')[unit.indexOf(Math.min.apply(null, unit))];
    if (best) best.insertAdjacentHTML('beforeend', '<svg class="ring" viewBox="0 0 120 80" preserveAspectRatio="none" aria-hidden="true"><path d="M64 9C33 6 8 18 7 39c-1 21 27 33 58 31 30-2 50-15 48-34C111 17 89 7 57 10" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" pathLength="1"/></svg>');

    /* services mosaic */
    $('#svc-list').innerHTML = (S.services || []).map(function (s) {
      var pic = s.img ? '<img src="' + esc(img(s.img)) + '" alt="' + esc(T(s.alt || '')) + '" loading="lazy">' : GAUGE;
      return '<li class="rv' + (s.img ? '' : ' noimg') + '">' + pic + '<div class="t"><h3>' + esc(T(s.name)) + '</h3><p>' + esc(T(s.text)) + '</p></div></li>';
    }).join('');

    /* before and after: the side-by-side pair, then the three step photos */
    var C = S.compare || {}, pair = !!(C.before && C.after);
    var steps = S.steps || [];
    $('#wash').hidden = !(steps.length || pair);
    $$('a[href="#wash"]').forEach(function (a) { a.hidden = !(steps.length || pair); });
    $('#ba').hidden = !pair;
    $('#ba').innerHTML = !pair ? '' : '<div class="ba-pair">' + [['before', 'Before', 'Aircon coil before cleaning'], ['after', 'After', 'Aircon coil after cleaning']].map(function (x) {
      return '<figure><img src="' + esc(img(C[x[0]])) + '" width="720" height="1200" alt="' + esc(T(x[2])) + '" loading="lazy"><figcaption class="lbl">' + esc(T(x[1])) + '</figcaption></figure>';
    }).join('') + '</div>' + (C.caption ? '<p>' + esc(T(C.caption)) + '</p>' : '');
    $('#wash-list').innerHTML = steps.map(function (s) {
      return '<li class="rv"><figure><div class="ph"><img src="' + esc(img(s.img)) + '" alt="" loading="lazy"></div><figcaption><h3>' + esc(T(s.title)) + '</h3><p>' + esc(T(s.text)) + '</p></figcaption></figure></li>';
    }).join('');

    /* chemical wash animation (js/wash.js): words, price and WhatsApp link follow the settings */
    if (window.WashStory) {
      var story = S.washStory || {}, cw = ((p.chem || {}).rows || [])[0];
      window.WashStory.render({ story: S.washStory, t: T, photos: steps.length || pair,
        price: cw && Number(cw.units) === 1 ? (cw.andUp ? (lang === 'zh' ? '每台 ' + money(cw.price) : money(cw.price) + ' per unit') : unitWord(1) + (lang === 'zh' ? ' ' : ': ') + money(cw.price)) : '',
        link: digits(S.whatsappNumber) ? waLink(T(story.message)) : '' });
    }

    /* price sheet */
    $('#p-brands').textContent = T(O.brands); $('#p-onetime').innerHTML = tiles(O.rows);
    var cp = String((p.contract || {}).price || '').trim();
    $('#p-contract').textContent = cp ? (isNaN(cp) ? cp : money(cp)) : T('Ask for a quote');
    $('#p-contract-note').textContent = T(p.contract && p.contract.note);
    $('#p-other').innerHTML = tiles(p.other && p.other.rows); $('#p-other-note').textContent = T(p.other && p.other.note);
    $('#p-chem').innerHTML = tiles(p.chem && p.chem.rows); $('#p-chem-note').textContent = T(p.chem && p.chem.note);
    $('#p-chem-time').textContent = T(p.chem && p.chem.time);
    $('#p-gas').innerHTML = (p.gas || []).map(function (g) { return '<li><span class="u">' + esc(g.type) + '</span><span class="p">' + range(g.min, g.max) + '</span></li>'; }).join('');
    $('#p-quote-note').textContent = T(p.quoteNote);

    /* promotions and photos */
    var promos = (S.promos || []).filter(function (x) { return x.title || x.text; });
    $('#promos').hidden = !promos.length;
    $('#promo-list').innerHTML = promos.map(function (x) {
      return '<li>' + (x.img ? '<img src="' + esc(img(x.img)) + '" alt="" loading="lazy">' : '') + '<div><h3>' + esc(T(x.title)) + '</h3><p>' + esc(T(x.text)) + '</p></div></li>';
    }).join('');
    var shots = S.photos || [];
    $('#work').hidden = !shots.length;
    $$('a[href="#work"]').forEach(function (a) { a.hidden = !shots.length; });
    $('#shots').innerHTML = shots.map(function (x) {
      return '<li class="rv"><figure><img src="' + esc(img(x.src)) + '" alt="" loading="lazy">' + (x.caption ? '<figcaption>' + esc(T(x.caption)) + '</figcaption>' : '') + '</figure></li>';
    }).join('');

    $('#q-err').textContent = '';
    drawCalc();
    document.title = lang === 'zh' ? 'Winter Cool 冷气服务 | 新加坡冷气保养、化学清洗和维修' : 'Winter Cool Air-Con Service | Aircon servicing, chemical wash and repair in Singapore';
    reveal();
    drawn = true;
  }

  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Motion: reveal once, transform and opacity only ---------- */
  var drawn = false; /* after the first draw (language switch) show new items at once, no second fade */
  var io = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches
    ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function reveal() {
    $$('.rv:not(.in)').forEach(function (el, i) {
      if (!io || drawn) { el.style.transition = drawn ? 'none' : ''; el.classList.add('in'); return; }
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      if (el.tagName === 'LI') el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
      io.observe(el);
    });
  }

  /* Highlight the section you are in (menu and desktop nav) */
  if ('IntersectionObserver' in window) {
    var links = $$('.menu-nav a, .nav a');
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('on', on);
          if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top-stage', 'services', 'how', 'wash', 'prices', 'book', 'work', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Three-line menu: a modal dialog, so Esc, focus and the page behind are handled by the browser ---------- */
  var menu = $('#menu'), opener = $('#menu-open');
  opener.addEventListener('click', function () { menu.showModal(); opener.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', function () { opener.setAttribute('aria-expanded', 'false'); });
  $('#menu-close').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.close(); });
  var wide = matchMedia('(min-width: 1180px)');
  if (wide.addEventListener) wide.addEventListener('change', function () { if (wide.matches && menu.open) menu.close(); });

  /* ---------- Events ---------- */
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.lang === I.lang) return; I.set(b.dataset.lang); render(); }); });
  $('#banner-x').addEventListener('click', function () { try { sessionStorage.setItem('wc-banner', S.banner.text); } catch (e) { /* ignore */ } $('#banner').hidden = true; });
  $('#c-service').addEventListener('click', function (e) { var b = e.target.closest('[data-svc]'); if (!b) return; calc.svc = b.dataset.svc; calc.qty = null; drawCalc(); });
  $('#c-qty').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
    calc.qty = b.dataset.step ? Number(calc.qty) + Number(b.dataset.step) : b.dataset.qty; drawCalc();
  });

  $('#book-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, err = $('#q-err'), name = f.name.value.trim(), phone = f.phone.value.trim();
    f.name.removeAttribute('aria-invalid'); f.phone.removeAttribute('aria-invalid');
    if (!name) { f.name.setAttribute('aria-invalid', 'true'); err.textContent = T('Please enter your name.'); f.name.focus(); return; }
    if (digits(phone).length < 8) { f.phone.setAttribute('aria-invalid', 'true'); err.textContent = T('Please enter a mobile number we can reply to.'); f.phone.focus(); return; }
    err.textContent = '';
    var r = result();
    var lines = [T(S.whatsappMessage),
      T('Service') + ': ' + r.svc + (r.qty ? ', ' + r.qty : ''),
      T('Price on website') + ': ' + r.price,
      T('Your name') + ': ' + name, T('Mobile number') + ': ' + phone];
    if (f.address.value.trim()) lines.push(T('Address or area') + ': ' + f.address.value.trim());
    if (f.date.value) lines.push(T('Preferred date') + ': ' + f.date.value);
    if (f.note.value.trim()) lines.push(f.note.value.trim());
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  });

  render();
})();
