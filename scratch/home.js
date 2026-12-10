/* Главная (Figma 932:34359): статичная вёрстка + живой баннер розыгрыша. */
window.HomeScreen=(()=>{
 const fresh=f=>`<img src="../assets/flow-v3/${f}" alt="">`;
 const build=()=>`<section class="home-screen" data-node-id="932:34359" aria-label="Главная"><div class="home-feed"><div class="home-content"><img class="home-bg" fetchpriority="high" width="360" height="702" src="home-market.webp" alt=""><div class="home-promo-wrap"><button class="sl-promo home-promo promo2" id="home-promo" aria-label="Подробнее о шансе выиграть 100% покупки">${PromoBanner.html('home')}</button></div><button class="home-cats" id="home-catalog" aria-label="Категории: перейти в подборку товаров"></button></div></div>${ShoppingListing.markup.match(/<footer class="sl-bottom">[\s\S]*?<\/footer>/)[0].replace('id="listing-cart"','id="home-cart"')}</section>`;
 function bind({onBanner,onCart,cartCount,onNotice,onCatalog}){
  document.querySelector('[data-listing-count]')&&(document.querySelector('[data-listing-count]').textContent=cartCount);
  document.querySelector('#home-promo').onclick=e=>onBanner(e.currentTarget);
  document.querySelector('#home-cart').onclick=onCart;
  document.querySelectorAll('.sl-bottom button:not(#home-cart)').forEach(b=>b.onclick=()=>onNotice('Этот раздел вне сценария демонстрации.'));
  const toCatalog=()=>onCatalog?.();document.querySelector('#home-catalog').onclick=toCatalog;const nav=document.querySelector('.home-screen .sl-bottom button[aria-label="Каталог"]');if(nav)nav.onclick=toCatalog;
 }

 function showHint(){
  const btn=document.querySelector('#home-promo');if(!btn||document.querySelector('#home-hint'))return;
  document.body.insertAdjacentHTML('beforeend','<aside class="proto-hint" id="home-hint" role="note"><span class="proto-hint-tag">Тех. подсказка</span><strong>Нажмите на&nbsp;баннер, чтобы продолжить путь</strong><small>Только для&nbsp;прототипа</small><button class="proto-hint-close" id="home-hint-close" type="button" aria-label="Закрыть подсказку"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></aside>');
  const hint=document.querySelector('#home-hint'),phone=document.querySelector('.phone');btn.classList.add('home-promo-pulse');
  const place=()=>{const r=phone.getBoundingClientRect(),b=btn.getBoundingClientRect();hint.style.left=(r.right+20)+'px';hint.style.top=(b.top+b.height/2-hint.offsetHeight/2)+'px';};
  place();window.addEventListener('resize',place);const ro=new ResizeObserver(place);ro.observe(phone);[60,250,700,1500].forEach(t=>setTimeout(place,t));
  let done=false;const close=()=>{if(done)return;done=true;hint.remove();ro.disconnect();watcher.disconnect();window.removeEventListener('resize',place);btn.classList.remove('home-promo-pulse');};
  const watcher=new MutationObserver(()=>{if(!document.querySelector('#home-promo')||document.querySelector('#welcome-sheet,#info-sheet,[role=dialog]'))close();});
  watcher.observe(document.querySelector('#screen'),{childList:true,subtree:true});
  hint.querySelector('#home-hint-close').onclick=close;btn.addEventListener('click',close,{once:true});
 }
 return {get markup(){return build();},bind,showHint};
})();
