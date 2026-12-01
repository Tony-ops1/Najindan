// NajinDan: beleženje obiskov v GA4 samo po prostovoljni privolitvi.
// Brez privolitve se Googlova analitična skripta niti ne naloži.
(function () {
  'use strict';
  const KEY = 'najindan-analytics-consent-v1';
  const measurementId = window.NAJINDAN_FIREBASE_CONFIG?.measurementId || '';
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) return;
  let active = false;
  let banner = null;
  let choice;
  try { choice = localStorage.getItem(KEY); } catch (_) {}

  function startAnalytics() {
    if (active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    // Default denied even though no tag is loaded prior to consent.
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    // Never send invitation tokens, user IDs, query strings, hashes or personal
    // wedding details to GA4. Only the public app path is measured.
    const safePage = location.origin + location.pathname;
    window.gtag('config', measurementId, {
      send_page_view: false,
      page_location: safePage,
      page_referrer: '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    window.gtag('event', 'page_view', {
      page_location: safePage,
      page_referrer: '',
      page_title: 'NajinDan'
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
  }

  function removeBanner() {
    if (banner) banner.remove();
    banner = null;
  }

  function setChoice(allowed) {
    try { localStorage.setItem(KEY, allowed ? 'yes' : 'no'); } catch (_) {}
    removeBanner();
    if (allowed) startAnalytics();
    else if (active) {
      // If the user withdraws consent, stop future requests by reloading the page
      // without the GA tag. Previously sent data can't be retracted in the browser.
      location.reload();
    }
  }

  function showBanner() {
    removeBanner();
    banner = document.createElement('div');
    banner.className = 'nd-analytics-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Nastavitve analitike');
    banner.innerHTML =
      '<div class="nd-analytics-copy"><strong>Obiski NajinDan</strong>' +
      '<p>Ali dovoliš statistiko obiskov prek Google Analytics? ' +
      'To je neobvezno in ne vpliva na uporabo aplikacije. ' +
      '<a href="./politika-zasebnosti.html">Več o zasebnosti</a>.</p></div>' +
      '<div class="nd-analytics-actions">' +
      '<button type="button" class="nd-analytics-deny">Zavrnem</button>' +
      '<button type="button" class="nd-analytics-allow">Dovolim</button></div>';
    banner.querySelector('.nd-analytics-deny').addEventListener('click', () => setChoice(false));
    banner.querySelector('.nd-analytics-allow').addEventListener('click', () => setChoice(true));
    document.body.appendChild(banner);
  }

  document.addEventListener('click', event => {
    if (event.target.closest('[data-analytics-settings]')) showBanner();
  });

  window.NAJINDAN_ANALYTICS = { showSettings: showBanner };
  if (choice === 'yes') startAnalytics();
  if (choice !== 'yes' && choice !== 'no') showBanner();

  // Privacy page can link back here to change or withdraw a previous choice.
  const currentUrl = new URL(location.href);
  if (currentUrl.searchParams.has('analytics-settings')) {
    currentUrl.searchParams.delete('analytics-settings');
    history.replaceState(null, '', currentUrl.pathname + currentUrl.search + currentUrl.hash);
    showBanner();
  }
})();
