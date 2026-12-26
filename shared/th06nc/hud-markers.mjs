import {spriteLogicalSize} from './sprite-layout.mjs';

const F=Math.fround;
const rings=[0x120,0x240],enemy=0x360;

// front.anm 33/34 are the two counter-rotating focus layers. 35 is the
// bottom Enemy glow, with four interrupt labels for the remaining life.
export function initializeHudMarkers(state){
 state.rebind(enemy,0x643);
 state.enemyMarkerMode=0;
}

// Priority-12 HUD update 402ac..405c5. Tick on simulation frames so pause,
// replay playback, time stop and render-only redraws keep the same clocks.
export function advanceHudMarkers(state,player,{bossState,bossSlots}){
 const focused=player.v.getUint8(0x785c)!==0;
 const running=Boolean(state.v.getBigUint64(0x218,true));
 if(focused&&!running){
  state.rebind(rings[0],0x641);
  state.rebind(rings[1],0x642);
 }else{
  for(const offset of rings){
   const ring=state.vm(offset);
   if(!focused&&running)ring.interrupt(1);
   ring.tick();
  }
 }
 if(player.state!==1){
  for(const offset of rings)state.bytes.set(player.bytes.subarray(0x7730,0x773c),offset+0xc8);
 }

 const marker=state.vm(enemy),v=marker.v,boss=bossSlots[0]?.v;
 if((bossState.active||state.v.getUint8(0x3ec0))&&boss&&!(boss.getUint8(0xbe)&8)){
  const visible=v.getUint8(0xc4)&1,life=F(bossState.segmentFraction);
  const mode=!visible?4:life<F(.1)?3:life<F(.2)?2:life<F(.3)?1:4;
  if(!visible||mode!==state.enemyMarkerMode){
   v.setUint8(0xc4,v.getUint8(0xc4)|1);
   marker.interrupt(mode);
   state.enemyMarkerMode=mode;
  }
  const x=boss.getFloat32(0xb0,true);
  const distance=Math.min(50,Math.abs(Math.trunc(F(x-player.v.getFloat32(0x7730,true)))));
  v.setUint8(0xef,128+Math.trunc(distance*127/50));
  v.setFloat32(0xc8,F(236+x),true);
  v.setFloat32(0xcc,F(480-F(spriteLogicalSize(marker.boundSprite)[0]*.5)),true);
 }else v.setUint8(0xc4,v.getUint8(0xc4)&~1);
 marker.tick();
}

// The focus layers precede dialogue (3d000). The enemy glow is in HUD
// coordinates, below the gameplay scissor (40b25).
export function drawFocusRings(state,draw,{worldOffset=[0,0]}={}){
 for(const offset of rings){
  const vm=state.vm(offset),v=vm.v;
  if(!(v.getUint8(0xc4)&1))continue;
  const x=v.getFloat32(0xc8,true),y=v.getFloat32(0xcc,true);
  v.setFloat32(0xc8,F(x+F(worldOffset[0])),true);
  v.setFloat32(0xcc,F(y+F(worldOffset[1])),true);
  try{draw(vm,{snap:true,space:'screen',part:'focus-ring',offset});}
  finally{v.setFloat32(0xc8,x,true);v.setFloat32(0xcc,y,true);}
 }
}
export function drawEnemyMarker(state,draw){
 const vm=state.vm(enemy);
 if(vm.v.getUint8(0xc4)&1)draw(vm,{snap:true,space:'screen',part:'enemy-marker',offset:enemy});
}
