// Standalone checks run via tools/th06nc-launcher-browser.mjs with the local
// game.html URL and the runner's disposable profile. These write test saves.
export async function manualGame({send,evaluate,wait,messages}){
 await wait('globalThis.th06ncGame&&["title","error"].includes(th06ncGame.report().phase)');
 const advance=async(frames,mask=0)=>{
  const state=await evaluate('th06ncGame.advance('+frames+','+mask+')');
  if(state.error||state.glError)throw Error((state.error??state.glError)+' '+messages.slice(-3));
  return state;
 };
 const tap=async(mask,frames=90)=>{await advance(1,mask);return advance(frames);};
 const main=async()=>{
  await evaluate('th06ncGame.setManual(true)');
  const state=await advance(360);
  return state.titleState===2?tap(256):state;
 };
 const reload=async()=>{
  const origin=await evaluate('performance.timeOrigin');
  await send('Page.reload',{ignoreCache:true});
  await wait('performance.timeOrigin!=='+origin+'&&globalThis.th06ncGame?.report().phase==="title"');
  return main();
 };
 return {advance,tap,reload,initial:await main()};
}
