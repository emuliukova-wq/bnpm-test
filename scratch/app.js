// Continues the 2026-10-08 local prototype; Figma source IDs are retained on rebuilt screens.
const entryParams = new URLSearchParams(location.search);
const scratchPreview = entryParams.get('preview') === 'scratch';
const entryScenario = (entryParams.get('s') || location.hash.slice(1)).toLowerCase();
const mobileTest = scratchPreview || innerWidth <= 600 || ['win', 'lose', 'test'].includes(entryScenario);
const $=s=>document.querySelector(s),M=DrawModel,key=scratchPreview?'uzum-scratch-preview-v1':'uzum-scratch-demo-v1';
let listingReturn=null,onboardingStep=0,hasCard=true,welcomeShown=false;
let chosenOutcome='win',record,busy=false,timers=[],screen='cart',storageAvailable=true,scene=null,replaying=false,closeShare=null,clearOrderConfetti=null;
const scratchOptionKey='uzum-scratch-options-v2';
const scratchDefaults={layer:'silver',coinGlow:'on',glowStyle:'beam',count:'static',note:'inside',reveal:'zoom',glint:'on',flecks:'on',thr:.6};
const scratchChoices={layer:['silver','frostSilver','frostMark'],coinGlow:['on','off'],glowStyle:['beam','warm','none'],count:['static','live'],note:['inside'],reveal:['zoom','flash'],glint:['on','off'],flecks:['on','off']};
function validScratchOptions(value={}){const next={...scratchDefaults};for(const [k,choices] of Object.entries(scratchChoices))if(choices.includes(value?.[k]))next[k]=value[k];if(Number.isFinite(value?.thr)&&value.thr>=.2&&value.thr<=.95)next.thr=value.thr;return next;}
let scratchOptions = {...scratchDefaults};
// Research sessions always start with the approved foil, particles and reveal.
if (!mobileTest) {
  try { scratchOptions = validScratchOptions(JSON.parse(localStorage.getItem(scratchOptionKey))); } catch {}
}

