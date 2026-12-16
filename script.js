/* MyBiKE: меню, анімації та форма */
(function () {
  var body = document.body;
  var menu = document.getElementById('menu');
  var burger = document.querySelector('.burger');
  var closeBtn = document.querySelector('.menu-close');
  var lastFocus = null;

  function openMenu() {
    lastFocus = document.activeElement;
    menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true'); body.classList.add('menu-open');
    closeBtn.focus();
  }
  function closeMenu() {
    menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false'); body.classList.remove('menu-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  burger.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  menu.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeMenu(); });
  document.addEventListener('keydown', function (e) {
    if (!menu.classList.contains('open')) return;
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key !== 'Tab') return;
    var f = menu.querySelectorAll('a[href],button'), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Шапка, прогрес скролу, паралакс hero
  var header = document.querySelector('.header');
  var progress = document.querySelector('.progress');
  var heroMedia = document.querySelector('.hero-media');
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 40);
    progress.style.setProperty('--p', max > 0 ? Math.min(y / max, 1) : 0);
    if (!reduce && heroMedia && y < 900) heroMedia.style.setProperty('--py', (y * 0.18).toFixed(1) + 'px');
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Поява елементів при скролі
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        io.unobserve(el);
        // після появи знімаємо .reveal, щоб не заважав hover-ефектам
        setTimeout(function () { el.classList.remove('reveal'); }, 2000);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    [].forEach.call(revealEls, function (el) { io.observe(el); });
  } else {
    [].forEach.call(revealEls, function (el) { el.classList.add('in'); });
  }

  // Підсвітка активного пункту меню
  var spyLinks = [].slice.call(document.querySelectorAll('.nav-inline a, .menu-list a'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spyLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    var seen = {};
    spyLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1), el = document.getElementById(id);
      if (el && id !== 'top' && !seen[id]) { seen[id] = 1; spy.observe(el); }
    });
  }

  // Картка моделей у hero: автозміна, пауза, точки
  var hcard = document.querySelector('.hero-card');
  if (hcard) {
    var hSlides = [].slice.call(hcard.querySelectorAll('.hc-slide'));
    var hDots = [].slice.call(hcard.querySelectorAll('.hc-dots button'));
    var hProg = hcard.querySelector('.hc-progress');
    var hPause = hcard.querySelector('.hc-pause');
    var hIdx = 0;
    var hRun = function () { hProg.classList.remove('run'); void hProg.offsetWidth; hProg.classList.add('run'); };
    var hShow = function (i) {
      hIdx = (i + hSlides.length) % hSlides.length;
      hSlides.forEach(function (sl, k) { sl.classList.toggle('on', k === hIdx); sl.setAttribute('aria-hidden', k === hIdx ? 'false' : 'true'); });
      hDots.forEach(function (d, k) { d.classList.toggle('on', k === hIdx); if (k === hIdx) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      hRun();
    };
    hDots.forEach(function (d, k) { d.addEventListener('click', function () { hShow(k); }); });
    hProg.addEventListener('animationend', function () { hShow(hIdx + 1); });
    hPause.addEventListener('click', function () {
      var p = hcard.classList.toggle('paused');
      hPause.setAttribute('aria-pressed', p ? 'true' : 'false');
      hPause.setAttribute('aria-label', p ? 'Start automatisk bytte' : 'Pause automatisk bytte');
    });
    hRun();
  }

  // Модальне вікно «Les mer»
  var dlg = document.getElementById('bike-dialog');
  var SPECS = [['Rekkevidde', 'Opptil 70 km'], ['Batteri', 'Avtagbart, 2,4 kg'], ['Bremser', 'Hydrauliske skivebremser'], ['Lys', 'Integrert i rammen'], ['Lås', 'Automatisk opplåsing med app'], ['Sporing', 'GPS']];
  if (dlg && dlg.showModal) {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-details]');
      if (btn) {
        var card = btn.closest('.bike');
        var name = card.querySelector('h3').textContent;
        document.getElementById('bd-img').src = card.querySelector('.bike-img img').src;
        document.getElementById('bd-img').alt = 'Sykkelen ' + name;
        document.getElementById('bd-tag').textContent = card.dataset.tag;
        document.getElementById('bd-title').textContent = name;
        document.getElementById('bd-desc').textContent = card.querySelector('.bike-desc').textContent;
        document.getElementById('bd-price').textContent = card.querySelector('.price').textContent;
        var cta = document.getElementById('bd-cta'); cta.dataset.bike = name;
        var rows = [['Ramme', card.dataset.frame]].concat(SPECS);
        document.getElementById('bd-specs').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
        dlg.showModal(); body.classList.add('modal-open');
        return;
      }
      if (e.target.closest('[data-dialog-close]') || e.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', function () { body.classList.remove('modal-open'); });
  }

  // Лічильники
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = null, dur = 1600;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
      el.textContent = (end * e).toFixed(dec).replace('.', ',');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    [].forEach.call(counters, function (el) { el.textContent = '0'; co.observe(el); });
  }

  // Підсвітка карток послуг за курсором
  [].forEach.call(document.querySelectorAll('.svc'), function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // Форма: кнопки «Prøvekjør» / «Bestill» заповнюють тему і повідомлення
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  var interest = form.elements.interest;
  var message = form.elements.message;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-interest]');
    if (!a) return;
    interest.value = a.dataset.interest;
    if (a.dataset.bike && !message.value.trim()) {
      message.value = (a.dataset.interest === 'Service' ? 'Jeg ønsker å bestille: ' : 'Jeg ønsker prøvekjøring på: ') + a.dataset.bike + '.';
    }
  });

  // Форма: перевірка полів і відправка в contact.php (лист на e-mail власника).
  var sendBtn = form.querySelector('.send');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    [].forEach.call(form.querySelectorAll('input,textarea'), function (el) {
      var valid = el.value.trim() !== '' && (el.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
      var f = el.closest('.field');
      f.classList.remove('invalid'); void f.offsetWidth; f.classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    status.classList.remove('ok');
    if (!ok) { status.textContent = 'Fyll ut alle feltene riktig.'; return; }
    status.textContent = '';
    sendBtn.classList.add('loading'); sendBtn.disabled = true;
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.ok, msg: j.message }; }); })
      .catch(function () { return { ok: false }; })
      .then(function (res) {
        sendBtn.classList.remove('loading'); sendBtn.disabled = false;
        if (res.ok) { status.classList.add('ok'); status.textContent = 'Takk! Vi kontakter deg snart.'; form.reset(); }
        else { status.textContent = (res && res.msg) || 'Kunne ikke sende meldingen. Send oss gjerne en e-post direkte.'; }
      });
  });
  form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('invalid'); });

})();
