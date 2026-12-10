// Получатель ссылки: та же сцена и карточка, что на экране выигрыша (PlatinumScratch),
// монета сама стирает слой и проявляет «100%». Личное победителя (сумма, дата) убрано,
// вместо суммы — «кешбэк за покупку», как в сторис. Тексты снизу появляются после проявления.
window.RecipientScene={
markup:'<section class="rcp-root" aria-label="Получатель ссылки"><div class="veil platinum-veil">'+PlatinumScratch.markup+'</div></section>',
create(root,{reduced=false,onClose=()=>{},onCta=null}={}){
 const NB=' ',ps=root.querySelector('#platinum-scene');
 ps.classList.add('ps-recipient');
 ps.querySelector('#ps-close').hidden=false;ps.querySelector('#ps-close').setAttribute('aria-label','Закрыть просмотр');
 ps.insertAdjacentHTML('beforeend','<div class="rcp-invite" aria-live="polite"><p class="dr-invite-title">Платите картой Uzum<br>в'+NB+'Uzum Market</p><p class="dr-invite-note">Заказ участвует автоматически</p></div>');
 const invite=ps.querySelector('.rcp-invite');let t=0;
 const show=()=>{clearTimeout(t);t=setTimeout(()=>invite.classList.add('in'),reduced?0:1400)};
 const scene=PlatinumScratch.create(ps,{outcome:'win',amount:0,recipient:'кешбэк за'+NB+'покупку',options:{},status:document.querySelector('#scratch-settings'),reduced,onReveal:show,onSettled(){},onClose,onShare(){},onRules(){}});
 const title=ps.querySelector('#ps-title');title.innerHTML='Мой заказ —<br>в'+NB+'подарок!';
 /* фокус на сцене, а не на крестике: без нажатия кольцо фокуса на крестике выглядит как ошибка */ps.tabIndex=-1;ps.focus({preventScroll:true});
 let p=0;if(reduced)scene.reveal();else p=setTimeout(()=>scene.play(),900);
 return {destroy(){clearTimeout(t);clearTimeout(p);scene.destroy();}};
}
};
