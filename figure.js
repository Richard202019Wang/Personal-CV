// Cross sections perpendicular to each curve form the wireframe.
(() => {
  const canvas = document.querySelector('.art canvas');
  const ctx = canvas.getContext('2d');
  const {sin,cos,PI} = Math;
  const tau = PI*2;
  const curves = [
    ['Trefoil knot', t => [sin(t)+2*sin(2*t), cos(t)-2*cos(2*t), -1.12*sin(3*t)], .74],
    ['Lissajous curve', t => [2.7*cos(t),1.85*sin(2*t),1.42*sin(3*t)], .62],
    ['Torus knot', t => [(2+.95*cos(5*t))*cos(2*t),(2+.95*cos(5*t))*sin(2*t),1.25*sin(5*t)], .46],
  ];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let shape=0, rings=[], phase=0, yaw=0, pitch=0, paused=reduce.matches, visible=true;
  const unit = v => {const n=Math.hypot(...v);return v.map(x=>x/n)};
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
  let seed = 93357;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const points = Array.from({length:670},()=>[random()*620,random()*520,random()]);
  function build() {
    const [label,curve,radius]=curves[shape];
    rings=Array.from({length:366},(_,i)=>{
      const t=i*tau/366, center=curve(t);
      const d=unit(curve(t+.0001).map((x,k)=>x-center[k]));
      const u=unit(cross(d,[0,0,1])), v=cross(d,u);
      const r=radius*(1+.075*cos(3*t));
      return {center,u:u.map(x=>r*x),v:v.map(x=>r*x),t};
    });
    document.getElementById('label').textContent='0'+(shape+1)+' / '+label;
    canvas.setAttribute('aria-label','Wireframe '+label.toLowerCase());
    draw();
  }
  function draw() {
    const light=document.documentElement.dataset.theme==='light';
    const x=.28+.24*sin(.7*phase)+pitch, y=-.32+.24*sin(phase)+yaw, z=-.38+.2*sin(.6*phase);
    const ax=cos(x),bx=sin(x),ay=cos(y),by=sin(y),az=cos(z),bz=sin(z);
    function rotate([a,b,c]){
      const j=ax*b-bx*c,k=bx*b+ax*c,l=ay*a+by*k;
      return [az*l-bz*j,bz*l+az*j,-by*a+ay*k];
    }
    const data=rings.map(({center,u,v,t})=>({p:rotate(center),u:rotate(u),v:rotate(v),t})).sort((a,b)=>a.p[2]-b.p[2]);
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const {p,u,v} of data){
      const dx=Math.hypot(u[0],v[0]),dy=Math.hypot(u[1],v[1]);
      left=Math.min(left,p[0]-dx);right=Math.max(right,p[0]+dx);
      top=Math.min(top,p[1]-dy);bottom=Math.max(bottom,p[1]+dy);
    }
    const scale=Math.min(470/(bottom-top),529/(right-left),82);
    ctx.clearRect(0,0,620,540);
    ctx.fillStyle=light?'#4068cd':'#90caff';
    for(const [a,b,r] of points){
      const dist=Math.hypot(a-310,b-270);
      ctx.globalAlpha=(.15+.5*r)*Math.min(1,Math.max(0,(314-dist)/85));
      const s=r>.94?2:1;
      ctx.fillRect(a+5*sin(phase+r*11),b+6*cos(phase+a),s,s);
    }
    ctx.globalAlpha=.6;
    for (const [a,b] of [[57,72],[535,95],[91,441],[562,466]]) {
      ctx.fillRect(a-5,b,11,1);ctx.fillRect(a,b-5,1,11);
    }
    ctx.globalAlpha=1;
    ctx.save();
    ctx.translate(310-(left+right)*scale/2,264-(top+bottom)*scale/2);
    for(const {p,u,v,t} of data) {
      const a=p[0]*scale,b=p[1]*scale;
      const ux=u[0]*scale,uy=u[1]*scale,vx=v[0]*scale,vy=v[1]*scale;
      const bright=(1+cos(t*3+phase))/2;
      const grad=ctx.createLinearGradient(a-47,b-39,a+48,b+40);
      grad.addColorStop(0,light?'#184dd2':'#93f4ff');
      grad.addColorStop(.26,light?'#154dcb':bright>.54?'#5bdfff':'#659dff');
      grad.addColorStop(.57,light?'#426eff':'#3777fc');
      grad.addColorStop(.84,light?'#815ef1':'#6150f5');
      grad.addColorStop(1,light?'#3b38b8':'#9785ff');
      ctx.beginPath();
      for(let n=0;n<=55;n++){
        const k=n*tau/55;
        ctx.lineTo(a+ux*cos(k)+vx*sin(k),b+uy*cos(k)+vy*sin(k));
      }
      ctx.closePath();
      ctx.globalAlpha=.095;
      ctx.fillStyle=light?'#e3ecff':'#071748';
      ctx.fill();
      ctx.globalAlpha=Math.min(.98,.74+p[2]*.125);
      ctx.lineWidth=1.12;
      ctx.strokeStyle=grad;ctx.stroke();
    }
    ctx.restore();
  }
  let frame,last=0;
  function animate(now) {
    if (now-last>=48) {
      phase+=Math.min(now-last,70)*.00032;
      last=now;draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    const play=document.getElementById('play');
    play.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    play.querySelector('path').setAttribute('d',paused?'M7 5v14l12-7Z':'M8 5v14M16 5v14');
    if(!paused && visible && !document.hidden)frame=requestAnimationFrame(animate);
  }
  function size(){
    const w=Math.max(320,Math.round(canvas.clientWidth*Math.max(1.5, Math.min(devicePixelRatio,2))));
    canvas.width=w;canvas.height=Math.round(w*540/620);ctx.setTransform(w/620,0,0,w/620,0,0);draw();
  }
  function change(n){shape=(shape+n+curves.length)%curves.length;phase=yaw=pitch=0;build()}
  document.getElementById('next').onclick=()=>change(1);
  document.getElementById('prev').onclick=()=>change(-1);
  document.getElementById('play').onclick=()=>{paused=!paused;refresh()};
  reduce.addEventListener('change',()=>{paused=reduce.matches;refresh()});
  let drag;
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=drag[2]+(e.clientX-drag[0])*.009;pitch=drag[3]+(e.clientY-drag[1])*.009;draw();
  };
  canvas.onlostpointercapture=()=>{drag=null};
  window.addEventListener('resize',size);
  window.addEventListener('palette',draw);
  document.addEventListener('visibilitychange',refresh);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
  build();size();refresh();
})();
