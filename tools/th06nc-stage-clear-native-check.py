"""Compare stage clear totals and single application with the local HUD owner."""
import json
import struct
import subprocess
from unicorn.x86_const import UC_X86_REG_RBX
from th06nc_native import Native, ROOT


def main():
    n = Native()
    m = n.m
    m.reg_write(UC_X86_REG_RBX, n.owner)
    m.mem_write(n.owner+0x38, struct.pack('<Q', n.vm))
    cases = []
    fields = {
        'stageIndex': (0x4f1e84, 'i'), 'playerPower': (0x4f1e88, 'H'),
        'stageGraze': (0x4ff0cc, 'i'), 'pointStageCount': (0x4f27ba, 'H'),
        'lives': (0x4ff0f0, 'B'), 'bombs': (0x4ff0f1, 'B'),
        'difficulty': (0x4f27c0, 'i'), 'defaultLives': (0xc21de0, 'B'),
    }
    for stage in (1, 3, 5, 6, 7):
        for difficulty in range(5):
            for defaults in (0, 2, 3, 4):
                for power, graze, points, lives, bombs in (
                    (128, 287, 119, 3, 1), (0, 0, 0, 0, 0),
                    (7, 1, 1, 0xff, 2), (128, 42021, 832, 8, 7),
                    (65535, 65537, 65535, 127, 255),
                ):
                    env = dict(stageIndex=stage, playerPower=power, stageGraze=graze,
                               pointStageCount=points, lives=lives, bombs=bombs,
                               difficulty=difficulty, defaultLives=defaults)
                    for field, (addr, fmt) in fields.items():
                        m.mem_write(0x140000000+addr, struct.pack('<'+fmt, env[field]))
                    m.mem_write(n.vm+0x958, struct.pack('<ii', 1, 123456))
                    m.mem_write(0x1404f2798, struct.pack('<Q', 49309120))
                    for _ in range(2):
                        m.emu_start(0x1400401a0, 0x1400402b0, count=100)
                    flag, total = struct.unpack('<ii', m.mem_read(n.vm+0x958, 8))
                    score, = struct.unpack('<Q', m.mem_read(0x1404f2798, 8))
                    cases.append([env, flag, total, str(score)])
    script = """
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advanceStageClear,drawStageClear} from './shared/th06nc/stage-clear.mjs';
for(const [env,flag,total,score] of JSON.parse(readFileSync(0,'utf8'))){
 const v=new DataView(new ArrayBuffer(0x960)),state={v,environment:{...env,score:49309120n}};
 v.setInt32(0x958,1,true);
 for(let n=0;n<3;n++){
  advanceStageClear(state);
  const rows=[];drawStageClear(state,row=>rows.push(row));
  assert.equal(rows.at(-1).text,'Total      = '+String(total).padStart(8),JSON.stringify(env));
  assert.equal(rows.some(row=>row.text.startsWith('Player     =')),env.stageIndex>=6);
  assert.equal(rows.some(row=>row.text.startsWith('Player Penalty')),env.defaultLives>=3&&env.difficulty<4);
  assert.deepEqual([v.getInt32(0x958,true),v.getInt32(0x95c,true),String(state.environment.score)],[flag,total,score],JSON.stringify(env));
 }
 v.setInt32(0x958,0,true);advanceStageClear(state);
 drawStageClear(state,()=>assert.fail('hidden clear panel'));
 assert.equal(String(state.environment.score),score);
}
"""
    subprocess.run(['node', '--input-type=module', '-e', script], cwd=ROOT, check=True,
                   input=json.dumps(cases), text=True)
    print(f'Passed {len(cases)} stage clear cases with repeated updates and draws')


if __name__ == '__main__':
    main()
