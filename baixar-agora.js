/* "Baixar agora" — instalar o sistema no computador ou no celular (PWA). Grupo ICF, 07/12/2026.
 * Chrome/Edge: abre a janela de instalação do navegador (beforeinstallprompt). Safari/iPhone/Firefox: passo a passo.
 * Some quando o sistema já está aberto como programa e enquanto a tela de login estiver aberta
 * (seletor em data-esconder-com no <script>). Sem service worker: cada abertura busca a versão nova do servidor. */
(function () {
  if (window.__baixarAgora) return; window.__baixarAgora = true;
  var script = document.currentScript;
  var esconderCom = script && script.getAttribute('data-esconder-com');
  var nome = (script && script.getAttribute('data-nome')) || document.title.split(/[—|·-]/)[0].trim() || 'o sistema';
  var evento = null;
  var instalado = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evento = e; atualizar(); });
  window.addEventListener('appinstalled', function () { instalado = true; evento = null; atualizar(); });

  function navegador() {
    var ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iphone';
    if (/Android/i.test(ua)) return 'android';
    if (/Edg\//.test(ua)) return 'edge';
    if (/Firefox\//.test(ua)) return 'firefox';
    if (/Chrome\//.test(ua)) return 'chrome';
    if (/Safari\//.test(ua) && /Macintosh/.test(ua)) return 'safari';
    return 'outro';
  }
  var PASSOS = {
    chrome: ['Clique no ícone de instalar na barra de endereço (monitor com uma seta) ou no menu ⋮ → Transmitir, salvar e compartilhar → Instalar página como app.', 'Clique em Instalar.'],
    edge: ['Menu … → Aplicativos → Instalar este site como um aplicativo.', 'Clique em Instalar.'],
    safari: ['No menu do Safari, clique em Arquivo → Adicionar ao Dock.', 'Confirme em Adicionar.'],
    iphone: ['Toque em Compartilhar (quadrado com a seta para cima).', 'Toque em Adicionar à Tela de Início → Adicionar.'],
    android: ['Menu ⋮ do Chrome → Instalar app (ou Adicionar à tela inicial).', 'Confirme em Instalar.'],
    firefox: ['O Firefox não instala sites como programa.', 'Abra este endereço no Google Chrome ou no Microsoft Edge e clique em Baixar agora.'],
    outro: ['Abra este endereço no Google Chrome ou no Microsoft Edge e clique em Baixar agora.'],
  };

  var css = document.createElement('style');
  css.textContent = '.ba-btn{position:fixed;right:16px;bottom:16px;z-index:2147483000;display:inline-flex;align-items:center;gap:6px;padding:9px 15px;border:0;border-radius:999px;background:#0f9f6e;color:#fff;font:600 13px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.22);cursor:pointer}'
    + '.ba-btn:hover{background:#0b8a5f}.ba-btn[hidden]{display:none}@media print{.ba-btn,.ba-fundo{display:none!important}}'
    + '.ba-fundo{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}'
    + '.ba-caixa{max-width:440px;width:100%;background:#fff;color:#14202e;border-radius:14px;padding:20px 22px;font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.3)}'
    + '.ba-caixa h2{margin:0 0 4px;font-size:17px}.ba-caixa p{margin:0 0 10px;color:#55606d}.ba-caixa ol{margin:0 0 14px;padding-left:20px}.ba-caixa li{margin:4px 0}'
    + '.ba-caixa button{border:1px solid #cfd6de;background:#fff;border-radius:8px;padding:7px 14px;font:inherit;cursor:pointer;float:right}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ba-btn'; btn.hidden = true;
  btn.title = 'Instalar ' + nome + ' no computador ou no celular';
  btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>Baixar agora';
  btn.addEventListener('click', function () {
    if (evento) { var e = evento; evento = null; e.prompt(); e.userChoice.then(atualizar, atualizar); return; }
    ajuda();
  });

  function ajuda() {
    var f = document.createElement('div'); f.className = 'ba-fundo';
    var passos = PASSOS[navegador()].map(function (p) { var li = document.createElement('li'); li.textContent = p; return li.outerHTML; }).join('');
    f.innerHTML = '<div class="ba-caixa" role="dialog" aria-modal="true"><h2>Instalar no computador ou celular</h2><p>Fica com ícone próprio e abre numa janela só dele, sempre na versão mais nova.</p><ol>' + passos + '</ol><button type="button">Fechar</button><div style="clear:both"></div></div>';
    f.addEventListener('click', function (ev) { if (ev.target === f || ev.target.tagName === 'BUTTON') f.remove(); });
    document.body.appendChild(f);
  }

  function atualizar() {
    var tapado = false;
    if (esconderCom) { try { tapado = !!document.querySelector(esconderCom); } catch (e) { tapado = false; } }
    btn.hidden = instalado || tapado;
  }
  function iniciar() {
    document.body.appendChild(btn);
    atualizar();
    if (esconderCom) new MutationObserver(atualizar).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'], childList: true });
  }
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
