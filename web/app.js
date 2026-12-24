(async()=>{
const N=window.Native||null; // 폰 앱에서만 있음. 웹 미리보기에서는 알림 없이 동작
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='refill-v1',VERSION='1.9.0',TABS=['mine','items','log','more','friends'],TITLE={mine:'바꿔줘',items:'품목 찾기',log:'기록',more:'설정',friends:'캐릭터'};
const VEH={car:'자동차',moto:'오토바이',bike:'자전거',run:'러닝'},U={d:'일',w:'주',m:'개월',y:'년'},MOOD=['쌩쌩해요','슬슬 지쳐요','완전 지쳤어요'];
const LEADS={0:'당일',1:'1일 전',3:'3일 전',7:'7일 전'},THEMES={auto:'폰 설정대로',light:'밝게',dark:'어둡게'};
const START=['칫솔','면도기 날','수세미','샤워볼','수건','고무장갑','정수기 필터','공기청정기 필터','우유','달걀','김치','베개'];

// ---- 날짜 ----
const day=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),now=()=>day(new Date());
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const par=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const days=(a,b)=>Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);
const add=(d,e)=>{const n=parseInt(e),u=e.slice(-1);if(u==='d'||u==='w')return plus(d,n*(u==='w'?7:1));const y=d.getFullYear(),m=d.getMonth()+n*(u==='y'?12:1);return new Date(y,m,Math.min(d.getDate(),new Date(y,m+1,0).getDate()))};
const date=d=>d.toLocaleDateString('ko-KR',{year:d.getFullYear()===now().getFullYear()?undefined:'numeric',month:'long',day:'numeric'});
const bare=n=>n.replace(/\(.*?\)/g,'').trim()||n;
const iga=n=>{const c=bare(n).slice(-1).charCodeAt(0);return c>=0xac00&&c<=0xd7a3?((c-0xac00)%28?'이':'가'):'이(가)'};

// ---- 저장 ----
const DSET={on:true,time:'10:00',leads:[3,0],again:7,theme:'auto',sort:'due'};
const tidy=t=>t.replace(/\s+/g,' ').trim().slice(0,60),SAFE=/^https:\/\/(link\.coupang\.com|coupa\.ng)\//;
const okDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(par(s));
// 어떤 버전에서 온 데이터든 지금 형식으로 맞춘다. 못 읽으면 null
const NEW={};for(const n in MOVED)for(const o of MOVED[n])NEW[o]=NEW[o]||n;
const clean=x=>{if(!x||!Array.isArray(x.my))return null;x.my=x.my.map(m=>m&&!m.every&&NEW[m.n]||m&&NEW[m.n]&&!ITEMS.some(i=>i.name===m.n)?{...m,n:NEW[m.n]}:m);const seen=new Set();return{my:x.my.filter(m=>m&&typeof m.n==='string'&&m.n&&okDate(m.last)&&!seen.has(m.n)&&seen.add(m.n)&&(by.has(m.n)||/^\d+[dwmy]$/.test(m.every))).map(m=>({n:m.n,last:m.last,...(/^[1-9]\d{0,4}[dwmy]$/.test(m.every)?{every:m.every}:{}),...(+m.km>0?{km:+m.km}:{}),...(COLORS.includes(m.col)?{col:m.col}:{}),...(SHAPES[m.shp]?{shp:m.shp}:{}),...(m.mute?{mute:true}:{}),...(typeof m.kw==='string'&&tidy(m.kw)?{kw:tidy(m.kw)}:{}),...(m.nokw?{nokw:true}:{}),...(SAFE.test(m.link)&&m.linkq?{link:m.link,linkq:String(m.linkq)}:{}),...(okDate(m.snz)?{snz:m.snz}:{}),log:Array.isArray(m.log)?m.log.filter(okDate).slice(-60):[]})),
 km:Object.fromEntries(Object.entries({car:1000,moto:500,bike:200,run:60}).map(([k,v])=>[k,x.km&&+x.km[k]>=0?+x.km[k]:v])),
 set:{on:x.set?.on!==false,time:/^\d\d:\d\d$/.test(x.set?.time)?x.set.time:DSET.time,leads:Array.isArray(x.set?.leads)?x.set.leads.filter(l=>l in LEADS):DSET.leads.slice(),again:[0,3,7].includes(x.set?.again)?x.set.again:DSET.again,theme:THEMES[x.set?.theme]?x.set.theme:'auto',sort:['due','name','new'].includes(x.set?.sort)?x.set.sort:'due'},demo:!!x.demo}};
const by=new Map(ITEMS.map(i=>[i.name,i])),cats=['전체',...new Set(ITEMS.map(i=>i.cat))];
const parse=t=>{try{return clean(JSON.parse(t))}catch(e){return null}};
let st=null;try{st=parse(N?await N.load():null)}catch(e){}
if(!st)try{st=parse(localStorage.getItem(KEY))}catch(e){}
if(!st)st=clean({my:[]});
let jt,tab='mine',cat='전체',tt,cur,look={},pickSet=new Set(),perm=N?await N.perm():'web';
const save=()=>{const t=JSON.stringify(st);try{localStorage.setItem(KEY,t)}catch(e){}if(N){N.save(t);replan();widget()}};
const snap=()=>JSON.parse(JSON.stringify(st)),undemo=()=>{if(st.demo){st.my=[];st.demo=false}};

