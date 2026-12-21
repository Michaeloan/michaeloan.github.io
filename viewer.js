(()=>{
 const el=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const stage=el('#lightbox');
 const main=all('[data-list]'),modes=all('.modes button'),gallery=el('.gallery');
 const other=all('[data-counterpart]');
 let books=false;
 function chooseBook(useBook,write=true){
  books=useBook;
  gallery.classList.toggle('books',useBook);
  modes.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===Number(useBook))));
  main.forEach(link=>{
   let photo=link.dataset.photo||link.getAttribute('href');
   if(!link.dataset.book)return;
   link.dataset.photo=photo;
   const img=link.querySelector('img');
   const alt=link.closest('.gallery-card').querySelector('[data-counterpart]');
   if(!img.dataset.source)img.dataset.source=img.getAttribute('src');
   if(img.srcset&&!img.dataset.choices)img.dataset.choices=img.srcset;
   if(books)img.removeAttribute('srcset');
   else if(img.dataset.choices)img.srcset=img.dataset.choices;
   img.src=books?link.dataset.book:img.dataset.source;
   img.alt=books?link.dataset.title+'的摄影与 AI 插画手帐':link.dataset.desc;
   link.href=books?link.dataset.book:photo;
   link.setAttribute('aria-label','放大查看'+link.dataset.title+(books?'手帐':'原片'));
   alt.href=books?photo:link.dataset.book;
   alt.textContent=books?'看原片':'看手帐';
  });
  if(write){
    try{history.replaceState(null,'',useBook?'#books':'#photos')}catch(e){location.hash=useBook?'books':'photos'}
  }
 }
 if(modes.length){
  modes.forEach((tab,i)=>tab.addEventListener('click',()=>chooseBook(i===1)));
  chooseBook(location.hash==='#books',false);
  window.addEventListener('hashchange',()=>{if(['#books','#photos'].includes(location.hash))chooseBook(location.hash==='#books',false)});
 }
 if(!stage||typeof stage.showModal!=='function')return;
 const img=new Image(),caption=stage.querySelector('figcaption'),flip=el('[data-flip]'),prev=el('[data-back]'),next=el('[data-next]'),count=stage.querySelector('output');
 caption.before(img);img.draggable=false;
 let list=[],index=0,book=false,source,start;
 function show(){
   let link=list[index],item=link.dataset;
   let path=book&&item.book?item.book:item.photo||link.getAttribute('href');
   img.alt=item.title+(book?' · 插画手帐':'');
   img.src=path;
   flip.hidden=!item.book;
   flip.textContent=book?'看原片':'看手帐';
   caption.textContent=item.title+(book?'　·　摄影与 AI 插画手帐':item.desc?'　'+item.desc:'');
   count.textContent=(index+1)+' / '+list.length;
   count.hidden=prev.hidden=next.hidden=list.length<2;
 }
 function move(direction){index=(index+direction+list.length)%list.length;show()}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);flip.onclick=()=>{book=!book;show()};
 function open(event,link,opposite=false){
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   event.preventDefault();source=event.currentTarget;
   all('video').forEach(v=>v.pause());
   list=main.filter(other=>other.dataset.list===link.dataset.list);index=list.indexOf(link);
   book=link.dataset.start==='1'||(opposite?!books:books);
   show();stage.showModal();
 }
 main.forEach(link=>link.addEventListener('click',e=>open(e,link)));
 other.forEach(link=>link.addEventListener('click',e=>open(e,link.closest('.gallery-card').querySelector('[data-list]'),true)));
 stage.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();index=e.key==='Home'?0:list.length-1;show()}
 });
 img.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 img.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  start=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.8*Math.abs(dy))move(dx<0?1:-1);
 },{passive:true});
 stage.addEventListener('click',e=>{
  if(e.target===stage){let r=stage.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)stage.close()}
 });
 stage.addEventListener('close',()=>{if(!stage.open){img.removeAttribute('src');source?.focus({preventScroll:true})}});
})();
