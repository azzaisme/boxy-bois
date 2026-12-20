import {draw,disc} from './renderer.js'
import {model,rod,bolt,cog,turbine,rayLength} from './scene.js'
const pi=Math.PI, tau=2*pi, sides=[-1,1]
const black=0x101720,iron=0x324252,steel=0x657685,chrome=0xc3caca,amber=0xffaf20
const red=0xff471b,hot=0xffde6b,cool=0x4bffff,white=0xffffe4
const colors=[0xed561f,0x159caa,0xc03717,0x7946bc,0x9c1a2b]
const lit=(B,x,y,z,w,h,l,c,type='block',a=0,p=0)=>B(x,y,z,w,h,l,c,type,a,p,4)
const discLayer=(B,x,y,z,w,h,c)=>B(x,y,z,w,h,w,c,'pipe')

function paintDanger(b,t){
  const live=b.state==='attack'
  if(!live&&b.state!=='telegraph')return
  const u=1-b.timer/b.duration
  const tint=live?hot:red
  const alpha=live?.95:.68+.16*Math.sin(t*12)
  const {x,z}=b
  function ring(X,Z,r,fill){
    disc(X,Z,r,red,live?.62:.24)
    disc(X,Z,r,tint,alpha,2,.053,.042)
    if(fill&&!live)disc(X,Z,r*(.12+.88*u),hot,.82,2,.035,.048)
  }
  switch(b.attack){
    case 'decree':
      disc(x,z,24,red,live?.52:.15)
      for(const d of sides){
        const y=2.54+.19*Math.sin(t*4)
        draw(['sphere','prow','block'][b.demand],x+d*2.73,y,z,1.25,b.demand===2?.61:1.25,1.25,hot,t*2,0,4)
      }
      break
    case 'toll':
      disc(x,z,7.64,red,live?.82:.38,2,1-b.radius/7.64,.032)
      disc(x,z,b.radius,cool,1,2,.052,.042)
      disc(x,z,7.64,tint,1,2,.03,.041)
      break
    case 'collapse':{
      const r=live?b.radius:18-10*u
      disc(x,z,r+.88,tint,alpha,2,1.76/(r+.88),.051)
      if(!live)disc(x,z,r-2,red,.46,2,.08,.055)
      break
    }
    case 'tide':
      if(!live){
        for(let j=0;j<3;j++)disc(x,z,b.r+.15+((u+j/3)%1)*3.7,red,alpha,2,.065)
      }else{
        const edge=b.radius+.5
        disc(x,z,edge,red,.83,2,1/edge,.033)
        disc(x,z,edge,hot,1,2,.19/edge,.039)
        disc(x,z,b.radius,0xd8fcff,.48,2,.24/b.radius,.35)
      }
      break
    case 'drag':case 'freeze':case 'suction':case 'press':
      ring(x,z,b.radius,true)
      if(b.attack==='suction'&&!live){
        for(let i=0;i<3;i++)disc(x,z,b.r+((1-u+i/3)%1)*6,0xff822c,.64,2,.029,.037)
      }
      break
    case 'judgement':{
      // One clear center refuge with visible chevrons pointing into it.
      disc(x,z,30,red,live?.79:.34,2,1-b.radius/30,.031)
      disc(x,z,b.radius,cool,1,2,.065,.043)
      for(let i=0;i<12;i++){
        const a=i*pi/6,d=b.radius+.72-.33*u
        draw('prow',x+d*Math.sin(a),.057,z+d*Math.cos(a),.62,.024,.72,white,a+pi,0,4)
      }
      break
    }
    case 'sweep':
      for(let j=0;j<b.arms;j++){
        const a=b.a+tau*j/b.arms
        const len=rayLength(x,z,a)
        const X=x+len*.5*Math.sin(a),Z=z+len*.5*Math.cos(a)
        draw('overlay',X,.05,Z,.38,1,len,red,a,0,4,0,alpha)
        draw('box',X,1.19,Z,live?.15:.038,live?.15:.038,len,tint,a,0,4)
        for(let k=0;k<3;k++){
          const theta=a+b.spin*(.15+k*.17),reach=Math.min(6.3,rayLength(x,z,theta))
          draw('overlay',x+reach*.5*Math.sin(theta),.039,z+reach*.5*Math.cos(theta),.065,1,reach,red,theta,0,4,0,.42)
        }
      }
      break
    case 'mortar':case 'stamp':case 'leap':case 'bloom':
      for(const point of b.points){
        ring(point.x,point.z,point.r,true)
        if(!live){
          const height=.4+8*(1-u)
          draw('gem',point.x,height,point.z,.36,.68,.36,hot,t*3,0,4)
          for(let j=0;j<2;j++)draw('overlay',point.x,.061,point.z,.08,1,1.12,hot,j*pi/2,0,4)
        }
      }
      break
    case 'ram':if(!live)ring(x+b.reach*Math.sin(b.lock),z+b.reach*Math.cos(b.lock),b.r,false);break
  }
  for(const line of b.lines){
    const {x:X,z:Z,a,r,len}=line
    if(b.attack==='harpoons'){
      const startX=X-.5*len*Math.sin(a),startZ=Z-.5*len*Math.cos(a)
      draw('block',startX,.339,startZ,.638,.664,.797,iron,a)
      draw('prow',startX,.739,startZ,.493,.244,1.112,hot,a,0,4)
    }
    if(live&&r<.1)continue
    draw('overlay',X,.042,Z,2*r,1,len,red,a,0,4,0,r<.1?.88:live?.79:.32)
    if(r<.1)continue
    for(const side of sides){
      const dx=side*r*Math.cos(a),dz=-side*r*Math.sin(a)
      draw('overlay',X+dx,.049,Z+dz,.087,1,len,tint,a,0,4,0,alpha)
    }
    if(live&&b.attack!=='ram') {
      draw('box',X,.21,Z,.099,.42,len,hot,a,0,4)
      draw('box',X,.07,Z,r*1.6,.09,len,red,a,0,4)
    }else if(!live&&u>0){
      draw('overlay',X,.052,Z,2*r*u,1,len,0xffab24,a,0,4,0,.23)
    }
  }
}

