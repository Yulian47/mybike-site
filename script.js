/* MyBiKE: меню та форма */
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
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu(); });

  // Форма: перевірка полів. Підключіть відправку до свого бекенду (див. README).
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    [].forEach.call(form.querySelectorAll('input,textarea'), function (el) {
      var valid = el.value.trim() !== '' && (el.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
      el.closest('.field').classList.toggle('invalid', !valid); if (!valid) ok = false;
    });
    if (!ok) { status.textContent = 'Please fill in all fields correctly.'; return; }
    var d = new FormData(form);
    var subject = encodeURIComponent('MyBiKE: message from ' + d.get('name'));
    var text = encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + ' <' + d.get('email') + '>');
    status.textContent = 'Thank you! Opening your email app…';
    window.location.href = 'mailto:hello@miami.com?subject=' + subject + '&body=' + text;
    form.reset();
  });
  form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f) f.classList.remove('invalid'); });
})();
