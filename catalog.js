(()=>{
 'use strict';
 const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
 const dock=$('.quick-nav'),ix=$('#work-index');
 const topLinks=$$('.quick-links a'),destinations=topLinks.map(a=>$(a.hash));
 let raf=false;
 function syncDock(){
   raf=false;
   const visible=ix.getBoundingClientRect().bottom<44;
   dock.classList.toggle('revealed',visible);
   $('.back-to-index').classList.toggle('show',visible);
   if(!visible)return;
   const passage=Math.min(innerHeight*.25,175);
   let active=destinations.findIndex(link=>{const r=link.getBoundingClientRect();return r.top<=passage&&r.bottom>passage});
   if(scrollY+innerHeight+5>=document.documentElement.scrollHeight||location.hash.startsWith('#film')&&$('#film').getBoundingClientRect().top<innerHeight*.45) active=2;
   topLinks.forEach((a,i)=>{if(active===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 }
 function schedule(){if(!raf){raf=true;requestAnimationFrame(syncDock)}}
 for(const name of ['scroll','pageshow','hashchange','resize','load'])addEventListener(name,schedule,{passive:true});
 syncDock();
 // Jumping from the fixed bar should behave like clicking a category on the cover.
 topLinks.forEach(a=>a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const target=$(a.hash);
   if(location.hash===a.hash){e.preventDefault();target.scrollIntoView({block:'start'})}
 }));

 // Keep old bookmarks working and preserve the starting position without a server.
 const cards=$$('.project-card');
 const oldRoutes=new Map(cards.map(card=>['#'+card.id.slice(5),card.getAttribute('href')]));
 const cacheKey='michaeloan.portfolio.list-position.v1';
 const storePosition=card=>{
   const r=card.getBoundingClientRect();
   if(r.bottom<0||r.top>=innerHeight)return;
   try{
     sessionStorage.setItem(cacheKey,JSON.stringify({card:card.id,top:r.top,w:innerWidth,h:innerHeight}));
   }catch{/* Browsers can deny session storage on file URLs. The card anchor still works. */}
 };
 cards.forEach(a=>a.addEventListener('click',event=>{
   if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey)storePosition(a);
 }));
 function land(){
   const hash=location.hash;
   if(oldRoutes.has(hash)){location.replace(oldRoutes.get(hash));return}
   const card=cards.find(a=>'#'+a.id===hash);
   if(!card)return;
   let saved;
   try{saved=JSON.parse(sessionStorage.getItem(cacheKey))}catch{}
   requestAnimationFrame(()=>{
     if(location.hash!==hash)return;
     const box=card.getBoundingClientRect();
     if(saved&&saved.card===card.id&&saved.w===innerWidth&&saved.h===innerHeight&&Number.isFinite(saved.top)&&saved.top<innerHeight-10&&saved.top+box.height>55){
       scrollBy({top:box.top-saved.top,behavior:'instant'});
     }else{
       const catalog=$('#projects');
       if(catalog.offsetHeight<=innerHeight+30)catalog.scrollIntoView({block:'start',behavior:'instant'});
       else card.scrollIntoView({block:'center',behavior:'instant'});
     }
     card.focus({preventScroll:true});
   });
 }
 if(oldRoutes.has(location.hash))land();
 else if(document.readyState==='complete')land();else window.addEventListener('load',land,{once:true});
 window.addEventListener('hashchange',land);

})();
