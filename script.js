const menu=document.querySelector('.menu-button'),nav=document.querySelector('.nav');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
const reel=document.querySelector('.hero-reel');if(reel&&matchMedia('(prefers-reduced-motion: reduce)').matches){reel.pause();reel.removeAttribute('autoplay')}
const dialog=document.querySelector('#gallery-dialog');let current=[],index=0,project=null;
function fitViewer(){
 if(!dialog?.open)return;
 const media=dialog.querySelector('.dialog-content img,.dialog-content video');
 if(!media)return;
 const item=current[index];
 const width=item.width||media.videoWidth||media.naturalWidth;
 const height=item.height||media.videoHeight||media.naturalHeight;
 if(!width||!height)return;
 const ratio=width/height;
 const viewportWidth=document.documentElement.clientWidth;
 const viewportHeight=window.visualViewport?.height||innerHeight;
 const maxWidth=Math.min(1240,viewportWidth-24);
 const maxHeight=viewportHeight-24;
 const content=dialog.querySelector('.dialog-content');
 const contentCSS=getComputedStyle(content),dialogCSS=getComputedStyle(dialog);
 const borders=parseFloat(dialogCSS.borderLeftWidth)+parseFloat(dialogCSS.borderRightWidth);
 const padding=parseFloat(contentCSS.paddingLeft)+parseFloat(contentCSS.paddingRight);
 const horizontalChrome=padding+borders;
 let mediaWidth=Math.max(1,maxWidth-horizontalChrome);
 // Fit the panel around the real media rectangle, accounting for wrapped captions.
 for(let pass=0;pass<5;pass++){
  dialog.style.width=(mediaWidth+horizontalChrome)+'px';
  media.style.width=mediaWidth+'px';media.style.height=(mediaWidth/ratio)+'px';
  const chrome=dialog.scrollHeight-media.offsetHeight+borders;
  const next=Math.max(1,Math.min(mediaWidth,(maxHeight-chrome)*ratio));
  if(Math.abs(next-mediaWidth)<.5)break;
  mediaWidth=next;
 }
 dialog.style.width=(mediaWidth+horizontalChrome)+'px';
 media.style.width=mediaWidth+'px';media.style.height=(mediaWidth/ratio)+'px';
 media.style.aspectRatio=width+' / '+height;
 media.classList.add('is-sized');
}
function showItem(){
 const item=current[index],content=dialog.querySelector('.dialog-content');
 content.querySelector('video')?.pause();content.replaceChildren();
 const media=document.createElement(item.type==='video'?'video':'img');
 if(item.type==='video'){if(item.poster)media.poster=item.poster;media.controls=true;media.playsInline=true;media.preload='metadata';media.addEventListener('loadedmetadata',fitViewer,{once:true});}
 else{media.alt=item.alt||project.title;media.addEventListener('load',fitViewer,{once:true});}
 media.src=item.src;content.append(media);
 dialog.querySelector('.dialog-title').textContent=project.title;
 const description=dialog.querySelector('.dialog-description');description.textContent=project.desc||project.subtitle||'';description.hidden=!description.textContent;
 dialog.querySelector('.count').textContent=`${index+1} / ${current.length}`;
 dialog.querySelectorAll('[data-nav]').forEach(x=>x.hidden=current.length<2);
 fitViewer();
}
function openGallery(id,start=0){project=window.portfolioData.find(x=>x.id===id);if(!project)return;current=project.media;index=start;showItem();dialog.showModal();document.body.style.overflow='hidden';fitViewer();}
addEventListener('resize',fitViewer,{passive:true});
window.visualViewport?.addEventListener('resize',fitViewer,{passive:true});
document.querySelectorAll('[data-project]').forEach(btn=>btn.addEventListener('click',()=>openGallery(btn.dataset.project,Number(btn.dataset.index||0))));
function closeGallery(){if(!dialog?.open||dialog.classList.contains('is-closing'))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){dialog.close();return}dialog.classList.add('is-closing');setTimeout(()=>{dialog.close();dialog.classList.remove('is-closing')},200)}
dialog?.querySelector('.dialog-close').addEventListener('click',closeGallery);dialog?.addEventListener('cancel',event=>{event.preventDefault();closeGallery()});dialog?.addEventListener('close',()=>{dialog.querySelector('video')?.pause();dialog.querySelector('.dialog-content').replaceChildren();document.body.style.overflow=''});
dialog?.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeGallery()}});
function step(d){index=(index+d+current.length)%current.length;dialog.querySelector('video')?.pause();showItem()}
dialog?.querySelectorAll('[data-nav]').forEach(btn=>btn.addEventListener('click',()=>step(Number(btn.dataset.nav))));dialog?.addEventListener('keydown',event=>{if(event.target.tagName==='VIDEO')return;if(event.key==='ArrowRight'){event.preventDefault();step(1)}if(event.key==='ArrowLeft'){event.preventDefault();step(-1)}});
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));document.querySelectorAll('[data-category]').forEach(card=>card.hidden=btn.dataset.filter!=='all'&&card.dataset.category!==btn.dataset.filter)}));

// Open the specific gallery project linked from the homepage, without autoplaying audio.
const linkedProject=new URLSearchParams(location.search).get('project');
if(dialog&&linkedProject&&window.portfolioData?.some(item=>item.id===linkedProject)){
 const trigger=[...document.querySelectorAll('[data-project]')].find(item=>item.dataset.project===linkedProject);
 if(trigger){trigger.focus({preventScroll:true});openGallery(linkedProject);}
}
