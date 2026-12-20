import {mesh} from './meshes.js'
import {id,lookAt,ortho,mul,vec} from './math.js'
const gl=document.querySelector('canvas').getContext('webgl2',{alpha:false,antialias:true})
const program=gl.createProgram()
function shader(type,src,programTarget=program){
 let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(programTarget,s)
}
const vertex=`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 offset;
layout(location=4) in vec4 size;
layout(location=5) in vec4 color;
layout(location=6) in vec2 mode;
uniform mat4 vp;
out vec3 N,P,local;
out float bevel;
out vec2 U; flat out vec2 M;
out vec4 C;
vec3 rotate(vec3 p){
 float a=offset.w,b=size.w;
 p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;
 p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
 return p;
}
void main(){
 local=pos*size.xyz;
 bevel=1.-max(max(abs(normal.x),abs(normal.y)),abs(normal.z));
 P=offset.xyz+rotate(pos*size.xyz);
 N=normalize(rotate(normal/size.xyz));U=uv;C=color;M=mode;
 gl_Position=vp*vec4(P,1.);
}`
shader(gl.VERTEX_SHADER,vertex)
shader(gl.FRAGMENT_SHADER,`
in vec3 N,P,local;
in float bevel;
uniform sampler2D wearMap,stencil;
uniform highp sampler2DShadow shadowMap;
uniform mat4 sun;
float shadow(){
 vec3 uv=(sun*vec4(P+N*.009,1.)).xyz*.5+.5;
 uv.z-=.00022;
 if(any(greaterThan(abs(uv.xy-.5),vec2(.499))))return 1.;
 vec2 h=vec2(.00032,0.);
 return .25*(texture(shadowMap,uv+vec3(h.xy,0.))+texture(shadowMap,uv-vec3(h.xy,0.))
             +texture(shadowMap,uv+vec3(h.yx,0.))+texture(shadowMap,uv-vec3(h.yx,0.)));
}
in vec2 U; flat in vec2 M;
in vec4 C;
uniform float time,flash;
// Film-only grading uses the actual camera and a moving practical light.
uniform vec4 lens,bulb;
uniform vec3 sky,keyColor,bulbColor;
out vec4 frag;
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 float m=M.x,d=length(U-.5)*2.;
 vec3 col=C.rgb;
 float alpha=C.a;
 if(m==11.){
   col=mix(sky,C.rgb,smoothstep(-2.,17.,P.y));
 }else if(m==12.){
   vec3 n=normalize(local);
   vec2 p=n.xy*.54+vec2(.0018*time,.39);
   float land=texture(wearMap,p*.64).r+.38*texture(wearMap,p*2.2).r;
   float clouds=texture(wearMap,p+vec2(.002*time,.09*sin(n.y*21.))).b;
   float sun=smoothstep(-.18,.65,dot(n,vec3(.85,.47,-.43)));
   float limb=pow(1.-abs(dot(n,normalize(lens.xyz-P))),4.);
   vec3 sea=mix(vec3(.029,.098,.26),vec3(.06,.43,.58),smoothstep(.59,.73,land));
   col=(sea+smoothstep(.5,.79,clouds)*.52)*(.21+.92*sun);
   col+=vec3(.97,.56,.16)*step(.73,land)*step(.88,hash(floor(p*436.)))*(1.-sun);
   col+=limb*vec3(.4,.84,1.3);
 }else if(m==1.||m==2.||m==3.){
 if(d>1.||(m==2.&&d<1.-M.y))discard;
 if(m==3.)alpha*=pow(1.-d,2.);
 }else if(m!=4.){
 vec2 p=m>=5.?P.xz+P.y*vec2(.7,1.3):local.xz+local.y*vec2(.7,1.3)+C.rb;
 vec3 pat=texture(wearMap,p*(m>=5.?.26:.56)).rgb;
 float grime=pat.r-.47;
 float lightMask=shadow();
 float grain=hash(floor(p*195.)),wear=hash(floor(p*42.));
 float light=dot(N,normalize(vec3(-.38,.84,.38)));
 float spec=pow(max(dot(N,normalize(vec3(.12,1.,.2))),0.),22.);
 float chip=smoothstep(.113,.15,grime+.06*(pat.b-.5)+.14*pat.g+min(bevel,.24)*.29);
 col=mix(col,vec3(.2,.235,.25),chip*.89);
 col*=1.-.98*grime-.60*pat.g;
 col+=smoothstep(.12,.27,pat.g)*.085;
 if(m==9.){
   float ink=texture(stencil,U).r;
   col=mix(col,vec3(.064,.088,.105),ink*(1.-chip));
 }
 if(m==8.)col=mix(col,vec3(.095,.115,.13),step(.47,fract(U.x*4.+U.y*1.5)));

 vec3 lit=mix(vec3(.32,.38,.49),vec3(1.14,1.09,1.),floor(max(0.,light)*4.+.65)/4.);
 if(m==5.){
 float x=fract(U.y*38.-time*1.8);
 vec2 tread=fract(vec2(U.x*12.,x*5.))-.5;
 if(abs(tread.x)+.36*abs(tread.y)<.125)col*=1.32;
 if(abs(abs(U.x-.5)-.39)<.012)col*=.4;
 col*=x<.07?.32:x<.12?1.6:1.;
 }
 if(m==6.){
 col*=fract(U.x*23.+U.y*.61)<.49?vec3(.10,.12,.18):vec3(1.);
 col=mix(col,vec3(.32,.285,.26),smoothstep(.05,.148,grime+pat.g*.6));
 }
 if(m==7.){
 float v=length(abs(U-.5)-.448);
 if(v<.024)col*=v<.011?.55:v<.02?.18:1.21;
 vec2 edgeUV=abs(U-.5);
 float border=max(edgeUV.x,edgeUV.y);
 if(border>.475)col*=1.13;
 if(border>.464&&border<.469)col*=.62;
 if(abs(fract(P.x/8.)-.5)>.25&&abs(fract(P.z/8.)-.5)<.25&&border<.402){
 vec2 tile=fract(U*18.)-.5;
 float ridge=abs(tile.x+tile.y*.39)+abs(tile.y)*.37;
 col*=ridge<.126?(tile.x<0.?1.21:.75):.92;
 }
 col=mix(col,vec3(.25,.15,.095),smoothstep(.093,.19,grime+.03*pat.b+max(0.,border-.45)));
 col*=1.-.24*smoothstep(8.65,10.,max(abs(P.x),abs(P.z)));
 if(max(abs(U.x-.5),abs(U.y-.5))>.49)col*=.64;
 col*=.747+.15*wear+.075*sin(p.x*3.+sin(p.y*5.));
 }
 float edge=1.-abs(dot(N,vec3(.5,.707,.5)));
 col=col*lit+spec*.26*(.45+pat.b)+.14*pow(edge,4.);
 col+=min(bevel,.32)*vec3(.24,.28,.32);
 col*=mix(vec3(.46,.52,.64),vec3(1.),lightMask);
 col+=.08*vec3(.22,.69,1.)*max(dot(N,vec3(.75,.2,-.55)),0.);
 col*=.91+.16*grain;
 if(wear>.976&&grain>.6)col*=.64;
 if(m>=5.&&m<=7.)col*=.51+.55*smoothstep(0.,.9,sin(P.x*.7)*.35+cos(P.z*.72)*.3+.63);
 if(lens.w>0.){
   vec3 v=normalize(lens.xyz-P);
   vec3 toLight=bulb.xyz-P;
   float falloff=1.-smoothstep(0.,bulb.w,length(toLight));
   float rim=pow(1.-abs(dot(N,v)),3.);
   vec3 R=reflect(-v,N);
   float edgeLight=pow(max(dot(N,normalize(vec3(.7,.6,-.94))),0.),2.);
   float paint=1.-smoothstep(.29,.62,abs(grime));
   float strip=pow(max(0.,1.-abs(R.y-.49)),18.)+pow(max(0.,1.-abs(R.y-.86)),41.);
   float sheen=pow(max(0.,dot(reflect(-normalize(toLight),N),v)),14.);
   col=col*keyColor*vec3(.84,.88,.94)+rim*vec3(.09,.18,.27);
   col+=vec3(.25,.63,1.)*(edgeLight*.45+strip*.15*paint)*(.45+bevel*2.);
   col+=bulbColor*falloff*sheen*.45;
   col+=bulbColor*falloff*(.055+.72*max(0.,dot(N,normalize(toLight))));
 }
 col=mix(col,vec3(1.),M.y*flash);
 }
 if(lens.w>0.&&m!=11.&&m!=12.){
   float fog=smoothstep(lens.w+.22,lens.w+17.,distance(lens.xyz,P));
   col=mix(col,sky,fog*.93);
 }
 frag=vec4(col,alpha);
}`)
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
gl.useProgram(program)
gl.enable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
const batches={},uniform=k=>gl.getUniformLocation(program,k),vp=uniform('vp'),time=uniform('time')
gl.uniform1f(uniform('flash'),1)
surfaces(gl)
const mark=document.createElement('canvas')
mark.width=512;mark.height=256
const ctx=mark.getContext('2d')
ctx.fillStyle='black';ctx.fillRect(0,0,512,256)
ctx.fillStyle='white'
ctx.font='italic 1000 255px Arial'
ctx.textAlign='center'
ctx.fillText('07',249,219)
for(let i=0;i<7;i++){
 ctx.fillRect(28,52+i*24,53-(i%2)*20,10)
 ctx.fillRect(435,52+i*24,53-(i%2)*20,10)
}
ctx.fillStyle='black';ctx.fillRect(80,126,344,6)
gl.uniform1i(uniform('stencil'),2)
gl.activeTexture(gl.TEXTURE2)
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mark)
gl.generateMipmap(gl.TEXTURE_2D)
const depthProgram=gl.createProgram()
shader(gl.VERTEX_SHADER,vertex,depthProgram)
shader(gl.FRAGMENT_SHADER,'void main(){}',depthProgram)
gl.linkProgram(depthProgram)
if(!gl.getProgramParameter(depthProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(depthProgram))
const lightVP=gl.getUniformLocation(depthProgram,'vp')
const lightMatrix=id(),sun=uniform('sun'),resolution=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),matchMedia('(pointer:coarse)').matches?1024:2048)
const frame=gl.createFramebuffer(),depth=gl.createTexture()
gl.uniform1i(uniform('shadowMap'),1)
gl.activeTexture(gl.TEXTURE1)
gl.bindTexture(gl.TEXTURE_2D,depth)
gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,resolution,resolution)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Shadow target unavailable")
gl.bindFramebuffer(gl.FRAMEBUFFER,null)
// The enamel shop sign is an extruded five-point star.
function signMesh(){
 const data=[],indices=[]
 function edge(i,z){
   const a=Math.PI*i/5,r=i%2?.244:.5
   return [r*Math.sin(a),r*Math.cos(a),z]
 }
 function face(points,n){
   const j=data.length/8
   for(const v of points)data.push(...v,...n,v[0]+.5,v[1]+.5)
   for(let k=2;k<points.length;k++)indices.push(j,j+k-1,j+k)
 }
 for(let i=0;i<10;i++){
   const a=edge(i,.5),b=edge(i+1,.5),c=edge(i,-.5),d=edge(i+1,-.5)
   face([[0,0,.5],b,a],[0,0,1])
   face([[0,0,-.5],c,d],[0,0,-1])
   let x=a[1]-b[1],y=b[0]-a[0],l=Math.hypot(x,y)
   face([a,b,d,c],[x/l,y/l,0])
 }
 return {data:new Float32Array(data),indices:new Uint16Array(indices)}
}
for(let name of ['star','box' ,'block','sphere','pipe','cone','gear','pinion','prow','gem','plane','floor','overlay']){
 let {data,indices}=name==='star'?signMesh():mesh(name==='overlay'||name==='floor'?'plane':name)
 let vao=gl.createVertexArray();gl.bindVertexArray(vao)
 function buffer(type,arr,usage=gl.STATIC_DRAW){let b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,arr,usage);return b}
 function attr(i,n,off,inst=0){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,inst?56:32,off*4);gl.vertexAttribDivisor(i,inst)}
 buffer(gl.ELEMENT_ARRAY_BUFFER,indices);buffer(gl.ARRAY_BUFFER,data)
 attr(0,3,0);attr(1,3,3);attr(2,2,6)
 let instances=new Float32Array(14*4096),buf=buffer(gl.ARRAY_BUFFER,instances.byteLength,gl.DYNAMIC_DRAW)
 attr(3,4,0,1);attr(4,4,4,1);attr(5,4,8,1);attr(6,2,12,1)
 batches[name]={vao,buf,instances,length:indices.length,n:0}
}
export function draw(type,x,y,z,w,h,l,c,a=0,b=0,m=0,q=0,alpha=1){
 // Project a conservative sphere before submitting small off-screen details.
 if(!film&&w<4&&h<4&&l<4){
   const r=(w+h+l)*.55+1.6
   const sx=x*matrix[0]+z*matrix[8]+matrix[12]
   const sy=x*matrix[1]+y*matrix[5]+z*matrix[9]+matrix[13]
   if(Math.abs(sx)>1+r*matrix[0]*1.415||Math.abs(sy)>1+r*matrix[5]*1.415)return
 }
 let group=batches[type],v=group.instances,i=group.n
 if(i>=v.length)throw Error("Instance capacity exceeded for "+type)
 v[i++]=x;v[i++]=y;v[i++]=z;v[i++]=a;v[i++]=w;v[i++]=h;v[i++]=l;v[i++]=b
 v[i++]=(c>>16)/255;v[i++]=(c>>8&255)/255;v[i++]=(c&255)/255;v[i++]=alpha;v[i++]=m;v[i++]=q;group.n=i
}
export const disc=(x,z,r,c,alpha=1,m=1,q=0,y=.018)=>draw('overlay',x,y,z,r*2,1,r*2,c,0,0,m,q,alpha)
export const matrix=id()
// Lower only the combat backing resolution under sustained load. The HUD,
 // orthographic camera, simulation and title remain full scale.
