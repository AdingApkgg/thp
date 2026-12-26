import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
// Run using tools/th06nc-launcher-browser.mjs against runtimes/th06nc/std-lab.html.
// Inspect rendered pixels. A nonuniform frame alone can still hide a clamped
// texture over most of the playfield.
export default async ({evaluate,wait,picture,dir,errors})=>{
 await wait('globalThis.stdLabReport?.ready||globalThis.stdLabReport?.error',30000);
 assert.ok(await evaluate('stdLabReport.ready'),await evaluate('stdLabReport.error'));
 const inspect=()=>evaluate(`(()=>{
  const gl=document.querySelector('canvas').getContext('webgl2'),width=864,height=1008,p=new Uint8Array(width*height*4);
  gl.readPixels(531,36,width,height,gl.RGBA,gl.UNSIGNED_BYTE,p);
  const rgb=(x,y)=>4*(y*width+x),distance=(i,j)=>Math.abs(p[i]-p[j])+Math.abs(p[i+1]-p[j+1])+Math.abs(p[i+2]-p[j+2]);
  function compare(x0,y0,x1,y1,dx,dy){
   let count=0,total=0,changed=0;
   for(let y=y0;y<y1;y+=4)for(let x=x0;x<x1;x+=4){
    const d=distance(rgb(x,y),rgb(x+dx,y+dy));total+=d;count++;changed+=Number(d>3);
   }
   return {delta:total/count,changed:changed/count};
  }
  return {frame:stdLabReport.frame,stage:stdLabReport.stage,mode:stdLabReport.spellMode,overlay:stdLabReport.overlayCalls,world:stdLabReport.worldCalls,glError:gl.getError()||stdLabReport.glError,
   waterLeft:compare(32,40,330,680,20,0),waterRight:compare(520,40,818,680,20,0),
   cycleX:compare(10,10,278,998,576,0),cycleY:compare(10,10,850,420,0,576),local:compare(10,10,810,954,36,36)};
 })()`);
 const observations=[];
 for(const id of [2,1,4,3,5,6,7]){
  await evaluate(`document.querySelector('#stage').value='${id}';document.querySelector('#stage').dispatchEvent(new Event('change'));document.querySelector('[data-step="60"]').click()`);
  const stage=await inspect();assert.equal(stage.frame,60);assert.equal(stage.stage,id);assert.equal(stage.glError,0);assert.ok(stage.world>0);
  if(id===2)await picture('stage-2-water');
  await evaluate(`document.querySelector('#spell-start').click();document.querySelector('[data-step="60"]').click();document.querySelector('[data-step="1"]').click()`);
  const spell=await inspect();assert.equal(spell.mode,2);assert.equal(spell.overlay,1);assert.equal(spell.glError,0);assert.equal(spell.world,0);
  if([1,2,4].includes(id))await picture('stage-'+id+'-spell');
  await evaluate(`document.querySelector('#spell-end').click()`);
  const resumed=await inspect();assert.equal(resumed.mode,0);assert.equal(resumed.overlay,0);assert.equal(resumed.glError,0);assert.ok(resumed.world>0);
  observations.push({stage,spell,resumed});console.log(JSON.stringify({id,water:stage.waterLeft,cycleX:spell.cycleX,cycleY:spell.cycleY,local:spell.local}));
  writeFileSync(dir+'/observations.json',JSON.stringify(observations,null,2));
 }
 assert.deepEqual(errors,[]);
 for(const {stage,spell} of observations){
  if(stage.stage===2){assert.ok(stage.waterLeft.changed>.25);assert.ok(stage.waterRight.changed>.25);}
  if([1,2,4].includes(stage.stage)){
   assert.ok(spell.local.delta>2);assert.ok(spell.cycleY.delta<1);
   if(stage.stage!==2)assert.ok(spell.cycleX.delta<1);
  }
 }
 writeFileSync(dir+'/acceptance.json',JSON.stringify({passed:true,observations},null,2));
};