// The two raised cylinder caps are the modules shown on the boss gauge.
// When broken, only the severed roots and sparking cables remain.
function cap(B,b,i,x,y,z,t,size=.83){
  const part=b.parts[i]
  const s=part.flash>0?white:cool
  discLayer(B,x,y,z,size,.173,black)
  discLayer(B,x,y+.096,z,size*.87,.089,steel)
  lit(B,x,y+.146,z,size*.74,.064,size*.74,s,'pipe')
  discLayer(B,x,y+.19,z,size*.53,.064,black)
  lit(B,x,y+.235,z,size*.36,.053,size*.36,white,'pipe')
  for(let j=0;j<3;j++){
    const a=t*1.45+j*tau/3
    B(x+Math.sin(a)*size*.415,y+.174,z+Math.cos(a)*size*.415,size*.153,.092,size*.145,iron,'block',a)
  }
}
function damaged(B,x,y,t,d){
  discLayer(B,x,y,0,.68,.3,black)
  cog(B,x,y+.147,0,.596,t*.41)
  for(let j=0;j<3;j++){
    const X=x+.08*d*j,Z=.16*(j-1)
    rod(B,x,y,0,X,y+.47,Z,.079,iron)
    if(Math.cos(t*11+j)>.54)lit(B,X,y+.51,Z,.09,.16,.09,amber,'gem')
  }
}

