{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const STOPS=[['One half each side','both','Half of the logo clips to each stepped edge, and the connector pieces sit together on the far right.'],
['Pull apart','apart','Every piece slides off sideways. Hidden magnets hold it, and small contacts carry power and signal.'],
['Join the logo','joined','The two halves meet along the step line and become one panel that works on its own.'],
['Both on the left','left','The connector pieces fill the steps, so the joined logo sits flush on the left.'],
['Both on the right','right','The same joined logo moves over to the right. The connector pieces stay where they are.']];
const N=STOPS.length-1,run=$('move'),view=$('view'),cv=$('cv'),amt=$('amt');
$('stops').innerHTML=STOPS.map((s,i)=>`<button type="button" data-i="${i}">${s[0]}</button>`).join('');
const buttons=[...$('stops').children];let kb=null,on=-1,raf=0,moving=0;
// the scroll position is the only state for the layout. each stop has a rest around it
const room=()=>run.offsetHeight-innerHeight,start=()=>run.getBoundingClientRect().top+scrollY,EDGE=.3;
const raw=()=>Math.min(N,Math.max(0,(scrollY-start())/room()*(N+2*EDGE)-EDGE));
const rest=u=>{const i=Math.min(N-1,Math.floor(u)),f=Math.min(1,Math.max(0,(u-i-.16)/.68));return i+f};
const queue=()=>{raf||=requestAnimationFrame(()=>{raf=0;draw()})};
function draw(){const t=calm?Math.round(raw()):rest(raw()),i=Math.round(t);if(i!==on){on=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('say').textContent=STOPS[i][2];if(!kb)$('still').src=`img/move-${STOPS[i][1]}.webp`}
 if(!kb)return;const b=view.getBoundingClientRect();if(b.bottom<-200||b.top>innerHeight+200)return;kb.set(t);kb.render()}
function go(i){cancelAnimationFrame(moving);const to=start()+(i+EDGE)/(N+2*EDGE)*room(),from=scrollY,len=calm?1:Math.min(4200,1500*Math.max(1,Math.abs(i-raw()))),t0=performance.now();
 const step=n=>{const k=Math.min(1,Math.max(0,(n-t0)/len));scrollTo(0,from+(to-from)*(k*k*(3-2*k)));if(k<1)moving=requestAnimationFrame(step)};moving=requestAnimationFrame(step)}
buttons.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
for(const e of['wheel','touchstart'])addEventListener(e,()=>cancelAnimationFrame(moving),{passive:true});
addEventListener('scroll',queue,{passive:true});
// ---- 3D. without WebGL the still pictures take over
const off=()=>{kb=null;on=-1;view.classList.add('off');view.classList.remove('live');document.querySelector('.bars').hidden=true;draw()};
try{const phone=innerWidth<700;const k=Keyboard(cv,{shadow:phone?1024:2048,tex:KBT,failed:off,ready(){kb=k;view.classList.add('live');draw();window.kbReady=1}});
 const size=()=>{const b=view.getBoundingClientRect();if(!b.width||!b.height)return;k.resize(b.width,b.height,Math.min(2,devicePixelRatio||1));queue()};
 const ro=new ResizeObserver(size);ro.observe(view);size();window.keyboard=k;
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();off()})}catch(e){console.warn(e);off()}
// ---- swipe a bar along its own line, or turn the keyboard
let grab=null;const at=e=>{const b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
const reach=e=>e.pointerType==='mouse'?12:24;
cv.addEventListener('touchstart',e=>{const b=cv.getBoundingClientRect(),q=e.touches[0];if(kb&&e.touches.length===1&&kb.pick(q.clientX-b.left,q.clientY-b.top,24))e.preventDefault()},{passive:false});
cv.addEventListener('pointerdown',e=>{if(!kb||e.button)return;const [x,y]=at(e),s=kb.pick(x,y,reach(e));grab={x,y,s,t:s?.t,u:s&&kb.axis(s),yaw:kb.view.yaw,pitch:kb.view.pitch};cv.setPointerCapture(e.pointerId);cv.classList.add('hold');if(s)kb.light(s,true);queue()});
cv.addEventListener('pointermove',e=>{if(!kb)return;const [x,y]=at(e);if(!grab){cv.classList.toggle('bar',!!kb.pick(x,y,10));return}const dx=x-grab.x,dy=y-grab.y;
 if(grab.s){const u=grab.u,l=u[0]**2+u[1]**2;kb.slide(grab.s,grab.t+(dx*u[0]+dy*u[1])/l)}else{kb.view.yaw=Math.min(1.2,Math.max(-1.2,grab.yaw-dx*.006));if(e.pointerType==='mouse')kb.view.pitch=Math.min(.55,Math.max(-.5,grab.pitch+dy*.005))}queue()});
const drop=()=>{if(grab?.s)kb?.light(grab.s,false);grab=null;cv.classList.remove('hold');queue()};cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);
const all=v=>{kb.slides.forEach(s=>s.t=s.home);const o=v>0?[...kb.slides].sort((a,b)=>b.home-a.home):[...kb.slides].sort((a,b)=>a.home-b.home);o.forEach(s=>{const [lo,hi]=kb.limits(s);kb.slide(s,s.home+(v>0?hi-s.home:s.home-lo)*v)});queue()};
amt.addEventListener('input',()=>kb&&all(amt.value/100));
$('back').addEventListener('click',()=>{if(!kb)return;amt.value=0;all(0);kb.view.yaw=kb.view.pitch=0;queue()});
draw();
// ---- large rings turn like a dial, as on the portfolio
const dials=[...document.querySelectorAll('.rings')],turn=[0,0,0];let step=0;
if(!calm)setInterval(()=>{if(document.hidden)return;const i=step++%3;turn[i]+=i%2?-45:45;for(const d of dials)d.querySelectorAll('.ring')[i].style.transform=`rotate(${turn[i]}deg)`},2800);
// ---- image viewer
const box=$('box'),pic=box.querySelector('img');let set=[],n=0;
const put=i=>{n=(i+set.length)%set.length;pic.src=set[n].getAttribute('href');pic.alt=set[n].querySelector('img').alt};
document.addEventListener('click',e=>{const a=e.target.closest('.z');if(!a)return;e.preventDefault();set=[...document.querySelectorAll('.z')];put(set.indexOf(a));box.showModal()});
$('prev').addEventListener('click',()=>put(n-1));$('nxt').addEventListener('click',()=>put(n+1));$('shut').addEventListener('click',()=>box.close());
box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')put(n-1);if(e.key==='ArrowRight')put(n+1)});
}
