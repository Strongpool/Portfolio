document.addEventListener('DOMContentLoaded', async () => {
  const { loadContent, sortedCategories, t, getLang, bindLangToggle } = Portfolio;

  const overlay = document.querySelector('#archive-overlay');
  const panel = document.querySelector('#archive-panel');
  const openBtn = document.querySelector('.archive-btn');
  const closeBtn = document.querySelector('.archive-close');
  const catList = document.querySelector('#archive-categories');
  const langBtn = document.querySelector('.lang-toggle');

  let content = null;
  let pressInside = false;

  bindLangToggle(langBtn);

  function openArchive() {
    overlay?.classList.add('active');
    overlay?.setAttribute('aria-hidden', 'false');
    panel?.classList.add('open');
    openBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  }

  function closeArchive() {
    overlay?.classList.remove('active');
    overlay?.setAttribute('aria-hidden', 'true');
    panel?.classList.remove('open');
    openBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  }

  function renderSite() {
    if (!content) return;
    const { site } = content;
    const lang = getLang();

    const stamp = document.querySelector('[data-field="tagline"]');
    const name = document.querySelector('[data-field="name"]');
    const bio = document.querySelector('[data-field="bio"]');
    const aboutTitle = document.querySelector('[data-field="aboutTitle"]');
    const about = document.querySelector('[data-field="about"]');
    const contactTitle = document.querySelector('[data-field="contactTitle"]');
    const footer = document.querySelector('[data-field="footer"]');
    const archiveLabels = document.querySelectorAll('[data-field="archiveLabel"]');
    const closeLabel = document.querySelector('[data-field="closeLabel"]');
    const categoriesLabel = document.querySelector('[data-field="categoriesLabel"]');

    if (stamp) stamp.textContent = t(site.tagline, lang);
    if (name) name.textContent = site.name;
    if (bio) bio.textContent = t(site.bio, lang);
    if (aboutTitle) aboutTitle.textContent = t(site.aboutTitle, lang);
    if (about) about.textContent = t(site.about, lang);
    if (contactTitle) contactTitle.textContent = t(site.contactTitle, lang);
    if (footer) footer.textContent = t(site.footer, lang);
    archiveLabels.forEach((el) => {
      el.textContent = t(site.archiveLabel, lang);
    });
    if (closeLabel) closeLabel.textContent = t(site.closeLabel, lang);
    if (categoriesLabel) categoriesLabel.textContent = t(site.categoriesLabel, lang);

    const mail = document.querySelector('[data-contact="mail"]');
    const tg = document.querySelector('[data-contact="telegram"]');
    const gh = document.querySelector('[data-contact="github"]');
    if (mail) {
      mail.href = `mailto:${site.contacts.mail}`;
      mail.textContent = site.contacts.mail;
    }
    if (tg) {
      tg.href = site.contacts.telegram;
      tg.textContent = site.contacts.telegramLabel || 'Telegram';
    }
    if (gh) {
      gh.href = site.contacts.github;
      gh.textContent = site.contacts.githubLabel || 'GitHub';
    }

    renderCategories();
  }

  function renderCategories() {
    if (!catList || !content) return;
    const lang = getLang();
    catList.innerHTML = '';
    sortedCategories(content).forEach((cat) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `category.html?id=${encodeURIComponent(cat.id)}`;
      a.innerHTML = `<span class="cat-title">${t(cat.title, lang)}</span><span class="cat-count">${(cat.projects || []).length}</span>`;
      li.appendChild(a);
      catList.appendChild(li);
    });
  }

  openBtn?.addEventListener('click', openArchive);
  closeBtn?.addEventListener('click', () => {
    pressInside = false;
    closeArchive();
  });

  overlay?.addEventListener('mousedown', (e) => {
    pressInside = e.target !== overlay;
  });
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay && !pressInside) closeArchive();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeArchive();
  });

  window.addEventListener('portfolio:lang', renderSite);

  try {
    content = await loadContent();
    renderSite();
  } catch (err) {
    console.error(err);
    const bio = document.querySelector('[data-field="bio"]');
    if (bio) bio.textContent = 'Ошибка загрузки данных. Открой сайт через локальный сервер или GitHub Pages.';
  }
});
