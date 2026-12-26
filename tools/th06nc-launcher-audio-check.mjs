// Run after th06nc-launcher-build.py with --runtime=BUILD --site-source=SITE.
// The real Launcher mixer drives the compiled Runtime in a same-origin frame.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

async function run(){
 const option=name=>process.argv.find(arg=>arg.startsWith('--'+name+'='))?.slice(name.length+3);
 const runtime=option('runtime'),site=option('site-source');
 if(!runtime||!site)throw Error('Expected --runtime=BUILD --site-source=SITE');
 const files=new Map();
 for(const name of ['launcher-adapter.mjs','game-audio.mjs','nc-sound-queue.mjs','directory-keyboard.mjs','host-direct-input-bridge.mjs']){
  files.set('/'+name,readFileSync(resolve(runtime,name),'utf8'));
 }
 const mix=readFileSync(resolve(site,'launcher/app/services/runtime-audio-mix.ts'),'utf8');
 files.set('/mix.mjs',stripTypeScriptTypes(mix));
 const server=createServer((request,response)=>{
  const path=new URL(request.url,'http://localhost/').pathname;
  if(path==='/'){response.setHeader('Content-Type','text/html');response.end('<!doctype html><body></body>');}
  else if(path==='/frame'){
   response.setHeader('Content-Type','text/html');
   response.end('<!doctype html><main></main><script>window.Module={sentinel:1}</script><script type="module" src="/launcher-adapter.mjs"></script>');
  }else if(files.has(path)){
   response.setHeader('Content-Type','text/javascript');response.end(files.get(path));
  }else{response.writeHead(404);response.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const work=resolve('tools/tmp');mkdirSync(work,{recursive:true});
  const temp=mkdtempSync(resolve(work,'th06nc-launcher-audio-'));
  const output=resolve(option('output')??'artifacts/th06nc/launcher-audio-browser');
  const child=spawn(process.execPath,['tools/th06nc-launcher-browser.mjs',
   '--url=http://127.0.0.1:'+server.address().port+'/',
   '--scenario='+fileURLToPath(import.meta.url),'--output='+output,
   '--profile='+resolve(temp,'profile'),'--port='+(option('port')??9607)],
   {stdio:'inherit',env:{...process.env,TEMP:temp,TMP:temp,TMPDIR:temp}});
  const code=await new Promise((yes,no)=>{child.once('error',no);child.once('exit',yes);});
  assert.equal(code,0);
 }finally{server.closeAllConnections();server.close();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await run();

export default async function scenario({evaluate,wait,dir,errors}){
 await wait('document.readyState==="complete"');
 const result=await evaluate(`(async()=>{
  const {createRuntimeAudioMix}=await import('/mix.mjs');
  async function prepare(mode,levels){
   const iframe=document.createElement('iframe');
   const waitFor=match=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Runtime handshake timeout')),10000);
    function receive(event){
     if(event.source!==iframe.contentWindow||event.origin!==location.origin||!match(event.data))return;
     clearTimeout(timer);removeEventListener('message',receive);resolve(event.data);
    }
    addEventListener('message',receive);
   });
   const ready=waitFor(message=>message.event==='ready');
   iframe.src='/frame?runtimeEpoch=1';document.body.append(iframe);
   const {protocol,game,epoch}=await ready,runtime=iframe.contentWindow;
   const mix=createRuntimeAudioMix();
   if(levels){mix.set(...levels);mix.attach(runtime,game);}
   const ack=waitFor(message=>message.request==='configure-test');
   runtime.postMessage({protocol,game,epoch,command:'configure',request:'configure-test',music:mode,
    options:{bgmVolume:80,sfxVolume:60}},location.origin);
   if(!(await ack).ok)throw Error('Configuration failed');
   const {GameAudio}=await runtime.eval('import("/game-audio.mjs")');
   return {runtime,mix,GameAudio};
  }
  const {runtime,mix,GameAudio}=await prepare('ogg',[.25,.75]);
  // Exact binary sample times keep AudioParam writes on quantum boundaries.
  const frames=256,steps=9,rate=32768;
  const context=new runtime.OfflineAudioContext(2,frames*steps,rate),audio=new GameAudio(context);
  // A synthetic left-only music source and right-only effect let us check
  // both channels on every sample, including silence and game-side fades.
  const track=context.createBuffer(2,4096,rate),effect=context.createBuffer(2,4096,rate);
  track.getChannelData(0).fill(.5);effect.getChannelData(1).fill(.25);
  const file='synthetic',state={};
  audio.musicBuffers.set(file,{buffer:track,metadata:{loopStart:750,loopEnd:6000}});
  audio.buffers.set('plst00.wav',effect);
  audio.playMusic(file,state);audio.musicVolume(9400);audio.play(0);
  const snapshots=[],snapshot=()=>snapshots.push({
   frame:Math.round(context.currentTime*rate),music:audio.musicOutput.gain.value,effects:audio.sfxOutput.gain.value,
   gameGain:audio.music.gain.gain.value,handle:state.handle,
   paused:audio.music.paused,playing:state.playing,offset:audio.music.offset,
  });
  snapshot();
  const changes=[
   ()=>mix.set(.5,.75),
   ()=>mix.set(.5,0),
   ()=>mix.set(0,1),
   ()=>mix.set(0,0),
   ()=>{audio.pauseMusic(state);mix.set(.75,.5);},
   ()=>audio.resumeMusic(state),
   ()=>audio.musicVolume(8800),
   ()=>{audio.pauseMusic(state);audio.stopMusic();audio.playMusic(file,state);},
  ];
  const suspensions=changes.map((_,i)=>context.suspend((i+1)*frames/rate));
  const rendering=context.startRendering();
  for(let i=0;i<changes.length;i++){
   await suspensions[i];changes[i]();mix.refresh();snapshot();await context.resume();
  }
  const rendered=await rendering;
  const levels=[[.25,.75],[.5,.75],[.5,0],[0,1],[0,0],[0,.5],[.75,.5],[.75,.5],[.75,.5]];
  let maxError=0,worst=null;
  for(let i=0;i<rendered.length;i++){
   const step=snapshots.findLastIndex(s=>s.frame<=i),[music,effects]=levels[step];
   const gameGain=step===8?1:Math.fround(10**(step===7?-.6:-.3));
   const left=rendered.getChannelData(0)[i],right=rendered.getChannelData(1)[i];
   const error=Math.max(Math.abs(left-.5*music*gameGain),Math.abs(right-.25*effects));
   if(error>maxError){maxError=error;worst={i,left,right,music,effects,gameGain};}
  }
  const disabled=await prepare('none',[0,1]);
  const silent=new disabled.GameAudio(new disabled.runtime.OfflineAudioContext(2,256,rate));
  const silentState={};
  disabled.mix.set(1,.5);silent.playMusic('no-track',silentState);
  const fallback=await prepare('ogg',null);
  const legacy=new fallback.GameAudio(new fallback.runtime.OfflineAudioContext(2,256,rate));
  return {snapshots,maxError,worst,sentinel:runtime.Module.sentinel,
   disabled:{state:silentState,track:silent.music,effects:silent.sfxOutput.gain.value},
   fallback:[legacy.musicOutput.gain.value,legacy.sfxOutput.gain.value]};
 })()`);
 const {snapshots,maxError,sentinel,disabled,fallback}=result;
 assert.equal(sentinel,1);
 assert.ok(snapshots.every((s,i)=>i===0?s.frame===0:s.frame>snapshots[i-1].frame));
 assert.deepEqual(snapshots.map(s=>[s.music,s.effects]),[
  [.25,.75],[.5,.75],[.5,0],[0,1],[0,0],[.75,.5],[.75,.5],[.75,.5],[.75,.5],
 ]);
 assert.deepEqual(snapshots.map(s=>s.handle),[1,1,1,1,1,1,1,1,2]);
 assert.deepEqual(snapshots.map(s=>s.paused),[false,false,false,false,false,true,false,false,false]);
 assert.ok(snapshots.every(s=>s.playing!==s.paused));
 assert.ok(snapshots[5].offset>0);assert.equal(snapshots[5].offset,snapshots[6].offset);
 assert.equal(snapshots[8].offset,0);
 assert.ok(maxError<1e-6,JSON.stringify(result));
 assert.deepEqual(disabled,{state:{handle:-1,playing:false},track:null,effects:.5});
 assert.deepEqual(fallback,[Math.fround(.8),Math.fround(.6)]);
 assert.deepEqual(errors,[]);
 writeFileSync(resolve(dir,'acceptance.json'),JSON.stringify({passed:true,...result},null,2));
 console.log(JSON.stringify({passed:true,steps:snapshots.length,maxError}));
}
