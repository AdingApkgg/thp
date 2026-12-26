// Run against the local game in an isolated browser profile. Skip the fights
// with real message commands, without adding shortcuts to the shipped game.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';

export default async function check({evaluate,wait,picture,dir,errors}){
 await wait('globalThis.th06ncGame?.report().phase==="title"');
 await evaluate(`(async()=>{
  th06ncGame.setManual(true);
  const {GameRenderer}=await import('./game-renderer.mjs');
  const {applyMessageProgress}=await import('../../shared/th06nc/message-progress.mjs');
  const {applyMessageMusic}=await import('../../shared/th06nc/message-music.mjs');
  const prototype=GameRenderer.prototype,{stage,flat}=prototype;
  prototype.stage=function(world){
   window.world=world;window.drawn=[];
   stage.call(this,world);
  };
  prototype.flat=function(vm,options){
   if(['stage-title','music-title','stage-loading'].includes(options?.part)){
    drawn.push({part:options.part,alpha:vm.v.getUint8(0xef),y:vm.v.getFloat32(0xcc,true),width:vm.v.getInt32(0x114,true)});
   }
   return flat.call(this,vm,options);
  };
  window.progress=op=>applyMessageProgress(world.message,op,{awardAchievement(){},commitAchievements(){}});
  window.bossMusic=()=>applyMessageMusic(world.message,1,world.messageServices);
 })()`);
 const step=async(frames,mask=0)=>{
  const r=await evaluate(`th06ncGame.advance(${frames},${mask})`);
  assert.ok(!r.error,r.error);assert.equal(r.glError,0);return r;
 };
 let state=await step(360);
 if(state.titleState===2){await step(1,256);state=await step(90);}
 for(let i=0;i<6&&state.phase!=='game';i++){await step(1,256);state=await step(90);}
 assert.equal(state.phase,'game');
 const shots=[];
 async function capture(name){
  const shot=await evaluate(`({index:world.environment.stageIndex,drawn,art:world.message.vm(0x480).boundResource.textureName,artAlpha:world.message.v.getUint8(0x480+0xef),panel:document.querySelector('#panel')?.hidden})`);
  shots.push({name,...shot});await picture(name);
  writeFileSync(dir+'/stage-hud.json',JSON.stringify(shots,null,2));
  return shot;
 }
 await step(180-state.frame);
 const first=await capture('01-title');
 assert.equal(first.index,1);
 assert.ok(first.drawn.some(x=>x.part==='stage-title'&&x.alpha===255&&x.width>0));
 assert.ok(first.drawn.some(x=>x.part==='music-title'&&x.width>0));
 await step(440);
 const side=await capture('02-side');
 assert.equal(side.artAlpha,255);assert.match(side.art,/frame_stage1\.png/);
 assert.ok(!side.drawn.some(x=>x.part==='stage-title'));
 await evaluate('bossMusic()');await step(145);
 const boss=await capture('03-boss-credit');
 assert.ok(boss.drawn.some(x=>x.part==='music-title'&&x.width>0));
 await evaluate('progress(9)');await step(30);
 const slide=await capture('04-slide-in');
 await step(35);
 const clear=await capture('05-clear');
 assert.equal(clear.drawn.find(x=>x.part==='stage-loading').alpha,255);
 await evaluate('progress(11)');await step(2);
 const next=await capture('06-next');
 assert.equal(next.index,2);
 assert.ok(next.drawn.find(x=>x.part==='stage-loading').alpha>230);
 await step(19);
 const out=await capture('07-slide-out');
 assert.ok(out.drawn.find(x=>x.part==='stage-loading').alpha<next.drawn.find(x=>x.part==='stage-loading').alpha);
 assert.ok(slide.drawn.find(x=>x.part==='stage-loading').y>clear.drawn.find(x=>x.part==='stage-loading').y);
 await step(210);
 const second=await capture('08-stage2');
 assert.ok(!second.drawn.some(x=>x.part==='stage-loading'));
 assert.ok(second.drawn.some(x=>x.part==='stage-title'&&x.width>0));
 assert.deepEqual(errors,[]);
}
