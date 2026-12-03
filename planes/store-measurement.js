(() => {
  const tagId = 'AW-18315029138';
  const visitConversion = tagId + '/zKyhCKuWpcQdEJLVpJ1E';
  const storeConversion = tagId + '/lwnlCMrqosMdEJLVpJ1E';
  const preferenceKey = 'slingjet.google-ads.measurement';
  const attributionKey = 'slingjet.tenjin.web-measurement';
  const query = new URL(location.href).searchParams;
  const isMexicoCampaign = query.get('gad_campaignid') === '24580261095';
  const trackingRestricted = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const campaignLinks = {
    android: 'https://track.tenjin.io/v0/click/fZEf82V3YZ088bOItGWNjm',
    ios: 'https://track.tenjin.io/v0/click/bbRuB20p6n2mHVFb4mGBFB'
  };
  const storeLinks = Array.from(document.querySelectorAll('a[data-store]'), link => ({
    link,
    destination: link.href
  }));
  let preference = '';
  let attributionAllowed = false;
  let initialized = false;

  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'granted' || saved === 'disabled') preference = saved;
    attributionAllowed = localStorage.getItem(attributionKey) === 'granted';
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
    if (landing && !trackingRestricted) {
      gtag('event', 'conversion', { send_to: visitConversion, value: 0, currency: 'TRY' });
    }
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tagId;
    document.head.appendChild(script);
  }

  const panel = document.getElementById('store-measurement');
  const landing = panel && storeLinks.length && /^\/planes\/(index\.html)?$/.test(location.pathname);
  if (preference !== 'disabled') initialize();
  if (!panel) return;
  // Use a fixed campaign label. Never forward the original query, referrer or click IDs to Umami.
  let counted = false;

  function countVisitOrClick(store) {
    if (!landing || trackingRestricted || preference === 'disabled') return;
    if (!['appterms.site', 'www.appterms.site'].includes(location.hostname)) return;
    if ([navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => ['1', 'yes'].includes(String(v)))) return;
    try {
      if (localStorage.getItem('umami.disabled')) return;
    } catch {
      // Storage may be blocked. No identifier is needed.
    }
    const google = ['gclid', 'wbraid', 'gbraid'].some(key => query.get(key));
    const campaign = isMexicoCampaign ? 'slingjet_mx' : google ? 'google_unspecified' : '';
    const url = '/planes/' + (campaign ? '?utm_source=google&utm_medium=paid&utm_campaign=' + campaign : '');
    // The collector permits only Content-Type on cross-origin requests.
    const send = name => {
      const payload = {
        website: 'e9923d63-e4dc-4081-88ee-949d1e4c700e',
        hostname: location.hostname, language: navigator.language,
        screen: window.screen.width + 'x' + window.screen.height,
        url, title: 'Slingjet', referrer: '', name
      };
      fetch('https://stats.roomivo.online/api/send', {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'event', payload })
      }).catch(() => {});
    };
    if (!counted) {
      counted = true;
      send();
    }
    if (store === 'android' || store === 'ios') send('store_' + store);
  }
  countVisitOrClick();

  const options = document.getElementById('measurement-options');
  const controls = options.querySelectorAll('button[data-measurement]');

  function updateControls() {
    for (const button of controls) {
      const selected = button.dataset.measurement === preference;
      button.setAttribute('aria-pressed', String(selected && (preference !== 'granted' || attributionAllowed)));
    }
    for (const { link, destination } of storeLinks) {
      link.href = destination;
      const tracker = campaignLinks[link.dataset.store];
      if (!tracker || !isMexicoCampaign || trackingRestricted || preference !== 'granted' || !attributionAllowed) continue;

      const url = new URL(tracker);
      url.searchParams.set('redirect_url', destination);
      for (const [source, target] of [['gclid', 'click_id'], ['gbraid', 'tenjin_parameter_0'], ['wbraid', 'tenjin_parameter_1']]) {
        const value = query.get(source);
        if (value) url.searchParams.set(target, value);
      }
      url.searchParams.set('jsr', 'true');
      link.href = url.href;
    }
  }

  for (const button of controls) {
    button.addEventListener('click', () => {
      const selection = button.dataset.measurement;
      preference = selection;
      attributionAllowed = selection === 'granted';
      try {
        localStorage.setItem(preferenceKey, preference);
        localStorage.setItem(attributionKey, preference);
      } catch {
        // Retain the in-memory preference when storage is blocked.
      }

      if (initialized) {
        applyConsent('update', preference === 'granted' ? 'granted' : 'denied');
      } else if (preference === 'granted') {
        initialize();
      }
      updateControls();
      countVisitOrClick();
    });
  }

  for (const link of document.querySelectorAll('a[data-store]')) {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || preference === 'disabled') return;
      gtag('event', 'conversion', { send_to: storeConversion, value: 0, currency: 'TRY' });
      countVisitOrClick(link.dataset.store);
    });
  }

  options.hidden = false;
  panel.open = location.hash === '#store-measurement' ||
    (isMexicoCampaign && !trackingRestricted && preference !== 'disabled' && !attributionAllowed);
  updateControls();
})();