function optic(B,b,y,z,w){
  const warn=b.state==='telegraph',exposed=b.stage===2
  B(0,y,z,w*1.26,w*.53,.38,black)
  B(0,y+.23*w,z,w*1.32,w*.16,.46,steel)
  lit(B,0,y,z+.188,w,.18*w,.059,warn?hot:red)
  lit(B,0,y,z+.216,w*.36,.174*w,.068,white)
  if(exposed){
    lit(B,0,y-.44*w,z+.03,.59*w,.58*w,.43*w,cool,'gem',b.age*3)
    lit(B,0,y+.349*w,z,.84*w,.096,.34,cool)
  }
}
function tread(B,x,s,w){
  B(x,.48,0,w,.96,2.84,black)
  for(let j=-5;j<=5;j++){
    const z=j*.249+(s%.249+.249)%.249-.121
    B(x,.457,z,w+.055,.711,.186,iron)
    B(x,.85,z,w*.87,.121,.134,steel)
  }
  B(x,1,0,w*1.18,.33,2.71,0x465567)
  for(const j of sides)B(x,.99,1.389*j,w*.92,.192,.082,amber,'box',0,0,8)
}

function jaw(B,b,t,wind){
  B(0,.817,0,2.58,1.19,2.28,iron)
  B(0,1.39,-.19,2.02,.86,1.97,colors[0])
  turbine(B,0,1.847,-.35,1.45,t)
  optic(B,b,1.49,.91,1.38)
  B(0,.76,1.21,2.12,.82,.43,black)
  for(let j=-3;j<=3;j++)B(.236*j,.76,1.465,.105,.59,.15,chrome)
  for(const d of sides){
    const x=d*1.27
    tread(B,x,b.travel,.68)
    if(!b.parts[d>0?1:0].hp){damaged(B,x,1.316,t,d);continue}
    B(x,1.403,-.28,.96,.824,1.76,colors[0])
    B(x,1.781,-.71,1.01,.167,.428,amber,'box',0,0,8)
    cap(B,b,d>0?1:0,x,1.848,-.115,t)
    const extension=wind*.37
    rod(B,x,1.35,.18,x,1.15,1.41+extension,.26,steel)
    rod(B,x,1.35,.18,x,1.25,.916,.378,black)
    B(x,1.119,1.34+extension,.72,.783,.934,colors[0])
    cog(B,x,1.512,1.222+extension,.625,d*t*4)
    const dz=1.71+extension
    B(x-d*.161,.884,dz,.76,.797,.349,steel,'block',-d*.43)
    for(let i=0;i<3;i++)B(x-d*.532,.617+i*.249,dz-.13,.53,.191,.552,chrome,'prow',-d*1.9)
  }
}

function pump(B,b,t,wind){
  const aqua=colors[1]
  for(let i=0;i<8;i++){
    const a=i*pi/4+t*.53
    const reach=1.58+.14*Math.sin(t*4+i)
    const X=Math.sin(a)*reach,Z=Math.cos(a)*reach
    rod(B,0,.87,0,X,.24,Z,.284,iron)
    discLayer(B,X,.235,Z,.53,.31,aqua)
    discLayer(B,X,.4,Z,.32,.107,chrome)
  }
  discLayer(B,0,.59,0,2.91,.617,iron)
  discLayer(B,0,.91,0,2.647,.24,aqua)
  B(0,1.405,0,2.354,1.716,2.296,aqua,'sphere')
  discLayer(B,0,1.54,0,2.379,.197,steel)
  turbine(B,0,2.114,0,1.719,t*(wind?1.87:.96))
  optic(B,b,1.357,1.122,1.24)
  for(const d of sides){
    let x=d*1.254
    if(!b.parts[d>0?1:0].hp){damaged(B,x,.97,t,d);continue}
    const y=1.471+.084*Math.sin(t*3+d)+wind*.217
    rod(B,d*.655,1,0,x,y,0,.496,steel)
    discLayer(B,x,y,0,1.149,1.197,iron)
    discLayer(B,x,y,0,1.207,.791,aqua)
    for(const j of sides)discLayer(B,x,y+.43*j,0,1.225,.079,chrome)
    cap(B,b,d>0?1:0,x,y+.642,0,t,1.028)
    B(x,y,.563,.82,.424,.82,black,'pipe',0,pi/2)
    B(x,y,.795,.632,.142,.632,chrome,'pipe',0,pi/2)
    lit(B,x,y,.878,.489,.066,.489,wind?hot:0x439eae,'pipe',0,pi/2)
  }
}