let scale=1,slow=0,fast=0
export function budgetFrame(seconds){
 slow=seconds>.033?slow+1:Math.max(0,slow-1)
 fast=seconds<.019?fast+1:0
 if(slow>=12){scale=Math.max(.68,scale-.16);slow=0}
 if(fast>=180){scale=Math.min(1,scale+.16);fast=0}
}
const maxBuffer=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)
const target=vec(),eye=vec(),view=id()
function resize(width){
 let c=gl.canvas,d=Math.min(1.75,devicePixelRatio,Math.sqrt(3200000/(innerWidth*innerHeight)),maxBuffer/Math.max(innerWidth,innerHeight))*(width>=21?scale:1)
 if(c.width!==Math.round(innerWidth*d)||c.height!==Math.round(innerHeight*d)){c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);gl.viewport(0,0,c.width,c.height)}
 return c
}
let film=null
const lens=uniform('lens'),keyColor=uniform('keyColor'),sky=uniform('sky'),bulb=uniform('bulb'),bulbColor=uniform('bulbColor')
export function camera(x,z,width){
 film=null
 const c=resize(width)
 target[0]=x;target[1]=0;target[2]=z;eye[0]=x+25;eye[1]=35.35534;eye[2]=z+25
 mul(ortho(width,width*c.height/c.width),lookAt(eye,target,view),matrix)
}
// Keep the same vertical composition on wide screens and protect both
// subjects on narrow displays. Angles are in radians, positive pitch looks down.
export function filmCamera(x,y,z,width,yaw,pitch,grade,light,{focus=0,aperture=2.7,flash=0,exposure=1,zoom=1}={}){
 const c=resize(0),aspect=c.width/c.height
 const range=width*1.15*zoom
 const size=width*Math.max(1,aspect/1.86)
 const cx=range*Math.cos(pitch)
 target[0]=x;target[1]=y;target[2]=z
 eye[0]=x+cx*Math.sin(yaw);eye[1]=y+range*Math.sin(pitch);eye[2]=z+cx*Math.cos(yaw)
 const near=.08,far=90,k=2*range/size
 mul([k,0,0,0,0,k*aspect,0,0,0,0,-(far+near)/(far-near),-1,0,0,-2*far*near/(far-near),0],lookAt(eye,target,view),matrix)
 film={range,grade,light,yaw,pitch,focus,aperture,flash,exposure}
}
export function glow(x,y,z,diameter,color,alpha){
 draw('overlay',x,y,z,diameter,1,diameter,color,film.yaw,Math.PI/2-film.pitch,3,0,alpha)
}
const groups=Object.values(batches)
export function render(t){
 let close=film?film.range<13:matrix[0]>.09
 let X=close?target[0]:0,Z=close?target[2]:0,w=close?16:34
 mul(ortho(w,w,0,65),lookAt([X-12,27,Z+12],[X,0,Z]),lightMatrix)
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
 gl.viewport(0,0,resolution,resolution)
 gl.useProgram(depthProgram)
 gl.uniformMatrix4fv(lightVP,false,lightMatrix)
 gl.clear(gl.DEPTH_BUFFER_BIT)
 gl.enable(gl.POLYGON_OFFSET_FILL)
 gl.polygonOffset(1.3,2)
 for(let g of groups){
   if(!g.n)continue
   gl.bindBuffer(gl.ARRAY_BUFFER,g.buf)
   gl.bufferSubData(gl.ARRAY_BUFFER,0,g.instances,0,g.n)
   if(g===batches.overlay||g===batches.plane||g===batches.floor)continue
   gl.bindVertexArray(g.vao)
   gl.drawElementsInstanced(gl.TRIANGLES,g.length,gl.UNSIGNED_SHORT,0,g.n/14)
 }
 gl.disable(gl.POLYGON_OFFSET_FILL)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 if(film&&!filmLens)filmLens=makeLens()
 const develop=film&&filmLens.begin()
 gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
 gl.useProgram(program)
 if(film){
   const {range,grade,light}=film
   gl.uniform4f(lens,eye[0],eye[1],eye[2],range)
   gl.uniform3fv(sky,grade.haze)
   gl.uniform3fv(keyColor,grade.tint)
   gl.uniform4f(bulb,light[0],light[1],light[2],light[3])
   gl.uniform3fv(bulbColor,light[4])
 }else gl.uniform4f(lens,0,0,0,0)
 gl.uniformMatrix4fv(sun,false,lightMatrix)
 gl.uniformMatrix4fv(vp,false,matrix);gl.uniform1f(time,t)
 if(film)gl.clearColor(...film.grade.haze,1)
 else gl.clearColor(.045,.06,.08,1)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 for(let g of groups){
 if(!g.n)continue
 if(g===batches.overlay){gl.enable(gl.BLEND);gl.depthMask(false)}
 gl.bindVertexArray(g.vao)
 gl.drawElementsInstanced(gl.TRIANGLES,g.length,gl.UNSIGNED_SHORT,0,g.n/14)
 g.n=0
 }
 gl.depthMask(true);gl.disable(gl.BLEND)
 if(develop)filmLens.finish(t,film)
}
// A tileable four-channel wear map generated once. Red holds corrosion,
// green holds fine scratches and blue is the height of the rolled grain.
export function surfaces(gl) {
 const n=1024
 let seed=3729
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pixels=new Uint8Array(n*n*4)
 for(let i=0;i<pixels.length;i+=4){
   pixels[i+2]=rand()*255
   pixels[i+3]=255
 }
 for(let cells=4;cells<=512;cells*=2){
   let values=Float32Array.from({length:cells*cells},rand)
   function cell(x,y){return values[(y%cells)*cells+x%cells]}
   for(let y=0;y<n;y++){
     let b=y*cells/n,j=b|0,v=b-j
     for(let x=0;x<n;x++){
       let a=x*cells/n,i=a|0,u=a-i
       let top=cell(i,j)*(1-u)+cell(i+1,j)*u
       let bottom=cell(i,j+1)*(1-u)+cell(i+1,j+1)*u
       pixels[(y*n+x)*4]+=Math.round(30*(top*(1-v)+bottom*v))
     }
   }
 }
 for(let i=0;i<750;i++){
   let x=rand()*n,y=rand()*n,a=rand()*6.28
   let length=3+rand()**5*137
   for(let k=0;k<length;k++){
     x+=Math.cos(a);y+=Math.sin(a);a+=(rand()-.5)*.08
     if(rand()<.88)pixels[4*((Math.floor(y)&1023)*n+(Math.floor(x)&1023))+1]=80+rand()*175
   }
 }
 const texture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
}
// Film stock. Render the scene once to color and depth, then use the camera's
// actual focal plane for defocus. Only cinematic frames use these targets.
function makeLens(){
 const program=gl.createProgram(),vao=gl.createVertexArray()
 shader(gl.VERTEX_SHADER,`
 out vec2 uv;
 void main(){
   uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   gl_Position=vec4(uv*2.-1.,0.,1.);
 }`,program)
 shader(gl.FRAGMENT_SHADER,`
 in vec2 uv;
 uniform sampler2D picture;
 uniform highp sampler2D depthImage;
 uniform vec4 optics;
 uniform vec3 timing;
 out vec4 outputColor;
 float zAt(vec2 pos){return 7.2/(90.-texture(depthImage,pos).r*89.92);}
 float luma(vec3 c){return dot(c,vec3(.23,.67,.1));}
 float noise(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 highlight(vec2 pos,float level){
   vec3 c=textureLod(picture,pos,level).rgb;
   float peak=max(c.r,max(c.b,c.g));
   return c*c*smoothstep(.52,.96,peak);
 }
 void main(){
   vec2 px=optics.xy;
   float z=zAt(uv),d=1.-optics.z/z;
   float random=noise(gl_FragCoord.xy);
   float blur=clamp((abs(d)-.074)*optics.w,0.,1.);
   vec2 circle=vec2(px.x/px.y,.88)*min(.017,14.*px.y)*blur;
   float level=max(0.,log2(max(1.,circle.y/px.y*.53)));
   vec3 orig=textureLod(picture,uv,0.).rgb;
   vec3 base=orig;
   float ao=0.;
   vec2 dir=vec2(.707,.707);
   for(int i=0;i<8;i++){
     float diff=1.-zAt(uv+dir*vec2(px.x/px.y,1.)*(i%2==0?.006:.017))/z;
     ao+=smoothstep(.002,.018,diff)*(1.-smoothstep(.035,.19,diff));
     dir=mat2(.707,.707,-.707,.707)*dir;
   }
   if(blur>.06){
     float wt=1.;
     dir=vec2(1.,0.);
     for(int i=0;i<12;i++){
       dir=mat2(-.737,.675,-.675,-.737)*dir;
       vec2 off=uv+dir*circle*sqrt((float(i)+.25)/12.);
       vec3 c=textureLod(picture,off,level).rgb;
       float weight=(.6+2.*luma(c)*luma(c))*(d<0.?1.:smoothstep(.87,.98,zAt(off)/z));
       base+=c*weight;wt+=weight;
     }
     base/=wt;
   }
   base*=1.-ao*.056*(1.-blur);
   vec3 bloom=vec3(0.);
   vec2 radius=vec2(px.x/px.y,1.)*.009;
   float lod=clamp(log2(.005/px.y),1.,4.);
   for(int i=0;i<8;i++){
     bloom+=highlight(uv+dir*radius,lod+.6)*.061;
     bloom+=highlight(uv+dir*radius*3.1,lod+2.5)*.034;
     dir=mat2(.707,.707,-.707,.707)*dir;
   }
   for(int i=-3;i<=3;i++){
     bloom+=highlight(uv+vec2(float(i)*.021,0.),lod+.8)*(.048-.009*float(abs(i)));
   }
   float lum=luma(base);
   base=mix(vec3(lum),base,1.12);
   base=base*(1.22+.09*lum)-.063;
   base+=vec3(.013,.033,.064)*(1.-smoothstep(.03,.67,lum));
   base+=bloom*vec3(.65,.55,.56);
   vec2 lens=uv*2.-1.;
   float falloff=dot(lens,lens);
   base*=1.-.31*smoothstep(.29,1.68,falloff);
   base+=timing.y*vec3(1.,.65,.31);
   base=max(vec3(0.),base*timing.z);
   base=mix(base,1.-.26*exp(-max(base-.74,vec3(0.))*3.85),step(.74,base));
   float grain=noise(gl_FragCoord.xy+floor(timing.x*24.)*1.72);
   outputColor=vec4(base+(grain-.5)*.022,1.);
 }`,program)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 const u=n=>gl.getUniformLocation(program,n)
 const optics=u('optics'),timing=u('timing')
 gl.useProgram(program)
 gl.uniform1i(u('picture'),3);gl.uniform1i(u('depthImage'),4)
 const target=gl.createFramebuffer(),color=gl.createTexture(),depth=gl.createTexture()
 let w,h,ok
 const bind=(tex,id)=>{gl.activeTexture(gl.TEXTURE0+id);gl.bindTexture(gl.TEXTURE_2D,tex)}
 return {
   begin(){
     gl.bindFramebuffer(gl.FRAMEBUFFER,target)
     if(w!==gl.canvas.width||h!==gl.canvas.height){
       w=gl.canvas.width;h=gl.canvas.height
       for(const tex of [color,depth]){
         const rgb=tex===color
         bind(tex,rgb?3:4)
         gl.texImage2D(gl.TEXTURE_2D,0,rgb?gl.RGBA8:gl.DEPTH_COMPONENT24,w,h,0,rgb?gl.RGBA:gl.DEPTH_COMPONENT,rgb?gl.UNSIGNED_BYTE:gl.UNSIGNED_INT,null)
         gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,rgb?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST)
         gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,rgb?gl.LINEAR:gl.NEAREST)
         for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
         gl.framebufferTexture2D(gl.FRAMEBUFFER,rgb?gl.COLOR_ATTACHMENT0:gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0)
       }
       ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
     }
     if(!ok)gl.bindFramebuffer(gl.FRAMEBUFFER,null)
     return ok
   },
   finish(t,f){
     gl.bindFramebuffer(gl.FRAMEBUFFER,null)
     gl.disable(gl.DEPTH_TEST)
     bind(color,3);gl.generateMipmap(gl.TEXTURE_2D)
     gl.useProgram(program);gl.bindVertexArray(vao)
     gl.uniform4f(optics,1/w,1/h,f.range+f.focus,f.aperture)
     gl.uniform3f(timing,t,f.flash,f.exposure)
     gl.drawArrays(gl.TRIANGLES,0,3)
     gl.enable(gl.DEPTH_TEST)
   }
 }
}
let filmLens
