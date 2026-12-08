// Air Tight Insulation Solutions — website interactions

// ---- Mobile menu ----
(function () {
  var btn = document.querySelector('.nav-toggle');
  var header = document.querySelector('.site-header');
  if (!btn || !header) return;
  var setTop = function () {
    document.documentElement.style.setProperty('--nav-top', Math.round(header.getBoundingClientRect().bottom) + 'px');
  };
  var close = function () {
    document.body.classList.remove('nav-open');
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.addEventListener('click', function () {
    setTop();
    var open = document.body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  addEventListener('resize', function () { if (innerWidth > 940) close(); });
})();

// ---- Scroll reveal ----
var reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && reveals.length) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  reveals.forEach(function (el) { io.observe(el); });
} else {
  reveals.forEach(function (el) { el.classList.add('in'); });
}

// ---- Sticky mobile bar: only after the hero scrolls away ----
(function () {
  var bar = document.querySelector('.mobile-bar');
  var hero = document.querySelector('.hero');
  if (!bar || !hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (entries) {
    bar.classList.toggle('show', !entries[0].isIntersecting);
  }, { threshold: 0.05 }).observe(hero);
})();

// ---- Photo pop-up: any element with data-full opens the large photo (arrows step through the page's photos) ----
(function () {
  var lightbox = document.getElementById('lightbox');
  if (!lightbox) return;
  var lbImg = lightbox.querySelector('img');
  var closeBtn = lightbox.querySelector('.lightbox-close');
  var list = [], at = 0;
  var show = function (i) {
    at = (i + list.length) % list.length;
    var el = list[at], img = el.querySelector('img');
    lbImg.src = el.getAttribute('data-full'); lbImg.alt = img ? img.getAttribute('alt') : '';
  };
  var open = function (el) {
    list = [].filter.call(document.querySelectorAll('[data-full]'), function (x) { return x.offsetParent !== null; });
    lightbox.classList.toggle('single', list.length < 2);
    show(Math.max(0, list.indexOf(el)));
    lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  var close = function () {
    lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; lbImg.src = '';
  };
  document.querySelectorAll('[data-full]').forEach(function (el) {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    el.addEventListener('click', function () { open(el); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el); } });
  });
  var prev = lightbox.querySelector('.prev'), next = lightbox.querySelector('.next');
  if (prev) prev.addEventListener('click', function () { show(at - 1); });
  if (next) next.addEventListener('click', function () { show(at + 1); });
  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
})();

// ---- Home hero: drag the handle across the house to compare before / after ----
(function () {
  var house = document.getElementById('house');
  if (!house) return;
  var clip = house.querySelector('.house-clip'), range = house.querySelector('.house-range');
  var touched = false, dragging = false;
  var set = function (p) {
    p = Math.max(4, Math.min(96, p));
    house.style.setProperty('--pos', p + '%');
    if (range) range.value = Math.round(p);
  };
  var fromEvent = function (e) { var r = clip.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  clip.addEventListener('pointerdown', function (e) {
    touched = dragging = true;
    try { clip.setPointerCapture(e.pointerId); } catch (err) {}
    fromEvent(e);
  });
  clip.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { clip.addEventListener(n, function () { dragging = false; }); });
  if (range) range.addEventListener('input', function () { touched = true; set(+range.value); });
  // Opening move: the foam "goes on" once, so people see it is a slider.
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var from = 90, to = 46, t0 = null;
  set(from);
  var step = function (t) {
    if (touched) return;
    if (!t0) t0 = t;
    var k = Math.min(1, (t - t0) / 1500), ease = 1 - Math.pow(1 - k, 3);
    set(from + (to - from) * ease);
    if (k < 1) requestAnimationFrame(step);
  };
  setTimeout(function () { requestAnimationFrame(step); }, 700);
})();

// ---- Home: problem-spot finder (the drawing and the list light each other up) ----
(function () {
  var finder = document.getElementById('finder');
  if (!finder) return;
  var parts = finder.querySelectorAll('[data-zone]');
  var light = function (zone) {
    parts.forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-zone') === zone); });
  };
  parts.forEach(function (el) {
    var z = el.getAttribute('data-zone');
    el.addEventListener('mouseenter', function () { light(z); });
    el.addEventListener('focus', function () { light(z); });
  });
  light('attic');
})();

// ---- Photos page: filter buttons ----
(function () {
  var wall = document.getElementById('wall');
  if (!wall) return;
  var btns = document.querySelectorAll('.filters button');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      wall.querySelectorAll('figure').forEach(function (fig) { fig.hidden = !(f === 'all' || fig.getAttribute('data-cat') === f); });
    });
  });
})();

// ---- Call clicks (safe if no tracking tag is installed) ----
document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
  a.addEventListener('click', function () {
    try { if (typeof gtag === 'function') gtag('event', 'call_click', { event_category: 'lead', event_label: location.pathname }); } catch (e) {}
  });
});

// ---- Estimate form ----
document.querySelectorAll('form.quote-form').forEach(function (form) {
  // Send people to the thank-you page on whatever address the site is being served from.
  var redirect = form.querySelector('input[name="redirect"]');
  if (redirect && /^https?:/.test(location.origin)) redirect.value = location.origin + '/thank-you';
  form.addEventListener('submit', function (ev) {
    // Bot trap: the hidden "botcheck" box is invisible to people; if a bot ticked it, drop the submit silently.
    var hp = form.querySelector('input[name="botcheck"]');
    if (hp && hp.checked) { ev.preventDefault(); return; }
    try { if (typeof gtag === 'function') gtag('event', 'form_submit', { event_category: 'lead', event_label: location.pathname }); } catch (e) {}
  });
});

// ---- Footer year ----
document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

// ---- Home hero slideshow: fades through job photos (and one video), with arrows ----
(function () {
  var box = document.getElementById('heroSlides');
  if (!box) return;
  var slides = [].slice.call(box.querySelectorAll(':scope > img, :scope > video'));
  var cap = document.getElementById('heroCap'), at = 0, timer;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function load(el) { if (el && el.dataset.src) { el.src = el.dataset.src; delete el.dataset.src; } }
  function next() { show(at + 1); }
  function show(i) {
    clearTimeout(timer);
    var old = slides[at];
    at = (i + slides.length) % slides.length;
    var el = slides[at];
    load(el); load(slides[(at + 1) % slides.length]);
    if (old !== el) { old.classList.remove('on'); if (old.tagName === 'VIDEO') old.pause(); }
    el.classList.add('on');
    cap.textContent = el.dataset.cap || '';
    if (el.tagName === 'VIDEO') {
      el.currentTime = 0;
      var pr = el.play();
      if (pr && pr.catch) pr.catch(function () {});
      el.onended = still ? null : next;
      if (!still) timer = setTimeout(next, 12000);
    } else if (!still) { timer = setTimeout(next, 4500); }
  }
  box.querySelectorAll('.stack-nav button').forEach(function (b) {
    b.addEventListener('click', function () { show(at + (+b.dataset.dir)); });
  });
  load(slides[1]);
  if (!still) timer = setTimeout(next, 4500);
})();
