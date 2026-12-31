(() => {
  const analyticsKey = 'fys-analytics-preference';
  const marketingKey = 'fys-marketing-preference';
  const measurementId = 'G-DW6E1P5ZBN';
  const pixelId = '1530006629025277';
  const productionOrigin = 'https://fixyoursound.com';
  const canLoadProviders = location.origin === productionOrigin;
  const panel = document.querySelector('[data-measurement-panel]');
  const settings = document.querySelector('[data-measurement-settings]');
  const form = panel.querySelector('form');
  const analytics = form.elements.namedItem('analytics');
  const marketing = form.elements.namedItem('marketing');

  function readChoice(key) {
    try {
      const value = localStorage.getItem(key);
      return value === 'allow' || value === 'deny' ? value : null;
    } catch {
      return null;
    }
  }

  function saveChoice(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // This page still honors the choice when storage is unavailable.
    }
  }

  let analyticsChoice = readChoice(analyticsKey);
  let marketingChoice = readChoice(marketingKey);
  let googleLoaded = false;
  let metaLoaded = false;

  function openPanel() {
    analytics.checked = analyticsChoice === 'allow';
    marketing.checked = marketingChoice === 'allow';
    panel.hidden = false;
    analytics.focus();
  }

  function applyChoices(allowAnalytics, allowMarketing) {
    analyticsChoice = allowAnalytics ? 'allow' : 'deny';
    marketingChoice = allowMarketing ? 'allow' : 'deny';
    saveChoice(analyticsKey, analyticsChoice);
    saveChoice(marketingKey, marketingChoice);
    panel.hidden = true;
    settings.focus({ preventScroll: true });
    updateCheckoutLinks();
    if (canLoadProviders) {
      applyProviders();
    }
  }

  function loadScript(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function loadGoogle() {
    googleLoaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    const page = new URL(location.pathname, productionOrigin);
    if (page.pathname === '/bassphat.html') page.search = campaign;
    const referrer = document.referrer ? new URL(document.referrer) : null;
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: page.href,
      page_referrer: referrer ? referrer.origin + referrer.pathname : ''
    });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`);
  }

  function loadMeta() {
    metaLoaded = true;
    const fbq = window.fbq = function (...args) {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, args);
      else fbq.queue.push(args);
    };
    window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', pixelId);
    fbq('track', 'PageView');
  }

  function applyProviders() {
    window[`ga-disable-${measurementId}`] = analyticsChoice !== 'allow';
    if ((googleLoaded && analyticsChoice !== 'allow') || (metaLoaded && marketingChoice !== 'allow')) {
      if (metaLoaded && marketingChoice !== 'allow') window.fbq('consent', 'revoke');
      location.reload();
      return;
    }
    if (analyticsChoice === 'allow' && !googleLoaded) loadGoogle();
    if (marketingChoice === 'allow' && !metaLoaded) loadMeta();
  }

  function refreshChoices() {
    const nextAnalytics = readChoice(analyticsKey);
    const nextMarketing = readChoice(marketingKey);
    if (nextAnalytics === analyticsChoice && nextMarketing === marketingChoice) return;
    analyticsChoice = nextAnalytics;
    marketingChoice = nextMarketing;
    updateCheckoutLinks();
    if (canLoadProviders) applyProviders();
  }

  const campaignName = 'bassphat_full_2027q1';
  const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  const creatives = new Set([
    'youtube/organic_video/fys_anchor',
    'youtube/organic_video/jwt_bridge',
    'tiktok/organic_video/where_is_the_808',
    'instagram/organic_social/where_is_the_808',
    'instagram/paid_social/reel_a_same_808',
    'instagram/paid_social/reel_b_where_did_the_bass_go',
    'tiktok/paid_social/spark_proof'
  ]);

  function acceptedCampaign() {
    const query = new URLSearchParams(location.search);
    const [source, medium, campaign, creative] = campaignKeys.map(key => query.get(key));
    if (campaign !== campaignName || !creatives.has(`${source}/${medium}/${creative}`)) return '';
    if (campaignKeys.some(key => query.getAll(key).length !== 1)) return '';
    return new URLSearchParams(campaignKeys.map(key => [key, query.get(key)])).toString();
  }

  const campaign = acceptedCampaign();
  const seen = new Set();
  const buyLinks = new Map(Array.from(document.querySelectorAll('[data-bassphat-buy]'), link => [link, link.href]));

  function updateCheckoutLinks() {
    for (const [link, baseHref] of buyLinks) {
      const destination = new URL(baseHref);
      if (analyticsChoice === 'allow' && campaign) destination.search = campaign;
      link.href = destination.href;
    }
  }

  for (const player of document.querySelectorAll('[data-demo] :is(audio, video)')) {
    player.addEventListener('playing', () => {
      const demo = player.closest('[data-demo]').dataset.demo;
      if (!googleLoaded || analyticsChoice !== 'allow' || seen.has(demo)) return;
      seen.add(demo);
      gtag('event', 'audio_demo_play', { item_id: 'bassphat', demo });
    });
  }

  for (const link of buyLinks.keys()) {
    const reportClick = options => gtag('event', 'checkout_click', {
      item_id: 'bassphat',
      placement: link.dataset.bassphatBuy,
      ...options
    });
    let navigating = false;
    link.addEventListener('auxclick', event => {
      if (event.button === 1 && googleLoaded && analyticsChoice === 'allow') reportClick();
    });
    link.addEventListener('click', event => {
      if (event.defaultPrevented || !googleLoaded || analyticsChoice !== 'allow') return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        reportClick();
        return;
      }
      event.preventDefault();
      if (navigating) return;
      navigating = true;
      let departed = false;
      const navigate = () => {
        if (departed) return;
        departed = true;
        location.assign(link.href);
      };
      window.setTimeout(navigate, 350);
      reportClick({ event_callback: navigate, event_timeout: 350 });
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) navigating = false;
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    applyChoices(analytics.checked, marketing.checked);
  });
  form.querySelector('[data-measurement-decline]').addEventListener('click', () => applyChoices(false, false));
  settings.addEventListener('click', openPanel);
  window.addEventListener('storage', event => {
    if (event.key === analyticsKey || event.key === marketingKey || event.key === null) refreshChoices();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refreshChoices();
  });

  settings.hidden = false;
  updateCheckoutLinks();
  if (!analyticsChoice || !marketingChoice) {
    analytics.checked = analyticsChoice === 'allow';
    marketing.checked = marketingChoice === 'allow';
    panel.hidden = false;
  }
  if (canLoadProviders) applyProviders();
})();
