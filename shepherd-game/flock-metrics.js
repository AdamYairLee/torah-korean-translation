// Optional, game-only measurement. No Google requests or event backlog before opt-in.
(() => {
  'use strict';
  const container = 'GTM-KMHRVDJX';
  const stream = 'G-5FVR84ZGCJ';
  const key = 'shepherd.analytics.v1';
  const disable = 'ga-disable-' + stream;
  const copy = {
    ko: ['게임 이용 통계', 'Google 애널리틱스 쿠키를 사용해 방문, 게임 시작, 탐험과 오류를 측정해도 될까요? 광고용으로 사용하지 않습니다. 거절해도 플레이할 수 있고 설정에서 언제든 변경할 수 있습니다.', '거절', '허용', '꺼짐', '켜짐', 'Google의 데이터 처리 안내'],
    en: ['Game analytics', 'May we use Google Analytics cookies to measure visits, game starts, exploration and errors? We do not use these for ads. You can play without sharing and change your choice in Settings.', 'Decline', 'Allow', 'Off', 'On', 'How Google uses data'],
    he: ['נתוני שימוש במשחק', 'האם לאפשר שימוש בעוגיות של Google Analytics למדידת ביקורים, התחלות משחק, סיורים ותקלות? הנתונים לא ישמשו אותנו לפרסום. אפשר לשחק גם ללא אישור ולשנות את הבחירה בהגדרות בכל עת.', 'דחייה', 'אישור', 'כבוי', 'פעיל', 'כיצד Google משתמשת בנתונים']
  };
  const language = () => window.ShepherdI18n?.getLanguage() || 'en';
  const panel = document.getElementById('metricsChoice');
  const settings = document.getElementById('metricsSettings');
  let choice = null, loaded = false;
  try { choice = localStorage.getItem(key); } catch {}
  const enabled = () => choice === 'yes';
  function gtag() { (window.dataLayer ||= []).push(arguments); }
  function apply() {
    const active = enabled();
    window[disable] = !active;
    if (!active && !loaded) return;
    gtag('consent', loaded ? 'update' : 'default', {
      analytics_storage: active ? 'granted' : 'denied',
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    if (!active || loaded) return;
    loaded = true;
    // The published container already configures the GA4 stream and page_view.
    gtag('set', {allow_google_signals:false, allow_ad_personalization_signals:false});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + container;
    document.head.appendChild(tag);
  }
  function labels() {
    const lang = language(), c = copy[lang] || copy.en;
    panel.dir = lang === 'he' ? 'rtl' : 'ltr';
    panel.lang = lang;
    panel.querySelector('h2').textContent = c[0];
    panel.querySelector('p').textContent = c[1];
    panel.querySelector('a').textContent = c[6];
    panel.querySelector('[value=no]').textContent = c[2];
    panel.querySelector('[value=yes]').textContent = c[3];
    settings.textContent = c[0] + ' · ' + c[enabled() ? 5 : 4];
  }
  function offer() {
    labels();
    if (!choice && document.getElementById('languageGate').classList.contains('hidden') &&
        document.getElementById('titleScreen').classList.contains('active') && !panel.open)
      panel.showModal?.();
  }
  settings.onclick = () => { labels(); panel.showModal?.(); };
  panel.addEventListener('keydown', e => e.stopPropagation());
  for (const button of panel.querySelectorAll('button')) {
    button.onclick = () => panel.close(button.value);
  }
  panel.addEventListener('close', () => {
    const next = panel.returnValue;
    panel.returnValue = '';
    if (next !== 'yes' && next !== 'no') return;
    choice = next;
    try { localStorage.setItem(key,choice); } catch {}
    apply();
    labels();
  });
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return;
    choice = e.newValue;
    apply();
    labels();
    if (panel.open) panel.close('');
  });
  window.addEventListener('shepherd:language-changed', offer);
  document.addEventListener('DOMContentLoaded', offer);
  window.shepherdEvent = (name, params = {}) => {
    if (!enabled()) return;
    try {
      gtag('event', name, { ...params, game_language:language(), send_to:stream });
    } catch { /* Analytics must never interrupt play. */ }
  };
  apply();
})();
