{
// always start on the landing screen after a reload
if('scrollRestoration' in history) history.scrollRestoration='manual';
scrollTo(0,0); addEventListener('load',()=>scrollTo(0,0));
/* landing wheel: the whole disc keeps turning, and the trains run around the cover with it. */
const NS='http://www.w3.org/2000/svg', C=777, R=586, S=3.51, N=8;
const spin=document.querySelector('.pw .rot'), tg=document.querySelector('#phk .trains');
for(let k=0;k<N;k++){const u=document.createElementNS(NS,'use');u.setAttribute('href','#train');u.setAttribute('width',59);u.setAttribute('height',15);tg.appendChild(u);}
const trains=[...tg.children];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const REV=8, REL=0.45;                   // disc: one turn per 8 s · trains also run forward on the cover at 0.45× that speed
let th=0, last=performance.now(), landing=null;
const draw=(now)=>{
  const dt=(now-last)/1000; last=now;
  if(!reduce && !landing) th+=360/REV*dt;
  const phi=reduce?0:(now/1000*360/REV*REL)%360;    // smooth, same direction as the disc
  trains.forEach((u,k)=>u.setAttribute('transform',`rotate(${phi+k*360/N} ${C} ${C}) translate(${C+29.5*S} ${C-R-7.5*S}) scale(${-S} ${S})`));
  if(landing){const p=Math.min(1,(now-landing.t0)/landing.D),e=landing.ease(p);th=landing.from+(landing.to-landing.from)*e;tg.style.opacity=1-e;}
  spin.style.transform=`rotate(${th}deg)`;
  requestAnimationFrame(draw);
};
requestAnimationFrame(draw);

/* ---------- enter: scroll down while the wheel settles onto the main wheel ---------- */
const intro=document.querySelector('.intro'), pw=intro.querySelector('.pw'), btn=document.getElementById('enter');
const stage=document.getElementById('stage'), main=document.querySelector('main');
const Z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1.06;
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
btn.addEventListener('click',()=>{
  document.body.classList.add('leaving');
  const r0=pw.getBoundingClientRect(), y0=scrollY, mt=main.offsetTop;
  const sr=stage.getBoundingClientRect(), sTop=sr.top+y0-mt;
  const w1=sr.width*Z*0.718, x1=sr.left+sr.width/2-w1/2, y1=sTop+sr.height/2-w1/2;
  const D=reduce?1:1700, t0=performance.now();
  landing={t0,D,ease,from:th,to:Math.ceil(th/360+.25)*360};   // keep turning, stop upright like the main wheel
  Object.assign(pw.style,{position:'fixed',left:r0.left+'px',top:r0.top+'px',width:r0.width+'px',margin:0});
  document.body.classList.remove('intro-on'); stage.style.transition='none'; stage.style.opacity=0;
  const step=now=>{
    const p=Math.min(1,(now-t0)/D), e=ease(p);
    pw.style.left=r0.left+(x1-r0.left)*e+'px'; pw.style.top=r0.top+(y1-r0.top)*e+'px'; pw.style.width=r0.width+(w1-r0.width)*e+'px';
    scrollTo(0,y0+(mt-y0)*e);
    // cross-fade: in the last part of the move the main wheel fades in underneath while the landing wheel fades out
    const k=Math.max(0,Math.min(1,(p-.55)/.45)), f=k*k*(3-2*k);
    stage.style.opacity=f; pw.style.opacity=1-f; pw.style.filter=`blur(${f*2}px)`;
    if(p<1) return requestAnimationFrame(step);
    stage.style.opacity=1; stage.style.transition=''; intro.remove(); scrollTo(0,0);
  };
  requestAnimationFrame(step);
});
}
