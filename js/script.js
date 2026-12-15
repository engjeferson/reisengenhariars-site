document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');
const navBackdrop = document.getElementById('navBackdrop');

// No mobile o menu fica fora da tela quando fechado: inert impede que os
// links escondidos recebam foco pelo Tab. No desktop ele está sempre visível.
const mobileNav = window.matchMedia('(max-width:960px)');
function syncNavInert() {
  nav.inert = mobileNav.matches && !nav.classList.contains('active');
}
function closeNav() {
  const wasOpen = nav.classList.contains('active');
  nav.classList.remove('active');
  navToggle.classList.remove('active');
  navBackdrop.classList.remove('active');
  navToggle.setAttribute('aria-label', 'Abrir menu');
  navToggle.setAttribute('aria-expanded', 'false');
  syncNavInert();
  if (wasOpen && nav.contains(document.activeElement)) navToggle.focus();
}
function openNav() {
  nav.classList.add('active');
  navToggle.classList.add('active');
  navBackdrop.classList.add('active');
  navToggle.setAttribute('aria-label', 'Fechar menu');
  navToggle.setAttribute('aria-expanded', 'true');
  syncNavInert();
  nav.querySelector('a').focus();
}
navToggle.addEventListener('click', () => {
  nav.classList.contains('active') ? closeNav() : openNav();
});
navBackdrop.addEventListener('click', closeNav);
nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeNav);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeNav();
});
mobileNav.addEventListener('change', syncNavInert);
syncNavInert();

// Header background on scroll
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.style.background = window.scrollY > 40
    ? 'rgba(14,26,43,.92)'
    : 'rgba(14,26,43,.72)';
});

// Animated stat counters + bars (hero)
const statEls = document.querySelectorAll('#heroStats [data-count-to]');

function animateStat(el) {
  const target = parseInt(el.dataset.countTo, 10);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const numEl = el.querySelector('.stat__num');
  const barFill = el.querySelector('.stat__bar-fill');
  const duration = 1800;
  const start = performance.now();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    numEl.textContent = prefix + target.toLocaleString('pt-BR') + suffix;
    if (barFill) { barFill.style.transition = 'none'; barFill.style.transform = 'scaleX(1)'; }
    return;
  }

  if (barFill) requestAnimationFrame(() => { barFill.style.transform = 'scaleX(1)'; });

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    numEl.textContent = prefix + current.toLocaleString('pt-BR') + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (statEls.length) {
  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        statEls.forEach(animateStat);
        observer.disconnect();
      }
    });
  }, { threshold: 0.4 });
  statsObserver.observe(document.getElementById('heroStats'));
}

// Gallery lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const galleryItems = Array.from(document.querySelectorAll('.gallery__item'));
let lightboxIndex = 0;

function showLightbox(index) {
  lightboxIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[lightboxIndex];
  lightboxImg.src = item.dataset.full;
  lightboxImg.alt = item.querySelector('img').alt;
  if (!lightbox.open) lightbox.showModal();
}

// <dialog> nativo: Esc, foco e página de trás inerte ficam por conta do navegador.
galleryItems.forEach((item, index) => {
  item.addEventListener('click', () => showLightbox(index));
});
lightboxClose.addEventListener('click', () => lightbox.close());
lightboxPrev.addEventListener('click', () => showLightbox(lightboxIndex - 1));
lightboxNext.addEventListener('click', () => showLightbox(lightboxIndex + 1));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.close();
});
lightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') showLightbox(lightboxIndex - 1);
  if (e.key === 'ArrowRight') showLightbox(lightboxIndex + 1);
});

// Contact form submission via Web3Forms (no backend required)
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formNote = document.getElementById('formNote');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const accessKey = form.querySelector('input[name="access_key"]').value;
  if (!accessKey || accessKey.includes('COLE_AQUI')) {
    formNote.textContent = 'Formulário ainda não configurado: adicione sua Access Key do Web3Forms em index.html.';
    formNote.className = 'form__note error';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Enviando...';
  formNote.textContent = '';
  formNote.className = 'form__note';

  const formData = new FormData(form);

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData
    });
    const result = await res.json();

    if (result.success) {
      formNote.textContent = 'Mensagem enviada com sucesso! Retornaremos em breve.';
      formNote.className = 'form__note success';
      form.reset();
    } else {
      throw new Error(result.message || 'Falha no envio');
    }
  } catch (err) {
    formNote.textContent = 'Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.';
    formNote.className = 'form__note error';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Enviar mensagem';
  }
});

// Animações de entrada ao rolar a página
(function () {
  var targets = document.querySelectorAll(
    '.section .eyebrow, .section > .container > h2, .section__lead, ' +
    '.about__img, .about__text, .card, ' +
    '.steelframe__top > div, .steelframe__photo, .steelframe__featured, ' +
    '.steelframe__anatomy-card, .steelframe__feature, ' +
    '.process__track, .gallery__item, .testimonials, ' +
    '.contact__info, .contact__form'
  );
  if (!targets.length) return;

  var groups = new Map();
  targets.forEach(function (el) {
    el.classList.add('reveal');
    var parent = el.parentElement;
    var i = groups.get(parent) || 0;
    groups.set(parent, i + 1);
    el.style.setProperty('--reveal-i', Math.min(i, 6));
  });

  if (!('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(function (el) { revealObserver.observe(el); });
})();

// Carrossel de depoimentos
(function () {
  var track = document.querySelector('.testimonials');
  var prevBtn = document.getElementById('testiPrev');
  var nextBtn = document.getElementById('testiNext');
  var status = document.getElementById('testiStatus');
  if (!track || !prevBtn || !nextBtn) return;
  var slides = Array.prototype.slice.call(track.querySelectorAll('.testimonial'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function behavior() { return reduceMotion.matches ? 'auto' : 'smooth'; }
  function maxScroll() { return track.scrollWidth - track.clientWidth; }

  // Avança um card; nas pontas, volta ao começo/fim (loop).
  function move(dir) {
    var card = slides[0];
    var amount = card ? card.getBoundingClientRect().width + 24 : 320;
    var atEnd = track.scrollLeft >= maxScroll() - 2;
    var atStart = track.scrollLeft <= 2;
    if (dir > 0 && atEnd) track.scrollTo({ left: 0, behavior: behavior() });
    else if (dir < 0 && atStart) track.scrollTo({ left: maxScroll(), behavior: behavior() });
    else track.scrollBy({ left: dir * amount, behavior: behavior() });
  }
  prevBtn.addEventListener('click', function () { move(-1); });
  nextBtn.addEventListener('click', function () { move(1); });

  // Anuncia aos leitores de tela quais depoimentos estão visíveis quando a rolagem para.
  function announce() {
    if (!status) return;
    var box = track.getBoundingClientRect();
    var visible = [];
    slides.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      if (r.left >= box.left - 2 && r.right <= box.right + 2) visible.push(i + 1);
    });
    if (!visible.length) return;
    var total = slides.length;
    status.textContent = visible.length === 1
      ? 'Depoimento ' + visible[0] + ' de ' + total
      : 'Depoimentos ' + visible[0] + ' a ' + visible[visible.length - 1] + ' de ' + total;
  }
  var timer;
  if ('onscrollend' in window) {
    track.addEventListener('scrollend', announce);
  } else {
    track.addEventListener('scroll', function () { clearTimeout(timer); timer = setTimeout(announce, 150); });
  }
})();
