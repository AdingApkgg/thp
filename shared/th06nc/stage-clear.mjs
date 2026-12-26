// HUD update 401a0..402ac. Arithmetic before the final score addition is
// signed 32-bit, with truncation to tens after each applicable multiplier.
const stock=x=>x<<24>>24;
function components(e){
 const all=(e.stageIndex|0)>=6;
 return {stage:Math.imul(e.stageIndex,1000),power:(e.playerPower&0xffff)*100,
  graze:Math.imul(e.stageGraze,10),points:e.pointStageCount&0xffff,all,
  player:all?stock(e.lives)*3000000:0,bomb:all?stock(e.bombs)*1000000:0};
}

export function stageClearBonus(e){
 const {stage,power,graze,points,player,bomb}=components(e);
 let total=(Math.imul(stage+power+graze,points)+player+bomb)|0;
 switch(e.difficulty){
  case 0:total=Math.trunc(total/20)*10;break;
  case 2:total=Math.trunc(Math.imul(total,12)/100)*10;break;
  case 3:total=Math.trunc(Math.imul(total,15)/100)*10;break;
  case 4:total=Math.trunc(Math.imul(total,2)/10)*10;break;
 }
 if(e.defaultLives===3||e.defaultLives===4)total=Math.trunc(Math.imul(total,e.defaultLives===3?5:2)/100)*10;
 return total|0;
}

// Message 9 arms one award. Drawing, pausing and repeated HUD updates must
// never award it twice. Message 14 can hide the panel for a later Extra phase.
export function advanceStageClear({v,environment:e}){
 if(v.getInt32(0x958,true)!==1)return;
 const total=stageClearBonus(e);
 v.setInt32(0x95c,total,true);
 e.score=BigInt.asUintN(64,BigInt(e.score??0)+BigInt(total));
 v.setInt32(0x958,2,true);
}

const ranks=['Easy Rank       * 0.5','Normal Rank     * 1.0','Hard Rank       * 1.2','Lunatic Rank    * 1.5','Extra Rank      * 2.0'];
// Native field layout 3cd7c..3cfe5. The displayed Total is the clear bonus.
export function drawStageClear({v,environment:e},ascii){
 if(!v.getInt32(0x958,true))return;
 const {stage,power,graze,points,all,player,bomb}=components(e);
 const row=(text,y,color=0xffffffff)=>ascii({text,position:[278,y,0],color});
 const pad=(n,width)=>String(n).padStart(width);
 row(all?'All Clear!':'Stage Clear',128,0xffffff40);
 row('Stage * 1000 =  '+pad(stage,5),160);
 row('Power *  100 =  '+pad(power,5),176,0xffe0e0ff);
 row('Graze *   10 = '+pad(graze,6),192,0xffd0d0ff);
 row('     * Point Item '+pad(points,3),208,0xffff8080);
 if(all){
  row('Player     = '+pad(player,8),224,0xffffff80);
  row('Bomb       = '+pad(bomb,8),240,0xffffff80);
 }
 let y=all?272:240;
 row(ranks[e.difficulty]??ranks[1],y,0xffff8080);
 if(e.difficulty<4&&!e.practice&&(e.defaultLives===3||e.defaultLives===4)){
  row(e.defaultLives===3?'Player Penalty  * 0.5':'Player Penalty  * 0.2',y+=16,0xffff8080);
 }
 row('Total      = '+pad(v.getInt32(0x95c,true),8),y+16);
}
