import {effectDrawIndependentBytes} from '../../shared/th06nc/effect-compare.mjs';
import {seedStartupRng} from '../../shared/th06nc/startup-rng.mjs';
import {encounteredAllSpells} from '../../shared/th06nc/achievement-checks.mjs';
import {CreditsScene} from '../../shared/th06nc/credits-scene.mjs';
import {creditsTextAsset} from '../../shared/th06nc/credits-state.mjs';
import {readCreditPages} from '../../shared/th06nc/credits-update.mjs';
import {keyboardBindings,keyboardInputMask,composeControllerInput} from '../../shared/th06nc/input-sample.mjs';
import {readBrowserController} from '../../shared/th06nc/browser-controller.mjs';
import {resolveMusicPath} from '../../shared/th06nc/music-path.mjs';
import {controllerIconAssets} from '../../shared/th06nc/title-key-options.mjs';
import {ScoreScene} from '../../shared/th06nc/score-scene.mjs';
import {scoreSecretCodes} from '../../shared/th06nc/score-secret-unlock.mjs';
import {MusicRoomScene} from '../../shared/th06nc/music-room-scene.mjs';
import {musicRoomAssets} from '../../shared/th06nc/music-room-state.mjs';
import {readMusicRoomTable} from '../../shared/th06nc/music-room-table.mjs';
import {bindGameClearFlag,markEndingGameClear} from '../../shared/th06nc/game-clear-flag.mjs';
import {initializeStageRng} from '../../shared/th06nc/stage-rng.mjs';
import {practiceStartingPower,PracticeResultScene} from '../../shared/th06nc/practice-gameplay.mjs';
import {gameplayStartSettings,initialGameplayRank,gameplayPlayerBounds} from '../../shared/th06nc/gameplay-start-settings.mjs';
import {prepareGameplayResult} from '../../shared/th06nc/gameplay-result-handoff.mjs';
import {EndingScene} from '../../shared/th06nc/ending-scene.mjs';
import {endingStaffAssets} from '../../shared/th06nc/ending-init.mjs';
import {advanceClearedProgress} from '../../shared/th06nc/cleared-progress.mjs';
import {clearedUnlocks} from '../../shared/th06nc/cleared-unlocks.mjs';
import {formatReplayDate} from '../../shared/th06nc/replay-date.mjs';
import {loadResultReplayHeaders,initializeResultReplayList} from '../../shared/th06nc/result-replay-list-init.mjs';
import {GameSave} from './game-save.mjs';
import {ReplayRecorder} from '../../shared/th06nc/replay-recorder.mjs';
import {assembleRecordedReplay} from '../../shared/th06nc/replay-assemble.mjs';
import {ReplayPlayback} from '../../shared/th06nc/replay-playback.mjs';
import {initializeReplayIndicator} from '../../shared/th06nc/replay-indicator.mjs';
import {runReplayFrame} from '../../shared/th06nc/replay-frame.mjs';
import {decodeReplayFile} from '../../shared/th06nc/replay-file.mjs';
import {titleReplayResources} from '../../shared/th06nc/title-replay-layout.mjs';
import {titleReplayBackgroundAsset} from '../../shared/th06nc/title-replay-background.mjs';
import {asciiFontAssets} from '../../shared/th06nc/ascii-layout.mjs';
import {RuntimeSpeed} from '../../shared/th06nc/runtime-speed.mjs';
import {ResultNameScene} from '../../shared/th06nc/result-name-scene.mjs';
import {resultAssets,resultTextAsset} from '../../shared/th06nc/result-state.mjs';
import {GameOverMenu} from '../../shared/th06nc/game-over-menu.mjs';
import {PauseMenu,pauseAsset} from '../../shared/th06nc/pause-menu.mjs';
import {NativeFade} from '../../shared/th06nc/fade.mjs';
import {bindHudPopup,advanceHudNotifications} from '../../shared/th06nc/hud-notifications.mjs';
import {initializeSpellNameHud,publishSpellName,advanceSpellName,finishSpellName} from '../../shared/th06nc/hud-spell-name.mjs';
import {initializeHudMarkers,advanceHudMarkers} from '../../shared/th06nc/hud-markers.mjs';
import {initializeEnemyLifeHud,advanceHudFront} from '../../shared/th06nc/hud-enemy-life.mjs';
import {initializeHudPower} from '../../shared/th06nc/hud-power.mjs';
import {advanceScore} from '../../shared/th06nc/score-update.mjs';
import {initializeHudDifficulty,initializeHudModeLabel} from '../../shared/th06nc/hud-labels.mjs';
import {initializeHudFront} from '../../shared/th06nc/hud-stock.mjs';
import {hudFrameAsset,initializeHudBackground,advanceHudBackground} from '../../shared/th06nc/hud-background.mjs';
import {MessageState} from '../../shared/th06nc/message-state.mjs';
import {hudFrontAsset,initializeBombNameHud,publishBombName,finishBombName,advanceBombName} from '../../shared/th06nc/hud-bomb-name.mjs';
import {GameAssets} from './game-assets.mjs';
import {GameRenderer} from './game-renderer.mjs';
import {GameAudio} from './game-audio.mjs';
import {queueSound} from '../../shared/th06nc/sound-queue.mjs';
import {createMusicState,stopMessageMusic} from '../../shared/th06nc/music-state.mjs';
import {advanceMusicFade} from '../../shared/th06nc/music-update.mjs';
import {TitleScene} from '../../shared/th06nc/title-scene.mjs';
import {titleResources} from '../../shared/th06nc/title-layout.mjs';
import {selectionResources} from '../../shared/th06nc/title-selection-layout.mjs';
import {FontTextureGl} from '../../shared/th06nc/font-texture-gl.mjs';
import {publishAnmText} from '../../shared/th06nc/font-publish.mjs';
import {AnmBank} from '../../shared/th06nc/anm-bank.mjs';
import {StageWorld} from '../../shared/th06nc/stage-world.mjs';
import {PlayerState} from '../../shared/th06nc/player-state.mjs';
import {NativeRng} from '../../shared/th06nc/rng.mjs';
import {readEcl} from '../../shared/th06nc/ecl.mjs';
import {readStd} from '../../shared/th06nc/std.mjs';
import {stageHudAssets,initializeStageHud,advanceStageHud} from '../../shared/th06nc/hud-stage.mjs';
import {readMessage} from '../../shared/th06nc/message.mjs';
import {readSpellPracticeTable} from '../../shared/th06nc/spell-practice-table.mjs';
import {spellMenuAsset} from '../../shared/th06nc/spell-practice-layout.mjs';
import {spellInfoTextAsset} from '../../shared/th06nc/spell-practice-info-text.mjs';
import {initializeSpellPracticeRun,advanceSpellPracticeRun} from '../../shared/th06nc/spell-practice-run.mjs';
import {prepareSpellPracticeReturn} from '../../shared/th06nc/spell-practice-return.mjs';
import {SpellPracticeResultMenu} from '../../shared/th06nc/spell-practice-result-menu.mjs';
import {stageAssetPlan} from '../../shared/th06nc/stage-layout.mjs';
import {commonProjectileAssetPlan,stageEffectAssetPlan} from '../../shared/th06nc/common-layout.mjs';
import {stdAssetPlan} from '../../shared/th06nc/std-state.mjs';
import {playerAssetPlan} from '../../shared/th06nc/player-init.mjs';
import {messageAssetPlan} from '../../shared/th06nc/message-layout.mjs';
import {applyMessageProgress,messageProgressAssetPlan} from '../../shared/th06nc/message-progress.mjs';
import {scorePopupAssetPlan} from '../../shared/th06nc/score-popup-draw.mjs';