const format=n=>new Intl.NumberFormat('ru-RU').format(n);
const money=()=>format(record.amount)+' сум';
let researcherMotion = false;
const reduced=()=>(!mobileTest && $('#motion').checked) || (!researcherMotion && matchMedia('(prefers-reduced-motion: reduce)').matches);
const img=(file,alt='',cls='')=>`<img src="${prototypeImage(file)}" alt="${alt}"${cls?` class="${cls}"`:''}>`;
const primary=(text,id,secondary=false)=>`<button class="${secondary?'secondary':'primary'}" id="${id}">${text}</button>`;
const home='<div class="android-system-nav" aria-hidden="true"><span>◁</span><span>○</span><span>□</span></div>';
function save(next){record=next;try{localStorage.setItem(key,JSON.stringify(next));}catch{storageAvailable=false;}}
function stop(){clearOrderConfetti?.();clearOrderConfetti=null;closeShare?.(false);scene?.destroy();scene=null;replaying=false;timers.forEach(clearTimeout);timers=[];busy=false;}
function later(fn,ms){timers.push(setTimeout(fn,ms));}
/* журнал событий прототипа для теста: нажал «Оплатить», не выбрав карту Uzum. Смотреть: prototypeEvents в консоли */
function logEvent(type,data={}){const e={type,at:new Date().toISOString(),...data};(window.prototypeEvents=window.prototypeEvents||[]).push(e);try{const k='bnpm-events',a=JSON.parse(localStorage.getItem(k)||'[]');a.push(e);localStorage.setItem(k,JSON.stringify(a.slice(-200)));}catch(_){}}
function announce(text){$('#announcement').textContent=text;}
function toolbar(title='',back='cart',close=false){return `<div class="toolbar"><button class="icon-btn" data-go="${back}" aria-label="Назад">${img('6c127.svg')}</button>${title?`<h2>${title}</h2>`:''}${close?`<button class="icon-btn" data-go="order" aria-label="Перейти к заказу">${img('3ba03.svg')}</button>`:'<span class="spacer"></span>'}</div>`;}
function statusbar(cart=false){return cart?`<div class="statusbar cart-status"><span>12:30</span><span class="signals">${img('9de2e.svg')}${img('768dd.svg')}<span>50%</span>${img('56df8.svg')}</span></div>`:`<div class="statusbar"><span>09:30</span><span class="signals">${img('04671.svg')}${img('3f131.svg')}${img('1e924.svg')}</span></div>`;}
function preview(files,count=null,crop=false){return `<div class="preview">${files.map((f,i)=>img(f,'',crop&&i===files.length-1?'crop':'')).join('')}${count?`<span class="counter">${count}</span>`:''}</div>`;}
function controls(){
 const isListing=screen==='listing',isRecipient=['recipient','referral'].includes(screen)||(isListing&&listingReturn===recipient);if($('#scratch-settings'))$('#scratch-settings').hidden=isRecipient||screen==='listing'||screen==='orders'||screen==='onboarding'||screen==='home';$('#reset').textContent=isRecipient?'Повторить появление':'Начать показ заново';
 if(isRecipient){$('#outcome').value='recipient';$('#outcome').disabled=false;$('#reset').disabled=false;$('#show-cart').disabled=false;$('#show-checkout').disabled=record.status!=='unpaid';$('#show-order').disabled=record.status==='unpaid';document.querySelectorAll('.steps button').forEach(b=>b.classList.remove('active'));$('#demo-actions').innerHTML='';$('#demo-status').textContent='Демо: экран того, кто открыл ссылку. Результат его заказа не меняется.';$('#screen-label').textContent=isListing?'Подборка товаров с глубокими скидками по карте':screen==='referral'?'Реферальная анимация · Получатель ссылки':'Получатель ссылки · Поделились радостью';$('#context-note').textContent='Самостоятельный экран получателя. «Как участвовать» открывает заглушку лендинга.';window.DemoShell?.sync();return;}
 const unpaid=record.status==='unpaid',received=record.status==='received',placed=record.status==='placed';
 $('#outcome').value=record.outcome||chosenOutcome;
 $('#outcome').disabled=busy;$('#reset').disabled=busy;
 $('#show-cart').disabled=busy;$('#show-checkout').disabled=busy||!unpaid;$('#show-order').disabled=busy||unpaid;
 $('#show-intro').classList.toggle('active',screen==='onboarding');$('#show-intro').disabled=busy;$('#show-cart').classList.toggle('active',screen==='cart');$('#show-checkout').classList.toggle('active',screen==='checkout');$('#show-order').classList.toggle('active',['success','surprise','result','order','orders'].includes(screen));
 $('#demo-actions').innerHTML=(unpaid?'':`${placed?'<button id="demo-receive">Заказ получен</button><button id="demo-cancel">Отменить заказ</button>':''}${received&&record.outcome==='win'&&!record.credited?'<button id="demo-credit">Кешбэк начислен</button>':''}${received?'<button id="demo-next">Следующая покупка</button>':''}<button id="demo-reopen">Повторно открыть заказ</button>${record.status!=='cancelled'?'<button id="demo-prize">Посмотреть сюрприз</button>':''}`)+'<button id="demo-referral">Реферальная анимация</button>';
 $('#demo-actions').querySelectorAll('button').forEach(b=>b.disabled=busy);
 $('#demo-receive')?.addEventListener('click',()=>{stop();save(M.receive(record));order();});
 $('#demo-credit')?.addEventListener('click',()=>{save(M.credit(record));order();});
 $('#demo-cancel')?.addEventListener('click',()=>{stop();save(M.cancel(record));order();});
 $('#demo-next')?.addEventListener('click',()=>{save(M.next(record));checkout();});
 $('#demo-prize')?.addEventListener('click',()=>surprise(true));
 $('#demo-referral')?.addEventListener('click',referral);
 $('#demo-reopen')?.addEventListener('click',()=>{stop();order();});
 $('#demo-status').textContent=({unpaid:'Оплата ещё не подтверждена. Исход не определён.',placed:'Оплата подтверждена. Результат сохранён.',received:record.credited?'Демо: кешбэк начислен.':'Заказ получен.',cancelled:'Заказ отменён.'})[record.status]+(storageAvailable?'':' Сохранение в браузере недоступно: состояние живёт до закрытия страницы.');
 $('#screen-label').textContent=({referral:'Реферальная анимация',home:'Главная · вход в розыгрыш',onboarding:'Онбординг',orders:'Мои заказы',listing:'Подборка товаров с глубокими скидками по карте',cart:'Корзина',checkout:'Оплата',success:'Заказ принят',surprise:'Скретч-карта · вариант 02',result:record.outcome==='lose'?'Без выигрыша · результат':'100% кешбэк · концепт',order:record.status==='placed'?'Заказ принят':'Состояние заказа'})[screen];
 if($('#ps-replay'))$('#ps-replay').disabled=busy||['unpaid','cancelled'].includes(record.status);
 $('#context-note').textContent=`Один заказ во всех экранах: ${M.items.length} товара, ${money()}. Сумма 100% кешбэка равна сумме оплаты.`;
 window.DemoShell?.sync();
}
function mount(name,html,cls=''){stop();screen=name;$('.device-label>span:last-child').textContent='360 × 780';$('#screen').className=cls;$('#screen').innerHTML=html;bind();controls();}
function bind(){document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>({cart,checkout,order,success,orders})[b.dataset.go]());document.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>showInfo(b));}
function showInfo(trigger,onDone=()=>{},promo=false){
 if(promo)return CampaignScreens.listingSheet($('#screen'),trigger,b=>showInfo(b),{origin:screen==='home'?'home':'listing',hasCard,onShop:()=>listing(homeScreen)});
 return CampaignScreens.rulesBoundary($('#screen'),trigger);
}
function product(photo,price,regular,title,date,badge,stock){return `<article class="product"><div class="product-row"><div class="product-photo-wrap">${img(photo,title,'product-photo')}<span class="product-check" aria-hidden="true"></span></div><div class="product-copy"><div class="product-price">${price} сум ${img('a42fe.svg')}</div><small>без карты Uzum ${regular} сум</small>${badge?'<div><span class="tag">ВСЕГО ЗА 1 000 СУМ</span></div>':''}<b>${date}</b><div class="product-desc">${img('2bc08.svg')}<span>4.8 ·</span><span>${title}</span></div></div></div><span class="stock">${stock}</span><div class="product-actions"><span class="small-icon" aria-label="Удалить товар" title="Вне сценария розыгрыша" style="background:transparent;position:relative;overflow:hidden">${img('cart-trash.svg')}</span><span class="small-icon">${img('cart-icon-12.svg','В избранное')}</span><span class="qty"><button data-static aria-label="Уменьшить количество">−</button><span>1</span><button data-static aria-label="Увеличить количество">+</button></span></div></article>`;}
function cart(){
 mount('cart',`<div data-node-id="18:37145">${statusbar(true)}<div class="toolbar"><h2>Корзина</h2></div><div class="cart-selection"><label><input type="checkbox" checked aria-label="Выбрано ${M.items.length} из ${M.items.length}" onclick="return false">Выбрано ${M.items.length} из ${M.items.length}</label><span class="plain">Удалить</span></div><div class="cart-scroll"><h3 class="cart-heading">Доставка Uzum Market</h3>${product(M.items[0].image,format(M.items[0].price),format(M.items[0].regularPrice),'Сумка женская, искусственная кожа, шоппер','Доставим завтра',false,'ОСТАЛСЯ ПОСЛЕДНИЙ')}<div class="suggest"><div class="suggest-pics"><div class="pic"><img src="checkout-extra.webp" alt="" style="width:34.8px;height:39.1px;left:-2.8px;top:-5.1px"></div><div class="pic second"><img src="checkout-option.webp" alt="" style="width:32px;height:42.7px;left:-.4px;top:-8.8px"><img src="checkout-item.webp" alt="" style="width:108.9px;height:57.8px;left:-36.8px;top:-8.3px"></div></div><div><p>Может пригодиться</p><small>Товары для вас</small></div>${img('7305e.svg')}</div>${product(M.items[1].image,format(M.items[1].price),format(M.items[1].regularPrice),'Микроволновая печь Magna…','Доставим до 31 октября',false,'ОСТАЛОСЬ 6')}</div><div class="cart-bottom" data-node-id="1831:62710"><div class="delivery-nudge">Ещё 10 000, и доставим курьером бесплатно ${img('2051a.svg')}</div><div class="cart-total"><div><b>${money()}</b><small>${M.items.length} товара</small></div>${primary('Оформить','to-checkout')}</div><div class="nav-bottom">${[['Главная','b5a0b.svg'],['Каталог','0652c.svg'],['Корзина','3215c.svg'],['Tezkor','73f37.png'],['Карта','1c9e4.svg']].concat([['Профиль','28203.svg']]).map(([label,f],i)=>`<${i===0?'button':'div'} ${i===0?'id="cart-home" type="button"':''} class="nav-item ${i===2?'selected':''} ${i===4?'is-card':''}"><div class="nav-symbol">${f.endsWith('.png')?`<img class="nav-png" src="${prototypeImage('recipient-listing/'+f)}" alt="">`:`<i class="nav-mask nm-${f.slice(0,-4)}"></i>`}${i===2?`<span class="nav-badge">${M.items.length}</span>`:''}</div><span>${label}</span></${i===0?'button':'div'}>`).join('')}</div><div class="android-nav">${img('6fe37.svg')}${img('b9263.svg')}${img('b5303.svg')}</div></div></div>`,'cart-v2');$('.device-label>span:last-child').textContent='360 × 800';
 $('#cart-home').onclick=()=>listing(cart);
 $('#to-checkout').onclick=()=>record.status==='unpaid'?checkout():order();document.querySelectorAll('[data-static]').forEach(b=>b.onclick=()=>announce('Изменение состава корзины вне сценария демонстрации.'));
}
function checkout(){if(record.status!=='unpaid')return order();
 const icon=file=>img(file==='ebd51.svg'?file:'checkout-v3/'+file);
 const option=(image,title,description,extra='')=>`<div class="payment">${image==='ebd51.svg'?`<span class="checkout-v3-installment">${icon(image)}</span>`:icon(image)}<div>${title}<small>${description}</small></div>${extra}</div>`;
 mount('checkout',`<div class="checkout-v3-top"><div class="statusbar"><span>09:30</span><span class="signals">${['12fd5.svg','31f85.svg','2ff8d.svg'].map(f=>icon(f)).join('')}</span></div><div class="toolbar"><button class="icon-btn" data-go="cart" aria-label="Назад">${icon('7ac08.svg')}</button><h2>Оформление заказа</h2></div></div><div class="checkout-body" data-node-id="533:59212"><div class="block"><h3 class="section-title">Доставим 20 сентября</h3><div class="previews">${M.items.map((item,i)=>preview([item.image],i===0?2:null)).join('')}</div></div><div class="block checkout-v3-payment" data-node-id="533:59243"><h3 class="section-title">Способ оплаты</h3><div class="payments"><div class="uzum-option" data-node-id="533:59246"><div class="payment">${icon('40c02.svg')}<div>Картой Uzum ..9920<small>Цена со скидкой — при оплате сейчас</small></div></div><span class="uzum-benefit-tag">Выгода 1&nbsp;800&nbsp;сум</span><div class="chance" id="checkout-participation"><div class="chance-head"><span class="chance-coin" aria-hidden="true"><img src="uzum-coin.webp" alt=""></span><b>Шанс выиграть 100% покупки</b></div><span class="chance-divider" aria-hidden="true"></span><p>Участвуете автоматически. Выиграли или&nbsp;нет&nbsp;— увидите сразу после&nbsp;оплаты</p><div class="chance-b"><span class="chance-coin" aria-hidden="true"><img src="uzum-coin.webp" alt=""></span><span>Шанс выиграть 100% покупки</span></div></div></div>${option('ebd51.svg','В рассрочку · Сегодня 0 сум','Первый платёж в следующем месяце')}${option('ee79a.svg','Картой онлайн','UZCARD, HUMO, Visa, MasterCard')}<div class="payment checkout-v3-postpaid">${icon('b561e.svg')}<div>При получении<small>В пункте выдачи — наличными или картой</small></div><aside class="checkout-v3-warning">${icon('c9361.svg')}<p>Если вовремя не забрать заказ, то новые покупки можно будет оплатить только картой онлайн или в рассрочку</p></aside></div></div></div><div class="block checkout-v3-promo"><div class="promo-heading"><h3 class="section-title">Промокоды</h3>${icon('821f5.svg')}</div><div class="promos"><div class="promo"><div class="promo-copy">Скидка 30 000 сум на серый пиджак оверсайз Mark Fo...<button data-static>Применить промокод</button>${icon('5fc0e.svg')}</div><div class="promo-image">${img('c7461.png')}</div><span class="checkout-v3-perforation">${icon('a1ed1.svg')}</span></div><div class="promo"><div class="promo-copy">Скидка на летнюю панаму по акции Товары за 1 000...<button data-static>Промокод применён</button>${icon('a9e01.svg')}</div><div class="promo-image">${img('bdc84.png')}</div><span class="checkout-v3-perforation">${icon('a1ed1.svg')}</span></div><button class="checkout-v3-all-promos" data-static>Посмотреть все или ввести свой</button></div></div></div><div class="bottom"><div class="uzumki-strip"><img class="uzumki-icon" src="cart-uzumka.webp" alt=""><span>+25&nbsp;узумок, когда заберёте заказ</span><svg class="uzumki-chev" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4l4 4-4 4" fill="none" stroke="#a6a8b0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="checkout-total"><span>К оплате</span><b>${money()}</b></div>${primary('Оплатить картой Uzum','pay')}<div class="home-indicator" aria-hidden="true"></div></div>`,'checkout checkout-v3');
 $('#screen').dataset.nodeId='533:59210';$('.device-label>span:last-child').textContent='360 × 800';
 
 const payRows=document.querySelector('.checkout-v3 .payments'),uzumRow=payRows.querySelector('.uzum-option'),onlineRow=payRows.children[2];
 uzumRow.classList.add('pay-pick');onlineRow.classList.add('pay-pick','pay-online');
 const BENEFIT=1800;
 const setPay=sel=>{payRows.dataset.sel=sel;[[uzumRow,'uzum'],[onlineRow,'online']].forEach(([row,v])=>row.setAttribute('aria-checked',String(sel===v)));
  const card=sel==='uzum',btn=$('#pay'),total=document.querySelector('.checkout-total b');
  if(btn){btn.textContent=card?'Оплатить картой Uzum':'Оплатить';btn.disabled=false;btn.removeAttribute('aria-disabled');btn.dataset.method=sel;}
  if(total){total.textContent=format(record.amount+(card?0:BENEFIT))+' сум';total.classList.toggle('checkout-total-plain',!card);}};
 [[uzumRow,'uzum'],[onlineRow,'online']].forEach(([row,v])=>{row.setAttribute('role','radio');row.tabIndex=0;row.onclick=()=>setPay(v);row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setPay(v);}};});
 payRows.setAttribute('role','radiogroup');setPay('online');
 $('#pay').onclick=()=>{if(payRows.dataset.sel!=='uzum'){logEvent('pay_without_uzum',{method:payRows.dataset.sel});CampaignScreens.payUzumSheet($('#screen'),$('#pay'),()=>{setPay('uzum');uzumRow.scrollIntoView({block:'nearest',behavior:reduced()?'auto':'smooth'});uzumRow.focus({preventScroll:true});},payRows.dataset.sel);return;}pay();};document.querySelectorAll('[data-static]').forEach(b=>b.onclick=()=>announce('Промокоды вне сценария демонстрации.'));
}
function pay(){if(busy||record.status!=='unpaid'||$('#pay')?.disabled)return;busy=true;const outcome=$('#outcome').value;const trigger=$('#pay')||$('#to-checkout');if(trigger)trigger.disabled=true;$('#screen').insertAdjacentHTML('beforeend','<div class="payment-pending scratch-loading" role="status"><div class="loader"></div><p>Оформляем заказ…</p></div>');controls();
 // ponytail: local payment confirmation simulation; replace with an authenticated server event for release.
 later(()=>{save(M.pay(record,outcome));surprise(true);},1000);
}
function successHTML(){if(record.outcome==='win'&&record.revealed&&record.status==='placed')return CampaignScreens.success(money());return `${toolbar('','cart',true)}<div class="success-scroll"><div class="accept-copy"><img src="../assets/2c35d.svg" alt="Заказ успешно оформлен"><h2>Заказ принят</h2><p>Чтобы получить заказ, назовите его номер или покажите штрихкод — он появится в приложении в день доставки</p></div>${record.outcome==='win'&&record.revealed&&record.status==='placed'?`<section class="cashback-banner scratch-cashback-banner" aria-label="Выигранный кешбэк"><img class="scratch-cashback-character" src="reward-card.webp" alt="" aria-hidden="true" data-node-id="48:43361"><div class="scratch-cashback-copy"><h3>100% кешбэк за этот заказ!</h3><p>Через 10 дней после получения заказа вернём ${money()} на карту Uzum</p></div></section>`:''}<div class="delivery"><h3>Доставка Uzum Market</h3><small>Пункт выдачи Uzum Market</small><p>г. Ташкент, Мирабадский район, улица Фидокор, дом 30</p><b>13 марта</b><div class="delivery-products">${M.items.map(item=>preview([item.image])).join('')}</div></div></div><div class="bottom double">${primary('Продолжить покупки','continue')}${primary('Перейти к заказу','to-order',true)}${home}</div>`;}
function success(){if(record.status==='unpaid')return checkout();if(record.status==='cancelled')return order();mount('success',successHTML());$('#screen').dataset.nodeId=record.outcome==='win'&&record.status==='placed'?'533:60273':'48:43338';wireWinnerDetails();$('#continue').onclick=()=>listing(order);$('#to-order').onclick=orders;}
function wireWinnerDetails(){/* шторку «Вернём …» с экрана «Заказ оформлен» убрали (Эльвира 10.12): на баннере и так всё написано, баннер не нажимается */const b=$('#winner-details');if(!b)return;b.onclick=null;b.tabIndex=-1;b.style.pointerEvents='none';b.setAttribute('aria-label','Начислим '+money()+' через 10 дней после получения заказа');}
const LOSE_MARKUP='<section class="lose-scene" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="lose-title" data-node-id="1337:68066"><i class="lg" style="left:-40px;top:-205px;width:440px;height:472px;background:radial-gradient(closest-side,rgba(128,78,255,0.7),rgba(128,78,255,0));opacity:0.18"></i><i class="lg" style="left:-1px;top:199px;width:362px;height:382px;background:radial-gradient(closest-side,rgba(104,56,240,0.32),rgba(104,56,240,0));opacity:1"></i><i class="lg" style="left:-47px;top:647px;width:454px;height:328px;background:radial-gradient(closest-side,rgba(190,110,255,0.15),rgba(190,110,255,0));opacity:1"></i><i class="lg" style="left:50px;top:76px;width:20px;height:20px;background:radial-gradient(closest-side,rgba(244,239,255,0.2),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:47px;top:145px;width:25px;height:25px;background:radial-gradient(closest-side,rgba(244,239,255,0.1),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:299px;top:140px;width:15px;height:15px;background:radial-gradient(closest-side,rgba(244,239,255,0.17),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:336px;top:203px;width:7.5px;height:7.5px;background:radial-gradient(closest-side,rgba(244,239,255,0.35),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:18px;top:221px;width:10px;height:10px;background:radial-gradient(closest-side,rgba(244,239,255,0.15),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:330px;top:352px;width:15px;height:15px;background:radial-gradient(closest-side,rgba(244,239,255,0.14),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:33px;top:568px;width:10px;height:10px;background:radial-gradient(closest-side,rgba(244,239,255,0.22),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:321px;top:596px;width:20px;height:20px;background:radial-gradient(closest-side,rgba(244,239,255,0.14),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:75px;top:747px;width:15px;height:15px;background:radial-gradient(closest-side,rgba(244,239,255,0.13),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:174px;top:766px;width:20px;height:20px;background:radial-gradient(closest-side,rgba(244,239,255,0.14),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:215px;top:69px;width:10px;height:10px;background:radial-gradient(closest-side,rgba(244,239,255,0.18),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:286px;top:629px;width:10px;height:10px;background:radial-gradient(closest-side,rgba(244,239,255,0.16),rgba(244,239,255,0));opacity:1"></i><i class="lg" style="left:30px;top:311px;width:300px;height:150px;background:radial-gradient(closest-side,rgba(171,104,235,.4),rgba(171,104,235,0));filter:blur(32px)"></i><i class="grain" aria-hidden="true"></i><p class="lh">Розыгрыш от Uzum Bank</p><button class="lx" id="lose-close" aria-label="Закрыть"><i class="lx-i" aria-hidden="true"></i></button><div class="lc"><h2 id="lose-title">Повезет<br>в другой раз!</h2><p class="lsub">Платите картой Uzum и участвуйте снова</p><div class="lpl"><div class="lp1"><img src="uzumka.webp" alt=""><div><b>+35 узумок</b><span>за заказ и участие, когда получите заказ</span></div></div><div class="lp2"><div class="lx2" aria-hidden="true">×2</div><div><b>Двойные узумки</b><span>за следующий заказ картой Uzum до 21 марта</span></div></div></div></div><div class="lft"><button class="lb1" id="lose-continue">Продолжить покупки</button><button class="lb2" id="lose-order">Перейти к заказу</button></div></section>';
function loseResult(enter=false){
 success();screen='result';
 $('#screen').insertAdjacentHTML('beforeend','<div class="veil lose-veil'+(enter&&!reduced()?' lose-enter':'')+'">'+LOSE_MARKUP+'</div>');
 [...$('#screen').children].filter(el=>!el.classList.contains('lose-veil')).forEach(el=>el.inert=true);
 if(!record.revealed)save(M.reveal(record));
 const veil=$('.lose-veil'),close=()=>{veil.remove();[...$('#screen').children].forEach(el=>el.inert=false);screen='success';controls();$('#continue')?.focus();};
 $('#lose-close').onclick=close;$('#lose-continue').onclick=()=>{veil.remove();listing(order);};$('#lose-order').onclick=()=>{veil.remove();orders();};
 veil.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();}};
 controls();$('#screen-label').textContent='Без выигрыша';$('.lose-scene').focus({preventScroll:true});announce('Повезет в другой раз. Плюс 35 узумок, когда получите заказ.');
}
function surprise(enter=false,replay=false){
 if(record.status==='cancelled'||record.status==='unpaid')return order();
  success();replaying=replay;screen=record.revealed&&!replay?'result':'surprise';
 $('#screen').insertAdjacentHTML('beforeend','<div class="veil platinum-veil">'+PlatinumScratch.markup+'</div>');
 const root=$('#platinum-scene');
 if(enter&&!reduced())root.classList.add('platinum-enter');
 [...$('#screen').children].filter(el=>!el.classList.contains('platinum-veil')).forEach(el=>el.inert=true);
 scene=PlatinumScratch.create(root,{outcome:record.outcome,amount:record.amount,options:{...scratchOptions},status:$('#scratch-settings'),reduced:reduced(),revealed:record.revealed&&!replay,
  onReveal(){save(M.reveal(record));screen='result';busy=true;controls();announce(record.outcome==='lose'?'Повезёт в следующий раз.':'Выигрыш — 100% кешбэк: '+money()+'. Начислим через 10 дней после получения заказа.');},
  onSettled(){busy=false;controls();},onClose:order,onLoseContinue:()=>{stop();listing(order);},onLoseOrder:()=>{stop();orders();},onShare:shareJoy,onRules:trigger=>showInfo(trigger,()=>{})});
 controls();$('#screen-label').textContent='Вариант 02 · Скретч-карта';
}

