(() => {
  const tagId = 'AW-18315029138';
  const destination = tagId + '/lwnlCMrqosMdEJLVpJ1E';
  const consent = document.getElementById('measure-clicks');
  const panel = document.getElementById('store-measurement');
  let initialized = false;

  if (navigator.language.toLowerCase().startsWith('tr')) {
    panel.lang = 'tr';
    document.getElementById('measurement-label').textContent =
      'Google Ads’in mağaza tıklamalarımı ölçmesine izin veriyorum';
    document.getElementById('measurement-info').textContent =
      'Bu ziyaret için isteğe bağlıdır. Google, hangi reklamların mağaza ziyaretine yol açtığını ölçmek için çerezleri ve reklam tıklama kimliklerini kullanabilir. İzni istediğiniz zaman kapatabilirsiniz.';
    document.getElementById('measurement-privacy').textContent = 'Google bu verileri nasıl kullanır?';
  }
  consent.checked = false;
  panel.hidden = false;

  function gtag() {
    window.dataLayer.push(arguments);
  }

  consent.addEventListener('change', () => {
    if (!consent.checked && !initialized) return;
    const state = consent.checked ? 'granted' : 'denied';
    window.dataLayer = window.dataLayer || [];
    gtag('consent', initialized ? 'update' : 'default', {
      ad_storage: state,
      ad_user_data: state,
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    if (initialized || !consent.checked) return;
    initialized = true;
    gtag('js', new Date());
    gtag('config', tagId, {
      cookie_domain: 'none',
      cookie_path: '/planes',
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
    document.head.appendChild(script);
  });

  for (const link of document.querySelectorAll('a[data-store]')) {
    link.addEventListener('click', () => {
      if (initialized && consent.checked) {
        gtag('event', 'conversion', {send_to: destination, value: 0, currency: 'TRY'});
      }
    });
  }
})();