function forge(B,b,t,wind){
  const rust=colors[2]
  discLayer(B,0,1,0,2.481,1.817,iron)
  discLayer(B,0,1.334,0,2.633,.93,rust)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    B(Math.sin(a)*1.23,1.125,Math.cos(a)*1.23,.183,1.475,.193,steel,'block',a)
  }
  discLayer(B,0,1.984,0,2.386,.392,black)
  lit(B,0,2.057,0,2.432,.107,2.432,wind?hot:red,'pipe')
  cog(B,0,2.271,0,1.935,t*.663)
  optic(B,b,1.426,1.406,1.352)
  B(0,.694,1.262,1.537,.741,.317,black)
  for(let j=-2;j<=2;j++)lit(B,j*.241,.648,1.444,.12,.507,.046,j%2?hot:red)
  for(const d of sides){
    const x=d*1.374
    tread(B,x,b.travel,.894)
    B(x,1.428,.163,.879,.623,1.582,rust)
    let lift=wind*.693+.077*Math.sin(t*3+d)
    rod(B,x,1.494,.513,x,lift+.991,1.302,.416,steel)
    B(x,lift+.962,1.431,1.019,1.129,1.068,iron)
    B(x,lift+1.557,1.431,1.008,.138,.907,amber,'box',0,0,8)
    for(let j=-1;j<=1;j++)B(x+.274*j,lift+.83,1.994,.241,.777,.254,steel)
    if(!b.parts[d>0?1:0].hp){damaged(B,x,1.792,t,d);continue}
    discLayer(B,x,2.289,-.649,1.013,1.693,black)
    discLayer(B,x,2.279,-.649,1.094,1.051,rust)
    for(const k of sides)discLayer(B,x,2.26+k*.547,-.649,1.162,.177,steel)
    cap(B,b,d>0?1:0,x,3.192,-.649,t,.992)
    for(let j=0;j<3;j++){
      const u=(t*1.37+j*.333+d*.061)%1
      const size=.345*(1-u)
      if(u>0&&size>.023)B(x+Math.sin(t*2+j)*.139,3.46+u*1.131,-.87-u*.49,size,size,size,steel,'sphere')
    }
  }
}

function satellite(B,b,t,wind){
  const violet=colors[3]
  B(0,1.61,0,2.477,2.005,2.477,violet,'sphere')
  discLayer(B,0,1.157,0,2.32,.319,iron)
  lit(B,0,1.17,0,2.35,.083,2.35,0xff80ed,'pipe')
  cog(B,0,2.401,0,1.896,t*1.32)
  B(0,2.647,0,.73,.946,.73,iron,'pipe')
  lit(B,0,3.084,0,.476,.514,.476,wind?white:red,'gem',t*2)
  for(let i=0;i<6;i++){
    const a=t*1.36+i*pi/3,x=Math.sin(a),z=Math.cos(a)
    B(1.411*x,.84,1.411*z,.651,.193,1.294,violet,'prow',a+.32)
    lit(B,1.488*x,.932,1.488*z,.079,.022,.519,0xffb3f5,'box',a+.32)
  }
  optic(B,b,1.647,1.136,1.302)
  for(const d of sides){
    const x=d*1.588
    if(!b.parts[d>0?1:0].hp){damaged(B,x*.69,1.654,t,d);continue}
    rod(B,.69*d,1.536,0,x,1.918,0,.259,steel)
    B(x,1.88,0,.895,.94,2.811,black,'block',0,d*.132)
    B(x,1.954,0,.997,.699,2.724,violet,'block',0,d*.132)
    cap(B,b,d>0?1:0,x,2.419,0,t,.889)
    for(const end of sides){
      const h=2.221-end*d*.132
      B(x,h,end*.923,.843,.159,.763,steel)
      for(let j=-1;j<=1;j++)lit(B,x,h+.099,end*.923+j*.167,.663,.047,.068,wind?hot:0xe886ff,'box')
      B(x,1.91,end*1.493,.71,.238,.71,iron,'pipe',0,pi/2)
      lit(B,x,1.91,end*1.636,.489,.122,.489,red,'pipe',0,pi/2)
    }
  }
}

