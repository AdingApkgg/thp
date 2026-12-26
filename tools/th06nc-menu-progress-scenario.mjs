import assert from 'node:assert/strict';
import {manualGame} from './th06nc-scenario-helpers.mjs';

export default async function(browser){
 const {evaluate,picture,errors}=browser;
 const {advance,tap,reload,initial:boot}=await manualGame(browser);
 let s=boot;
 const track=async()=>evaluate(`(async()=>{
 const {GameRenderer}=await import('./game-renderer.mjs'),t=GameRenderer.prototype.title,stage=GameRenderer.prototype.bindStage;
 window.out={};GameRenderer.prototype.title=function(scene){if(!window.sceneRef||window.sceneRef!==scene){
  window.sceneRef=scene;const paint=scene.spellServices.publishText;
  scene.spellServices.publishText=(vm,o)=>{out[o.sprite]=o.text;paint(vm,o);};
 }return t.call(this,scene);};
 GameRenderer.prototype.bindStage=function(world){window.world=world;return stage.call(this,world);};
 })()`);
 const report=async label=>{const current=await evaluate(`[window.sceneRef?.spellServices.records.get(2).attempts,window.world?.environment.spellId,window.out[0x761],window.out[0x751],window.th06ncGame.scoreFile()?.length]`);console.log(label,s.phase,s.titleState,s.titleSelection,current);return current;};
 await track();
 for(const destination of [9,11,13,14,24,25]){
  if(destination===13)await tap(64,30);
  if(destination===14||destination===24)await tap(32,30);
  s=await tap(256,destination===25?75:90);
 }
 for(let n=0;n<120;n++){
  s=await advance(150,9);
  if(await evaluate('world.environment.spellId===2'))break;
 }
 await report('in-game');
 const quit=async()=>{s=await tap(1024,40);assert.equal(s.phase,'paused');s=await tap(2048,105);await report('return');};
 await quit();
 const check=async(label)=>{
  for(let n=0;n<10&&s.titleSelection!==3;n++)s=await tap(32,14);
  s=await tap(256,110);
  await report('menu-'+label);
  s=await tap(128,30);await report('switch');
  s=await tap(64,30);const data=await report('back');assert.equal(data[0],1);assert.match(data[3],/0\s*\/\s*1\s*\/\s*9/);
  await picture('spell-stage-'+label);
 };
 await check('first');
 s=await tap(512,120);await report('main');
 for(let n=0;n<10&&s.titleSelection!==0;n++)s=await tap(16,14);
 for(let n=0;n<6;n++)s=await tap(256,90);
 await report('new-game');await quit();await check('second');
 s=await reload();await track();await advance(1);await check('loaded');assert.deepEqual(errors,[]);

 // Simulate a legacy file that retained practice counts but not the
 // ordinary encounter. Browsing all four profiles must not write the file.
 await evaluate(`(async()=>{
  const {GameSave}=await import('./game-save.mjs'),s=new GameSave();await s.open();s.enterTitle();
  const {readSpellPracticeTable}=await import('../../shared/th06nc/spell-practice-table.mjs'),table=readSpellPracticeTable(new Uint8Array(await(await fetch('./artifacts/scripts/th06IN.dat/spellpractice.msgpack')).arrayBuffer()));
  for(const row of table.filter(row=>row.stageIndex===0&&row.difficulty===1)){
    const q=s.stats.spellRecords.get(row.id);q.key=row.name;q.checksum=new TextEncoder().encode(q.key).reduce((n,b)=>n+b,0)&255;q.attempts=row.id===2?0:3;q.practiceAttempts[4]=4;q.practiceCaptures[4]=1;
  }
  await s.writeScores('SPELL   ');s.db.close();
 })()`);
 s=await reload();
 await track();
 const logo=()=>evaluate(`(async()=>{
  await th06ncGame.advance(1,0);
  const gl=document.querySelector('canvas').getContext('webgl2');
  const w=1110,h=288,pixels=new Uint8Array(w*h*4);
  gl.readPixels(100,658,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  let ink=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]<150&&pixels[i+1]<90&&pixels[i+2]<105)ink++;
  return ink;
 })()`);
 const initial=await logo();assert.ok(initial>5000,'missing initial logo '+initial);
 const original=await evaluate('th06ncGame.scoreFile()');
 const choose=async index=>{
  for(let n=0;n<10&&s.titleSelection!==index;n++)s=await tap(32,12);
  assert.equal(s.titleSelection,index);s=await tap(256,130);
 };
 await choose(3);assert.equal(s.titleState,28);
 for(const [i,input]of [0,128,128,128,128,64,128].entries()){
  if(input)s=await tap(input,24);
  const [name,counts]=await evaluate('[out[0x761],out[0x751].replaceAll(" ","")]');
  console.log(name,counts);
  assert.equal(counts,[0,4,6].includes(i)?'2/2/9':'0/2/9');
 }
 s=await tap(256,35);assert.equal(s.titleState,29);
 await tap(32,12);s=await tap(256,35);assert.equal(s.titleState,30);
 await tap(128,20);await tap(64,20);
 s=await tap(512,25);assert.equal(s.titleState,29);
 s=await tap(512,25);assert.equal(s.titleState,28);
 await picture('legacy-profile');
 s=await tap(512,130);assert.equal(s.titleState,3);
 for(const [target,phase] of [[4,'title'],[5,'score-menu'],[6,'music-room'],[7,'credits']]){
  await choose(target);assert.equal(s.phase,phase);
  if(target===4)assert.equal(s.titleState,18);
  s=await tap(512,120);
  if(target===5)s=await tap(256,120);
  assert.equal(s.phase,'title');assert.equal(s.titleState,3);
  const count=await logo();console.log('logo',target,count,initial);
  assert.ok(count>initial*.85,'logo missing after '+target);
  await picture('menu-'+target);
 }
 assert.deepEqual(await evaluate('th06ncGame.scoreFile()'),original);
 assert.deepEqual(errors,[]);
}
