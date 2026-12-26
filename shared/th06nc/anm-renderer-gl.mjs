import {anmQuad} from './anm-quad.mjs';
import {anmWorldQuad,projectFlatWorldQuad} from './anm-world-quad.mjs';
import {textureUvScale,tiledTextureGlsl} from './texture-gl.mjs';
import {anmVertexAlphas} from './anm-vertex-alpha.mjs';
const batchCapacity=1024;
export class AnmRendererGl {
 constructor(gl){
  this.gl=gl;
  const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  this.program=gl.createProgram();
  gl.attachShader(this.program,shader(gl.VERTEX_SHADER,`#version 300 es
  layout(location=0)in vec2 position;layout(location=1)in vec2 texcoord;uniform vec2 size;uniform vec2 edgeAlpha;out vec2 uv;out float vertexAlpha;void main(){uv=texcoord;vertexAlpha=(gl_VertexID&2)==0?edgeAlpha.x:edgeAlpha.y;gl_Position=vec4(position.x/size.x*2.-1.,1.-position.y/size.y*2.,0.,1.);}`));
  gl.attachShader(this.program,shader(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;in vec2 uv;in float vertexAlpha;uniform sampler2D atlas;uniform vec2 uvScale;uniform bool tiled;uniform vec4 tint;uniform vec3 addColor;out vec4 color;
  ${tiledTextureGlsl}
  void main(){color=(tiled?sampleTiled(atlas,uv,uvScale):texture(atlas,uv*uvScale))*vec4(tint.rgb,vertexAlpha);color.rgb=clamp(color.rgb+addColor,0.,1.);}`));
  gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));
  this.vao=gl.createVertexArray();this.buffer=gl.createBuffer();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
  for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,2,gl.FLOAT,false,16,i*8);}
  this.size=gl.getUniformLocation(this.program,'size');this.tint=gl.getUniformLocation(this.program,'tint');
  this.addColor=gl.getUniformLocation(this.program,'addColor');
  this.uvScale=gl.getUniformLocation(this.program,'uvScale');
  this.tiled=gl.getUniformLocation(this.program,'tiled');
  this.edgeAlpha=gl.getUniformLocation(this.program,'edgeAlpha');
  // WebGL2's fixed restart index preserves each original triangle strip,
  // including the interpolation order for overlapping translucent sprites.
  this.pending=new Float32Array(batchCapacity*16);
  this.count=0;this.batching=false;
  const indices=new Uint16Array(batchCapacity*5);
  for(let i=0;i<batchCapacity;i++){
   const j=i*4;indices.set([j,j+1,j+2,j+3,0xffff],i*5);
  }
  this.indices=gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 }
 draw(vm,texture,{addColor=[0,0,0],snap=false,space='screen',topAlpha=255,bottomAlpha=255,tiled=false}={}){
  if(space!=='screen'&&space!=='world')throw Error('TH06nc: unknown ANM drawing space '+space);
  const gl=this.gl,quad=space==='world'?projectFlatWorldQuad(anmWorldQuad(vm),gl.canvas.height):anmQuad(vm,gl.canvas.height,{snap});if(!quad)return false;
  return this.drawQuad(quad,texture,vm.v.getUint32(0xec,true),{addColor,additive:Boolean(vm.v.getUint32(0xc4,true)&4),topAlpha,bottomAlpha,tiled});
 }
 // The caller holds viewport, depth and clipping fixed between these calls.
 beginBatch(){this.batching=true;}
 endBatch(){this.batching=false;this.flush();}
 flush(){
  const count=this.count;if(!count)return;
  const {texture,color,addColor,additive,topAlpha,bottomAlpha,tiled}=this.batch;
  this.count=0;this.batch=null;
  this.submit(this.pending.subarray(0,count*16),texture,color,addColor,additive,topAlpha,bottomAlpha,tiled,count);
 }
 drawQuad(quad,texture,color=0xffffffff,{addColor=[0,0,0],additive=false,topAlpha=255,bottomAlpha=255,tiled=false}={}){
  if(!this.batching)return this.submit(quad,texture,color,addColor,additive,topAlpha,bottomAlpha,tiled,1);
  const b=this.batch;
  if(b&&(this.count===batchCapacity||texture!==b.texture||color!==b.color||additive!==b.additive||
   topAlpha!==b.topAlpha||bottomAlpha!==b.bottomAlpha||tiled!==b.tiled||
   addColor[0]!==b.addColor[0]||addColor[1]!==b.addColor[1]||addColor[2]!==b.addColor[2]))this.flush();
  if(!this.count)this.batch={texture,color,additive,topAlpha,bottomAlpha,tiled,addColor:[...addColor]};
  this.pending.set(quad,this.count++*16);
  return true;
 }
 submit(quad,texture,color,addColor,additive,topAlpha,bottomAlpha,tiled,count){
  const gl=this.gl;
  gl.useProgram(this.program);gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,quad,gl.STREAM_DRAW);
  gl.uniform2f(this.size,gl.canvas.width,gl.canvas.height);const c=color;
  gl.uniform4f(this.tint,((c>>>16)&255)/255,((c>>>8)&255)/255,(c&255)/255,(c>>>24)/255);
  const alpha=anmVertexAlphas(c,topAlpha,bottomAlpha);gl.uniform2f(this.edgeAlpha,alpha[0]/255,alpha[1]/255);
  gl.uniform3f(this.addColor,addColor[0]/255,addColor[1]/255,addColor[2]/255);
  gl.uniform2f(this.uvScale,...textureUvScale(texture));
  gl.uniform1i(this.tiled,tiled?1:0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.enable(gl.BLEND);
  gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.SRC_ALPHA,additive?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
  if(count===1)gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  else gl.drawElements(gl.TRIANGLE_STRIP,count*5-1,gl.UNSIGNED_SHORT,0);
  return true;
 }
 dispose(){const gl=this.gl;gl.deleteBuffer(this.buffer);gl.deleteBuffer(this.indices);gl.deleteVertexArray(this.vao);gl.deleteProgram(this.program);}
}
