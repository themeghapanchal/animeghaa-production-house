/* Gentle momentum without moving the page into a transformed wrapper. */
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 let target=scrollY,current=scrollY,rendered=scrollY,frame=0,last=0,touch=null,tau=.12;
 const maxScroll=()=>Math.max(0,root.scrollHeight-innerHeight);
 const clamp=y=>Math.max(0,Math.min(maxScroll(),y));
 const blocked=()=>reduced.matches||!!document.querySelector('dialog[open]')||document.body.style.overflow==='hidden';
 function cancel(){cancelAnimationFrame(frame);frame=0;last=0;target=current=rendered=scrollY;}
 function nestedScroll(node,delta){
  for(let el=node instanceof Element?node:node?.parentElement;el&&el!==document.body&&el!==root;el=el.parentElement){
   if(el.closest('dialog,textarea,select,[contenteditable="true"],[data-native-scroll]'))return true;
   if(el.scrollHeight>el.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(el).overflowY)){
    if(delta<0&&el.scrollTop>0||delta>0&&el.scrollTop+el.clientHeight<el.scrollHeight-1)return true;
   }
  }
  return false;
 }
 function tick(time){
  if(blocked()){cancel();return;}
  const dt=last?Math.min(50,time-last):16.67;last=time;
  target=clamp(target);
  const next=current+(target-current)*(1-Math.exp(-dt/(tau*1000)));
  if(Math.abs(target-next)<.8){scrollTo(0,target);current=rendered=scrollY;frame=0;last=0;return;}
  scrollTo(0,next);current=next;rendered=scrollY;
  frame=requestAnimationFrame(tick);
 }
 function glide(y,timeConstant=.12){
  if(!frame)current=scrollY;
  target=clamp(y);tau=timeConstant;
  if(!frame)frame=requestAnimationFrame(tick);
 }
 function setMode(){cancel();root.classList.toggle('smooth-enabled',!reduced.matches);}
 setMode();reduced.addEventListener('change',setMode);
 addEventListener('wheel',event=>{
  if(blocked()||event.ctrlKey||event.metaKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||nestedScroll(event.target,event.deltaY))return;
  const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
  event.preventDefault();glide((frame?target:scrollY)+delta,.12);
 },{passive:false});
 addEventListener('touchstart',event=>{
  if(event.touches.length!==1||blocked()){touch=null;cancel();return;}
  cancel();const point=event.touches[0];
  touch={x:point.clientX,y:point.clientY,lastY:point.clientY,lastTime:performance.now(),velocity:0,active:false,native:false};
 },{passive:true});
 addEventListener('touchmove',event=>{
  if(!touch||event.touches.length!==1||blocked()){touch=null;return;}
  const point=event.touches[0],dx=point.clientX-touch.x,dy=point.clientY-touch.y;
  if(touch.native)return;
  if(!touch.active){
   if(Math.max(Math.abs(dx),Math.abs(dy))<5)return;
   if(Math.abs(dx)>Math.abs(dy)||nestedScroll(event.target,-dy)){touch.native=true;return;}
   touch.active=true;
  }
  if(!event.cancelable){touch.native=true;cancel();return;}
  event.preventDefault();
  const now=performance.now(),dt=Math.max(8,now-touch.lastTime),delta=touch.lastY-point.clientY;
  touch.velocity=touch.velocity*.3+(delta/dt)*.7;
  glide((frame?target:scrollY)+delta,.045);
  touch.lastY=point.clientY;touch.lastTime=now;
 },{passive:false});
 addEventListener('touchend',()=>{
  if(touch?.active&&!touch.native&&!blocked()){
   const velocity=performance.now()-touch.lastTime<90?touch.velocity:0;
   const coast=Math.max(-innerHeight*.7,Math.min(innerHeight*.7,velocity*180));
   glide((frame?target:scrollY)+coast,.18);
  }
  touch=null;
 },{passive:true});
 addEventListener('touchcancel',()=>{touch=null;cancel();},{passive:true});
 addEventListener('scroll',()=>{
  // Respect scrollbar dragging, native keyboard scrolling and restored browser positions.
  if(!frame||Math.abs(scrollY-rendered)>3){cancel();}
 },{passive:true});
 addEventListener('keydown',event=>{
  if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Escape'].includes(event.key))cancel();
 });
 addEventListener('pointerdown',event=>{if(event.pointerType==='mouse')cancel();},{passive:true});
 addEventListener('resize',()=>{target=clamp(target);},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||blocked())return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||url.pathname!==location.pathname||url.search!==location.search||!url.hash)return;
  let id;try{id=decodeURIComponent(url.hash.slice(1));}catch{return;}
  const destination=document.getElementById(id);if(!destination)return;
  event.preventDefault();history.pushState(null,'',url.hash);
  const margin=parseFloat(getComputedStyle(destination).scrollMarginTop)||0;
  glide(scrollY+destination.getBoundingClientRect().top-margin,.18);
 });
})();
