document.addEventListener('DOMContentLoaded', async () => {
  const {
    loadContent,
    findCategory,
    t,
    getLang,
    bindLangToggle,
    assetUrl,
  } = Portfolio;

  const langBtn = document.querySelector('.lang-toggle');
  const root = document.querySelector('#category-root');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');

  bindLangToggle(langBtn);

  let content = null;

  function render() {
    if (!content || !root) return;
    const lang = getLang();
    const { site } = content;
    const cat = findCategory(content, id);

    const back = document.querySelector('[data-field="backLabel"]');
    if (back) back.textContent = t(site.backLabel, lang);

    if (!cat) {
      root.innerHTML = `<p class="empty-state">${lang === 'ru' ? 'Категория не найдена.' : 'Category not found.'}</p>`;
      document.title = '404';
      return;
    }

    document.title = `${t(cat.title, lang)} — ${site.name}`;

    const projects = cat.projects || [];
    const blocks = projects
      .map((project) => {
        const title = t(project.title, lang);
        const desc = t(project.description, lang);
        const ghLabel = t(site.githubLabel, lang);
        const github = project.github
          ? `<p class="repo">${ghLabel}: <a href="${project.github}" target="_blank" rel="noopener noreferrer">${project.github.replace(/^https?:\/\/(www\.)?/, '')}</a></p>`
          : `<p class="repo repo--muted">${ghLabel}: —</p>`;

        const iframeSrc = project.iframe || '';
        const isExternal = /^https?:\/\//i.test(iframeSrc);
        const openDemo =
          iframeSrc && !isExternal
            ? `<a class="demo-link" href="${iframeSrc}" target="_blank" rel="noopener noreferrer"><span>${lang === 'ru' ? 'Открыть демо' : 'Open demo'}</span></a>`
            : '';
        const frame = iframeSrc
          ? `<div class="preview"><iframe src="${iframeSrc}" title="${title}" loading="lazy" allow="fullscreen" allowfullscreen></iframe></div>${openDemo}`
          : `<div class="preview preview--empty" aria-hidden="true"><span>${t(site.previewPending, lang)}</span></div>`;

        const galleryItems = (project.gallery || [])
          .map(
            (src) =>
              `<figure class="gallery__item"><img src="${assetUrl(src)}" alt="${title}" loading="lazy"></figure>`
          )
          .join('');

        const gallery = galleryItems
          ? `<div class="gallery" tabindex="0">${galleryItems}</div>`
          : `<p class="gallery-empty">${t(site.galleryEmpty, lang)}</p>`;

        return `
          <article class="project-block">
            <header class="project-block__head">
              <h2>${title}</h2>
              <p class="project-block__desc">${desc}</p>
              ${github}
            </header>
            ${frame}
            ${gallery}
          </article>
        `;
      })
      .join('');

    root.innerHTML = `
      <header class="category-head">
        <p class="category-stamp">${t(site.tagline, lang)}</p>
        <h1>${t(cat.title, lang)}</h1>
        <p class="category-intro">${t(cat.intro, lang)}</p>
      </header>
      <div class="project-list">
        ${blocks || `<p class="empty-state">${lang === 'ru' ? 'В этой категории пока нет проектов.' : 'No projects in this category yet.'}</p>`}
      </div>
    `;
  }

  window.addEventListener('portfolio:lang', render);

  try {
    content = await loadContent();
    render();
  } catch (err) {
    console.error(err);
    if (root) {
      root.innerHTML = '<p class="empty-state">Ошибка загрузки данных.</p>';
    }
  }
});
