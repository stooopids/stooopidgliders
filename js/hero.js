/* The hero: the crew name slides in letter by letter, and snow falls over the painting. */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// split the title into letters for the slide-in; screen readers keep reading the whole name
const h1=document.getElementById('crewName');
h1.setAttribute('aria-label',h1.textContent);
h1.innerHTML=h1.textContent.split(' ').map(w=>`<span class="w" aria-hidden="true">${[...w].map(c=>`<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
h1.querySelectorAll('.ch').forEach((l,i)=>l.animate(
  [{transform:'translateX(-60px) skewX(-12deg)',opacity:0},{transform:'none',opacity:1}],
  {duration:reduce?1:700,delay:reduce?0:300+i*45,easing:'cubic-bezier(.2,.9,.3,1.2)',fill:'forwards'}));

// snowfall
(function(){
  const cv=document.getElementById('snow'),cx=cv.getContext('2d');let W,H;
  const flakes=Array.from({length:90},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.6,v:.0006+Math.random()*.0014,w:Math.random()*6.28}));
  function size(){const d=devicePixelRatio,r=cv.getBoundingClientRect();W=cv.width=r.width*d;H=cv.height=r.height*d}
  size();addEventListener('resize',size);
  function snow(){cx.clearRect(0,0,W,H);cx.fillStyle='rgba(255,255,255,.85)';
    for(const f of flakes){f.y+=f.v;f.w+=.02;if(f.y>1){f.y=-.02;f.x=Math.random()}
      cx.beginPath();cx.arc((f.x+Math.sin(f.w)*.004)*W,f.y*H,f.r*devicePixelRatio*1.4,0,6.28);cx.fill()}
    requestAnimationFrame(snow)}
  if(!reduce)snow();
})();
