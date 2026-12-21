/* ThiBoost NP — proposition de traduction (Google Traduction de site) */
(function () {
  'use strict';
  var LANGS = [['fr','Français'],['en','English'],['es','Español'],['pt','Português'],['ar','العربية'],['de','Deutsch'],['it','Italiano'],['zh-CN','中文'],['ru','Русский']];
  var STR = {
    en:['This site is in French. Translate it to English?','Translate','No thanks'],
    es:['Este sitio está en francés. ¿Traducirlo al español?','Traducir','No, gracias'],
    pt:['Este site está em francês. Traduzir para português?','Traduzir','Não, obrigado'],
    de:['Diese Seite ist auf Französisch. Ins Deutsche übersetzen?','Übersetzen','Nein danke'],
    it:['Questo sito è in francese. Tradurlo in italiano?','Traduci','No grazie'],
    ar:['هذا الموقع باللغة الفرنسية. هل تريد ترجمته إلى العربية؟','ترجمة','لا، شكراً'],
    'zh-CN':['本网站为法语。是否翻译成中文？','翻译','不用了'],
    ru:['Этот сайт на французском. Перевести на русский?','Перевести','Нет, спасибо']
  };
  var KEY = 'tb-tr-dismiss';
  var isBot = /bot|crawl|spider|slurp|lighthouse|headless|prerender/i.test(navigator.userAgent || '');

  function getCookie(n){ var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  function setCookie(v){
    var base = '; path=/'; document.cookie = 'googtrans=' + v + base;
    var h = location.hostname; if (h && h.indexOf('.') > -1) document.cookie = 'googtrans=' + v + base + '; domain=' + h;
  }
  function clearCookie(){
    var past = '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie = 'googtrans' + past;
    var h = location.hostname; if (h) { document.cookie = 'googtrans' + past + '; domain=' + h; document.cookie = 'googtrans' + past + '; domain=.' + h; }
  }
  function current(){ var m = getCookie('googtrans').match(/\/fr\/([\w-]+)/); return m ? m[1] : 'fr'; }
  function dismissed(){ try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function dismiss(){ try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function choose(l){ if (l === 'fr') clearCookie(); else setCookie('/fr/' + l); location.reload(); }
  function langName(code){ for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === code) return LANGS[i][1]; return code; }

  function loadWidget(){
    var holder = document.createElement('div');
    holder.id = 'google_translate_element'; holder.style.display = 'none'; holder.className = 'notranslate';
    document.body.appendChild(holder);
    window.googleTranslateElementInit = function(){
      new google.translate.TranslateElement({
        pageLanguage: 'fr',
        includedLanguages: LANGS.slice(1).map(function(x){ return x[0]; }).join(','),
        autoDisplay: false
      }, 'google_translate_element');
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.async = true; document.head.appendChild(s);
  }

  var css = '' +
   '.goog-te-banner-frame,.skiptranslate iframe,#goog-gt-tt,.goog-tooltip,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf{display:none!important}' +
   'body{top:0!important;position:static!important}.goog-text-highlight{background:none!important;box-shadow:none!important}' +
   '#tb-lang{position:fixed;left:1rem;bottom:1rem;z-index:2147483000;font-family:Inter,system-ui,sans-serif}' +
   '#tb-lang button.tb-main{display:flex;align-items:center;gap:.5rem;height:2.75rem;padding:0 1rem;border-radius:9999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);color:#fff;font-weight:600;font-size:.85rem;cursor:pointer;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}' +
   '#tb-lang button.tb-main:hover{background:rgba(255,255,255,.22)}' +
   '#tb-lang svg{width:18px;height:18px;flex-shrink:0}' +
   '#tb-menu{display:none;position:absolute;left:0;bottom:3.5rem;min-width:11.5rem;background:#0B0F1F;border:1px solid rgba(255,255,255,.14);border-radius:1.1rem;padding:.4rem;box-shadow:0 20px 40px rgba(0,0,0,.6)}' +
   '#tb-menu.open{display:block}' +
   '#tb-menu button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:.75rem;padding:.6rem .8rem;border:0;border-radius:.75rem;background:transparent;color:#E2E8F0;font-size:.9rem;cursor:pointer;text-align:left}' +
   '#tb-menu button:hover{background:rgba(255,255,255,.09);color:#fff}' +
   '#tb-menu button.on{background:rgba(99,102,241,.25);color:#fff;font-weight:600}' +
   '#tb-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:5rem;z-index:2147483000;width:min(30rem,calc(100vw - 2rem));background:#0B0F1F;border:1px solid rgba(255,255,255,.16);border-radius:1.25rem;padding:1rem 1.1rem;box-shadow:0 20px 50px rgba(0,0,0,.65);color:#E2E8F0;font-family:Inter,system-ui,sans-serif;font-size:.92rem}' +
   '#tb-bar p{margin:0 0 .8rem}#tb-bar .row{display:flex;gap:.6rem;flex-wrap:wrap}' +
   '#tb-bar button{border:0;border-radius:.8rem;padding:.6rem 1.1rem;font-weight:600;cursor:pointer;font-size:.88rem}' +
   '#tb-bar .go{background:linear-gradient(135deg,#4F46E5,#9333EA,#DB2777);color:#fff}' +
   '#tb-bar .no{background:rgba(255,255,255,.1);color:#E2E8F0}' +
   '@media (max-width:640px){#tb-lang button.tb-main span.tb-t{display:none}#tb-lang button.tb-main{width:2.75rem;padding:0;justify-content:center}}';

  function ui(){
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var cur = current();
    var box = document.createElement('div'); box.id = 'tb-lang'; box.className = 'notranslate'; box.setAttribute('translate', 'no');
    box.innerHTML = '<div id="tb-menu" role="menu">' + LANGS.map(function(l){ return '<button type="button" role="menuitem" data-l="' + l[0] + '"' + (l[0] === cur ? ' class="on"' : '') + '>' + l[1] + (l[0] === cur ? ' ✓' : '') + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="tb-main" aria-haspopup="true" aria-label="Langue / Language">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>' +
      '<span class="tb-t">' + langName(cur) + '</span></button>';
    document.body.appendChild(box);
    var menu = box.querySelector('#tb-menu');
    box.querySelector('.tb-main').addEventListener('click', function(e){ e.stopPropagation(); menu.classList.toggle('open'); });
    menu.addEventListener('click', function(e){ var b = e.target.closest('button[data-l]'); if (b) choose(b.getAttribute('data-l')); });
    document.addEventListener('click', function(e){ if (!box.contains(e.target)) menu.classList.remove('open'); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') menu.classList.remove('open'); });

    // Proposition automatique pour les visiteurs dont le navigateur n'est pas en français
    if (!isBot && cur === 'fr' && !dismissed()) {
      var nav = (navigator.language || 'en').toLowerCase();
      if (nav.indexOf('fr') === 0) return;
      var code = 'en';
      for (var i = 1; i < LANGS.length; i++) { if (nav.indexOf(LANGS[i][0].toLowerCase().split('-')[0]) === 0) { code = LANGS[i][0]; break; } }
      var t = STR[code] || STR.en;
      var bar = document.createElement('div'); bar.id = 'tb-bar'; bar.className = 'notranslate'; bar.setAttribute('translate', 'no'); bar.setAttribute('role', 'dialog');
      if (code === 'ar') bar.setAttribute('dir', 'rtl');
      bar.innerHTML = '<p>' + t[0] + '</p><div class="row"><button type="button" class="go">' + t[1] + ' (' + langName(code) + ')</button><button type="button" class="no">' + t[2] + '</button></div>';
      document.body.appendChild(bar);
      bar.querySelector('.go').onclick = function(){ choose(code); };
      bar.querySelector('.no').onclick = function(){ dismiss(); bar.remove(); };
    }
  }

  function start(){ ui(); if (current() !== 'fr') loadWidget(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
