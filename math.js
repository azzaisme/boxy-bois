export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), mix=(a,b,t)=>a+(b-a)*t
export const vec=(x=0,y=0,z=0)=>new Float32Array([x,y,z])
function set(o,x,y,z){o[0]=x;o[1]=y;o[2]=z;return o}
export const add=(a,b,o=vec())=>set(o,a[0]+b[0],a[1]+b[1],a[2]+b[2]),
 sub=(a,b,o=vec())=>set(o,a[0]-b[0],a[1]-b[1],a[2]-b[2]),
 scale=(a,s,o=vec())=>set(o,a[0]*s,a[1]*s,a[2]*s),
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len2=a=>dot(a,a),
 norm=(a,o)=>scale(a,1/(Math.sqrt(len2(a))||1),o),
 cross=([x,y,z],[i,j,k],o=vec())=>set(o,y*k-z*j,z*i-x*k,x*j-y*i),
 lerp=(a,b,t,o=vec())=>add(a,scale(sub(b,a,o),t,o),o)
export const id=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
const tmp=id(),f=vec(),r=vec(),u=vec(),up=vec(0,1,0)
export function mul(a,b,o=id()){
 for(let i=0;i<16;i++){let k=i&3,j=i-k;tmp[i]=a[k]*b[j]+a[k+4]*b[j+1]+a[k+8]*b[j+2]+a[k+12]*b[j+3]}
 o.set(tmp);return o
}
export function translate(x,y,z){let m=id();m.set([x,y,z],12);return m}
export function scaling(x,y,z){let m=id();m[0]=x;m[5]=y;m[10]=z;return m}
export function rotateY(a){let m=id();m[0]=m[10]=Math.cos(a);m[8]=Math.sin(a);m[2]=-m[8];return m}
export function lookAt(eye,target,o=id()){
 norm(sub(eye,target,f),f);norm(cross(up,f,r),r);cross(f,r,u)
 o.set([r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-dot(r,eye),-dot(u,eye),-dot(f,eye),1]);return o
}
export function ortho(w,h,n=0,b=100){let m=scaling(2/w,2/h,-2/(b-n));m[14]=-(b+n)/(b-n);return m}
// Invert the orthogonal scaled rows of an affine orthographic camera.
export function ground(m,x,y){
 let a=0,b=0,c=0
 for(let i=0;i<2;i++){let k=((i?y:x)-m[12+i])/(m[i]**2+m[i+4]**2+m[i+8]**2);a+=k*m[i];b+=k*m[i+4];c+=k*m[i+8]}
 return [a-b*m[2]/m[6],c-b*m[10]/m[6]]
}