// ---- 주기 계산 ----
const info=m=>by.get(m.n)||{name:m.n,cat:'직접 추가',every:m.every,range:'내가 정한 주기',why:'',src:'',km:0,veh:'',kind:''};
const mine=i=>i.cat==='직접 추가',every=m=>m.every||info(m).every;
const due=m=>{const i=info(m),l=par(m.last),c=[];if(every(m))c.push(add(l,every(m)));const k=m.km||i.km;if(k&&i.veh&&st.km[i.veh]>0)c.push(plus(l,Math.min(36500,Math.round(k/st.km[i.veh]*30.4))));return c.length?new Date(Math.min(...c)):null};
const used=m=>{const d=due(m);if(!d)return 0;const t=Math.max(1,days(par(m.last),d));return(t-days(now(),d))/t};
const mood=m=>{const d=due(m);return d&&days(now(),d)<0?2:used(m)>=.7?1:0};
const food=i=>i.cat==='식품'&&i.kind!=='c',verb=i=>i.kind==='c'?'점검':food(i)?'확인':'교체',done=i=>i.kind==='c'?'점검했어요':food(i)?'새로 샀어요':'교체했어요',lastq=i=>food(i)?'산 날이나 뜯은 날':`마지막 ${verb(i)}일`;

// ---- 알림 계획: 같은 날 것은 한 번에 묶는다 ----
function plan(t0=new Date()){
 if(!st.set.on||st.demo)return[];const[h,mi]=st.set.time.split(':').map(Number),T=day(t0),at=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,mi),G=new Map();
 const put=(d,m,k)=>{if(at(d)<=t0)return;const g=iso(d);if(!G.has(g))G.set(g,[]);const L=G.get(g);if(!L.some(x=>x.m===m))L.push({m,k})};
 for(const m of st.my){if(m.mute)continue;const d=due(m);if(!d)continue;
  if(m.snz)put(par(m.snz),m,-days(par(m.snz),d));
  for(const l of [...st.set.leads].sort((a,b)=>a-b))put(plus(d,-l),m,-l);
  const a=st.set.again;if(a){let j=Math.max(1,Math.floor(days(d,T)/a));for(let c=0;c<5;c++,j++)put(plus(d,a*j),m,a*j)}}
 return[...G].sort((a,b)=>a[0]<b[0]?-1:1).slice(0,60).map(([g,L],x)=>{const ns=L.map(o=>o.m.n);let title,body;
  if(L.length===1){const{m,k}=L[0],i=info(m),n=bare(m.n),v=verb(i);title=food(i)?(k<0?`${n}, ${-k}일 안에 드세요`:k===0?`${n}, 오늘까지 드세요`:`${n}, 아직 남아 있나요?`):k<0?`${n} ${v}까지 ${-k}일 남았어요`:k===0?`${n} ${v}할 날이에요`:`${n} ${v}할 때가 지났어요`;body=food(i)?(k<0?'잊고 있던 건 아니죠?':k===0?'먹기 전에 냄새와 색을 확인하세요.':`기한이 ${k}일 지났어요. 상태를 확인하고 이상하면 버리세요.`):k<0?(i.kind==='c'?'미리 시간을 비워 두세요.':'미리 사 두면 딱 맞아요.'):k===0?'끝나면 앱에서 눌러 주세요.':`${v}일이 ${k}일 지났어요.`}
  else{title=`챙길 것 ${L.length}개`;body=ns.slice(0,4).map(bare).join(', ')+(ns.length>4?` 외 ${ns.length-4}개`:'')}
  return{id:x+1,title,body,at:at(par(g)),ns,check:L.length===1&&info(L[0].m).kind==='c'}});
}
let rt;const replan=()=>{clearTimeout(rt);rt=setTimeout(()=>{if(N&&perm==='granted')N.plan(plan())},300)};
async function ask(){if(!N){toast('미리보기에서는 알림이 울리지 않아요. 폰 앱에서 울려요');return false}perm=await N.ask();draw();if(perm==='granted'){replan();return true}toast('폰 설정 > 애플리케이션 > 바꿔줘 > 알림에서 켤 수 있어요');return false}

// ---- 홈 화면 위젯 ----
// 가장 급한 물건 셋의 교체일과 표정 그림을 넘긴다. 남은 날짜와 표정은 위젯이 날마다 스스로 고른다
const shot=svg=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=426;c.height=435;c.getContext('2d').drawImage(m,0,0,426,435);ok(c.toDataURL('image/png').split(',')[1])};m.onerror=no;m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('viewBox="0 0 140 150"','xmlns="http://www.w3.org/2000/svg" width="426" height="435" viewBox="0 0 142 145"'))});
let wt,wkey='';const widget=()=>{if(!N?.widget)return;clearTimeout(wt);wt=setTimeout(async()=>{
 const L=(st.demo?[]:st.my).map(m=>({m,d:due(m)})).filter(x=>x.d).sort((a,b)=>a.d-b.d).slice(0,3);
 const items=L.map(({m,d})=>{const l=par(m.last);return{n:m.n,label:bare(m.n),due:iso(d),tired:iso(plus(l,Math.ceil(Math.max(1,days(l,d))*.7)))}}),k=JSON.stringify([items,L.map(x=>[x.m.col,x.m.shp])]);
 if(k===wkey)return;
 try{const pics=[];for(const{m}of L)for(const s of [0,1,2])pics.push(await shot(pic(info(m),s,m)));await N.widget(items,pics);wkey=k}catch(e){console.error('위젯 실패',e)}},600)};

