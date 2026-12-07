(function () {
  var S = window.SITE || {};
  var I = window.I18N;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.add('js');
  var home = !!$('#hero-img');   /* this script also runs on contact.html, which has no prices or photos */

  /* Preview from admin.html: ?draft uses the owner's saved, unpublished edits */
  if (/[?&]draft\b/.test(location.search)) {
    try { var d = JSON.parse(localStorage.getItem('wintercool-draft-6-preview')); if (d) S = Object.assign({}, S, d); } catch (e) { /* ignore */ }
  }
  var UP = S.uploads || {};
  var img = function (src) { return UP[src] || src; };
  var T = function (s) { return I.t(s); };
  I.setZh(S.zh);
  /* while previewing a draft, stay in the draft when moving between the two pages */
  if (/[?&]draft\b/.test(location.search)) $$('a[href^="contact.html"], a[href^="./?back"]').forEach(function (a) {
    a.setAttribute('href', a.getAttribute('href').replace('contact.html', 'contact.html?draft').replace('./?back', './?draft&back'));
  });

  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var digits = function (x) { return String(x || '').replace(/\D/g, ''); };
  var money = function (n) { n = Number(n); return '$' + (n % 1 ? n.toFixed(2) : n); };
  var range = function (a, b) { a = Number(a); b = Number(b); return a === b ? money(a) : money(a) + '–' + money(b); };
  var each = function (v) { return I.lang === 'zh' ? '每台 ' + v : v + ' each'; };
  var unitWord = function (n) { return I.lang === 'zh' ? n + '台' : n + (Number(n) === 1 ? ' unit' : ' units'); };
  var waLink = function (msg) { return 'https://wa.me/' + digits(S.whatsappNumber) + '?text=' + encodeURIComponent(msg); };
  var P = function () { return S.prices || {}; };

  /* Smaller copies of the built-in photos, so phones download less. [small width, full width]
     A photo added in the dashboard is used as it is. If you replace one of these files, replace its -640 copy too. */
  var SMALL = { 'unit-apart': 1200, 'parts-close': 1000, 'mitsubishi': 1200, 'daikin': 896, 'coil-after': 720, 'coil-before': 720, 'coil-foam': 1000, 'coil-rinsed': 1000, 'cover-off': 1000, 'panel': 1000, 'bracket': 720 };
  var SW = { 'coil-after': 480, 'coil-before': 480, 'bracket': 480 };
  var HERO = 'assets/img/hero-unit.webp';   /* the drawn aircon at the top: see-through background, made by docs/aircon-3d/hero-still.js */
  var MID = { 'unit-apart': 800 };   /* a third, middle size */
  var srcset = function (src) {
    if (src === HERO && !UP[src]) return 'assets/img/hero-unit-640.webp 640w, ' + HERO + ' 1200w';
    var k = (/^assets\/img\/work\/([a-z-]+)\.webp$/.exec(src || '') || [])[1];
    if (!k || !SMALL[k] || UP[src]) return '';
    var w = SW[k] || 640;
    var at = function (n) { return 'assets/img/work/' + k + '-' + n + '.webp ' + n + 'w, '; };
    return at(w) + (MID[k] ? at(MID[k]) : '') + src + ' ' + SMALL[k] + 'w';
  };
  var pic = function (src, alt, sizes, more) {
    var set = srcset(src);
    return '<img ' + (set ? 'srcset="' + set + '" sizes="' + sizes + '" ' : '') + 'src="' + esc(img(src)) + '" alt="' + esc(alt) + '"' + (more || '') + ' loading="lazy" decoding="async">';
  };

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
      /* fewer units than the first "and above" price (2 units here): each one costs the 1-unit price. Not listed as its own box */
      var one = s.rows.filter(function (x) { return !x.andUp && Number(x.units) === 1; })[0];
      if (!exact && !tier && one && s.rows.some(function (x) { return x.andUp && Number(x.units) > n; })) exact = { price: Number(one.price) * n };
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
    var list = services(), s = current(), picks = $('#c-service');
    var picked = picks.contains(document.activeElement) ? document.activeElement.getAttribute('data-svc') : null;
    picks.innerHTML = list.map(function (x) {
      return '<button type="button" class="opt" data-svc="' + x.id + '" aria-pressed="' + (x.id === s.id) + '"><b>' + esc(T(x.name)) + '</b><small>' + esc(T(x.sub || '')) + '</small></button>';
    }).join('');
    if (picked !== null) { var again = $('[data-svc="' + picked + '"]', picks); if (again) again.focus({ preventScroll: true }); }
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
    $$('[data-i-alt]').forEach(function (el) { el.setAttribute('alt', T(el.dataset.iAlt)); });
    Object.keys(S.text || {}).forEach(function (k) { var el = document.getElementById('t-' + k); if (el) el.textContent = T(S.text[k]); });
    /* a two-part headline ("Walk in. Feel the chill.") gets its second part on a red block */
    var h1 = $('#t-heroTitle'); if (!h1) return;
    var two = h1.textContent.match(/^(.+?(?:[.!?,](?=\s)|[。！？，]))\s*(.+)$/);
    if (two) h1.innerHTML = '<span>' + esc(two[1]) + '</span> <span class="pop">' + esc(two[2]) + '</span>';
    fitTitle();
  }

  /* English headline: "Walk in." in the widest letters, then "Feel the chill." (on the red block) narrowed until
     both lines end at the same edge. The words stay the same height; only their width changes (50% to 150%). */
  function fitTitle() {
    var h1 = $('#t-heroTitle'), a = h1 && h1.children[0], b = h1 && h1.children[1];
    if (!a || !b || I.lang === 'zh') { if (b) b.style.fontStretch = ''; return; }
    var goal = Math.min(a.getBoundingClientRect().width, h1.clientWidth);
    var lo = 50, hi = 150, mid, i;
    for (i = 0; i < 9; i++) { mid = (lo + hi) / 2; b.style.fontStretch = mid + '%'; if (b.getBoundingClientRect().width > goal) hi = mid; else lo = mid; }
    b.style.fontStretch = lo.toFixed(1) + '%';
  }
  window.addEventListener('resize', function () { clearTimeout(fitTitle.t); fitTitle.t = setTimeout(fitTitle, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);

  /* "1 unit $50" or "3 units and above $30 each" ("Per unit" when the each-price starts at 1) */
  function rowLabel(r) {
    var from = Number(r.units);
    return !r.andUp ? unitWord(from) : from <= 1 ? T('Per unit') : I.lang === 'zh' ? from + '台及以上' : from + ' units and above';
  }
  function tiles(list) {
    return (list || []).map(function (r) {
      var from = Number(r.units);
      return '<li><span class="u">' + esc(rowLabel(r)) + '</span><span class="p">' + money(r.price) + '</span>' + (r.andUp && from > 1 ? '<span class="e">' + esc(T('each')) + '</span>' : '') + '</li>';
    }).join('');
  }

  /* ---------- Taken apart: numbered parts on one photo; picking a part dims the rest ---------- */
  var part = -1;
  function pickPart(i) {
    part = i === part ? -1 : i;
    $$('#apart-hots .hot').forEach(function (el, n) { el.classList.toggle('on', n === part); });
    $$('#apart-parts button').forEach(function (b, n) { b.setAttribute('aria-pressed', String(n === part)); });
  }
  function drawApart() {
    var A = S.apart || {}, list = A.parts || [], show = A.on !== false && !!A.img;
    $('#apart').hidden = !show;
    $$('a[href="#apart"]').forEach(function (a) { a.hidden = !show; });
    if (!show) return;
    var photo = $('#apart-img'), set = srcset(A.img);
    if (set) { if (photo.getAttribute('srcset') !== set) photo.setAttribute('srcset', set); } else photo.removeAttribute('srcset');
    if (photo.getAttribute('src') !== img(A.img)) photo.src = img(A.img);
    photo.alt = T(A.alt || A.title);
    ['title', 'text', 'button'].forEach(function (k) { var el = $('#t-apart' + k.charAt(0).toUpperCase() + k.slice(1)); el.textContent = T(A[k]); });
    $('.apart-hint').hidden = !list.length;
    $('#apart-hots').innerHTML = list.map(function (p, i) {
      var b = (p.box || []).map(Number);
      return b.length !== 4 ? '<span class="hot" hidden></span>' : '<span class="hot" data-part="' + i + '" style="left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + '%;height:' + b[3] + '%"><span class="pin">' + (i + 1) + '</span></span>';
    }).join('');
    $('#apart-parts').innerHTML = list.map(function (p, i) {
      return '<li><button type="button" data-part="' + i + '" aria-pressed="false"><span class="pin" aria-hidden="true">' + (i + 1) + '</span><span><b>' + esc(T(p.name)) + '</b><small>' + esc(T(p.text)) + '</small></span></button></li>';
    }).join('');
    var keep = part; part = -1; if (keep >= 0 && keep < list.length) pickPart(keep);
  }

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
      var ask = { 'quote-contract': 'Hi, I would like a quote for a 1-year servicing contract.',
        'quote-repair': 'Hi, I would like a quote for checking or repair.',
        'quote-install': 'Hi, I would like a quote for a new aircon installation.',
        apart: (S.apart || {}).message }[a.dataset.msg];
      a.href = waLink(T(ask || S.whatsappMessage));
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

    /* how to pay: shown on contact.html, a footer link on both pages */
    var pay = S.pay || {};
    var payOn = !!(pay.on && (pay.uen || pay.paynowNumber || pay.qr));
    $$('[data-pay-link]').forEach(function (a) { a.hidden = !payOn; });
    if ($('#pay')) {
      $('#pay').hidden = !payOn;
      $('#pay-uen').textContent = pay.uen || ''; $('#pay-uen-li').hidden = !pay.uen;
      var pn = digits(pay.paynowNumber).replace(/^(\d{4})(\d{4})$/, '$1 $2');
      $('#pay-num').textContent = pn; $('#pay-num-li').hidden = !pn;
      $('#pay-qr-box').hidden = !pay.qr; if (pay.qr) $('#pay-qr').src = img(pay.qr);
      /* the ways are numbered 1, 2, 3 in the order they are shown */
      $$('.pay-n', $('#pay')).filter(function (n) { return !n.closest('[hidden]'); }).forEach(function (n, i) { n.textContent = i + 1; });
      /* two layouts: "cards" (default) or "compact" (QR beside the numbers, reference chips, tick box). Try one with ?pay=compact or ?pay=cards */
      var asked = (/[?&]pay=(compact|cards)\b/.exec(location.search) || [])[1], kept = '';
      try { if (asked) sessionStorage.setItem('wc-pay', asked); else kept = sessionStorage.getItem('wc-pay') || ''; } catch (e) { /* ignore */ }
      var style = asked || kept || pay.style || 'cards';   /* a ?pay= link keeps its layout while the visitor moves between the two pages */
      $('.pay-a').hidden = style === 'compact'; $('.pay-b').hidden = style !== 'compact';
      $('#pb-uen').textContent = pay.uen || ''; $('#pb-uen-li').hidden = !pay.uen;
      $('#pb-num').textContent = pn; $('#pb-num-li').hidden = !pn;
      $('#pb-qr-box').hidden = !pay.qr;
      if (pay.qr) { $('#pb-qr').src = img(pay.qr); $('#pb-save').href = img(pay.qr); }
      payB();
    }

    /* banner */
    var bt = S.banner && S.banner.on && S.banner.text && sget('wc-banner') !== S.banner.text;
    $('#banner').hidden = !bt; $('#banner-text').textContent = T(S.banner && S.banner.text);
    $('#banner-x').setAttribute('aria-label', T('Close'));

    if (home) renderHome();
    document.title = home
      ? (lang === 'zh' ? 'Winter Cool 冷气服务 | 新加坡冷气保养、化学清洗和维修' : 'Aircon Servicing & Chemical Wash Singapore | Winter Cool')
      : (lang === 'zh' ? '联系 Winter Cool 冷气 | 电话和 WhatsApp' : 'Contact Winter Cool Air-Con, Hillview | Phone and WhatsApp');
  }

  function renderHome() {
    var p = P();
    /* hero */
    var hero = $('#hero-img'), set = srcset(S.heroImg);
    if (set) { if (hero.getAttribute('srcset') !== set) hero.setAttribute('srcset', set); } else hero.removeAttribute('srcset');
    if (hero.getAttribute('src') !== img(S.heroImg)) hero.src = img(S.heroImg);
    hero.alt = T(S.heroAlt || '');
    hero.classList.toggle('is-photo', S.heroImg !== HERO);   /* a photo picked in the dashboard gets rounded corners instead of the shadow */
    var O = p.oneTime || {}, rows = O.rows || [];
    $('#pcard').hidden = !rows.length;
    $('#pc-brands').textContent = T(O.brands);
    /* the cheapest price per unit (the deal) is the big one, whichever row that is; the others follow in a line each */
    var unit = rows.map(function (r) { return r.andUp ? Number(r.price) : Number(r.price) / Number(r.units); });
    var best = unit.indexOf(Math.min.apply(null, unit));
    $('#pc-rows').innerHTML = rows.length ? [rows[best]].concat(rows.filter(function (r, i) { return i !== best; })).map(function (r, i) {
      var from = Number(r.units), each = r.andUp && from > 1;
      /* a longer figure ("$128") is set smaller so it still fits beside its words */
      var fit = !i && money(r.price).length > 3 ? ' style="--fit:' + (3.1 / money(r.price).length).toFixed(2) + '"' : '';
      return '<li' + (i ? '' : ' class="best"' + fit) + '><span class="p">' + money(r.price) + '</span> <span class="side">' + (each ? '<span class="e">' + esc(T('each')) + '</span> ' : '') + '<span class="u">' + esc(rowLabel(r)) + '</span></span></li>';
    }).join('') : '';

    drawApart();

    /* before and after: the side-by-side pair, then the three step photos */
    var C = S.compare || {}, pair = !!(C.before && C.after);
    var steps = S.steps || [];
    $('#wash').hidden = !(steps.length || pair);
    $$('a[href="#wash"]').forEach(function (a) { a.hidden = !(steps.length || pair); });
    $('#ba').hidden = !pair;
    $('#ba').innerHTML = !pair ? '' : '<div class="ba-pair">' + [['before', 'Before', 'Aircon coil before cleaning'], ['after', 'After', 'Aircon coil after cleaning']].map(function (x) {
      return '<figure>' + pic(C[x[0]], T(x[2]), '(min-width: 752px) 357px, 50vw', ' width="720" height="1200"') + '<figcaption class="lbl">' + esc(T(x[1])) + '</figcaption></figure>';
    }).join('') + '</div>' + (C.caption ? '<p>' + esc(T(C.caption)) + '</p>' : '');
    $('#wash-list').innerHTML = steps.map(function (s) {
      return '<li><figure><div class="ph">' + pic(s.img, T(s.alt || s.title || 'Winter Cool job photo'), '(min-width: 720px) 33vw, 100vw') + '</div><figcaption><h3>' + esc(T(s.title)) + '</h3><p>' + esc(T(s.text)) + '</p></figcaption></figure></li>';
    }).join('');

    /* price sheet */
    $('#p-brands').textContent = T(O.brands); $('#p-onetime').innerHTML = tiles(O.rows);
    var cp = String((p.contract || {}).price || '').trim();
    $('#p-contract').textContent = cp ? (isNaN(cp) ? cp : money(cp)) : T('Ask for a quote');
    $('#p-contract-note').textContent = T(p.contract && p.contract.note);
    $('#p-other').innerHTML = tiles(p.other && p.other.rows); $('#p-other-note').textContent = T(p.other && p.other.note);
    (S.services || []).forEach(function (s, i) {
      var d = $('#p-d' + i), n = $('#p-n' + i);
      if (d) d.textContent = T(s.text);
      if (n) n.textContent = T(s.name);
    });
    /* a price row with no prices is left out */
    [['#p-onetime', O.rows], ['#p-chem', (p.chem || {}).rows], ['#p-gas', p.gas], ['#p-other', (p.other || {}).rows]].forEach(function (x) {
      $(x[0]).closest('.srow').hidden = !(x[1] && x[1].length);
    });
    $('#p-chem').innerHTML = tiles(p.chem && p.chem.rows); $('#p-chem-note').textContent = T(p.chem && p.chem.note); $('#p-chem-sep').hidden = !(p.chem && p.chem.note);
    $('#p-chem-time').textContent = T(p.chem && p.chem.time);
    $('#p-gas').innerHTML = (p.gas || []).map(function (g) { return '<li><span class="u">' + esc(g.type) + '</span><span class="p">' + range(g.min, g.max) + '</span></li>'; }).join('');

    /* promotions and photos */
    var promos = (S.promos || []).filter(function (x) { return x.title || x.text; });
    $('#promos').hidden = !promos.length;
    $('#promo-list').innerHTML = promos.map(function (x) {
      return '<li>' + (x.img ? '<img src="' + esc(img(x.img)) + '" alt="' + esc(T(x.title || 'Promotions')) + '" loading="lazy">' : '') + '<div><h3>' + esc(T(x.title)) + '</h3><p>' + esc(T(x.text)) + '</p></div></li>';
    }).join('');
    var shots = S.photos || [];
    $('#work').hidden = !shots.length;
    $$('a[href="#work"]').forEach(function (a) { a.hidden = !shots.length; });
    $('#shots').innerHTML = shots.map(function (x) {
      return '<li><figure>' + pic(x.src, T(x.alt || x.caption || 'Winter Cool job photo'), '(min-width: 720px) 370px, 100vw') + (x.caption ? '<figcaption>' + esc(T(x.caption)) + '</figcaption>' : '') + '</figure></li>';
    }).join('');

    ['name', 'phone', 'date'].forEach(function (k) { fieldError(k, ''); });
    $('#book-form').elements.date.min = today();
    drawCalc();
  }

  /* ---------- Booking form errors: each one sits right under its box ---------- */
  function fieldError(k, message) {
    var f = $('#book-form').elements[k], p = $('#e-' + k);
    p.textContent = message;
    if (message) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', p.id); }
    else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
  }
  /* today on the visitor's own clock, as 2026-01-31 */
  function today() { var d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }

  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }

  /* Highlight the section you are in (menu and desktop nav) */
  if (home && 'IntersectionObserver' in window) {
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
    ['top-stage', 'apart', 'wash', 'prices', 'book', 'work', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* the cold air only moves while the top of the page is on screen */
  if (home && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
    $('#top-stage').classList.toggle('away', !es[es.length - 1].isIntersecting);
  }).observe($('.cool'));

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
  if (home) homeEvents();
  render();

  function homeEvents() {
  ['#apart-parts', '#apart-hots'].forEach(function (box) {
    $(box).addEventListener('click', function (e) {
      var b = e.target.closest('[data-part]'); if (!b) return;
      pickPart(Number(b.getAttribute('data-part')));
      /* picked from the list with the photo mostly off screen: bring the photo back */
      var photo = $('#apart-photo'), r = photo.getBoundingClientRect(), top = Math.max(0, $('.mast').getBoundingClientRect().bottom);
      var dock = $('.dock'), floor = dock.getClientRects().length ? dock.getBoundingClientRect().top : innerHeight;
      if (part >= 0 && Math.min(r.bottom, floor) - Math.max(r.top, top) < r.height * .6) photo.scrollIntoView({ block: 'nearest' });
    });
  });
  /* "Work out my price" in the list picks that service in the calculator */
  $('#prices').addEventListener('click', function (e) {
    var a = e.target.closest('[data-calc]'); if (!a) return;
    e.preventDefault();
    calc.svc = a.getAttribute('data-calc'); calc.qty = null; drawCalc();
    var step = $('#c-qty-wrap'), to = step.hidden ? $('.result') : step, key = $('button:not([aria-disabled="true"])', step) || $('#r-wa');
    key.focus({ preventScroll: true });
    to.scrollIntoView({ block: 'start' });
  });
  $('#c-service').addEventListener('click', function (e) { var b = e.target.closest('[data-svc]'); if (!b) return; calc.svc = b.dataset.svc; calc.qty = null; drawCalc(); });
  $('#c-qty').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
    calc.qty = b.dataset.step ? Number(calc.qty) + Number(b.dataset.step) : b.dataset.qty; drawCalc();
  });

  $('#book-form').addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) fieldError(e.target.name, ''); });
  $('#book-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, name = f.elements.name.value.trim(), phone = f.phone.value.trim(), first = null;
    f.date.min = today();
    /* a half-typed date reads as empty but badInput */
    var oldDate = (f.date.validity && f.date.validity.badInput) || (f.date.value && f.date.value < today());
    [['name', name ? '' : T('Please enter your name.')],
      ['phone', digits(phone).length >= 8 ? '' : T('Please enter a mobile number we can reply to.')],
      ['date', oldDate ? T('Please pick today or a later date.') : '']].forEach(function (x) {
      fieldError(x[0], x[1]);
      if (x[1] && !first) first = f.elements[x[0]];
    });
    if (first) {
      /* show the box and the message under it together */
      first.focus({ preventScroll: true });
      first.closest('label').scrollIntoView({ block: 'center' });
      return;
    }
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

  }

  /* compact "How to pay": the reference the customer picks, and the WhatsApp message that carries it */
  function payB() {
    var wa = $('#pb-wa'); if (!wa) return;
    var pick = $('input[name="pb-ref"]:checked'), kind = pick ? pick.value : 'Invoice number', val = $('#pb-refval').value.trim();
    $('#pb-ref-l').textContent = T(kind);
    var lines = [T('Hi, I have paid by PayNow.')];
    if (val) lines.push(T('Reference') + ' (' + T(kind) + '): ' + val);
    lines.push(T('My payment screenshot is below.'));
    wa.href = waLink(lines.join('\n'));
    wa.hidden = !digits(S.whatsappNumber);
    if ($('#pb-err').textContent) $('#pb-err').textContent = T('Please tick both boxes first, then send.');
    if (val) { $('#pb-ref-err').textContent = ''; $('#pb-refval').setAttribute('aria-invalid', 'false'); }
    else if ($('#pb-ref-err').textContent) $('#pb-ref-err').textContent = T('Please type your payment reference first.');
  }
  if ($('#pb-wa')) {
    $$('input[name="pb-ref"]').forEach(function (r) { r.addEventListener('change', payB); });
    $('#pb-refval').addEventListener('input', payB);
    var ticks = [$('#pb-refok'), $('#pb-proof')];
    ticks.forEach(function (c) {
      c.addEventListener('change', function () {
        this.setAttribute('aria-invalid', 'false');
        if (ticks.every(function (x) { return x.checked; })) $('#pb-err').textContent = '';
      });
    });
    /* like the City AC booking: WhatsApp opens only with a reference typed in and both ticks */
    $('#pb-wa').addEventListener('click', function (e) {
      var ref = $('#pb-refval'), noRef = !ref.value.trim();
      var open = ticks.filter(function (x) { return !x.checked; });
      if (!noRef && !open.length) return;
      e.preventDefault();
      if (noRef) { ref.setAttribute('aria-invalid', 'true'); $('#pb-ref-err').textContent = T('Please type your payment reference first.'); }
      if (open.length) {
        open.forEach(function (x) { x.setAttribute('aria-invalid', 'true'); });
        $('#pb-err').textContent = T('Please tick both boxes first, then send.');
      }
      (noRef ? ref : open[0]).focus();
    });
  }

  /* "Copy" buttons next to the UEN and the mobile number */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var from = $(b.dataset.copy), v = from ? from.textContent.replace(/ /g, '') : '';
      var done = function () { var l = $('span', b); l.textContent = T('Copied'); setTimeout(function () { l.textContent = T('Copy'); }, 1600); };
      var old = function () {
        var t = document.createElement('textarea');
        t.value = v; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
        document.body.removeChild(t);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(done, old); else old();
    });
  });
})();
