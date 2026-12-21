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
// Keep the full frame visible until playback is requested. Native controls
// remain available without JavaScript and take over as soon as play begins.
videos.forEach((v,n)=>{
  const stage=document.createElement('div'),start=document.createElement('button');
  stage.className='film-stage';
  start.type='button';
  start.className='film-start';
  start.setAttribute('aria-label','播放'+reels[n].querySelector('h3').textContent);
  start.innerHTML='<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#09272a" fill-opacity=".59" stroke="white" stroke-width="1.65"/><path d="m26 20 19 12-19 12z" fill="white"/></svg>';
  v.before(stage);stage.append(v,start);
  v.controls=false;
  function release(){
    const focused=document.activeElement===start;
    start.hidden=true;v.controls=true;
    if(focused)v.focus({preventScroll:true});
  }
  start.addEventListener('click',()=>{
    release();
    v.play().catch(()=>{if(!reels[n].hidden)v.focus({preventScroll:true})});
  });
  v.addEventListener('play',release);
  v.addEventListener('error',release);
});
const filters=all('.film-filter button');
const mediaRoot=document.getElementById('film');
const narrow=window.matchMedia('(max-width:1024px)');
const positionReadout=document.querySelector('.film-arrows output');
const available=()=>picks.filter(p=>!p.hidden);
let current=0;
function alignRail() {
  playlist.setAttribute('aria-orientation',narrow.matches?'horizontal':'vertical');
  const active=picks[current];
  const r=active.getBoundingClientRect(),box=playlist.getBoundingClientRect();
  if(narrow.matches){
    if(r.right>box.right+.5||r.left<box.left-.5)playlist.scrollLeft+=r.left-box.left-(box.width-r.width)/2;
  }else if(r.top<box.top-.5||r.bottom>box.bottom+.5){
    playlist.scrollTop+=r.top-box.top-(box.height-r.height)/2;
  }
}
function filterFilms(key){
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===key)));
  picks.forEach(p=>p.hidden=key!=='all'&&p.dataset.group!==key);
  playlist.scrollLeft=playlist.scrollTop=0;
}
function selectFilm(index,{write=false,focus=false,scroll=false}={}){
  const tab=picks[index];
  if(!tab)return;
  if(tab.hidden)filterFilms('all');
  current=index;
  picks.forEach((item,i)=>{
    if(i!==index&&!videos[i].paused)videos[i].pause();
    item.setAttribute('aria-selected',String(i===index));
    item.tabIndex=i===index?0:-1;
    reels[i].hidden=i!==index;
  });
  const v=videos[index];
  if(v.dataset.poster&&!v.poster)v.poster=v.dataset.poster;
  const subset=available();
  positionReadout.textContent=(subset.indexOf(tab)+1)+' / '+subset.length;
  if(write)setLocalHash(tab.hash);
  if(focus)tab.focus({preventScroll:true});
  alignRail();
  if(scroll)mediaRoot.scrollIntoView({behavior:'instant',block:'start'});
}
filters.forEach(btn=>btn.addEventListener('click',()=>{
  filterFilms(btn.dataset.category);
  const next=picks[current].hidden?picks.findIndex(p=>!p.hidden):current;
  selectFilm(next,{write:true});
}));
function move(delta,focus=false){
  const subset=available();
  let i=subset.indexOf(picks[current]);
  if(delta==='Home')i=0;
  else if(delta==='End')i=subset.length-1;
  else i=(i+delta+subset.length)%subset.length;
  selectFilm(picks.indexOf(subset[i]),{write:true,focus});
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
    e.preventDefault();selectFilm(i,{write:true,focus:true});
  });
  tab.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const dir={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,Home:'Home',End:'End'}[e.key];
    if(dir!==undefined){e.preventDefault();move(dir,true)}
    else if(e.key===' '||e.key==='Enter'){e.preventDefault();selectFilm(i,{write:true,focus:true})}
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
 if(index>=0)selectFilm(index,{scroll:true});
}
window.addEventListener('hashchange',fromHash);
window.addEventListener('resize',alignRail);
selectFilm(0);fromHash();
// The browser's own anchor handling can run after a deferred script.
window.addEventListener('load',()=>{
  if(picks[current].hash===location.hash){
    const top=mediaRoot.getBoundingClientRect().top;
    if(top<0&&top>-620)mediaRoot.scrollIntoView({behavior:'instant',block:'start'});
  }
},{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)videos.forEach(v=>v.pause())});
const watcher=new IntersectionObserver(entries=>entries.forEach(entry=>{
 const media=entry.target;
 if(entry.isIntersecting||media.paused)return;
 const bounds=media.getBoundingClientRect();
 if(bounds.width===0||bounds.height===0||bounds.bottom<=0||bounds.right<=0||bounds.top>=innerHeight||bounds.left>=innerWidth)media.pause();
}),{threshold:0});
videos.forEach(el=>watcher.observe(el));
all('[data-relative]').forEach(btn=>btn.addEventListener('click',()=>move(Number(btn.dataset.relative))));
