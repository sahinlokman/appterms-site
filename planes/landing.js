(() => {
  const translations = {
    en: {
      title: 'Slingjet | Launch and fly',
      headline: 'Launch.',
      headlineAccent: 'Fly!',
      intro: 'A slingshot, a plane and a giant world to explore. Fly through rings, dodge obstacles and upgrade your plane after each flight.',
      android: 'Download for Android',
      ios: 'Download for iPhone',
      routes: 'Choose your flight path',
      routesIntro: 'From giant toys to balloons at the harbor, each route has its own obstacles.',
      toy: 'The toy store',
      garden: 'The garden',
      harbor: 'The harbor',
      heroAlt: 'A blue plane takes off between toys and blocks',
      toyAlt: 'The plane flies past a giant teddy bear',
      gardenAlt: 'The plane flies toward a ring in the garden',
      harborAlt: 'Colorful balloons rise along the flight path in the harbor',
      measurement: 'Google Ads measurement',
      measurementInfo: 'Google Ads measures clicks to the stores without advertising cookies by default. You can allow measurement cookies or stop sending these clicks to Google Ads.',
      googlePrivacy: 'How Google uses this data',
      decline: 'Turn off measurement',
      allow: 'Allow measurement cookies',
      privacy: 'Privacy',
      terms: 'Terms',
      support: 'Support',
      language: 'Language',
      download: 'Download Slingjet',
      information: 'Game information'
    },
    tr: {
      title: 'Slingjet | Fırlat ve uç',
      headline: 'Fırlat.',
      headlineAccent: 'Uç!',
      intro: 'Bir sapan, bir uçak ve keşfedilecek dev bir dünya. Halkalardan geç, engelleri aş ve her uçuştan sonra uçağını geliştir.',
      android: 'Android için indir',
      ios: 'iPhone için indir',
      routes: 'Uçuş rotanı seç',
      routesIntro: 'Oyuncakçıdaki dev oyuncaklardan limandaki balonlara kadar her rotanın kendine özgü engelleri var.',
      toy: 'Oyuncakçı',
      garden: 'Bahçe',
      harbor: 'Liman',
      heroAlt: 'Oyuncaklar ve bloklar arasında havalanan mavi uçak',
      toyAlt: 'Uçak dev bir oyuncak ayının yanından geçiyor',
      gardenAlt: 'Uçak bahçedeki bir halkaya doğru uçuyor',
      harborAlt: 'Renkli balonlar limandaki uçuş rotası boyunca yükseliyor',
      measurement: 'Google Ads ölçümü',
      measurementInfo: 'Google Ads mağazaya giden tıklamaları varsayılan olarak reklam çerezi olmadan ölçer. Ölçüm çerezlerine izin verebilir veya tıklamaların Google Ads’e gönderilmesini kapatabilirsin.',
      googlePrivacy: 'Google bu verileri nasıl kullanır?',
      decline: 'Ölçümü kapat',
      allow: 'Ölçüm çerezlerine izin ver',
      privacy: 'Gizlilik',
      terms: 'Koşullar',
      support: 'Destek',
      language: 'Dil',
      download: 'Slingjet’i indir',
      information: 'Oyun bilgileri'
    }
  };

  const languageMenu = document.querySelector('.languages');
  const links = languageMenu.querySelectorAll('a');
  const fields = [
    { nodes: document.querySelectorAll('[data-copy]'), key: 'copy', property: 'textContent' },
    { nodes: document.querySelectorAll('[data-alt]'), key: 'alt', attribute: 'alt' },
    { nodes: document.querySelectorAll('[data-label]'), key: 'label', attribute: 'aria-label' }
  ];
  const spanish = { title: document.title };

  for (const { nodes, key, property, attribute } of fields) {
    for (const node of nodes) {
      spanish[node.dataset[key]] = property ? node[property] : node.getAttribute(attribute);
    }
  }

  function render(lang) {
    const copy = translations[lang] || spanish;
    document.title = copy.title;
    document.documentElement.lang = lang === 'es' ? 'es-MX' : lang;

    for (const { nodes, key, property, attribute } of fields) {
      for (const node of nodes) {
        const value = copy[node.dataset[key]];
        if (property) node[property] = value;
        else node.setAttribute(attribute, value);
      }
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

  const requested = new URL(location.href).searchParams.get('lang');
  const browserLanguage = navigator.language.toLowerCase().split('-')[0];
  const supported = ['es', 'en', 'tr'];
  if (supported.includes(requested)) render(requested);
  else render(supported.includes(browserLanguage) ? browserLanguage : 'es');
  languageMenu.hidden = false;
})();
