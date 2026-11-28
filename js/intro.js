/* The 5-second chemical wash intro: a short video that opens into the page.
   Shows every time the page is opened and waits for the visitor: a swipe, scroll or tap plays it,
   so nobody misses the start. A second swipe or tap, Skip or Esc closes it.
   The whole video is downloaded while the visitor looks at the first picture, so it doesn't stop half way.
   If a phone won't start it from a swipe (iPhone Low Power Mode can do this), the button asks for a tap.
   Only if a tap can't play it either does the softer, less smooth moving picture show instead.
   Words and on/off: "intro" in js/config.js. Files: assets/intro/ (made by docs/aircon-3d/intro-video.js). */
(function () {
  var el = document.getElementById('intro');
  if (!el) return;
  var S = window.SITE || {}, I = window.I18N, cfg = S.intro || {}, root = document.documentElement;
  if (cfg.on === false || !I) { el.parentNode.removeChild(el); return; }

  var video = document.getElementById('intro-video'), cap = document.getElementById('intro-cap'), bar = document.getElementById('intro-bar');
  var go = document.getElementById('intro-go'), skip = document.getElementById('intro-skip');
  var FROM = [0, .8, 1.7, 3.35, 4.2];   // second of the video where each caption starts
  var CHILL = 4.5, OPEN = 4.93;          // cold air fills the screen, then the page opens
  var over = false, raf = 0, wait = 0, cap0 = -1, hushed = [], picture = null, began = 0, backing = false;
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
    var at = picture ? (performance.now() - began) / 1000 : video.currentTime;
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
      if (picture) URL.revokeObjectURL(picture.src);
      if (held) URL.revokeObjectURL(held);
    }, 700);
  }

  /* The video was refused or cannot be read: show the same five seconds as an animated picture,
     which battery savers leave alone. Fetched fresh into memory so it always starts at the beginning. */
  function backup() {
    if (over || backing) return;
    backing = true;
    video.pause();
    patience(PATIENCE);
    fetch('assets/intro/wash.webp')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) {
        if (over) return;
        var img = new Image();
        img.alt = ''; img.width = 405; img.height = 540;
        img.onload = function () {
          if (over) return;
          picture = img;
          video.parentNode.replaceChild(img, video);
          began = performance.now();
          run(8000);
        };
        img.onerror = done;
        img.src = URL.createObjectURL(b);
      })
      .catch(done);
  }

  /* the visitor's first swipe, scroll or tap (tapped: a tap, click or key press) */
  function play(tapped) {
    if (over || playing) return;
    playing = true; started = performance.now();
    el.classList.add('playing');
    go.disabled = true;
    el.focus({ preventScroll: true });
    patience(PATIENCE);
    if (!video.src) video.src = FILE;      // swiped before the download finished
    if (video.error) return backup();
    var p = video.play();
    if (p && p.then) p.then(function () { if (!backing) run(8000); }, function (err) {
      if (over) return;
      if (!tapped && err && err.name === 'NotAllowedError') askTap(); else backup();
    });
  }
  /* the phone wants a real tap before it plays video: ask for one, the real video is far smoother */
  function askTap() {
    playing = false;
    clearTimeout(wait); cancelAnimationFrame(raf);
    el.classList.remove('playing');
    go.disabled = false;
    el.classList.add('tap');
    goWords.textContent = t('Tap to play');
  }
  /* a swipe or tap: the first one plays, the next one closes */
  function act(tapped) {
    if (!playing) play(tapped);
    else if (performance.now() - started > 350) done();
  }
  function key(e) {
    if (e.key === 'Escape') return done();
    if (e.altKey || e.ctrlKey || e.metaKey || e.target === skip) return;
    if (['ArrowDown', 'PageDown', 'Enter', ' '].indexOf(e.key) < 0) return;
    e.preventDefault();
    if (!e.repeat) act(true);
  }

  el.addEventListener('click', function (e) { if (skip.contains(e.target)) done(); else act(true); });
  el.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    /* one trackpad flick sends many events: only a scroll after a pause counts as the next one */
    var isNew = e.timeStamp - wheelAt > 220;
    wheelAt = e.timeStamp;
    if (isNew) act(false);
  }, { passive: true });
  /* swipes count when the finger lifts: iPhones only let video start from there */
  el.addEventListener('touchstart', function (e) { touchY = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  el.addEventListener('touchend', function (e) {
    if (touchY === null || skip.contains(e.target)) return;
    var moved = Math.abs(e.changedTouches[0].clientY - touchY);
    touchY = null;
    if (moved < 10) return;          // a tap: the click that follows handles it
    if (e.cancelable) e.preventDefault();
    act(false);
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
      })
      .catch(function () { if (!over && !video.src) video.src = FILE; });
  }
  video.muted = true;
  video.poster = 'assets/intro/poster.webp';
  caption(0);
  if (document.hidden) document.addEventListener('visibilitychange', function shown() { if (!document.hidden) { document.removeEventListener('visibilitychange', shown); ready(); } });
  else ready();
})();