function orders(){
 mount('orders',OrderDetails.markup({amount:record.amount,items:M.items,status:record.status,showReward:record.outcome==='win'&&record.revealed&&(record.status==='placed'||record.status==='received')}));
 OrderDetails.bind({status:record.status,onBack:homeScreen,onCart:cart,onShop:()=>listing(orders),onCancel:trigger=>CampaignScreens.cancelSheet($('#screen'),trigger,money(),()=>{save(M.cancel(record));orders();},record.outcome==='win'),onReward:trigger=>CampaignScreens.winnerSheet($('#screen'),trigger,shareJoy,money()),onNotice:announce});
 announce('Мои заказы.');
}

/* «Профиль» открывает «Мои заказы», когда результат розыгрыша уже известен (выигрыш или проигрыш) */
function wireProfile(root){const b=$(root+' .sl-bottom button[aria-label="Профиль"]');if(b&&record.revealed&&record.status!=='unpaid')b.onclick=()=>{logEvent('profile_open',{outcome:record.outcome});orders();};}
function homeScreen(){
 mount('home',HomeScreen.markup);
 HomeScreen.bind({onBanner:t=>showInfo(t,()=>{},true),onCart:cart,cartCount:M.items.length,onNotice:announce,onCatalog:()=>listing(homeScreen)});
 wireProfile('.home-screen');
 announce('Главная. Баннер «Хотите заказ бесплатно?».');
 if(!welcomeShown){welcomeShown=true;/* шторка «Шанс выиграть» открывается только если человек растерялся: 4 с без нажатий на главной. Нажал на баннер, категорию или вкладку — шторку не показываем; прокрутка не считается действием и просто сдвигает ожидание */const scr=$('#screen'),IDLE=4000;let t=0,done=false;const stop=()=>{done=true;clearTimeout(t);scr.removeEventListener('pointerdown',onTap,true);scr.removeEventListener('wheel',arm,true);scr.removeEventListener('scroll',arm,true);scr.removeEventListener('keydown',onKey,true);};const onTap=e=>{if(e.target.closest('button,a,input,[role=button]'))stop();else arm();};const onKey=e=>{if(e.key==='Enter'||e.key===' ')stop();};const arm=()=>{if(done)return;clearTimeout(t);t=setTimeout(fire,IDLE);timers.push(t);};const fire=()=>{if(done)return;stop();if(screen!=='home'||document.querySelector('.campaign-overlay,[role=dialog]'))return;CampaignScreens.welcomeSheet($('#screen'),null,{hasCard,onShop:()=>listing(homeScreen)});const w=new MutationObserver(()=>{if(!document.querySelector('#welcome-sheet')){w.disconnect();later(()=>{if(screen==='home'&&!document.querySelector('.campaign-overlay,[role=dialog]'))HomeScreen.showHint();},500);}});w.observe($('#screen'),{childList:true,subtree:true});};scr.addEventListener('pointerdown',onTap,true);scr.addEventListener('wheel',arm,true);scr.addEventListener('scroll',arm,true);scr.addEventListener('keydown',onKey,true);arm();}
}
function onboarding(initialStep=0){
 onboardingStep=0;
 mount('onboarding',StoryOnboarding.markup);
 scene=StoryOnboarding.create($('.onboarding-scene'),{initialStep:onboardingStep,reduced:reduced(),onShop:()=>listing(onboarding),onStep:()=>{onboardingStep=0;$('#screen-label').textContent='Онбординг';}});
}

