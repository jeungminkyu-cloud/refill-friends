// 폰 기능 연결: 알림, 저장, 백업 공유, 뒤로가기
import {SystemBars,registerPlugin} from '@capacitor/core';
import {App} from '@capacitor/app';
import {LocalNotifications as L} from '@capacitor/local-notifications';
import {Preferences} from '@capacitor/preferences';
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {AdMob} from '@capacitor-community/admob';
const KEY='refill-v1',CH='refill';let q=Promise.resolve();
const ready=Promise.all([
 L.createChannel({id:CH,name:'교체일 알림',description:'교체일과 점검일을 알려 드려요',importance:4,visibility:1}),
 L.registerActionTypes({types:[{id:'one',actions:[{id:'done',title:'교체했어요',foreground:true},{id:'later',title:'내일 다시',foreground:true}]},{id:'check',actions:[{id:'done',title:'점검했어요',foreground:true},{id:'later',title:'내일 다시',foreground:true}]}]})
]).catch(e=>console.error('알림 준비 실패',e));
// 정확한 시각 권한은 쓰지 않는다. 절전 중에는 몇 분 늦을 수 있다
const base={channelId:CH,isExactNotification:false,autoCancel:true};
const norm=p=>p==='prompt-with-rationale'?'prompt':p;
// ---- 하단 배너 광고 ----
// 광고 단위와 시험 여부는 web/ad.js. 시험용 APK는 android/app/src/debug의 ad.js가 대신 들어가 항상 시험 광고만 나온다
let tell=()=>{},high=0,typing=false,live=false,busy=false,ready2=false,failed=0;
const room=()=>tell(typing?0:high);
const guess=()=>Math.max(50,Math.min(90,Math.round(innerWidth*50/320)));
async function banner(){
 const c=window.AD;if(!c||!c.unit||live||busy)return;busy=true;
 try{
  if(!ready2){
   let ci=null;try{ci=await AdMob.requestConsentInfo();if(ci.isConsentFormAvailable&&ci.status==='REQUIRED')ci=await AdMob.showConsentForm()}catch(e){}
   if(ci&&ci.canRequestAds===false)return;
   await AdMob.initialize({initializeForTesting:!!c.test,maxAdContentRating:'General'});// 앱이 전체이용가라 광고도 전체이용가만
   await AdMob.addListener('bannerAdSizeChanged',z=>{const h=z&&z.height||0;if(!h&&typing)return;high=h;room()});
   await AdMob.addListener('bannerAdFailedToLoad',()=>{live=false;failed=Date.now();high=0;room()});
   ready2=true}
  high=guess();room();// 광고가 뜨기 전에 자리를 먼저 비워 메뉴가 밀리면서 잘못 눌리는 일을 막는다
  live=true;await AdMob.showBanner({adId:c.unit,adSize:'ADAPTIVE_BANNER',position:'BOTTOM_CENTER',margin:0,isTesting:!!c.test});
 }catch(e){live=false;failed=Date.now();high=0;room();console.error('광고 실패',e)}finally{busy=false}
}
const again=()=>{if(ready2&&!live&&Date.now()-failed>60000)banner()};
function watch(){
 let w=innerWidth,top=innerHeight,t;
 addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(async()=>{
  if(innerWidth!==w){w=innerWidth;top=innerHeight;typing=false;if(live){live=false;await AdMob.removeBanner().catch(()=>{});banner()}return}// 화면을 돌리면 폭에 맞춰 다시
  top=Math.max(top,innerHeight);const k=innerHeight<top*.75;if(k===typing)return;typing=k;room();// 글자판이 올라오면 광고를 숨긴다
  if(live)(k?AdMob.hideBanner():AdMob.resumeBanner()).catch(()=>{})},120)});
 addEventListener('online',again);App.addListener('resume',again);
}
const Widget=registerPlugin('Widget'); // android의 WidgetPlugin.java
window.Native={
 widget:(items,pics)=>Widget.set({items,pics}),
 pin:async wide=>(await Widget.pin({wide})).ok,
 onWidget:f=>Widget.addListener('open',e=>f(e.n)),
 ad:f=>{tell=f;watch();return banner()},
 load:async()=>(await Preferences.get({key:KEY})).value,
 save:v=>Preferences.set({key:KEY,value:v}),
 perm:async()=>norm((await L.checkPermissions()).display),
 ask:async()=>norm((await L.requestPermissions()).display),
 plan:list=>q=q.then(async()=>{await ready;
  const old=(await L.getPending()).notifications.filter(n=>n.id!==9999).map(n=>({id:n.id}));if(old.length)await L.cancel({notifications:old});
  if(list.length)await L.schedule({notifications:list.map(n=>({...base,id:n.id,title:n.title,body:n.body,largeBody:n.body,schedule:{at:n.at,allowWhileIdle:true},extra:{ns:n.ns},...(n.ns.length===1?{actionTypeId:n.check?'check':'one'}:{})}))});
 }).catch(e=>console.error('알림 예약 실패',e)),
 test:async()=>{await ready;await L.schedule({notifications:[{...base,id:9999,title:'칫솔 교체할 날이에요',body:'시험 알림이에요.',schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true},extra:{ns:[]}}]})},
 share:async(name,text)=>{const f=await Filesystem.writeFile({path:name,data:text,directory:Directory.Cache,encoding:Encoding.UTF8});await Share.share({title:'바꿔줘 백업',files:[f.uri],dialogTitle:'백업 파일 저장할 곳'})},
 theme:t=>SystemBars.setStyle({style:t==='dark'?'DARK':t==='light'?'LIGHT':'DEFAULT'}).catch(()=>{}),
 onBack:f=>App.addListener('backButton',f),
 onAction:f=>L.addListener('localNotificationActionPerformed',e=>f(e.actionId,e.notification.extra?.ns||[])),
 exit:()=>App.exitApp()
};
