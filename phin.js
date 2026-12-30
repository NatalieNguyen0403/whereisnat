// Orthographic pen renderer. World Y points down, positive Z faces the viewer.
(() => {
  const button=document.querySelector('#lift'), art=button.parentElement;
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
  const root=document.documentElement;
  if(!c){root.classList.remove('phin-pending');return}
  let resizePending=false, entrance=null, clockOffset=0, zoom=1;
  canvas.setAttribute('aria-hidden','true');
  button.prepend(canvas);
  button.classList.add('model');
  const hint=button.querySelector('.hint'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI}=Math, tau=2*PI, clamp=x=>Math.max(0,Math.min(1,x));
  let yaw=.24, pitch=.155, speed=0, pointer=null, moved=false;
  let ink,paper,open=0,ice=0,milk=0,active=false,frame=0,last=0;
  function label(){
    const lifted=button.ariaExpanded==='true';
    hint.textContent=(lifted?'Replace phin':'Lift phin')+' · Drag to spin';
    button.setAttribute('aria-label',(lifted?'Replace':'Lift')+' the phin. Drag or use left and right arrow keys to spin.');
  }
  label();
  new MutationObserver(label).observe(button,{attributes:true,attributeFilter:['aria-expanded']});
  function project(x,y,z){
    const depth=x*sin(yaw)+z*cos(yaw);
    return [130+x*cos(yaw)-z*sin(yaw),137+(y-137)*cos(pitch)+depth*sin(pitch),depth];
  }
  const polar=(r,y,a)=>project(r*cos(a),y,r*sin(a));
  // Small variations are fixed to the object, so the ink doesn't flicker.
  function stroke(points,w=1.7,fill=null,color=ink,closed=false){
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(closed)c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  }
  function ring(r,y,start=0,length=tau){
    const n=Math.ceil(Math.abs(length)*15);
    return Array.from({length:n+1},(_,i)=>{
      const a=start+length*i/n, wobble=.35*sin(7*a+y)+.18*sin(21*a+2*y)+.11*cos(39*a);
      return polar(r+.46*cos(3*a)+wobble,y+wobble,a);
    });
  }
  function wall(r,y,b,end,fill,w=2){
    const front=ring(b,end,-yaw,PI),back=ring(r,y,-yaw+PI,PI);
    stroke([...back,...front],w,fill,ink,true);
  }
  function mark(angle,r,y,r2,y2,da=0,w=1.2,col=ink){
    if(sin(angle+yaw)<.05)return;
    stroke([polar(r,y,angle),polar((r+r2)/2+.4,(y+y2)/2,angle+da/2),polar(r2,y2,angle+da)],w,null,col);
  }
  function handle(){
    const curve=Array.from({length:35},(_,i)=>{
      const t=i*PI/34;
      return project(62+25*sin(t)+4*sin(2*t),67-13*cos(t)-5*sin(t),0);
    });
    stroke(curve,9);stroke(curve,5,null,paper);
  }
  function filter(){
    c.save();c.translate(0,-open*66);c.globalAlpha=1-open;
    stroke(ring(96,108),2.3,paper,ink,true);
    stroke(ring(79,111,-yaw+.21,PI-.42),1.4);
    if(sin(yaw)<=0)handle();
    wall(65,40,60,101,paper,2.3);
    stroke(ring(64,46,-yaw,PI),1.4);
    for(let j=0;j<2;j++){
      const a=j*PI;
      mark(a+2.47,64,52,60,92,.04);
      mark(a+2.34,64,54,63,70);
      for(let k=0;k<6;k++)mark(a+.35+k*.102,62,82+Math.abs(k-2)*2,61,95,.19,1.1);
      for(let k=0;k<10;k++)mark(a+1.35+k*.075,61,96,61,96,.076,1);
    }
    if(sin(yaw)>0)handle();
    stroke(ring(69,39),2.3,paper,ink,true);
    stroke(ring(56,39,.8,.98),1.2);
    stroke(ring(59,39,3.4,.74),1.2);
    wall(11,18,10,36,paper);
    stroke(ring(11,18),1.9,paper,ink,true);
    mark(.63,11,23,10,32);
    c.restore();
  }
  function cube(side,level,t){
    const fall=clamp(t*1.24-(side>0?.24:0));
    const y=level-6-88*(1-fall)**2+sin(fall*PI*3)*3;
    const spin=side*.42+(1-fall)*1.4;
    const vertices=Array.from({length:8},(_,i)=>{
      const x=i&1?13:-13,v=i&2?13:-13,z=i&4?13:-13;
      const u=x*cos(spin)-z*sin(spin),d=x*sin(spin)+z*cos(spin);
      return project(side*32+u*cos(.25)-side*v*sin(.25),y+v*cos(.25)+side*u*sin(.25),d+12*side);
    });
    const faces=[[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[0,1,5,4],[2,3,7,6]];
    const depth=f=>f.reduce((n,i)=>n+vertices[i][2],0);
    c.save();c.globalAlpha=clamp(t*6);
    faces.sort((a,b)=>depth(a)-depth(b)).slice(3).forEach((f,i)=>stroke(f.map(j=>vertices[j]),1.25,['#b6cdd2','#dcebed','#f0f8f9'][i],'#536468',true));
    c.restore();
  }
  function glass(now){
    wall(74,113,62,248,null,2.3);
    stroke(ring(74,113),1.6);
    stroke(ring(60,244,-yaw+.12,2.6),1.15);
    const level=201-23*milk-9*ice,r=61+(201-level)*.08;
    const brown=(a,b)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*milk)).join(',')+')';
    wall(r,level,56,238,brown([182,120,84],[226,171,113]),1.6);
    stroke(ring(r,level),1.6,brown([114,64,41],[188,128,82]),ink,true);
    if(ice>0){cube(-1,level,ice);cube(1,level,ice)}
    if(milk>0 && milk<1 && art.classList.contains('milk')){
      c.save();c.globalAlpha=sin(PI*milk);
      stroke([[132,89],[130,135],[130,level],[137,level+7],[128,level+13]],6,null,'#fff1d0');c.restore()
    }
    if(open===0){
      const t=reduce.matches?.61:((now+clockOffset)%2600)/2600;
      const y=122+(level-122)*clamp((t-.51)/.26)**2;
      if(t<.77){
        c.save();c.translate(130,137+(y-137)*cos(pitch));c.scale(clamp(t*2.3),clamp(t*2.2));
        c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(-2,0,-10,7,0,8);c.bezierCurveTo(10,7,2,0,0,-7);
        c.fillStyle='#a45a30';c.fill();c.strokeStyle=ink;c.lineWidth=1.3;c.stroke();c.restore()
      }else{
        c.save();c.globalAlpha=(1-t)*4;stroke(ring(4+110*(t-.77),level),1.5,null,'#ffe2b2');c.restore()
      }
    }
    for(let j=0;j<2;j++){
      const a=PI*j;
      mark(a+2.5,72,125,69,163);
      mark(a+2.48,68,171,67,194);
      mark(a+.2,72,127,67,186);
      mark(a+2.12,64,208,63,223,0,1.8,'#ffe5c1');
      mark(a+2.03,64,210,63,216,0,1.6,'#ffe5c1');
      for(let k=0;k<3;k++)mark(a+.52+k*.08,63,226+k*5,63,228+k*5,.18+k*.17,1);
    }
    if(open<1)filter();
  }
  function resize(){
    const scale=Math.min(6, zoom*Math.min(3,devicePixelRatio)*Math.min(canvas.clientWidth/260,canvas.clientHeight/290));
    if(!scale)return;
    canvas.width=Math.round(scale*260);canvas.height=Math.round(scale*290);
    canvas.style.objectFit='contain';
    c.setTransform(scale,0,0,scale,0,0);c.lineCap=c.lineJoin='round';
  }
  function draw(now){
    frame=0;
    if(!active)return;
    if(resizePending){resize();resizePending=false}
    const dt=Math.min(50,now-last);last=now;
    function approach(x,on,duration){
      if(reduce.matches)return +on;
      return clamp(x+(on?1:-1)*dt/duration)
    }
    open=approach(open,button.ariaExpanded==='true',350);
    ice=approach(ice,art.classList.contains('ice'),620);
    milk=approach(milk,art.classList.contains('milk'),780);
    if(!pointer){
      yaw+=speed*dt;
      speed*=Math.exp(-dt/235);
      if(Math.abs(speed)<.00003)speed=0;
    }
    const style=getComputedStyle(art);
    paper=style.getPropertyValue('--paper').trim();ink=style.getPropertyValue('--ink').trim();
    c.clearRect(0,0,260,290);
    // One eased revolution on the zoom clock, independent of the visitor’s drag angle.
    const restingYaw=yaw;
    if(entrance){
      const t=clamp((entrance.currentTime ?? 0)/2850);
      yaw+=tau*t*t*(3-2*t);
    }
    glass(now);
    yaw=restingYaw;
    if(!reduce.matches && (open<1 || speed || [ice,milk].some(v=>v>0&&v<1))) queue();
  }
  function queue(){if(active&&!frame)frame=requestAnimationFrame(draw)}
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;queue()}).observe(canvas);
  new ResizeObserver(()=>{resizePending=true;queue()}).observe(canvas);
  const changes=new MutationObserver(queue);
  for(const el of [button,art,document.documentElement])changes.observe(el,{attributes:true,attributeFilter:['class','aria-expanded']});
  document.documentElement.addEventListener('transitionend',queue);
  reduce.addEventListener('change',queue);
  button.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    moved=false;speed=0;
    pointer={id:e.pointerId,start:e.clientX,x:e.clientX,y:e.clientY,time:e.timeStamp};
    button.setPointerCapture(e.pointerId);
  };
  button.onpointermove=e=>{
    if(pointer?.id!==e.pointerId)return;
    if(!moved && Math.abs(e.clientX-pointer.start)<5)return;
    moved=true;
    const angle=(pointer.x-e.clientX)*tau/button.clientWidth;
    yaw+=angle;
    pitch=Math.max(.08,Math.min(.32,pitch+(e.clientY-pointer.y)*.002));
    speed=reduce.matches?0:Math.max(-.018,Math.min(.018,angle/Math.max(8,e.timeStamp-pointer.time)));
    Object.assign(pointer,{x:e.clientX,y:e.clientY,time:e.timeStamp});queue()
  };
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
    if(pointer?.id!==e.pointerId)return;
    if(e.timeStamp-pointer.time>85||e.type!=='pointerup')speed=0;
    pointer=null;queue()
  };
  button.addEventListener('click',e=>{
    if(moved&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
    moved=false
  },true);
  button.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();speed=0;
    if(e.key==='Home'){yaw=.24;pitch=.155}
    else yaw+=(e.key==='ArrowLeft'?1:-1)*PI/8;
    queue()
  };

  // Animate the live drawing from the viewport center back to its layout box.
  function finishEntrance(){
    root.classList.remove('phin-pending');
    if(!entrance)return;
    entrance.cancel();
    entrance=null;
    root.classList.remove('brewing');
    zoom=1;
    resizePending=true;queue();
  }
  function enterHome(){
    finishEntrance();
    if(reduce.matches || !canvas.animate || document.hidden)return;
    root.classList.add('brewing');
    const box=canvas.getBoundingClientRect();
    const unit=Math.min(box.width/260,box.height/290);
    if(!unit){root.classList.remove('brewing');return}
    if(button.getAttribute('aria-expanded')==='true'){
      button.setAttribute('aria-expanded','false');
      document.getElementById('extras').hidden=true;
    }
    open=0;speed=0;
    const dx=innerWidth/2-box.left-box.width/2;
    const dy=innerHeight/2-box.top-box.height/2;
    zoom=Math.max(1.12,0.9*Math.min(innerWidth/220,innerHeight/280)/unit);
    const start='translate('+dx+'px,'+dy+'px) scale('+zoom+')';
    clockOffset=910-performance.now();
    resize();active=true;queue();
    entrance=canvas.animate([
      {transform:start,opacity:0},
      {transform:start,opacity:1,offset:.1,easing:'cubic-bezier(.53,0,.19,1)'},
      {transform:'translate(0px,0px) scale(1)',opacity:1,offset:.96},
      {transform:'none',opacity:1}
    ],{duration:3000,fill:'both'});
    entrance.onfinish=finishEntrance;
  }
  window.addEventListener('portfolio-route',({detail})=>{
    if(!detail || detail==='home')enterHome();
    else finishEntrance();
  });
  for(const event of ['pointerdown','keydown','wheel','touchstart','resize','pagehide']){
    window.addEventListener(event,finishEntrance,{passive:true,capture:true});
  }
  reduce.addEventListener('change',finishEntrance);
  if(root.classList.contains('phin-pending') && (!location.hash || location.hash==='#home'))enterHome();
  else finishEntrance();
})();