function referral(){showRecipient('referral');}

function recipient(){showRecipient('recipient');}

function showRecipient(view){
 mount(view,RecipientScene.markup);
 scene=RecipientScene.create($('.rcp-root'),{reduced:reduced(),onClose:()=>listing(recipient),onCta:t=>CampaignScreens.participationLanding($('#screen'),t,{hasCard})});
 announce('Мой заказ — в подарок! Кешбэк 100%. У вас тоже есть шанс.');
}

function listing(onBack=recipient){
 listingReturn=onBack;
 mount('listing',ShoppingListing.markup);
 ShoppingListing.bind({onBack,onCart:cart,cartCount:M.items.length,onInfo:trigger=>showInfo(trigger,()=>{},true),onNotice:announce});
 wireProfile('.shopping-listing');
 announce('Подборка товаров.');
}

function androidShareIcon(name){
 if(name==='more')return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#e5e6df"/><g fill="#45483e"><circle cx="15" cy="24" r="2.5"/><circle cx="24" cy="24" r="2.5"/><circle cx="33" cy="24" r="2.5"/></g></svg>';
 return `<img class="android-share-icon" src="../assets/android-share/${name}.png" width="48" height="48" alt="">`;
}
function shareToast(text){
 $('#android-share-toast')?.remove();
 $('#screen').insertAdjacentHTML('beforeend','<div class="shx-toast" id="android-share-toast" role="status"><i><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.5l2.6 2.5L10 3"/></svg></i><span></span></div>');
 const toast=$('#android-share-toast');toast.querySelector('span').textContent=text;later(()=>toast.remove(),2400);
}
async function shareJoy(source){
 if(closeShare||!record.revealed||record.outcome!=='win')return;
 const text='Выиграл 100% кешбэка за заказ в Uzum Market 🎉 Шанс есть у каждого, кто платит картой Uzum',host=$('#screen'),trigger=source instanceof HTMLElement?source:$('#ps-share');
 if(!trigger)return;
 if(trigger.disabled)return;
 const NB=' ';
 const ic={
  link:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  ig:'<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><rect x="3" y="3" width="20" height="20" rx="6"/><circle cx="13" cy="13" r="4.6"/><circle cx="19" cy="7" r="1.2" fill="#fff" stroke="none"/></svg>',
  more:'<svg width="24" height="24" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'};
 const target=(key,label,inner,cls='')=>`<button class="shx-t" data-share-target="${label}" data-share-key="${key}"><span class="shx-ic ${cls}">${inner}</span><span>${label}</span></button>`;
 const previous=[...host.children].map(el=>[el,el.inert]);previous.forEach(([el])=>el.inert=true);
 $('#android-share-toast')?.remove();
 host.insertAdjacentHTML('beforeend',`<div class="android-share-layer shx" id="android-share-layer"><button class="android-share-scrim shx-veil" data-share-close tabindex="-1" aria-label="Закрыть панель «Поделиться»"></button><section class="android-share-sheet shx-sheet" role="dialog" aria-modal="true" aria-labelledby="android-share-title"><div class="shx-glow-top" aria-hidden="true"></div><div class="shx-glow-frame" aria-hidden="true"><i></i><svg class="shx-sp1" width="16" height="16" viewBox="0 0 16 16"><path d="M8 0C8.4 4.4 11.2 7.2 16 8C11.2 8.8 8.4 11.6 8 16C7.6 11.6 4.8 8.8 0 8C4.8 7.2 7.6 4.4 8 0Z" fill="#fff"/></svg></div><svg class="shx-sp2" width="10.18" height="10.18" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C8.4 4.4 11.2 7.2 16 8C11.2 8.8 8.4 11.6 8 16C7.6 11.6 4.8 8.8 0 8C4.8 7.2 7.6 4.4 8 0Z" fill="#fff"/></svg><div class="shx-glow-card" aria-hidden="true"></div><div class="shx-handle" aria-hidden="true"></div><h3 id="android-share-title">Поделиться радостью</h3>
<div class="shx-card" aria-hidden="true"><svg class="shx-l" width="228" height="304" viewBox="0 0 228 304"><defs><linearGradient id="shx-g-base" gradientUnits="userSpaceOnUse" x1="0.780" y1="0.793" x2="269.724" y2="274.073"><stop offset="0" stop-color="rgb(248,246,255)" stop-opacity="1"/><stop offset="0.22" stop-color="rgb(220,213,241)" stop-opacity="1"/><stop offset="0.443" stop-color="rgb(245,242,255)" stop-opacity="1"/><stop offset="0.643" stop-color="rgb(204,195,234)" stop-opacity="1"/><stop offset="0.74" stop-color="rgb(239,235,252)" stop-opacity="1"/><stop offset="1" stop-color="rgb(213,203,240)" stop-opacity="1"/></linearGradient></defs><rect width="228" height="304" fill="url(#shx-g-base)"/></svg><svg class="shx-l" width="228" height="350" viewBox="0 0 228 350"><defs><linearGradient id="shx-g-pearl" gradientUnits="userSpaceOnUse" x1="0.000" y1="0.000" x2="321.073" y2="147.766"><stop offset="0" stop-color="rgb(255,170,230)" stop-opacity="0.26"/><stop offset="0.35" stop-color="rgb(160,215,255)" stop-opacity="0.26"/><stop offset="0.65" stop-color="rgb(200,170,255)" stop-opacity="0.3"/><stop offset="1" stop-color="rgb(255,200,240)" stop-opacity="0.22"/></linearGradient></defs><rect width="228" height="350" fill="url(#shx-g-pearl)"/></svg><div class="shx-silver"><svg class="shx-l" width="228" height="350" viewBox="0 0 228 350"><defs><linearGradient id="shx-g-silver" gradientUnits="userSpaceOnUse" x1="0.000" y1="0.000" x2="229.580" y2="348.961"><stop offset="0" stop-color="rgb(245,245,255)" stop-opacity="1"/><stop offset="0.35" stop-color="rgb(255,255,255)" stop-opacity="1"/><stop offset="0.65" stop-color="rgb(232,229,245)" stop-opacity="1"/><stop offset="1" stop-color="rgb(247,245,255)" stop-opacity="1"/></linearGradient></defs><rect width="228" height="350" fill="url(#shx-g-silver)"/></svg><div class="shx-lab">РОЗЫГРЫШ ОТ UZUM BANK</div><div class="shx-lab">РОЗЫГРЫШ ОТ UZUM BANK</div><svg class="shx-l" width="228" height="304" viewBox="0 0 228 304"><defs><linearGradient id="shx-g-lp" gradientUnits="userSpaceOnUse" x1="-145.920" y1="109.440" x2="145.920" y2="-109.440"><stop offset="0" stop-color="rgb(193,172,255)" stop-opacity="0.34"/><stop offset="0.25" stop-color="rgb(186,233,255)" stop-opacity="0.42"/><stop offset="0.5" stop-color="rgb(244,218,240)" stop-opacity="0.48"/><stop offset="0.75" stop-color="rgb(215,199,255)" stop-opacity="0.34"/><stop offset="1" stop-color="rgb(220,250,255)" stop-opacity="0.3"/></linearGradient></defs><rect width="228" height="304" fill="url(#shx-g-lp)"/></svg><i class="shx-grain"></i></div><svg class="shx-l shx-band" width="228" height="150.5" viewBox="0 0 228 150.5"><defs><linearGradient id="shx-g-band" gradientUnits="userSpaceOnUse" x1="0.000" y1="0.000" x2="138.388" y2="209.652"><stop offset="0" stop-color="rgb(248,245,255)" stop-opacity="1"/><stop offset="0.5" stop-color="rgb(232,226,250)" stop-opacity="1"/><stop offset="1" stop-color="rgb(216,201,244)" stop-opacity="1"/></linearGradient></defs><path d="M 0 27.93758773803711 C 50.442477876106196 -13.06241226196289 164.44247787610618 -5.062412261962891 228 26.93758773803711 L 228 110.93759155273438 C 194.7079646017699 92.93759155273438 180.58407079646017 109.93759155273438 199.75221238938053 133.93759155273438 C 158.38938053097345 173.93759155273438 45.39823008849557 130.93759155273438 0 114.93759155273438 L 0 27.93758773803711 Z" fill="url(#shx-g-band)"/></svg><svg class="shx-card-sp" width="12" height="12" viewBox="0 0 16 16"><path d="M8 0C8.4 4.4 11.2 7.2 16 8C11.2 8.8 8.4 11.6 8 16C7.6 11.6 4.8 8.8 0 8C4.8 7.2 7.6 4.4 8 0Z" fill="#fff"/></svg><div class="shx-pct">100%</div><div class="shx-pct">100%</div><div class="shx-sub"><div><span>Кешбэк</span><br>за&nbsp;покупку</div></div><div class="shx-pill"><span>Как&nbsp;участвовать</span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7H11M11 7L7.5 3.5M11 7L7.5 10.5"/></svg></div></div><img class="shx-coin" src="../assets/scratch-uzum-coin-approved-v2.png" alt="">
<img class="shx-story" src="../assets/share-story.jpg" alt="Сторис: Мой заказ — в подарок! 100% кешбэк за покупку. Платите картой Uzum в Uzum Market. Заказ участвует автоматически"><canvas class="shx-spill" width="240" height="440" aria-hidden="true"></canvas><div class="shx-row">${target('copy','Ссылка',ic.link)}${target('tg','Telegram',`<img src="../assets/android-share/telegram.png" alt="">`)}${target('ig','Instagram',ic.ig,'ig')}${target('wa','WhatsApp',`<img src="../assets/android-share/whatsapp.png" alt="">`)}${target('more','Ещё',ic.more)}</div><div class="shx-nav" aria-hidden="true"></div></section></div>`);
 const layer=$('#android-share-layer'),sheet=layer.querySelector('section');
 {const cv=sheet.querySelector('.shx-spill');if(cv){const x=cv.getContext('2d');x.scale(2,2);const cy=94,R=(a,b)=>a+Math.random()*(b-a),cols=['255,232,180','255,246,226','255,214,160'];
  for(let i=0;i<26;i++){const px=Math.pow(Math.random(),1.7)*26,py=cy+R(-38,38)*(1-px/40);x.fillStyle='rgba('+cols[i%3]+','+(R(.4,.85)*(1-px/30))+')';x.beginPath();x.arc(px,py,R(.3,.75),0,7);x.fill()}
  x.save();x.globalAlpha=.7;x.fillStyle='#fff8ec';x.beginPath();const px=9,py=cy-22,L=2.6;for(let t=0;t<=40;t++){const an=t/40*6.283,c=Math.cos(an),s2=Math.sin(an);x.lineTo(px+L*Math.sign(c)*Math.abs(c)**3,py+L*Math.sign(s2)*Math.abs(s2)**3)}x.fill();x.restore();}}
 closeShare=(restoreFocus=true)=>SheetMotion.close(layer,sheet,()=>{layer.remove();previous.forEach(([el,inert])=>{if(el.isConnected)el.inert=inert;});closeShare=null;if(restoreFocus&&trigger.isConnected)trigger.focus({preventScroll:true});},!restoreFocus);
 layer.onclick=async e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.hasAttribute('data-share-close'))return closeShare();
  const key=button.dataset.shareKey;if(!key)return;
  if(key==='copy'){try{await navigator.clipboard.writeText(text);}catch{}if(!layer.isConnected)return;closeShare();shareToast('Ссылка скопирована');return;}
  if(key==='more'&&typeof navigator.share==='function'){try{await navigator.share({text});}catch{}return;}
  closeShare();shareToast('Выбрано: '+button.dataset.shareTarget);
 };
 layer.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();closeShare();return;}if(e.key==='Tab'){const buttons=[...sheet.querySelectorAll('button')],first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};
 layer.querySelector('[data-share-key="copy"]').focus({preventScroll:true});
}

