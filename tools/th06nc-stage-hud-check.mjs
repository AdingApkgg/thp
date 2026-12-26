// Requires the user's local artifacts. Check timings from all seven text.anm
// script pairs and both paths into a stage without playing through the fights.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAnm} from '../shared/th06nc/anm.mjs';
import {AnmBank} from '../shared/th06nc/anm-bank.mjs';
import {MessageState} from '../shared/th06nc/message-state.mjs';
import {readMessagePack} from '../shared/th06nc/messagepack.mjs';
import {applyMessageMusic} from '../shared/th06nc/message-music.mjs';
import {messageProgressAssetPlan} from '../shared/th06nc/message-progress.mjs';
import {readStd} from '../shared/th06nc/std.mjs';
import {initializeHudFront} from '../shared/th06nc/hud-stock.mjs';
import {initializeHudDifficulty} from '../shared/th06nc/hud-labels.mjs';
import {stageHudAssets,initializeStageHud,drawStageHud,drawSpellPracticeTitle,advanceStageHud,stageTitleQuad} from '../shared/th06nc/hud-stage.mjs';

const read=name=>readFileSync('runtimes/th06nc/artifacts/scripts/'+name);
const localization={EXE_SPELL_PRACTICE_TITLE:readMessagePack(read('th06IN.dat/localization.msgpack')).EXE_SPELL_PRACTICE_TITLE['zh-CN']};
const atFullAlpha=[149,206,289,194,289,273,247];
for(let stageIndex=1;stageIndex<=7;stageIndex++){
 const {stageName,musicTracks}=readStd(read('th06ST.dat/stage'+stageIndex+'.std'));
 const previous=stageIndex>1&&stageIndex<=6?stageIndex-1:0;
 const bank=new AnmBank();
 bank.load(readAnm(read('th06CM.dat/front.anm')),0x620,{slot:13});
 bank.load(readAnm(read('th06IN.dat/text.anm')),0x72f);
 for(const {archive,file,slot,base} of [...stageHudAssets(stageIndex,previous),...messageProgressAssetPlan(stageIndex)]){
  bank.load(readAnm(read(archive+'/'+file)),base,{slot});
 }
 for(const [spellPractice,spellRetry] of [[false,false],[true,false],[true,true]]){
  const state=new MessageState({uniqueScripts:[]},{anmBank:bank,environment:{stageIndex,spellPractice}});
  initializeHudFront(state);
  initializeHudDifficulty(state,stageIndex===7?4:1);
  const texts=[],music=musicTracks[Number(spellPractice)];
  initializeStageHud(state,{previous:spellPractice?0:previous,stageName,music,localization,spellRetry,publishText:(vm,{text,colors})=>{
   if(text==='Spell Practice'){
    assert.deepEqual(colors,[0xffffff,0,0x10101,0x40202]);
    assert.equal(vm.v.getUint16(0x108,true),0xf0f);
   }
   vm.v.setUint8(0xc4,vm.v.getUint8(0xc4)|1);
   texts.push(text);vm.v.setInt32(0x114,400,true);vm.v.setInt32(0x118,36,true);
  }});
  assert.deepEqual(texts,spellRetry?['Spell Practice']:spellPractice?[music.titleKey,'Spell Practice']:[stageName,music.titleKey]);
  assert.equal('spellRetry' in state.environment,false);
  assert.equal(state.vm(0x480).boundResource.textureName,'data/image/frame_stage'+stageIndex+'.png');
  if(previous&&!spellPractice){
   assert.equal(state.vm(0x5a0).boundResource.textureName,'data/image/frame_stage'+previous+'.png');
   assert.ok(state.v.getUint8(0xef)>240);
  }else assert.equal(state.v.getInt16(0x34,true),-1);
  if(spellPractice)assert.equal(state.v.getUint8(0x480+0xef),255);
  let firstFull=null,credit=false;
  for(let frame=0;frame<=610;frame++){
   if(frame)advanceStageHud(state);
   if(frame===61)assert.equal(state.v.getInt16(0x34,true),-1);
   if(frame===100)state.anms.clear(); // Dialogue reconstructs the VM cache.
   if([0,75,150].includes(frame)){
    const before=state.bytes.slice();
    let drawn=0;
    drawSpellPracticeTitle(state,({v,boundSprite},{part})=>{
     drawn++;
     assert.equal(part,'spell-practice-title');
     assert.equal(boundSprite.id,0x744-0x72f);
     assert.equal(v.getUint32(0xc4,true),0x303);
     assert.equal(v.getUint32(0xec,true),frame===75?0x80e8c890:0xffe8c890);
     assert.equal(v.getFloat32(0xc8,true),Math.fround(735+5/9));
     assert.equal(v.getFloat32(0xcc,true),Math.fround(40+1/3));
     assert.equal(v.getFloat32(0xe8,true),Math.fround(1.02));
    });
    assert.equal(drawn,Number(spellPractice));
    assert.deepEqual(state.bytes,before);
   }
   if(state.v.getUint8(0x960+0xef)===255&&firstFull===null)firstFull=frame;
   if(frame===atFullAlpha[stageIndex-1]+1){
    const before=state.bytes.slice(),labels=[];
    drawStageHud(state,(vm,{part})=>{
     if(part==='music-title')credit=true;
     if(part!=='stage-title')return;
     const quad=stageTitleQuad(vm,480);
     assert.ok(Math.abs(quad[4]-quad[0]-400*vm.v.getFloat32(0xe8,true))<0.01);
     assert.ok(Math.abs(quad[9]-quad[1]-36*vm.v.getFloat32(0xe4,true))<0.01);
    },{worldOffset:[236,16],ascii:r=>labels.push(r.text)});
    assert.deepEqual(state.bytes,before);
    assert.deepEqual(labels,spellPractice?[]:[stageIndex<6?'STAGE '+stageIndex:stageIndex===6?'FINAL STAGE':'EXTRA STAGE']);
   }
  }
  assert.equal(firstFull,spellPractice?null:atFullAlpha[stageIndex-1]);
  assert.equal(credit,!spellRetry);
  // A retry suppresses the initial credit only. A new song from MSG must
  // still publish its own title on the ordinary path and after a retry.
  const commands=[];
  applyMessageMusic(state,1,{musicTracks,publishText:r=>commands.push(r.key),playMusic:r=>commands.push(r.file)});
  assert.deepEqual(commands,[musicTracks[1].titleKey,musicTracks[1].file]);
  assert.equal(state.vm(0xa80).v.getUint16(0x38,true),0x730);
  assert.equal(state.v.getUint8(0x480+0xef),255);
  assert.equal(state.v.getUint8(0x960+0xc4)&1,0);
 }
}
console.log('Stage 1–6 and Extra titles, music, frames, transitions and spell practice passed');
