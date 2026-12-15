document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{const category=button.dataset.filter;let count=0;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelectorAll('.project-card').forEach(card=>{card.hidden=category!=='All'&&!card.dataset.categories.split(' ').includes(category);if(!card.hidden)count++});document.getElementById('filter-status').textContent=count+' projects shown';}));
const dialog=document.querySelector('.media-dialog');
if(dialog&&typeof dialog.showModal==='function'){document.querySelectorAll('[data-artwork]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();const image=dialog.querySelector('img');image.src=link.href;image.alt=link.querySelector('img').alt;dialog.showModal();}));dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});dialog.addEventListener('close',()=>dialog.querySelector('img').removeAttribute('src'));}
document.querySelectorAll('.mobile-menu a').forEach(link=>link.addEventListener('click',()=>link.closest('details').open=false));

// Shared landing-page navigation on Graphic Design and its case studies.
const categoryMenu=document.querySelector('.menu-button'),categoryNav=document.querySelector('#site-nav');
categoryMenu?.addEventListener('click',()=>{const expanded=categoryMenu.getAttribute('aria-expanded')!=='true';categoryMenu.setAttribute('aria-expanded',String(expanded));categoryNav?.classList.toggle('open',expanded);});
categoryNav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{categoryMenu?.setAttribute('aria-expanded','false');categoryNav.classList.remove('open');}));
