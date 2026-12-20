export const dt=1/60,dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z),angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export function push(e,a,s){e.vx+=Math.sin(a)*s;e.vz+=Math.cos(a)*s}
export function move(e,restitution=0){
 for(let axis of ['x','z']){
 let v='v'+axis,edge=10-e.r
 e[axis]+=e[v]*dt
 if(Math.abs(e[axis])>edge){
 let side=Math.sign(e[axis])
 e[axis]=side*edge
 if(e[v]*side>0)e[v]*=-restitution
 }
 }
}
export function separate(a,b,share=.5,bounce=false){
 let d=dist(a,b),depth=a.r+b.r-d
 if(depth<=0)return
 let x=d?(a.x-b.x)/d:1,z=d?(a.z-b.z)/d:0
 a.x+=depth*share*x;a.z+=depth*share*z
 b.x-=depth*(1-share)*x;b.z-=depth*(1-share)*z
 if(bounce){
 let k=Math.min(0,a.vx*x+a.vz*z)*1.86
 a.vx-=x*k;a.vz-=z*k
 }
}

// Separation can displace an already integrated neighbor. Project the entire
// contact set back into the arena before handing it to the renderer.
export function confine(e){
 const edge=10-e.r
 e.x=Math.max(-edge,Math.min(edge,e.x))
 e.z=Math.max(-edge,Math.min(edge,e.z))
}
export function settle(player,bots){
 for(let pass=0;pass<3;pass++){
   for(let i=0;i<bots.length;i++){
     const e=bots[i]
     for(let j=0;j<i;j++){
       const b=bots[j],r=b.r+e.r
       if(Math.abs(e.x-b.x)<r&&Math.abs(e.z-b.z)<r)separate(e,b)
     }
   }
   for(const e of bots){
     if(!player.hop&&!(player.dash&&player.form===1))separate(player,e,0)
     confine(e)
     // A wall can prevent outward displacement. Slide the pinned bot along
     // the wall until its full radius clears the stationary player.
     if(!player.hop&&!(player.dash&&player.form===1)&&dist(player,e)<player.r+e.r-1e-6){
       const edge=10-e.r
       const axis=Math.abs(e.x)>Math.abs(e.z)?'x':'z',side=axis==='x'?'z':'x'
       if(Math.abs(e[axis])>=edge-1e-6){
         const gap=Math.sqrt(Math.max(0,(e.r+player.r)**2-(player[axis]-e[axis])**2))
         let dir=Math.sign(e[side]-player[side])||1
         if(Math.abs(player[side]+dir*gap)>edge)dir*=-1
         e[side]=player[side]+dir*gap
       }
     }
   }
 }
}
