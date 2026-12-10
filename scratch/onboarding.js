/* Approved static onboarding, Figma 722:63963. */
window.StoryOnboarding=(()=>{
 const markup=`<section class="onboarding-scene" aria-label="Онбординг"><div class="st-status"><span>12:00</span><img class="st-signal" src="../assets/onboarding-final/status.svg" alt=""></div><header class="st-header"><span>Розыгрыш от Uzum Bank</span><button class="st-close" data-story-close aria-label="Закрыть онбординг"><img src="../assets/onboarding-final/close.svg" alt=""></button></header><div class="st-content"><div class="st-heading"><h2>Шанс выиграть<br>100% покупки</h2><p class="st-condition">с картой Uzum</p></div><div class="st-art" role="img" aria-label="Серебристая скретч-карта и золотая монетка Uzum"><div class="st-art-inner"><img class="st-card" src="../assets/onboarding-final/card.png?v=3" alt=""><div class="st-reveal" aria-hidden="true"><img class="st-band" src="../assets/recipient-763-78701/10ebc.svg" alt=""><span class="st-prize">100%</span></div><span class="st-cap st-cap-t">розыгрыш</span><span class="st-cap st-cap-b">стереть слой</span><img class="st-coin" src="../assets/coin-uzum.png?v=1" alt=""></div></div><div class="st-result"><p class="st-win">Скретч-карта есть — выигрыш!</p><p class="st-note">Скретч-карты нет — выигрыша нет</p></div></div><footer class="st-footer"><button class="primary st-cta" data-story-next>За покупками</button></footer><div class="st-home" aria-hidden="true"></div></section>`;
 function create(root,{onShop,onClose=onShop,onStep=()=>{}}){
  const abort=new AbortController();
  root.addEventListener('click',e=>{if(e.target.closest('[data-story-close]'))onClose();else if(e.target.closest('[data-story-next]'))onShop();},{signal:abort.signal});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();onClose();}},{signal:abort.signal});
  onStep(0);return {destroy:()=>abort.abort(),setReduced(){},getStep:()=>0};
 }
 return {markup,create};
})();