function order(){
 if(record.status==='unpaid')return checkout();
 mount('order',successHTML());$('#screen').dataset.nodeId=record.outcome==='win'&&record.status==='placed'?'533:60273':'48:43338';wireWinnerDetails();
 if(record.status==='received'){
  $('.accept-copy h2').textContent='Заказ получен';
  $('.accept-copy p').textContent=record.outcome==='win'?(record.credited?'Кешбэк начислен на карту Uzum.':'Кешбэк будет начислен на карту Uzum.'):'';$('.accept-copy p').hidden=record.outcome!=='win';
 }else if(record.status==='cancelled'){
  $('.accept-copy h2').textContent='Заказ отменён';$('.accept-copy>img').hidden=true;{const tb=$('.toolbar');tb.style.top='32px';$('.success-scroll').style.paddingTop='32px';const cl=tb.querySelector('[data-go="order"]');if(cl)cl.outerHTML='<span class="spacer"></span>';}
  $('.accept-copy p').textContent=record.outcome==='win'?'Выигрыш аннулирован, кешбэк не будет начислен.':'Если заказ уже оплачен онлайн, деньги вернутся на карту в течение суток.';
 }
 $('#continue').onclick=()=>listing(order);
 $('#to-order').onclick=orders;
 const reward=$('.scratch-cashback-banner');if(reward){reward.classList.add('order-reward-enter');clearOrderConfetti=OrderConfetti.start($('#screen'),{reduced:reduced()});}
}
$('#outcome').onchange=()=>{if($('#outcome').value==='recipient')return recipient();chosenOutcome=$('#outcome').value;stop();announce('');save(M.create());welcomeShown=false;homeScreen();};
function restart(){stop();announce('');save(M.create());welcomeShown=false;homeScreen();}
$('#reset').insertAdjacentHTML('afterend','<label for="card-state">Пользователь</label><select id="card-state"><option value="card">С картой Uzum</option><option value="nocard" disabled>Без карты Uzum</option></select>');
$('#card-state').onchange=()=>{hasCard=$('#card-state').value==='card';if(['home','listing'].includes(screen)){stop();welcomeShown=false;homeScreen();}};
$('#reset').onclick=()=>{if(screen==='referral')return referral();if(screen==='recipient')return recipient();if(screen==='listing'&&listingReturn===recipient)return listing(recipient);restart();};$('#show-intro').onclick=restart;$('#show-cart').onclick=cart;$('#show-checkout').onclick=checkout;$('#show-order').onclick=order;$('#motion').onchange=()=>{document.body.classList.toggle('no-motion',$('#motion').checked);if(reduced()){clearOrderConfetti?.();clearOrderConfetti=null;}if(screen==='onboarding')scene?.setReduced(reduced());else if(screen==='referral')referral();else if(screen==='recipient')recipient();else if(scene)surprise(false,replaying);};
window.addEventListener('storage',e=>{if(e.key!==key)return;try{const next=M.restore(JSON.parse(e.newValue));if(next){record=next;if(!['recipient','listing','onboarding','referral'].includes(screen))record.status==='unpaid'?cart():order();}}catch{}});

