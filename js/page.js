/* The rest of the page: the ice floe shapes, the glints on the ice, and sections fading in as you scroll. */
// ice floes: a wobbly rounded slab with a purple side, drawn to fit each card
function floeSVG(el){
  const old=el.querySelector('svg.slab'); if(old) old.remove();
  const b=el.querySelector('.bob'), w=b.offsetWidth+12, h=b.offsetHeight+12;
  const d=parseFloat(getComputedStyle(el).getPropertyValue('--d'))||18;
  let seed=[...el.textContent].reduce((a,c)=>a+c.charCodeAt(0),0);
  const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  const ph=[rnd()*6.28,rnd()*6.28], pts=[], N=90, cx=w/2, cy=h/2, n=3.6;
  for(let i=0;i<N;i++){const t=i/N*6.283, c=Math.cos(t), s=Math.sin(t);
    const k=1+.012*Math.sin(t*5+ph[0])+.016*Math.abs(Math.sin(t*11+ph[1]));
    pts.push([cx+Math.sign(c)*Math.pow(Math.abs(c),2/n)*(w/2-6)*k, cy+Math.sign(s)*Math.pow(Math.abs(s),2/n)*(h/2-6)*k]);}
  const path=dy=>{let p='';for(let i=0;i<N;i++){const a=pts[i],q=pts[(i+1)%N],m=[(a[0]+q[0])/2,(a[1]+q[1])/2+dy];
    p+=(i?' Q':'M')+(i?`${a[0].toFixed(1)} ${(a[1]+dy).toFixed(1)} `:'')+`${m[0].toFixed(1)} ${m[1].toFixed(1)}`}return p+'Z'};
  const NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg');
  svg.setAttribute('class','slab');svg.setAttribute('viewBox',`0 0 ${w} ${h+d}`);svg.setAttribute('aria-hidden','true');
  svg.innerHTML=`<path d="${path(d)}" fill="var(--floe-side)" stroke="var(--floe-dark)" stroke-width="3"/>
    <path d="${path(d*.45)}" fill="var(--floe-side)" opacity=".6"/>
    <path d="${path(0)}" fill="var(--floe)" stroke="var(--floe-rim)" stroke-width="3"/>`;
  b.prepend(svg);
}
const floes=[...document.querySelectorAll('.floe')];
const drawFloes=()=>floes.forEach(floeSVG);
document.fonts.ready.then(drawFloes);
// opening a drop-down changes an iceberg's height, so redraw its shape
document.querySelectorAll('.floe details').forEach(d=>d.addEventListener('toggle',drawFloes)); addEventListener('resize',drawFloes);

// glints on the ice
const gl=document.querySelector('.glints');
for(let i=0;i<30;i++){const g=document.createElement('i');g.style.left=Math.random()*95+'%';g.style.top=Math.random()*98+'%';
  g.style.width=20+Math.random()*90+'px';g.style.animationDelay=(-Math.random()*7)+'s';gl.appendChild(g)}

// reveal on scroll, staggered within each group
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
document.querySelectorAll('.reveal').forEach(el=>{
  const sib=[...el.parentElement.children].filter(c=>c.classList.contains('reveal'));
  el.style.transitionDelay=(sib.indexOf(el)*.12)+'s'; io.observe(el)});
