// Run with th06nc-launcher-browser.mjs against /runtimes/th06nc/game.html.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';

export default async function pauseAudio({send,evaluate,wait,sleep,dir,errors}){
 await wait('globalThis.th06ncGame?.report().phase==="title"');
 await evaluate('th06ncGame.setManual(true)');
 // Render a synthetic ramp in Chromium so a held DC sample, a skipped intro,
 // and a restart at the wrong loop position all produce measurable failures.
 const pcm=await evaluate(`(async()=>{
  const {GameAudio}=await import('./game-audio.mjs');
  const context=new OfflineAudioContext(1,4096,48000),audio=new GameAudio(context);
  const buffer=context.createBuffer(1,1024,48000),samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(i+1)/1024;
  const state={},file='ramp';
  audio.musicBuffers.set(file,{buffer,metadata:{loopStart:512,loopEnd:1024}});
  audio.playMusic(file,state);
  const points=[256,512,2048,2304,2816,3072],suspensions=points.map(n=>context.suspend(n/48000));
  const rendering=context.startRendering(),offsets=[];
  for(let i=0;i<points.length;i++){
   await suspensions[i];
   if(i%2===0){audio.pauseMusic(state);offsets.push(audio.music.offset*48000);}
   else if(i===5)audio.playMusic(file,state);
   else audio.resumeMusic(state);
   await context.resume();
  }
  const rendered=(await rendering).getChannelData(0);
  let maxError=0,position=0,pausedPeak=0;
  for(let i=0;i<rendered.length;i++){
   const paused=i>=256&&i<512||i>=2048&&i<2304||i>=2816&&i<3072;
   if(i===3072)position=0;
   const expected=paused?0:samples[position++];
   if(position===1024)position=512;
   if(paused)pausedPeak=Math.max(pausedPeak,Math.abs(rendered[i]));
   maxError=Math.max(maxError,Math.abs(rendered[i]-expected));
  }
  return {maxError,pausedPeak,offsets,handle:state.handle};
 })()`);
 assert.equal(pcm.pausedPeak,0);
 assert.ok(pcm.maxError<1e-6,JSON.stringify(pcm));
 assert.equal(pcm.handle,2);
 const step=(frames,mask=0)=>evaluate(`th06ncGame.advance(${frames},${mask})`);
 async function press(...codes){
  for(const code of codes)await send('Input.dispatchKeyEvent',{type:'keyDown',code,key:code==='KeyR'?'r':code,windowsVirtualKeyCode:code==='KeyR'?82:27});
  const state=await evaluate('th06ncGame.advance(1)');
  for(const code of codes)await send('Input.dispatchKeyEvent',{type:'keyUp',code,key:code==='KeyR'?'r':code,windowsVirtualKeyCode:code==='KeyR'?82:27});
  return state;
 }
 let state=await step(360);
 if(state.titleState===2){await step(1,256);state=await step(90);}
 assert.equal(state.titleState,3);
 for(let i=0;i<6&&state.phase!=='game';i++){await step(1,256);state=await step(90);}
 assert.equal(state.phase,'game',state.error);
 await wait('th06ncGame.report().audio.state==="running"');
 await sleep(150);
 const initial=state.audio.music;
 state=await press('Escape');
 assert.equal(state.phase,'paused');assert.equal(state.audio.music.paused,true);
 assert.equal(state.musicState.playing,false);assert.ok(state.audio.music.offset>0);
 const pausedOffset=state.audio.music.offset;
 await sleep(120);
 state=await step(50);
 assert.equal(state.audio.music.offset,pausedOffset);
 state=await press('Escape');
 assert.equal(state.audio.music.paused,true);
 state=await step(20);
 assert.equal(state.phase,'game');assert.equal(state.audio.music.handle,initial.handle);
 assert.equal(state.audio.music.offset,pausedOffset);assert.equal(state.musicState.playing,true);
 assert.equal(state.audio.music.paused,false);assert.equal(state.audio.music.gain,initial.gain);
 const handles=[initial.handle];
 for(const together of [false,true]){
  await step(40);
  if(!together){await press('Escape');await step(30);}
  state=await press(...(together?['Escape','KeyR']:['KeyR']));
  assert.equal(state.phase,'paused');assert.equal(state.pauseMenu.state,7);
  assert.equal(state.audio.music.paused,true);assert.equal(state.musicState.playing,false);
  state=await step(25);
  assert.equal(state.phase,'game',state.error);assert.equal(state.stage,1);
  assert.ok(state.frame<10);assert.equal(state.audio.music.file,initial.file);
  assert.equal(state.audio.music.offset,0);assert.equal(state.audio.music.paused,false);
  assert.equal(state.musicState.playing,true);assert.equal(state.audio.music.handle,handles.at(-1)+1);
  handles.push(state.audio.music.handle);
 }
 assert.deepEqual(errors,[]);
 const result={passed:true,pcm,pausedOffset,handles};
 writeFileSync(dir+'/acceptance.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
}
