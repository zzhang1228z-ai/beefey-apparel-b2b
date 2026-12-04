/* Beefey conversion tracking — GA4 events + optional Clarity loader.
 *
 * Events emitted:
 *   whatsapp_click     every a[href] pointing at wa.me / api.whatsapp.com
 *   catalog_download   every link to a .pdf (catalog, lookbook, certificates)
 *   email_click        every mailto: link
 *   phone_click        every tel: link
 *   form_submit        the inquiry form on /contact
 *   generate_lead      once, on /thank-you
 *
 * Add your Microsoft Clarity project id below to switch heatmaps on.
 * Leave it empty and the loader is skipped — no placeholder traffic is sent.
 */
(function () {
  'use strict';

  var CLARITY_PROJECT_ID = ''; // e.g. 'abcd1234ef'

  var GA_ID = 'G-XWFSL5EVKW';

  function pagePath() {
    return window.location.pathname || '/';
  }

  function sectionOf(el) {
    var node = el;
    while (node && node !== document.body) {
      if (node.id) return node.id;
      var cls = node.className;
      if (typeof cls === 'string' && cls.trim()) {
        return cls.trim().split(/\s+/).slice(0, 2).join('.');
      }
      node = node.parentElement;
    }
    return 'body';
  }

  function track(name, params) {
    var payload = Object.assign(
      { page_path: pagePath(), transport_type: 'beacon' },
      params || {}
    );
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, payload);
    }
    // Queue in dataLayer too, so the event survives even if gtag loads late.
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, payload));
  }

  function linkText(el) {
    var t = (el.getAttribute('aria-label') || el.textContent || '').trim();
    return t.replace(/\s+/g, ' ').slice(0, 60);
  }

  function onClick(event) {
    var el = event.target;
    while (el && el !== document && !(el.tagName === 'A' && el.getAttribute('href'))) {
      el = el.parentElement;
    }
    if (!el || el === document) return;

    var href = el.getAttribute('href') || '';
    var common = {
      link_url: href.slice(0, 300),
      link_text: linkText(el),
      link_section: sectionOf(el)
    };

    if (href.indexOf('wa.me') !== -1 || href.indexOf('api.whatsapp.com') !== -1) {
      track('whatsapp_click', common);
    } else if (/\.pdf(\?|#|$)/i.test(href)) {
      var file = href.split('/').pop().split(/[?#]/)[0];
      track('catalog_download', Object.assign({ file_name: file }, common));
    } else if (href.indexOf('mailto:') === 0) {
      track('email_click', common);
    } else if (href.indexOf('tel:') === 0) {
      track('phone_click', common);
    }
  }

  function onSubmit(event) {
    var form = event.target;
    if (!form || form.tagName !== 'FORM') return;
    track('form_submit', {
      form_id: form.id || '(no id)',
      form_destination: (form.getAttribute('action') || '').split('/')[2] || '(none)'
    });
  }

  function init() {
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);

    if (/\/thank-you(\.html)?\/?$/.test(window.location.pathname)) {
      track('generate_lead', { lead_type: 'inquiry_form' });
    }

    if (CLARITY_PROJECT_ID) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', CLARITY_PROJECT_ID);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
