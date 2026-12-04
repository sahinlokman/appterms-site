(() => {
  const tagId = 'AW-18315029138';
  const visitConversion = tagId + '/zKyhCKuWpcQdEJLVpJ1E';
  const storeConversion = tagId + '/lwnlCMrqosMdEJLVpJ1E';
  const preferenceKey = 'slingjet.google-ads.measurement';
  const attributionKey = 'slingjet.tenjin.web-measurement';
  const query = new URL(location.href).searchParams;
  const isMexicoCampaign = query.get('gad_campaignid') === '24580261095';
  const clickKeys = ['gclid', 'gbraid', 'wbraid'].filter(key => query.get(key)?.trim());
  // A click identifier alone cannot establish the Mexico campaign.
  const unknownGoogle = !query.get('gad_campaignid') && clickKeys.length > 0;
  const expandedKey = 'slingjet.tenjin.google-links';
  const trackingRestricted = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => ['1', 'yes'].includes(String(v)));
  const campaignLinks = unknownGoogle ? {
    android: 'https://track.tenjin.io/v0/click/f2TsWwzihHOFdAxExJ2gQC',
    ios: 'https://track.tenjin.io/v0/click/B5VVchMYooQF8UJyXMnEJ'
  } : {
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
    if (['granted', 'limited', 'disabled'].includes(saved)) preference = saved;
    attributionAllowed = localStorage.getItem(attributionKey) === 'granted' &&
      (!unknownGoogle || localStorage.getItem(expandedKey) === 'granted');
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
  const dialog = document.getElementById('mx-consent');
  const mexico = isMexicoCampaign || /^es-MX$/i.test(navigator.language);
  const prompt = landing && mexico && !trackingRestricted &&
    (!preference || (unknownGoogle && preference === 'granted' && !attributionAllowed)) &&
    location.hash !== '#store-measurement' && typeof dialog?.showModal === 'function';
  // Wait for the initial choice so a new visitor sends only one landing conversion.
  if (!prompt && preference !== 'disabled') initialize();
  if (!panel) return;
  // Use a fixed campaign label. Never forward the original query, referrer or click IDs to Umami.
  let counted = false;

  function measure(name, data) {
    if (!landing || trackingRestricted || preference === 'disabled') return;
    if (!['appterms.site', 'www.appterms.site'].includes(location.hostname)) return;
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
      if (name && data) payload.data = data;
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
    if (name) send(name);
  }
  measure();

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
      if (!tracker || (!isMexicoCampaign && !unknownGoogle) || trackingRestricted || preference !== 'granted' || !attributionAllowed) continue;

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

  const choices = [...controls, ...(dialog?.querySelectorAll('button[data-measurement]') || [])];
  for (const button of choices) {
    button.addEventListener('click', () => {
      const selection = button.dataset.measurement;
      const fromPrompt = dialog?.contains(button);
      if (fromPrompt && !dialog.open) return;
      const changed = selection !== preference || (selection === 'granted' && !attributionAllowed);
      preference = selection;
      attributionAllowed = selection === 'granted';
      try {
        localStorage.setItem(preferenceKey, preference);
        localStorage.setItem(expandedKey, preference);
        localStorage.setItem(attributionKey, preference);
      } catch {
        // Retain the in-memory preference when storage is blocked.
      }

      if (initialized) {
        applyConsent('update', preference === 'granted' ? 'granted' : 'denied');
      } else if (preference !== 'disabled') {
        initialize();
      }
      updateControls();
      if (fromPrompt) {
        measure(selection === 'granted' ? 'consent_accepted' : 'consent_rejected');
        dialog.close();
      } else if (changed) {
        measure(selection === 'granted' ? 'settings_accepted' : 'settings_limited');
      }
    });
  }

  for (const link of document.querySelectorAll('a[data-store]')) {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || trackingRestricted || preference === 'disabled') return;
      gtag('event', 'conversion', { send_to: storeConversion, value: 0, currency: 'TRY' });
      // Record the selected route, never the tracking URL or identifier.
      const viaTenjin = link.href.startsWith('https://track.tenjin.io/v0/click/');
      const data = { route: viaTenjin ? 'tenjin' : 'direct' };
      if (viaTenjin) data.identifier_type = clickKeys.join('+') || 'none';
      measure('store_' + link.dataset.store, data);
    });
  }

  options.hidden = false;
  panel.open = location.hash === '#store-measurement';
  updateControls();
  if (prompt) {
    dialog.addEventListener('close', () => {
      // Escape leaves the choice unset. Keep the default cookieless mode.
      if (!initialized && preference !== 'disabled') initialize();
    });
    dialog.showModal();
    measure('consent_shown');
  }
})();
