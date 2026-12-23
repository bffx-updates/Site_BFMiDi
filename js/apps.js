/* Página Apps: põe no alto da lista a versão do aparelho de quem está vendo,
   com o botão cheio. ?plataforma=web|windows|mac|ios|android força a escolha
   (links de suporte). Sem este arquivo a lista fica inteira, na ordem do HTML. */
(function () {
  'use strict';
  var list = document.getElementById('gets');
  if (!list) return;
  var ALIAS = { web: 'online', online: 'online', navegador: 'online', windows: 'windows', win: 'windows', mac: 'mac', macos: 'mac', ios: 'ios', iphone: 'ios', ipad: 'ios', android: 'android' };
  function detect() {
    var nav = navigator, ua = nav.userAgent || '', plat = (nav.userAgentData && nav.userAgentData.platform) || nav.platform || '';
    if (/android/i.test(ua) || /android/i.test(plat)) return 'android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
    /* O iPad se apresenta como Mac; quem entrega é o toque. */
    if (/mac/i.test(plat) || /macintosh/i.test(ua)) return nav.maxTouchPoints > 1 ? 'ios' : 'mac';
    if (/win/i.test(plat) || /windows/i.test(ua)) return 'windows';
    return 'online';
  }
  var asked = ALIAS[(new URLSearchParams(location.search).get('plataforma') || '').toLowerCase()];
  var li = list.querySelector('[data-plat="' + (asked || detect()) + '"]');
  list.insertBefore(li, list.firstChild);
  li.className = 'is-mine';
  li.querySelector('.btn').className = 'btn';
  if (!asked) li.querySelector('h2').insertAdjacentHTML('beforeend', ' <span class="mine">para este aparelho</span>');
})();