function syncScratchSettings(){
 document.querySelectorAll('#scratch-settings .seg').forEach(group=>group.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(scratchOptions[group.dataset.k]===button.dataset.v))));
 $('#ps-thr').value=Math.round(scratchOptions.thr*100);$('#ps-thrOut').textContent=Math.round(scratchOptions.thr*100)+'%';$('#ps-barMark').style.left=Math.round(scratchOptions.thr*100)+'%';
}
function saveScratchOptions(){try{localStorage.setItem(scratchOptionKey,JSON.stringify(scratchOptions))}catch{}}
$('.demo-panel').insertAdjacentHTML('afterend',"<div class=\"scratch-settings\" id=\"scratch-settings\">\n      <div class=\"panel-h\"><h3>Параметры скретч-карты</h3><button class=\"btn\" id=\"ps-replay\">Повторить стирание</button></div>\n      <div class=\"ctrl\"><span class=\"ctrl-l\">Слой</span>\n        <div class=\"seg\" data-k=\"layer\">\n          <button aria-pressed=\"true\" data-v=\"silver\">Серебро</button>\n          <button aria-pressed=\"false\" data-v=\"frostSilver\">Иней на серебре</button>\n          <button aria-pressed=\"false\" data-v=\"frostMark\">Иней с uzum</button>\n        </div></div>\n      <div class=\"ctrl\"><span class=\"ctrl-l\">Свет из монетки</span>\n        <div class=\"seg\" data-k=\"coinGlow\">\n          <button aria-pressed=\"true\" data-v=\"on\">Вкл</button>\n          <button aria-pressed=\"false\" data-v=\"off\">Выкл</button>\n        </div></div>\n      <div class=\"ctrl\"><span class=\"ctrl-l\">Свечение</span>\n        <div class=\"seg\" data-k=\"glowStyle\">\n          <button aria-pressed=\"true\" data-v=\"beam\">Пучок света</button>\n          <button aria-pressed=\"false\" data-v=\"warm\">Тёплое золото</button>\n          <button aria-pressed=\"false\" data-v=\"none\">Без</button>\n        </div></div>\n      <div class=\"ctrl\"><span class=\"ctrl-l\">Процент кешбэка</span>\n        <div class=\"seg\" data-k=\"count\">\n          <button aria-pressed=\"true\" data-v=\"static\">Виден сразу</button>\n          <button aria-pressed=\"false\" data-v=\"live\">Считается при открытии</button>\n        </div></div>\n      <div class=\"ctrl\"><span class=\"ctrl-l\">Условия начисления кешбэка</span>\n        <div class=\"seg\" data-k=\"note\">\n          \n          <button aria-pressed=\"false\" data-v=\"inside\">На карте</button>\n        </div></div>\n      <div class=\"ctrl\"><span class=\"ctrl-l\">Открытие приза</span>\n        <div class=\"seg\" data-k=\"reveal\">\n          <button aria-pressed=\"true\" data-v=\"zoom\">Приближение</button>\n          <button aria-pressed=\"false\" data-v=\"flash\">Вспышка света</button>\n        </div></div>\n      <div class=\"row2\">\n        <div class=\"ctrl\"><span class=\"ctrl-l\">Блик в покое</span>\n          <div class=\"seg\" data-k=\"glint\"><button aria-pressed=\"true\" data-v=\"on\">Вкл</button><button aria-pressed=\"false\" data-v=\"off\">Выкл</button></div></div>\n        <div class=\"ctrl\"><span class=\"ctrl-l\">Стружка</span>\n          <div class=\"seg\" data-k=\"flecks\"><button aria-pressed=\"true\" data-v=\"on\">Вкл</button><button aria-pressed=\"false\" data-v=\"off\">Выкл</button></div></div>\n      </div>\n      <div class=\"ctrl\"><label class=\"ctrl-l\" for=\"ps-thr\">Порог автооткрытия</label>\n        <div class=\"range\"><input type=\"range\" id=\"ps-thr\" min=\"20\" max=\"95\" step=\"5\" value=\"60\"><output id=\"ps-thrOut\">60%</output></div></div>\n      <div class=\"meter\">\n        <div class=\"bar\" aria-hidden=\"true\"><i id=\"ps-barFill\"></i><u id=\"ps-barMark\"></u></div>\n        <div class=\"stats\"><div><span>Стёрто</span><b id=\"ps-pct\">0%</b></div><div><span>Хаптика</span><b id=\"ps-hap\">—</b></div><div><span>Состояние</span><b id=\"ps-state\">ждёт</b></div></div>\n      </div>\n    </div>");
syncScratchSettings();
$('#ps-replay').onclick=()=>surprise(false,true);
document.querySelectorAll('#scratch-settings .seg').forEach(group=>group.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||busy)return;const key=group.dataset.k;scratchOptions[key]=b.dataset.v;saveScratchOptions();syncScratchSettings();if(scene)scene.update({[key]:scratchOptions[key]});}));
$('#ps-thr').oninput=()=>{scratchOptions.thr=Number($('#ps-thr').value)/100;saveScratchOptions();syncScratchSettings();scene?.update({thr:scratchOptions.thr});};

