(function (global) {
  const LANG_KEY = 'portfolio-lang';
  const CONTENT_URL = 'data/content.json';

  function getLang() {
    const stored = localStorage.getItem(LANG_KEY);
    return stored === 'en' || stored === 'ru' ? stored : 'ru';
  }

  function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang === 'en' ? 'en' : 'ru');
    document.documentElement.lang = getLang();
  }

  function t(value, lang = getLang()) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    return value[lang] || value.ru || value.en || '';
  }

  function assetUrl(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return path.replace(/^\//, '');
  }

  async function loadContent() {
    const res = await fetch(CONTENT_URL);
    if (!res.ok) throw new Error('Не удалось загрузить content.json');
    return res.json();
  }

  function sortedCategories(content) {
    return [...(content.categories || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  function findCategory(content, id) {
    return (content.categories || []).find((c) => c.id === id) || null;
  }

  function bindLangToggle(button) {
    if (!button) return;
    const sync = () => {
      const lang = getLang();
      button.textContent = lang === 'ru' ? 'EN' : 'RU';
      button.setAttribute('aria-label', lang === 'ru' ? 'Switch to English' : 'Переключить на русский');
    };
    sync();
    button.addEventListener('click', () => {
      setLang(getLang() === 'ru' ? 'en' : 'ru');
      sync();
      window.dispatchEvent(new CustomEvent('portfolio:lang'));
    });
  }

  setLang(getLang());

  global.Portfolio = {
    getLang,
    setLang,
    t,
    assetUrl,
    loadContent,
    sortedCategories,
    findCategory,
    bindLangToggle,
    CONTENT_URL,
  };
})(window);
