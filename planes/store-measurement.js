(() => {
  const tagId = 'AW-18315029138';
  const conversion = tagId + '/lwnlCMrqosMdEJLVpJ1E';
  const preferenceKey = 'slingjet.google-ads.measurement';
  const panel = document.getElementById('store-measurement');
  const options = document.getElementById('measurement-options');
  const controls = options.querySelectorAll('button[data-measurement]');
  let preference = '';
  let initialized = false;

  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'granted' || saved === 'disabled') preference = saved;
  } catch {
    // The visitor can still change the preference for this page.
  }

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function applyConsent(command, adConsent) {
    gtag('consent', command, {
      ad_storage: adConsent,
      ad_user_data: adConsent,
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
  }

  function initialize() {
    window.dataLayer = window.dataLayer || [];
    applyConsent('default', 'denied');
    gtag('set', 'ads_data_redaction', true);
    if (preference === 'granted') applyConsent('update', 'granted');
    gtag('js', new Date());
    gtag('config', tagId, {
      cookie_domain: 'none',
      cookie_path: '/planes',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      send_page_view: false
    });

    initialized = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
    document.head.appendChild(script);
  }

  function updateControls() {
    for (const button of controls) {
      button.setAttribute('aria-pressed', String(button.dataset.measurement === preference));
    }
  }

  for (const button of controls) {
    button.addEventListener('click', () => {
      const selection = button.dataset.measurement;
      if (selection === preference) return;

      preference = selection;
      try {
        localStorage.setItem(preferenceKey, preference);
      } catch {
        // Retain the in-memory preference when storage is blocked.
      }

      if (initialized) {
        applyConsent('update', preference === 'granted' ? 'granted' : 'denied');
      } else if (preference === 'granted') {
        initialize();
      }
      updateControls();
    });
  }

  for (const link of document.querySelectorAll('a[data-store]')) {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || preference === 'disabled') return;
      gtag('event', 'conversion', { send_to: conversion, value: 0, currency: 'TRY' });
    });
  }

  document.querySelector('a[href="#store-measurement"]').addEventListener('click', () => {
    panel.open = true;
  });
  options.hidden = false;
  panel.open = !preference || location.hash === '#store-measurement';
  updateControls();
  if (preference !== 'disabled') initialize();
})();
