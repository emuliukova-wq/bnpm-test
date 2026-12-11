/* Shared dismissal keeps the overlay mounted until its slide finishes. */
window.SheetMotion=(()=>{
 const exits=new WeakMap();
 function close(layer,panel,done,immediate=false){
  const pending=exits.get(layer);
  if(pending){if(immediate)pending();return;}
  let finished=false;
  const finish=()=>{if(finished)return;finished=true;exits.delete(layer);done();};
  exits.set(layer,finish);
  const systemReducesMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fullResearchMotion=document.documentElement.classList.contains('research-motion');
  if(immediate||document.body.classList.contains('no-motion')||(systemReducesMotion&&!fullResearchMotion)){finish();return;}
  layer.classList.add('sheet-closing');
  panel.inert=true;
  const animations=panel.getAnimations();
  if(!animations.length){finish();return;}
  Promise.allSettled(animations.map(animation=>animation.finished)).then(finish);
 }
 return {close};
})();
