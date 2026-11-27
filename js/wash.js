/* Chemical wash story: captions, progress bar and scroll position.
   The 3D scene (wash3d.js, built from docs/aircon-3d/) is downloaded only when the visitor scrolls near it.
   Phones without 3D, "reduce motion", data saver or very short screens get six still pictures instead. */
(function () {
  var sec = document.getElementById('how');
  if (!sec) return;
  var $ = function (id) { return document.getElementById(id); };
  var track = $('how-track'), stage = $('how-stage'), view = $('how-view'), canvas = $('how-canvas'),
      list = $('how-steps'), bar = $('how-bar'), hint = $('how-hint'), stills = $('how-still');
  var CUTS = [0, .125, .405, .62, .732, .9, 1];     // where each of the six steps starts and ends
  var STOP = [0, .4, .562, .682, .825, 1];          // where a tap on the bar takes you
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var api = null, loading = false, failed = false, still = false, near = false, moved = false;
  var shown = null, drawn = -1, step = -1, raf = 0, last = 0, top = 96, slow = 0, quality = 1, webgl = null;

  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function has3d() {
    if (webgl === null) {
      try { var gl = document.createElement('canvas').getContext('webgl2'); webgl = !!gl; if (gl && gl.getExtension('WEBGL_lose_context')) gl.getExtension('WEBGL_lose_context').loseContext(); }
      catch (e) { webgl = false; }
    }
    return webgl;
  }

  /* Fit the pinned stage between the header and the bottom bar, and pick animation or stills. */
  function fit() {
    var mast = document.querySelector('.mast'), dock = document.querySelector('.dock');
    top = mast ? mast.offsetHeight : 0;
    var low = dock && getComputedStyle(dock).display !== 'none' ? dock.offsetHeight : 0;
    sec.style.setProperty('--stage-top', top + 'px');
    sec.style.setProperty('--dock-h', low + 'px');
    var room = document.documentElement.clientHeight - top - low;
    still = failed || reduce.matches || !!(navigator.connection && navigator.connection.saveData) || room < 380 || !has3d();
    sec.classList.toggle('still', still);
    if (!still) { queue(); if (near) load(); }
  }

  function progress() {
    var length = track.offsetHeight - stage.offsetHeight;
    return length > 0 ? clamp((top - track.getBoundingClientRect().top) / length) : 0;
  }

  function paint(p) {
    var i = 0; while (i < 5 && p >= CUTS[i + 1]) i++;
    if (i !== step) {
      step = i;
      Array.prototype.forEach.call(list.children, function (li, k) { li.classList.toggle('on', k === i); });
      Array.prototype.forEach.call(bar.children, function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    }
    Array.prototype.forEach.call(bar.children, function (b, k) { b.firstChild.firstChild.style.transform = 'scaleX(' + clamp((p - CUTS[k]) / (CUTS[k + 1] - CUTS[k])).toFixed(3) + ')'; });
    hint.classList.toggle('gone', p > .025);
    if (api && Math.abs(p - drawn) > .0001) { api.render(p); drawn = p; }
  }

  /* Follow the scroll with a very short glide, so uneven touch scrolling doesn't judder.
     Frames are only drawn while the position is changing. */
  function frame(now) {
    raf = 0;
    if (still) return;
    var want = progress(), gap = now - last;
    if (shown === null || Math.abs(want - shown) > .3) shown = want;
    else {
      shown += (want - shown) * (1 - Math.exp(-Math.min(64, gap) / 70));
      if (Math.abs(want - shown) < .0006) shown = want;
      /* a phone that keeps missing frames gets a slightly softer picture */
      if (api && quality === 1 && gap < 200) { slow = gap > 34 ? slow + 1 : Math.max(0, slow - 1); if (slow > 14) { quality = .7; size(); } }
    }
    last = now;
    paint(shown);
    if (shown !== want) queue();
  }
  function queue() { if (!raf) raf = requestAnimationFrame(frame); }

  function size() {
    if (!api || still) return;
    var w = view.clientWidth, h = view.clientHeight;
    if (!w || !h) return;
    var ratio = Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(1500000 / (w * h))) * quality;
    api.resize(w, h, Math.max(1, ratio));
    api.render(shown || 0); drawn = shown || 0;
  }

  function fail() { failed = true; api = null; sec.classList.remove('ready'); fit(); }

  /* Only for visitors who scroll toward it: someone who reads the price and taps WhatsApp never downloads it. */
  function load() {
    if (loading || still || !near || !(moved || window.pageYOffset > 0)) return;
    loading = true;
    import(new URL('js/wash3d.js', document.baseURI).href)
      .then(function (m) { return m.createWash(canvas); })
      .then(function (scene) {
        api = scene; drawn = -1; size(); queue();
        requestAnimationFrame(function () { sec.classList.add('ready'); });
      })
      .catch(function (e) { if (window.console) console.warn('Wash animation unavailable', e); fail(); });
  }

  /* Called by main.js on first draw and on every language change. */
  window.WashStory = {
    render: function (o) {
      var s = o.story, t = o.t;
      sec.hidden = !(s && s.on !== false && s.steps && s.steps.length === 6);
      if (sec.hidden) return;
      $('how-title').textContent = t(s.title);
      $('how-intro').textContent = t(s.intro);
      $('how-note').textContent = t(s.note);
      $('how-hint-t').textContent = t('Scroll');
      canvas.setAttribute('aria-label', t('Illustration of a wall aircon being taken apart, washed, dried and put back together'));
      var skip = $('how-skip'); skip.textContent = t(o.photos ? 'Skip to the photos' : 'Skip to prices'); skip.href = o.photos ? '#wash' : '#prices';
      var price = o.price ? '<strong class="story-price">' + esc(o.price) + '</strong>' : '';
      var cta = o.link ? '<div class="story-cta"><a class="btn btn-red" href="' + esc(o.link) + '"><svg width="22" height="22" aria-hidden="true"><use href="#i-wa"/></svg><span>' + esc(t(s.cta)) + '</span></a></div>' : '';
      /* the sixth step carries the price beside its title and the booking button under it */
      var words = function (x, k) { return '<div class="story-t"><h3>' + esc(t(x.title)) + '</h3>' + (k === 5 ? price : '') + '</div><p>' + esc(t(x.text)) + '</p>' + (k === 5 ? cta : ''); };
      list.innerHTML = s.steps.map(function (x, k) { return '<li>' + words(x, k) + '</li>'; }).join('');
      stills.innerHTML = s.steps.map(function (x, k) {
        return '<li><img src="assets/img/wash/' + (k + 1) + '.webp" width="700" height="500" alt="" loading="lazy"><h3>' + esc(t(x.title)) + '</h3><p>' + esc(t(x.text)) + '</p></li>';
      }).join('') + (cta || price ? '<li class="story-still-end">' + price + cta + '</li>' : '');
      bar.setAttribute('aria-label', t('Steps'));
      bar.innerHTML = s.steps.map(function (x) { return '<button type="button" aria-label="' + esc(t(x.title)) + '"><i><b></b></i></button>'; }).join('');
      step = -1;
      fit();
      if (!still) paint(shown === null ? progress() : shown);
    }
  };

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = Array.prototype.indexOf.call(bar.children, b), length = track.offsetHeight - stage.offsetHeight;
    window.scrollTo({ top: window.pageYOffset + track.getBoundingClientRect().top - top + STOP[k] * length, behavior: reduce.matches ? 'auto' : 'smooth' });
  });
  window.addEventListener('scroll', function () { moved = true; if (near && !still) { queue(); load(); } }, { passive: true });
  window.addEventListener('resize', function () { if (!sec.hidden) fit(); });
  if (reduce.addEventListener) reduce.addEventListener('change', fit);
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fail(); });
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(view);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { near = es[es.length - 1].isIntersecting; if (near && !still) { queue(); load(); } }, { rootMargin: '150% 0px' }).observe(sec);
  } else { near = true; }
})();