// ---- 화면 ----
const pic=(i,k,m={})=>(mine(i)?(n,k,o)=>drawChar('tag',k,o):drawItem)(MOVED[i.name]?.[0]||i.name,k,{col:m.col||COLORS[Math.max(0,cats.indexOf(i.cat))%6],shp:m.shp||'round',ch:[...i.name.trim()][0]});
const dtx=n=>n===0?'오늘':n<0?-n+'일 지남':n+'일 남음';
const hasP=()=>Object.keys(PARTNER).length>0||!!LINK_API;
// 제품마다 모델명이나 규격이 달라서 검색어를 물어볼 만한 품목
const search=q=>'https://www.coupang.com/np/search?q='+encodeURIComponent(q);
const href=(i,m)=>m?.kw?(m.link&&m.linkq===m.kw?m.link:search(m.kw)):PARTNER[i.name]||search(bare(i.name));
const canBuy=i=>i.kind!=='c'&&!NOBUY.has(i.name);
const buy=(i,m,id='')=>!canBuy(i)?'':`<a class="a go"${id?` id="${id}"`:''} target="_blank" rel="noopener" aria-label="${esc(m?.kw||i.name)} 사러가기" href="${esc(href(i,m))}">사러가기</a>`;
const AD="쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",ad=i=>hasP()&&canBuy(i)?`<p class="ad"><i>광고</i>${AD}</p>`:'';
const hint=n=>/타이어/.test(n)?'예: 225/45R17 타이어':/필터/.test(n)?'예: 제품 모델명 + 필터':/배터리/.test(n)?'예: AGM70L 배터리':/면도|칫솔모/.test(n)?'예: 쓰는 면도기나 칫솔 이름 + 리필':'예: 브랜드 + 제품명이나 규격';
// 서버가 있으면 내 검색어를 수익 링크로 바꿔 둔다. 실패하면 일반 검색으로 열린다
async function convert(m){if(!LINK_API||!m?.kw||m.linkq===m.kw&&m.link)return;const q=m.kw;try{const x=await(await fetch(LINK_API+(LINK_API.includes('?')?'&':'?')+'q='+encodeURIComponent(q),{signal:AbortSignal.timeout?.(8000)})).json(),t=st.my.find(o=>o.n===m.n);if(t&&t.kw===q&&SAFE.test(x.url)){t.link=x.url;t.linkq=q;save();draw()}}catch(e){}}
const setKw=(m,v)=>{v=tidy(v);if(v)m.kw=v;else delete m.kw;if(m.linkq!==m.kw){delete m.link;delete m.linkq}};
const order=L=>st.set.sort==='name'?L.sort((a,b)=>a.m.n.localeCompare(b.m.n,'ko')):st.set.sort==='new'?L.reverse():L.sort((a,b)=>(a.d||9e15)-(b.d||9e15));
const slot=(at,g,n,x='')=>`<div class="card it"><button ${at}>${g}<span class="tg"><span><b>${esc(n)}</b>${x}</span></span></button></div>`;
// 선반은 끝까지 이어지게 빈 칸을 채운다
const shelf=(L,k='')=>{const n=innerWidth>=720?6:innerWidth>=520?4:3;while(L.length%n)L.push('<div class="it" aria-hidden="true"><span style="flex:1"></span><span class="tg"><span style="visibility:hidden"><b>빈칸</b><span class="d">빈칸</span></span></span></div>');return`<div class="shelf ${k}" style="--n:${n}">${L.join('')}</div>`};
let iw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==iw){iw=innerWidth;if(tab==='mine')draw()}});
function draw(){
 $('demo').hidden=!st.demo||!st.my.length;$('perm').hidden=!(N&&st.my.length&&st.set.on&&perm!=='granted');$('ad').hidden=!hasP()||!st.my.length;$('ad').innerHTML='<i>광고</i>'+AD;
 const all=st.my.map(m=>({m,i:info(m),d:due(m)})),f=[...all].sort((a,b)=>(a.d||9e15)-(b.d||9e15))[0];
 if(f){const n=f.d?days(now(),f.d):null,nm=bare(f.i.name);
  $('hero').innerHTML=`<h2>${esc(nm)}${iga(nm)} ${MOOD[mood(f.m)]}</h2><button class="st" data-open="${esc(f.m.n)}" aria-label="${esc(nm)} 열기">${pic(f.i,mood(f.m),f.m)}</button><div class="ct"><p>${days(par(f.m.last),now())>0?`${days(par(f.m.last),now())}일째 쓰는 중`:'오늘부터 쓰는 중'}${n===null?'':', '+(n<0?`${food(f.i)?'기한이':verb(f.i)+'일이'} ${-n}일 지났어요`:n?`${n}일 남았어요`:food(f.i)?'오늘까지예요':`오늘 ${verb(f.i)}해 주세요`)}</p>${f.m.kw?`<p class="kw">${esc(f.m.kw)}</p>`:''}<div class="go2"><button class="p" data-done="${esc(f.m.n)}">${done(f.i)}</button>${buy(f.i,f.m)}</div></div>`;
  const rest=order(all.filter(x=>x!==f)),soon=rest.filter(x=>mood(x.m)),ok=rest.filter(x=>!mood(x.m)),when=(d,n)=>`<span class="d${n!==null&&n<0?' late':''}">${d?dtx(n):'주행거리 필요'}</span>`;
  $('list').innerHTML=(soon.length?'<h2>곧 챙길 것</h2>'+soon.map(({m,i,d})=>{const n=d?days(now(),d):null;return`<div class="card due"><button class="ph" data-open="${esc(m.n)}" aria-label="${esc(i.name)} 열기">${pic(i,mood(m),m)}</button><div><button class="nm" data-open="${esc(m.n)}">${esc(i.name)}</button> ${when(d,n)}${m.kw?`<span class="kw">${esc(m.kw)}</span>`:''}</div><div class="two"><button class="p" data-done="${esc(m.n)}">${done(i)}</button>${buy(i,m)}</div></div>`}).join(''):'')
   +(ok.length?'<h2>아직 쓸 만해요</h2>':'')+shelf(ok.map(({m,i,d})=>slot(`data-open="${esc(m.n)}"`,pic(i,0,m),i.name,when(d,d?days(now(),d):null))).concat(slot('data-own',drawChar('tag',0,{col:COLORS[4],ch:'+'}),'직접 추가')))}
 else{ // 처음 시작: 집에 있는 것 고르기
  $('hero').innerHTML=`<h2>집에 뭐가 있나요?</h2><div class="ct" style="margin-top:14px"><p>바꿀 때나 먹을 기한이 다가오면 알려 드려요.</p><div class="go2"><button class="p" id="begin"${pickSet.size?'':' hidden'}>${pickSet.size}개 담기</button></div></div>`;
  $('list').innerHTML=shelf(START.map(n=>slot(`data-pick="${esc(n)}" aria-pressed="${pickSet.has(n)}"`,pic(by.get(n),0),n)).concat(slot('data-go="items"',drawChar('tag',0,{col:COLORS[3],ch:'?'}),'더 찾기')),'pk')}
 for(const b of document.querySelectorAll('#nav button'))b.setAttribute('aria-selected',b.dataset.t===(tab==='friends'?'more':tab));
 for(const s of TABS)$(s).hidden=s!==tab;$('hero').hidden=tab!=='mine';document.querySelector('header').className=tab==='mine'?'big':'';$('ttl').textContent=TITLE[tab];tab==='mine'?$('ttl').dataset.face=2:delete $('ttl').dataset.face;
 if(tab==='log')logs();if(tab==='more')more();if(tab==='friends')book();if(tab==='items')find();Letter.dress();
}
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',flat=s=>s.replace(/[\s·()~,/]/g,'').toLowerCase(),cho=s=>[...s].map(c=>{const n=c.charCodeAt(0)-0xac00;return n>=0&&n<11172?CHO[Math.floor(n/588)]:c}).join('');
const IDX=new Map(ITEMS.map(i=>{const t=flat([i.name,i.cat,...(MOVED[i.name]||[])].join(' '));return[i,[t,cho(flat(i.name))]]}));
function find(){
 const q=flat($('q').value),k=/^[ㄱ-ㅎ]+$/.test(q)?1:0,has=new Set(st.demo?[]:st.my.map(m=>m.n));
 const L=ITEMS.filter(i=>(cat==='전체'||i.cat===cat)&&(!q||IDX.get(i)[k].includes(q)));
 const sx=$('cats').scrollLeft;$('cats').innerHTML=cats.map(c=>`<button data-cat="${c}" aria-pressed="${c===cat}">${c}</button>`).join('');$('cats').scrollLeft=sx;
 let g='';
 $('cat').innerHTML=L.map(i=>(i.cat!==g?`<h2>${g=i.cat}</h2>`:'')+`<div class="row">${pic(i,0)}<div><button class="nm" data-open="${esc(i.name)}">${esc(i.name)}</button><p class="s">${esc(bare(i.range))}</p></div><button data-add="${esc(i.name)}" class="${has.has(i.name)?'in':''}">${has.has(i.name)?'담김':'담기'}</button></div>`).join('')||`<p style="margin:12px 0">맞는 품목이 없어요.</p><button class="p" data-own="${esc($('q').value.trim())}">직접 추가하기</button>`;Letter.dress($('cat'));
}
function logs(){
 const L=st.my.flatMap(m=>m.log.map(d=>({m,d}))).sort((a,b)=>a.d<b.d?1:-1),y=String(now().getFullYear());let g='';
 $('logs').innerHTML=L.length?`<p class="j">올해 ${L.filter(x=>x.d.startsWith(y)).length}번 챙겼어요</p>`+L.slice(0,200).map(({m,d})=>{const D=par(d),k=`${D.getFullYear()}년 ${D.getMonth()+1}월`,i=info(m);return(k!==g?`<h2>${g=k}</h2>`:'')+`<div class="row">${pic(i,0,m)}<div><button class="nm" data-open="${esc(m.n)}">${esc(m.n)}</button><p class="s">${date(D)} ${food(i)?'새로 삼':verb(i)}</p></div><button data-unlog="${esc(m.n)}" data-d="${d}" aria-label="${esc(m.n)} ${d} 기록 지우기">지우기</button></div>`}).join(''):`<div style="text-align:center;padding:30px 0"><div style="width:150px;margin:auto">${drawChar('tag',0,{col:COLORS[2],ch:'0'})}</div><p class="j">아직 기록이 없어요</p><p class="s">'교체했어요'를 누르면 여기에 쌓여요.</p></div>`;
}
const seg=(o,on,k)=>Object.entries(o).map(([v,t])=>`<button data-${k}="${v}" aria-pressed="${on(v)}">${t}</button>`).join('');
function more(){const s=st.set;$('s-on').checked=s.on;$('s-time').value=s.time;$('s-again').value=s.again;$('s-sort').value=s.sort;
 $('s-leads').innerHTML=seg(LEADS,v=>s.leads.includes(+v),'lead');$('s-theme').innerHTML=seg(THEMES,v=>s.theme===v,'theme');nextUp();
 $('ver').textContent=`버전 ${VERSION}${N?'':' 미리보기'}, 문의 jeungminkyu@gmail.com`}
