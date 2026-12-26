import {createStdCamera} from './std-camera.mjs';
import {spriteLogicalSize} from './sprite-layout.mjs';

// The generic frame contains the outgoing animation. Stage files replace its
// placeholder sprites. Extra's two frames are already in messageProgressAssetPlan.
const frame=index=>({archive:'th06CM.dat',file:'frame_stage'+(index||'')+'.anm',slot:55+index,base:0x77b+index});
export function stageHudAssets(index,previous=0){
 return [frame(0),...(previous?[frame(previous)]:[]),...(index===7?[]:[frame(index)])];
}

// Stage HUD initialization (3e0da..3eb57). Text and music use distinct
// scripts for each stage, but always the same two rows of the text atlas.
export function initializeStageHud(state,{previous=0,stageName,music,localization,publishText,spellRetry=false}){
 const {stageIndex:index,spellPractice}=state.environment;
 const script=index===1?0x72f:0x75f+(index-2)*2;
 const bindText=(offset,id,key)=>{
  const vm=state.rebind(offset,id);
  if(offset===0xa80)vm.v.setUint16(0x108,0x1010,true);
  publishText(vm,{text:localization?.[key]??key,colors:[0xe0ffff,0,0x10101,0x40202]});
 };
 if(!spellPractice)bindText(0x960,script,stageName);
 // 3e757..3e799 hides the scrolling title on a spell retry only. Music
 // playback is independent, as are any later message-driven song changes.
 if(!spellPractice||!spellRetry)bindText(0xa80,script+1,music.titleKey);
 const current=state.rebind(0x480,0x77b+index);
 current.bindSprite(0x77b+index);
 if(spellPractice){
  // 3e799..3e907 centers a static text sprite on the difficulty label.
  const label=state.vm(0xba0),{v}=label,difficulty=state.vm(0x28e0);
  label.bindSprite(0x744);
  v.setUint16(0x108,0xf0f,true);
  v.setUint32(0xc4,0x302,true);
  const key='EXE_SPELL_PRACTICE_TITLE';
  publishText(label,{text:localization?.[key]??key,colors:[0xffffff,0,0x10101,0x40202]});
  v.setFloat32(0xe8,1.02,true);
  v.setFloat32(0xe4,1.02,true);
  v.setFloat32(0xc8,difficulty.v.getFloat32(0xc8,true)+spriteLogicalSize(difficulty.boundSprite)[1]/2,true);
  v.setFloat32(0xcc,40+1/3,true);
  v.setFloat32(0xd0,.49,true);
  state.spellTitleFrame=0;
  v.setUint32(0xec,0xffe8c890,true);
  for(let i=0;i<610;i++)if(current.tick())break;
 }
 state.v.setInt16(0x34,-1,true);
 if(previous){
  state.rebind(0x5a0,0x77b).bindSprite(0x77b+previous);
  // Resume the covered frame from message command 9, even on a cache hit.
  const loading=state.rebind(0,0x648);
  loading.interrupt(1);
  loading.tick();
 }
}

export function advanceStageHud(state){
 for(const offset of [0x960,0xa80,0x480,0x5a0])state.vm(offset).tick();
 if(state.environment.spellPractice){
  // Smooth 150-frame pulse at 40d43..40dd6. Rendering a paused game
  // repeatedly must not advance the animation.
  const frame=state.spellTitleFrame=(state.spellTitleFrame+1)%150;
  const t=Math.min(frame,150-frame)/75;
  state.v.setUint8(0xba0+0xef,Math.trunc(255-127*t*t*(3-2*t)));
 }
 if(state.v.getInt16(0x34,true)>=0&&state.vm(0).tick())state.v.setInt16(0x34,-1,true);
}

export function drawSpellPracticeTitle(state,draw){
 if(state.environment.spellPractice)draw(state.vm(0xba0),{snap:true,space:'screen',part:'spell-practice-title',offset:0xba0});
}

// 5a60 uses cropped text dimensions as world units. The ordinary flat sprite
// path would rescale them by 480/1080 a second time and drop the opening flip.
const titleDistance=createStdCamera({width:856,height:480}).distance;
export function stageTitleQuad(vm,height){
 const {v,boundResource:atlas}=vm;
 const u=v.getInt32(0x10c,true),t=v.getInt32(0x110,true);
 const w=v.getInt32(0x114,true),h=v.getInt32(0x118,true);
 const halfW=w*v.getFloat32(0xe8,true)/2,halfH=h*v.getFloat32(0xe4,true)/2;
 const cx=v.getFloat32(0xc8,true),cy=v.getFloat32(0xcc,true)+Math.abs(halfH);
 const angle=v.getFloat32(0x9c,true),z=v.getFloat32(0xd0,true);
 const quad=new Float32Array(16),scale=height/480;
 for(let i=0;i<4;i++){
  const right=i&1,bottom=i>>1,dy=bottom?halfH:-halfH;
  const k=titleDistance/(titleDistance+z-dy*Math.sin(angle));
  quad.set([(428+(cx-428+(right?halfW:-halfW))*k)*scale,
   (240+(cy-240+dy*Math.cos(angle))*k)*scale,
   (u+right*w)/atlas.width,(t+bottom*h)/atlas.height],4*i);
 }
 return quad;
}

function drawLocal(state,offset,part,draw,[dx,dy]){
 const vm=state.vm(offset),{v}=vm;
 if(!(v.getUint8(0xc4)&1)||!v.getUint8(0xef))return;
 const x=v.getFloat32(0xc8,true),y=v.getFloat32(0xcc,true);
 v.setFloat32(0xc8,x+dx,true);
 v.setFloat32(0xcc,y+dy,true);
 try{draw(vm,{snap:true,space:'screen',part,offset});}
 finally{v.setFloat32(0xc8,x,true);v.setFloat32(0xcc,y,true);}
}

// These quads, including the sliding music credit, are clipped to the field.
export function drawStageHud(state,draw,{worldOffset,ascii}){
 const {stageIndex:index}=state.environment;
 const alpha=state.v.getUint8(0x960+0xef);
 if(alpha&&(state.v.getUint8(0x960+0xc4)&1)){
  drawLocal(state,0x960,'stage-title',draw,worldOffset);
  ascii({text:index<6?'STAGE '+index:index===6?'FINAL STAGE':'EXTRA STAGE',
   position:[index<6?380:360,198,0],color:((alpha<<24)|0xffff40)>>>0});
 }
 drawLocal(state,0xa80,'music-title',draw,worldOffset);
 if(state.v.getInt16(0x34,true)>=0)drawLocal(state,0,'stage-loading',draw,worldOffset);
 if(state.v.getInt32(0x958,true)){
  const e=state.environment;
  ascii({text:index<6?'Stage Clear':'All Clear!',position:[278,128,0],color:0xffffff40});
  for(const [i,[name,value]] of [['Power',e.playerPower],['Graze',e.stageGraze],['Point',e.pointStageCount],['Score',e.score]].entries()){
   ascii({text:name.padEnd(8)+String(value??0).padStart(14),position:[278,160+20*i,0],color:0xffffffff});
  }
 }
}
