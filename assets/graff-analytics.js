/* Graff website analytics. No third-party requests until enabled and accepted. */
(() => {
  'use strict';
  const config = document.currentScript.dataset;
  if (!/^[\da-f-]{36}$/i.test(config.websiteId || '') || !config.tracker) return;
  if (location.hostname !== 'jesgraff.github.io') return;
  let tracker;
  try { tracker = new URL(config.tracker); } catch { return; }
  if (tracker.protocol !== 'https:' || !/(^|\.)umami\.is$/.test(tracker.hostname)) return;
  const langs = ['da','en','de','es','fr','it','no','pl','pt','sv'];
  const labels = {
    da:['Besøgsstatistik','Må vi bruge Umami til at måle sidevisninger, klik, trafikkilde og omtrentligt land? Du kan altid ændre dit valg.','Tillad statistik','Afvis'],
    en:['Website analytics','May we use Umami to measure page views, clicks, traffic source and approximate country? You can change your choice at any time.','Allow analytics','Decline'],
    de:['Webstatistik','Dürfen wir mit Umami Seitenaufrufe, Klicks, Herkunft des Besuchs und ungefähres Land erfassen? Du kannst deine Wahl jederzeit ändern.','Statistik erlauben','Ablehnen'],
    es:['Estadísticas web','¿Podemos usar Umami para medir visitas a páginas, clics, fuente de tráfico y país aproximado? Puedes cambiar tu elección en cualquier momento.','Permitir estadísticas','Rechazar'],
    fr:['Statistiques du site','Pouvons-nous utiliser Umami pour mesurer les pages vues, les clics, la source du trafic et le pays approximatif ? Vous pouvez modifier votre choix à tout moment.','Autoriser les statistiques','Refuser'],
    it:['Statistiche del sito','Possiamo usare Umami per misurare visualizzazioni, clic, provenienza del traffico e paese approssimativo? Puoi cambiare scelta in qualsiasi momento.','Consenti statistiche','Rifiuta'],
    no:['Besøksstatistikk','Kan vi bruke Umami til å måle sidevisninger, klikk, trafikkilde og omtrentlig land? Du kan endre valget ditt når som helst.','Tillat statistikk','Avslå'],
    pl:['Statystyki witryny','Czy możemy użyć Umami do pomiaru odsłon, kliknięć, źródła ruchu i przybliżonego kraju? Możesz zmienić decyzję w każdej chwili.','Zezwól na statystyki','Odrzuć'],
    pt:['Estatísticas do site','Podemos usar o Umami para medir visualizações de páginas, cliques, origem do tráfego e país aproximado? Pode alterar a sua escolha a qualquer momento.','Permitir estatísticas','Recusar'],
    sv:['Besöksstatistik','Får vi använda Umami för att mäta sidvisningar, klick, trafikkälla och ungefärligt land? Du kan ändra ditt val när som helst.','Tillåt statistik','Avböj']
  };
  const pageLang = document.documentElement.lang.split('-')[0];
  const lang = pageLang === 'nb' ? 'no' : langs.includes(pageLang) ? pageLang : 'en';
  const copy = labels[lang];
  const key = 'graff.analytics.consent.v1';
  const readChoice = () => { try { return localStorage.getItem(key); } catch { return null; } };
  let choice = readChoice(), loaded = false;
  const preference = () => choice === 'allow' && navigator.doNotTrack !== '1' && navigator.globalPrivacyControl !== true;
  const root = '/graff-entertainment-web';
  const route = path => path.replace(/^\/graff-entertainment-web(?=\/|$)/, '').replace(/\/index\.html$/, '/');
  const appAt = path => route(path).match(/^\/[a-z]{2}\/apps\/([a-z0-9-]+)(?=\/|$)/)?.[1];
  function cleanPage(value) {
    const src = new URL(value || location.href, location.origin);
    const out = new URL(src.pathname, location.origin);
    for (const k of ['utm_source','utm_medium','utm_campaign','utm_content']) {
      const v = src.searchParams.get(k);
      if (v && /^[a-z][a-z0-9_-]{0,39}$/i.test(v)) out.searchParams.set(k, v);
    }
    return out.href;
  }
  window.graffAnalyticsBeforeSend = (type, payload) => {
    if (!preference() || type !== 'event') return false;
    try {
      payload.url = cleanPage(payload.url);
      if (payload.referrer) {
        const ref = new URL(payload.referrer);
        payload.referrer = /^https?:$/.test(ref.protocol) ? ref.origin : '';
      }
    } catch { return false; }
    return payload;
  };
  function load() {
    if (loaded || !preference()) return;
    loaded = true;
    const script = document.createElement('script');
    script.src = tracker.href;
    script.dataset.websiteId = config.websiteId;
    script.dataset.domains = location.hostname;
    script.dataset.beforeSend = 'graffAnalyticsBeforeSend';
    document.head.append(script);
  }
  function send(name, data) {
    if (!preference() || typeof window.umami?.track !== 'function') return;
    try { Promise.resolve(window.umami.track(name, data)).catch(() => {}); } catch {}
  }
  function click(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const el = event.target instanceof Element && event.target.closest('a[href],button,summary');
    if (!el || el.closest('.graff-analytics-ui') || el.matches(':disabled')) return;
    const app = appAt(location.pathname);
    if (app === 'puslehulen' && el.matches('[data-puzzle-prev],[data-puzzle-next]')) {
      return send('Screenshot gallery navigated', {lang, app, item:el.matches('[data-puzzle-next]') ? 'next' : 'previous'});
    }
    if (app === 'puslehulen' && el.closest('.ge-puzzle-carousel')) {
      return send('Screenshot opened', {lang, app, item:String(Array.from(document.querySelectorAll('.ge-puzzle-carousel figure a')).indexOf(el)+1)});
    }
    if (app === 'find-den-ene' && el.matches('.find-shot-arrow')) {
      const item = el.matches('.find-shot-next') ? 'next' : 'previous';
      return send('Screenshot gallery navigated', {lang, app, item});
    }
    if (el.matches('button.shot')) {
      const i = Array.from(document.querySelectorAll('button.shot')).indexOf(el) + 1;
      return send('Screenshot opened', {lang, app, item: String(i)});
    }
    if (el.matches('.ge-lightbox-prev,.ge-lightbox-next,.ge-lightbox-close')) {
      const action = el.classList.contains('ge-lightbox-prev') ? 'previous' : el.classList.contains('ge-lightbox-next') ? 'next' : 'close';
      return send('Screenshot viewer', {lang, app, item: action});
    }
    if (el.matches('summary')) return; // Meaningful opens are recorded on toggle, including keyboard.
    if (!el.matches('a[href]')) return;
    const href = el.getAttribute('href');
    if (/^mailto:/i.test(href)) return send('Contact email clicked', {lang, placement: el.closest('footer') ? 'footer' : 'page'});
    let url;
    try { url = new URL(href, location.href); } catch { return; }
    const placement = el.closest('footer') ? 'footer' : el.closest('.dropdown-menu') ? 'menu' :
      el.closest('.crumbs') ? 'breadcrumb' : el.closest('header,nav') ? 'header' : 'page';
    if (url.hostname === 'apps.apple.com') {
      const target = app || ({'6831670353':'find-den-ene','6831038615':'laer-klokken-med-drager','6832247317':'towers-away','6847783504':'puslehulen'}[url.pathname.match(/\/id(\d+)/)?.[1]]) || 'other';
      return send('App Store clicked', {lang, app:target, placement: app ? 'detail' : 'home'});
    }
    if (el.closest('.language-flags')) {
      const to = route(url.pathname).split('/')[1];
      if (langs.includes(to)) send('Language selected', {lang, to, page: app || 'general'});
      return;
    }
    if (url.origin !== location.origin) {
      if (/^https?:$/.test(url.protocol)) send('External link clicked', {lang, target:url.hostname, placement});
      return;
    }
    if (!url.pathname.startsWith(root+'/') && url.pathname !== root) return;
    const path = route(url.pathname).replace(/\/$/,'');
    if (path.endsWith('/privatlivspolitik')) return send('Privacy link clicked', {lang, app:appAt(url.pathname)||'general', placement});
    const game = appAt(url.pathname);
    if (game) return send('Game selected', {lang, app:game, placement:el.matches('.game-thumb') ? 'image' : placement === 'page' ? 'button' : placement});
    send('Navigation clicked', {lang, placement, target:path.split('/').filter(Boolean).slice(1).join('/') || 'home'});
  }
  document.addEventListener('click', click, true);
  document.addEventListener('auxclick', click, true);
  const gameplayVideos = new WeakSet();
  document.addEventListener('playing', e => {
    const video = e.target;
    const app = appAt(location.pathname);
    if (!['find-den-ene','puslehulen'].includes(app) || !(video instanceof Element) || !video.matches('video[controls]') ||
        gameplayVideos.has(video) || !preference() || typeof window.umami?.track !== 'function') return;
    gameplayVideos.add(video);
    send('Gameplay video played', {lang, app});
  }, true);
  document.addEventListener('toggle', e => {
    const el = e.target;
    if (!(el instanceof Element) || !el.matches('details[open]')) return;
    if (el.matches('.faq')) {
      const i = Array.from(document.querySelectorAll('details.faq')).indexOf(el) + 1;
      send('FAQ opened',{lang, app:appAt(location.pathname)||'general', item:String(i)});
    } else if (el.matches('.dropdown')) send('Games menu opened', {lang});
  }, true);
  const panel = document.createElement('div');
  panel.className = 'graff-analytics-ui';
  panel.hidden = Boolean(choice);
  panel.style.cssText = 'padding:1rem;margin:1rem auto;max-width:48rem;border:1px solid #637276;border-radius:.5rem;background:#fff;color:#15262b;';
  panel.setAttribute('role','region'); panel.setAttribute('aria-label',copy[0]);
  const p = document.createElement('p'); p.textContent = copy[1]; panel.append(p);
  const button = (label, fn) => {
    const b = document.createElement('button'); b.type='button'; b.textContent=label;
    b.style.marginInlineEnd='.5rem'; b.addEventListener('click',fn); return b;
  };
  const change = button(copy[0], () => { panel.hidden = !panel.hidden; if (!panel.hidden) panel.querySelector('button').focus(); });
  const choose = next => {
    choice=next;
    try { localStorage.setItem(key,next); } catch {}
    panel.hidden=true; change.focus();
    load();
  };
  panel.append(button(copy[2],() => choose('allow')),button(copy[3],() => choose('decline')));
  const footer = document.querySelector('footer');
  if (footer) { footer.before(panel); footer.append(change); } else document.body.append(panel, change);
  window.addEventListener('storage', e => { if (e.key === key) { choice=readChoice(); load(); } });
  load();
})();
