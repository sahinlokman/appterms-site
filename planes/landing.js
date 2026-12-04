(() => {
  const translations = {
    es: {
      description: 'Lanza tu avión, atraviesa aros y esquiva obstáculos en Slingjet. Descárgalo para Android o iPhone.',
      intro: 'Lanza tu avión, atraviesa aros y esquiva obstáculos.',
      appStore: 'Descárgalo en el App Store',
      googlePlay: 'Descargar en Google Play',
      measurement: 'Medición de anuncios',
      measurementInfo: 'Google Ads mide por separado las visitas a esta página y los clics hacia las tiendas sin cookies de publicidad de forma predeterminada. Si permites la medición, Google podrá usar cookies y los enlaces de anuncios de Google compatibles podrán pasar por Tenjin para relacionar las visitas a la tienda con las instalaciones del juego. Nuestro contador Umami registra visitas y clics por campaña. Puedes desactivar la medición cuando quieras.',
      googlePrivacy: 'Cómo usa Google estos datos',
      limited: 'Medir sin cookies publicitarias',
      decline: 'Desactivar medición',
      allow: 'Permitir medición de anuncios',
      privacy: 'Privacidad',
      terms: 'Términos',
      support: 'Soporte',
      language: 'Idioma',
      download: 'Descarga Slingjet',
      information: 'Información del juego'
    },
    tr: {
      description: 'Slingjet’te uçağını fırlat, halkalardan geç ve engelleri aş. Android veya iPhone için indir.',
      intro: 'Uçağını fırlat, halkalardan geç ve engelleri aş.',
      appStore: 'App Store’dan indirin',
      googlePlay: 'Google Play’den indirin',
      measurement: 'Reklam ölçümü',
      measurementInfo: 'Google Ads bu sayfanın açılmasını ve mağaza tıklamalarını ayrı ayrı, varsayılan olarak reklam çerezi olmadan ölçer. Ölçüme izin verirsen Google çerez kullanabilir. Desteklenen Google reklamlarından açılan mağaza bağlantıları, mağaza ziyaretini oyun kurulumuyla eşleştirmek için Tenjin üzerinden geçer. Umami ile ziyaretleri ve mağaza tıklamalarını kampanya bazında ayrıca sayıyoruz. Ölçümü istediğin zaman kapatabilirsin.',
      googlePrivacy: 'Google bu verileri nasıl kullanır?',
      limited: 'Reklam çerezi olmadan ölç',
      decline: 'Ölçümü kapat',
      allow: 'Reklam ölçümüne izin ver',
      privacy: 'Gizlilik',
      terms: 'Koşullar',
      support: 'Destek',
      language: 'Dil',
      download: 'Slingjet’i indir',
      information: 'Oyun bilgileri'
    }
  };

  const languageMenu = document.querySelector('.languages');
  const links = [...languageMenu.querySelectorAll('a')];
  const description = document.querySelector('[data-description]');
  const copyFields = [...document.querySelectorAll('[data-copy]')];
  const labelFields = [...document.querySelectorAll('[data-label]')];
  const badges = [...document.querySelectorAll('[data-store-badge]')].map(image => ({
    image,
    source: image.getAttribute('src')
  }));
  const english = { description: description.content };

  for (const node of copyFields) english[node.dataset.copy] = node.textContent;
  for (const node of labelFields) english[node.dataset.label] = node.getAttribute('aria-label');

  for (const { image } of badges) english[image.dataset.storeBadge] = image.alt;

  function render(lang) {
    const copy = translations[lang] || english;
    document.documentElement.lang = lang === 'es' ? 'es-MX' : lang;
    description.content = copy.description;

    for (const node of copyFields) node.textContent = copy[node.dataset.copy];
    for (const node of labelFields) node.setAttribute('aria-label', copy[node.dataset.label]);

    for (const { image, source } of badges) {
      image.alt = copy[image.dataset.storeBadge];
      image.src = source.replace('-en.', '-' + lang + '.');
    }

    for (const link of links) {
      const url = new URL(location.href);
      url.searchParams.set('lang', link.lang);
      link.href = url.href;
      if (link.lang === lang) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }

    for (const link of document.querySelectorAll('[data-legal]')) {
      link.hash = lang === 'es' && link.dataset.legal !== 'privacy' ? 'en' : lang;
    }
  }

  for (const link of links) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.replaceState(history.state, '', link.href);
      render(link.lang);
    });
  }

  const supported = links.map(link => link.lang);
  const requested = new URL(location.href).searchParams.get('lang');
  const mxAd = new URL(location.href).searchParams.get('gad_campaignid') === '24580261095';
  const preferredLanguages = [...(navigator.languages || []), navigator.language];
  const browserLanguage = preferredLanguages
    .filter(Boolean)
    .map(language => language.toLowerCase().split('-')[0])
    .find(language => supported.includes(language));

  render(supported.includes(requested) ? requested : mxAd ? 'es' : browserLanguage || 'en');
  languageMenu.hidden = false;
})();
