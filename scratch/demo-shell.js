/* Review shell: state stays in the existing prototype model. */
(function(){
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const screens=[['onboarding','Онбординг','Знакомство с розыгрышем'],['cart','Корзина','Товары и участие'],['checkout','Оплата','Карта Uzum'],['surprise','Скретч-карта','Стирание и выигрыш'],['order','Заказ принят','Результат покупки'],['orders','Мои заказы','Заказ и кешбэк'],['profile','Профиль','Точка возврата к заказу'],['listing','Подборка товаров','Продолжение покупок']];
 let mode='prototype',route='purchase';
 const titles={purchase:['Розыгрыш','Покупка, скретч-карта и результат'],recipient:['Получатель ссылки','Карточка, свет и участие'],referral:['Реферальная анимация','Появление скретч-карты и мягкий свет']};
 q('#shell-map-grid').innerHTML=screens.map(([view,title,description],i)=>`<button class="shell-map-card" data-map-view="${view}"><span class="shell-map-number">${String(i+1).padStart(2,'0')}</span><span class="shell-map-title">${title}</span><span class="shell-map-description">${description}</span><span class="shell-map-state"></span></button>`).join('');
 const lock=view=>{const {record}=window.prototypeReview.get();return window.prototypeReview.busy()||(['surprise','order','orders'].includes(view)&&record.status==='unpaid')||(view==='surprise'&&record.status==='cancelled')||(view==='checkout'&&record.status!=='unpaid');};
 function setMode(next){mode=next;all('[data-mode]').forEach(b=>{const selected=b.dataset.mode===next;b.setAttribute('aria-selected',selected);b.tabIndex=selected?0:-1;});q('#shell-stage').hidden=next!=='prototype';q('#shell-scenarios').hidden=next!=='scenarios';q('#shell-map').hidden=next!=='map';resize();}
 function navigate(view){if(!window.prototypeDemo.go(view))return;setMode('prototype');document.body.classList.remove('shell-nav-open');q('#shell-menu').setAttribute('aria-expanded','false');sync();}
 function closeNav(){document.body.classList.remove('shell-nav-open');q('#shell-menu').setAttribute('aria-expanded','false');}
 function changeRoute(next,restart=false){if(window.prototypeReview.busy())return;route=next;if(restart)window.prototypeDemo.start(next);else if(next==='purchase'){const state=window.prototypeReview.get();window.prototypeDemo.go(state.record.status==='unpaid'?'cart':'order');}else window.prototypeDemo.go(next);setMode('prototype');closeNav();sync();}
 function sync(){
  const state=window.prototypeReview.get(),view=state.view,busy=window.prototypeReview.busy(),selectedView=state.view==='result'?'surprise':state.view;
  const stepViews={'show-intro':'onboarding','show-cart':'cart','show-checkout':'checkout','show-order':'order'};all('.steps button').forEach(b=>b.classList.toggle('active',stepViews[b.id]===selectedView));
  route=view==='recipient'?'recipient':view==='referral'?'referral':view==='listing'?route:'purchase';
  q('#shell-title').textContent=titles[route][0];q('#shell-subtitle').textContent=titles[route][1];
  q('#shell-state-label').textContent=q('#screen-label').textContent||'Состояние сценария';
  all('[data-route]').forEach(b=>{b.setAttribute('aria-current',String(b.dataset.route===route));b.disabled=busy;});
  all('[data-start]').forEach(b=>b.disabled=busy);
  all('[data-view],[data-map-view]').forEach(b=>{const v=b.dataset.view||b.dataset.mapView;b.disabled=lock(v);b.setAttribute('aria-current',String(v===selectedView));if(b.classList.contains('shell-map-card'))b.querySelector('.shell-map-state').textContent=b.disabled?(busy?'Идёт анимация':v==='checkout'?'Оплата завершена':'После оплаты'):v===selectedView?'Сейчас открыт':'Открыть экран ↗';});
  q('#outcome').closest('.demo-panel').querySelector('label[for="outcome"]').textContent='Сценарий показа';
  const options=q('#scratch-settings');if(options)options.hidden=!['surprise','result'].includes(view);
 }
 function resize(){if(mode!=='prototype')return;const canvas=q('.shell-canvas');const scale=Math.max(.45,Math.min(1,(canvas.clientWidth-32)/360,(window.innerHeight-(parseFloat(getComputedStyle(q('.shell-main')).paddingTop)||24)-50)/780));document.body.style.setProperty('--preview-scale',scale.toFixed(3));}
 all('[data-mode]').forEach(b=>{b.onclick=()=>setMode(b.dataset.mode);b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=all('[data-mode]'),i=tabs.indexOf(b),n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[n].click();tabs[n].focus();};});
 all('.steps button').forEach(b=>b.addEventListener('click',closeNav));
 q('.shell-brand').onclick=e=>{e.preventDefault();changeRoute('purchase');};
 document.addEventListener('pointerdown',e=>{if(document.body.classList.contains('shell-nav-open')&&!e.target.closest('.shell-sidebar,#shell-menu'))closeNav();});
 all('[data-route]').forEach(b=>b.onclick=()=>changeRoute(b.dataset.route));
 all('[data-start]').forEach(b=>b.onclick=()=>changeRoute(b.dataset.start,true));
 all('[data-view],[data-map-view]').forEach(b=>b.onclick=()=>navigate(b.dataset.view||b.dataset.mapView));
 q('#shell-menu').onclick=()=>{const open=document.body.classList.toggle('shell-nav-open');q('#shell-menu').setAttribute('aria-expanded',String(open));};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav();});
 window.DemoShell={sync};new ResizeObserver(resize).observe(q('.shell-canvas'));window.addEventListener('resize',resize);sync();resize();
})();
