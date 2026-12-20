import {sub,norm,cross,dot} from './math.js'
export function mesh(type){
 const data=[],indices=[]
 function face(...v){
 let n=norm(cross(sub(v[1],v[0]),sub(v[2],v[0])))
 if(dot(n,v[0])<0){v.reverse();n=norm(cross(sub(v[1],v[0]),sub(v[2],v[0])))}
 let j=data.length/8
 v.forEach(p=>data.push(...p,...n,p[0]+.5,p[2]+.5))
 for(let i=2;i<v.length;i++)indices.push(j,j+i-1,j+i)
 }
 const signs=[-1,1],rot=([x,y,z])=>[y,z,x]
 if(type==='plane')face([-.5,0,-.5],[-.5,0,.5],[.5,0,.5],[.5,0,-.5])
 else if(type==='gear'||type==='pinion'){
   // Four vertices per tooth, with shorter tip arcs than root gaps.
   const teeth=type==='gear'?12:8
   function point(i,y){
     const phase=i%4,angle=(Math.floor(i/4)+[-.26,-.15,.15,.26][phase])*2*Math.PI/teeth
     const radius=(phase===1||phase===2)?.5:.5*(teeth-1)/(teeth+1)
     return [radius*Math.sin(angle),y,radius*Math.cos(angle)]
   }
   for(let i=0;i<teeth*4;i++){
     face(point(i,-.5),point(i+1,-.5),point(i+1,.5),point(i,.5))
     for(const y of [-.5,.5])face([0,y,0],point(i,y),point(i+1,y))
   }
 }
 else if(type==='prow'){
 for(let y of signs)face([-.5,y/2,-.5],[.5,y/2,-.5],[0,y/2,.65])
 for(let s of signs)face([s/2,-.5,-.5],[s/2,.5,-.5],[0,.5,.65],[0,-.5,.65])
 face([-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5])
 }else if(['sphere','gem','pipe','cone'].includes(type)){
 let count=type==='gem'?4:16,rows=type==='sphere'?10:type==='gem'?2:1
 function point(i,j){let a=i*2*Math.PI/count,b=Math.PI*j/rows,r=rows===1?(type==='cone'&&j?0:.5):Math.sin(b)*.5;return [Math.cos(a)*r,Math.cos(b)*.5,Math.sin(a)*r]}
 for(let i=0;i<count;i++){
 for(let j=0;j<rows;j++){
 let v=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)]
 if(rows>1&&j===0)v.shift()
 if(j===rows-1&&(rows>1||type==='cone'))v.pop()
 face(...v)
 }
 if(rows===1)for(let j of [0,1])if(!j||type==='pipe')face([0,.5-j,0],point(i,j),point(i+1,j))
 }
 }else{
 let h=.5,l=type==='box'?h:.39
 for(let i=0;i<3;i++){
 let F=(...v)=>face(...v.map(p=>i===0?p:i===1?rot(p):rot(rot(p))))
 for(let s of signs){
 F([s*h,l,l],[s*h,l,-l],[s*h,-l,-l],[s*h,-l,l])
 if(l<h)for(let t of signs)F([s*h,t*l,l],[s*h,t*l,-l],[s*l,t*h,-l],[s*l,t*h,l])
 }}
 if(l<h)for(let a of signs)for(let b of signs)for(let c of signs)face([a*h,b*l,c*l],[a*l,b*h,c*l],[a*l,b*l,c*h])
 }
 return {data:new Float32Array(data),indices:new Uint16Array(indices)}
}
