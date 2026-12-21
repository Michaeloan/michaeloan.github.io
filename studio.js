(()=>{
 'use strict';
 const items=[document.querySelector('.case-study')],dock=document.querySelector('.case-bar');
 const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
 function groupKeys(buttons,cb){
   buttons.forEach((btn,i)=>btn.addEventListener('keydown',e=>{
     if(e.metaKey||e.ctrlKey||e.altKey)return;
     const pos={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:buttons.length-1}[e.key];
     if(pos===undefined)return;
     e.preventDefault();const j=(pos+buttons.length)%buttons.length;cb(j);buttons[j].focus({preventScroll:true});
   }));
 }
 // Keep the visible image and its text together on small screens.
 function toProof(area){
   if(innerWidth>940)return;
   const r=area.getBoundingClientRect(),top=dock.offsetHeight+13;
   if(r.top<top-9||r.bottom>innerHeight-10)scrollBy({top:r.top-top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 const lightbox=$('#lightbox');
 const views=new Map();
 items.forEach((item,i)=>{
   const proof=$('.proof',item),frames=$$('.project-capture',item),steps=$$('.proof-choices button',item);
   const counter=$('.frame-rail output',item);let current=0;
   function show(j,bring=false){
     current=(j+frames.length)%frames.length;
     frames.forEach((frame,n)=>{
       frame.hidden=n!==current;steps[n].setAttribute('aria-pressed',String(n===current));
     });
     $('.step-context',item).textContent=$('.step-info>span',steps[current]).textContent;
     counter.textContent=(current+1)+' / '+frames.length;
     if(bring)toProof(proof);
   }
   frames.forEach((a,j)=>views.set(a.getAttribute('href'),()=>show(j)));
   steps.forEach((btn,j)=>btn.addEventListener('click',()=>show(j,true)));
   groupKeys(steps,j=>show(j,true));
   $$('[data-frame]',item).forEach(btn=>btn.addEventListener('click',()=>show(current+Number(btn.dataset.frame))));
   let start=null,lastSwipe=0;
   proof.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
   proof.addEventListener('touchend',e=>{
     if(!start||e.touches.length!==0)return;
     const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
     if(Math.abs(dx)>46&&Math.abs(dx)>1.75*Math.abs(dy)){lastSwipe=performance.now();show(current+(dx<0?1:-1))}
     start=null;
   },{passive:true});
   proof.addEventListener('touchcancel',()=>{start=null},{passive:true});
   proof.addEventListener('click',e=>{if(e.detail!==0&&lastSwipe>0&&performance.now()-lastSwipe<350){e.preventDefault();e.stopPropagation()}},true);
 });
 let activeFrame=null;
 const modalPicture=$('figure img',lightbox);
 if(modalPicture) new MutationObserver(()=>{
   const href=modalPicture.getAttribute('src');
   if(!href)return;
   activeFrame=views.get(href)||null;
   if(activeFrame)activeFrame();
 }).observe(modalPicture,{attributes:true,attributeFilter:['src']});
 lightbox.addEventListener('close',()=>{
   if(activeFrame){$('.case-study:not([hidden]) .project-capture:not([hidden])')?.focus({preventScroll:true});activeFrame=null}
 });
 
 const toggle=document.querySelector('.toggle');
 if(toggle){
toggle.addEventListener('click',()=>{
 const yes=toggle.getAttribute('aria-pressed')!=='true';
 toggle.setAttribute('aria-pressed',String(yes));
 toggle.textContent=yes?'重置演示':'模拟收到回执';
 document.querySelector('#result').textContent=yes?'已提交':'待核对';
 document.querySelector('#condition').textContent=yes?'回执与当前简历版本已关联':'仅生成简历，尚无回执';
});
 }
 const player=$('.clip-player');
 if(player){
   const v=$('video',player),controls=$$('[data-jump]',player);
   const times=controls.map(c=>Number(c.dataset.cue));
   const variants=$$('.variant'),play=$('.play-part');
   const whole=$('[data-whole]');
   let selected=0,opener;
   function choose(index){
    selected=index;const d=variants[index].dataset;
    variants.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===index)));
    $('.draft blockquote').textContent='“'+d.line+'”';
    $('.draft p').textContent=d.plan;
    $('time',play).textContent='00:'+d.at;
    play.setAttribute('aria-label','从 '+Number(d.at)+' 秒播放《一件上衣》的'+d.name+'片段');
   }
   function cue(j){
     if(!v.hasAttribute('src'))v.setAttribute('src',v.dataset.source);
     v.currentTime=times[j];
     v.play().catch(()=>{if(player.open)v.focus({preventScroll:true})});
   }
   function open(source,index){
     opener=source;
     if(typeof player.showModal!=='function'){location.href=v.dataset.source+'#t='+times[index];return}
     player.showModal();cue(index);
   }
   if(play){
     variants.forEach((btn,i)=>btn.addEventListener('click',()=>choose(i)));
     groupKeys(variants,choose);choose(0);
     play.addEventListener('click',()=>open(play,Number(variants[selected].dataset.clip)));
   }
   if(whole)whole.addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
     e.preventDefault();open(whole,0);
   });
   $$('[data-cut]').forEach(btn=>btn.addEventListener('click',()=>open(btn,Number(btn.dataset.cut))));
   function syncCue(){
     controls.forEach((c,i)=>{
       const active=!v.ended&&v.currentTime>=times[i]-.02&&v.currentTime<(times[i+1]??Infinity)-.02;
       if(active)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current');
     });
   }
   controls.forEach((c,i)=>c.addEventListener('click',()=>cue(i)));
   ['timeupdate','seeked','ended','play','loadedmetadata'].forEach(type=>v.addEventListener(type,syncCue));
   player.addEventListener('click',e=>{
     if(e.target!==player)return;const r=player.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)player.close();
   });
   player.addEventListener('close',()=>{v.pause();opener?.focus({preventScroll:true})});
   player.addEventListener('keydown',e=>{
     if(e.target===v||!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();const j=Math.max(0,controls.findIndex(c=>c.hasAttribute('aria-current')));
     cue((j+(e.key==='ArrowLeft'?-1:1)+times.length)%times.length);
   });
   document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()});
   window.addEventListener('pagehide',()=>{v.pause();if(player.open)player.close()});
 }

})();

