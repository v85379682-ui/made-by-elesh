(() => {
  const canvas = document.getElementById('flower-field');
  const hero = canvas?.closest('.hero');
  if (!canvas || !hero) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: -1000, y: -1000, active: false };
  let width = 0, height = 0, dpr = 1;
  let plants = [], distantFlowers = [], grassBlades = [], sparkles = [];
  let raf = 0, frame = 0, lastDraw = 0;
  let targetRise = 0, currentRise = 0;

  const mobile = () => window.innerWidth <= 760;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const random = (lo, hi) => lo + Math.random() * (hi - lo);

  function createField() {
    plants = [];
    distantFlowers = [];
    grassBlades = [];
    sparkles = [];
    const phone = mobile();

    // The supplied reference crop provides the photo-real floral texture.
    // These 300–500 animated plants add gentle, individually phased wind motion.
    const plantCount = phone ? 300 : 500;
    const palette = ['#f5dbea', '#dceefa', '#e4def8', '#d8f0ef', '#f3e3ed'];

    for (let i = 0; i < plantCount; i += 1) {
      const depth = Math.pow(Math.random(), 0.78);
      const spread = 0.08 + depth * 0.96;
      const x = 0.5 + random(-spread, spread);
      const groundY = 0.43 + Math.pow(depth, 1.18) * 0.57;
      const stemLength = width * (0.012 + depth * random(0.025, 0.075));
      const color = depth > 0.56 && Math.random() < 0.27
        ? palette[Math.floor(Math.random() * palette.length)]
        : '#f4f4f2';

      plants.push({
        x, depth, groundY, stemLength,
        size: 0.8 + depth * random(2.8, phone ? 6.2 : 8.5),
        phase: random(0, Math.PI * 2),
        speed: random(0.42, 0.9),
        sway: width * random(0.003, 0.012) * (0.35 + depth),
        lean: random(-0.42, 0.42),
        curve: random(-0.3, 0.3),
        bloomAngle: random(-0.16, 0.16),
        color,
        center: depth > 0.74 && Math.random() < 0.13 ? '#f7e4b9' : '#fff'
      });
    }

    // Tiny five-petal flowers fade into the horizon.
    const farCount = phone ? 130 : 220;
    for (let i = 0; i < farCount; i += 1) {
      distantFlowers.push({
        x: random(-0.04, 1.04),
        y: random(0.38, 0.61),
        size: random(0.35, 1.0),
        alpha: random(0.12, 0.48),
        angle: random(0, Math.PI * 2)
      });
    }

    const grassCount = phone ? 190 : 320;
    for (let i = 0; i < grassCount; i += 1) {
      const depth = random(0.38, 1);
      grassBlades.push({
        x: random(-0.04, 1.04),
        y: 0.62 + depth * 0.4,
        depth,
        length: width * random(0.012, 0.045) * depth,
        lean: random(-0.65, 0.65),
        phase: random(0, Math.PI * 2),
        speed: random(0.35, 0.8),
        color: Math.random() < 0.5 ? '#203b2d' : '#38513b'
      });
    }

    for (let i = 0; i < 22; i += 1) {
      sparkles.push({x:random(.02,.98),y:random(.09,.41),r:random(.3,.8),phase:random(0,Math.PI*2)});
    }
    plants.sort((a,b)=>a.depth-b.depth);
    grassBlades.sort((a,b)=>a.depth-b.depth);
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, mobile() ? 1.05 : 1.35);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    createField();
    render();
  }

  function cubicPoint(p0,p1,p2,p3,t) {
    const u=1-t;
    return {
      x:u*u*u*p0.x+3*u*u*t*p1.x+3*u*t*t*p2.x+t*t*t*p3.x,
      y:u*u*u*p0.y+3*u*u*t*p1.y+3*u*t*t*p2.y+t*t*t*p3.y
    };
  }

  function drawFlower(x,y,size,color,alpha,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.globalAlpha=alpha;
    for(let i=0;i<5;i+=1) {
      ctx.save();
      ctx.rotate(i*Math.PI*2/5);
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.ellipse(0,-size*.68,size*.29,size*.68,0,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle='#fff';
    ctx.beginPath();
    ctx.arc(0,0,Math.max(.3,size*.18),0,Math.PI*2);
    ctx.fill();
    ctx.restore();
  }

  function drawLeaf(point,size,side,angle,flutter,alpha) {
    ctx.save();
    ctx.translate(point.x,point.y);
    ctx.rotate(angle);
    ctx.globalAlpha=alpha;
    const length=size*(1.9+Math.abs(flutter)*.3);
    const gradient=ctx.createLinearGradient(0,0,side*length,-size*.15);
    gradient.addColorStop(0,'#172d21');
    gradient.addColorStop(.52,'#35583a');
    gradient.addColorStop(1,'#6e8651');
    ctx.fillStyle=gradient;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.bezierCurveTo(side*size*.22,-size*.6,side*length*.62,-size*.7+flutter,side*length,-size*.06);
    ctx.bezierCurveTo(side*length*.68,size*.36,side*size*.3,size*.3,0,0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle='rgba(190,207,153,.3)';
    ctx.lineWidth=Math.max(.3,size*.035);
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(side*length*.48,-size*.1+flutter*.3,side*length*.92,-size*.06);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlant(p,time,rise) {
    const baseX=p.x*width;
    const baseY=p.groundY*height-rise;
    const stem=p.stemLength*(.72+p.depth*.4);
    const breeze=Math.sin(time*.7+p.phase*.24);
    const smallGust=Math.sin(time*1.25+p.phase*1.6);
    const wind=(breeze*.76+smallGust*.24)*p.sway;
    const touch=pointer.active
      ? clamp((baseX-pointer.x)/95,-1,1)*Math.max(0,1-Math.abs(baseY-pointer.y)/150)*(mobile()?12:19)
      : 0;
    const lean=p.lean*stem+wind+touch;
    const curve=p.curve*stem+Math.sin(time*.48+p.phase)*stem*.13;
    const headX=baseX+lean;
    const headY=baseY-stem+Math.abs(lean)*.025;
    const size=p.size*(.44+p.depth*.85);
    const alpha=.14+p.depth*.66;
    const petalFlutter=Math.sin(time*1.5+p.phase)*(.035+p.depth*.06);
    if(baseY < -5 || headY > height+25) return;

    const p0={x:baseX,y:baseY};
    const p1={x:baseX+lean*.12+curve+wind*.24,y:baseY-stem*.27};
    const p2={x:headX-lean*.18-curve*.85-wind*.12,y:headY+stem*.23};
    const p3={x:headX,y:headY+size*.1};

    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.lineCap='round';
    const stemGradient=ctx.createLinearGradient(baseX,baseY,headX,headY);
    stemGradient.addColorStop(0,'#12251b');
    stemGradient.addColorStop(.58,p.depth>.6?'#456142':'#2f4935');
    stemGradient.addColorStop(1,'#7d8c60');
    ctx.strokeStyle=stemGradient;
    ctx.lineWidth=.45+p.depth*.65;
    ctx.beginPath();
    ctx.moveTo(p0.x,p0.y);
    ctx.bezierCurveTo(p1.x,p1.y,p2.x,p2.y,p3.x,p3.y);
    ctx.stroke();

    // Three leaves follow the actual curved stem and flutter independently.
    [0.32,.57,.78].forEach((t,index)=>{
      const pt=cubicPoint(p0,p1,p2,p3,t);
      const tx=3*(1-t)*(1-t)*(p1.x-p0.x)+6*(1-t)*t*(p2.x-p1.x)+3*t*t*(p3.x-p2.x);
      const ty=3*(1-t)*(1-t)*(p1.y-p0.y)+6*(1-t)*t*(p2.y-p1.y)+3*t*t*(p3.y-p2.y);
      const tangent=Math.atan2(ty,tx);
      const side=index%2===0?-1:1;
      const flutter=Math.sin(time*1.4+p.phase+index*2)*.15;
      const leafSize=size*(.9+p.depth*.9)*(index===2?.7:1);
      drawLeaf(pt,leafSize,side,tangent+side*(.68+flutter),flutter,alpha*.9);
    });

    // Curved five-petal bloom with a soft breeze response.
    ctx.save();
    ctx.translate(headX,headY);
    ctx.rotate(p.bloomAngle+petalFlutter+Math.atan2(lean,stem)*.45);
    for(let i=0;i<5;i+=1) {
      ctx.save();
      ctx.rotate(i*Math.PI*2/5+.02*Math.sin(time+p.phase+i));
      const petalSize=size*(.94+.06*Math.sin(p.phase+i*1.8));
      const petalGradient=ctx.createLinearGradient(0,0,0,-petalSize);
      petalGradient.addColorStop(0,p.color);
      petalGradient.addColorStop(.7,'#fff');
      petalGradient.addColorStop(1,p.color==='#f4f4f2'?'#dededb':p.color);
      ctx.fillStyle=petalGradient;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(-size*.3,-petalSize*.34,-size*.31,-petalSize*.84,0,-petalSize);
      ctx.bezierCurveTo(size*.31,-petalSize*.84,size*.3,-petalSize*.34,0,0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle=p.center;
    ctx.beginPath();
    ctx.arc(0,0,Math.max(.35,size*.18),0,Math.PI*2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawGrass(g,time,rise) {
    const x=g.x*width;
    const y=g.y*height-rise;
    const len=g.length;
    const wave=Math.sin(time*g.speed+g.phase)*len*.25;
    const lean=g.lean*len;
    ctx.save();
    ctx.globalAlpha=.13+g.depth*.28;
    ctx.strokeStyle=g.color;
    ctx.lineWidth=.4+g.depth*.55;
    ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.bezierCurveTo(x+lean*.2,y-len*.3,x+lean+wave*.35,y-len*.72,x+lean+wave,y-len);
    ctx.stroke();
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0,0,width,height);
    const time=frame/30;
    const rise=currentRise*height*.22;

    for(const s of sparkles) {
      ctx.globalAlpha=.18+.28*(.5+.5*Math.sin(time*1.1+s.phase));
      ctx.fillStyle='#fff';
      ctx.beginPath();
      ctx.arc(s.x*width,s.y*height-rise*.12,s.r,0,Math.PI*2);
      ctx.fill();
    }
    for(const g of grassBlades) drawGrass(g,time,rise);
    for(const flower of distantFlowers) {
      drawFlower(flower.x*width,flower.y*height-rise*.1,flower.size,'#f4f4f2',flower.alpha,flower.angle);
    }
    for(const p of plants) drawPlant(p,time,rise);
    ctx.globalAlpha=1;
    frame+=1;
  }

  function updateScroll() {
    targetRise=clamp(window.scrollY/Math.max(1,hero.offsetHeight),0,1);
    if(reducedMotion) { currentRise=targetRise; render(); }
  }

  function animate(timestamp) {
    if(document.hidden||reducedMotion) { raf=0; return; }
    if(timestamp-lastDraw>=1000/30) {
      currentRise+=(targetRise-currentRise)*.06;
      if(Math.abs(targetRise-currentRise)<.0005) currentRise=targetRise;
      render();
      lastDraw=timestamp;
    }
    raf=requestAnimationFrame(animate);
  }

  function start() {
    if(!reducedMotion&&!document.hidden&&!raf) raf=requestAnimationFrame(animate);
  }
  function stop() { if(raf) cancelAnimationFrame(raf); raf=0; }

  function movePointer(event) {
    const rect=canvas.getBoundingClientRect();
    pointer.x=event.clientX-rect.left;
    pointer.y=event.clientY-rect.top;
    pointer.active=true;
    if(reducedMotion) render();
  }
  window.addEventListener('pointermove',movePointer,{passive:true});
  window.addEventListener('pointerdown',movePointer,{passive:true});
  window.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')pointer.active=false;},{passive:true});
  window.addEventListener('pointercancel',()=>{pointer.active=false;},{passive:true});
  window.addEventListener('pointerleave',()=>{pointer.active=false;},{passive:true});
  window.addEventListener('scroll',updateScroll,{passive:true});
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());

  resize();
  updateScroll();
  start();
})();