const canvas=document.querySelector('canvas'),panel=document.querySelector('#panel'),heading=document.querySelector('#heading'),note=document.querySelector('#note'),action=document.querySelector('#action'),hud=document.querySelector('#hud'),held=new Set(),keys=new Set([...keyboardBindings.map(([code])=>code),...scoreSecretCodes,'ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyZ','KeyX','Enter','Escape','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyR']);
let lastPracticeStage=0,lastSpellStage=0,resultTransition=null,spellTable=[],spellResult=null,spellReplayBank=null,spellResultPrevious=0,spellRunFade=null;
let musicRoom=null,scoreScene=null,creditsScene=null;
let ending=null,endingFrames=0,endingTextLines=0,endingLastText=null;
let pause=null,pausePrevious=0,gameOver=null,gameOverPrevious=0,result=null,lastResultName='',recorder=null,recordingPrevious=0,pendingReplaySave=null,pendingReplayFile=null,playback=null,playbackDecoded=null;
let phase='loading',title,stage,profile,environment,frame=0,error=null,manual=false,pending=null,endingRequest=null,recordingDrawFrames=[],recordingDrawSchedule=[];
const gl=canvas.getContext('webgl2',{alpha:false,preserveDrawingBuffer:true});
if(!gl)throw Error('WebGL2 unavailable');
const painter=new FontTextureGl(gl),assets=new GameAssets(gl,painter),renderer=new GameRenderer(gl,assets),titleAnimations=new Map();
const saves=new GameSave(),sessionRng=new NativeRng();let startupSeed=null;
const audio=new GameAudio(),musicState=createMusicState(),runtimeSpeed=new RuntimeSpeed();let manualClock=0;
function show(titleText,description,buttonText=null,handler=null){panel.hidden=false;heading.textContent=titleText;note.textContent=description;action.hidden=!buttonText;action.textContent=buttonText??'';action.onclick=handler;}
function fail(reason){error=String(reason.stack??reason);phase='error';show('运行中断','可返回标题重新开始。','返回标题',returnToTitle);console.error(reason);}
const achievementServices={awardAchievement:key=>saves.achievements.award(key),commitAchievements:()=>{saves.achievements.commit().catch(()=>{});}};
function awardAndCommit(key){achievementServices.awardAchievement(key);achievementServices.commitAchievements();}
function configuredMusic(file){return resolveMusicPath(file,saves.configBytes[20]);}
function musicVolume(){if(audio.music&&!musicState.fading){if(saves.configBytes[18]===0)audio.music.gain.gain.value=0;else audio.musicVolume(7300+saves.configBytes[18]*300);}}
function playMusic(file,state,{ownerState=0}={}){saves.markMusic(file,{ownerState,replayPlayback:Boolean(environment?.replayPlayback)});file=configuredMusic(file);const handle=audio.playMusic(file,state);musicVolume();return handle;}
function paintMenuText(vm,request){return publishAnmText(vm,{...request,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)});}
const displayStatus={requestedFlag:true,mode:1,fullscreenError:null};
async function applyBrowserDisplay(mode,{fullscreen=true}={}){
 displayStatus.mode=mode;const size=saves.environmentConfig[5+mode],width=[1920,3840,2560,1920,1280][size]??1920,main=canvas.closest('main');main.style.maxWidth=mode===1?'100vw':width+'px';
 if(fullscreen){try{if(mode===0&&document.fullscreenElement)await document.exitFullscreen();else if(mode!==0&&!document.fullscreenElement)await main.requestFullscreen({navigationUI:'hide'});displayStatus.fullscreenError=null;}catch(reason){displayStatus.fullscreenError=String(reason.message);}}
}
const controllerButtonState={previous:12},controllerIconState={kind:-1};
function controllerSample(){const pad=[...(navigator.getGamepads?.()??[])].find(p=>p?.connected&&p.mapping==='standard');return {pad,...readBrowserController(pad)};}
function optionsServices(){return {config:saves.configBytes,runtimeKeys:saves.runtimeKeys,environmentConfig:saves.environmentConfig,buttonState:controllerButtonState,iconState:controllerIconState,buttons:()=>controllerSample().buttons,deviceKind:()=>{const id=controllerSample().pad?.id??'';return /playstation|dualsense|dualshock|054c/i.test(id)?1:/nintendo|switch|057e/i.test(id)?2:0;}};}
async function applyOptionsEffects(effects){
 const external=effects.filter(e=>['restartTitleMusic','applyMusicVolume','resetSound','saveConfig','saveEnvironmentConfig','setDisplayFlag','applyDisplayMode'].includes(e.kind));if(!external.length)return;
 const blocking=external.some(e=>['restartTitleMusic','saveConfig','saveEnvironmentConfig'].includes(e.kind));if(blocking){phase='loading';show('应用设置','正在应用设置…');}
 for(const effect of external){
  if(effect.kind==='applyMusicVolume')musicVolume();
  else if(effect.kind==='resetSound')audio.stopSounds();
  else if(effect.kind==='restartTitleMusic'){await audio.prepareMusic([configuredMusic('data/bgm/th06_01.opus')],path=>assets.load(path));audio.stopMusic();playMusic('data/bgm/th06_01.opus',musicState);}
  else if(effect.kind==='saveConfig')await saves.writeConfiguration('game');
  else if(effect.kind==='saveEnvironmentConfig')await saves.writeConfiguration('environment');
  else if(effect.kind==='setDisplayFlag')displayStatus.requestedFlag=effect.enabled;
  else if(effect.kind==='applyDisplayMode')await applyBrowserDisplay(effect.mode);
 }
 if(blocking){phase='title';panel.hidden=true;render();}
}
function spellMenuServices(){return {table:spellTable,records:saves.stats.spellRecords,environment:{configuredSpellStage:lastSpellStage,spellPracticeIndex:0,character:0,shot:0},localization:assets.localization,publishText:paintMenuText};}
function returnToSpellSelection(){lastSpellStage=environment.stageIndex-1;environment.resumeSpell=true;returnToTitle();}
function commitSpellScores(destination){
 phase='score-saving';show('保存成绩','正在保存成绩…');pending=saves.writeScores(lastResultName,environment.rng).then(()=>{if(destination==='retry')startGame(profile,null,{spellRetry:true});else if(destination==='select')returnToSpellSelection();else returnToTitle();}).catch(reason=>{phase='score-save-error';show('成绩保存失败',String(reason.message),'重试',()=>commitSpellScores(destination));});
}
function openSpellReplayResult(){
 if(result||!spellReplayBank)return false;
 const replayServices={recordingAvailable:Boolean(recorder?.header),recordHeader:recorder?.header??null,readHeader:path=>saves.readReplayHeader(path),localDate:localReplayDate,writeReplay:request=>{const bytes=assembleRecordedReplay(recorder,{environment,name:request.name,date:localReplayDate(),preserveRecording:request.standalone});pendingReplayFile={path:request.path,bytes};pendingReplaySave=saves.writeReplay(request.path,bytes);}};
 result=new ResultNameScene(spellReplayBank,{achievement:awardAndCommit,standalone:true,environment,tables:saves.score.tables,replayServices,localization:assets.localization,previousName:lastResultName,fade:spellResult.fade,publishText:paintMenuText,saveName:bytes=>{lastResultName=String.fromCharCode(...bytes.subarray(0,8));saves.writeName(lastResultName).catch(()=>{});}});
 initializeResultReplayList(result.state,{...replayServices,soundSlots:result.sounds});return true;
}
async function openSpellResult(event){
 phase='loading';show('读取结果','正在读取游戏资源…');spellReplayBank=new AnmBank();const refs=[...resultAssets,resultTextAsset,...asciiFontAssets];await Promise.all(refs.map(ref=>assets.animation(ref)));for(const ref of refs)assets.bind(spellReplayBank,ref);
 if(recorder?.header)recorder.finish();Object.assign(environment,{timingNumerator:runtimeSpeed.numerator,timingDenominator:runtimeSpeed.denominator,displayScore:environment.score,spellResultVisible:true,gameOverRequested:false});gameOver=null;pause=null;
 spellResult=new SpellPracticeResultMenu(stage.enemies.pool.anmBank,{captured:event.captured,environment,fade:spellRunFade,soundSlots:stage.enemies.services.soundSlots,localization:assets.localization,publishText:paintMenuText,replayServices:{recordingAvailable:Boolean(recorder?.header)},resultServices:{present:()=>Boolean(result),open:openSpellReplayResult}});
 spellResultPrevious=lastPhysicalMask;phase='spell-result';panel.hidden=true;render();
}
function returnToTitle({coldStartup=false}={}){
 const rememberedCharacter=title?.state.configuredCharacter??0,rememberedShot=title?.state.configuredShot??0;
 lastPracticeStage=title?.state.configuredPracticeStage??lastPracticeStage;
controllerIconState.kind=-1;creditsScene=null;musicRoom=null;scoreScene=null;const spellContext=environment?.spellPractice?{id:environment.spellPracticeIndex,character:environment.character,shot:environment.shot}:null,spellReturn=spellContext?prepareSpellPracticeReturn(environment,{table:spellTable,records:saves.stats.spellRecords}):null;spellResult=null;spellReplayBank=null;spellRunFade=null;resultTransition=null;ending=null;saves.enterTitle();recorder=null;playback=null;playbackDecoded=null;result=null;gameOver=null;pause=null;held.clear();error=null;endingRequest=null;stage=null;frame=0;audio.stopSounds();playMusic('data/bgm/th06_01.opus',musicState);title=new TitleScene(titleAnimations,{coldStartup,configuredCharacter:rememberedCharacter,configuredShot:rememberedShot,...clearedUnlocks(saves.stats.cleared),soundDisabled:false,musicState,optionsServices:optionsServices(),cleared:saves.stats.cleared,practiceScores:saves.stats.optionalRecords,configuredPracticeStage:lastPracticeStage,spellServices:spellMenuServices(),replayServices:{spellRecords:spellTable,records:()=>saves.report().replays.sort((a,b)=>a.path.localeCompare(b.path)).map(r=>({path:r.path,label:'No.'+r.path.slice(-6,-4),header:saves.readReplayHeader(r.path)})),readReplay:path=>decodeReplayFile(saves.replayFile(path))}});if(spellReturn?.resumeSpell){Object.assign(title.state,{state:27,frame:50,pulse:0,spell:1,practice:0,backgroundEnabled:false,configuredCharacter:spellContext.character,configuredShot:spellContext.shot,...spellReturn});Object.assign(title.spellServices.environment,{spellPracticeIndex:spellContext.id,character:spellContext.character,shot:spellContext.shot});title.tick(0);}phase='title';panel.hidden=true;hud.hidden=true;render();}
function returnToReplaySelection(){const spellPlayback=Boolean(environment.spellPractice);playback=null;recorder=null;pause=null;gameOver=null;stage=null;held.clear();Object.assign(title.state,{state:spellPlayback?18:20,frame:0,pulse:0,selection:spellPlayback?title.state.selection:profile.stage-1});title.handoff=null;title.fade.requestIn(0,30);audio.stopSounds();playMusic('data/bgm/th06_01.opus',musicState);phase='title';panel.hidden=true;render();}
const physicalInputState={focusClock:0,secretMask:0};let lastPhysicalMask=0;
function sample(){const {connected,packet}=controllerSample();return composeControllerInput(keyboardInputMask(held),packet,{connected,config:saves.configBytes,state:physicalInputState,gameState:['game','paused','game-over','spell-result'].includes(phase)?2:environment?.gameState??1,paused:phase==='paused',gameOver:phase==='game-over',spellResultVisible:Boolean(spellResult?.active)});}