(()=>{
 'use strict';
  const stage=document.getElementById('lightbox'),picture=stage.querySelector('figure img');
  if(!picture) return;
  const btn=document.createElement('button'),windowEl=document.createElement('div');
  btn.type='button';btn.className='actual-size';btn.hidden=true;
  windowEl.className='pan-window';windowEl.setAttribute('aria-label','截图区域，放大后可拖动查看细节');
  stage.querySelector('form').prepend(btn);
  let zoomed=false,drag;
  function changeScale(expanded,x=.5,y=.5) {
    zoomed=expanded;
    btn.textContent=expanded?'适应窗口':'放大细节';
    btn.setAttribute('aria-pressed',String(expanded));
    windowEl.classList.toggle('enlarged',expanded);
    windowEl.tabIndex=expanded?0:-1;
    stage.classList.toggle('zoomed',expanded);
    if(expanded){
      windowEl.style.setProperty('--pixels',Math.max(picture.naturalWidth,windowEl.clientWidth*1.7)+'px');
      windowEl.scrollLeft=windowEl.scrollWidth*x-windowEl.clientWidth/2;
      windowEl.scrollTop=windowEl.scrollHeight*y-windowEl.clientHeight/2;
    }else windowEl.scrollTo(0,0);
  }
  btn.addEventListener('click',()=>changeScale(!zoomed));
  picture.addEventListener('click',e=>{
    if(!stage.classList.contains('reading')||zoomed)return;
    const r=picture.getBoundingClientRect(),scale=Math.min(r.width/picture.naturalWidth,r.height/picture.naturalHeight);
    const x=.5+(e.clientX-r.left-r.width/2)/(scale*picture.naturalWidth);
    const y=.5+(e.clientY-r.top-r.height/2)/(scale*picture.naturalHeight);
    changeScale(true,x,y);
  });
  windowEl.addEventListener('pointerdown',e=>{
    if(!zoomed||e.pointerType!=='mouse'||e.button!==0)return;
    drag={x:e.clientX+windowEl.scrollLeft,y:e.clientY+windowEl.scrollTop};
    windowEl.setPointerCapture(e.pointerId);
  });
  windowEl.addEventListener('pointermove',e=>{
    if(zoomed&&drag)windowEl.scrollTo(drag.x-e.clientX,drag.y-e.clientY);
  });
  windowEl.addEventListener('lostpointercapture',()=>{drag=undefined});
  windowEl.addEventListener('touchstart',e=>{if(zoomed)e.stopPropagation()},{capture:true,passive:true});
  windowEl.addEventListener('touchend',e=>{if(zoomed)e.stopPropagation()},{capture:true,passive:true});
  windowEl.addEventListener('keydown',e=>{if(zoomed&&e.key.startsWith('Arrow'))e.stopPropagation()});
  const screens=new Set(Array.from(document.querySelectorAll('.project-capture'),a=>a.getAttribute('href')));
  new MutationObserver(()=>{
    const isScreen=screens.has(picture.getAttribute('src'));
    if(!isScreen&&!stage.classList.contains('reading'))return;
    stage.classList.toggle('reading',isScreen);
    btn.hidden=!isScreen;
    if(isScreen&&!windowEl.isConnected){picture.before(windowEl);windowEl.appendChild(picture)}
    else if(!isScreen&&windowEl.isConnected){windowEl.replaceWith(picture)}
    changeScale(false);
  }).observe(picture,{attributes:true,attributeFilter:['src']});
})();