const nextUp=()=>{const p=plan()[0];$('next').textContent=!st.set.on?'알림이 꺼져 있어요.':N&&perm!=='granted'?'폰에서 알림 권한을 켜 주세요.':p?`다음 알림: ${date(p.at)}, ${p.title}`:'예정된 알림이 없어요.'};
$('kms').innerHTML=Object.entries(VEH).map(([k,v])=>`<label class="li" for="km-${k}">${v} (km)<input id="km-${k}" data-km="${k}" type="number" inputmode="numeric" min="0" value="${st.km[k]}"></label>`).join('');
let bk='욕실';
function book(){const L=bk==='직접 추가'?Object.entries(SHAPES).map(([s,n],x)=>[`${n}`,m=>drawChar('tag',m,{shp:s,col:COLORS[x*2+1],ch:'나'})]):ITEMS.filter(i=>i.cat===bk).map(i=>[i.name,m=>pic(i,m)]),b=$('bcats'),sx=b.scrollLeft;
 b.innerHTML=['직접 추가',...cats.slice(1)].map(c=>`<button data-bk="${c}" aria-pressed="${c===bk}">${c}</button>`).join('');b.scrollLeft=sx;
 $('book').innerHTML=L.map(([n,f])=>`<h2>${esc(n)}</h2><div class="trio">${MOOD.map((o,m)=>`<div>${f(m)}${o}</div>`).join('')}</div>`).join('')}
