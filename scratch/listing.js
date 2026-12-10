/* Listing reconstructed from MMvkG6AV68G4NFAl98m6QP / 533:60146. */
window.ShoppingListing=(()=>{
 const asset=(name,cls='',alt='')=>`<img src="${prototypeImage('recipient-listing/'+name)}" class="${cls}" alt="${alt}">`;
 const products=Array.from({length:6},(_,i)=>({id:['533:60168','533:60169','533:60171','533:60172','533:60174','533:60175'][i],title:i%2?'Ватные палочки':'Диффузор Манго Loreva для дома и офиса',cotton:!!(i%2),last:i===5}));
 const fresh=(f,cls='')=>`<img src="../assets/flow-v3/${f}" class="${cls}" alt="">`;
 const card=(product,i)=>`<article class="sl-card" data-node-id="${product.id}"><div class="sl-photo"><img src="../assets/${product.cotton?'listing-cotton.jpg':'listing-diffuser.jpg'}?v=1" alt="">${i<2?'<span class="sl-ad">АКЦИЯ</span>':''}<div class="sl-photo-badges"><span class="sl-original">${fresh('products-04050.svg')}ОРИГИНАЛ</span><span class="sl-timer">${fresh('products-1c33a.svg')}23:59:59</span></div><button class="sl-heart" aria-label="В избранное: ${product.title}" aria-pressed="false">${fresh('products-29746.svg')}</button></div><div class="sl-dots" aria-hidden="true"><i></i><i></i><i></i></div><div class="sl-info"><div class="sl-price">${product.cotton?'119 000':'559 000'}${fresh('products-26081.svg','sl-price-card')}<em>↓28%</em></div><div class="sl-old"><b>${product.cotton?'120 000':'563 000'}</b> <s>${product.cotton?'165 000':'600 000'}</s></div>${product.cotton?'<small class="sl-cheaper">СТАЛО ДЕШЕВЛЕ</small>':''}<span class="sl-monthly">${product.cotton?'11 590':'54 445'} сум/мес</span><p class="sl-title">${product.title}</p><div class="sl-rating">${fresh('products-8b166.svg')}<span>4.9</span><span>(1 284 отзывов)</span></div></div><button class="sl-buy">${asset('89a94.svg')}Послезавтра</button></article>`;
 const markup=`<section class="shopping-listing" data-node-id="533:60146" aria-label="Подборка товаров"><header class="sl-header"><div class="sl-status"><span>09:30</span><div>${asset('12fd5.svg')}${asset('31f85.svg')}${asset('2ff8d.svg')}</div></div><div class="sl-toolbar"><button id="listing-back" aria-label="Назад">${asset('f29be.svg')}</button><label class="sl-search"><img src="../assets/9cac0.svg" alt=""><input type="search" placeholder="Искать в подборке" aria-label="Искать в подборке"></label><button class="sl-filter-icon" aria-label="Фильтры">${asset('3f155.svg')}</button></div></header><div class="sl-scroll"><div class="sl-promo-wrap"><button class="sl-promo promo2" id="listing-details" aria-label="Подробнее о шансе выиграть 100% покупки" data-node-id="533:60151">${PromoBanner.html('listing')}</button></div><nav class="sl-categories" aria-label="Категории">${['Электроника','Смартфоны Android','Смартфоны Apple','Ещё 9'].map((label,i)=>`<button>${label}${i===3?fresh('categories-b665a.svg'):''}</button>`).join('')}</nav><nav class="sl-filters" aria-label="Фильтры подборки"><button class="sl-sort" aria-pressed="true">Популярные ${asset('b665a.svg')}</button>${['Оригинал','Стало дешевле','Цвет','Размер'].map(x=>`<button class="sl-chip">${x}</button>`).join('')}</nav><div class="sl-grid">${products.map(card).join('')}</div><p class="sl-empty" hidden>В этой подборке ничего не найдено</p></div><footer class="sl-bottom"><nav aria-label="Навигация магазина">${['Главная','Каталог','Корзина','Tezkor','Карта','Профиль'].map((label,i)=>`<button ${i===2?'id="listing-cart"':''} class="${i===0?'sl-active':''}" aria-label="${label}"><span class="sl-nav-wrap ${i===2?'sl-cart-wrap':''}">${[3,4].includes(i)?asset(['b5a0b.svg','0652c.svg','3215c.svg','73f37.png','1c9e4.svg','28203.svg'][i]):`<span class="sl-nav-icon" style="mask-image:url('../assets/recipient-listing/${['b5a0b.svg','0652c.svg','3215c.svg','','','28203.svg'][i]}')" aria-hidden="true"></span>`}${i===2?'<span class="nav-badge" data-listing-count aria-hidden="true"></span>':''}</span><span>${label}</span></button>`).join('')}</nav><div class="sl-handle" aria-hidden="true"></div></footer></section>`;
 let hintDismissed=false;
 function showHint(){
  const area=document.body,cart=document.querySelector('#listing-cart'),wrap=cart?.querySelector('.sl-nav-wrap');
  if(hintDismissed||!cart)return;
  document.querySelector('#listing-hint')?.remove();
  area.insertAdjacentHTML('beforeend','<aside class="proto-hint" id="listing-hint" role="note"><span class="proto-hint-tag">Тех. подсказка</span><strong>Пройдите путь оформления заказа&nbsp;— появится скретч-карта</strong><small>Только для&nbsp;прототипа</small><button class="proto-hint-close" id="listing-hint-close" type="button" aria-label="Закрыть подсказку"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></aside>');
  const hint=document.querySelector('#listing-hint'),phone=document.querySelector('.phone');wrap?.classList.add('sl-cart-pulse');
  const place=()=>{const r=phone.getBoundingClientRect();hint.style.left=(r.right+20)+'px';hint.style.top=(r.bottom-hint.offsetHeight)+'px';};
  place();window.addEventListener('resize',place);const ro=new ResizeObserver(place);ro.observe(phone);ro.observe(document.querySelector('.device-area'));[60,250,700,1500].forEach(t=>setTimeout(place,t));
  const watcher=new MutationObserver(()=>{if(!document.querySelector('.shopping-listing')){hint.remove();watcher.disconnect();ro.disconnect();window.removeEventListener('resize',place);}});
  watcher.observe(document.querySelector('#screen'),{childList:true,subtree:true});
  const close=()=>{hintDismissed=true;hint.remove();watcher.disconnect();ro.disconnect();window.removeEventListener('resize',place);wrap?.classList.remove('sl-cart-pulse');};
  hint.querySelector('#listing-hint-close').onclick=close;
  cart.addEventListener('click',close,{once:true});
 }
 function bind({onBack,onCart,cartCount,onInfo,onNotice}){
  document.querySelector('#listing-back').onclick=onBack;
  document.querySelector('#listing-cart').onclick=onCart;
  document.querySelector('[data-listing-count]').textContent=cartCount;
  document.querySelector('#listing-details').onclick=e=>onInfo(e.currentTarget);
  document.querySelectorAll('.sl-heart').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')));
  document.querySelector('.sl-search input').oninput=e=>{let visible=0;document.querySelectorAll('.sl-card').forEach((c,i)=>{c.hidden=!products[i].title.toLowerCase().includes(e.target.value.trim().toLowerCase());if(!c.hidden)visible++});document.querySelector('.sl-empty').hidden=!!visible;};
  document.querySelectorAll('.sl-buy').forEach(b=>b.onclick=()=>onNotice('Добавление товаров вне сценария демонстрации. Корзину можно открыть в нижнем меню.'));
  showHint();
  document.querySelectorAll('.sl-categories button,.sl-chip,.sl-sort,.sl-filter-icon,.sl-bottom button:not(#listing-cart)').forEach(b=>b.onclick=()=>onNotice('Этот раздел вне сценария демонстрации.'));
 }
 return {markup,bind};
})();
