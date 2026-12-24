// 폰 기능 연결: 알림, 저장, 백업 공유, 뒤로가기
import {SystemBars} from '@capacitor/core';
import {App} from '@capacitor/app';
import {LocalNotifications as L} from '@capacitor/local-notifications';
import {Preferences} from '@capacitor/preferences';
import {Filesystem,Directory,Encoding} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
const KEY='refill-v1',CH='refill';let q=Promise.resolve();
const ready=Promise.all([
 L.createChannel({id:CH,name:'교체 알림',description:'교체일과 점검일을 알려 드려요',importance:4,visibility:1}),
 L.registerActionTypes({types:[{id:'one',actions:[{id:'done',title:'교체했어요',foreground:true},{id:'later',title:'내일 다시',foreground:true}]},{id:'check',actions:[{id:'done',title:'점검했어요',foreground:true},{id:'later',title:'내일 다시',foreground:true}]}]})
]).catch(e=>console.error('알림 준비 실패',e));
// 정확한 시각 권한은 쓰지 않는다. 절전 중에는 몇 분 늦을 수 있다
const base={channelId:CH,isExactNotification:false,autoCancel:true};
const norm=p=>p==='prompt-with-rationale'?'prompt':p;
window.Native={
 load:async()=>(await Preferences.get({key:KEY})).value,
 save:v=>Preferences.set({key:KEY,value:v}),
 perm:async()=>norm((await L.checkPermissions()).display),
 ask:async()=>norm((await L.requestPermissions()).display),
 plan:list=>q=q.then(async()=>{await ready;
  const old=(await L.getPending()).notifications.filter(n=>n.id!==9999).map(n=>({id:n.id}));if(old.length)await L.cancel({notifications:old});
  if(list.length)await L.schedule({notifications:list.map(n=>({...base,id:n.id,title:n.title,body:n.body,largeBody:n.body,schedule:{at:n.at,allowWhileIdle:true},extra:{ns:n.ns},...(n.ns.length===1?{actionTypeId:n.check?'check':'one'}:{})}))});
 }).catch(e=>console.error('알림 예약 실패',e)),
 test:async()=>{await ready;await L.schedule({notifications:[{...base,id:9999,title:'칫솔 교체할 날이에요',body:'시험 알림이에요.',schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true},extra:{ns:[]}}]})},
 share:async(name,text)=>{const f=await Filesystem.writeFile({path:name,data:text,directory:Directory.Cache,encoding:Encoding.UTF8});await Share.share({title:'교체 알림 백업',files:[f.uri],dialogTitle:'백업 파일 저장할 곳'})},
 theme:t=>SystemBars.setStyle({style:t==='dark'?'DARK':t==='light'?'LIGHT':'DEFAULT'}).catch(()=>{}),
 onBack:f=>App.addListener('backButton',f),
 onAction:f=>L.addListener('localNotificationActionPerformed',e=>f(e.actionId,e.notification.extra?.ns||[])),
 exit:()=>App.exitApp()
};
