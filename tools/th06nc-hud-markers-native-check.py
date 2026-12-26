"""TH06nc front.anm focus rings and Enemy marker, init and per-frame HUD update."""
import json
import struct
import subprocess
from th06nc_native import Native, ROOT
from unicorn.x86_const import (UC_X86_REG_RBX, UC_X86_REG_R10, UC_X86_REG_RSP,
                               UC_X86_REG_EDI, UC_X86_REG_RBP, UC_X86_REG_XMM8, UC_X86_REG_XMM9)


SCRIPT = """
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAnm} from './shared/th06nc/anm.mjs';
import {AnmBank} from './shared/th06nc/anm-bank.mjs';
import {MessageState} from './shared/th06nc/message-state.mjs';
import {initializeHudMarkers,advanceHudMarkers,drawFocusRings,drawEnemyMarker} from './shared/th06nc/hud-markers.mjs';
const bank=new AnmBank();
bank.load(readAnm(readFileSync('runtimes/th06nc/artifacts/scripts/th06CM.dat/front.anm')),0x620,{slot:13});
const state=new MessageState({uniqueScripts:[]},{anmBank:bank});
const player={bytes:new Uint8Array(0x8000)}, boss={v:new DataView(new ArrayBuffer(0x10b0))};
player.v=new DataView(player.bytes.buffer);
initializeHudMarkers(state);
const snapshot=()=>Buffer.from(state.bytes.subarray(0x120,0x480)).toString('hex');
const initial=snapshot(),frames=[];
let rings=0,glows=0;
for(let frame=0;frame<240;frame++){
 const focused=frame%60>=8&&frame%60<40, playerState=frame%45===14?1:0;
 const x=96+frame%95*1.25,y=380+frame%15,bossX=96+frame%81;
 const active=frame%64<48, present=frame%43>=6, hidden=frame%63<6, gaugeMode=frame%100>=50?2:0;
 const segmentFraction=[.9,.3,.29,.2,.19,.1,.09,0][Math.floor(frame/12)%8];
 player.state=playerState;
 player.v.setUint8(0x785c,Number(focused));
 [x,y,.49].forEach((value,i)=>player.v.setFloat32(0x7730+i*4,value,true));
 boss.v.setFloat32(0xb0,bossX,true);
 boss.v.setUint8(0xbe,hidden?8:0);
 state.v.setUint8(0x3ec0,gaugeMode);
 advanceHudMarkers(state,player,{bossState:{active,segmentFraction},bossSlots:present?[boss]:[]});
 const bytes=snapshot();
 drawFocusRings(state,({v},options)=>{
  assert.equal(options.part,'focus-ring');
  if(playerState!==1){
   assert.equal(v.getFloat32(0xc8,true),x+236);
   assert.equal(v.getFloat32(0xcc,true),y+16);
  }
  rings++;
 },{worldOffset:[236,16]});
 let visible=false;
 drawEnemyMarker(state,({v},options)=>{
  assert.equal(options.part,'enemy-marker');
  assert.equal(v.getFloat32(0xc8,true),bossX+236);
  visible=true;
  glows++;
 });
 assert.equal(visible,Boolean((active||gaugeMode)&&present&&!hidden));
 assert.equal(snapshot(),bytes);
 frames.push({focused,playerState,x,y,bossX,active,present,hidden,gaugeMode,segmentFraction,bytes,mode:state.enemyMarkerMode});
}
assert.ok(rings>0&&glows>0);
console.log(JSON.stringify({initial,frames,rings,glows}));
"""


def main():
    game=json.loads(subprocess.check_output(['node','--input-type=module','-e',SCRIPT],cwd=ROOT))
    n=Native()
    n.load_title([dict(archive='th06CM.dat',file='front.anm',slot=13,base=0x620)])
    m=n.m
    boss=n.owner+0x10000

    def compare(frame,expected):
        data=bytearray(m.mem_read(n.owner+0x120,0x360))
        # The runtime represents native script pointers as file offsets and
        # sprite cache pointers as 1-based slots.
        for start in range(0,0x360,0x120):
            for field in (0xf0,0xf8,0x100):
                at=start+field
                ptr=struct.unpack_from('<Q',data,at)[0]
                if ptr:
                    value=(ptr-n.manager-0x608)//64+1 if field==0x100 else ptr-n.assets
                    struct.pack_into('<Q',data,at,value)
        diff=[(hex(i+0x120),a,b) for i,(a,b) in enumerate(zip(data,bytes.fromhex(expected))) if a!=b]
        assert not diff,(frame,diff[:16])

    m.mem_write(n.vm+0x38,struct.pack('<Q',n.owner))
    m.reg_write(UC_X86_REG_RBX,n.vm)
    m.reg_write(UC_X86_REG_R10,n.manager)
    m.reg_write(UC_X86_REG_EDI,0)
    m.reg_write(UC_X86_REG_RSP,n.stack+0x8000)
    m.emu_start(0x14003e965,0x14003e9cf,count=10000)
    compare('init',game['initial'])
    for frame,f in enumerate(game['frames']):
        m.mem_write(0x140506bfc,bytes([f['focused']]))
        m.mem_write(0x140506ad0,struct.pack('<3f',f['x'],f['y'],.49))
        m.mem_write(0x140506c38,bytes([f['playerState']]))
        m.mem_write(n.vm+0x44,bytes([f['active']]))
        m.mem_write(n.vm+0xc,struct.pack('<f',f['segmentFraction']))
        m.mem_write(n.owner+0x3ec0,bytes([f['gaugeMode']]))
        m.mem_write(0x140badf78,struct.pack('<Q',boss if f['present'] else 0))
        m.mem_write(boss+0xb0,struct.pack('<f',f['bossX']))
        m.mem_write(boss+0xbe,bytes([8 if f['hidden'] else 0]))
        m.reg_write(UC_X86_REG_RBX,n.vm)
        m.reg_write(UC_X86_REG_RSP,n.stack+0x8000)
        m.reg_write(UC_X86_REG_RBP,0)
        for reg,value in [(UC_X86_REG_XMM8,.5),(UC_X86_REG_XMM9,236)]:
            m.reg_write(reg,struct.unpack('<I',struct.pack('<f',value))[0])
        m.emu_start(0x1400402ac,0x1400405c5,count=50000)
        compare(frame,f['bytes'])
        assert struct.unpack('<i',m.mem_read(n.vm+0x20,4))[0]==f['mode'],frame
    print(json.dumps(dict(frames=len(game['frames']),rings=game['rings'],glows=game['glows'],passed=True)))


if __name__=='__main__':
    main()
