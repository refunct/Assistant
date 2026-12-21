'use strict';
(() => {
  const links=all('#toc a'), sections=all('.chapter'), input=one('#query');
  const button=one('#tocButton'), summary=one('#results');
  document.body.classList.add('enhanced');
  function close(){button.setAttribute('aria-expanded','false')}
  button.onclick=()=>button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  one('#print').onclick=()=>window.print();
  const normalize=s=>s.toLowerCase().replaceAll('ё','е');
  const corpus=sections.map(el=>normalize(el.textContent));
  const select=()=>{
    const threshold=window.innerWidth>900?110:192;
    const visible=sections.filter(s=>!s.hidden);
    let active=visible[0];
    visible.forEach(section=>{if (section.getBoundingClientRect().top<threshold) active=section});
    if (window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)active=visible.at(-1);
    links.forEach((a,i)=>{
      if(sections[i]!==active) a.removeAttribute('aria-current');
      else if (!a.hasAttribute('aria-current')){
        a.setAttribute('aria-current','location');
        const pane=a.parentNode;
        if(a.offsetTop-pane.scrollTop<pane.offsetTop || a.offsetTop+a.offsetHeight>pane.offsetTop+pane.scrollTop+pane.clientHeight)
          pane.scrollTop=a.offsetTop-pane.offsetTop-pane.clientHeight/3;
      }
    });
  };
  let queued=false;
  window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{select();queued=false})}},{passive:true});
  function highlight(node,words) {
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(item=>{
      const val=item.nodeValue, lower=normalize(val);
      const pieces=document.createDocumentFragment();
      let pos=0;
      while(pos<val.length) {
        let start=-1,matched='';
        for(const word of words){
          const k=lower.indexOf(word,pos);
          if(k>=0 && (start<0||k<start)){start=k;matched=word}
        }
        if(start===-1)break;
        const mark=document.createElement('mark');
        mark.textContent=val.slice(start,start+matched.length);
        pieces.append(val.slice(pos,start),mark);
        pos=start+matched.length;
      }
      if(pos){pieces.append(val.slice(pos));item.replaceWith(pieces)}
    });
  }
  function filter(scroll=true) {
    const words=normalize(input.value).trim().split(/\s+/).filter(Boolean);
    let count=0;
    all('#text mark').forEach(el=>{const p=el.parentNode;el.replaceWith(el.textContent);p.normalize()});
    sections.forEach((s,i)=>{
      const hit=words.every(word=>corpus[i].includes(word));
      links[i].hidden=s.hidden=!hit;
      if(hit){count++;if(words.length) highlight(s,words)}
    });
    summary.hidden=!words.length;
    one('span',summary).textContent=count?'Найдено разделов — '+count:'Ничего не найдено. Сократите запрос.';
    if(scroll) {
      const area=one('.manual-body');
      window.scrollTo({top:window.scrollY+area.getBoundingClientRect().top-6,behavior:'instant'});
    }
    one('#toc').scrollTop=0;select();
  }
  input.addEventListener('input',()=>{close();filter()});
  input.addEventListener('keydown',event=>{if(event.key==='Enter'){const el=one('#text .chapter:not([hidden])');if(el) el.scrollIntoView()}});
  one('button',summary).onclick=()=>{input.value='';filter();input.focus({preventScroll:true})};
  links.forEach(a=>a.onclick=close);
  window.addEventListener('hashchange',()=>{if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target?.hidden){input.value='';filter(false);target.scrollIntoView()}}});
  select();
})();
