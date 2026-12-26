import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {ReplayRecorder} from '../shared/th06nc/replay-recorder.mjs';
import {assembleRecordedReplay} from '../shared/th06nc/replay-assemble.mjs';
import {NativeRng} from '../shared/th06nc/rng.mjs';

import {manualGame} from './th06nc-scenario-helpers.mjs';

export default async function(browser){
 const {send,evaluate,picture,wait,sleep,errors,dir}=browser;
 const {advance,tap,reload,initial}=await manualGame(browser);
 let s=initial;
 const recorder=new ReplayRecorder(),environment={stageIndex:3,character:1,shot:1,difficulty:1,lifeProtection:true,replaySeed:333,rng:new NativeRng(0xbeef),timingNumerator:60,timingDenominator:60,lives:2,bombs:3,playerPower:128};
 recorder.initializeStage(environment);
 let previous=0;
 for(let frame=0;frame<4800;frame++){
  const input=1|(frame%180<30?64:frame%180<60?128:0)|(frame%570===300?2:0)|(frame%293===60?8:0);
  recorder.advance(input,previous);previous=input;
 }
 const bytes=assembleRecordedReplay(recorder,{environment,name:'TEST',date:'12/27/26'});
 await evaluate('(async()=>{const {GameSave}=await import("./game-save.mjs");const saves=new GameSave();await saves.open();await saves.writeReplay("replay/th6_01.rpy",Uint8Array.from('+JSON.stringify([...bytes])+'));saves.db.close();})()');
 async function start(){
  s=await reload();
  for(let i=0;i<3;i++)s=await tap(32,12);
  assert.equal(s.titleSelection,4);
  assert.equal((await tap(256,150)).titleState,18);
  assert.equal((await tap(256,60)).titleState,20);
  s=await tap(256,80);assert.equal(s.phase,'game');assert.equal(s.playback,true);assert.equal(s.stage,3);return s.frame;
 }
 const digest=()=>evaluate('th06ncGame.gameplayDigest()');
 const key=(code,pressed)=>send('Input.dispatchKeyEvent',{type:pressed?'keyDown':'keyUp',key:'Control',code,windowsVirtualKeyCode:17,nativeVirtualKeyCode:17,modifiers:pressed?2:0});
 const startFrame=await start(),samples=[];
 for(let n=0;n<6;n++){s=await advance(480);samples.push(await digest());}
 assert.equal(s.frame,startFrame+2880);
 assert.equal(await start(),startFrame);
 for(let n=0;n<6;n++){
  const code=n%2?'ControlLeft':'ControlRight';
  await key(code,true);
  s=await evaluate('th06ncGame.advance(120)');await key(code,false);
  assert.equal(s.frame,startFrame+(n+1)*480);
  assert.deepEqual(await digest(),samples[n]);
 }
 await picture('stage-three');
 const slow=await evaluate('th06ncGame.advance(2)');assert.equal(slow.frame,s.frame+2);
 s=await advance(1,1032);assert.equal(s.phase,'paused');assert.equal(s.frame,slow.frame);
 assert.equal((await advance(30,8)).frame,slow.frame);
 assert.deepEqual(errors,[]);
 writeFileSync(dir+'/check.json',JSON.stringify({startFrame,samples,paused:s.frame}));
 console.log('Stage 3 replay matched at six checkpoints through '+s.frame+' frames, including both Ctrl keys, release and pause.');
 // A real background tab should freeze both the input stream and BGM.
 s=await tap(1024,70);assert.equal(s.phase,'game');
 const target=(await send('Target.getTargetInfo')).targetInfo.targetId;
 const status=()=>evaluate('({visibility:document.visibilityState,focus:document.hasFocus(),phase:th06ncGame.report().phase,frame:th06ncGame.report().frame,paused:th06ncGame.report().audio.music?.paused})');
 await evaluate('th06ncGame.setManual(false)');await sleep(400);const before=await status();
 console.log('before',before);
 const other=(await send('Target.createTarget',{url:'about:blank'})).targetId;
 await send('Target.activateTarget',{targetId:other});await sleep(320);
 const hidden=await status();console.log('hidden',hidden);await sleep(750);
 await send('Target.activateTarget',{targetId:target});await sleep(260);
 const resumed=await status();console.log('visible',resumed);
 await send('Target.closeTarget',{targetId:other});await picture('paused-after-switch');
 assert.equal(hidden.visibility,'hidden');assert.equal(resumed.visibility,'visible');assert.equal(resumed.phase,'paused');assert.equal(resumed.frame,hidden.frame);
 assert.equal(resumed.paused,true);
 await evaluate('th06ncGame.setManual(true)');s=await tap(1024,60);
 assert.equal(s.phase,'game');assert.ok(!s.audio.music.paused);
 await evaluate('th06ncGame.setManual(false);window.measure=[];window.track=()=>{const r=th06ncGame.report();measure.push([performance.now(),r.frame]);if(measure.length<80)requestAnimationFrame(track)};requestAnimationFrame(track)');
 await wait('measure.length===80',15000);const measures=await evaluate('measure');
 const maxCatchUp=Math.max(...measures.slice(1).map((v,i)=>v[1]-measures[i][1]));
 const elapsed=measures.at(-1)[0]-measures[0][0],rate=1000*(measures.at(-1)[1]-measures[0][1])/elapsed;
 console.log('maxCatchUp',maxCatchUp,'rate',rate);
 assert.ok(maxCatchUp<=3&&rate>0);assert.deepEqual(errors,[]);
 writeFileSync(dir+'/focus.json',JSON.stringify({before,hidden,resumed,measures,maxCatchUp,rate},null,2));
}
