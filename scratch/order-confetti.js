window.OrderConfetti={start(host,{reduced=false}={}){
 if(reduced)return ()=>{};
 const canvas=document.createElement('canvas');canvas.className='order-confetti';canvas.setAttribute('aria-hidden','true');
 const width=host.clientWidth,height=host.clientHeight,ratio=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 ctx.setTransform(ratio,0,0,ratio,0,0);host.append(canvas);
 const colors=['#9548e8','#aa62e9','#ed7952','#f5b86b','#e7c3b0','#dcdbe5'];
 const particles=Array.from({length:112},()=>({
  angle:Math.random()*Math.PI*2,speed:750+Math.random()*650,size:4.5+Math.random()*3.2,
  spin:(Math.random()>.5?1:-1)*(2+Math.random()*4),phase:Math.random()*Math.PI*2,
  shape:Math.random(),color:colors[Math.floor(Math.random()*colors.length)],
  delay:Math.random()*.09,life:4.8+Math.random()*1.6,opacity:.8+Math.random()*.2
 }));
 let frame=0,disposed=false;const start=performance.now();
 const clear=()=>{if(disposed)return;disposed=true;cancelAnimationFrame(frame);canvas.remove();};
 const draw=now=>{
  if(disposed)return;
  const elapsed=(now-start)/1000;if(elapsed>=6.5){clear();return;}
  ctx.clearRect(0,0,width,height);
  for(const p of particles){
   const t=elapsed-p.delay;if(t<=0||t>=p.life)continue;
   const distance=(1-Math.exp(-4.6*t))/4.6*p.speed;
   const x=width*.5+Math.cos(p.angle)*distance*.88+Math.sin(t*2+p.phase)*t*3;
   const y=height*.36+Math.sin(p.angle)*distance*1.3+26*t+14*t*t;
   ctx.save();ctx.translate(x,y);ctx.rotate(p.phase+p.spin*t);
   ctx.scale(Math.max(.12,Math.abs(Math.cos(p.phase+t*8))),.8+.2*Math.sin(t*5+p.phase));
   ctx.globalAlpha=p.opacity*Math.min(1,t/.08)*Math.max(0,1-Math.max(0,t-2)/(p.life-2));ctx.fillStyle=p.color;
   ctx.beginPath();const s=p.size;
   if(p.shape<.18)ctx.arc(0,0,s*.45,0,Math.PI*2);
   else if(p.shape<.46){ctx.moveTo(-s*.6,s*.45);ctx.lineTo(s*.6,s*.4);ctx.lineTo(0,-s*.65);ctx.closePath();}
   else ctx.rect(-s*.6,-s*.35,s*1.2,s*.7);
   ctx.fill();ctx.restore();
  }
  frame=requestAnimationFrame(draw);
 };
 frame=requestAnimationFrame(draw);return clear;
}};
