document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('.menu-btn');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');
  const closeBtn = document.querySelector('.close-btn');
  const authModal = document.querySelector('.auth-modal');
  const authNote = document.querySelector('.auth-note');
  const authTitle = document.getElementById('auth-title');
  const gallery = document.querySelector('.gallery');
  const dots = [...document.querySelectorAll('.dot')];
  const frames = gallery ? [...gallery.querySelectorAll('.frame')] : [];
  const devlogBtn = document.querySelector('.devlog-btn');
  const devlogContent = document.querySelector('.devlog-content');
  const tabBtns = [...document.querySelectorAll('.tab-btn')];
  const forms = [...document.querySelectorAll('.auth-form')];

  let targetScroll = gallery ? gallery.scrollLeft : 0;
  let isScrolling = false;
  let rafId = 0;
  let frameIndex = 0;
  let lastFocus = null;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelector('.logo-btn')?.addEventListener('click', () => {
    window.location.reload();
  });

  function setLocked(locked) {
    document.body.classList.toggle('is-locked', locked);
  }

  function openSidebar() {
    if (!sidebar || !overlay || !menuBtn) return;
    sidebar.classList.add('open');
    overlay.classList.add('active');
    sidebar.removeAttribute('inert');
    menuBtn.setAttribute('aria-expanded', 'true');
    setLocked(true);
    closeBtn?.focus();
  }

  function closeSidebar(restore = true) {
    if (!sidebar || !overlay || !menuBtn) return;
    const wasOpen = sidebar.classList.contains('open');
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
    sidebar.setAttribute('inert', '');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (!authModal?.classList.contains('open')) setLocked(false);
    if (restore && wasOpen) menuBtn.focus();
  }

  menuBtn?.addEventListener('click', openSidebar);
  closeBtn?.addEventListener('click', () => closeSidebar());
  overlay?.addEventListener('click', () => closeSidebar());

  sidebar?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeSidebar(false));
  });

  function showNote(text) {
    if (!authNote) return;
    authNote.hidden = false;
    authNote.textContent = text;
  }

  function hideNote() {
    if (!authNote) return;
    authNote.hidden = true;
    authNote.textContent = '';
  }

  function resetAuthTabs() {
    tabBtns.forEach((btn) => btn.classList.remove('active'));
    forms.forEach((form) => form.classList.remove('active'));
    tabBtns[0]?.classList.add('active');
    forms[0]?.classList.add('active');
    if (authTitle) authTitle.textContent = 'Вход';
    hideNote();
  }

  function openAuth(trigger) {
    if (!authModal) return;
    lastFocus = trigger || document.activeElement;
    authModal.classList.add('open');
    closeSidebar(false);
    setLocked(true);
    const firstInput = authModal.querySelector('.auth-form.active input');
    firstInput?.focus();
  }

  function closeAuth() {
    if (!authModal) return;
    authModal.classList.remove('open');
    resetAuthTabs();
    setLocked(false);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  document.querySelectorAll('.auth-btn').forEach((btn) => {
    btn.addEventListener('click', () => openAuth(btn));
  });

  document.querySelector('.auth-close')?.addEventListener('click', closeAuth);
  document.querySelector('.auth-x')?.addEventListener('click', closeAuth);

  authModal?.addEventListener('click', (event) => {
    if (event.target === authModal) closeAuth();
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((item) => item.classList.remove('active'));
      forms.forEach((form) => form.classList.remove('active'));
      btn.classList.add('active');
      const targetForm = document.getElementById(`${btn.dataset.tab}-form`);
      targetForm?.classList.add('active');
      if (authTitle) {
        authTitle.textContent = btn.dataset.tab === 'register' ? 'Регистрация' : 'Вход';
      }
      hideNote();
      targetForm?.querySelector('input')?.focus();
    });
  });

  authModal?.addEventListener('input', hideNote);

  document.querySelectorAll('form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (form.id === 'register-form') {
        const passwords = form.querySelectorAll('input[type="password"]');
        if (passwords[0] && passwords[1] && passwords[0].value !== passwords[1].value) {
          showNote('Пароли не совпадают.');
          passwords[1].focus();
          return;
        }
      }
      showNote('Это макет: данные никуда не отправляются.');
    });
  });

  function setDevlog(open) {
    if (!devlogBtn || !devlogContent) return;
    devlogContent.classList.toggle('open', open);
    devlogBtn.setAttribute('aria-expanded', String(open));
    devlogBtn.textContent = open ? 'Свернуть девлог' : 'Развернуть девлог';
    if (open) {
      devlogContent.removeAttribute('inert');
      devlogContent.removeAttribute('aria-hidden');
    } else {
      devlogContent.setAttribute('inert', '');
      devlogContent.setAttribute('aria-hidden', 'true');
    }
  }

  devlogBtn?.addEventListener('click', () => {
    setDevlog(!devlogContent.classList.contains('open'));
  });

  function updateDots() {
    if (!gallery || !frames.length) return;
    const galleryRect = gallery.getBoundingClientRect();
    const center = galleryRect.left + galleryRect.width / 2;
    let best = 0;
    let bestDist = Infinity;
    frames.forEach((frame, index) => {
      const rect = frame.getBoundingClientRect();
      const dist = Math.abs(rect.left + rect.width / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    });
    frameIndex = best;
    dots.forEach((dot, index) => {
      const on = index === best;
      dot.classList.toggle('is-active', on);
      if (on) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function frameLeft(index) {
    const frame = frames[index];
    const galleryRect = gallery.getBoundingClientRect();
    const frameRect = frame.getBoundingClientRect();
    const delta = frameRect.left - galleryRect.left - (gallery.clientWidth - frameRect.width) / 2;
    return gallery.scrollLeft + delta;
  }

  function moveTo(left) {
    const maxScroll = Math.max(0, gallery.scrollWidth - gallery.clientWidth);
    targetScroll = Math.max(0, Math.min(left, maxScroll));
    if (reduceMotion) {
      cancelAnimationFrame(rafId);
      isScrolling = false;
      gallery.scrollLeft = targetScroll;
      return;
    }
    if (!isScrolling) smoothScroll();
  }

  function scrollToFrame(index) {
    if (!gallery || !frames[index]) return;
    moveTo(frameLeft(index));
  }

  function smoothScroll() {
    if (!gallery) return;
    isScrolling = true;
    const maxScroll = Math.max(0, gallery.scrollWidth - gallery.clientWidth);
    targetScroll = Math.max(0, Math.min(targetScroll, maxScroll));
    const diff = targetScroll - gallery.scrollLeft;
    gallery.scrollLeft += diff * 0.18;
    if (Math.abs(diff) > 0.5) {
      rafId = requestAnimationFrame(smoothScroll);
    } else {
      gallery.scrollLeft = targetScroll;
      isScrolling = false;
    }
  }

  if (gallery) {
    gallery.addEventListener('wheel', (event) => {
      const maxScroll = gallery.scrollWidth - gallery.clientWidth;
      if (maxScroll <= 0) return;
      let delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (event.deltaMode === 1) delta *= 16;
      if (event.deltaMode === 2) delta *= gallery.clientWidth;
      const atStart = gallery.scrollLeft <= 0 && delta < 0;
      const atEnd = gallery.scrollLeft >= maxScroll - 1 && delta > 0;
      if (atStart || atEnd) return;
      event.preventDefault();
      moveTo(targetScroll + delta * 0.8);
    }, { passive: false });

    gallery.addEventListener('scroll', () => {
      if (!isScrolling) targetScroll = gallery.scrollLeft;
      updateDots();
    }, { passive: true });

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => scrollToFrame(index));
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (authModal?.classList.contains('open')) {
        closeAuth();
        return;
      }
      if (sidebar?.classList.contains('open')) closeSidebar();
      return;
    }

    if (!gallery || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
    const dotsWrap = document.querySelector('.gallery-dots');
    const inGallery = gallery.contains(document.activeElement) || dotsWrap?.contains(document.activeElement);
    if (!inGallery) return;
    event.preventDefault();
    const next = event.key === 'ArrowRight' ? frameIndex + 1 : frameIndex - 1;
    scrollToFrame(Math.max(0, Math.min(frames.length - 1, next)));
  });
});