try{const saved=JSON.parse(localStorage.getItem(key));record=M.restore(saved)||M.create();}catch{record=M.create();storageAvailable=false;}

if (!mobileTest) {const v=entryParams.get('view');if(v==='recipient')recipient();else if(v==='onboarding')onboarding();else if(v==='listing')listing(homeScreen);else record.status==='unpaid'?homeScreen():order();}

// Review annotations reuse the exact demo state and screens.
window.prototypeReview={
 busy:()=>busy,
 get:()=>({variant:'scratch',storyStep:onboardingStep,settings:{...scratchOptions},replay:replaying,view:screen==='success'?'order':screen,record:{...record},info:!!$('#info-sheet'),share:!!$('#android-share-layer'),scroll:Object.fromEntries(['.cart-scroll','.checkout-body','.success-scroll'].map(s=>[s,$(s)?.scrollTop||0]))}),
 restore:s=>{const restored=M.restore(s.record);if(!restored||!['cart','checkout','order','surprise','result','recipient','listing','orders','onboarding','referral'].includes(s.view))return false;stop();save(restored);if(s.settings){scratchOptions=validScratchOptions(s.settings);syncScratchSettings();}if(['surprise','result'].includes(s.view))surprise(false,s.view==='surprise'&&!!s.replay);else if(s.view==='onboarding')onboarding(s.storyStep);else ({cart,checkout,order,recipient,referral,listing,orders})[s.view]();if(s.info)showInfo($('#review-toggle'));if(s.share)shareJoy();for(const [selector,top] of Object.entries(s.scroll||{})){if(['.cart-scroll','.checkout-body','.success-scroll'].includes(selector)&&$(selector))$(selector).scrollTop=Number(top)||0;}return true;}
};

// Presentation navigation uses the same order and the existing payment gates.
window.prototypeDemo={
 go(view){
  if(busy)return false;
  if(['surprise','order','orders'].includes(view)&&record.status==='unpaid')return false;
  if(view==='surprise'&&record.status==='cancelled')return false;
  if(view==='checkout'&&record.status!=='unpaid')return false;
  const routes={home:()=>{welcomeShown=false;homeScreen();},onboarding,cart,checkout,order,orders,recipient,referral,surprise:()=>surprise(true),listing:()=>listing(['recipient','referral'].includes(screen)?recipient:cart)};
  if(!routes[view])return false;routes[view]();return true;
 },
 start(route){if(busy)return false;if(route==='purchase'){restart();return true;}return this.go(route);}
};

/* Коридорный тест на телефоне (iPhone 17 Air). Включается сам на узком экране или по ?s=win / ?s=lose / #win / #lose.
   Экран исследователя: выбрать сценарий и передать телефон. Респондент видит только приложение на весь экран,
   без панели показа, тех. подсказок и Android-статусбара. Вернуться к выбору: удерживать левый верхний угол 1,5 с. */
