import assert from 'node:assert/strict';
import {scoreChunkTag,decodeScoreFile} from '../shared/th06nc/score-file.mjs';
import {manualGame} from './th06nc-scenario-helpers.mjs';

export default async function(browser){
 const {evaluate,picture,errors}=browser;
 const {advance,tap,reload,initial}=await manualGame(browser);
 let s=initial;
 const profile=Number(process.argv.find(a=>a.startsWith('--shot='))?.slice(7)??3),easy=process.argv.includes('--easy');
 assert.ok([0,1,2,3].includes(profile));
 await evaluate(`(async()=>{const {GameSave}=await import('./game-save.mjs');const saves=new GameSave();await saves.open();saves.configBytes[20]=1;await saves.writeConfiguration('game');saves.db.close();})()`);
 s=await reload();
 for(const destination of [9,11,13,14,24,25]){
  if(easy&&destination===11)await tap(16,30);
  if(profile>=2&&destination===13)await tap(64,30);
  if(profile%2&&destination===14)await tap(32,30);
  s=await tap(256,destination===25?75:90);
 }
 console.log(s.phase,s.profile);
 await advance(600,1);s=await evaluate('th06ncGame.previewEnding()');
 assert.equal(s.phase,'ending',s.error??s.phase);
 assert.equal(s.ending.script,easy?'end'+(profile>>1)+'0b.end':'end'+(profile>>1)+(profile&1)+'.end');let story=false,staff=false;const tracks=new Set();
 for(let i=0;s.phase==='ending'&&i<600;i++){
  s=await advance(60,8+(i%2?256:0));
  if(s.audio?.music)tracks.add(s.audio.music.file);
  if(s.ending?.textLines&&!story){await picture('story');story=true;}
  if(s.ending?.script==='staff00.end'&&!staff){await picture('staff');staff=true;}
  if(i%50===0)console.log(i,s.phase,s.ending?.script,s.ending?.textLines);
 }
 console.log('result',s.phase,s.ending,errors);await picture('result');assert.ok(story&&staff);
 assert.ok([...tracks].some(t=>t==='data/bgm2/th06_17.opus'),JSON.stringify([...tracks]));
 assert.ok([...tracks].some(t=>t==='data/bgm2/th06_18.opus'),JSON.stringify([...tracks]));
 for(let i=0;i<500&&s.phase!=='replay-selection';i++){
  s=await advance(1);
  if(s.phase==='score-entry'){await tap(256,1);await advance(1,512);}
  else if(s.phase==='result-summary'&&s.resultScene.clock>90)await advance(1,256);
 }
 assert.equal(s.phase,'replay-selection');
 s=await advance(100);assert.equal(s.resultScene.state,10);await tap(128,1);s=await tap(256,90);assert.equal(s.phase,'title');
 const bytes=Uint8Array.from(await evaluate('th06ncGame.scoreFile()')),records=decodeScoreFile(bytes).records,clear=records.find(r=>scoreChunkTag(r)==='CLRD'&&r[22]===profile);
 assert.equal(clear[12+(easy?0:1)],99);assert.equal(clear[17+(easy?0:1)],99);
 s=await reload();s=await tap(32,30);assert.equal(s.titleSelection,easy?2:1);
 if(!easy){
  for(const destination of [9,11,13,14,24,25]){
   if(profile>=2&&destination===13)await tap(64,30);
   if(profile%2&&destination===14)await tap(32,30);
   s=await tap(256,destination===25?75:90);
  }
  console.log('Extra',s.phase,s.stage,s.profile);assert.equal(s.phase,'game');assert.equal(s.stage,7);assert.equal(s.profile.difficulty,4);assert.equal(s.profile.character*2+s.profile.shot,profile);await advance(180,1);await picture('extra');
 }
 assert.deepEqual(errors,[]);
 console.log('PASS',profile,easy);
}
