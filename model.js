/* Adapted from the local 2026-10-08 Uzum prototype. Demo state, never real payments. */
(function(root){
const items=[{image:'06f21.png',price:83300,regularPrice:119000},{image:'cb1c9.png',price:678170,regularPrice:692010}];
const amount=items.reduce((sum,item)=>sum+item.price,0);
const Model={
 items,amount,saving:items.reduce((sum,item)=>sum+item.regularPrice-item.price,0),
 create(generation=1){return {version:2,generation,amount,status:'unpaid',outcome:null,revealed:false,credited:false};},
 pay(r,outcome){if(!['win','lose'].includes(outcome))throw Error('Invalid outcome');return r.status==='unpaid'?{...r,status:'placed',outcome}:r;},
 reveal(r){if(!['win','lose'].includes(r.outcome)||r.status==='unpaid'||r.status==='cancelled')throw Error('No chest');return r.revealed?r:{...r,revealed:true};},
 receive(r){return r.status==='placed'?{...r,status:'received'}:r;},
 cancel(r){return r.status==='placed'?{...r,status:'cancelled'}:r;},
 credit(r){return r.status==='received'&&r.outcome==='win'?{...r,credited:true}:r;},
 // Cancelled orders stay blocked while the waiting period is unapproved.
 next(r){if(r.status!=='received')throw Error('Not eligible');return this.create(r.generation+1);},
 // Keep saved demo outcomes and review links when correcting the old example total.
 restore(r){const next=r?.version===2&&r.amount===6478000?{...r,amount}:r;return this.valid(next)?next:null;},
 valid(r){return !!(r&&r.version===2&&Number.isInteger(r.generation)&&r.generation>0&&r.amount===amount&&['unpaid','placed','received','cancelled'].includes(r.status)&&typeof r.revealed==='boolean'&&typeof r.credited==='boolean'&&(r.status==='unpaid'?r.outcome===null&&!r.revealed&&!r.credited:['win','lose'].includes(r.outcome))&&(!r.credited||(r.status==='received'&&r.outcome==='win')));}
};
if(typeof module!=='undefined')module.exports=Model;else root.DrawModel=Model;
})(typeof window!=='undefined'?window:globalThis);
