{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---- open and close: 36 rendered pictures. The scroll position is the only state; the slider and button move the scroll
const N=36,OPEN=[0.0, 0.002, 0.009, 0.021, 0.036, 0.055, 0.078, 0.104, 0.133, 0.164, 0.198, 0.234, 0.272, 0.311, 0.352, 0.394, 0.436, 0.479, 0.521, 0.564, 0.606, 0.648, 0.689, 0.728, 0.766, 0.802, 0.836, 0.867, 0.896, 0.922, 0.945, 0.964, 0.979, 0.991, 0.998, 1.0];          // how open the umbrella is in each picture, 0 to 1
const run=$('open'),cv=$('cv'),cx=cv.getContext('2d'),amt=$('amt'),pct=$('pct'),play=$('play'),steps=[...document.querySelectorAll('.steps li')];
const sets={film:[],xray:[]};let look='film',shown=-1,moving=0;
const load=k=>{if(sets[k].length)return;for(let i=0;i<N;i++){const m=new Image();m.onload=()=>{shown=-1;draw()};m.src=`seq/${k}-${String(i).padStart(2,'0')}.webp`;sets[k].push(m)}};
const room=()=>run.offsetHeight-innerHeight,top_=()=>run.getBoundingClientRect().top+scrollY;
// a little rest at both ends, so the closed and open states can be seen
const where=()=>Math.min(1,Math.max(0,((scrollY-top_())/room()-.06)/.84));
const goTo=p=>scrollTo(0,top_()+room()*(.06+.84*p));
const frameFor=o=>{let b=0;OPEN.forEach((v,i)=>{if(Math.abs(v-o)<Math.abs(OPEN[b]-o))b=i});return b};
let hold=null;                        // the slider's exact value while it is being used
const draw=()=>{const o=hold??where(),i=frameFor(o);if(shown===look+i)return;
  let m=sets[look][i];if(!m?.complete||!m.naturalWidth){let d=1;while(d<N&&!(m=[sets[look][i-d],sets[look][i+d]].find(x=>x?.complete&&x.naturalWidth)))d++;if(m)cx.drawImage(m,0,0,900,900);shown=-1}else{cx.drawImage(m,0,0,900,900);shown=look+i}
  if(document.activeElement!==amt||hold===null)amt.value=Math.round(o*100);pct.textContent=Math.round(o*100)+' percent';
  const s=o<.08?0:o<.45?1:o<.93?2:3;steps.forEach((x,j)=>x.classList.toggle('on',j===s));play.textContent=o>.5?'Close it':'Open it'};
addEventListener('scroll',()=>{draw()},{passive:true});addEventListener('resize',()=>{shown=-1;draw()});
amt.addEventListener('input',()=>{cancelAnimationFrame(moving);hold=amt.value/100;goTo(hold);shown=-1;draw()});
for(const e of['wheel','touchmove','keydown'])addEventListener(e,x=>{if(x.target!==amt){hold=null;cancelAnimationFrame(moving)}},{passive:true});
play.addEventListener('click',()=>{cancelAnimationFrame(moving);const a=hold??where(),b=a>.5?0:1;hold=null;if(calm){goTo(b);return}
  const t0=performance.now(),T=2600;const go=t=>{const u=Math.min(1,(t-t0)/T);hold=a+(b-a)*(u<.5?2*u*u:1-2*(1-u)**2);goTo(hold);shown=-1;draw();if(u<1)moving=requestAnimationFrame(go);else hold=null};moving=requestAnimationFrame(go)});
const pickLook=k=>{look=k;load(k);$('lf').setAttribute('aria-pressed',k==='film');$('lx').setAttribute('aria-pressed',k==='xray');shown=-1;draw()};
$('lf').addEventListener('click',()=>pickLook('film'));$('lx').addEventListener('click',()=>pickLook('xray'));
load('film');draw();
const near=new IntersectionObserver(([e])=>{if(e.isIntersecting){load('xray');near.disconnect()}});near.observe(run);
// ---- studio and X-ray wipe
$('wipe').addEventListener('input',e=>$('cmp').style.setProperty('--p',e.target.value+'%'));
// ---- large rings turn like a dial, as on the portfolio
const dials=[...document.querySelectorAll('.rings')],turn=[0,0,0];let step=0;
if(!calm)setInterval(()=>{if(document.hidden)return;const i=step++%3;turn[i]+=i%2?-45:45;for(const d of dials)d.querySelectorAll('.ring')[i].style.transform=`rotate(${turn[i]}deg)`},2800);
// ---- image viewer
const box=$('box'),pic=box.querySelector('img');let set=[],n=0;
const put=i=>{n=(i+set.length)%set.length;pic.src=set[n].getAttribute('href');pic.alt=set[n].querySelector('img').alt};
document.addEventListener('click',e=>{const a=e.target.closest('.z');if(!a)return;e.preventDefault();set=[...a.closest('section').querySelectorAll('.z')];put(set.indexOf(a));box.showModal()});
$('prev').addEventListener('click',()=>put(n-1));$('nxt').addEventListener('click',()=>put(n+1));$('shut').addEventListener('click',()=>box.close());
box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')put(n-1);if(e.key==='ArrowRight')put(n+1)});
for(const x of['contextmenu','dragstart'])addEventListener(x,e=>{if(e.target.closest?.('canvas'))e.preventDefault()});
}
