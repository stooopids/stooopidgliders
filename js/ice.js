/* ---------- the ice: a tiny duck skates after your cursor and scrapes it ---------- */
// The pointer only sets a target. Every animation frame the duck glides toward it with a little
// momentum (a damped spring), so he speeds up, coasts and turns smoothly.
// The mark is built like a real blade cut:
//   - a thin groove (bluish shadow) with a bright lip beside it, drawn in opaque colours mixed
//     toward the ice so overlapping pieces never bead up;
//   - pressure: harder, faster pushes cut wider and brighter; easing off thins it to nothing;
//   - a slight weave from his strides;
//   - a dusting of scraped frost on the outside of the carve, heavier on fast pushes and sharp turns;
//   - ageing: the frost settles first, the groove lingers and slowly heals into the ice.
// Marks live in ice-zone coordinates and are redrawn on one viewport-sized canvas.
(function(){
  const zone=document.getElementById('ice'), cv=zone.querySelector('.scratch'), ctx=cv.getContext('2d');
  const sk=zone.querySelector('.skate-cursor');
  const LIFE=40000, FROST_LIFE=14000, MAXSEG=5000;
  const PULL=.0006, DAMP=.036;               // spring stiffness and drag, per ms (about 0.7 damping)
  const ICE=[233,240,247], LIP=[255,255,255], CUT=[176,192,226], FROST=[255,255,255];
  const mix=(c,k)=>`rgb(${Math.round(ICE[0]+(c[0]-ICE[0])*k)},${Math.round(ICE[1]+(c[1]-ICE[1])*k)},${Math.round(ICE[2]+(c[2]-ICE[2])*k)})`;
  let segs=[], parts=[], dpr=1, raf=0, lastT=0;
  let target=null, pos=null, vel={x:0,y:0}, client=null, inside=false, pType='mouse';
  let tail=[], facing=1, turnScale=1, flipFor=0, tilt=0, lastDir=null, phase=0, run=0, press=0;

  function size(){ dpr=Math.min(2,devicePixelRatio||1); cv.width=innerWidth*dpr; cv.height=innerHeight*dpr; }
  size(); addEventListener('resize',size);
  const zr=()=>zone.getBoundingClientRect();
  const toZone=(cx,cy)=>{const r=zr(); return {x:cx-r.left, y:cy-r.top};};
  const interactive=el=>el && el.closest && el.closest('a,button,input,textarea,select,label');
  const kick=()=>{ if(!raf){ lastT=performance.now(); raf=requestAnimationFrame(frame);} };

  function place(p){ target=p; pos={...p}; vel={x:0,y:0}; tail=[]; run=0; press=0; }

  zone.addEventListener('pointerenter',e=>{ pType=e.pointerType; inside=true; client={x:e.clientX,y:e.clientY}; place(toZone(e.clientX,e.clientY)); kick(); });
  zone.addEventListener('pointerdown',e=>{ pType=e.pointerType; inside=true; client={x:e.clientX,y:e.clientY}; place(toZone(e.clientX,e.clientY)); kick(); });
  zone.addEventListener('pointermove',e=>{
    pType=e.pointerType; client={x:e.clientX,y:e.clientY};
    const over=interactive(e.target);
    inside=!over;
    if(over){ sk.style.opacity=0; return; }
    const p=toZone(e.clientX,e.clientY);
    if(!pos) place(p); else target=p;
    kick();
  });
  zone.addEventListener('pointerleave',()=>{ inside=false; sk.style.opacity=0; });
  zone.addEventListener('pointercancel',()=>{ inside=false; target=pos; });
  // scrolling moves the ice under a still pointer: carry the duck along instead of carving a long line
  addEventListener('scroll',()=>{
    if(client && pos){ const p=toZone(client.x,client.y), dx=p.x-target.x, dy=p.y-target.y;
      pos.x+=dx; pos.y+=dy; target=p; tail=[]; run=0; }
    if(segs.length||pos) kick();
  },{passive:true});

  function addMark(a,c,b,press,nx,ny,turn,side){
    // frost: a few scraped grains just outside the cut, more on hard pushes and tight turns
    const grains=[], n=Math.round(press*3+turn*10+Math.random()*.8);
    for(let i=0;i<n;i++){
      const t=Math.random(), off=(1.5+Math.random()*Math.random()*7)*side;
      grains.push({x:a.x+(b.x-a.x)*t+nx*off+(Math.random()-.5)*1.5, y:a.y+(b.y-a.y)*t+ny*off+(Math.random()-.5)*1.5, r:.45+Math.random()*.9});
    }
    segs.push({x0:a.x,y0:a.y,cx:c.x,cy:c.y,x1:b.x,y1:b.y,w:.5+press*1.9,b:.55+press*.45,nx,ny,grains,t:performance.now()});
    if(segs.length>MAXSEG) segs.splice(0,segs.length-MAXSEG);
  }
  function shavings(p,vx,vy,speed,turn){
    const n=Math.min(4,Math.floor(speed*1.8+turn*5+Math.random()*.5));
    const len=Math.hypot(vx,vy)||1;
    for(let i=0;i<n;i++){
      const side=Math.random()<.5?1:-1, nx=-vy/len*side, ny=vx/len*side, k=.04+Math.random()*.12;
      parts.push({x:p.x,y:p.y,vx:nx*k-vx/len*.03,vy:ny*k-vy/len*.03,r:.6+Math.random()*1.1,t:performance.now(),life:380+Math.random()*400});
    }
    if(parts.length>240) parts.splice(0,parts.length-240);
  }

  function step(dt){
    if(!pos||!target) return;
    vel.x+=(target.x-pos.x)*PULL*dt; vel.y+=(target.y-pos.y)*PULL*dt;
    const drag=Math.exp(-DAMP*dt); vel.x*=drag; vel.y*=drag;
    const ox=pos.x, oy=pos.y;
    pos.x+=vel.x*dt; pos.y+=vel.y*dt;
    const speed=Math.hypot(vel.x,vel.y), ds=Math.hypot(pos.x-ox,pos.y-oy);   // px per ms, px this frame
    // pressure follows speed with a little lag; a fresh stroke ramps in over its first ~40px
    press+=(Math.min(1,speed*1.4)-press)*Math.min(1,dt*.01);
    if(speed<.03){ run=0; tail=[]; } else run+=ds;
    const p=press*Math.min(1,run/40);
    // the blade weaves a little either side of his path, one stride every ~110px
    phase+=ds*2*Math.PI/110;
    const len=speed||1, nx=-vel.y/len, ny=vel.x/len, sway=Math.sin(phase)*3.2*p;
    const blade={x:pos.x+nx*sway, y:pos.y+ny*sway};
    const last=tail[tail.length-1];
    if(p>.04 && (!last || Math.hypot(blade.x-last.x,blade.y-last.y)>1.6)){
      tail.push(blade); if(tail.length>3) tail.shift();
      if(tail.length===3){
        const [a,b,c]=tail, m1={x:(a.x+b.x)/2,y:(a.y+b.y)/2}, m2={x:(b.x+c.x)/2,y:(b.y+c.y)/2};
        let turn=0, side=1; const d=Math.atan2(vel.y,vel.x);
        if(lastDir!==null){ const dd=Math.atan2(Math.sin(d-lastDir),Math.cos(d-lastDir)); turn=Math.min(1,Math.abs(dd)*8); side=dd>0?-1:1; } lastDir=d;
        addMark(m1,b,m2,p,nx,ny,turn,side);
        if(speed>.45||turn>.5) shavings(pos,vel.x,vel.y,speed,turn);
      }
    }
    // pose: turn around only after clearly heading the other way for ~0.12s, then pivot smoothly
    if(Math.sign(vel.x)===-facing && Math.abs(vel.x)>.08){ flipFor+=dt; if(flipFor>120){ facing=-facing; flipFor=0; } } else flipFor=0;
    turnScale+=(facing-turnScale)*Math.min(1,dt*.018);
    const want=Math.max(-14,Math.min(14,Math.atan2(vel.y,Math.abs(vel.x)+.05)*180/Math.PI*.5))*Math.min(1,speed*3);
    tilt+=(want-tilt)*Math.min(1,dt*.012);
    const r=zr();
    sk.style.left=(r.left+pos.x)+'px'; sk.style.top=(r.top+pos.y)+'px';
    sk.style.transform=`translate(-55%,-97%) scaleX(${turnScale.toFixed(3)}) rotate(${(tilt*facing).toFixed(2)}deg)`;
    sk.style.opacity=(inside && pType==='mouse')?1:0;
    if(speed>.2) zone.classList.add('scraped');
  }

  function curve(s,ox=0,oy=0){ctx.beginPath();ctx.moveTo(s.x0+ox,s.y0+oy);ctx.quadraticCurveTo(s.cx+ox,s.cy+oy,s.x1+ox,s.y1+oy);ctx.stroke();}
  function frame(now){
    const dt=Math.min(40,now-lastT); lastT=now;
    step(dt);
    const r=zr();
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,innerWidth,innerHeight);
    segs=segs.filter(s=>now-s.t<LIFE); parts=parts.filter(q=>now-q.t<q.life);
    ctx.save(); ctx.beginPath(); ctx.rect(r.left,r.top,r.width,r.height); ctx.clip(); ctx.translate(r.left,r.top);
    ctx.lineCap='round'; ctx.lineJoin='round';
    const top=-r.top-30, bot=-r.top+innerHeight+30;
    const vis=segs.filter(s=>s.y1>top&&s.y1<bot);
    // ageing: k=1 fresh, 0 healed into the ice
    const age=s=>now-s.t, groove=s=>{const a=age(s)/LIFE; return s.b*(1-a*a);}, frost=s=>Math.max(0,1-age(s)/FROST_LIFE);
    // 1. frost grains
    for(const s of vis){ const k=frost(s); if(k<=0||!s.grains.length) continue;
      ctx.fillStyle=mix(FROST,k);
      for(const g of s.grains){ ctx.beginPath(); ctx.arc(g.x,g.y,g.r,0,7); ctx.fill(); } }
    // 2. the cut: a fine bluish shadow line, nudged to the shadow side
    for(const s of vis){ const k=groove(s); ctx.strokeStyle=mix(CUT,k*.9); ctx.lineWidth=Math.max(.6,s.w*.55); curve(s,.5,.9); }
    // 3. the bright lip on top
    for(const s of vis){ const k=groove(s); ctx.strokeStyle=mix(LIP,k); ctx.lineWidth=s.w; curve(s); }
    // flying shavings
    for(const q of parts){ const a=now-q.t, k=a/q.life;
      ctx.globalAlpha=.8*(1-k); ctx.fillStyle='#ffffff';
      ctx.beginPath(); ctx.arc(q.x+q.vx*a, q.y+q.vy*a+.00004*a*a, q.r*(1-k*.5), 0, 7); ctx.fill();
      ctx.lineWidth=.7; ctx.strokeStyle='rgba(91,123,224,.45)'; ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha=1;
    const moving=pos && (Math.hypot(vel.x,vel.y)>.004 || Math.hypot(target.x-pos.x,target.y-pos.y)>.5);
    if(moving||inside||segs.length||parts.length) raf=requestAnimationFrame(frame);
    else { raf=0; ctx.clearRect(0,0,innerWidth,innerHeight); }
  }
})();