function foreman(B,b,t,wind){
  const paint=colors[4]
  for(let i=0;i<6;i++){
    const a=i*pi/3+t*.22
    const x=Math.sin(a),z=Math.cos(a)
    rod(B,x*.74,1,z*.74,x*1.588,.267,z*1.588,.333,steel)
    B(x*1.588,.321,z*1.588,.623,.588,.838,iron,'block',a)
    B(x*1.588,.544,z*1.588,.62,.189,.737,paint,'block',a)
  }
  discLayer(B,0,.778,0,3.198,.57,black)
  cog(B,0,1.051,0,3.117,t*.735)
  B(0,1.825,0,2.34,1.866,2.33,paint)
  B(0,1.188,1.232,1.814,.724,.229,black)
  for(let i=-3;i<=3;i++)B(.218*i,1.164,1.39,.109,.611,.179,amber)
  optic(B,b,2.037,1.161,1.586)
  B(0,2.518,1.211,2.391,.349,.523,black)
  B(0,2.652,1.194,2.417,.096,.547,amber)
  for(let i=-1;i<=1;i++)bolt(B,i*.81,2.709,1.217,.181)
  discLayer(B,0,2.81,0,2.164,.41,black)
  for(let i=0;i<9;i++){
    const a=i*tau/9+t*.45
    B(Math.sin(a)*.96,3.148,Math.cos(a)*.96,.354,.845,.301,amber,'block',a)
  }
  discLayer(B,0,3.122,0,1.79,.172,steel)
  lit(B,0,3.359,0,1.114,1.513,1.114,b.stage===2?cool:red,'gem',t*2)
  for(const d of sides){
    const x=d*1.624
    if(!b.parts[d>0?1:0].hp){damaged(B,x*.71,1.986,t,d);continue}
    const lift=.178*Math.sin(3*t+d)+wind*.523
    rod(B,.794*d,1.896,-.567,x,2+lift,-.871,.542,steel)
    rod(B,x,2+lift,-.871,x,1.68+lift,1.077,.689,black)
    B(x,2.069+lift,-.5,1.186,1.231,1.528,paint)
    cap(B,b,d>0?1:0,x,2.731+lift,-.492,t,1.069)
    for(let i=-1;i<=1;i++)B(x+i*.263,2.018+lift,.539,.152,.512,.871,amber)
    B(x,1.488+lift,1.128,1.145,.978,.963,iron)
    for(const k of sides){
      const offset=.328+wind*.161
      B(x+offset*k,1.456+lift,1.746,.387,.781,.77,paint,'block',k*wind*.54)
      B(x+offset*k*.898,1.412+lift,2.104,.313,.55,.415,chrome,'prow',-k*.68)
    }
  }
}

