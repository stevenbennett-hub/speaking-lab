// Preview lesson opening: keep curriculum alignment available without placing
// an extra box between the student objectives and success criteria.
(() => {
  const d=document;
  const style=d.createElement('style');
  style.textContent=`
body .cover78 .sheet78 > details.ksEssentialsLink {
  background:transparent!important; border:0!important; box-shadow:none!important;
  padding:0!important; margin:14px 0 0!important; border-radius:0!important;
  color:inherit!important; font-size:14px!important;
}
body .cover78 .sheet78 > details.ksEssentialsLink > summary {
  display:inline-block!important; min-height:0!important; padding:6px 0!important;
  font-weight:600!important; color:inherit!important; text-decoration:underline;
  cursor:pointer; list-style:none; text-underline-offset:3px;
}
body .cover78 .sheet78 > details.ksEssentialsLink > summary::-webkit-details-marker {display:none}
body .cover78 .sheet78 > details.ksEssentialsLink > summary:focus-visible {
  outline:2px solid currentColor; outline-offset:4px; border-radius:3px;
}
body .cover78 .sheet78 > details.ksEssentialsLink[open] > summary {margin-bottom:4px}
body .cover78 .sheet78 > details.ksEssentialsLink p {margin:6px 0!important}
`;
  d.head.append(style);
  function arrange(){
    for(const sheet of d.querySelectorAll('.cover78 > .sheet78')){
      // Let the existing opening renderer build the cover before moving its
      // actual standards disclosure. No changes to the standard or source.
      const details=sheet.querySelector(':scope > details[data-ks65], :scope > details.ksConnect');
      if(!details||details.classList.contains('ksEssentialsLink'))continue;
      const summary=details.querySelector('summary');
      if(!summary)continue;
      const es=/conexión|estándares/i.test(summary.textContent)||d.documentElement.lang==='es';
      summary.textContent=es?'Información del curso · Estándares de Kansas':'Course Essentials · Kansas Standards Alignment';
      details.classList.add('ksEssentialsLink');
      sheet.append(details);
    }
  }
  let scheduled=false;
  function queue(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;arrange()})}
  const start=()=>{arrange();new MutationObserver(queue).observe(d.body,{childList:true,subtree:true})};
  if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})();