function theme(){const r=document.documentElement;if(st.set.theme!=='auto')r.dataset.theme=st.set.theme;else if(N||r.dataset.mine)delete r.dataset.theme;r.dataset.mine='1';N?.theme(st.set.theme)}
let depth=0,pend=0,sy;
const level=()=>(tab==='mine'?0:tab==='friends'?2:1)+($('dlg').open?1:0);
const mark=(f,d)=>{try{history[f]({d},'','#/'+(tab==='friends'&&d===1?'more':d===0?'mine':tab))}catch(e){}};
function sync(){clearTimeout(sy);sy=setTimeout(()=>{if(pend)return;const w=level();if(w>depth)while(depth<w)mark('pushState',++depth);else if(w<depth){const n=w-depth;depth=w;pend=setTimeout(()=>{pend=0;sync()},400);try{history.go(n)}catch(e){}}else mark('replaceState',depth)},0)}
// 한 단계 뒤로: 열린 창 → 앞 화면 → 내 물건. 더 없으면 false
function stepBack(){if($('dlg').open){$('dlg').close();return true}if(tab!=='mine'){const t=tab==='friends'?'more':'mine';go(t,pos[t]||0);return true}return false}
addEventListener('popstate',e=>{if(pend){clearTimeout(pend);pend=0;sync();return}depth=Math.max(0,+e.state?.d||0);while(level()>depth&&stepBack());sync()});
const pos={};
function go(t,y=0){const c=t!==tab;if(c)pos[tab]=scrollY;tab=t;draw();if(c)scrollTo(0,y);sync()}
function toast(t,act,fn){$('toast').innerHTML=`<span>${esc(t)}</span>${act?`<button>${act}</button>`:''}`;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,6000);if(act)$('toast').querySelector('button').onclick=()=>{$('toast').hidden=true;fn()}}
const all=()=>{save();draw()},back=u=>()=>{st=u;all()};
const per=e=>`<div class="g2"><input id="ev-n" type="number" min="1" max="9999" inputmode="numeric" aria-label="주기 숫자" value="${e?parseInt(e):''}"><select id="ev-u" aria-label="주기 단위">${Object.entries(U).map(([k,v])=>`<option value="${k}"${(e||'m').slice(-1)===k?' selected':''}>${v}</option>`).join('')}</select></div>`;
const CN=['살구','노랑','초록','하늘','보라','분홍'];
const picks=()=>`<fieldset><legend>색</legend><div class="pick looks">${COLORS.map((c,x)=>`<button class="c" data-col="${c}" aria-label="${CN[x]}" aria-pressed="${c===look.col}" style="background:${c}"></button>`).join('')}</div></fieldset><fieldset><legend>모양</legend><div class="pick looks">${Object.entries(SHAPES).map(([k,v])=>`<button data-shp="${k}" aria-pressed="${k===look.shp}">${v}</button>`).join('')}</div></fieldset>`;
const pv=()=>{const e=$('pv');if(e)e.innerHTML=drawChar('tag',look.m||0,{...look,ch:[...($('nn').value.trim()||'?')][0]})};
const show=h=>{$('body').innerHTML=h;pv();Letter.dress($('body'));if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0;sync();setTimeout(()=>Motion.play($('body').querySelector('svg.ch')),350)};
function open(n){
 const m=st.my.find(x=>x.n===n),i=m?info(m):by.get(n);if(!i)return;cur=n;const o=mine(i);look=o?{col:m.col||COLORS[0],shp:m.shp||'round',m:mood(m)}:{};
 show((o?`<div id="pv"></div><label for="nn">이름</label><input id="nn" maxlength="30" value="${esc(i.name)}">${picks()}`:`${pic(i,m?mood(m):0,m)}<h2>${esc(i.name)}</h2><p class="r">${esc(i.range)}</p><p>${esc(i.why)}</p>`)+(m?`<div class="duo"><button class="p" data-done="${esc(m.n)}">오늘 ${done(i)}</button>${buy(i,m,'golink')}</div>`:'')+
 `<label for="last">${lastq(i)}</label><input id="last" type="date" max="${iso(now())}" value="${m?m.last:iso(now())}"><label for="ev-n">내 주기</label>${per(m?every(m):i.every)}${i.km?`<label for="mk">${VEH[i.veh]} 거리 주기 (km)</label><input id="mk" type="number" min="1" value="${m?.km||i.km}">`:''}`+
 (m&&canBuy(i)?`<label for="kw">쓰는 제품</label><input id="kw" maxlength="60" placeholder="${esc(hint(i.name))}" value="${esc(m.kw||'')}"><p class="s" style="margin-top:4px">적어 두면 사러가기가 이 제품으로 바로 가요. 안 적어도 돼요.</p>`:'')+ad(i)+
 (m?`<label class="li" for="al">이 품목 알림 받기<input type="checkbox" id="al"${m.mute?'':' checked'}></label><p id="err" class="late" role="alert"></p><div class="act"><button id="ok">저장</button>${mood(m)?'<button id="snz">내일 다시 알림</button>':''}<button id="del">목록에서 빼기</button><button data-x>닫기</button></div>`
 :`<p id="err" class="late" role="alert"></p><div class="act"><button class="p" id="put">담기</button>${buy(i,null,'golink')}<button data-x>닫기</button></div>`));
}
function own(n=''){cur=null;look={col:COLORS[st.my.filter(m=>mine(info(m))).length%6],shp:'round',m:0};show(`<div id="pv"></div><h2>직접 추가</h2><label for="nn">이름</label><input id="nn" maxlength="30" placeholder="예: 베란다 방충제" value="${esc(n)}">${picks()}<label for="ev-n">교체 주기</label>${per('3m')}<label for="last">마지막 교체일</label><input id="last" type="date" max="${iso(now())}" value="${iso(now())}"><p id="err" class="late" role="alert"></p><div class="act"><button class="p" id="mk-own">추가</button><button data-x>닫기</button></div>`)}
const DOC={src:['추천 주기는 어떻게 정했나요?',()=>`<p>제조사와 공공기관 안내, 기사에서 흔히 권하는 기간을 참고했어요. 자료를 찾지 못해 보통 쓰는 기간을 넣은 품목도 있어요.</p><p>같은 품목이라도 제품마다 달라요. 설명서나 의사, 정비사 안내가 있으면 그걸 따르세요.</p><details style="margin-top:12px"><summary>참고한 자료</summary>${Object.values(SOURCES).map(s=>`<p class="s"><a style="color:inherit" target="_blank" rel="noopener" href="${esc(s[1])}">${esc(s[0])}</a></p>`).join('')}</details>`],
 priv:['개인정보 처리방침','privacy.html'],lic:['오픈소스 라이선스','licenses.html'],
 terms:['이용 안내',()=>`<h3>식품 기간</h3><p>식품 기간은 제대로 보관했을 때의 어림값이에요. 포장에 적힌 소비기한이 먼저예요. 기간이 남았어도 냄새나 색이 이상하면 먹지 마세요.</p><h3>교체 주기</h3><p>주기는 참고용이에요. 제품 설명서나 의사, 수의사, 정비사의 안내가 있으면 그걸 따르세요. 기한이 남았어도 망가지거나 상했으면 바로 바꾸세요.</p><h3>알림</h3><p>알림은 폰의 절전 상태에 따라 조금 늦게 올 수 있어요. 약 먹는 시간처럼 꼭 지켜야 하는 일에는 쓰지 마세요.</p><p>알림 권한은 선택이에요. 허용하지 않아도 다른 기능은 모두 쓸 수 있어요.</p><h3>구매 링크</h3><p>'사러가기'는 특정 상품이 아니라 쿠팡 검색 결과로 가요. ${AD}</p><p>가격, 재고, 배송, 환불은 쿠팡과 판매자가 책임져요.</p><h3>광고</h3><p>폰 앱 아래쪽 띠에는 Google AdMob 광고가 나와요. 광고 내용은 Google이 정하고, 바꿔줘가 고르거나 추천하는 상품이 아니에요. 광고를 위해 Google이 수집하는 정보는 개인정보 처리방침에 적어 두었어요.</p><h3>저장과 삭제</h3><p>목록과 기록은 이 기기에만 저장돼요. 설정의 '모두 지우기'로 한 번에 지울 수 있어요.</p><h3>문의</h3><p><a href="mailto:jeungminkyu@gmail.com">jeungminkyu@gmail.com</a></p>`]};