async function quitGame(){
 phase='exiting';await saves.achievements.commit();audio.stopSounds();audio.stopMusic();Object.assign(musicState,{handle:-1,playing:false,fading:false});await saves.writeConfiguration('game');await saves.writeConfiguration('environment');phase='exited';held.clear();show('已退出游戏','','返回标题',returnToTitle);hud.hidden=true;render();
}
async function openCredits(){
 phase='loading';show('读取制作名单','正在读取游戏资源…');const bank=new AnmBank(),refs=[creditsTextAsset,...asciiFontAssets];await Promise.all(refs.map(ref=>assets.animation(ref)));for(const ref of refs)assets.bind(bank,ref);await assets.prepareCreditsFonts();await assets.texture('credit');const pages=readCreditPages(await assets.load('./artifacts/scripts/th06TL.dat/credit.json'));stage=null;environment={musicState,gameState:11,replayPlayback:false};painter.clearTargets();creditsScene=new CreditsScene(bank,{pages,publishText:paintMenuText,fade:title.fade});phase='credits';panel.hidden=true;hud.hidden=true;render();
}
async function openScore(){
 phase='loading';show('读取成绩','正在读取游戏资源…');const bank=new AnmBank(),refs=[...resultAssets,resultTextAsset,...asciiFontAssets];await Promise.all(refs.map(ref=>assets.animation(ref)));for(const ref of refs)assets.bind(bank,ref);
 stage=null;environment={musicState,gameState:6,replayPlayback:false};saves.enterResult(0,environment);painter.clearTargets();scoreScene=new ScoreScene(bank,{tables:saves.score.tables,spellRecords:saves.stats.spellRecords,spellTable,cleared:saves.stats.cleared,localization:assets.localization,publishText:paintMenuText,fade:title.fade});phase='score-menu';panel.hidden=true;hud.hidden=true;render();
}
async function openMusicRoom(){
 phase='loading';show('读取音乐室','正在读取游戏资源…');const bank=new AnmBank(),refs=[...musicRoomAssets,spellInfoTextAsset,...asciiFontAssets];await Promise.all(refs.map(ref=>assets.animation(ref)));for(const ref of refs)assets.bind(bank,ref);
 const records=readMusicRoomTable(await assets.load('./artifacts/scripts/th06MD.dat/musiccmt.txt')).records;await audio.prepareMusic(records.map(row=>configuredMusic(row.file)),path=>assets.load(path));stage=null;environment={musicState,gameState:9,replayPlayback:false};painter.clearTargets();const unlockedMask=new DataView(saves.stats.music.buffer,saves.stats.music.byteOffset,16).getUint32(12,true);
 musicRoom=new MusicRoomScene(bank,{records,unlockedMask,localization:assets.localization,publishText:paintMenuText,playMusic:file=>playMusic(file,musicState,{ownerState:9}),fade:title.fade,environment});for(const request of musicRoom.achievementRequests){if(request.kind==='award')achievementServices.awardAchievement(request.key);else if(request.kind==='commit')achievementServices.commitAchievements();}phase='music-room';panel.hidden=true;hud.hidden=true;render();
}
async function openStage(index,previous=0,{spellRetry=false}={}){
 phase='loading';if(previous)panel.hidden=true;else show('读取关卡','正在读取游戏资源…');const bank=new AnmBank(),plan=stageAssetPlan(index),refs=[pauseAsset,hudFrameAsset,hudFrontAsset,...plan.enemyAnimations,...commonProjectileAssetPlan(),stageEffectAssetPlan(index),stdAssetPlan(index),playerAssetPlan(profile.character),...messageAssetPlan(index,profile.character),...stageHudAssets(index,previous),...messageProgressAssetPlan(index),...asciiFontAssets],dynamic=index===6?[{archive:'th06ST.dat',file:'eff06.anm',slot:11,base:0x2d3}]:index===7?[{archive:'th06ST.dat',file:'eff07.anm',slot:11,base:0x2d3},{archive:'th06ST.dat',file:'face12c.anm',slot:18,base:0x4c6}]:[];
 await Promise.all([...refs,...dynamic].map(ref=>assets.animation(ref)));for(const ref of refs)assets.bind(bank,ref);const [ecl,std,msg]=await Promise.all([assets.load(`./artifacts/scripts/th06ST.dat/ecldata${index}.ecl`),assets.load(`./artifacts/scripts/th06ST.dat/stage${index}.std`),assets.load(`./artifacts/scripts/th06ST.dat/msg${index}.dat`)]);
 const stdProgram=readStd(std),{musicTracks}=stdProgram;await audio.prepareMusic(musicTracks.map(track=>configuredMusic(track.file)),path=>assets.load(path));
 Object.assign(environment,{stageIndex:index,stageGraze:0,pointStageCount:0,messageField36b0:-1,messageField3b50:0,messageTaskSuspended:false,gameOverRequested:false,suppressSpawn:false,spellCounter:0,spellActive:false,spellBombFlag:false,spellFinished:false,enemyDeathCount:0,itemDropIndex:0,aimTarget:[0,-1000,0]});delete environment.gameState;
 initializeStageRng(environment);
 if(environment.practice)environment.playerPower=practiceStartingPower(index,environment.playerPower);
 if(environment.spellPractice){initializeSpellPracticeRun(environment);environment.scoreExtendsDisabled=true;const row=spellTable.find(r=>r.id===environment.spellPracticeIndex);if(row&&!row.midboss&&index>=6){const ref=dynamic.find(r=>r.file==='eff0'+index+'.anm');if(ref)assets.bind(bank,ref);}}
 if(recorder){if(recorder.header)recorder.finish();if(recorder.initializeStage(environment)!==0)throw Error('TH06nc replay: stage recording initialization failed');recordingPrevious=0;}
 if(playback)environment.rank=initialGameplayRank(environment.difficulty);
 if(playback&&playback.initializeStage(environment)!==0)throw Error('TH06nc replay: selected stage is not recorded');
 painter.clearTargets();const previousSpells=stage?.environment===environment?stage.enemies.spellState:null,player=new PlayerState({anmBank:bank,environment}),message=new MessageState(readMessage(msg),{anmBank:bank,environment,storage:new Uint8Array(0x4228)});initializeBombNameHud(message);initializeHudBackground(message);initializeHudFront(message);initializeHudDifficulty(message,environment.difficulty);initializeHudModeLabel(message,environment.lifeProtection);initializeHudPower(message);initializeEnemyLifeHud(message);initializeHudMarkers(message);initializeSpellNameHud(message);
 const music=musicTracks[environment.spellPractice&&!spellTable.find(r=>r.id===environment.spellPracticeIndex)?.midboss?1:0];
 initializeStageHud(message,{previous,spellRetry,stageName:stdProgram.stageName,music,localization:assets.localization,publishText:paintMenuText});
 stage=new StageWorld(readEcl(ecl),{...achievementServices,anmBank:bank,environment,player,spellPracticeTable:spellTable,stdProgram,messageProgram:message.program,messageState:message,advanceHud:()=>{advanceHudBackground(message);advanceStageHud(message);advanceHudFront(message,stage.enemies.bossState);advanceBombName(message);advanceSpellName(message);advanceHudNotifications(message);advanceHudMarkers(message,player,stage.enemies);},publishSpellIntro:request=>publishSpellName(message,request,{localization:assets.localization,publishText:request=>publishAnmText(message.vm(request.offset),{...request,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)})}),publishBombName:request=>publishBombName(message,request,{soundSlots:stage.enemies.services.soundSlots,localization:assets.localization,publishText:request=>publishAnmText(message.vm(request.offset),{...request,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)})}),finishBombName:()=>finishBombName(message),musicTracks,playMusic:request=>playMusic(request.file,musicState),stopMusic:()=>audio.stopMusic(),releaseMusic:()=>{},localization:assets.localization,sin:Math.sin,cos:Math.cos,atan2:Math.atan2,playerBounds:gameplayPlayerBounds,loadMessageAnm:ref=>assets.bind(bank,ref),publishMessageText:request=>publishAnmText(stage.message.vm(request.offset),{...request,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)})});
 bindHudPopup(message,stage.enemies.bossState,'bonusPopup',0x6c0);bindHudPopup(message,environment,'powerPopup',0x6dc);bindHudPopup(message,stage.enemies.spellState,'bonusPopup',0x6f8);
 Object.defineProperty(stage.enemies.spellState,'hudCancelPending',{enumerable:true,configurable:true,get:()=>message.v.getUint16(0x8c2,true),set:value=>message.v.setUint16(0x8c2,value,true)});
 stage.enemies.spellState.records=saves.stats.spellRecords;
 stage.enemies.spellState.onRecordChanged=id=>saves.checkpointSpell(id);
 if(encounteredAllSpells(saves.stats.spellRecords))awardAndCommit('Achievement23');if(previousSpells){stage.enemies.spellState.captures=previousSpells.captures;stage.enemies.spellState.extraCaptures=previousSpells.extraCaptures;}
 if(playback)initializeReplayIndicator(playback,{anmBank:bank,localization:assets.localization,publishText:(vm,r)=>publishAnmText(vm,{...r,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)})});result=null;gameOver=null;pause=null;playMusic(music.file,musicState);renderer.bindStage(stage);frame=0;phase='game';panel.hidden=true;hud.hidden=true;render();
}
async function openResult(event,entryFade=null){
 phase='loading';show('读取成绩','正在读取游戏资源…');const bank=new AnmBank(),refs=[...resultAssets,resultTextAsset,...asciiFontAssets];await Promise.all(refs.map(ref=>assets.animation(ref)));for(const ref of refs)assets.bind(bank,ref);
 Object.assign(environment,{messageClock:stage.enemies.timeline.messageClock,captures:stage.enemies.spellState.captures,timingNumerator:runtimeSpeed.numerator,timingDenominator:runtimeSpeed.denominator});painter.clearTargets();if(environment.practice){result=new PracticeResultScene(bank,{fade:entryFade??gameOver.fade});saves.enterResult(17,environment);phase='practice-result';panel.hidden=true;tick(0);render();return;}result=new ResultNameScene(bank,{achievement:awardAndCommit,environment,tables:saves.score.tables,replayServices:{recordingAvailable:Boolean(recorder?.header),recordHeader:recorder?.header??null,readHeader:path=>saves.readReplayHeader(path),writeReplay:request=>{const bytes=assembleRecordedReplay(recorder,{environment,name:request.name,date:localReplayDate(),preserveRecording:request.standalone});pendingReplayFile={path:request.path,bytes};pendingReplaySave=saves.writeReplay(request.path,bytes);},localDate:localReplayDate},localization:assets.localization,previousName:lastResultName,fade:entryFade??gameOver.fade,publishText:(vm,request)=>publishAnmText(vm,{...request,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)}),saveName:bytes=>{lastResultName=String.fromCharCode(...bytes.subarray(0,8));saves.writeName(lastResultName).catch(()=>{});}});if(event.dirty||event.fromEnding)result.state.bytes[0x9e99]=1;saves.enterResult(result.state.v.getInt32(0x9e94,true),environment);phase='score-entry';panel.hidden=true;tick(0);render();
}
async function openEnding(){
 markEndingGameClear(environment);phase='loading';show('读取结尾','正在读取游戏资源…');const bank=new AnmBank(),refs=[...endingStaffAssets,resultTextAsset];await Promise.all(refs.map(ref=>assets.animation(ref)));for(const ref of refs)assets.bind(bank,ref);await assets.prepareEndingFonts();const names=['end00.end','end00b.end','end01.end','end10.end','end10b.end','end11.end','staff00.end'],scripts=new Map(await Promise.all(names.map(async name=>[name,await assets.load('./artifacts/scripts/th06ED.dat/'+name)])));if(recorder?.header)recorder.finish();audio.stopSounds();painter.clearTargets();endingTextLines=0;endingLastText=null;endingFrames=0;
 ending=new EndingScene(bank,{...achievementServices,scripts,environment,cleared:saves.stats.cleared,localization:assets.localization,publishText:(vm,request)=>{endingTextLines++;endingLastText=request.text;publishAnmText(vm,{...request,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)});},loadBackground:path=>{const name=path.split('/').at(-1).replace(/\.png$/,'');if(!assets.textures.has(name))return -1;ending.backgroundName=name;return 0;},playMusic:path=>playMusic(path,musicState),fadeMusic:frames=>Object.assign(musicState,{fading:true,fadeStart:Math.trunc(frames*60),fadeFrame:Math.trunc(frames*60)})});if(ending.initialized!==0)throw Error('TH06nc ending: script load failed');
 saves.checkpointClear(environment.character,environment.shot);
 await assets.prepareEndingTextures([scripts.get(ending.scriptName),scripts.get('staff00.end')]);const music=new Set();for(const raw of [scripts.get(ending.scriptName),scripts.get('staff00.end')])for(const match of new TextDecoder().decode(raw).matchAll(/(?:^|\n)@m([^\0]+)\0/g))music.add(match[1]);await audio.prepareMusic([...music].map(configuredMusic),path=>assets.load(path));environment.gameState=undefined;pause=null;gameOver=null;phase='ending';panel.hidden=true;hud.hidden=true;render();
}
function advanceGameplayResult(){
 return prepareGameplayResult(resultTransition,environment,{detachGameplay:()=>{phase='loading';},registerResult:plan=>{pending=openResult({kind:'scoreEntry',dirty:plan.dirty},resultTransition).catch(fail);return 0;}});
}
function requestGameplayResult(){resultTransition=new NativeFade();phase='game-result-transition';advanceGameplayResult();}
function localReplayDate(){const date=new Date();return formatReplayDate({year:date.getFullYear(),month:date.getMonth()+1,day:date.getDate()});}
function awaitReplaySave(){phase='replay-saving';show('保存录像','正在保存本次录像…');pending=pendingReplaySave.then(()=>{pendingReplaySave=null;pendingReplayFile=null;if(result?.state.v.getInt32(0x9e94,true)===12)loadResultReplayHeaders(result.state,{readHeader:path=>saves.readReplayHeader(path)});if(result?.replayServices)result.replayServices.recordingAvailable=Boolean(recorder?.stages[recorder.stageIndex-1]);phase='replay-selection';panel.hidden=true;}).catch(reason=>{pendingReplaySave=null;phase='replay-save-error';show('录像保存失败',String(reason.message),'重试',()=>{pendingReplaySave=saves.writeReplay(pendingReplayFile.path,pendingReplayFile.bytes);awaitReplaySave();});});}
function commitResultScores(){phase='score-saving';show('保存成绩','正在保存成绩…');pending=saves.writeScores(lastResultName,environment.rng).then(()=>returnToTitle()).catch(reason=>{phase='score-save-error';show('成绩保存失败',String(reason.message),'重试',commitResultScores);});}
function startGame(selection,decoded=null,{spellRetry=false}={}){
 resultTransition=null;recordingDrawFrames=[];recordingDrawSchedule=[];
 saves.stats.loadRun(saves.score.file.records,sessionRng);profile=selection;if(selection.practice)lastPracticeStage=selection.stage-1;runtimeSpeed.reset();
 if(![0,1].includes(selection.mode)){phase='unsupported';show('模式尚未接入','当前入口先接通普通流程；所选模式将继续移植。','返回标题',returnToTitle);return;}
 spellResult=null;spellReplayBank=null;spellRunFade=new NativeFade();const settings=gameplayStartSettings({mode:selection.mode,practice:selection.practice,difficulty:selection.difficulty,lives:saves.configBytes[16],bombs:saves.configBytes[17]});if(selection.spellPractice)Object.assign(settings,{spellPractice:true,spellPracticeIndex:selection.spellPracticeIndex,lifeProtection:false,practice:0,scoreExtendsDisabled:true});playbackDecoded=decoded;playback=decoded?new ReplayPlayback(decoded):null;recorder=decoded?null:new ReplayRecorder();environment={...settings,...selection.spellLaunch,musicState,difficulty:selection.difficulty,character:selection.character,shot:selection.shot,configuredMode:selection.mode,rng:sessionRng,atan2:Math.atan2,score:0n,displayScore:0n,scoreDisplayStep:0n,highScore:selection.practice?new DataView(saves.stats.bytes.buffer).getBigUint64((((selection.character*2+selection.shot)*6+selection.stage-1)*4+selection.difficulty)*24+12,true):saves.score.highScore(Number(settings.lifeProtection),selection.difficulty,selection.character*2+selection.shot),lives:settings.defaultLives,bombs:settings.defaultBombs,continuesUsed:0,deathCount:0,powerItemChain:1,replay:Boolean(decoded),replayPlayback:Boolean(decoded),rank:initialGameplayRank(selection.difficulty),totalGraze:0,inputFlags:0};bindGameClearFlag(environment);pending=openStage(selection.stage,0,{spellRetry}).catch(fail);
}
function enterPause(){
 if(phase!=='game')return;if(!pause)pause=new PauseMenu(stage.enemies.pool.anmBank,{environment,fade:new NativeFade(),soundSlots:stage.enemies.services.soundSlots,localization:assets.localization,publishText:(vm,request)=>publishAnmText(vm,{...request,language:'zh-CN',fonts:painter.atlases,paint:plan=>painter.paint(plan)})});
 audio.pauseMusic(musicState);pause.musicHandle=musicState.handle;pause.musicPaused=Boolean(audio.music?.paused);
 // Esc enters the menu without immediately dismissing it. Let a simultaneous R
 // reach the restart command even if the two keys arrive in one sampling frame.
 pause.active=true;pausePrevious=lastPhysicalMask&~0x4000;phase='paused';panel.hidden=true;
}
function enterGameOver(){
 if(!gameOver)gameOver=new GameOverMenu(stage.enemies.pool.anmBank,{environment,fade:new NativeFade(),soundSlots:stage.enemies.services.soundSlots});gameOver.active=true;gameOverPrevious=lastPhysicalMask;phase='game-over';panel.hidden=true;
}
function tick(mask=sample()){
 if(phase==='exited'||phase==='exiting')return;
 const previous=lastPhysicalMask;lastPhysicalMask=mask;if(phase==='game'&&(mask&1024)&&!(previous&1024))enterPause();
 if(playback&&phase==='game'){const current=playback,sounds=stage.enemies.services.soundSlots;runReplayFrame(current,{fastForward:Boolean(mask&8),update:()=>tickOnce(mask),active:()=>playback===current&&phase==='game',message:()=>stage?.message.v,consumeSounds:()=>audio.consume(sounds)});}else tickOnce(mask);
}
function tickOnce(mask){
 audio.volume=saves.configBytes[19];
 if(phase!=='paused')advanceMusicFade(musicState,{volume:saves.configBytes[18],setVolume:request=>audio.musicVolume(request.value),muteMusic:()=>{if(audio.music)audio.music.gain.gain.value=0;},stopMusic:()=>audio.stopMusic(),releaseMusic:()=>{}});
 if(phase==='credits'){if(creditsScene.tick(mask)===0)returnToTitle();audio.consume(creditsScene?.sounds??[-1,-1,-1]);return;}
 if(phase==='score-menu'){let keyboardMask=0;scoreSecretCodes.forEach((key,i)=>{if(held.has(key))keyboardMask|=1<<i;});const event=scoreScene.tick(mask,{keyboardMask,controllerMask:physicalInputState.secretMask});audio.consume(scoreScene.sounds);if(event?.kind==='returnTitle'){if(scoreScene.state.v.getUint8(0x9e99))commitResultScores();else returnToTitle();}return;}
 if(phase==='music-room'){musicRoom.fade.tick();if(musicRoom.tick(mask)===0)returnToTitle();return;}
 if(phase==='spell-result'){spellResult.fade.tick();const event=spellResult.tick({held:mask,previous:spellResultPrevious});spellResultPrevious=mask;audio.consume(spellResult.sounds);if(event?.kind==='openReplayResult')phase='replay-selection';else if(event?.kind==='restartSpellPractice')commitSpellScores('retry');else if(event?.kind==='returnSpellSelection')commitSpellScores('select');return;}
 if(phase==='game'&&environment?.spellPractice&&playback)spellRunFade.tick();
 if(phase==='practice-result'){if(result.tick()===0){environment.gameState=1;commitResultScores();}return;}
 if(phase==='ending'){endingFrames++;if(ending.update(mask)===0){for(const slot of [49,50,51])ending.bank.unload(slot);const fade=new NativeFade();fade.v.setUint32(0x20,0xffffff,true);fade.v.setInt32(0x28,255,true);fade.v.setInt32(0x34,2,true);environment.gameState=7;pending=openResult({kind:'scoreEntry',fromEnding:true},fade).catch(fail);}return;}
 if(phase==='game-over'){
  gameOver.fade.tick();const event=gameOver.tick({held:mask,previous:gameOverPrevious});gameOverPrevious=mask;audio.consume(stage.enemies.services.soundSlots);
  if(event?.kind==='continue'){phase='game';}else if(event){endingRequest=event;if(event.kind==='spellPracticeResult')pending=openSpellResult({captured:false,score:environment.score}).catch(fail);else if(event.kind==='replaySelect')returnToReplaySelection();else if(event.kind==='scoreEntry'){if(environment.practice)requestGameplayResult();else pending=openResult(event).catch(fail);}else{phase='unsupported';show('流程尚未接入','这一入口仍在移植中。','返回标题',returnToTitle);}}return;
 }
 if(phase==='score-entry'){const event=result.tick(mask);audio.consume(result.sounds);if(event){phase='result-summary';panel.hidden=true;}return;}
 if(phase==='result-summary'){const event=result.tickSummary(mask);if(event){phase='replay-selection';panel.hidden=true;}return;}
 if(phase==='replay-selection'){if(spellResult){spellResult.tick({held:mask,previous:spellResultPrevious});spellResultPrevious=mask;audio.consume(spellResult.sounds);}const event=result.tickReplay(mask);if(event?.kind==='closeResult'&&spellResult){result=null;phase='spell-result';spellResultPrevious=mask;return;}audio.consume(result.sounds);if(event?.kind==='returnTitle')commitResultScores();else if(pendingReplaySave){awaitReplaySave();}else if(event){phase='replay-list';show(event.kind==='replayRecordingUnavailable'?'当前无可用录制数据':'录像列表尚未接入','本次录制已结束或不可用，请开始新游戏后再保存录像。','返回标题',commitResultScores);}return;}
 if(phase==='paused'){
  pause.fade.tick();const event=pause.tick({held:mask,previous:pausePrevious});pausePrevious=mask;audio.consume(stage.enemies.services.soundSlots);
  if(event?.kind==='restart'||event?.kind==='returnTitle')stopMessageMusic(musicState,{stopMusic:()=>audio.stopMusic(),releaseMusic:()=>{}});
  if(event?.kind==='restart'){pause=null;if(environment.spellPractice&&!playback)commitSpellScores('retry');else startGame(profile,playbackDecoded);}else if(event?.kind==='returnTitle'){if(playback&&event.command===4)returnToReplaySelection();else if(playback&&event.command===3)startGame(profile,playbackDecoded);else if(environment.spellPractice&&!playback)commitSpellScores(event.command===5?'select':'title');else returnToTitle();}else if(!pause.active){audio.resumeMusic(musicState);phase='game';}
  return;
 }

 if(phase==='title'){const event=title.tick(mask);for(const effect of title.effects){if(effect.kind==='sound')queueSound(title.sounds,effect.id);else if(effect.kind==='musicFade')Object.assign(musicState,{fading:true,fadeStart:effect.frames,fadeFrame:effect.frames});else if(effect.kind==='stopMusic')audio.stopMusic();}audio.consume(title.sounds);if(title.effects.some(e=>['restartTitleMusic','applyMusicVolume','resetSound','saveConfig','saveEnvironmentConfig','setDisplayFlag','applyDisplayMode'].includes(e.kind)))pending=applyOptionsEffects(title.effects).catch(fail);if(event?.kind==='quitGame')pending=quitGame().catch(fail);else if(event?.kind==='openCredits')pending=openCredits().catch(fail);else if(event?.kind==='openScore')pending=openScore().catch(fail);else if(event?.kind==='openMusicRoom')pending=openMusicRoom().catch(fail);else if(event?.kind==='startGame'){if(event.achievement)awardAndCommit(event.achievement);startGame(event);}else if(event?.kind==='startSpellPractice'){const e=event.environment;lastSpellStage=e.stageIndex;startGame({stage:e.stageIndex+1,difficulty:e.difficulty,character:e.character,shot:e.shot,mode:0,practice:0,spellPractice:true,spellPracticeIndex:e.spellPracticeIndex,spellLaunch:Object.fromEntries(['titleLaunchPending','spellWasCaptured','spellStageWasComplete','lastSpellId','lastSpellProfile'].map(k=>[k,e[k]]))});}else if(event?.kind==='startReplay'){const e=event.environment;startGame({stage:e.stageIndex+1,difficulty:e.difficulty,character:e.character,shot:e.shot,mode:Number(Boolean(e.lifeProtection)),practice:0,spellPractice:e.spellPractice,spellPracticeIndex:e.spellPracticeIndex},event.decoded);}else if(event?.kind==='returnTitle'){returnToTitle();title.state.selection=event.selection;}else if(event?.kind==='unimplementedMenu'){phase='unsupported';show('菜单尚未接入','这一入口仍在移植中。','返回标题',returnToTitle);}return;}
 if(phase==='game-result-transition'){resultTransition.tick();advanceGameplayResult();if(phase!=='game-result-transition')return;}
 if(phase!=='game'&&phase!=='game-result-transition')return;
 if(playback){const input={held:mask,previous:0,repeat:0,repeatClock:0};playback.advance(input);mask=input.held;stage.previousInput=input.previous;}stage.tick(mask);advanceScore(environment,{soundSlots:stage.enemies.services.soundSlots});if(!playback)audio.consume(stage.enemies.services.soundSlots);frame++;if(recorder){recorder.advance(mask,recordingPrevious);recordingPrevious=mask;}
 if(phase==='game-result-transition')return;
 const spellEvent=environment.spellPractice?advanceSpellPracticeRun(environment,{records:saves.stats.spellRecords,boss:stage.enemies.bossSlots[0],bossState:stage.enemies.bossState,fade:spellRunFade}):null;
 if(environment.gameOverRequested){enterGameOver();return;}
 if(spellEvent){pending=openSpellResult(spellEvent).catch(fail);return;}
 if(environment.gameState!==undefined){endingRequest=environment.gameState;if(playback&&[7,8].includes(endingRequest))returnToReplaySelection();else if(endingRequest===3&&environment.stageIndex<6){const next=advanceClearedProgress(saves.stats.cleared,environment);pending=openStage(next,environment.stageIndex).catch(fail);}else if(endingRequest===7){requestGameplayResult();}else if(endingRequest===10){pending=openEnding().catch(fail);}else{phase='unsupported';show('本轮流程结束','后续结尾画面仍在移植中。','返回标题',returnToTitle);}}
}
function render(){
 if(manual&&recorder&&stage&&['game','game-result-transition','paused','game-over'].includes(phase)){recordingDrawFrames.push(frame);recordingDrawSchedule.push({stage:environment.stageIndex,frame});}
 if(result instanceof PracticeResultScene&&['practice-result','score-saving','score-save-error'].includes(phase)){renderer.clear();renderer.cover(((result.fade.alpha&255)<<24)|result.fade.color);}else if(ending&&phase==='ending')renderer.ending(ending);else if(creditsScene&&phase==='credits')renderer.credits(creditsScene);else if(scoreScene&&['score-menu','score-saving','score-save-error'].includes(phase))renderer.result(scoreScene);else if(musicRoom&&phase==='music-room')renderer.result(musicRoom);else if(title&&phase==='title')renderer.title(title);else if(result&&(phase==='score-entry'||phase==='result-summary'||phase==='replay-selection'||phase==='replay-saving'||phase==='replay-save-error'||phase==='score-saving'||phase==='score-save-error'))renderer.result(result);else if(result&&phase==='replay-list')renderer.clear();else if(stage){renderer.stage(stage);if(spellResult&&phase==='spell-result'){renderer.pause(spellResult);if(spellResult.fade.mode)renderer.cover(((spellResult.fade.alpha&255)<<24)|spellResult.fade.color);}if(pause?.active)renderer.pause(pause);if(gameOver?.active)renderer.pause(gameOver);if(playback)renderer.replayIndicator(playback);if(playback&&environment.spellPractice&&spellRunFade?.mode)renderer.cover(((spellRunFade.alpha&255)<<24)|spellRunFade.color);if(phase==='game-result-transition')renderer.cover(((resultTransition.alpha&255)<<24)|resultTransition.color);if(pause?.active&&pause.fade.mode)renderer.cover(((pause.fade.alpha&255)<<24)|pause.fade.color);if(gameOver?.active&&gameOver.fade.mode)renderer.cover(((gameOver.fade.alpha&255)<<24)|gameOver.fade.color);}else renderer.clear();
 if(stage&&!hud.hidden){const lives=(environment.lives<<24)>>24;hud.textContent=`STAGE ${environment.stageIndex}\n\nSCORE\n${String(environment.score??0).padStart(10,'0')}\n\nPLAYER ${Math.max(0,lives)}\nBOMB   ${environment.bombs??0}\nPOWER  ${environment.playerPower??0}\nGRAZE  ${environment.totalGraze??0}${stage.bombCaption?'\n\n'+stage.bombCaption.text:''}`;}
}
function report(){return {rng:{startupSeed,seed:sessionRng.seed,count:sessionRng.count},credits:creditsScene?.report()??null,input:{mask:lastPhysicalMask,focusClock:physicalInputState.focusClock,secretMask:physicalInputState.secretMask,controllerConnected:controllerSample().connected},display:{...displayStatus,fullscreen:Boolean(document.fullscreenElement)},scoreMenu:scoreScene?.report()??null,musicRoom:musicRoom?.report()??null,spellPractice:Boolean(environment?.spellPractice),spellPracticeIndex:environment?.spellPracticeIndex??null,spellRun:environment?.spellPractice?{state:environment.spellRunState,clock:environment.spellRunClock,finished:environment.spellFinished}:null,spellResult:spellResult?{state:spellResult.state,selection:spellResult.selection,clock:spellResult.clock,captured:spellResult.captured,active:spellResult.active}:null,spellMenu:title?Object.fromEntries(['spellStage','spellOrder','spellScroll','spellDifficulty','noticePending','noticeClock','noticeProfile','completePending','completeClock','completeStage','completeProfile'].map(k=>[k,title.state[k]])):null,resultTransition:resultTransition?{mode:resultTransition.mode,alpha:resultTransition.alpha,color:resultTransition.color}:null,resultDirty:result?.state.bytes[0x9e99]??null,ending:ending?{script:ending.scriptName,active:ending.active,frames:endingFrames,textLines:endingTextLines,lastText:endingLastText,background:ending.backgroundName??null}:null,replayIndicator:playback?.indicatorVm?{clock:playback.v.getUint32(0x198,true),color:playback.v.getUint32(0x164,true),position:[0,1,2].map(i=>playback.v.getFloat32(0x140+i*4,true)),metrics:[0,1,2,3].map(i=>playback.v.getInt32(0x184+i*4,true))}:null,playback:Boolean(playback),titleSelection:title?.state.selection??null,titleConfig:title?Object.fromEntries(['difficulty','configuredDifficulty','configuredCharacter','configuredShot','configuredMode','configuredPracticeStage'].map(key=>[key,title.state[key]])):null,replayMenu:title?{count:title.replayRecords.length,selection:title.state.replaySelection??null}:null,ready:phase!=='loading'&&phase!=='error',phase,save:saves.report(),recording:recorder?.report()??null,runtimeSpeed:{numerator:runtimeSpeed.numerator,denominator:runtimeSpeed.denominator,clockSource:manual?'controlled-60hz':'performance.now'},resultScene:result?{...result.report(),fadeFrames:result.fade.v.getInt32(0,true),queuedTextRequests:result.textRequests??0}:null,gameOverMenu:gameOver?.active?{state:gameOver.state,clock:gameOver.clock,drawRequests:renderer.pauseDrawRequests??0}:null,continuesUsed:environment?.continuesUsed??0,cleared:Boolean(environment?.cleared),practice:Boolean(environment?.practice),lifeProtection:Boolean(environment?.lifeProtection),deathCount:environment?.deathCount??0,rank:environment?.rank??null,lives:environment?.lives??null,pointStageCount:environment?.pointStageCount??0,pointTotalCount:environment?.pointTotalCount??0,playerState:stage?.player.state??null,pauseMenu:pause?.active?{state:pause.state,selection:pause.selection,clock:pause.clock,transition:pause.v.getInt32(0xb40,true),drawRequests:renderer.pauseDrawRequests??0}:null,titleState:title?.state.state??null,titleFrame:title?.state.frame??null,profile:profile??null,stage:environment?.stageIndex??null,frame,position:stage?.player.position??null,activeEnemies:stage?.enemies.activeCount??0,activeShots:stage?Array.from({length:80},(_,i)=>stage.player.v.getUint16(0x420+i*0x170,true)).filter(n=>n===1).length:0,bullets:stage?.bullets.activeCount??0,hudBackground:stage?{frameScript:stage.message.v.getUint16(0x3218,true),decorationScript:stage.message.v.getUint16(0x3338,true),challengeLabel:Boolean(stage.message.v.getUint8(0x3184)&1),framePosition:[0,1,2].map(i=>stage.message.v.getFloat32(0x32a8+i*4,true))}:null,spellHud:stage?{portrait:Boolean(stage.message.v.getUint8(0x41cc)&1),name:Boolean(stage.message.v.getUint8(0x8fc)&1),nameMetrics:[0,1,2,3].map(i=>stage.message.v.getInt32(0x944+i*4,true)),interrupt:stage.message.v.getInt16(0x8c2,true)}:null,bombHud:stage?{portrait:Boolean(stage.message.v.getUint8(0x40ac)&1),name:Boolean(stage.message.v.getUint8(0x7dc)&1),nameMetrics:[0,1,2,3].map(i=>stage.message.v.getInt32(0x824+i*4,true))}:null,bombActive:Boolean(stage?.player.v.getUint8(0x9ec8)),bombFrame:stage?.player.v.getInt32(0x7ac4,true)??null,bombs:environment?.bombs??null,bombCount:environment?.bombCount??0,screenShake:stage?{viewport:Array.from(stage.screenShake.viewport),effects:stage.screenShake.effects.length}:null,dialog:stage?.message.v.getInt32(0x36b0,true)??null,drawCalls:renderer.drawCalls,playerDrawRequests:renderer.playerDrawRequests??0,stockDrawRequests:renderer.stockDrawRequests??0,labelDrawRequests:renderer.labelDrawRequests??0,numberDrawRequests:renderer.numberDrawRequests??0,asciiDrawRequests:renderer.asciiDrawRequests??0,powerDrawRequests:renderer.powerDrawRequests??0,enemyLifeDrawRequests:renderer.enemyLifeDrawRequests??0,notificationDrawRequests:renderer.notificationDrawRequests??0,notifications:stage?{boss:stage.enemies.bossState.bonusPopup,power:environment.powerPopup,spell:stage.enemies.spellState.bonusPopup}:null,playerPower:environment?.playerPower??0,enemyLifeHud:stage?{remainingSeconds:stage.enemies.bossState.remainingSeconds,chapter:stage.enemies.chapter,dirty:stage.enemies.bossState.dirty,bossSub:stage.enemies.bossSlots[0]?.v.getUint16(0x80,true)??null,bossLife:stage.enemies.bossSlots[0]?.v.getInt32(0x234,true)??null,bossMaximum:stage.enemies.bossSlots[0]?.v.getInt32(0x238,true)??null,active:stage.enemies.bossState.active,mode:stage.message.v.getUint8(0x3ec0),...stage.message.hudEnemyLife}:null,score:String(environment?.score??0),displayScore:String(environment?.displayScore??0),highScore:String(environment?.highScore??0),glError:gl.getError(),endingRequest,error,audio:audio.report(),musicState:{...musicState},completeGame:true,completionScope:'browser-functional-port',nativeEquivalent:false,limitations:['native GPU/glyph pixel equivalence','Windows audio/device/mixer equivalence','native startup/thread/task/resource lifetime equivalence','Steam platform integration (local achievements are persisted instead)','natural collision-enabled hidden Extra clear not observed']};}
function previewSpellName({frames=15,finishAt=null}={}){
 if(!manual||phase!=='game'||stage.message.v.getUint8(0x8fc)&1)throw Error('Manual gameplay without an active spell caption required');if(!Number.isInteger(frames)||frames<0||frames>1000)throw Error('Invalid HUD preview frame count');
 const instruction=stage.enemies.pool.program.subroutines.flatMap(sub=>sub.instructions).find(instruction=>instruction.opcode===93);if(!instruction)throw Error('Current stage has no spell intro');const a=new DataView(instruction.args.buffer,instruction.args.byteOffset,instruction.args.byteLength),portrait=a.getInt16(0,true),tail=instruction.args.subarray(4),key=new TextDecoder().decode(tail.subarray(0,tail.indexOf(0))),message=stage.message,before=message.bytes.slice(),flags=environment.inputFlags,boss={...stage.enemies.bossState},life={...message.hudEnemyLife,segments:[...message.hudEnemyLife.segments]},sounds=[...stage.enemies.services.soundSlots];
 try{stage.enemies.services.publishSpellIntro({portrait,key,text:assets.localization[key]??key});for(let i=1;i<=frames;i++){if(i===finishAt)finishSpellName(message);advanceSpellName(message);}render();return {...report(),spellHudPreview:{portrait,key,frames,finishAt}};}finally{message.bytes.set(before);message.anms.clear();environment.inputFlags=flags;Object.assign(stage.enemies.bossState,boss);Object.assign(message.hudEnemyLife,life);stage.enemies.services.soundSlots.splice(0,3,...sounds);}
}
function previewNotifications({frames=30,kind='all',value=123456}={}){
 if(!manual||phase!=='game'||[0x6c8,0x6e4,0x700].some(offset=>stage.message.v.getUint8(offset)))throw Error('Manual gameplay without active notifications required');if(!Number.isInteger(frames)||frames<0||frames>1000||!['all','boss','power','spell'].includes(kind))throw Error('Invalid notification preview');
 const message=stage.message,before=message.bytes.slice(),flags=environment.inputFlags,boss={...stage.enemies.bossState},life={...message.hudEnemyLife,segments:[...message.hudEnemyLife.segments]},sounds=[...stage.enemies.services.soundSlots],popup=position=>({previous:-999,frame:0,active:true,position,value:value|0});
 try{if(kind==='all'||kind==='boss')stage.enemies.bossState.bonusPopup=popup([620,32,0]);if(kind==='all'||kind==='power')environment.powerPopup=popup([620,232,0]);if(kind==='all'||kind==='spell')stage.enemies.spellState.bonusPopup=popup([428,16,0]);for(let i=0;i<frames;i++)advanceHudNotifications(message);render();return {...report(),notificationPreview:{frames,kind,value:value|0}};}finally{message.bytes.set(before);message.anms.clear();environment.inputFlags=flags;Object.assign(stage.enemies.bossState,boss);Object.assign(message.hudEnemyLife,life);stage.enemies.services.soundSlots.splice(0,3,...sounds);}
}
globalThis.th06ncGame={report,replaySlotHeader:index=>{if(!result||!Number.isInteger(index)||index<0||index>=60)return null;return [...result.state.bytes.subarray(0x9eb0+index*120,0x9eb0+(index+1)*120)];},replayFile:path=>{const bytes=saves.replayFile(path);return bytes?[...bytes]:null;},previewSpellName,previewNotifications,previewHudPower:value=>{if(!manual||phase!=='game')throw Error('Manual gameplay required');const old=environment.playerPower;try{environment.playerPower=value&65535;render();return report();}finally{environment.playerPower=old;}},setManual:value=>{manual=Boolean(value);manualClock=0;resetFrameClock();},advance:async(count,mask)=>{try{for(let i=0;i<count;i++){if(phase==='exited')break;if((phase==='exiting'||phase==='loading'||phase==='replay-saving'||phase==='score-saving')&&pending)await pending;if(phase==='exited')break;manualClock+=1000000/60;runtimeSpeed.sample(manualClock,['game','game-result-transition','paused','game-over'].includes(phase));tick(mask??sample());if(phase==='ending')render();}if(phase!=='ending')render();return report();}catch(reason){fail(reason);return report();}}};
globalThis.th06ncGame.previewPracticeClear=()=>{if(!manual||phase!=='game'||!environment.practice||playback)throw Error('Manual stage practice required');applyMessageProgress(stage.message,11);endingRequest=environment.gameState;requestGameplayResult();render();return report();};
globalThis.th06ncGame.previewExtraClear=()=>{if(!manual||phase!=='game'||playback||environment.stageIndex!==7||environment.difficulty!==4)throw Error('Manual ordinary Extra gameplay required');applyMessageProgress(stage.message,11);endingRequest=environment.gameState;requestGameplayResult();render();return report();};
globalThis.th06ncGame.previewEnding=async()=>{if(!manual||phase!=='game'||playback)throw Error('Manual ordinary gameplay required');environment.stageIndex=6;environment.gameState=10;pending=openEnding().catch(fail);await pending;return report();};
globalThis.th06ncGame.scoreFile=()=>{const bytes=saves.scoreFile();return bytes?[...bytes]:null;};
globalThis.th06ncGame.recordingDrawSchedule=()=>recordingDrawSchedule.map(r=>({...r}));
globalThis.th06ncGame.advanceToFrame=async(stageIndex,target,mask=0)=>{if(!manual||!Number.isInteger(target)||target<frame||target>200000||phase!=='game'||environment.stageIndex!==stageIndex)throw Error('Manual current-stage forward frame target required');while(phase==='game'&&environment.stageIndex===stageIndex&&frame<target){manualClock+=1000000/60;runtimeSpeed.sample(manualClock,true);tick(mask);}render();return report();};
globalThis.th06ncGame.recordingDrawFrames=()=>[...new Set(recordingDrawFrames)];
// Read-only diagnostic copy; no game state or drawing is advanced.
globalThis.th06ncGame.effectSnapshot=()=>stage?[...stage.effects.storage]:null;
globalThis.th06ncGame.actorSnapshot=async()=>{
 if(!stage)return null;
 const blocks=[['player',stage.player.bytes],['enemies',stage.enemies.pool.storage],['effects',stage.effects.storage],['bullets',stage.bullets.storage],['lasers',stage.lasers.storage],['items',stage.items.storage],['popups',stage.popups.storage]].map(([name,bytes])=>[name,bytes.slice()]);
 const stream=new Blob(blocks.map(([,bytes])=>bytes)).stream().pipeThrough(new CompressionStream('gzip'));
 return {layout:blocks.map(([name,bytes])=>({name,bytes:bytes.length})),data:[...new Uint8Array(await new Response(stream).arrayBuffer())]};
};
globalThis.th06ncGame.hazards=()=>{
 if(!stage)return null;const p=stage.player.v,boss=stage.enemies.bossSlots[0];return {position:[...stage.player.position],focusSpeed:p.getFloat32(0x7864,true),diagonalFocusSpeed:p.getFloat32(0x786c,true),boss:boss?[boss.v.getFloat32(0x220,true),boss.v.getFloat32(0x224,true)]:null,lasers:stage.lasers.entries.filter(e=>e&&e.v.getUint8(0x274)).map(({v})=>({origin:[v.getFloat32(0x278,true),v.getFloat32(0x27c,true)],angle:v.getFloat32(0x260,true),tail:v.getFloat32(0x10,true),head:v.getFloat32(0x14,true),width:v.getFloat32(4,true),mode:v.getUint8(0x290)})),items:stage.items.entries.filter(e=>e&&e.v.getUint8(0)).map(({v})=>({position:[v.getFloat32(0x10,true),v.getFloat32(0x14,true)],type:v.getUint8(0x34)})),bullets:stage.bullets.entries.filter(e=>e&&e.v.getUint16(0x44,true)>0&&e.v.getUint16(0x44,true)<5).map(({v})=>({position:[v.getFloat32(0x30,true),v.getFloat32(0x34,true)],velocity:[v.getFloat32(8,true),v.getFloat32(12,true)],size:[v.getFloat32(0x5f4,true),v.getFloat32(0x5f8,true)]}))};
};
globalThis.th06ncGame.gameplayDigest=async()=>{
 if(!stage)throw Error('Gameplay required');const e=environment,fields={frame,score:String(e.score),displayScore:String(e.displayScore),step:String(e.scoreDisplayStep),power:e.playerPower,lives:e.lives,bombs:e.bombs,deaths:e.deathCount,graze:e.totalGraze,rank:e.rank,pointStage:e.pointStageCount,pointTotal:e.pointTotalCount??0,seed:e.rng.seed,count:e.rng.count,bombCount:e.bombCount??0},parts=[stage.player.bytes,stage.enemies.pool.storage,stage.effects.storage,stage.bullets.storage,stage.lasers.storage,stage.items.storage,stage.popups.storage,new TextEncoder().encode(JSON.stringify(fields))],bytes=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}const independentEffects=effectDrawIndependentBytes(stage.effects.storage);const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));const components=await Promise.all(parts.slice(0,7).map(async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')));return {...fields,components,effectDrawIndependentSha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',independentEffects)),x=>x.toString(16).padStart(2,'0')).join(''),sha256:Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')};
};
action.onclick=returnToTitle;
addEventListener('keydown',event=>{if(keys.has(event.code)){held.add(event.code);audio.unlock().catch(fail);event.preventDefault();}});
addEventListener('keyup',event=>{held.delete(event.code);if(keys.has(event.code))event.preventDefault();});
const stepMs=1000/60;
let last=null,debt=0;
function resetFrameClock(){last=null;debt=0;runtimeSpeed.previousTime=null;runtimeSpeed.frames=0;}
function loseFocus(){held.clear();lastPhysicalMask=0;resetFrameClock();enterPause();}
addEventListener('blur',loseFocus);
addEventListener('pagehide',loseFocus);
addEventListener('focus',resetFrameClock);
addEventListener('pageshow',resetFrameClock);
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();else resetFrameClock();});
function animate(now){
 requestAnimationFrame(animate);
 if(manual||document.hidden||phase==='exited')return;
 // No accumulated input or time from a hidden tab. A long compositor stall
 // also starts a fresh interval instead of submitting six catch-up frames.
 if(last===null||now-last>250){resetFrameClock();last=now;return;}
 debt+=Math.min(Math.max(now-last,0),stepMs*3);last=now;
 if(debt<stepMs)return;
 try{
  runtimeSpeed.sample(Math.trunc(now*1000),['game','game-result-transition','paused','game-over'].includes(phase));
  while(debt>=stepMs){debt-=stepMs;tick();}
  render();
 }catch(reason){fail(reason);}
}
async function boot(){await saves.open();seedStartupRng(sessionRng,Date.now());startupSeed=sessionRng.seed;saves.saveRng=sessionRng;lastResultName=saves.lastName;await applyBrowserDisplay(saves.environmentConfig[4],{fullscreen:false});const refs=[...controllerIconAssets,...titleResources,...selectionResources,...titleReplayResources,spellMenuAsset].map(ref=>({...ref,archive:'th06TL.dat'}));refs.push(...asciiFontAssets,titleReplayBackgroundAsset,spellInfoTextAsset);for(const ref of refs)titleAnimations.set(ref.file,await assets.animation(ref));for(const name of ['select00','select00b','select00c','select00d','select00e'])await assets.texture(name);spellTable=readSpellPracticeTable(await assets.load('./artifacts/scripts/th06IN.dat/spellpractice.msgpack'));await assets.prepareFonts();await audio.prepare(path=>assets.load(path));await audio.prepareMusic([configuredMusic('data/bgm/th06_01.opus')],path=>assets.load(path));returnToTitle({coldStartup:true});requestAnimationFrame(animate);}
pending=boot().catch(fail);
