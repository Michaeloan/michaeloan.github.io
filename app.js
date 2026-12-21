const videos = [...document.querySelectorAll('.film video')];
const all = s => [...document.querySelectorAll(s)];
const covers = all('.covers img');
const choices = all('.selector button');
choices.forEach((btn,n)=>btn.addEventListener('click',()=>{
  covers.forEach((img,i)=>img.classList.toggle('chosen',i===n));
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  document.querySelector('#location').textContent=btn.dataset.title;
}));
const picks=all('.pick'), reels=all('.film'), playlist=document.querySelector('.playlist');
const seekButtons=reels.map(panel=>Array.from(panel.querySelectorAll('button[data-second]')));
function setLocalHash(hash) {
  if(location.hash===hash)return;
  try{history.replaceState(null,'',hash)}catch(e){location.hash=hash}
}
function alignRail() {
  const landscape=window.matchMedia('(max-width:1024px)').matches;
  playlist.setAttribute('aria-orientation',landscape?'horizontal':'vertical');
  if (!landscape) return;
  const active=playlist.querySelector('[aria-selected=true]');
  if (!active)return;
  const r=active.getBoundingClientRect(),box=playlist.getBoundingClientRect();
  if(r.right>box.right||r.left<box.left)playlist.scrollLeft+=r.left-box.left-(box.width-r.width)/2;
}
function selectFilm(index,fromUser=false,scroll=false) {
  picks.forEach((tab,i)=>{
    if(i!==index&&!videos[i].paused)videos[i].pause();
    tab.setAttribute('aria-selected',String(i===index));
    tab.tabIndex=i===index?0:-1;
    reels[i].hidden=i!==index;
  });
  const label=document.querySelector('.film-arrows output');
  label.textContent=(index+1)+' / '+picks.length;
  if(fromUser){setLocalHash(picks[index].hash);picks[index].focus({preventScroll:true})}
  alignRail();
  if(scroll)document.querySelector('#film').scrollIntoView({behavior:'instant',block:'start'});
}
function seekFilm(n,i) {
  const v=videos[n],at=Number(seekButtons[n][i].dataset.second);
  if(v.readyState<1)v.preload='auto';
  v.currentTime=at;
  v.play().catch(()=>{v.focus({preventScroll:true})});
}
picks.forEach((tab,i)=>{
  tab.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    selectFilm(i,true);
  });
  tab.addEventListener('keydown',e=>{
    const dir={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
    let next=i;
    if(dir)next=(i+dir+picks.length)%picks.length;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=picks.length-1;
    else if(e.key!==' '&&e.key!=='Enter')return;
    e.preventDefault();selectFilm(next,true);
  });
});
videos.forEach((v,n)=>{
 const marks=seekButtons[n];
 function sync() {
   marks.forEach((mark,i)=>{
     const active=!v.ended&&v.readyState>0&&v.currentTime>=Number(mark.dataset.second)-.001&&v.currentTime<Number(marks[i+1]?.dataset.second??Infinity)-.001;
     if(active)mark.setAttribute('aria-current','true');
     else mark.removeAttribute('aria-current');
   });
 }
 marks.forEach((mark,i)=>mark.addEventListener('click',()=>{
   const r=v.getBoundingClientRect();if(r.top<-.25*r.height||r.bottom>window.innerHeight+.25*r.height)v.scrollIntoView({block:'center',behavior:'instant'});
   seekFilm(n,i);
 }));
 v.addEventListener('play',()=>{videos.forEach(other=>{if(v!==other&&!other.paused)other.pause()});sync()});
 ['timeupdate','ended','seeked','loadedmetadata'].forEach(event=>v.addEventListener(event,sync));
});
function fromHash() {
 const index=picks.findIndex(tab=>tab.hash===location.hash);
 if(index>=0)selectFilm(index,false,true);
}
window.addEventListener('hashchange',fromHash);
window.addEventListener('resize',alignRail);
selectFilm(0);fromHash();
document.addEventListener('visibilitychange',()=>{if(document.hidden)videos.forEach(v=>v.pause())});
const watcher=new IntersectionObserver(entries=>entries.forEach(entry=>{
 const media=entry.target;
 if(entry.isIntersecting||media.paused)return;
 const bounds=media.getBoundingClientRect();
 if(bounds.width===0||bounds.height===0||bounds.bottom<=0||bounds.right<=0||bounds.top>=innerHeight||bounds.left>=innerWidth)media.pause();
}),{threshold:0});
videos.forEach(el=>watcher.observe(el));
all('[data-relative]').forEach(btn=>btn.addEventListener('click',()=>{
 const active=picks.findIndex(p=>p.getAttribute('aria-selected')==='true');
 const next=(active+Number(btn.dataset.relative)+picks.length)%picks.length;
 selectFilm(next,false,false);setLocalHash(picks[next].hash);
}));