function doc(k){const[t,c]=DOC[k],f=typeof c==='string';show(`<h2>${t}</h2><div class="doc">${f?'<p>불러오는 중</p>':c()}</div><div class="act"><button data-x>닫기</button></div>`);
 if(f)fetch(c).then(r=>{if(!r.ok)throw 0;return r.text()}).then(x=>{const m=new DOMParser().parseFromString(x,'text/html').querySelector('main'),d=$('body').querySelector('.doc');if(!m||!d||cur!==c)return;m.querySelector('h1')?.remove();for(const e of m.querySelectorAll('h2')){const h=document.createElement('h3');h.textContent=e.textContent;e.replaceWith(h)}for(const l of m.querySelectorAll('a'))l.target='_blank';d.innerHTML=m.innerHTML}).catch(()=>{const d=$('body').querySelector('.doc');if(d)d.innerHTML='<p>불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'});cur=c}
const clash=(n,old)=>n!==old&&(by.has(n)||!st.demo&&st.my.some(x=>x.n===n));
// 날짜·주기 입력 검사. 문제가 있으면 문구를 보이고 null
function form(needEvery){const v=Math.round(+$('ev-n').value),l=$('last').value,bad=t=>{$('err').textContent=t;$('err').scrollIntoView({block:'nearest'});return null};
 if(!okDate(l))return bad('날짜를 넣어 주세요.');if(par(l)>now())return bad('마지막 날짜는 오늘까지만 넣을 수 있어요.');if($('ev-n').value===''?needEvery:!(v>=1&&v<=9999))return bad('주기를 1 이상으로 넣어 주세요.');
 const r={last:l};if(v>=1)r.every=v+$('ev-u').value;if($('mk')&&+$('mk').value>0)r.km=+$('mk').value;return r}
