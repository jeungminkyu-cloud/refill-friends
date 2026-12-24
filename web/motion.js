// 캐릭터 움직임. 반복 재생이 아니라 가끔 한 명씩, 매번 조금 다르게 움직인다.
const Motion=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const R=(a,b)=>a+Math.random()*(b-a),pick=L=>L[Math.floor(Math.random()*L.length)],busy=new WeakMap();
const IN='cubic-bezier(.5,0,.9,.5)',OUT='cubic-bezier(.15,.6,.35,1)',IO='cubic-bezier(.45,.05,.4,1)';
// frames: [시각(ms), transform, 다음까지의 완급, 투명도]
const run=(el,f,o={})=>{if(!el)return;const T=f[f.length-1][0];return el.animate(f.map(([t,transform,easing=IO,opacity])=>({offset:t/T,transform,easing,...(opacity===undefined?{}:{opacity})})),{duration:T,delay:o.delay||0})};
const q=(s,c)=>s.querySelector(c),up=(x,y,r=0,a=1,b=1)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${a},${b})`,ro=d=>`rotate(${d}deg)`;
const blink=s=>{const e=q(s,'.ey');if(!e)return 0;const c=t=>[[t,'scaleY(1)',IN],[t+55,'scaleY(.08)','linear'],[t+85,'scaleY(.08)',OUT],[t+190,'scaleY(1)']];run(e,Math.random()<.22?[...c(0),...c(270)]:c(0));return 460};
const hop=(s,h=13)=>{const b=q(s,'.bd');
 run(b,[[0,up(0,0),IO],[150,up(0,0,0,1.06,.9),OUT],[360,up(0,-h,R(-3,3),.97,1.05),IN],[540,up(0,0,0,1,1),OUT],[610,up(0,0,0,1.07,.91),IO],[760,up(0,0,0,.985,1.02),IO],[880,up(0,0)]]);
 run(q(s,'.sh'),[[0,'scale(1)'],[150,'scale(1.05)',OUT],[360,'scale(.72)',IN],[540,'scale(1)'],[880,'scale(1)']]);
 run(q(s,'.al'),[[0,ro(0)],[150,ro(-22),OUT],[360,ro(20),IN],[610,ro(-14)],[880,ro(0)]]);run(q(s,'.ar'),[[0,ro(0)],[150,ro(22),OUT],[380,ro(-20),IN],[620,ro(14)],[880,ro(0)]]);return 900};
const wave=s=>{const n=pick([2,3,3]),k=R(150,185),f=[[0,ro(0)],[170,ro(16)]];let t=170;for(let i=0;i<n;i++){f.push([t+=k,ro(R(-24,-17))],[t+=k*.95,ro(R(20,29))])}f.push([t+=260,ro(0)]);
 run(q(s,'.ar'),f);run(q(s,'.al'),[[0,ro(0)],[t*.4,ro(-9)],[t,ro(0)]]);run(q(s,'.bd'),[[0,up(0,0)],[240,up(0,0,-3.5)],[t-220,up(0,0,-2.5)],[t,up(0,0)]]);return t};
const swing=s=>{const f=[[0,0]],k=190;for(let i=0;i<pick([4,5]);i++)f.push([(i+1)*k,(i%2?1:-1)*R(20,30)]);const T=f[f.length-1][0]+230;
 for(const c of['.al','.ar'])run(q(s,c),[...f.map(([t,d])=>[t,ro(d)]),[T,ro(0)]]);run(q(s,'.bd'),[...f.map(([t,d])=>[t,up(0,d?-2:0,d*.1)]),[T,up(0,0)]]);return T};
const look=s=>{const d=pick([-1,1]);run(q(s,'.fc'),[[0,up(0,0),OUT],[160,up(3.5*d,0)],[R(700,1100),up(3.5*d,-.5),IO],[1400,up(0,0)]]);setTimeout(()=>blink(s),130);return 1400};
const sigh=s=>{run(q(s,'.bd'),[[0,up(0,0)],[650,up(0,0,0,.985,1.03)],[820,up(0,0,0,.985,1.03),OUT],[1500,up(0,0,0,1.03,.94)],[1900,up(0,0,0,1.03,.945)],[2600,up(0,0)]]);
 run(q(s,'.al'),[[0,ro(0)],[650,ro(7)],[820,ro(7),OUT],[1500,ro(-6)],[2600,ro(0)]]);run(q(s,'.ar'),[[0,ro(0)],[650,ro(-7)],[820,ro(-7),OUT],[1500,ro(6)],[2600,ro(0)]]);run(q(s,'.fc'),[[0,up(0,0)],[650,up(0,-2)],[820,up(0,-2),OUT],[1500,up(0,2.5)],[2600,up(0,0)]]);return 2600};
// 땀: 맺혔다가 잠깐 버티고 미끄러진다
const sweat=s=>{const w=q(s,'.sw');if(!w)return 0;run(w,[[0,up(0,0),IO,1],[500,up(0,2),IO,1],[760,up(.5,2.5),IN,1],[1250,up(1,20,0,.8,1.15),'linear',0],[1251,up(0,-3),'linear',0],[1700,up(0,-3),OUT,0],[2150,up(0,0),IO,1]]);return 2150};
// 눈물: 눈가에 고이고, 볼을 타다 한 번 걸리고, 또르르 떨어져 바닥에서 퍼진다
const tear=s=>{const f=q(s,'.fc');if(!f)return 0;const L=[...f.querySelectorAll('.tr')];if(!L.length)return 0;const y=139-(+f.dataset.y)-5,one=(e,d,delay)=>run(e,[[0,up(0,0,0,0,0),OUT,1],[420,up(0,1,0,.9,.8),IO,1],[640,up(0,1.5,0,1.08,.95),IO,1],[1000,up(d*2.5,8,0,.92,1.1),OUT,1],[1200,up(d*3,9,0,1,1),'linear',1],[1420,up(d*3,9.6,0,1.03,.97),IN,1],[1720,up(d*4,21,0,.88,1.2),'cubic-bezier(.4,.2,.9,.6)',1],[2040,up(d*4,y,0,.85,1.25),'linear',1],[2060,up(d*4,y+3,0,1.7,.3),OUT,.9],[2280,up(d*4,y+3,0,2.5,.15),'linear',0]],{delay});
 const a=pick([0,1]);one(L[a],a?1:-1,0);if(Math.random()<.45)one(L[1-a],a?-1:1,R(380,800));
 run(q(s,'.bd'),[[0,up(0,0)],[260,up(0,-1,0,.995,1.012)],[330,up(0,0)],[430,up(0,-1.4,0,.995,1.015)],[520,up(0,0)],[1500,up(0,0,0,1.01,.985)],[2300,up(0,0)]]);return 2900};
// 떼쓰기: 팔을 마구 휘두른다
const fuss=s=>{const k=95,n=pick([7,8,9]);for(const[c,d]of[['.al',1],['.ar',-1]]){const f=[[0,ro(0)],[180,ro(d*30)]];let t=180;for(let i=0;i<n;i++)f.push([t+=k+R(-12,16),ro(d*(i%2?R(38,58):R(4,18)))]);f.push([t+=380,ro(0)]);run(q(s,c),f)}
 const f=[[0,up(0,0)],[180,up(0,0,0,1.02,.97)]];let t=180;for(let i=0;i<n;i++)f.push([t+=k,up((i%2?1:-1)*R(.8,1.8),0,(i%2?1:-1)*R(.8,1.8))]);f.push([t+=380,up(0,0,0,1.02,.97)],[t+=300,up(0,0)]);run(q(s,'.bd'),f);return t};
const ACT=[[[wave,3],[hop,2],[swing,2],[look,3]],[[sigh,3],[sweat,3],[look,2]],[[tear,5],[fuss,2],[sigh,2],[sweat,1]]];
const choose=m=>{let x=Math.random()*ACT[m].reduce((a,[,w])=>a+w,0);for(const[f,w]of ACT[m])if((x-=w)<0)return f;return ACT[m][0][0]};
const play=(s,f)=>{if(!s||calm.matches)return 0;const t=performance.now();if((busy.get(s)||0)>t)return 0;const d=(f||choose(+s.dataset.m||0))(s)||0;busy.set(s,t+d);return d};
let roots=()=>[],last=null;
const seen=()=>roots().flatMap(r=>[...r.querySelectorAll('svg.ch')]).filter(s=>{const b=s.getBoundingClientRect();return b.width&&b.top>-b.height*.3&&b.bottom<innerHeight+b.height*.3});
const loop=()=>{setTimeout(()=>{if(!document.hidden&&!calm.matches){const L=seen(),C=L.length>1?L.filter(s=>s!==last):L;if(C.length){const s=C[0].closest('#hero')&&Math.random()<.35?C[0]:pick(C);if(play(s))last=s}}loop()},R(700,1500)+(Math.random()<.25?R(800,1800):0))};
const eyes=()=>{setTimeout(()=>{if(!document.hidden&&!calm.matches){const s=pick(seen());if(s&&(busy.get(s)||0)<performance.now())blink(s)}eyes()},R(500,1700))};
// 누르면 살짝 눌렸다가 돌아온다
let held;const let_=()=>{if(!held)return;const a=held;held=null;const b=a.el;a.an.cancel();run(b,[[0,up(0,0,0,1.05,.93),OUT],[150,up(0,0,0,.975,1.035)],[290,up(0,0,0,1.012,.99)],[400,up(0,0)]])};
document.addEventListener('pointerdown',e=>{const s=e.target.closest?.('.card,#hero .ch,#body .ch')?.closest('.card,.ch'),v=s?.matches('svg')?s:s?.querySelector('svg.ch');if(!v||calm.matches||e.target.closest('.two'))return;const el=q(v,'.bd');held={el,an:el.animate([{transform:up(0,0)},{transform:up(0,0,0,1.05,.93)}],{duration:110,easing:OUT,fill:'forwards'})}});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,let_);
document.addEventListener('click',e=>{const s=e.target.closest?.('#hero .ch,#body>.ch,#pv .ch');if(s)play(s)});
return{start(f){roots=f;loop();eyes()},play,hop,wave,joy:s=>play(s,s=>{hop(s,17);setTimeout(()=>swing(s),860);return 1700}),off:()=>calm.matches,all:{blink,hop,wave,swing,look,sigh,sweat,tear,fuss}};
})();
