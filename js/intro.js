/* The 5-second chemical wash intro: a short video that opens into the page.
   Shows every time the page is opened and waits for the visitor: one swipe (or scroll, or tap) plays it,
   so nobody misses the start. A second swipe or tap, Skip or Esc closes it.
   The whole video is downloaded while the visitor looks at the first picture, so it doesn't stop half way.
   Some phones refuse to start video from a swipe (iPhone Low Power Mode, some in-app browsers). On those the
   same film is drawn frame by frame (assets/intro/frames.bin), which needs no permission, so a swipe is still enough.
   Words and on/off: "intro" in js/config.js. Files: assets/intro/ (made by docs/aircon-3d/intro-video.js). */
(function () {
  var el = document.getElementById('intro');
  if (!el) return;
  var S = window.SITE || {}, I = window.I18N, cfg = S.intro || {}, root = document.documentElement;
  /* coming back from the contact page (?back) goes straight to the page; opening or reloading it shows the intro */
  var back = /[?&]back\b/.test(location.search);
  var direct = /^#(contact|pay)$/.test(location.hash);   /* a link to the contact or payment part goes straight there */
  if (back) { try { history.replaceState(null, '', location.href.replace(/([?&])back\b&?/, '$1').replace(/[?&](?=#|$)/, '')); } catch (e) { /* ignore */ } }
  if (cfg.on === false || !I || back || direct) { el.parentNode.removeChild(el); return; }

  var video = document.getElementById('intro-video'), cap = document.getElementById('intro-cap'), bar = document.getElementById('intro-bar');
  var go = document.getElementById('intro-go'), skip = document.getElementById('intro-skip'), chat = el.querySelector('.intro-wa');
  /* taps on the WhatsApp button open WhatsApp; they don't play or close the intro */
  var onChat = function (n) { return !!chat && chat.contains(n); };
  var FROM = [0, .8, 1.7, 3.35, 4.2];   // second of the video where each caption starts
  var CHILL = 4.5, OPEN = 4.93;          // cold air fills the screen, then the page opens
  var over = false, raf = 0, wait = 0, cap0 = -1, hushed = [], film = null, began = 0, backing = false, loading = null;
  var playing = false, started = 0, touchY = null, wheelAt = -1e9, held = '';
  var FILE = 'assets/intro/wash.mp4';
  var PATIENCE = 12000;                  // longest wait for a weak signal before the page opens anyway
  I.setZh(S.zh);
  var t = function (s) { return I.t(s || ''); };
  var words = cfg.captions || [];

  el.setAttribute('aria-label', t('Chemical wash animation'));
  skip.textContent = t('Skip');
  var finger = !window.matchMedia || matchMedia('(pointer: coarse)').matches;
  var goWords = document.getElementById('intro-go-words');
  goWords.textContent = t(finger ? 'Swipe up to wash it' : 'Scroll to wash it');
  document.getElementById('intro-note').textContent = t(cfg.note);
  root.classList.add('intro-on');
  el.hidden = false;
  el.focus({ preventScroll: true });

  /* keyboard and screen readers stay in the intro while it is up */
  document.addEventListener('DOMContentLoaded', function () {
    if (over) return;
    Array.prototype.forEach.call(document.body.children, function (c) { if (c !== el && c.tagName !== 'SCRIPT' && !c.inert) { c.inert = true; hushed.push(c); } });
  });

  function caption(at) {
    var i = 0; while (i < FROM.length - 1 && at >= FROM[i + 1]) i++;
    if (i === cap0) return;
    cap0 = i; cap.textContent = t(words[i]);
    cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
  }
  function tick() {
    if (over) return;
    var at = film ? (performance.now() - began) / 1000 : video.currentTime;
    if (film) film.draw(at);
    caption(at);
    bar.style.transform = 'scaleX(' + Math.min(1, at / OPEN).toFixed(3) + ')';
    if (at >= CHILL) el.classList.add('chill');
    if (at >= OPEN) return done();
    raf = requestAnimationFrame(tick);
  }
  function run(ms) { patience(ms); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  /* never hold a visitor on a stuck screen */
  function patience(ms) { clearTimeout(wait); wait = setTimeout(done, ms); }

  function done() {
    if (over) return;
    over = true;
    clearTimeout(wait); cancelAnimationFrame(raf);
    video.pause();
    hushed.forEach(function (c) { c.inert = false; });
    if (el.contains(document.activeElement)) document.activeElement.blur();
    window.removeEventListener('keydown', key);
    root.classList.remove('intro-on');   // lets the headline and price card rise in
    el.classList.add('out');
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      if (film) film.drop();
      if (held) URL.revokeObjectURL(held);
    }, 700);
  }

  /* frames.bin: number of frames, each frame's size, then the pictures one after another */
  function frames() {
    return loading || (loading = fetch('assets/intro/frames.bin')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (buf) {
        var head = new DataView(buf), n = head.getUint32(0, true), at = 4 + 4 * n, list = [], i, size;
        for (i = 0; i < n; i++) { size = head.getUint32(4 + 4 * i, true); list.push(new Blob([new Uint8Array(buf, at, size)], { type: 'image/webp' })); at += size; }
        return list;
      }));
  }
  function decode(blob) {
    if (window.createImageBitmap) return createImageBitmap(blob);
    return new Promise(function (yes, no) {
      var img = new Image(), url = URL.createObjectURL(blob);
      img.onload = function () { URL.revokeObjectURL(url); yes(img); };
      img.onerror = no;
      img.src = url;
    });
  }
  /* draws the frames on a canvas, unpacking only the next half second so the phone's memory stays low */
  function projector(list) {
    var canvas = document.createElement('canvas'), g, got = {}, asked = {}, shown = -1, AHEAD = 15;
    canvas.width = 540; canvas.height = 720; canvas.setAttribute('aria-hidden', 'true');
    g = canvas.getContext('2d');
    function need(i) {
      if (i >= list.length) return Promise.resolve();
      return asked[i] || (asked[i] = decode(list[i]).then(function (b) { if (i < shown || over) { if (b.close) b.close(); } else got[i] = b; }));
    }
    function draw(at) {
      var want = Math.min(list.length - 1, Math.floor(at * 30)), i, k;
      for (i = want; i < want + AHEAD; i++) need(i).catch(function () {});
      for (i = want; i > shown && !got[i]; i--) { /* the newest unpacked frame that is due */ }
      if (i > shown) {
        shown = i; g.drawImage(got[i], 0, 0, 540, 720);
        for (k in got) if (+k < shown) { if (got[k].close) got[k].close(); delete got[k]; }
      }
    }
    return {
      canvas: canvas, draw: draw,
      first: function () { var a = [], i; for (i = 0; i < AHEAD; i++) a.push(need(i)); return Promise.all(a); },
      drop: function () { for (var k in got) if (got[k].close) got[k].close(); got = {}; }
    };
  }
  /* The video was refused or cannot be read: show the same five seconds from the frames */
  function backup() {
    if (over || backing) return;
    backing = true;
    video.pause();
    patience(PATIENCE);
    el.classList.add('loading');
    goWords.textContent = t('Loading…');
    frames().then(function (list) {
      if (over) return;
      var p = projector(list);
      return p.first().then(function () {
        if (over) return;
        film = p;
        video.parentNode.replaceChild(p.canvas, video);
        el.classList.remove('loading');
        began = performance.now();
        film.draw(0);
        run(8000);
      });
    }).catch(done);
  }

  /* the visitor's first swipe, scroll or tap */
  function play() {
    if (over || playing) return;
    playing = true; started = performance.now();
    el.classList.add('playing');
    go.disabled = true;
    el.focus({ preventScroll: true });
    patience(PATIENCE);
    if (!video.src) video.src = FILE;      // swiped before the download finished
    if (video.error) return backup();
    var p = video.play();
    if (p && p.then) p.then(function () { if (!backing) run(8000); }, function () { if (!over) backup(); });
  }
  /* a swipe or tap: the first one plays, the next one closes */
  function act() {
    if (!playing) play();
    else if (performance.now() - started > 350) done();
  }
  function key(e) {
    if (e.key === 'Escape') return done();
    if (e.altKey || e.ctrlKey || e.metaKey || e.target === skip || onChat(e.target)) return;
    if (['ArrowDown', 'PageDown', 'Enter', ' '].indexOf(e.key) < 0) return;
    e.preventDefault();
    if (!e.repeat) act();
  }

  el.addEventListener('click', function (e) { if (onChat(e.target)) return; if (skip.contains(e.target)) done(); else act(); });
  el.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    /* one trackpad flick sends many events: only a scroll after a pause counts as the next one */
    var isNew = e.timeStamp - wheelAt > 220;
    wheelAt = e.timeStamp;
    if (isNew) act();
  }, { passive: true });
  /* swipes count when the finger lifts: iPhones only let video start from there */
  el.addEventListener('touchstart', function (e) { touchY = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  el.addEventListener('touchend', function (e) {
    if (touchY === null || skip.contains(e.target) || onChat(e.target)) return;
    var moved = Math.abs(e.changedTouches[0].clientY - touchY);
    touchY = null;
    if (moved < 10) return;          // a tap: the click that follows handles it
    if (e.cancelable) e.preventDefault();
    act();
  });
  window.addEventListener('keydown', key);
  video.addEventListener('playing', function () { if (playing && !backing) run(8000); });
  video.addEventListener('waiting', function () { if (playing && !backing) patience(PATIENCE); });
  video.addEventListener('ended', function () { if (playing) done(); });
  video.addEventListener('error', function () {
    if (playing) backup();
    else if (held && video.src === held) video.src = FILE;
  });

  /* while waiting: fetch the whole video (about 600 KB) so playing it needs no more network */
  function ready() {
    if (over || playing) return;
    fetch(FILE)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) {
        if (over || playing || video.src) return;
        held = URL.createObjectURL(new Blob([b], { type: 'video/mp4' }));
        video.src = held;
        video.load();
        rehearse();
      })
      .catch(function () { if (!over && !video.src) video.src = FILE; });
  }
  /* Try the video silently while the visitor is still on the first picture. A phone that refuses (battery saver)
     will refuse the swipe too, so fetch the frames now and the swipe plays them without a wait. */
  function rehearse() {
    var p = video.play();
    if (p && p.then) p.then(function () { if (!playing && !over) { video.pause(); video.currentTime = 0; } },
      function (err) { if (!over && err && err.name === 'NotAllowedError') frames().catch(function () { loading = null; }); });
  }
  video.muted = true;
  video.poster = 'assets/intro/poster.webp';
  caption(0);
  if (document.hidden) document.addEventListener('visibilitychange', function shown() { if (!document.hidden) { document.removeEventListener('visibilitychange', shown); ready(); } });
  else ready();
})();
