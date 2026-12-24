/* ThiBoost NP — traduction automatique du site (Google Traduction de site)
   - bouton « Traduire / Translate » sur toutes les pages
   - proposition automatique pour les visiteurs dont le navigateur n'est pas en français
   - la langue choisie est mémorisée et suit le visiteur d'une page à l'autre */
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
  var ERR = 'La traduction automatique est momentanément indisponible. Utilise la traduction de ton navigateur (clic droit → Traduire en…) ou réessaie plus tard. / Automatic translation is unavailable right now: use your browser\'s translate option.';
  var K_DISMISS = 'tb-tr-dismiss', K_LANG = 'tb-lang';
  var isBot = /bot|crawl|spider|slurp|lighthouse|headless|prerender/i.test(navigator.userAgent || '');
  var widgetState = 'idle', retimer = null, ui = {};

  /* ---------- stockage ---------- */
  function lsGet(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k,v){ try { localStorage.setItem(k,v); } catch (e) {} }
  function lsDel(k){ try { localStorage.removeItem(k); } catch (e) {} }
  function getCookie(n){ var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  function setCookie(v){
    document.cookie = 'googtrans=' + v + '; path=/';
    var h = location.hostname; if (h && h.indexOf('.') > -1) document.cookie = 'googtrans=' + v + '; path=/; domain=' + h;
  }
  function clearCookie(){
    var past = '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie = 'googtrans' + past;
    var h = location.hostname; if (h) { document.cookie = 'googtrans' + past + '; domain=' + h; document.cookie = 'googtrans' + past + '; domain=.' + h; }
  }
  function current(){
    var s = lsGet(K_LANG); if (s) return s;
    var m = getCookie('googtrans').match(/\/fr\/([\w-]+)/); return m ? m[1] : 'fr';
  }
  function langName(c){ for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === c) return LANGS[i][1]; return c; }
  function label(c){ return c === 'fr' ? 'Traduire / Translate' : langName(c); }

  /* ---------- widget Google ---------- */
  function combo(){ return document.querySelector('select.goog-te-combo'); }
  function fire(el){ var e; try { e = new Event('change', { bubbles: true }); } catch (x) { e = document.createEvent('Event'); e.initEvent('change', true, true); } el.dispatchEvent(e); }

  function loadWidget(){
    if (widgetState !== 'idle') return;
    widgetState = 'loading';
    var holder = document.createElement('div');
    holder.id = 'google_translate_element'; holder.className = 'notranslate';
    holder.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden';
    document.body.appendChild(holder);
    window.googleTranslateElementInit = function(){
      try {
        new google.translate.TranslateElement({
          pageLanguage: 'fr',
          includedLanguages: LANGS.slice(1).map(function(x){ return x[0]; }).join(','),
          autoDisplay: false
        }, 'google_translate_element');
      } catch (e) { fail(); }
    };
    var s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    s.async = true; s.onerror = fail;
    document.head.appendChild(s);
  }

  function apply(l){
    var tries = 0;
    (function wait(){
      var c = combo();
      if (c) {
        widgetState = 'ready';
        if (c.value !== l) { c.value = l; fire(c); }
        return;
      }
      if (++tries > 70) return fail();   // ~10 s sans réponse de Google
      setTimeout(wait, 150);
    })();
  }

  function fail(){
    if (widgetState === 'ready') return;
    widgetState = 'idle';
    lsDel(K_LANG); clearCookie(); setLabel('fr');
    toast(ERR);
  }

  /* ---------- actions ---------- */
  function choose(l){
    if (ui.bar) { ui.bar.remove(); ui.bar = null; }
    if (l === 'fr') { lsDel(K_LANG); clearCookie(); location.reload(); return; }
    lsSet(K_LANG, l); setCookie('/fr/' + l); lsSet(K_DISMISS, '1');
    setLabel(l); loadWidget(); apply(l);
  }
  // à appeler après un nouvel affichage dynamique (ex. pages de cours)
  window.tbRetranslate = function(){
    var l = current(); if (l === 'fr') return;
    clearTimeout(retimer);
    retimer = setTimeout(function(){
      var c = combo(); if (!c) return;
      c.value = ''; fire(c);
      setTimeout(function(){ c.value = l; fire(c); }, 200);
    }, 400);
  };

  /* ---------- interface ---------- */
  var css = '' +
   '.goog-te-banner-frame,.skiptranslate>iframe,#goog-gt-tt,.goog-tooltip,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf{display:none!important}' +
   'body{top:0!important;position:static!important}.goog-text-highlight{background:none!important;box-shadow:none!important}' +
   '#tb-lang{position:fixed;left:1rem;bottom:1rem;z-index:2147483000;font-family:Inter,system-ui,sans-serif}' +
   '#tb-lang button.tb-main{display:flex;align-items:center;gap:.5rem;height:2.75rem;padding:0 1rem;border-radius:9999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);color:#fff;font-weight:600;font-size:.85rem;cursor:pointer;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}' +
   '#tb-lang button.tb-main:hover{background:rgba(255,255,255,.22)}#tb-lang svg{width:18px;height:18px;flex-shrink:0}' +
   '#tb-menu{display:none;position:absolute;left:0;bottom:3.5rem;min-width:12rem;background:#0B0F1F;border:1px solid rgba(255,255,255,.14);border-radius:1.1rem;padding:.4rem;box-shadow:0 20px 40px rgba(0,0,0,.6)}#tb-menu.open{display:block}' +
   '#tb-menu button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:.75rem;padding:.6rem .8rem;border:0;border-radius:.75rem;background:transparent;color:#E2E8F0;font-size:.9rem;cursor:pointer;text-align:left}' +
   '#tb-menu button:hover{background:rgba(255,255,255,.09);color:#fff}#tb-menu button.on{background:rgba(99,102,241,.25);color:#fff;font-weight:600}' +
   '#tb-bar{position:fixed;left:50%;transform:translateX(-50%);bottom:5rem;z-index:2147483000;width:min(30rem,calc(100vw - 2rem));background:#0B0F1F;border:1px solid rgba(255,255,255,.16);border-radius:1.25rem;padding:1rem 1.1rem;box-shadow:0 20px 50px rgba(0,0,0,.65);color:#E2E8F0;font-family:Inter,system-ui,sans-serif;font-size:.92rem}' +
   '#tb-bar p{margin:0 0 .8rem}#tb-bar p:last-child{margin:0}#tb-bar .row{display:flex;gap:.6rem;flex-wrap:wrap}#tb-bar button{border:0;border-radius:.8rem;padding:.6rem 1.1rem;font-weight:600;cursor:pointer;font-size:.88rem}' +
   '#tb-bar .go{background:linear-gradient(135deg,#4F46E5,#9333EA,#DB2777);color:#fff}#tb-bar .no{background:rgba(255,255,255,.1);color:#E2E8F0}' +
   '@media (max-width:640px){#tb-lang button.tb-main span.tb-t{display:none}#tb-lang button.tb-main{width:2.75rem;padding:0;justify-content:center}}';

  function setLabel(c){
    if (!ui.txt) return;
    ui.txt.textContent = label(c);
    [].forEach.call(ui.menu.querySelectorAll('button'), function(b){
      var on = b.getAttribute('data-l') === c;
      b.className = on ? 'on' : '';
      b.textContent = langName(b.getAttribute('data-l')) + (on ? ' ✓' : '');
    });
  }
  function toast(msg){
    if (ui.bar) ui.bar.remove();
    var b = document.createElement('div'); b.id = 'tb-bar'; b.className = 'notranslate'; b.setAttribute('translate', 'no'); b.setAttribute('role', 'alert');
    b.innerHTML = '<p></p>'; b.firstChild.textContent = msg; document.body.appendChild(b); ui.bar = b;
    setTimeout(function(){ if (ui.bar === b) { b.remove(); ui.bar = null; } }, 12000);
  }

  function build(){
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var cur = current();
    var box = document.createElement('div'); box.id = 'tb-lang'; box.className = 'notranslate'; box.setAttribute('translate', 'no');
    box.innerHTML = '<div id="tb-menu" role="menu">' + LANGS.map(function(l){ return '<button type="button" role="menuitem" data-l="' + l[0] + '"></button>'; }).join('') + '</div>' +
      '<button type="button" class="tb-main" aria-haspopup="true" aria-label="Traduire / Translate">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg><span class="tb-t"></span></button>';
    document.body.appendChild(box);
    ui.box = box; ui.menu = box.querySelector('#tb-menu'); ui.txt = box.querySelector('.tb-t');
    box.querySelector('.tb-main').addEventListener('click', function(e){ e.stopPropagation(); ui.menu.classList.toggle('open'); });
    ui.menu.addEventListener('click', function(e){ var b = e.target.closest('button[data-l]'); if (b) { ui.menu.classList.remove('open'); choose(b.getAttribute('data-l')); } });
    document.addEventListener('click', function(e){ if (!box.contains(e.target)) ui.menu.classList.remove('open'); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') ui.menu.classList.remove('open'); });
    setLabel(cur);

    if (cur !== 'fr') { loadWidget(); apply(cur); return; }

    // proposition automatique si le navigateur du visiteur n'est pas en français
    if (!isBot && lsGet(K_DISMISS) !== '1') {
      var nav = (navigator.language || 'en').toLowerCase();
      if (nav.indexOf('fr') === 0) return;
      var code = 'en';
      for (var i = 1; i < LANGS.length; i++) { if (nav.indexOf(LANGS[i][0].toLowerCase().split('-')[0]) === 0) { code = LANGS[i][0]; break; } }
      var t = STR[code] || STR.en;
      var bar = document.createElement('div'); bar.id = 'tb-bar'; bar.className = 'notranslate'; bar.setAttribute('translate', 'no'); bar.setAttribute('role', 'dialog');
      if (code === 'ar') bar.setAttribute('dir', 'rtl');
      bar.innerHTML = '<p></p><div class="row"><button type="button" class="go"></button><button type="button" class="no"></button></div>';
      bar.querySelector('p').textContent = t[0];
      bar.querySelector('.go').textContent = t[1] + ' (' + langName(code) + ')';
      bar.querySelector('.no').textContent = t[2];
      document.body.appendChild(bar); ui.bar = bar;
      bar.querySelector('.go').onclick = function(){ choose(code); };
      bar.querySelector('.no').onclick = function(){ lsSet(K_DISMISS, '1'); bar.remove(); ui.bar = null; };
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