(()=>{
 if (!mobileTest) return;
 const want = entryScenario;
 const phone=document.querySelector('.phone');if(!phone)return;
 document.body.classList.add('cor-test');
 let vm=document.querySelector('meta[name=viewport]');if(vm)vm.content='width=device-width,initial-scale=1,viewport-fit=cover';
 const css=document.createElement('style');css.textContent=`
 html,body.cor-test{margin:0;height:100%;overflow:hidden;background:#fff;overscroll-behavior:none;touch-action:manipulation;-webkit-text-size-adjust:100%}
 body.cor-test>*:not(#cor-stage):not(#cor-pick):not(script):not(style){display:none!important}
 #cor-stage{position:fixed;inset:0;box-sizing:border-box;overflow:hidden}
 body.cor-test #cor-stage .phone{position:absolute;left:0;top:0;margin:0;transform-origin:0 0;border:0;border-radius:0!important;box-shadow:none!important;max-width:none;background:inherit}
 body.cor-test #android-device-status,body.cor-test #android-device-nav,body.cor-test .proto-hint{display:none!important}
 body.cor-test .home-promo-pulse::after,body.cor-test .sl-cart-pulse::before{display:none!important}
 body.cor-test *{-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
 body.cor-test #cor-stage *{-webkit-user-select:none;user-select:none}
 #cor-pick{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:24px;background:#0f0f0f;color:#f5f5f5;font-family:Inter,Arial,sans-serif}
 #cor-pick[hidden]{display:none}
 #cor-pick h1{margin:0 0 4px;font:600 28px/34px TTUzum,Inter,sans-serif}
 #cor-pick p{margin:0 0 16px;font:400 16px/22px Inter,sans-serif;color:#9a9a9a;text-wrap:pretty}
 #cor-pick button{height:56px;border:0;border-radius:16px;font:600 17px/22px Inter,sans-serif;color:#000;background:#f5f5f5}
 #cor-pick button+button{background:#262626;color:#f5f5f5}
 #cor-pick button:disabled{opacity:.35}
 #cor-pick .cor-load{margin:0 0 4px;color:#f5f5f5}
 #cor-pick small{margin-top:20px;font:400 14px/20px Inter,sans-serif;color:#9a9a9a}`;
 document.head.appendChild(css);
 const stage=document.createElement('div');stage.id='cor-stage';document.body.appendChild(stage);stage.appendChild(phone);
 // Size the app surface to the viewport. Only the content uses the source design's units.
 const viewport = window.visualViewport;
 function fit() {
   const width = stage.clientWidth;
   const height = stage.clientHeight;
   if (!width || !height) return;
   const insets = getComputedStyle(stage);
   const insetTop = parseFloat(insets.paddingTop) || 0;
   const insetBottom = parseFloat(insets.paddingBottom) || 0;
   const availableHeight = height - insetTop - insetBottom;
   const portraitPhone = width <= 600 && height >= width;
   const scale = portraitPhone ? width / 360 : Math.min(width / 360, availableHeight / 630, 1.5);
   const safeTop = insetTop / scale;
   const safeBottom = insetBottom / scale;
   const contentHeight = availableHeight / scale;
   const logicalWidth = width / scale;
   phone.style.width = logicalWidth + 'px';
   phone.style.height = height / scale + 'px';
   phone.style.transform = `scale(${scale})`;
   phone.style.setProperty('--safe-top', safeTop + 'px');
   phone.style.setProperty('--safe-bottom', safeBottom + 'px');
   phone.style.setProperty('--safe-left', (parseFloat(insets.paddingLeft) || 0) / scale + 'px');
   phone.style.setProperty('--safe-right', (parseFloat(insets.paddingRight) || 0) / scale + 'px');
   // Legacy retail artwork includes a 32-unit simulated status bar. Clip only that artwork.
   phone.style.setProperty('--retail-origin', (safeTop - 32) + 'px');
   phone.style.setProperty('--home-zoom', logicalWidth / 360);
   const headingTop = safeTop + Math.max(52, Math.min(90, contentHeight * .105));
   const cardTop = headingTop + 108;
   phone.style.setProperty('--result-heading-top', headingTop + 'px');
   phone.style.setProperty('--result-card-top', cardTop + 'px');
   phone.style.setProperty('--result-scale', Math.max(.3, Math.min(1, (safeTop + contentHeight - cardTop - 112) / 368)));
   phone.style.setProperty('--scratch-gap', Math.max(10, Math.min(40, (contentHeight - 548) / 4)) + 'px');
   phone.style.setProperty('--ticket-scale', Math.min(1, Math.max(.44, (contentHeight - 218) / 420)));
 }
 window.addEventListener('resize', fit);
 viewport?.addEventListener('resize', fit);
 const sizeObserver = new ResizeObserver(fit);
 sizeObserver.observe(stage);
 fit();
 const theme = document.querySelector('meta[name=theme-color]');
 const appScreen = phone.querySelector('#screen');
 function syncTheme() {
   const color = getComputedStyle(stage).getPropertyValue('--app-surface').trim();
   if (color && theme.content !== color) {
     theme.content = color;
     document.documentElement.style.backgroundColor = color;
   }
 }
 const surfaces = new MutationObserver(syncTheme);
 surfaces.observe(appScreen,{childList:true});
 const pick=document.createElement('div');pick.id='cor-pick';pick.setAttribute('aria-label','Выбор сценария');
 pick.innerHTML='<h1>Коридорный тест</h1><p>Выберите сценарий и&nbsp;передайте телефон. Начнётся с&nbsp;главной.</p><button type="button" data-o="win">С&nbsp;выигрышем</button><button type="button" data-o="lose">Без выигрыша</button><small>Вернуться к&nbsp;выбору: удерживать левый верхний угол экрана 1,5&nbsp;секунды.</small>';
 document.body.appendChild(pick);stage.inert=true;
 surfaces.observe(pick,{attributes:true,attributeFilter:['hidden']});
 syncTheme();
 const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
 const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
 const preparing = entryParams.get('app') === '1';
 const systemReducesMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
 if (systemReducesMotion) {
   const label = document.createElement('label');
   label.className = 'motion-choice';
   label.innerHTML = '<input type="checkbox"> Включить полную анимацию розыгрыша для этого теста';
   const checkbox = label.querySelector('input');
   checkbox.addEventListener('change', () => {
     researcherMotion = checkbox.checked;
     document.documentElement.classList.toggle('research-motion', researcherMotion);
   });
   pick.insertBefore(label, pick.querySelector('button'));
 }
 // An iPhone browser tab and an installed web app are distinct launch contexts.
 // Keep device setup out of the participant's session once launched from Home.
 if (preparing && ios && !standalone && !scratchPreview) {
   const setup = document.createElement('section');
   setup.id = 'cor-install';
   setup.setAttribute('aria-labelledby', 'install-title');
   setup.innerHTML = '<img src="icon-180.png" width="64" height="64" alt=""><h1 id="install-title">Открыть без рамок</h1><p>Перед первым тестом добавьте прототип на экран «Домой» этого iPhone.</p><ol><li>Откройте эту страницу в Safari. Из Telegram это можно сделать через меню браузера.</li><li>Нажмите «Поделиться» → «На экран „Домой“».</li><li>Включите «Открыть как веб-приложение», если есть такой переключатель, и нажмите «Добавить».</li></ol><p>Запускайте тест с иконки <strong>Uzum Market</strong>. Панель Safari исчезнет.</p><button type="button">Посмотреть в браузере</button>';
   for (const child of pick.children) child.hidden = true;
   pick.appendChild(setup);
   setup.querySelector('button').addEventListener('click', () => {
     setup.remove();
     for (const child of pick.children) child.hidden = false;
   });
 }
 function start(o){
   pick.hidden=true;stage.inert=false;
   if(scratchPreview){
     chosenOutcome=o;save(M.pay(M.create(),o));surprise(true,true);
   }else{
     const sel=document.querySelector('#outcome');sel.value=o;sel.onchange();
   }
   fit();
 }
 pick.addEventListener('click', e=>{
   const button=e.target.closest('button[data-o]');
   if(!button)return;
   if(!standalone && document.fullscreenEnabled && !document.fullscreenElement){
     document.documentElement.requestFullscreen().catch(()=>{});
   }
   start(button.dataset.o);
 });
 if (scratchPreview) {
   if (!systemReducesMotion) start(want==='lose'?'lose':'win');
 } else if(want==='win'||want==='lose') start(want);
 // скрытый возврат к выбору: удержание левого верхнего угла
 let t=0,swallow=false;
 addEventListener('pointerdown',e=>{if(!pick.hidden)return;if(e.clientX<56&&e.clientY<56){clearTimeout(t);t=setTimeout(()=>{swallow=true;pick.hidden=false;stage.inert=true;},1500);}},true);
 const cancel=()=>{clearTimeout(t);if(swallow)setTimeout(()=>swallow=false,500);};addEventListener('pointerup',cancel,true);addEventListener('pointercancel',cancel,true);
 addEventListener('click',e=>{if(swallow){swallow=false;e.stopPropagation();e.preventDefault();}},true);
})();