function markDone(n){const m=st.my.find(x=>x.n===n);if(!m)return;const u=snap(),t=iso(now());m.last=t;delete m.snz;if(m.log[m.log.length-1]!==t)m.log.push(t);save();
 const spot=()=>[$('hero').querySelector('[data-done]')?.dataset.done===n?$('hero').querySelector('svg.ch'):null,[...document.querySelectorAll('#list .card')].find(c=>c.querySelector('button')?.dataset.open===n)?.querySelector('svg.ch')];
 clearTimeout(jt);if(tab!=='mine'||Motion.off()||!spot().some(Boolean))all();else{for(const e of spot())if(e)e.outerHTML=pic(info(m),0,m);spot().forEach(Motion.joy);jt=setTimeout(all,1750)}
 const d=due(m);toast(n+(d?', 다음은 '+date(d):' 기록했어요'),'되돌리기',back(u))}
function snooze(n){const m=st.my.find(x=>x.n===n);if(!m)return;m.snz=iso(plus(now(),1));all();toast(`${n}, 내일 ${st.set.time}에 다시 알려 드려요`)}
async function first(){if(N&&perm==='prompt')await ask()} // 첫 품목을 담은 뒤에 알림 권한을 묻는다
document.addEventListener('click',async e=>{
 if(e.target===$('dlg')){$('dlg').close();return}
 const b=e.target.closest('button');if(!b)return;const D=b.dataset,id=b.id;
 if(D.t||D.go)go(D.t||D.go);
 else if('own'in D)own(D.own);
 else if('cat'in D){cat=D.cat;find()}
 else if(D.bk){bk=D.bk;book();Letter.dress($('book'))}
 else if(D.pick){pickSet.has(D.pick)?pickSet.delete(D.pick):pickSet.add(D.pick);draw()}
 else if(id==='begin'){st.my=[...pickSet].map(n=>({n,last:iso(now()),log:[]}));pickSet.clear();all();scrollTo(0,0);await first();toast('마지막 교체일은 오늘로 넣었어요. 품목을 눌러 고칠 수 있어요')}
 else if(D.col||D.shp){D.col?look.col=D.col:look.shp=D.shp;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);pv()}
 else if(D.open)open(D.open);

 else if('x'in D)$('dlg').close();
 else if(D.done){if($('dlg').open)$('dlg').close();markDone(D.done)}
 else if(D.add){if(!st.demo&&st.my.some(x=>x.n===D.add)){open(D.add);return}undemo();st.my.push({n:D.add,last:iso(now()),log:[]});all();await first();toast(bare(D.add)+' 담았어요. 오늘 바꾼 걸로 넣었어요','날짜 고치기',()=>open(D.add))}
 else if(id==='put'){const r=form(!by.get(cur).km);if(!r)return;const n=cur;undemo();if(r.every===by.get(n).every)delete r.every;if(r.km===by.get(n).km)delete r.km;st.my.push({n,log:[],...r});$('dlg').close();all();toast(bare(n)+' 담았어요');await first()}
 else if(id==='wipe'){const u=snap();st.my=[];st.demo=false;all();toast('예시를 비웠어요','되돌리기',back(u))}
 else if(id==='del'){const u=snap();st.my=st.my.filter(x=>x.n!==cur);$('dlg').close();all();toast(cur+' 뺐어요','되돌리기',back(u))}
 else if(id==='snz'){$('dlg').close();snooze(cur)}
 else if(id==='ok'){const m=st.my.find(x=>x.n===cur);if(!m)return;if($('nn')){const n=$('nn').value.trim();if(!n||clash(n,cur)){$('err').textContent=n?'같은 이름의 품목이 이미 있어요.':'이름을 넣어 주세요.';return}}const r=form(!info(m).km);if(!r)return;if($('nn')){m.n=$('nn').value.trim();m.col=look.col;m.shp=look.shp}if(r.last!==m.last)delete m.snz;Object.assign(m,r);const I=by.get(m.n);if(I&&m.every===I.every)delete m.every;if(I&&m.km===I.km)delete m.km;if($('al').checked)delete m.mute;else m.mute=true;if($('kw')){setKw(m,$('kw').value);convert(m)}$('dlg').close();all();toast('저장했어요')}
 else if(id==='mk-own'){const n=$('nn').value.trim();if(!n){$('err').textContent='이름을 넣어 주세요.';return}if(clash(n)){$('err').textContent='같은 이름의 품목이 이미 있어요. 품목 찾기에서 확인해 보세요.';return}const r=form(true);if(!r)return;undemo();st.my.push({n,log:[],col:look.col,shp:look.shp,...r});$('dlg').close();save();go('mine');toast(n+' 추가했어요');await first()}
 else if(D.unlog){const u=snap(),m=st.my.find(x=>x.n===D.unlog);m.log.splice(m.log.lastIndexOf(D.d),1);all();toast('기록을 지웠어요. 교체일은 그대로예요','되돌리기',back(u))}
 else if(id==='ask')ask();
 else if('lead'in D){const v=+D.lead,L=st.set.leads;st.set.leads=L.includes(v)?L.filter(x=>x!==v):[...L,v];all()}
 else if(D.theme){st.set.theme=D.theme;theme();all()}
 else if(id==='test'){if(await ask()){await N.test();toast('5초 뒤에 울려요. 홈 화면으로 나가서 확인해 보세요')}}
 else if(D.pin){if(!await N.pin(D.pin==='wide').catch(()=>false))toast('홈 화면 빈 곳을 길게 누르고 위젯에서 바꿔줘를 찾아 주세요')}
 else if(id==='exp'){const t=JSON.stringify(st,null,1),f=`바꿔줘_백업_${iso(now())}.json`;if(N){try{await N.share(f,t)}catch(x){if(!/cancel/i.test(x?.message||''))toast('백업 파일을 만들지 못했어요')}}else show(`<h2>백업</h2><p>폰 앱에서는 파일로 저장돼요. 미리보기에서는 아래 내용을 복사해 두세요.</p><textarea readonly rows="8" aria-label="백업 내용" style="margin-top:12px;padding:10px">${esc(t)}</textarea><div class="act"><button data-x>닫기</button></div>`)}
 else if(id==='imp')$('file').click();
 else if(id==='reset')show(`<h2>모두 지울까요?</h2><p>담은 품목과 기록이 모두 사라지고 되돌릴 수 없어요. 필요하면 먼저 백업해 두세요.</p><div class="act"><button class="p" id="reset2">모두 지우기</button><button data-x>그만두기</button></div>`);
 else if(id==='reset2'){st=clean({my:[]});$('dlg').close();for(const k in VEH)$('km-'+k).value=st.km[k];theme();save();go('mine');toast('모두 지웠어요')}
 else if(D.doc)doc(D.doc);
});
$('body').addEventListener('input',e=>{if(e.target.id==='nn')pv();if(e.target.id==='kw'&&$('golink')){const m=st.my.find(x=>x.n===cur),k=tidy(e.target.value);$('golink').href=href(info(m),{...m,kw:k})}});
$('q').addEventListener('input',find);
$('more').addEventListener('change',e=>{const t=e.target,s=st.set;
 if(t.id==='s-on'){s.on=t.checked;all();if(s.on&&N&&perm!=='granted')ask()}
 else if(t.id==='s-time'){if(t.value)s.time=t.value;all()}else if(t.id==='s-again'){s.again=+t.value;all()}else if(t.id==='s-sort'){s.sort=t.value;all()}
 else if(t.dataset.km){t.value=st.km[t.dataset.km]=Math.min(99999,Math.max(0,Math.round(+t.value)||0));all()}
 else if(t.id==='file'&&t.files[0]){const u=snap();t.files[0].text().then(x=>{const n=parse(x);if(!n){toast('이 앱의 백업 파일이 아니에요');return}st=n;for(const k in VEH)$('km-'+k).value=st.km[k];theme();save();go('mine');toast(`${n.my.length}개 품목을 불러왔어요`,'되돌리기',()=>{st=u;theme();all()})});t.value=''}
});
$('dlg').addEventListener('close',sync);
// 자정을 넘기거나 앱으로 돌아오면 날짜와 권한을 다시 확인
const wake=async()=>{if(N)perm=await N.perm();if(!$('dlg').open)draw();replan();for(const m of st.my)convert(m)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
if(N){let bye=0;N.onBack(()=>{if(stepBack())return;if(Date.now()-bye<2200)N.exit();else{bye=Date.now();toast('한 번 더 누르면 꺼져요')}});
 N.onAction((a,ns)=>{if($('dlg').open)$('dlg').close();go('mine');const n=ns.length===1&&st.my.some(m=>m.n===ns[0])?ns[0]:null;if(!n)return;if(a==='done')markDone(n);else if(a==='later')snooze(n);else open(n)})}
if(N?.onWidget)N.onWidget(n=>{if($('dlg').open)$('dlg').close();go('mine');if(n&&st.my.some(m=>m.n===n))open(n)});
if(N&&N.ad)N.ad(h=>{const r=document.documentElement;r.style.setProperty('--adh',h?Math.ceil(h)+12+'px':'0px');r.classList.toggle('hasad',!!h)});// 12px는 메뉴와 광고 사이 간격
window.__app={plan,get st(){return st},clean};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({tab,cat,q:$('q').value}));
const start=d=>{if(d?.tab&&TABS.includes(d.tab)){tab=d.tab;cat=cats.includes(d.cat)?d.cat:'전체';$('q').value=d.q||''}try{history.scrollRestoration='manual'}catch(e){}const h=location.hash.replace(/^#\/?/,''),was=+history.state?.d||0;if(TABS.includes(h))tab=h;depth=Math.min(was,level());if(!was)try{history.replaceState({d:0},'','#/mine')}catch(e){}theme();go(tab);replan();widget();$('wg').hidden=!N?.pin;Motion.start(()=>$('dlg').open?[$('body')]:tab==='mine'?[$('hero'),$('list')]:tab==='friends'?[$('book')]:[])};
hot?.ready?hot.ready(start):start(hot?.data);
})();
