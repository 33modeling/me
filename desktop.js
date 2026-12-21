(() => {
  const desktop = matchMedia('screen and (min-width: 1024px) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.querySelector('.sculpture canvas');
  if (!canvas) return;
  let dispose;
  function mount() {
    const root = document.documentElement;
    const ko = root.lang === 'ko';
    const button = document.querySelector('.motion-toggle');
    const ctx = canvas.getContext('2d');
    const header = document.querySelector('.nav-mast');
    const hero = document.querySelector('.intro-hero');
    const returnLink = document.querySelector('.section-return');
    const menuHash = returnLink?.hash;
    if (returnLink) returnLink.hash = '#introduction';
    const tau = 2*Math.PI;
    const {sin, cos, hypot} = Math;
    let visible = true, timer = 0, last = 0, phase = 0, paused = reduce.matches;
    let dx = 0, dy = 0, mx = 0, my = 0, width = 0, height = 0;
    let dark = root.dataset.theme === 'dark';
    const abort = new AbortController();
    const listen = (el, name, cb) => el.addEventListener(name, cb, {passive:true, signal: abort.signal});
    function progress() {
      const span = root.scrollHeight - root.clientHeight;
      header.toggleAttribute('data-away',scrollY>460);
      header.style.setProperty('--read', span > 0 ? Math.max(0, Math.min(scrollY/span, 1)) : 0);
    }
    listen(window, 'scroll', progress);
    progress();
    // Parallel, luminous strands wind around a three-dimensional trefoil.
    // Cache the centerline and its perpendicular frame, then deform the cross sections.
    const samples = 240, strands = 76;
    const curve = Array.from({length:samples}, (_,i) => {
      const t = tau*i/samples;
      const tx = cos(t)+4*cos(2*t), ty = -sin(t)+4*sin(2*t), tz = -3.9*cos(3*t);
      const xy = hypot(tx,ty), length = hypot(xy,tz);
      return {t, x:sin(t)+2*sin(2*t), y:cos(t)-2*cos(2*t), z:-1.3*sin(3*t),
        nx:-ty/xy, ny:tx/xy, bx:-tx*tz/(xy*length), by:-ty*tz/(xy*length), bz:xy/length,
        xs:new Float32Array(strands), ys:new Float32Array(strands)};
    });
    const dust = Array.from({length:150},(_,i) => [sin(i*47.6)*.48,cos(i*81.26)*.45,.45+.65*(i%9)/9]);
    const palette = ['#70efff','#3685ff','#855aff','#ed98ff','#847fff','#44cdff','#70efff'];
    function draw() {
      if (!ctx || !width || !height) return;
      const size = Math.min(width/(width < 680 ? 9.65 : 9),height/8.75);
      const tilt = .29 + .26*sin(phase*.55) + my*.32;
      const turn = -.33 + phase*.12 + mx*.28;
      const ca = cos(tilt), sa = sin(tilt), cb = cos(turn), sb = sin(turn);
      ctx.clearRect(0,0,width,height);
      ctx.save();
      ctx.translate(width*.5,height*.48);
      ctx.fillStyle = dark ? '#a3c9ff' : '#444dc9';
      for (const [x,y,r] of dust) {
        ctx.globalAlpha = .33 + .22*sin(phase*3 + x*100);
        ctx.beginPath(); ctx.arc(x*width,y*height+sin(phase+100*x)*6,r,0,tau); ctx.fill();
      }
      ctx.globalAlpha = 1;
      const gradient = ctx.createLinearGradient(-size*3,-size*2,size*3,size*2);
      palette.forEach((color,i)=>gradient.addColorStop(i/6,color));
      for (const ring of curve) {
        const {t,x,y,z,nx,ny,bx,by,bz,xs,ys} = ring;
        const twist = 3*t + phase*.65;
        const radius = .9 + .18*sin(5*t+phase);
        ring.depth = y*sa + z*ca;
        for(let j=0;j<strands;j++) {
          const a = tau*j/strands+twist;
          const u = radius*cos(a), v = radius*sin(a)*(.78+.2*cos(t*4-phase));
          const px = x+nx*u+bx*v, py = y+ny*u+by*v, pz = z+bz*v;
          const k = size*(1+(py*sa+pz*ca)*.045);
          const ry = py*ca-pz*sa;
          xs[j] = (px*cb-ry*sb)*k;
          ys[j] = (px*sb+ry*cb)*k;
        }
      }
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      ctx.strokeStyle = gradient;
      ctx.lineWidth = .85;
      for (let j=0;j<strands;j++) {
        ctx.beginPath();
        for(const ring of curve) ctx.lineTo(ring.xs[j],ring.ys[j]);
        ctx.closePath();
        ctx.globalAlpha = (dark ? .31 : .32) + .20*cos(j*.58+phase);
        ctx.stroke();
      }
      // Bright moving points track the same paths as the threads.
      for(let i=0;i<samples;i++) {
        const ring = curve[i];
        const wave = Math.pow((cos(3*ring.t-2*phase)+1)/2,6);
        ctx.globalAlpha = .18 + .32*wave + .06*ring.depth;
        ctx.fillStyle = dark ? '#b1dcff' : '#3844ed';
        for(let j=i%3;j<strands;j+=3) {
          ctx.fillRect(ring.xs[j],ring.ys[j],1.25,1.25);
        }
      }
      for(let i=0;i<26;i++) {
        const f = (i*31.74+phase*(11+i%6))%samples;
        const p = curve[Math.floor(f)], q = curve[(Math.floor(f)+1)%samples], j = i*17%strands;
        const l = f%1;
        const x = p.xs[j]*(1-l)+q.xs[j]*l, y = p.ys[j]*(1-l)+q.ys[j]*l;
        ctx.globalAlpha = .78;
        ctx.shadowBlur = 9; ctx.shadowColor = '#77bcff';
        ctx.beginPath();ctx.arc(x,y,1+i%4*.38,0,tau);ctx.fill();
      }
      ctx.restore();
    }
    function frame(now) {
      if (!last || now-last>=1000/30-1) {
        if (last) phase += Math.min(now-last,100)*.00056;
        last = now;
        mx += (dx-mx)*.06; my += (dy-my)*.06;
        draw();
      }
      timer = requestAnimationFrame(frame);
    }
    function sync() {
      cancelAnimationFrame(timer);
      last = 0;
      const play = ko ? '애니메이션 재생' : 'Play animation';
      const pause = ko ? '애니메이션 일시 정지' : 'Pause animation';
      button.title = paused ? play : pause;
      button.setAttribute('aria-label',button.title);
      button.toggleAttribute('data-paused',paused);
      if (visible && !document.hidden && !paused && ctx) timer=requestAnimationFrame(frame);
    }
    function fit() {
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      const ratio=Math.min(devicePixelRatio,1.6);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      ctx?.setTransform(ratio,0,0,ratio,0,0);
      draw();
      progress();
    }
    button.hidden = !ctx;
    listen(button,'click',()=>{paused=!paused;sync();});
    listen(reduce,'change',()=>{paused=reduce.matches;sync();});
    listen(document,'visibilitychange',sync);
    listen(hero,'pointermove',e=>{
      const rect=hero.getBoundingClientRect();
      dx=(e.clientX-rect.left)/rect.width-.5; dy=(e.clientY-rect.top)/rect.height-.5;
    });
    listen(hero,'pointerleave',()=>{dx=0;dy=0;});
    const theme = new MutationObserver(()=>{dark=root.dataset.theme==='dark';draw();});
    theme.observe(root,{attributes:true,attributeFilter:['data-theme']});
    const resize = new ResizeObserver(fit);
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    visibility.observe(canvas);
    const reveals = new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        reveals.unobserve(entry.target);
        if(!reduce.matches && !paused) entry.target.classList.add('folio-arrive');
      }
    });
    document.querySelectorAll('.career-summary > li, .section-lead, .profile-heading, .coverage-card, .patent-family, .ledger-row, .contact-section').forEach(item=>reveals.observe(item));
    fit();sync();
    return () => {
      abort.abort();cancelAnimationFrame(timer);
      if (returnLink) returnLink.hash = menuHash;
      theme.disconnect();resize.disconnect();visibility.disconnect();reveals.disconnect();
      header.style.removeProperty('--read');
      header.removeAttribute('data-away');
      document.querySelectorAll('.folio-arrive').forEach(el=>el.classList.remove('folio-arrive'));
      canvas.width=0;canvas.height=0;button.hidden=true;
    };
  }
  function update() {
    dispose?.();
    dispose = desktop.matches ? mount() : null;
  }
  desktop.addEventListener('change', update);
  update();
})();
