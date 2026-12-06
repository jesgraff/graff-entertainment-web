(() => {
  'use strict';
  const carousel=document.querySelector('.find-shot-carousel');
  if(!carousel) return;
  const track=carousel.querySelector('.find-shot-track');
  const controls=carousel.querySelector('.find-shot-arrows');
  const before=controls.querySelector('.find-shot-previous');
  const after=controls.querySelector('.find-shot-next');
  const shots=[...track.querySelectorAll('.shot')];
  const max=()=>Math.max(0,track.scrollWidth-track.clientWidth);
  function refresh(){
    // Measure the rail again with the arrows visible (they reserve their own width).
    controls.hidden=false;
    const end=max();
    controls.hidden=end<2;
    before.disabled=track.scrollLeft<2;
    after.disabled=track.scrollLeft>=end-2;
  }
  function move(direction){
    const current=track.scrollLeft;
    const end=max();
    const origin=track.getBoundingClientRect().left;
    const stops=[0,...shots.map(shot=>Math.min(end,shot.getBoundingClientRect().left-origin+current)),end]
      .sort((a,b)=>a-b);
    const target=direction>0?stops.find(x=>x>current+2):[...stops].reverse().find(x=>x<current-2);
    if(target===undefined) return;
    track.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  before.addEventListener('click',()=>move(-1));
  after.addEventListener('click',()=>move(1));
  track.addEventListener('scroll',()=>{
    before.disabled=track.scrollLeft<2;
    after.disabled=track.scrollLeft>=max()-2;
  },{passive:true});
  // Normal touch scrolling is native. Arrow keys move the rail without stealing video controls.
  track.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      move(e.key==='ArrowRight'?1:-1);
    }
  });
  window.addEventListener('resize',refresh,{passive:true});
  refresh();
})();
