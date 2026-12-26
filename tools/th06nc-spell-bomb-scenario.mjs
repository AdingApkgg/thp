import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {manualGame} from './th06nc-scenario-helpers.mjs';

export default async function(browser){
 const {evaluate,picture,errors,dir}=browser;
 const {advance,tap,initial}=await manualGame(browser);
 let s=initial;
 const profile=Number(process.argv.find(a=>a.startsWith('--shot='))?.slice(7)??3);assert.ok([0,1,2,3].includes(profile));
 await evaluate(`(async()=>{
  const {GameRenderer}=await import('./game-renderer.mjs');
  const bind=GameRenderer.prototype.bindStage;
  // Observe actual collision queries. Only the input mask is changed
  // so a bomb starts while each designated spell is vulnerable.
  window.bombs=[];window.clears=[];window.visited=[];
  GameRenderer.prototype.bindStage=function(stage){
   const e=stage.environment;window.world=stage;visited.push(e.stageIndex);
   const tick=stage.tick,damage=stage.enemies.services.damageQuery;
   let req=null,boss=null,ready=0,tag=-1;
   stage.enemies.services.damageQuery=function(entry){
    const q=damage(entry);
    if(req&&entry.enemy===boss?.enemy&&q.damage>0&&(entry.v.getUint8(0xbd)&16)){
     const hp=entry.v.getInt32(0x234,true);
     if(q.critical){req.hits++;req.raw+=q.damage;req.hp=hp;}
     else if(!stage.player.v.getUint8(0x9ec8)&&(req.hits||req.shield)){req.guns++;req.gunHP=hp;}
    }
    return q;
   };
   stage.tick=function(mask){
    boss=stage.enemies.bossSlots[0];
    if(e.spellCounter&&boss&&[2,34,115].includes(e.spellId)){
     if(tag!==e.spellId){tag=e.spellId;ready=0;}
     if((boss.v.getUint8(0xbd)&17)===17&&stage.player.v.getInt32(0x773c,true)!==0&&++ready===10){
      req={stage:e.stageIndex,id:tag,hits:0,raw:0,loss:0,guns:0,gunLoss:0,before:boss.v.getInt32(0x234,true),bombs:e.bombs};bombs.push(req);mask|=2;
     }
    }else req=null;
    const result=tick.call(this,mask);
    if(req){
     if(!("started" in req)){req.started=Boolean(stage.player.v.getUint8(0x9ec8));req.armed=e.spellBombFlag;req.capture=e.spellActive;}
     if(req.stage===6){
      const immune=!(boss.v.getUint8(0xbd)&1);
      if(stage.player.v.getUint8(0x9ec8)&&immune)req.shield=(req.shield??0)+1;
      if(!stage.player.v.getUint8(0x9ec8)&&req.shield&&immune)req.after=(req.after??0)+1;
      if(!immune&&req.after)req.restored=true;
     }
     if(req.hp!=null){req.loss+=req.hp-boss.v.getInt32(0x234,true);req.hp=null;}
     if(req.gunHP!=null){req.gunLoss+=req.gunHP-boss.v.getInt32(0x234,true);req.gunHP=null;}
    }
    const v=this.message.v;
    if(v.getInt32(0x958,true)===2&&!clears.some(x=>x.stage===e.stageIndex)){
     clears.push({stage:e.stageIndex,graze:e.stageGraze,power:e.playerPower,points:e.pointStageCount,bonus:v.getInt32(0x95c,true),score:String(e.score)});
    }
    return result;
   };return bind.call(this,stage);
  };
 })()`);
 for(const destination of [9,11,13,14,24,25]){
  if(profile>=2&&destination===13)await tap(64,30);
  if(profile%2&&destination===14)await tap(32,30);
  if(destination===24)await tap(32,30);
  s=await tap(256,destination===25?75:90);
 }
 assert.equal(s.phase,'game');
 let shown=new Set();
 for(let i=0;i<620&&['game','loading'].includes(s.phase);i++){
  s=await advance(300,9);
  const info=await evaluate('[world.environment.stageIndex,world.message.v.getInt32(0x958,true)]');
  if(info[1]===2&&!shown.has(info[0])){shown.add(info[0]);await picture('stage-'+info[0]+'-clear');}
 }
 const report=await evaluate('({visited,bombs,clears})');writeFileSync(dir+'/results.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify(report),s.phase,s.ending?.script);
 assert.deepEqual(report.visited,[1,2,3,4,5,6]);assert.equal(s.phase,'ending');
 assert.equal(report.bombs.length,3);
 for(const item of report.bombs)assert.ok(item.started&&item.armed&&!item.capture,JSON.stringify(item));
 const [ordinary,meiling,final]=report.bombs;
 assert.ok(ordinary.hits>0&&ordinary.loss>0);
 assert.ok(meiling.hits>0&&meiling.loss>0&&meiling.gunLoss>0,JSON.stringify(meiling));
 // Stage 6's final callback deliberately shields the boss until the
 // post-bomb timer expires. Verify that regular shots then hit again.
 assert.ok(final.shield>0&&final.after===59&&final.restored&&final.gunLoss>0&&final.loss===0,JSON.stringify(final));
 assert.equal(report.clears.length,6);
 assert.deepEqual(errors,[]);
}