// Working gear and fairings are grouped by profession. Trains ride bogies,
// aerial tools hang from gimbals and salvage engines walk on telescoping feet.
const livery=[
  0x179996,0xb58af1,0xe53e13,0xd29d3a,0x31639b,
  0x679626,0xfce642,0x9b2435,0xa6e7fb,0xb56935,
  0xebebd9,0xe6ac17,0x895d91,0x8855c1,0x275c98,
  0xf25328,0x1975ac,0xf25328,0xdfeff6,0xf25328,0x321d56
]
function warden(B,b,t,wind){
  const id=b.guardian,paint=livery[id-5]
  const rook=[20,22,24].includes(id)
  const trains=[7,12,14,17].includes(id)||rook
  const flying=[6,11,15,16,18,19,23,25].includes(id)
  const accent=rook?white:id===25?0xffca44:id===13?0x287dd9:amber
  const signal=b.stage===2?cool:wind?hot:red
  if(trains){
    for(const d of sides){
      const x=d*1.04
      B(x,.61,0,.87,.58,3.38,iron)
      for(let k=-1;k<=1;k++){
        const z=k*1.09
        rod(B,x-.455,.48,z,x+.455,.48,z,.91,black)
        rod(B,x-.49,.48,z,x+.49,.48,z,.75,steel)
        const a=b.travel/.45
        rod(B,x-.53,.48+Math.sin(a)*.21,z+Math.cos(a)*.21,x+.53,.48+Math.sin(a)*.21,z+Math.cos(a)*.21,.16,amber)
      }
      B(x,.814,0,.938,.32,3.33,paint)
      B(.74*d,.61,1.69,1.5,.63,.42,steel,'block',d*.24)
    }
  }else if(flying){
    for(let i=0;i<5;i++){
      const a=i*tau/5+t*.82,x=Math.sin(a),z=Math.cos(a)
      B(x*1.41,.72,z*1.41,.62,.24,1.35,paint,'prow',a+.26)
      lit(B,x*1.17,.41,z*1.17,.25,.61+.14*Math.cos(7*t+i),.25,hot,'gem')
    }
    discLayer(B,0,.69,0,2.07,.54,black)
    lit(B,0,.56,0,2.15,.11,2.15,signal,'pipe')
  }else{
    for(let i=0;i<6;i++){
      const a=tau*i/6+.52,j=(i%2?1:-1)*Math.sin(b.travel*3)
      const x=Math.sin(a),z=Math.cos(a),h=.19+.28*Math.max(0,j)
      rod(B,x*.64,1,z*.64,x*1.59,1.38,z*1.59,.3,steel)
      rod(B,x*1.59,1.38,z*1.59,x*1.89,h,z*1.89,.37,black)
      B(x*1.59,1.32,z*1.59,.42,.4,.74,paint,'block',a)
      B(x*1.89,h,z*1.89,.51,.38,.72,iron,'block',a)
    }
    discLayer(B,0,.79,0,2.8,.64,iron)
  }
  const h=rook?1.44:1.7
  B(0,h-.22,0,2.33,1.45,2.46,black)
  B(0,h,-.065,2.21,1.47,2.437,paint,flying?'sphere':'block')
  B(0,h-.41,1.237,1.67,.58,.247,iron)
  for(let j=-3;j<=3;j++)B(j*.211,h-.402,1.378,.11,.43,.1,accent)
  optic(B,b,h+.16,1.18,1.34)
  discLayer(B,0,h+.6,0,2.21,.234,iron)
  cog(B,0,h+.74,0,1.73,t*.62)
  if(rook){
    // The same visor and two radio aerials identify Rook in every duel.
    B(0,h+.54,1.16,2.15,.155,.46,white)
    B(0,h+.643,1.18,.43,.071,.48,paint)
    for(const d of sides){
      rod(B,.54*d,h+.62,-.55,.83*d,h+1.61,-.92,.094,iron)
      lit(B,.83*d,h+1.61,-.92,.179,.22,.179,amber,'sphere')
    }
    if(id===24&&b.stage<2)for(const d of sides)if(b.parts[d>0?1:0].hp)
      lit(B,d*1.57,4.62,0,.027,4.3,.027,0xf162ff)
  }else if([6,11,16,19,23,25].includes(id)){
    // Crystal chandelier, weather rotor, solar petals, bobbins, lenses, scales.
    let n=id===25?12:id===11?4:8
    for(let j=0;j<n;j++){
      const a=t*(id===11?3:.47)+tau*j/n,x=Math.sin(a),z=Math.cos(a)
      const l=id===16?1.43:id===11?1.5:1.06
      const y=h+1.06+.14*Math.sin(a*3)
      if(id===11||id===16)B(x*l,y,z*l,id===11?.29:.83,.22,1.59,id===11?steel:paint,'prow',a+.23)
      else if(id===19)discLayer(B,x,y,z,.42,.91,chrome)
      else B(x*l,y,z*l,.51,id===25?1.48:.83,.51,j%2?paint:accent,id===23?'sphere':'gem',a)
      lit(B,x*l,y+.19,z*l,.12,.27,.14,signal,'gem',a)
    }
    discLayer(B,0,h+.97,0,.94,.51,iron)
    lit(B,0,h+1.42,0,.78,1.18,.78,signal,'gem',t*2)
  }else if([8,13,15,17].includes(id)){
    for(let j=0;j<5;j++){
      const size=1.72-.22*j
      discLayer(B,0,h+.93+j*.168,0,size,.196,j===0?chrome:paint)
    }
    lit(B,0,h+1.854,0,.456,.38,.456,signal,'sphere')
    if(id===13)for(let j=0;j<7;j++)B(Math.sin(j*.9),h+1.14,Math.cos(j*.9),.42,1.28,.43,white,'gem',j)
  }else{
    turbine(B,0,h+.88,0,1.39,t)
    if(id===9)for(const d of sides){
      rod(B,0,h+.82,-.84,0,h+1.86,-.84,.124,iron)
      B(.446*d,h+1.56,-.82,.79,.44,.14,d===1?white:red,'block',.12*Math.sin(t*4))
    }
  }
  // The job can be read from the silhouette at arena scale.
  if(id===5){ // two booms pulling the net
    for(const d of sides){
      rod(B,d*.71,h+.23,-.91,d*2.54,h+1.18,-1.28,.17,amber)
      rod(B,d*2.54,h+1.18,-1.28,d*2.54,.44,.67,.082,steel)
      B(d*2.54,.44,.67,.33,.55,.51,paint)
    }
  }else if(id===7||id===12){
    for(const d of sides){
      if(id===12)rod(B,d*.79,h+.41,-1,d*1.36,h+1.72,-1,.12,chrome)
      else lit(B,.81*d,h+.66,.83,.34,.31,.31,hot,'sphere')
    }
    if(id===12)B(0,h+1.74,-1,3.3,.18,.61,amber)
    else for(let i=-3;i<=3;i++)B(i*.396,.53,1.94,.27,.67,.8,amber,'prow')
  }else if(id===18){
    for(const d of sides)for(let k=0;k<4;k++){
      const diam=.51+.26*k
      B(d*(.84+k*.48),h+.79+k*.22,-.75,diam,.47,diam,k===3?amber:steel,'pipe',d*pi/2,1.17)
    }
  }else if(id===21){ // wheelhouse
    B(0,h+1.12,0,2.33,.86,1.73,paint)
    for(let j=-2;j<=2;j++)lit(B,j*.408,h+1.14,.88,.31,.44,.104,hot)
    B(0,h+1.64,.04,2.6,.24,1.95,chrome)
    for(const d of sides){
      discLayer(B,d*1.26,h+1.67,-.69,.43,1.23,black)
      discLayer(B,d*1.26,h+2.08,-.69,.49,.33,red)
    }
  }else if(id===25||id===23||id===6){
    const gold=id===25?amber:chrome
    const r=id===25?2.49:2.05
    for(let j=0;j<18;j++){
      const a=t*.63+j*tau/18
      const x=Math.sin(a)*r,z=Math.cos(a)
      B(x,h+1.52+z*r,-1.33,.146,1,.177,gold,'block',pi/2,a+pi/2)
      if(j%3===0)lit(B,x,h+1.52+z*r,-1.29,.31,.51,.36,id===25?hot:cool,'gem',a)
    }
  }
  for(const d of sides){
    const j=d===1?1:0,x=d*1.59,y=h+.06+wind*.35+.111*Math.sin(t*3+d)
    rod(B,.81*d,h,0,x,y,0,.42,steel)
    if(!b.parts[j].hp){damaged(B,x,h,t,d);continue}
    B(x,y,0,1.033,1.044,1.362,iron)
    B(x,y+.05,0,1.12,.658,1.46,paint)
    cap(B,b,j,x,y+.56,0,t,1.01)
    if([5,9,12,19,21].includes(id)){
      const z=1.36+wind*.38
      B(x,y,.859,.55,.26,.84,steel)
      discLayer(B,x,y,z,.95,.74,black)
      for(let i=-1;i<=1;i++)discLayer(B,x,y+i*.226,z,1,.11,i?amber:chrome)
      cog(B,x,y+.413,z,.839,t*3*d)
      if(id===9)for(const k of sides)
        B(x+.34*k,y-.24,z+.47,.43,.27,.87,chrome,'prow',k*.74)
    }else if([10,17,22].includes(id)){
      const z=1.24+wind*.52
      rod(B,x,y,.3,x,y,z,.39,iron)
      B(x,y,z,1.51,.26,1.51,chrome,'gear',d*t*5)
      discLayer(B,x,y+.117,z,.89,.18,paint)
      bolt(B,x,y+.24,z,.37)
    }else if([11,15,16,24].includes(id)){
      for(let i=0;i<3;i++){
        const X=x+d*(.5+i*.295)
        B(X,y+.124*i,-.269*i,.42,.274,2.242-.47*i,i===1?white:paint,'prow',d*.43)
        lit(B,X,y+.125*i,-1.217,.173,.14,.43,hot,'gem')
      }
    }else if([14,20,25].includes(id)){
      const z=1.23+wind*.49
      rod(B,x,y,.41,x,y,z,.43,iron)
      B(x,y,z,1.04,1.41,.77,paint)
      for(let i=-1;i<=1;i++)B(x+.288*i,y,z+.398,.162,1.31,.113,accent)
      if(id===25)discLayer(B,x,y+.778,z,1.22,.18,amber)
    }else{
      for(let i=0;i<3;i++){
        const size=id===18?.55+i*.279:.85-i*.162
        B(x,y,.829+i*.27,size,.286,size,i===1?paint:chrome,'pipe',0,pi/2)
      }
      lit(B,x,y,1.536,.487,.205,.487,signal,id===6||id===13?'gem':'pipe',0,pi/2)
    }
  }
}

const bodies=[jaw,pump,forge,satellite,foreman]
export function drawBoss(g,t){
  const b=g.boss
  if(!b||b.hp<=0)return
  const u=1-b.timer/b.duration
  const landing=b.state==='arrival'?Math.pow(1-u,3)*4:0
  const hover=b.guardian===3?.26+.16*Math.sin(t*3.33):0
  const leap=b.attack==='leap'&&b.state==='telegraph'
  const f=leap?u*u:0
  const X=b.x,Z=b.z
  const lift=leap?Math.sin(pi*f)*3.37:0
  const idle=.04*Math.sin(t*3.8)
  const wind=b.state==='telegraph'?u:0
  const slump=b.state==='stunned'?.22*Math.sin(pi*u):0
  disc(X,Z,b.r*1.21,black,.78)
  disc(X,Z,b.r*1.62,black,.79,3)
  disc(X,Z,b.r*1.24,b.stage===2?cool:red,.9,2,.036)
  paintDanger(b,t)
  const B=model(X,b.y+landing+hover+idle+lift,Z,b.a,1,b.flash>0?.9:0,1+wind*.083-slump)
  const build=bodies[b.guardian]||warden
  build(B,b,t,wind)
}
