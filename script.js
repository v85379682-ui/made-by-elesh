(() => {
  const canvas = document.getElementById('flower-field');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, dpr = 1, flowers = [], pointer = { x: -1000, y: -1000, active: false }, scroll = 0, frame = 0;
  const mobile = () => window.innerWidth < 700;
  const count = () => Math.min(mobile() ? 115 : 230, Math.floor(width * height / (mobile() ? 6800 : 5200)));
  const rand = (a,b) => a + Math.random() * (b-a);

  function resize() {
    width = window.innerWidth; height = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    canvas.style.width = width+'px'; canvas.style.height = height+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const n = count(); flowers = [];
    for(let i=0;i<n;i++) {
      const depth = Math.random();
      flowers.push({x:rand(-.04,1.04), y:rand(.34,1.34), depth, size:rand(1.3,3.4)*(0.35+depth), phase:rand(0,Math.PI*2), vx:0, vy:0});
    }
  }
  function drawFlower(x,y,size,alpha,rotation) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(rotation); ctx.globalAlpha=alpha; ctx.fillStyle='#fff';
    for(let p=0;p<5;p++) {
      ctx.save(); ctx.rotate(p*Math.PI*2/5);
      ctx.beginPath(); ctx.ellipse(0,-size*.82,size*.36,size*.72,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0,0,size*.25,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  function render() {
    ctx.clearRect(0,0,width,height);
    const t = frame * .008;
    const rise = scroll * height * 1.22;
    for(const f of flowers) {
      const perspective = .25 + f.depth*.95;
      let x = f.x*width + Math.sin(t+f.phase)*2.5*perspective;
      let y = f.y*height - rise*(.3+f.depth*.7);
      y = ((y + height*1.4) % (height*1.4)) - height*.2;
      let size = f.size * (mobile()?1:1.12);
      const dx = x-pointer.x, dy = y-pointer.y, dist = Math.hypot(dx,dy);
      if(pointer.active && dist < (mobile()?85:125)) {
        const force = (1-dist/(mobile()?85:125)) * (mobile()?26:42);
        f.vx += (dx/(dist||1))*force*.055; f.vy += (dy/(dist||1))*force*.055;
      }
      x += f.vx; y += f.vy; f.vx *= .91; f.vy *= .91;
      const horizon = height*.42;
      const depthFade = Math.max(.08,Math.min(1,(y-horizon)/(height*.48)));
      const topFade = y < horizon ? Math.max(0,(y-height*.12)/(horizon-height*.12)) : 1;
      const alpha = Math.min(.92,depthFade*.9)*topFade;
      if(y>-20 && y<height+20 && alpha>.01) drawFlower(x,y,size,alpha,f.phase*.08);
    }
    frame++;
    if(!reduceMotion) requestAnimationFrame(render);
  }
  function updatePointer(e) {
    const rect=canvas.getBoundingClientRect(); pointer.x=e.clientX-rect.left; pointer.y=e.clientY-rect.top; pointer.active=true;
  }
  window.addEventListener('pointermove',updatePointer,{passive:true});
  window.addEventListener('pointerdown',updatePointer,{passive:true});
  window.addEventListener('pointerleave',()=>{pointer.active=false;},{passive:true});
  window.addEventListener('scroll',()=>{scroll=Math.min(1,window.scrollY/(Math.max(1,document.documentElement.scrollHeight-window.innerHeight)*.72));},{passive:true});
  window.addEventListener('resize',resize,{passive:true});
  resize(); render();

  const toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('.nav');
  if(toggle && nav) {
    toggle.addEventListener('click',()=>{
      const open=nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    });
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
      nav.classList.remove('open'); toggle.setAttribute('aria-expanded','false');
    }));
  }
})();