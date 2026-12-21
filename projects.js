(()=>{
  'use strict';
  // Use the same keyboard convention in each small group of controls.
  function bindKeys(group,activate) {
    group.forEach((button,index)=>button.addEventListener('keydown',event=>{
      if(event.ctrlKey||event.altKey||event.metaKey)return;
      const dest={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:group.length-1}[event.key];
      if(dest===undefined)return;
      event.preventDefault();
      let next=(dest+group.length)%group.length;
      activate(next);
      group[next].focus({preventScroll:true});
    }));
  }
  const periods=[...document.querySelectorAll('#ai-usage [role=tab]')];
  function choosePeriod(index) {
    periods.forEach((button,i)=>{
      button.tabIndex=i===index?0:-1;
      button.setAttribute('aria-selected',String(i===index));
      document.getElementById(button.getAttribute('aria-controls')).hidden=i!==index;
    });
  }
  periods.forEach((button,i)=>button.addEventListener('click',()=>choosePeriod(i)));
  bindKeys(periods,choosePeriod);
  document.querySelectorAll('.usage-plot').forEach(plot=>{
    const columns=Array.from(plot.querySelectorAll('.usage-col'));
    const tip=plot.querySelector('output');
    function point(index,focus=false){
      columns.forEach((col,i)=>{
        col.classList.toggle('highlight',i===index);
        if(focus) col.tabIndex=i===index?0:-1;
      });
      tip.textContent=columns[index]?.getAttribute('aria-label') || tip.dataset.hint;
    }
    columns.forEach((col,i)=>{
      col.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')point(i)});
      col.addEventListener('click',()=>point(i,true));
      col.addEventListener('focus',()=>point(i,true));
    });
    plot.addEventListener('pointerleave',()=>point(columns.indexOf(document.activeElement)));
    plot.addEventListener('focusout',e=>{if(!plot.contains(e.relatedTarget))point(-1)});
    bindKeys(columns,index=>point(index,true));
  });
})();
