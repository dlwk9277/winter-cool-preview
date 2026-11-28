/* The 5-second chemical wash intro: a short video that opens into the page.
   Plays once per visit. Any tap, scroll or Esc skips it. Not shown for "reduce motion", data saver,
   links to a section (#prices) or the dashboard preview. Add ?intro to a link to watch it again.
   Words and on/off: "intro" in js/config.js. Video: assets/intro/ (made by docs/aircon-3d/intro-video.js). */
(function () {
  var el = document.getElementById('intro');
  if (!el) return;
  var S = window.SITE || {}, I = window.I18N, cfg = S.intro || {}, root = document.documentElement;
  var force = /[?&]intro\b/.test(location.search), seen = false;
  try { seen = !!sessionStorage.getItem('wc-intro'); } catch (e) { /* private window: play it */ }
  var wanted = cfg.on !== false && I && (force || (!seen && !location.hash && !/[?&]draft\b/.test(location.search)));
  var still = !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  if (!wanted || still) { el.parentNode.removeChild(el); return; }

  var video = document.getElementById('intro-video'), cap = document.getElementById('intro-cap'), bar = document.getElementById('intro-bar');
  var FROM = [0, .8, 1.7, 3.35, 4.2];   // second of the video where each caption starts
  var CHILL = 4.5, OPEN = 4.93;          // cold air fills the screen, then the page opens
  var over = false, raf = 0, wait = 0, cap0 = -1, hushed = [];
  I.setZh(S.zh);
  var t = function (s) { return I.t(s || ''); };
  var words = cfg.captions || [];

  el.setAttribute('aria-label', t('Chemical wash animation'));
  document.getElementById('intro-skip').textContent = t('Skip');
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
    var at = video.currentTime;
    caption(at);
    bar.style.transform = 'scaleX(' + Math.min(1, at / OPEN).toFixed(3) + ')';
    if (at >= CHILL) el.classList.add('chill');
    if (at >= OPEN) return done();
    raf = requestAnimationFrame(tick);
  }
  /* never hold a visitor on a stuck screen */
  function patience(ms) { clearTimeout(wait); wait = setTimeout(done, ms); }

  function done() {
    if (over) return;
    over = true;
    clearTimeout(wait); cancelAnimationFrame(raf);
    try { sessionStorage.setItem('wc-intro', '1'); } catch (e) { /* ignore */ }
    video.pause();
    hushed.forEach(function (c) { c.inert = false; });
    if (el.contains(document.activeElement)) document.activeElement.blur();
    window.removeEventListener('keydown', key);
    root.classList.remove('intro-on');   // lets the headline and price card rise in
    el.classList.add('out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 700);
  }
  function key(e) { if (e.key === 'Escape') done(); }

  el.addEventListener('click', done);
  el.addEventListener('wheel', done, { passive: true });
  el.addEventListener('touchmove', done, { passive: true });
  window.addEventListener('keydown', key);
  video.addEventListener('playing', function () { patience(8000); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
  video.addEventListener('waiting', function () { patience(2500); });
  video.addEventListener('ended', done);
  video.addEventListener('error', done);

  function start() {
    if (over) return;
    caption(0);
    patience(3000);
    video.muted = true;
    video.poster = 'assets/intro/poster.webp';
    video.src = 'assets/intro/wash.mp4';
    var p = video.play();
    if (p && p.catch) p.catch(done);   // autoplay refused (for example iPhone Low Power Mode)
  }
  if (document.hidden) document.addEventListener('visibilitychange', function shown() { if (!document.hidden) { document.removeEventListener('visibilitychange', shown); start(); } });
  else start();
})();
