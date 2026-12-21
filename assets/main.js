(function () {
  'use strict';

  var PHONE_WA = '79212623324';
  var EMAIL = 'dachakomfort@mail.ru';
  var MIN_NIGHTS = 2;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Year */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* Header + to-top */
  var header = $('.header');
  var toTop = $('#toTop');
  function onScroll() {
    var s = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', s > 40);
    if (toTop) toTop.classList.toggle('is-visible', s > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* Mobile menu */
  var burger = $('#burger'), nav = $('#nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Reveal on scroll */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Gallery carousel */
  var track = $('#galleryTrack');
  var items = track ? $$('.gallery__item', track) : [];
  var counter = $('#galleryCounter');
  function currentIndex() {
    if (!items.length || track.scrollLeft < 8) return 0;
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) return items.length - 1;
    var center = track.scrollLeft + track.clientWidth / 2;
    var best = 0, bestDist = Infinity;
    items.forEach(function (it, i) {
      var c = it.offsetLeft + it.offsetWidth / 2;
      var d = Math.abs(c - center);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  }
  function goTo(i) {
    if (!items.length) return;
    i = (i + items.length) % items.length;
    var it = items[i];
    track.scrollTo({ left: it.offsetLeft - (track.clientWidth - it.offsetWidth) / 2, behavior: 'smooth' });
  }
  function updateCounter() { if (counter) counter.textContent = (currentIndex() + 1) + ' / ' + items.length; }
  if (track && items.length) {
    var t;
    track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(updateCounter, 60); }, { passive: true });
    $('#galleryPrev').addEventListener('click', function () { goTo(currentIndex() - 1); });
    $('#galleryNext').addEventListener('click', function () { goTo(currentIndex() + 1); });
    updateCounter();
  }

  /* Lightbox */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), lbCounter = $('#lbCounter');
  var lbIndex = 0, lastFocus = null;
  function lbShow(i) {
    lbIndex = (i + items.length) % items.length;
    var it = items[lbIndex];
    lbImg.src = it.getAttribute('data-full');
    lbImg.alt = $('img', it).alt;
    lbCounter.textContent = (lbIndex + 1) + ' / ' + items.length;
  }
  function lbOpen(i) {
    lastFocus = document.activeElement;
    lbShow(i);
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    $('#lbClose').focus();
  }
  function lbClose() {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    goTo(lbIndex);
    if (lastFocus) lastFocus.focus();
  }
  if (lb && items.length) {
    items.forEach(function (it, i) { it.addEventListener('click', function () { lbOpen(i); }); });
    $('#lbClose').addEventListener('click', lbClose);
    $('#lbPrev').addEventListener('click', function () { lbShow(lbIndex - 1); });
    $('#lbNext').addEventListener('click', function () { lbShow(lbIndex + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* Modal */
  var modal = $('#sendModal');
  function modalOpen() { lastFocus = document.activeElement; modal.classList.add('is-open'); document.body.style.overflow = 'hidden'; $('#sendMail').focus(); }
  function modalClose() { modal.classList.remove('is-open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  if (modal) {
    $('#modalClose').addEventListener('click', modalClose);
    modal.addEventListener('click', function (e) { if (e.target === modal) modalClose(); });
  }

  document.addEventListener('keydown', function (e) {
    if (lb && lb.classList.contains('is-open')) {
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
      if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
    } else if (modal && modal.classList.contains('is-open') && e.key === 'Escape') {
      modalClose();
    }
  });

  /* Booking form */
  var form = $('#bookingForm');
  if (!form) return;
  var fIn = $('#f-in'), fOut = $('#f-out'), fGuests = $('#f-guests'), gOut = $('#guestsOut'), fTariff = $('#f-tariff');

  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function parse(v) { var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function ru(v) { var p = v.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function addDays(d, n) { var c = new Date(d); c.setDate(c.getDate() + n); return c; }

  var today = new Date(); today.setHours(0, 0, 0, 0);
  fIn.min = iso(today);
  fOut.min = iso(addDays(today, MIN_NIGHTS));
  fIn.addEventListener('change', function () {
    if (!fIn.value) return;
    var minOut = addDays(parse(fIn.value), MIN_NIGHTS);
    fOut.min = iso(minOut);
    if (!fOut.value || parse(fOut.value) < minOut) fOut.value = iso(minOut);
  });

  fGuests.addEventListener('input', function () { gOut.textContent = fGuests.value; });

  $$('[data-tariff]').forEach(function (b) {
    b.addEventListener('click', function () { fTariff.value = b.getAttribute('data-tariff'); });
  });

  var phone = $('#f-phone');
  phone.addEventListener('focus', function () { if (!phone.value) phone.value = '+7 '; });

  function setError(input, bad) { input.closest('.field').classList.toggle('has-error', bad); return bad; }

  function validate() {
    var bad = false;
    var name = $('#f-name'), email = $('#f-email');
    bad = setError(name, name.value.trim().length < 2) || bad;
    bad = setError(phone, phone.value.replace(/\D/g, '').length < 10) || bad;
    bad = setError(email, !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) || bad;
    bad = setError(fIn, !fIn.value) || bad;
    var outBad = !fOut.value || (fIn.value && (parse(fOut.value) - parse(fIn.value)) / 864e5 < MIN_NIGHTS);
    bad = setError(fOut, outBad) || bad;
    return !bad;
  }

  $$('input', form).forEach(function (i) {
    i.addEventListener('input', function () { i.closest('.field').classList.remove('has-error'); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) {
      var first = $('.has-error input', form);
      if (first) first.focus();
      return;
    }
    var nights = Math.round((parse(fOut.value) - parse(fIn.value)) / 864e5);
    var lines = [
      'Здравствуйте! Хочу забронировать Дачу Комфорт.',
      '',
      'Имя: ' + $('#f-name').value.trim(),
      'Телефон: ' + phone.value.trim(),
      'Email: ' + $('#f-email').value.trim(),
      'Заезд: ' + ru(fIn.value),
      'Выезд: ' + ru(fOut.value) + ' (' + nights + ' ноч.)',
      'Гостей: ' + fGuests.value
    ];
    if (fTariff.value) lines.push('Тариф: ' + fTariff.value);
    var text = lines.join('\n');
    var subject = 'Запрос на бронирование: ' + ru(fIn.value) + ' - ' + ru(fOut.value);
    $('#sendMail').href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
    $('#sendWa').href = 'https://wa.me/' + PHONE_WA + '?text=' + encodeURIComponent(text);
    modalOpen();
  });
})();
