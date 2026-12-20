import {draw,disc,camera as cameraForTitle} from './renderer.js'
const dark=0x17212b,black=0x0b1019,steel=0x566473,silver=0xabb6bc,gold=0xffac13,teal=0x159ba6,cyan=0x57ffff,red=0xec5020
const sides=[-1,1],pi=Math.PI
export function model(x,y,z,a,s=1,flash=0,stretch=1){
 let C=Math.cos(a)*s,S=Math.sin(a)*s
 return (X,Y,Z,w,h,l,c,type='block',yaw=0,pitch=0,mode=0)=>draw(type,x+C*X+S*Z,y+Y*s*stretch,z+C*Z-S*X,w*s,h*s*stretch,l*s,c,a+yaw,pitch,mode,flash)
}
function machinery(B,k,t){
 // Recessed service trench, paired supply pipes and vent cabinets.
 B(0,.21,-2.12,20,.49,.58,black)
 for(let j=0;j<2;j++){
   let y=.6+j*.31
   B(0,y,-2.08,.265,20,.265,j?0x95542e:steel,'pipe',pi/2,pi/2)
   for(let i=-9;i<=9;i+=2)B(i,y,-2.08,.365,.11,.365,dark,'pipe',pi/2,pi/2)
 }
 for(let i=-8;i<=8;i+=4){
   B(i,.818,-2.94,1.933,.888,1.13,dark)
   B(i,1.227,-2.94,1.837,.23,1.05,steel)
   B(i,1.36,-2.94,1.667,.059,.81,black)
   for(let j=-5;j<=5;j++)B(i+j*.13,1.424,-2.94,.071,.113,.663,0x8e969b)
   B(i,1.097,-2.366,.677,.134,.046,0xffb740,'box',0,0,4)
   for(let d of sides){
     let x=i+d*1.376
     B(x,.872,-2.98,.701,1.02,.701,jacket(i,k,d),'pipe')
     for(let j of [-.38,-.16,.18,.479])B(x,.878+j,-2.98,.735,.069,.735,dark,'pipe')
     B(x,1.398,-2.98,.649,.033,.649,steel,'pipe')
     B(x+.168,1.416,-2.955,.142,.055,.142,black,'pipe')
   }
 }
 if(k%2)return
 for(let i=-9;i<10;i+=2){
   for(let d of sides){
     let z=-.93+d*.828
     B(i,.363,z,.218,.485,.24,dark)
     B(i,.498,z,.124,.226,.152,steel)
     B(i,.591,z,.121,.082,.112,0xffc04a,'block',0,0,4)
     for(let j of sides){
       B(i+j*.455,.364,z,.705,.07,.184,black)
       B(i+j*.455,.37,z+.1,.41,.036,.03,0xe88b2c)
     }
     if((i+9)%4===0){
       B(i,.129,z+d*.115,.677,.202,.74,steel)
       B(i,.685,z+d*.114,.128,.57,.535,0x99501a)
       B(i,.917,z+d*.389,.23,.083,.23,silver,'pipe',0,pi/2)
       B(i,.917,z+d*.447,.112,.091,.112,dark,'pipe',0,pi/2)
       B(i,1.23,z+d*.117,.412,.095,.43,dark)
       B(i,1.306,z+d*.117,.303,.083,.305,0xffc44b,'block',0,0,4)
     }
   }
   if((i+9)%4===0){
     B(i,.94,-.93,.236,.898,.236,silver,'pipe',0,pi/2)
     for(let d of sides){
       B(i,.94,-.93+d*.543,.361,.29,.361,0x9f591b,'pipe',0,pi/2)
       B(i,.94,-.93+d*.36,.287,.068,.287,dark,'pipe',0,pi/2)
     }
   }
 }
}
function jacket(i,k,d){return (i/4+k+d)%3?0x27616a:0xb54c20}

// A 20-unit square is the fighting surface in all districts. Moving machinery
// stays behind the lip; the front two banks use low-profile silhouettes.
const districts=[
 {tile:0x646976,void:0x202834,mark:0xffb427},
 {tile:0x416375,void:0x082334,mark:0x41dfeb},
 {tile:0x796456,void:0x2f171a,mark:0xffbc46},
 {tile:0x55537a,void:0x17162f,mark:0xbc98ff},
 {tile:0x5f505d,void:0x280e18,mark:0xffaa7b}
]
function strip(B,x,y,z,w,h,l,c,a=0,b=0){
 B(x,y,z,w,h,l,c,'box',a,b,4)
}
function fence(B,x,z,w,c){
 B(x,.17,z,w,.32,.28,steel)
 B(x,.345,z,w,.082,.21,dark)
 strip(B,x,.39,z,w*.81,.03,.078,c)
 for(const d of sides){
   B(x+d*w*.45,.235,z,.21,.49,.36,dark)
   B(x+d*w*.45,.488,z,.141,.062,.24,silver)
 }
}
function pipes(B,k,color){
 // Exposed insulated utilities run below the handrails.
 for(let j=0;j<2;j++){
   const y=.13+.265*j
   B(0,y,-3.86,.204,20,.204,j?color:steel,'pipe',pi/2,pi/2)
   for(let x=-9;x<10;x+=3)B(x,y,-3.86,.285,.123,.285,dark,'pipe',pi/2,pi/2)
 }
 for(let x=-8;x<=8;x+=4){
   B(x,.28,-3.62,.248,.68,.864,black)
   B(x,.62,-3.62,.362,.069,.825,steel)
   strip(B,x,.68,-3.74,.189,.05,.329,color)
 }
}
function caustics(B,t,k,molten){
 // Two layers of longitudinal ripples at different speeds avoid a rigid sheet.
 B(0,-.58,-1.78,20,.386,3.51,molten?0xb42b0d:0x0d566d,'box',0,0,4)
 for(let j=0;j<13;j++){
   const z=-.406-j*.238
   const y=-.359+.034*Math.sin(t*2+k+j)
   strip(B,0,y,z,19.93,.06,.214,molten?[0xc53913,0xff6721,0xe14812][j%3]:[0x0d6583,0x157492,0x0d6281][j%3])
   for(let i=0;i<5;i++){
     const f=i*119+j*37+k*27
     const x=(i*3.79+j*3.113+k+t*(molten?.72:1.44)*(1+j%2*.35))%18.42-9.21
     const length=.644+.452*Math.sin(f+t*2.527)
     const glint=molten?(i%3?0xff9f2b:0xffcf3a):(i%3?0x259bb3:0x62d5db)
     strip(B,x,y+.056,z,length,.024,.054+Math.sin(f)*.029,glint,.082*Math.cos(f))
   }
 }
}
function floodworks(B,t,k){
 const deep=0x047290,light=0x5efffa
 caustics(B,t,k,false)
 pipes(B,k,deep)
 B(0,-.17,-3.55,20,.542,.413,steel)
 for(let i=0;i<5;i++){
   const x=i*4-8
   fence(B,x,-.06,3.96,i%2?light:0x7abbd7)
   if(i%2===0){
     // Motor-driven sluice wheels, paddles alternately entering the water.
     B(x,-.229,-1.88,3.438,.22,2.308,black)
     B(x,.13,-1.96,.224,3.051,.224,silver,'pipe',pi/2,pi/2)
     for(let j=0;j<8;j++){
       const a=(i%4===0?1:-1)*t*1.27+j*pi/4
       B(x,.13+.879*Math.cos(a),-1.96+.879*Math.sin(a),2.39,.239,.46,j%2?deep:0x3a9eb6,'block',0,a)
       B(x,.13+.99*Math.cos(a),-1.96+.99*Math.sin(a),2.365,.068,.434,0x81adbc,'box',0,a)
     }
     for(const d of sides){
       const X=x+d*1.24
       B(X,.124,-1.96,1.842,.129,1.842,dark,'pipe',pi/2,pi/2)
       B(X+d*.091,.124,-1.96,1.612,.115,1.612,deep,'pipe',pi/2,pi/2)
       B(X+d*.17,.124,-1.96,.783,.147,.783,steel,'pipe',pi/2,pi/2)
       B(X+d*.213,.124,-1.96,.314,.129,.314,light,'pipe',pi/2,pi/2,4)
       B(X+d*.25,-.037,-1.96,.202,.522,.95,steel)
       for(let j=0;j<4;j++){
         const a=t*1.27+j*pi/2+(d===1?.2:0)
         strip(B,X-.4*d+j*.173,.91*(j/4)+Math.sin(a)*.12,-.966,.12,.083,.084,0x91effa)
       }
     }
   }else{
     const height=k<2?2.43:1.13
     // Supply riser, bolted collars and falling water with spray at the outlet.
     B(x,height/2-.141,-3.02,.899,height+.46,.899,deep,'pipe')
     B(x,height,-2.516,.712,1.341,.712,deep,'pipe',0,pi/2)
     for(const y of [height*.23,height*.74,height])B(x,y,-3.02,.974,.136,.974,steel,'pipe')
     B(x,height,-1.816,.921,.193,.921,dark,'pipe',0,pi/2)
     B(x,height,-1.69,.753,.1,.753,silver,'pipe',0,pi/2)
     for(let j=0;j<6;j++){
       const length=height+.22+.162*Math.sin(t*5+j*13)
       const X=x+(j-2.5)*.106
       strip(B,X,height-length*.5,-1.544,.112,length,.179,j%2?0x76d9ef:0x3cc6cf)
       const f=(t*1.375+j*.163)%1
       strip(B,X+(f-.5)*.134,-.3+1.535*f*(1-f),-1.369+f*.74,.094,.14,.09,0xbaf6ff)
     }
   }
 }
}
function hotSparks(B,x,z,t,amount,height){
 for(let j=0;j<amount;j++){
   const phase=(j*.618+10+x+t*(.344+.16*(j%3)))%1
   const X=x+Math.cos(j*78)*(.41+phase*.617)
   const Z=z+.35*Math.sin(j*23+t*2)
   strip(B,X,.138+height*phase,Z,.045,.163*(1.12-phase),.051,j%3?0xff971b:0xffea9a,0,.36)
 }
}
function smelter(B,t,k){
 const rust=0x974224,ochre=0xd08728
 caustics(B,t,k,true)
 pipes(B,k,rust)
 B(0,.06,-3.44,20,.411,.41,dark)
 for(let i=0;i<5;i++){
   const x=i*4-8
   fence(B,x,-.103,3.94,0xffca4c)
   if(i%2===0){
     // A refractory crucible suspended on an axle pours on every other beat.
     const cycle=t*1.426+i*2+k*1.6
     const heat=(1+Math.sin(cycle))*.5
     const angle=.12+.35*heat
     const y=k<2?1.86:.92
     for(const d of sides){
       B(x+d*1.151,y*.496,-2.202,.317,y+.944,.584,steel)
       B(x+d*1.151,y+.214,-2.202,.584,.649,.832,ochre)
       B(x+d*1.151,y+.543,-2.202,.479,.101,.674,dark)
       B(x+d*.92,y+.129,-2.202,.322,.58,.322,silver,'pipe',pi/2,pi/2)
     }
     B(x,y,-2.202,1.771,1.312,1.771,rust,'pipe',0,angle)
     for(const s of sides)B(x,y+.511*s*Math.cos(angle),-2.202+.511*s*Math.sin(angle),1.851,.214,1.851,steel,'pipe',0,angle)
     B(x,y+.602,-2.202+.64*Math.sin(angle),1.624,.241,1.624,black,'pipe',0,angle)
     B(x,y+.688,-2.202+.64*Math.sin(angle),1.426,.126,1.426,0xff9e29,'pipe',0,angle,4)
     B(x,y+.531,-1.377,.958,.281,1.022,dark,'block',0,.29)
     strip(B,x,y+.661,-1.307,.774,.098,.974,0xff9217,0,.31)
     const Z=-.868
     const width=.38+.312*heat
     strip(B,x,y*.5+.082,Z,width,y+.819,.2,0xff5e09)
     strip(B,x,y*.5+.09,Z+.052,width*.62,y+.739,.142,0xffc12d)
     hotSparks(B,x,-1.097,t,9,y)
   }else{
     for(const d of sides){
       const X=x+d*.566
       B(X,.013,-2.145,.576,.788,3.081,steel)
       B(X,.412,-2.112,.483,.101,2.728,ochre,'box',0,0,8)
     }
     for(let j=0;j<7;j++)B(x,.509,-.862-j*.386,.231,1.823,.231,dark,'pipe',pi/2,pi/2)
     const z=-3.097+(t*.636+k+i)%2.08
     B(x,.726,z,1.376,.213,1.081,0xec5217,'block',0,0,4)
     for(const dx of [-.42,0,.42])B(x+dx,.856,z,.319,.073,.918,0xffab23,'block',0,0,4)
   }
 }
}
function spire(B,t,k){
 const signal=0xe8c5ff,indigo=0x695ab4
 B(0,-.211,-1.419,20,.445,2.74,0x292847)
 B(0,.049,-2.54,20,.2,.229,indigo)
 for(let i=0;i<5;i++){
   const x=i*4-8
   fence(B,x,-.094,3.98,0xb191ff)
   const mast=(k<2&&i%2===0)
   if(mast){
     // Capacitor stacks and a traveling corona around a central antenna.
     B(x,.177,-1.481,1.714,.376,1.714,indigo,'pipe')
     B(x,1.816,-1.481,.461,3.142,.461,steel,'pipe')
     for(let j=0;j<5;j++){
       const y=.549+.517*j
       B(x,y,-1.481,1.33-j*.11,.179,1.33-j*.11,dark,'pipe')
       B(x,y+.136,-1.481,1.151-j*.101,.082,1.151-j*.101,j===(Math.floor(t*4)%5)?signal:0x754cda,'pipe',0,0,4)
     }
     B(x,3.486,-1.481,.516,.516,.516,signal,'sphere',0,0,4)
     const a=t*2.18+i
     B(x+.62*Math.cos(a),3.488+.13*Math.sin(a*2),-1.481+.62*Math.sin(a),.251,.251,.251,0xb58dff,'gem',a,0,4)
     if(i!==4){
       const j=Math.floor(t*6+i)
       let y=3.486
       for(let f=0;f<9;f++){
         let h=f===8?3.486:3.486-.18*Math.sin(pi*f/8)+.14*Math.sin(j+f*8.45)
         const dx=8/9,dy=h-y
         B(x+(f+.5)*dx,(h+y)*.5,-1.481,.04,Math.hypot(dx,dy)+.01,.04,0xb498ff,'pipe',pi/2,Math.atan2(dx,dy),4)
         y=h
       }
     }
   }else{
     B(x,.069,-1.49,2.705,.168,1.771,steel)
     B(x,.204,-1.49,2.511,.155,1.643,black)
     for(let j=-4;j<=4;j++){
       let h=.254+.61*(.5+.5*Math.sin(t*3+i+j*.813))
       B(x+j*.237,.247+h*.5,-1.489,.184,h,1.295,indigo)
       strip(B,x+j*.237,.272+h,-1.489,.161,.031,1.177,j%3?0x965cf5:0x56e5ff)
     }
   }
   // A satellite skyline sits well below the catwalk.
   for(let j=0;j<3;j++){
     const X=x+(j-1)*1.38,z=-3.66-.526*Math.cos(i+j)
     const y=-.5-(Math.sin(i*34+j*81)+1)*1.3
     B(X,y-2.1,z,1.24,4.2,1.07,0x242341)
     strip(B,X,y+.019,z,.92,.03,.162,0x67629b)
     for(let l=0;l<4;l++)strip(B,X,y-.309-l*.47,z+.548,.807,.098,.029,(i+j+l)%2?0x63449d:0x2f6582)
   }
 }
}
function furnace(B,t,k){
 const crimson=0x952433,orange=0xff6426
 B(0,-.357,-1.991,20,.38,3.988,0x740d15,'box',0,0,4)
 strip(B,0,-.113,-1.85,20,.08,3.363,orange)
 pipes(B,k,crimson)
 for(let i=0;i<5;i++){
   const x=i*4-8
   fence(B,x,-.069,3.95,orange)
   const wave=Math.sin(2.1*t+i*.884+k)
   const lift=.041+(k<2?1.21:.226)*(.5+.5*wave)**2
   for(const d of sides){
     const X=x+d*1.497
     B(X,.318,-2.582,.694,1.214,2.13,dark)
     B(X,.623,-2.582,.394,1.417,.514,steel)
     if(k<2){
       B(X,2.135,-2.582,.222,2.95,.222,silver,'pipe')
       B(X,3.251,-2.582,.493,1.459,.493,crimson,'pipe')
       B(X,3.978,-2.582,.623,.184,.623,dark,'pipe')
     }
   }
   B(x,.319,-1.972,2.335,.704,2.832,black)
   B(x,.689,-1.972,2.128,.302,2.718,steel)
   strip(B,x,.852,-1.972,2.031,.063,2.61,0xd32612)
   for(let j=-2;j<=2;j++)B(x+j*.418,.884,-1.972,.211,.197,2.632,dark)
   // Stamping presses on the raised banks; rotating grinders face the player.
   if(k<2){
     const y=1.498+lift
     B(x,y,-2.405,3.784,.631,1.394,crimson)
     B(x,y-.326,-2.405,3.72,.124,1.333,steel)
     B(x,y+.358,-2.405,3.39,.116,1.321,black)
     B(x,y,-1.69,2.186,.394,.164,black)
     strip(B,x,y,-1.596,1.772,.09,.046,0xf9481a)
     strip(B,x+.62*wave,y,-1.55,.313,.234,.093,0xffe895)
     for(let j=-2;j<=2;j++)B(x+j*.398,y-.432,-2.237,.274,.176,.991,0xfcb345,'block',0,0,4)
   }else{
     for(const d of sides){
       const X=x+d*.599,angle=d*(t*1.31+i)
       B(X,.999,-1.936,1.31,.201,1.31,0xab3829,'gear',angle)
       B(X,1.109,-1.936,.819,.079,.819,steel,'pipe')
       B(X,1.147,-1.936,.579,.052,.579,black,'pipe')
       B(X,1.18,-1.936,.396,.069,.396,0xffad50,'block',angle,0,4)
     }
   }
   hotSparks(B,x+1.87,-1.216,t,8,k<2?3.885:1.149)
 }
}
// Act II floats on the old metro floodplain, III clings to the mountain,
// IV is an open orbital platform. Keep the nearest bank below sight lines.
const newDistricts=[
 [0x61756e,0x0c3344,0xffa674],[0x4e7886,0x082e46,0x72ffff],[0x756471,0x15172a,0xffd55f],
 [0x836248,0x152d3a,0xffdf86],[0x485f75,0x102940,0xff9164],
 [0x586c60,0x203b39,0xffac6e],[0x887763,0x35313b,0xffebaf],[0x56667a,0x294465,0xff724b],
 [0x708a9c,0x23426a,0x9efffd],[0x685b74,0x261d3f,0xffa9cf],
 [0x515971,0x050922,0xf38242],[0x636e56,0x11152d,0xf2f177],[0x716974,0x0b081c,0xff8458],
 [0x676381,0x180f33,0xfcd376],[0x504471,0x07051d,0xf595ff]
]
for(const [tile,voidColor,mark] of newDistricts)districts.push({tile,void:voidColor,mark})
function skyBank(B,t,k,n){
 const {mark:c}=districts[n],back=k<2,H=back?1:.45
 const ivory=0xebddba,copper=0xb86b3a,navy=0x163347,ice=0x99e9fb
 const wave=Math.sin(t+k)
 for(let i=-2;i<=2;i++)fence(B,i*4,-.05,3.98,c)
 if(n<10&&n!==7){
   caustics(B,t,k,false)
   for(let j=0;j<44;j++){
     const x=(t*.91+j*5.56)%32-16,z=-4-(j*7.99)%8
     strip(B,x,-.7,z,.87+.8*Math.sin(t+4*j),.032,.074,j%3?0x1a5363:0x296178)
   }
 }else{
   B(0,-.64,-1.93,20,.611,3.57,navy)
   for(let d of sides){
     B(0,-.223,-1.94+d*1.57,20,.221,.209,steel)
     strip(B,0,-.104,-1.94+d*1.57,20,.039,.075,c)
   }
   for(let j=-9;j<=9;j++)B(j,-.27,-1.94,.803,.144,2.842,dark)
   if(n>=15){
     // Drifting orbital dust over a starfield.
     for(let i=0;i<58;i++){
       const f=i*1.62+k
       let size=.039+.023*Math.sin(t+f)
       strip(B,(i*11+t*.29)%32-16,-4-Math.sin(f),-4-(i*4.31%12),size,size,size,i%4?0x9bafff:ivory)
     }
   }else if(n>=10){
     for(let i=-5;i<=5;i++){
       const y=-3+Math.cos(i*14+k),x=i*3
       B(x,y,-7,6,7,5,0x384653,'cone',i,pi)
       B(x,y+2.666,-7,1.611,1.945,1.374,n===11?0xd7ae80:0xb2d1da,'cone',i,pi)
     }
     for(let i=0;i<47;i++){
       const phase=(t*.28+i*.29)%1
       strip(B,(t*.9+i*3.4)%24-12,3-phase*4,-1.8-(i*3.17%7),.068,.05,.054,n===11?0xffc674:ivory)
     }
   }
 }
 if(n===5){
   // Bobbing junks with striped awnings, baskets of salvaged lights.
   for(let i=-1;i<=1;i++){
     let x=i*6.24,y=.071*Math.sin(t*1.6+i+k),cloth=i?0xb64431:0x13897b
     B(x,y,-2,5.59,.533,2.51,0x703d2e)
     for(let j=-4;j<=4;j++)B(x+j*.557,y+.28,-2,.524,.123,2.37,copper)
     for(let d of sides){
       B(x+d*2.33,y+1.03*H,-2,.133,2.34*H,.138,navy)
       if(back)B(x+d*2.29,y+1.59,-.99,.423,.672,.422,c,'pipe',0,0,4)
       for(let j=0;j<3;j++){
         B(x+d*(.48+j*.633),y+.53,-1.82,.596,.433,.99,steel)
         B(x+d*(.48+j*.633),y+.84,-1.82,.459,.555,.616,j===1?gold:cyan,'gem',t*.4,0,4)
       }
     }
     if(back)for(let j=-4;j<=4;j++)for(let d of sides)
       B(x+j*.571,y+2.18,-2+d*.638,.571,.133,1.42,j%2?cloth:ivory,'box',0,d*.34)
   }
 }else if(n===6||n===13){
   // Stacked light pipes in shipping cradles, or an abandoned ice vault.
   for(let i=-2;i<=2;i++){
     const x=i*3.97
     if(n===6){
       B(x,.13,-2,3.42,.44,2.59,navy)
       for(let j=-1;j<=1;j++){
         const z=-2+j*.67
         B(x,.629,z,.633,2.82,.633,j===0?ice:0x318ba7,'pipe',pi/2,pi/2)
         for(let d of sides)B(x+d*1.21,.629,z,.741,.175,.741,copper,'pipe',pi/2,pi/2)
         strip(B,x+Math.sin(t+i)*.91,.95,z,.48,.053,.126,cyan)
       }
       if(back){
         for(let d of sides)B(x+d*1.644,1.35,-2.23,.194,2.99,.197,steel)
         B(x,2.87,-2.23,3.62,.251,.31,ivory)
         rod(B,x,2.81,-2.24,x,2+.43*Math.sin(t+i),-2.24,.088,black)
         B(x,2+.43*Math.sin(t+i),-2.24,.76,.315,.766,gold)
       }
     }else{
       for(let j=-2;j<=2;j++){
         const height=(2.5+1.3*Math.sin(i*5+j))*H
         B(x+j*.767,.24*height,-2+j*.316,1.035,height*1.56,.97,j%2?0x78b8dd:ice,'gem',j,.28*Math.cos(j))
       }
       B(x,.41,-.8,1.95,1.018,.862,steel)
       B(x,.57,-.56,1.65,.824,.669,0x165686)
       for(let d of sides)strip(B,x+d*.26,.53,-.21,.13,.165,.08,cyan)
       strip(B,x,.991,-.8,1.52,.043,.111,Math.sin(t*2+i)>0?cyan:0x1a6678)
     }
   }
 }else if(n===7||n===12){
   const tram=n===12,h=tram&&back?2.95:1.17
   for(let d of sides)B(0,tram?h:-.06,-1.96+d*.54,20,.096,.114,silver)
   if(!tram)for(let x=-9;x<=9;x+=1.5)B(x,-.13,-1.96,.31,.14,1.94,copper)
   // Cars loop outside the playable boundary, doors and warm window lights.
   for(let i=0;i<3;i++){
     const x=((t*(tram?2:4.3)+i*9+k*6)%27-13.5)*(k%2?-1:1)
     const y=tram?h-1.325+.07*wave:.68*H,height=tram?H:back?1:.68
     B(x,y,-1.96,4.49,1.57*height,1.956,tram?red:0x378677)
     B(x,y+.84*height,-1.96,4.56,.19,2.04,ivory)
     B(x,y+.962*height,-1.96,2.26,.178,1.196,steel)
     if(tram)for(let d of sides)rod(B,x+d*.818,y+.89*height,-1.96,x,h,-1.96,.086,steel)
     for(let d of sides){
       B(x,y,-1.96+d*.951,3.97,1.011*height,.068,black)
       for(let j=-2;j<=2;j++)strip(B,x+j*.734,y+.117*height,-1.96+d*.992,.533,.587*height,.049,j===0?steel:c)
       strip(B,x+2.244*d,y,-1.96,.077,.159,1.297,ivory)
     }
   }
 }else if(n===8){
   for(let i=-2;i<=2;i++){
     const x=i*3.9,h=3.26*H
     for(let d of sides)B(x+d*1.49,h/2,-2,.234,h+.36,.389,navy)
     B(x,h,-2,3.44,.222,.421,copper)
     const a=Math.sin(t*2+i)*.395
     for(let j=0;j<7;j++){
       const length=(.45+j*.32)*H,r=1.34+.034*j*j
       B(x,h-length*Math.cos(a),-2-length*Math.sin(a),r,.379*H,r,j===6?gold:copper,'pipe',0,a)
     }
     B(x,h-2.84*H*Math.cos(a*1.6),-2-2.84*H*Math.sin(a*1.6),.49,.52,.49,c,'sphere',0,0,4)
   }
 }else if(n===9){
   B(0,.18,-2.95,20,.841,1.4,steel)
   for(let i=-2;i<=2;i++){
     let x=i*4,h=3.19*H
     B(x,h/2,-2.95,1.47,h,1.47,ivory,'pipe')
     for(let j=0;j<2;j++)B(x,(j+.7)*h*.36,-2.95,1.52,.38*H,1.52,red,'pipe')
     B(x,h,-2.95,1.75,.24,1.75,navy,'pipe')
     B(x,h+.359,-2.95,.791,.511,.791,c,'pipe',0,0,4)
     B(x,h+.676,-2.95,1.195,.344,1.195,red,'cone',0,pi)
     for(let d of sides)strip(B,x+d*.631*Math.sin(t*2),h+.359,-2.95+d*.631*Math.cos(t*2),.231,.447,.661,ivory,t*2)
     for(let j=0;j<11;j++){
       const f=(t*.61+j*.138+i+3)%1
       strip(B,x+j*.32-1.6,-.24+3.6*f*(1-f),-.9-f*1.48,.125,.089,.177,ice)
     }
   }
 }else if(n===10){
   for(let j=-6;j<=6;j++){
     const x=j*1.49,z=-2+Math.sin(j*4)*.7,h=(1.02+.45*Math.sin(j*9+k))*H
     B(x,h*.72,z,.228,h*2.57,.228,copper,'pipe')
     for(let i=0;i<4;i++){
       let w=(2.17-i*.4)*h
       B(x,(1.13+i*.56)*h,z,w,1.59*h,w,i%2?0x327b63:0x1e594e,'cone',0,pi)
       B(x,(1.01+i*.56)*h,z,w*.574,1.12*h,w*.574,copper,'gear',j+t*.177)
     }
     strip(B,x,3.57*h,z,.13,.249,.13,c)
   }
 }else if(n===11){
   for(let i=-2;i<=2;i++){
     const x=i*4,h=(i%2?2.25:3.08)*H
     B(x,h/2,-2,.54,h+.5,.54,ivory,'pipe')
     if(!back){turbine(B,x,h,-2,3.013,t);continue}
     for(let j=0;j<4;j++){
       const a=t*(i%2?.92:-.92)+j*pi/2
       B(x+1.075*Math.sin(a),h+1.075*Math.cos(a),-1.81,.321,1.791,.224,ivory,'block',pi/2,a)
       B(x+1.866*Math.sin(a),h+1.866*Math.cos(a),-1.81,.343,.253,.244,red,'block',pi/2,a)
     }
     B(x,h,-1.59,.746,.58,.746,copper,'pipe',0,pi/2)
   }
 }else if(n===14){
   // Spinning magnetic tape spools feed encoded ribbons.
   for(let j=-2;j<=2;j++){
     const x=j*4,h=2.6*H,a=t*(j%2?1:-1)
     B(x,h*.5,-2,3.77,h+.442,2.612,0x49355f)
     B(x,h,-2,3.52,.672,2.39,navy)
     for(let d of sides){
       B(x+d*.836,h+.46,-2,1.606,.39,1.606,copper,'pipe')
       cog(B,x+d*.836,h+.703,-2,1.566,a)
       strip(B,x+d*1.53,h*.5,-.68,.194,h*.804,.067,c)
     }
     for(let i=0;i<8;i++)strip(B,x+i*.267-.951,h*.5,-.68,.176,.16,.069,Math.sin(t*6+i+j)>0?c:0x375587)
   }
 }else if(n===15){
   for(let j=-2;j<=2;j++){
     const x=j*4,h=H*3.09
     B(x,0,-2,3.69,.36,3.112,steel)
     B(x,.25,-2,2.69,.24,2.69,black,'pipe')
     B(x,h*.5,-2,1.373,h,1.373,ivory,'pipe')
     B(x,h,-2,1.395,h*.58,1.395,red,'cone',0,pi)
     B(x,h*.815,-2,1.401,.24,1.401,black,'pipe')
     for(let d of sides){
       B(x+d*.785,h*.31,-2,.515,h*.77,.572,copper,'pipe')
       B(x+d*.785,h*.71,-2,.532,.54,.586,c,'cone',0,pi)
     }
     hotSparks(B,x,-1,t,7,h*.48)
   }
 }else if(n===16){
   for(let i=-4;i<=4;i++){
     const x=i*2.19,h=(2.057+.787*Math.cos(i))*H
     B(x,.19,-2,1.848,.643,1.963,copper)
     rod(B,x,.18,-2,x,h,-2,.19,0x5a9b6b)
     for(let j=0;j<9;j++){
       const a=t*.51+j*2*pi/9
       B(x+.688*Math.sin(a),h+.197,-2+.688*Math.cos(a),.473,.132,1.103,j%2?gold:c,'block',a,.34)
     }
     B(x,h+.178,-2,1.093,.38,1.093,0x64352b,'pipe')
     turbine(B,x,h+.416,-2,.952,-t*.48)
   }
 }else if(n===17){
   for(let i=-3;i<=3;i++){
     const x=i*2.81,h=1.05+.374*Math.sin(i+t)
     B(x,.05,-2,2.433,.5,2.61,steel)
     B(x,.34,-2,2.125,.396,2.252,red,'pipe',0,0,4)
     for(let j=0;j<3;j++)B(x,.479+h*H*(j*.252+.35),-2,2.18-j*.241,.183,2.18-j*.241,j===1?gold:dark,'gear',t+j,0,j===1?4:0)
     B(x,.72+h*H,-2,.83,.935,.876,0xb7b3bf,'gem',t*1.2)
     hotSparks(B,x,-1.42,t+i+5,9,h)
   }
 }else if(n===18){
   for(let i=-3;i<=3;i++){
     const x=i*2.83,h=3.09*H
     B(x,h/2,-2.81,1.04,h+.27,1.04,ivory,'pipe')
     for(let d of sides)B(x,h*(.5+d*.48),-2.81,1.472,.344,1.472,gold)
     B(x,h+.551,-2.81,.919,.952,.919,c,'gem',t*.53,0,4)
     B(x,.45,-1.372,2.427,.994,1.284,0x4b3465)
     B(x,1.012,-1.372,2.197,.18,1.102,copper)
     B(x,1.306,-1.476,.717,.582,.64,ivory)
     strip(B,x,1.354,-1.147,.452,.102,.076,cyan)
   }
 }else{
   // Shuttle passes between two banks of luminous thread.
   const h=3.459*H
   for(let d of sides)B(0,h,-2+d*.849,20,.187,.33,silver)
   for(let i=-18;i<=18;i++){
     const x=i*.526,phase=Math.sin(t*2+i*.41)
     B(x,h*.5,-2,.28,h,.27,navy)
     strip(B,x,h*.5,-2+phase*.68,.061,h,.068,i%3?c:cyan)
     B(x,h*(.51+.4*phase),-2+phase*.68,.406,.316,.418,ivory)
   }
   B(Math.sin(t)*8.743,h*.58,-1.031,2.489,.753,.843,gold,'prow',pi/2)
 }
}

const banks=[machinery,floodworks,smelter,spire,furnace]
function themedStage(t,zone){
 const theme=districts[zone]
 // Plate tint is baked into the geometry instead of covering warning decals.
 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
   const tint=theme.tile+((i*i+j*j*7)%5)*0x030303
   draw('floor',i*2+1,0,j*2+1,1.994,1,1.994,tint,0,0,7)
 }
 draw('floor',0,zone===3||zone>=10?-6.01:-.75,0,80,1,80,theme.void,0,0,4)
 for(let k=0;k<4;k++){
   const a=k*pi/2,B=model(-10*Math.sin(a),0,-10*Math.cos(a),a)
   if(zone>=5)skyBank(B,t,k,zone)
   else banks[zone](B,t,k)
   B(0,.007,.263,20,.01,.514,theme.mark,'box',0,0,6)
   B(0,.007,.625,19.98,.011,.061,theme.mark,'box')
   for(let d of sides){
     B(5.24*d,.007,1.341,7.59,.012,.049,silver,'box')
     B(8.98*d,.008,2.45,.05,.012,2.21,silver,'box')
     for(let j=0;j<4;j++)B(d*(2+j*.374),.007,1.029,.181,.01,.33,theme.mark,'box',d*.45)
   }
   for(let j=0;j<=zone%5;j++)B((j-(zone%5)*.5)*.285,.008,1.104,.167,.011,.662,theme.mark,'box')
   // Corner housings close the exposed ends of both joining service banks.
   const x=11.71,z=-1.71
   B(x,-.235,z,3.51,1.273,3.51,dark)
   B(x,.412,z,3.374,.37,3.374,steel)
   B(x,.643,z,3.116,.17,3.116,black)
   for(let d of sides){
     B(x+1.414*d,.753,z,.134,.092,2.889,theme.mark)
     for(let s of sides)bolt(B,x+1.263*d,.755,z+1.246*s,.174)
   }
   if(zone>=5){
     B(x,.817,z,2.641,.163,2.641,theme.mark,'pipe',0,0,4)
     turbine(B,x,.942,z,2.46,t*.35)
   }else if(zone===1){
     turbine(B,x,.786,z,2.413,t)
   }else if(zone===2){
     for(let j=-3;j<=3;j++)B(x+j*.337,.811,z,.276,.216,2.29,j%2===0?0x913312:0xff7122,'block',0,0,j%2===0?0:4)
   }else if(zone===3){
     for(let j=0;j<3;j++){
       const h=.79+j*.148,d=2.02-j*.445
       B(x,h,z,d,.144,d,j===1?0xb098ff:0x665191,'block',t*.165*(j%2===0?1:-1),0,j===1?4:0)
     }
     B(x,1.278,z,.585,.532,.585,0xdcceff,'gem',t,0,4)
   }else{
     B(x,.835,z,2.676,.249,2.676,0x772230,'pipe')
     B(x,.989,z,2.344,.13,2.344,0xff822a,'pipe',0,0,4)
     B(x,1.087,z,2.091,.14,2.091,dark,'gear',-t*.38)
     B(x,1.174,z,1.245,.094,1.245,steel,'pipe')
     B(x,1.263,z,.699,.147,.699,0xff6021,'pipe',0,0,4)
   }
   const C=model(0,0,0,a)
   if(zone>=5){
     const len=4+zone%5,step=6+(zone%3)*.52
     for(let d of sides){
       C(d*len*.5,.008,step,len-.151,.008,.063,theme.mark,'box')
       for(let j=0;j<=zone%4;j++)C(d*(len-.231*j),.009,step-.331,.092,.009,.459,silver,'box',d*.32)
     }
   }else if(zone===1){
     C(0,.009,6.71,10,.009,.04,0x79bac8,'box')
     for(let j=-3;j<=3;j++)C(j*1.441,.011,6.71,.067,.011,.33,0x79bac8,'box')
   }else if(zone===2){
     C(0,.006,5.825,11.7,.008,.041,0xbb916e,'box')
     C(0,.006,6.071,11.7,.008,.039,0xbb916e,'box')
   }else if(zone===3){
     C(0,.007,6.572,7,.01,.045,0x998dc0,'box')
     for(const d of sides){
       C(d*4.538,.007,5.542,.044,.011,2.92,0x998dc0,'box',-.7854*d)
       for(let i=0;i<3;i++)C(d*(.68+i*.218),.008,5.969,.07,.011,1.128,0x9482c2,'box')
     }
   }else{
     for(let j=0;j<6;j++)C(-2+j*.762,.01,6.688,.207,.008,.786,0x998588,'box',.451)
   }
 }
 const r=zone>=5?2+(zone%5)*.729:zone===1?4.26:zone===2?3.37:zone===3?2.58:5.75
 disc(0,0,r,theme.mark,.39,2,.02,.016)
 disc(0,0,r-.24,theme.mark,.28,2,.009,.016)
}

export function arena(t,title,zone=0){
 if(zone>0&&zone<districts.length)return themedStage(t,zone)

 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
 if(title&&(j>0||i>3))continue
 draw('floor',i*2+1,0,j*2+1,1.994,1,1.994,0x646976+((i*i+j*j*7)%5)*0x030303,0,0,7)
 }
 draw('floor',0,-.07,0,80,1,80,0x202834,0,0,4)
 for(let k=0;k<4;k++){
 let a=k*pi/2,B=model(-10*Math.sin(a),0,-10*Math.cos(a),a)
 machinery(B,k,t)
 B(0,0,-2,20,.15,4,dark,'box')
 // The service galleries join at a chamfered motor housing, one per corner.
 B(11.88,.1,-1.88,3.76,.7,3.76,dark)
 B(11.88,.53,-1.88,3.55,.39,3.55,steel)
 B(11.88,.755,-1.88,3.18,.14,3.18,black)
 B(11.88,.852,-1.88,2.96,.16,2.96,0x425365)
 B(11.88,.95,-1.88,2.48,.12,2.48,black,'pipe')
 B(11.88,1.04,-1.88,2.29,.14,2.29,steel,'pipe')
 B(11.88,1.14,-1.88,2.04,.16,2.04,dark,'pipe')
 for(let j=-4;j<=4;j++){
   B(11.88+j*.19,1.235,-1.88,.085,.112,1.92*Math.sqrt(1-j*j*.041),0x75828b)
 }
 for(const d of sides){
   B(11.88,.982,-1.88+d*1.31,1.54,.075,.217,gold,'box',0,0,8)
   for(const v of sides)bolt(B,11.88+v*1.235,.96,-1.88+d*1.235,.23)
 }
 B(0,.008,.33,20,.01,.53,0xffab16,'box',0,0,6)
 B(0,.01,.65,20,.01,.045,0xffb427,'box')
 B(0,.005,1.23,18,.01,.038,0xc1b499,'box')
 if(!(k%2)){
 B(0,.18,-.93,1.55,.28,20,steel,'box',pi/2,0,5)
 for(let d of sides){
 B(0,.32,-.93+d*.82,20,.32,.16,steel)
 B(0,.49,-.93+d*.82,20,.035,.09,silver)
 }
 for(let i=0;i<15;i++){
 let x=((i*1.39+t*.95)%20)-10
 let Z=-.9+Math.sin(i*52)*.36
 B(x,.48,Z,.277,.333,.292,i%3?cyan:gold,'gem',t+i)
 B(x,.48,Z,.308,.026,.32,i%3?cyan:gold,'gem',t+i,0,4)
 B(x,.507,Z,.024,.27,.3,i%3?cyan:gold,'gem',t+i,0,4)
 draw('overlay',Math.cos(a)*x+Math.sin(a)*(Z-10),.334,Math.cos(a)*(Z-10)-Math.sin(a)*x,1.24,1,1.24,i%3?cyan:gold,0,0,3,0,.51)
 }
 }
 for(let i=-9;i<=9;i+=2){
 B(i,.012,1.16,.08,.01,.34,0xe2dbbe,'box')
 B(i,-.1,-3.4,1.96,1,2,steel)
 B(i,.75,-4.1,1.94,2,.22,dark)
 for(let j=0;j<5;j++)B(i,.45+j*.18,-3.92,1.65,.08,.19,steel)
 if(k%2){
 B(i,.38,-.18,1.98,.78,.56,0x899098)
 B(i,.16,-.18,1.99,.32,.75,steel)
 B(i,.63,.114,1.83,.105,.025,gold,'box')
 B(i,.4,-1.3,1.7,1.3,1.45,dark)
 B(i,1.06,-1.32,1.48,.09,1.2,steel)
 for(let j=-3;j<=3;j++)B(i+j*.16,1.12,-1.32,.09,.04,.91,black,'box')
 for(let d of sides)B(i+d*.77,.78,-.18,.17,.08,.45,0xffb42a)
 }else if((i+9)%4===0){
 for(let d of sides){
 B(i,.52,-.93+d*.93,.45,1.1,.46,black)
 B(i,.65,-.93+d*.93,.35,1.08,.5,0xe58919)
 B(i,1.2,-.93+d*.93,.24,.036,.25,0xffdb76,'box',0,0,4)
 B(i,.92,-.93+d*1.19,.17,.05,.17,dark,'pipe',0,pi/2)
 }
 B(i,.94,-.93,.19,1.8,.19,steel,'pipe',0,pi/2)
 }
 }
 }
 for(let i=0;i<4;i++){
 let a=i*pi/2,B=model(0,0,0,a)
 B(0,.008,6,8,.01,.04,0xb8b2a2,'box')
 B(4,.008,5.5,.04,.01,1,0xb8b2a2,'box')
 for(let n=0;n<6;n++)B(-3.85+n*.28,.009,5.73,.14,.01,.33,0xe49a27,'box',.42)
 }
 disc(0,0,3.65,0xeee6cf,.45,2,.018)
 disc(0,0,3.5,0xeee6cf,.32,2,.007)
 for(let i=0;i<62;i++){
 let a=i*178.35,r=9.17/(Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))))
 draw('block',r*Math.cos(a),.036,r*Math.sin(a),.12,.085,.21,i%4?steel:0x834d25,a)
 }
}
// Connect any two points with a rigid cylinder in model space.
export function rod(B,x,y,z,u,v,w,r,c){
 let dx=u-x,dy=v-y,dz=w-z
 B((x+u)/2,(y+v)/2,(z+w)/2,r,Math.hypot(dx,dy,dz),r,c,'pipe',Math.atan2(dx,dz),Math.atan2(Math.hypot(dx,dz),dy))
}
export function bolt(B,x,y,z,d=.082){
 B(x,y,z,d,.024,d,black,'pipe')
 B(x,y+.015,z,d*.7,.025,d*.7,silver,'pipe')
 B(x,y+.03,z,d*.45,.008,d*.12,dark,'box',x*13)
}
// Nested translations keep the pistons anchored while the attached plates move.
function offsetPart(B,y,z){
 return (X,Y,Z,...args)=>B(X,Y+y,Z+z,...args)
}
export function cog(B,x,y,z,diameter,angle,small=false){
 const r=diameter*.5
 B(x,y,z,diameter,.084,diameter,small?0xc58b43:0xb2c3ca,small?'pinion':'gear',angle)
 B(x,y+.044,z,diameter*.57,.012,diameter*.57,steel,'pipe')
 const count=small?3:4
 for(let j=0;j<count;j++){
   const theta=angle+j*2*pi/count
   const u=x+Math.sin(theta)*r*.42,v=z+Math.cos(theta)*r*.42
   B(u,y+.056,v,r*.24,.018,r*.24,j===0?gold:black,'pipe')
 }
 B(x,y+.071,z,r*.52,.052,r*.52,black,'pipe')
 B(x,y+.098,z,r*.34,.029,r*.34,small?silver:gold,'block',angle)
}
function gearbox(B,x,angle){
 B(x,1.328,-.49,.636,.084,.87,0x92520e)
 B(x,1.374,-.49,.568,.04,.814,black)
 // Pitch radii of 0.210 and 0.140 give a 3:2 reduction.
 cog(B,x,1.427,-.365,.455,angle)
 cog(B,x,1.427,-.715,.315,-1.5*angle+pi/8,true)
}
export function turbine(B,x,y,z,r,t){
 for(let [size,h,c] of [[1,0,black],[.93,.026,steel],[.84,.043,black]]){
   B(x,y+h,z,r*size,.043,r*size,c,'pipe')
 }
 for(let j=0;j<7;j++){
   let a=j*2*pi/7+t*2.17
   B(x+Math.sin(a)*r*.24,y+.071,z+Math.cos(a)*r*.24,r*.135,.046,r*.335,j===0?gold:0x8ca1ae,'block',a+.44)
 }
 B(x,y+.093,z,r*.35,.09,r*.35,dark,'pipe')
 B(x,y+.15,z,r*.185,.034,r*.185,0xf4ad24,'pipe')
}
function deck(B,t,motor,bot,paint){
 // Armored fan housing, roll bars and reinforced inspection cover.
 turbine(B,0,1.407,-.397,.88,motor)
 for(let d of sides){
   B(.495*d,1.42,-.393,.079,.05,.72,black)
   for(let i=0;i<6;i++){
     const lit=i<3+2.25*Math.sin(t*4+d)
     B(.495*d,1.45,-.7+i*.119,.073,.021,.038,lit?cyan:steel,'box',0,0,lit?4:0)
   }
   rod(B,.61*d,1.17,-.88,.61*d,1.51,-.74,.084,steel)
   rod(B,.61*d,1.51,-.74,.61*d,1.51,-.16,.085,silver)
   rod(B,.61*d,1.51,-.16,.61*d,1.32,.06,.086,steel)
   for(let j of [-.71,-.19])B(.61*d,1.51,j,.12,.085,.12,black,'pipe',0,pi/2)
   B(.564*d,1.49,.367,.094,.04,.39,0x97530b)
   for(let h of [.22,.52])bolt(B,.564*d,1.514,h,.066)
   B(.537*d,1.15,.711,.092,.21,.099,steel)
   B(.58*d,1.13,.742,.058,.075,.04,0xe4fbff,'block',0,0,4)
   B(.45*d,1.025,.753,.18,.029,.065,teal)
   for(let j=0;j<3;j++)B(.83*d,.91,.892+j*.023,.09,.056,.03,steel)
 }
 if(bot===0)B(0,1.484,.376,.868,.017,.466,paint,'box',0,0,9)
 else{
   B(0,1.485,.376,.85,.024,.42,black)
   if(bot===1){
     for(const d of sides)B(.134*d,1.513,.376,.111,.04,.407,cyan,'box',-.48*d,0,4)
   }else{
     for(let i=-1;i<=1;i++)B(i*.199,1.515,.376,.115,.041,.331,paint,'box',.285)
   }
 }
 // Spring-mounted telemetry aerial and beacon.
 B(-.73,1.36,-.68,.194,.118,.194,black,'pipe')
 B(-.73,1.447,-.68,.124,.12,.124,silver,'pipe')
 let tip=-.7+.061*Math.sin(t*4)
 rod(B,-.73,1.47,-.68,tip,2.1,-.84,.031,dark)
 for(let i=0;i<4;i++)B(-.73,1.5+.038*i,-.68-i*.01,.085,.027,.085,dark,'pipe')
 B(tip,2.1,-.84,.077,.12,.077,0xff6811,'pipe',0,0,4)
 B(tip,2.17,-.84,.062,.028,.062,0xffecd1,'pipe',0,0,4)
}
function track(B,R,d,t,travel,motor,armored){
 const roll=travel/.31
 let X=d*.99
 // Segmented tread shoes wrap the idler at the front of each track.
 for(let i=0;i<5;i++){
   let a=i*.24-.44-((travel/.66%.24+.36)%.24-.12)
   B(X,.4+a*.66,.931-Math.abs(a)*.148,.698,.129,.125,0x24303a,'block',0,-a)
   B(X,.4+a*.66,.995-Math.abs(a)*.148,.532,.065,.043,steel,'block',0,-a)
   for(let side of sides)B(X+.254*side,.4+a*.66,1.014-Math.abs(a)*.148,.073,.09,.054,dark,'box')
 }
 B(X,.765,.85,.73,.127,.155,steel)
 B(X,.922,.854,.545,.214,.052,steel)
 B(X,.928,.886,.466,.16,.041,black)
 for(let i=-1;i<=1;i++)B(X+i*.138,.925,.91,.111,.112,.025,0xfff5cb,'block',0,0,4)
 // Exposed final drive with a bolted cap and a rotating toothed ring.
 for(let j=0;j<12;j++){
   let a=j*pi/6+roll+.68*motor
   R(.306*Math.sin(a),.306*Math.cos(a),.143*d,.093,.11,.1,j===0?gold:0x889398)
   if(j%2===0)R(.181*Math.sin(a),.181*Math.cos(a),.238*d,.055,.04,.055,steel,'pipe',0,pi/2)
 }
 R(0,0,.277*d,.173,.057,.173,steel,'pipe',0,pi/2)
 R(0,0,.312*d,.096,.021,.096,cyan,'pipe',0,pi/2,4)
 for(let v of sides){
   R(.634*v,-.301,0,.426,.14,.426,black,'pipe',0,pi/2)
   R(.634*v,-.301,d*.087,.33,.08,.33,steel,'pipe',0,pi/2)
   R(.634*v,-.301,d*.13,.198,.03,.198,0xda7515,'pipe',0,pi/2)
   R(.634*v,-.301,d*.156,.099,.052,.099,dark,'pipe',0,pi/2)
   R(.634*v+.118*Math.sin(travel/.21),-.301+.118*Math.cos(travel/.21),d*.142,.057,.03,.057,silver,'pipe',0,pi/2)
   rod(B,1.469*d,.703,v*.27,1.469*d,.442,v*.64,.09,steel)
   rod(B,1.469*d,.703,v*.27,1.469*d,.562,v*.47,.121,0xb77716)
   B(X+v*.246,1.37,-.16,.091,.09,.255,steel)
   bolt(B,X+v*.246,1.415,-.16,.071)
   for(let j of sides)bolt(B,X+v*.23,1.336,-.1+j*.59,.072)
 }
 // Rear radiator, hinge, side vents and jet heat shield.
 if(armored)gearbox(B,X,d*motor)
 B(X,1.368,-.16,.095,.345,.095,dark,'pipe',pi/2,pi/2)
 B(X,1.36,-.16,.301,.112,.112,teal)
 for(let j of sides)B(X+j*.133,1.36,-.16,.045,.132,.123,silver)
 for(let j=0;j<4;j++)B(X+.392*d,.987,-.754+j*.097,.04,.225,.049,dark,'block',0,-.3)
 B(X,.79,-1.092,.615,.175,.615,dark,'pipe',0,pi/2)
 B(X,.79,-1.18,.562,.083,.562,silver,'pipe',0,pi/2)
 for(let j=-2;j<=2;j++){
   let a=j*.58
   B(X+.26*Math.sin(a),.79+.26*Math.cos(a),-1.075,.066,.075,.281,steel)
 }
}
function blade(B,chassis,extension){
 // Twin hardened cutting edges and recessed hydraulic rams.
 for(let d of sides){
   let a=-d*.64
   B(d*.48,.486,1.34,.121,.278,1.538,steel,'block',a)
   B(d*.48,.51,1.376,.055,.118,1.542,silver,'block',a)
   B(d*.45,.74,1.284,.075,.192,1.42,0xbf6716,'block',a)
   for(let j=0;j<5;j++){
     let x=.16+j*.157,z=1.75-j*.211
     B(x*d,.515,z,.093,.082,.047,black,'pipe',a+pi/2,pi/2)
     B((x-.052)*d,.491,z+.012,.085,.215,.092,dark,'box',a)
   }
   for(let j=0;j<3;j++){
     let x=.506-j*.13,z=.883+j*.174
     bolt(B,x*d,.877,z,.059)
   }
   rod(chassis,.584*d,.982,.653,.256*d,.906,1.251+extension,.072,silver)
   rod(chassis,.584*d,.982,.653,.435*d,.947,.924+extension*.45,.122,steel)
   chassis(.53*d,.974,.748,.144,.157,.123,black,'block',a)
   bolt(chassis,.534*d,1.051,.74,.079)
   B(.261*d,.9,1.227,.157,.138,.178,steel,'block',a)
   bolt(B,.263*d,.969,1.228,.08)
   B(.12*d,.913,1.057,.052,.025,.304,0x365058,'box',a)
 }
 for(let j=0;j<3;j++)B(0,.914,.854+j*.077,.351-.069*j,.025,.035,j===0?0xffffff:cyan,'box',0,0,4)
 B(0,.475,1.925,.135,.25,.168,steel)
}

// Zip carries a pair of swept fins and a thrust nozzle on each shoulder.
// Atlas has a roll cage around the boiler, shock absorbers and a plow.
const accents=[cyan,cyan,gold,0xad9aff,0xff6529,0x96edff,0x79ff8f,0x21f8ef,0xffce52,0xff98ef,0xc575ff,0x99ffa5]
const jackets=[teal,0x28549a,0x8a3a26,0x504ba3,0xa53a24,0x6d94ba,0x277746,0x106596,0xd67727,0x8f4388,0x542272,0x278570]
function attachment(B,bot,slab,t,d,paint){
 const c=accents[bot],shell=jackets[bot],x=d*1.339,y=slab?2.012:1.445,z=-.47
 const beat=.5+.5*Math.sin(t*7.5+d)
 B(x,y,z,.593,.281,.997,shell)
 B(x,y+.128,z,.498,.117,.893,black)
 strip(B,x,y+.208,z+.341,.39,.031,.094,c)
 if(bot===3){
   B(x,y+.57,z,.221,.96,.221,silver,'pipe')
   for(let j=0;j<6;j++)B(x,y+.269+j*.127,z,.486,.076,.486,j%2?c:gold,'pipe',0,0,j%2?4:0)
   B(x,y+1.13,z,.443,.422,.443,steel,'sphere')
   B(x,y+1.13,z,.478,.107,.478,c,'pipe',0,0,4)
   for(let i=0;i<5;i++)strip(B,x+d*.132*Math.sin(t*23+i),y+.26+i*.165,z+.261,.046,.235,.04,c,pi/2,Math.cos(t*23+i))
 }else if(bot===4){
   B(x,y+.459,z,.563,.581,.563,steel,'pipe')
   for(let j=0;j<3;j++)B(x,y+.311+.209*j,z,.599,.085,.599,c,'pipe',0,0,4)
   B(x,y+.853,z,.586,.231,.586,black,'pipe')
   for(let j=-1;j<=1;j++)B(x+.122*j,y+1.037,z,.196,.467+.326*Math.sin(t*17+j),.214,j===0?gold:c,'cone',0,pi,4)
 }else if(bot===5){
   for(let i=-2;i<=2;i++){
     const h=1.39-Math.abs(i)*.397
     B(x+.075*i*d,y+h*.438,z+i*.19,.367,h,.459,i%2?c:0x599bcc,'gem',t*.3+i,.391)
   }
 }else if(bot===6){
   B(x,y+.431,z,.596,.613,1.19,0xf2edcd)
   B(x,y+.778,z,.59,.123,1.05,steel)
   for(let w of [.134,.487])strip(B,x,y+.856,z,w,.041,.065/w,c)
   for(let j=0;j<3;j++)strip(B,x+d*.31,y+.425,z+.212-j*.21,.041,beat>.17*j?.321:.1,.121,c)
 }else if(bot===7){
   for(let i=0;i<4;i++){
     const a=.231*beat-.38
     B(x+d*i*.177,y+.198+i*.059,z-.116*i,.348,.135,1.71-.236*i,i%2?shell:paint,'prow',-.331*d,a)
     strip(B,x+d*i*.177,y+.301+i*.059,z-.116*i,.071,.033,1.21-.244*i,c,-.331*d,a)
   }
 }else if(bot===8){
   const a=t*1.33,px=x+.513*Math.sin(a)*d,pz=z+.568*Math.cos(a)*d,h=y+.937+.194*beat
   turbine(B,x,y+.264,z,.658,t)
   B(px,h,pz,.486,.486,.486,paint,'sphere')
   B(px,h,pz,.528,.162,.528,black,'pipe')
   strip(B,px,h,pz+.264,.139,.085,.043,c)
   for(let i of sides){
     B(px+i*.448,h,pz,.409,.073,.527,0x2b477a)
     for(let j=-1;j<=1;j++)strip(B,px+i*.448,h+.041,pz+.161*j,.366,.016,.019,c)
   }
 }else if(bot===9){
   B(x,y+.852,z,.872,1.092,.872,c,'gem',t)
   for(let j=0;j<3;j++)B(x,y+.505+j*.282,z,.999,.058,.999,j===1?c:silver,'gear',-t+j,0,j===1?4:0)
   B(x,y+1.424,z,.351,.373,.351,cyan,'gem',t,0,4)
 }else if(bot===10){
   for(let j=0;j<6;j++){
     const w=.804-.114*j
     B(x,y+.409,z+.199*j,w,.26,w,j%2?silver:shell,'gear',0,pi/2)
     const a=t*7+j*1.65
     strip(B,x+Math.sin(a)*w*.471,y+.409+Math.cos(a)*w*.471,z+.199*j,.082,.089,.18,c)
   }
   B(x,y+.409,z-.257,.643,.499,.643,c,'pipe',0,pi/2,4)
 }else{
   B(x,y+.539,z,.922,.915,.899,shell)
   for(let side of [0,pi/2]){
     let dy=Math.cos(side),dz=Math.sin(side)
     for(let i=0;i<4;i++)B(x,y+.539+dy*(.457+i*.049),z+dz*(.457+i*.049),.862-i*.182,.12,.862-i*.182,[black,c,dark,steel][i],'pipe',0,side,i===1?4:0)
     B(x,y+.539+dy*.674,z+dz*.674,.233,.109+.153*beat,.233,c,'pipe',0,side,4)
   }
 }
}

function chassisTrim(B,bot,slab,t,motor,paint,thrust){
  if(!bot)return
  if(bot>=3){for(const d of sides)attachment(B,bot,slab,t,d,paint);return}
  for(const d of sides){
    if(bot===1){
      const x=1.39*d
      const tilt=.3+.08*Math.sin(t*2.3)
      B(x,1.02,-.31,.26,.28,1.37,black)
      B(x,1.16,-.43,.24,.13,1.42,paint)
      B(1.42*d,1.22,-.75,.24,.27,.59,dark)
      B(1.45*d,1.33,-.83,.114,.5,.734,paint,'block',-.135*d,-tilt)
      B(1.45*d,1.53,-.91,.125,.065,.55,cyan,'block',-.135*d,-tilt,4)
      B(1.472*d,1.025,-.89,.292,.98,.292,steel,'pipe',0,pi/2)
      B(1.472*d,1.025,-1.32,.351,.164,.351,black,'pipe',0,pi/2)
      B(1.472*d,1.025,-1.412,.284,.071,.284,cyan,'pipe',0,pi/2,4)
      const length=(thrust?.63:.13)+.051*Math.sin(t*32+d)
      B(1.472*d,1.025,-1.448-length/2,.23,length,.23,0x57ebff,'cone',0,pi/2,4)
      if(!slab){
        B(.974*d,1.344,.265,.388,.065,.482,dark,'block',.135*d)
        B(.974*d,1.39,.265,.328,.03,.438,cyan,'prow',.135*d,0,4)
      }
    }else{
      const x=d*1.275,z=-.887
      const height=(slab?1.32:.99)+.03*Math.sin(motor*3+d)
      B(x,1.39,z,.42,.35,.48,black)
      B(x,1.39+height*.5,z,.31,height,.31,silver,'pipe')
      for(const j of [.35,.45,.55])B(x,1.39+height*j,z,.393,.057,.393,steel,'pipe')
      B(x,1.39+height,z,.423,.195,.423,dark,'pipe')
      B(x,1.48+height,z,.397,.069,.397,paint,'pipe')
      B(x,1.526+height,z,.283,.026,.283,black,'pipe')
      B(x,1.543+height,z,.181,.024,.181,0xffbd51,'pipe',0,0,4)
      if(!slab){
        rod(B,1.244*d,1.135,.677,1.244*d,1.656,.495,.125,silver)
        rod(B,1.244*d,1.656,.495,1.244*d,1.656,-.553,.131,dark)
        rod(B,1.244*d,1.656,-.553,1.244*d,1.191,-.77,.128,steel)
        B(1.24*d,1.605,.454,.215,.197,.211,paint)
      }
      B(1.295*d,.893,.518,.571,.69,.603,steel)
      B(1.295*d,1.221,.518,.529,.161,.57,paint,'block',0,0,8)
      B(1.475*d,.849,.616,.263,.622,.495,dark)
      B(1.47*d,.852,.887,.178,.396,.115,paint)
    }
  }
}
function orbTrim(B,bot,phase,paint){
  if(!bot)return
  for(const d of sides)for(let i=0;i<8;i++){
    const angle=phase+pi*i/4,r=.717
    const y=.85+Math.cos(angle)*r,z=Math.sin(angle)*r
    if(bot>=3){
      B(.493*d,y,z,.223,.184,.41,jackets[bot],'block',0,angle)
      B(.493*d,y+.091*Math.cos(angle),z+.091*Math.sin(angle),.176,.081,.16,i%2?paint:accents[bot],bot===9?'gem':'block',0,angle,i%2?0:4)
    }else if(bot===1){
      B(.494*d,y,z,.121,.09,.471,cyan,'block',0,angle,4)
    }else{
      B(.481*d,y,z,.37,.269,.346,dark,'block',0,angle)
      B(.481*d,y+.12*Math.cos(angle),z+.12*Math.sin(angle),.273,.097,.235,i%2?paint:silver,'block',0,angle)
    }
  }
}
function armorField(x,y,z,r,t){
  disc(x,z,r,cyan,.65,2,.034)
  disc(x,z,r*1.32,cyan,.23,3)
  for(let i=0;i<6;i++){
    const a=t*1.3+i*pi/3
    const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r
    draw('box',X,y+.49+.09*Math.sin(t*3+i),Z,r*.51,.044,.052,cyan,a,0,4)
    draw('box',X,y+.37+.09*Math.sin(t*3+i),Z,.047,.23,.052,cyan,a,0,4)
  }
}

export function player(p,t,title=false){
 let {x=0,z=0,y=0,a=0,form=1,hp=100,bot=0,paint=gold,roll=0}=p
 const integrity=100*hp/(p.maxHp||100)
 const s=p.scale??(title?1.27:.69)
 const trim=jackets[bot]??teal
 let B=model(x,y,z,a,s,p.flash>0?1:0,1+.22*Math.sin((p.swap||0)*44))
 if(!p.cinema){
 disc(x+.13,z-.16,1.31*s,black,.73)
 disc(x,z,1.75*s,black,.65,3)
 if(!p.noRing)disc(x,z,1.48*s,title?0xfff7cf:cyan,.81,2,.043,.024)
 if(p.tier>0){
   const metal=[0,0xff9551,0xddedff,0xffd452][p.tier]
   disc(x,z,1.63*s,metal,.94,2,.036,.028)
   for(let j=0;j<p.tier;j++){
     const a=t*1.45+j*2*pi/p.tier
     draw('gem',x+Math.sin(a)*1.63*s,.115,z+Math.cos(a)*1.63*s,.17*s,.19*s,.17*s,metal,a,0,4)
   }
 }
 if(p.ward>0)armorField(x,y,z,s*1.77,t)
 }
 if(form===0){
 orbTrim(B,bot,roll,paint)
 B(0,.85,0,1.72,1.72,1.72,paint,'sphere',0,roll)
 B(0,.85,0,.86,1.82,1.82,dark,'sphere',0,roll)
 B(0,.85,0,.62,1.86,1.86,trim,'sphere',0,roll)
 for(let d of sides){
 for(let i=0;i<12;i++){
   let a=i*pi/6+roll
   B(.235*d,.85+.844*Math.cos(a),.844*Math.sin(a),.184,.102,.287,steel,'block',0,a)
   B(.235*d,.85+.901*Math.cos(a),.901*Math.sin(a),.131,.026,.054,i%3?dark:cyan,'box',0,a,i%3?0:4)
 }
 rod(B,.73*d,.85,0,.88*d,.85,0,.886,dark)
 rod(B,.89*d,.85,0,.936*d,.85,0,.661,paint)
 rod(B,.94*d,.85,0,.983*d,.85,0,.483,trim)
 rod(B,.99*d,.85,0,1.01*d,.85,0,.281,cyan)
 B(.81*d,.85,0,.19,.73,.73,dark,'sphere')
 B(.89*d,.85,0,.1,.47,.47,cyan,'sphere',0,0,4)
 }
 return
 }
 const slab=form===2
 const motor=title?t*1.85:(p.motor??t*1.85)
 const ride=.021*Math.sin(motor*4)+.012*Math.sin(motor*7)
 const chassis=B
 B=offsetPart(chassis,ride,0)
 B(0,.59,0,1.91,.92,1.83,black)
 B(0,.93,-.15,1.72,.73,1.62,trim)
 B(0,1.25,-.35,1.27,.22,1.04,dark)
 B(0,1.3,-.35,1.17,.18,.97,trim)
 if(!slab)deck(B,t,motor,bot,paint)
 chassisTrim(B,bot,slab,t,motor,paint,title||p.dash>0)
 for(let d of sides){
 let X=d*.99
 const travel=title?0:(p.drive||0)-d*(p.turn||0)*.68
 const treadShift=(travel%.216+.324)%.216-.108
 chassis(X,.46,-.1,.71,.88,1.97,black)
 for(let j=-4;j<=4;j++){
 chassis(X,.42,j*.216-.08+treadShift,.78,.74,.166,dark)
 chassis(X+d*.383,.39,j*.216-.08+treadShift,.03,.38,.11,steel)
 }
 B(X,.91,-.11,.85,.72,1.86,dark)
 if(integrity>=(d===1?50:25)){
 B(X,.98,-.11,.79,.68,1.78,paint)
 }else{
 for(let j=-3;j<=3;j++)B(X,1.3,j*.2-.1,.6,.13,.09,j===0?red:steel)
 }
 B(X,1.322,-.16,.8,.023,.196,black,'box')
 B(X,1.325,-.16,.8,.026,.09,steel,'box')
 B(X,.86,.78,.59,.43,.14,black)
 B(X,.91,.857,.39,.145,.06,0xffefac,'block',0,0,4)
 B(X,.79,.857,.33,.041,.06,steel)
 for(let u of sides){
 for(let v of sides)B(X+u*.23,1.327,-.1+v*.59,.075,.032,.075,dark,'pipe')
 B(X,1.33,.23+u*.075,.38,.02,.071,dark,'box',-.4)
 }
 let R=model(x+Math.cos(a)*X*1.39*s,y+.71*s,z-Math.sin(a)*X*1.39*s,a+pi/2,s)
 track(B,R,d,t,travel,motor,!slab&&integrity>=(d===1?50:25))
 R(0,0,0,.79,.16,.79,black,'pipe',0,pi/2)
 R(0,0,.09*d,.62,.12,.62,steel,'pipe',0,pi/2)
 R(0,0,.17*d,.46,.1,.46,paint,'pipe',0,pi/2)
 R(0,0,.23*d,.24,.06,.24,black,'pipe',0,pi/2)
 B(X,.79,-1.03,.54,.42,.54,steel,'pipe',0,pi/2)
 B(X,.79,-1.27,.42,.13,.42,cyan,'pipe',0,pi/2,4)
 if(title||p.dash>0)B(X,.79,-1.56,.32,.78+.19*Math.sin(t*38),.32,0xffbf40,'cone',0,pi/2,4)
 }
 B(0,1.14,.42,1.31,.52,.58,black)
 B(0,1.41,.38,1.38,.16,.61,paint)
 const blink=1-.91*Math.pow(Math.max(0,Math.cos(t*1.68)),120)
 const gaze=.315*Math.tanh(1.8*Math.sin(t*1.92))
 B(0,1.16,.725,.97,.17*blink,.053,0x00bacd,'block',0,0,4)
 B(gaze,1.16,.758,.318,.154*blink,.022,accents[bot],'box',0,0,4)
 B(gaze,1.16,.774,.195,.099*blink,.015,0xfaffff,'box',0,0,4)
 if(slab){
 const lift=.053+.046*Math.sin(t*4)+y*.39
 B=offsetPart(B,lift,0)
 for(let d of sides){
   for(let j of sides){
     B(1.191*d,1.81,j*.834,.659,.268,.513,steel)
     bolt(B,1.191*d,1.954,j*.834,.224)
     rod(chassis,1.452*d,.35,j*.767,1.452*d,1.49+lift,j*.767,.246,silver)
     rod(chassis,1.452*d,.35,j*.767,1.452*d,.866,j*.767,.321,trim)
   }
   B(1.106*d,1.856,0,.62,.113,1.047,paint,'box',0,0,8)
   B(1.106*d,1.93,0,.354,.095,.897,black)
   for(let i=-2;i<=2;i++)B(1.106*d,1.99,i*.142,.26,.05,.065,cyan,'box',0,0,4)
 }
 B(0,1.47,0,3.15,.46,2.38,dark)
 B(0,1.68,0,2.97,.31,2.19,paint)
 B(0,1.8,0,1.43,.18,1.77,trim)
 for(let i of sides)B(0,1.91,0,i===1?.28:1,.04,i===1?1:.28,cyan)
 }else{
 const extension=title?.16*(.5+.5*Math.sin(t*2.75))**2:(p.ram||0)
 const base=B
 B=offsetPart(base,0,extension)
 blade(B,base,extension)
 if(bot===1){
   for(const d of sides)B(.35*d,.914,1.365,.068,.08,.749,cyan,'box',-.64*d,0,4)
 }else if(bot===2){
   for(const d of sides)for(let i=0;i<4;i++){
     const x=.123+i*.195,z=1.847-i*.255
     B(x*d,.515,z,.184,.42,.35,steel,'block',-.615*d,-.17)
     B(x*d,.735,z,.178,.072,.325,paint,'block',-.615*d,-.17)
   }
 }
 B(0,.49,1.15,2.14,.38,1.22,black,'prow')
 B(0,.6,1.15,2.09,.31,1.21,silver,'prow')
 B(0,.71,1.12,1.98,.31,1.15,paint,'prow')
 B(0,.865,1.03,1.31,.025,.69,dark,'prow')
 B(0,.882,1.02,1.14,.025,.6,trim,'prow')
 for(let d of sides)B(.67*d,.88,.75,.087,.04,.087,steel,'pipe')
 }
}
// Ray / floor rectangle intersection for locked lines and sweep previews.
export function rayLength(x,z,a){
 const dx=Math.sin(a),dz=Math.cos(a)
 return Math.min(dx===0?Infinity:((dx>0?10:-10)-x)/dx,
                 dz===0?Infinity:((dz>0?10:-10)-z)/dz)
}
export function enemy(e,t){
 const {x,z,a,type,state,timer}=e,L=type==='L',C=type==='C',G=type==='G',warn=state==='telegraph',atk=state==='attack'
 const cycle=t*4.4+(e.phase||0)
 const recoil=Math.max(0,e.flash||0)*.85
 let y=L?.68+.11*Math.sin(cycle):0
 let B=model(x,y,z,a,state==='spawn'?1-timer:1,e.flash>0?1:0,warn&&type==='S'?.74:1-recoil)
 let paint=warn&&Math.sin(t*32)>0?0xffb225:0xc24c2c
 disc(x,z,e.r*1.2,black,.78)
 if(state==='spawn')disc(x,z,e.r*1.4,red,.9,2,.09)
 if(state==='stunned')disc(x,z,e.r*1.38,cyan,.95,2,.05)
 if(e.sweep&&(warn||atk)){
 let a=warn?e.a-.66:e.beam
 let length=rayLength(x,z,a),X=x+Math.sin(a)*length/2,Z=z+Math.cos(a)*length/2
 draw('overlay',X,.05,Z,.1,1,length,red,a,0,4,0,.63)
 draw('box',X,1.24,Z,atk?.135:.035,atk?.135:.035,length,atk?0xffed7d:red,a,0,4)
 if(warn)for(let i=-6;i<=6;i++){
 let dir=e.a+i*.11,reach=Math.min(12,rayLength(x,z,dir))
 draw('overlay',x+Math.sin(dir)*reach/2,.04,z+Math.cos(dir)*reach/2,.08,1,reach,red,dir,0,4,0,.67)
 }
 }else if(warn){
 if(L){
 const reach=rayLength(x,z,a)
 draw('overlay',x+Math.sin(a)*reach/2,.046,z+Math.cos(a)*reach/2,.062,1,reach,0xff5b1a,a,0,4,0,.91)
 }else if(C){
 disc(x,z,4.35,0xff1f00,.24)
 disc(x,z,4.35,red,1,2,.025)
 if(timer<1.38)disc(x,z,4.35*(1-timer/1.38),red,.87,2,.05)
 }else{
 draw('overlay',x+Math.sin(a)*1.6,.04,z+Math.cos(a)*1.6,e.r*1.55,1,3.2,red,a,0,4,0,.5)
 }
 }
 if(C&&atk)disc(x,z,4.35,0xff8822,.84,2,.17)
 if(L){
 B(0,.55,0,1.24,1.24,1.24,steel,'sphere')
 B(0,.55,0,.71,1.31,1.31,paint,'sphere')
 for(let s of sides){
 B(s*.66,.45,0,.24,.54,.72,dark)
 B(s*.66,.16,0,.21,.28,.34,gold,'cone',0,0,4)
 B(s*.3,1.21,0,.061,.51,.061,black)
 }
 for(let s of sides){
   rod(B,s*.31,.59,-.21,s*.863,.58,-.1,.141,silver)
   B(s*.769,.506,-.025,.398,.418,.419,paint,'pipe')
   B(s*.769,.697,-.025,.415,.071,.427,black,'pipe')
   B(s*.769,.752,-.025,.286,.105,.286,steel,'pipe')
   B(s*.769,.82,-.025,.354,.041,.354,black,'pipe')
   for(let j=0;j<3;j++)B(s*.769,.85,-.025,.063,.036,.423,j===0?gold:silver,'box',s*cycle*2+j*pi/3)
   B(s*.769,.23,-.025,.309,.206,.309,black,'pipe')
   B(s*.769,.11,-.025,.224,.089,.224,red,'pipe',0,0,4)
   B(s*.769,-.047,-.025,.212,.327+.09*Math.cos(t*24),.212,gold,'cone',0,0,4)
   B(s*.3,1.49,0,.093,.115,.093,red,'pipe',0,0,4)
 }
 B(0,1.152,-.081,.457,.094,.431,dark)
 for(let i=-1;i<=1;i++)B(i*.113,1.21,-.081,.068,.04,.287,silver)
 const scan=warn||atk?0:.24*Math.sin(cycle*.8)
 const core=B
 B=(X,Y,Z,w,h,l,c,type,yaw=0,pitch=0,mode=0)=>core(X+Math.sin(scan)*Z,Y,Math.cos(scan)*Z,w,h,l,c,type,yaw+scan,pitch,mode)
 B(0,.55,.61,.65,.27,.65,dark,'pipe',0,pi/2)
 B(0,.55,.709,.572,.099,.572,silver,'pipe',0,pi/2)
 B(0,.55,.78,.46,.093,.46,black,'pipe',0,pi/2)
 B(0,.55,.83,.332,.21,.34,warn?0xfff6a2:red,'sphere',0,0,4)
 B(-.05,.611,.909,.146,.135,.12,0xfff7bf,'sphere',0,0,4)
 B(0,.55,.76,.4,.11,.4,warn?0xffffad:red,'pipe',0,pi/2,4)
 }else if(G||C){
 let w=C?1.85:1.25
 B(0,.68,0,w,1.2,w*.94,dark)
 B(0,1.18,0,w*.84,.77,w*.78,paint)
 B(0,1.23,w*.408,.89,.31,.2,black)
 B(0,1.24,w*.47,.64,.09,.1,gold,'box',0,0,4)
 for(let s of sides){
 B(s*w*.55,.41,0,.46,.84,w*1.16,black)
 const step=.15*w
 for(let j=-3;j<=3;j++)B(s*w*.55,.48,j*step+(((e.travel||0)%step+step*1.5)%step-step*.5),.51,.81,w*.115,steel)
 B(s*w*.56,1,0,.51,.35,w*.54,paint)
 }
 for(let d of sides){
   let X=d*w*.494
   B(X,1.46,-.414,.276,.863,.276,black,'pipe')
   B(X,1.86,-.414,.309,.162,.309,steel,'pipe')
   B(X,1.943,-.414,.199,.052,.199,dark,'pipe')
   for(let i=-2;i<=2;i++)B(X,1.245,.14+i*.123,.326,.132,.078,steel)
 }
 if(G)cog(B,0,1.616,-.12,.711,cycle*.66+(e.travel||0))
 if(e.shield){
 let Y=.77+(warn?Math.min(1,(.74-timer)*4)*.4:atk?.4:.026*Math.sin(cycle))
 for(let d of sides){
   B(.843*d,Y,.995,.163,1.568,.261,dark)
   B(.84*d,Y+.622,1.12,.204,.202,.096,gold)
   B(.84*d,Y-.61,1.12,.204,.202,.096,gold)
   B(.446*d,Y+.42,1.088,.532,.174,.161,black)
   B(.446*d,Y+.42,1.182,.45,.097,.059,red,'block',0,0,4)
 }
 B(0,Y+.779,.864,1.622,.102,.339,0xf4a92b,'box',0,0,8)
 B(0,Y-.397,1.125,1.523,.222,.068,dark)
 B(0,Y,.83,2,1.54,.36,silver)
 B(0,Y,.94,1.8,1.38,.31,steel)
 B(0,Y,1.11,1.6,.24,.035,gold,'box',0,0,6)
 }
 if(C){
 for(let d of sides){
   let lift=warn?1.38*Math.min(1,(1.38-timer)*1.24):atk?-.205:.057*Math.sin(cycle+d)
   if(state==='recover')lift-=.16*Math.exp(-6*(2-timer))*Math.cos(23*(2-timer))
   let X=d*1.054,Y=.78+.81*lift
   rod(B,.56*d,1.25,.135,X,Y,.893,.266,silver)
   rod(B,.56*d,1.25,.135,.81*d,1.25+(Y-1.25)*.51,.52,.362,steel)
   B(X,Y,.99,.763,.735,.782,0x9c321e)
   B(X,Y+.364,.99,.67,.117,.71,gold,'box',0,0,8)
   for(let j=-1;j<=1;j++)B(X+j*.23,Y-.053,1.401,.171,.661,.209,steel)
   B(X,Y-.409,.99,.667,.155,.732,black)
 }
 B(0,1.65,0,1,.42,1,steel,'pipe')
 B(0,1.855,0,.884,.153,.884,black,'pipe')
 B(0,1.952,0,1.057,.117,1.057,steel,'gear',cycle*.59+(e.travel||0))
 for(let j=0;j<6;j++){
   let theta=j*pi/3+cycle*.59+(e.travel||0)
   B(.382*Math.sin(theta),2.028,.382*Math.cos(theta),.104,.061,.104,j===0?gold:black,'pipe')
 }
 B(0,1.97,0,.64,.18,.64,red,'pipe',0,0,4)
 }
 }else{
 const anchored=B
 const bounce=.043*Math.sin(cycle*2)+(state==='approach'?.056*Math.sin((e.travel||0)*10):0)
 B=offsetPart(B,bounce,0)
 B(0,.53,0,1.03,.66,.91,dark)
 B(0,.77,0,.93,.44,.79,paint)
 B(0,.995,-.106,.462,.118,.432,dark)
 for(let j=0;j<3;j++)B(0,1.06,-.232+.116*j,.353,.037,.055,steel)
 for(let d of sides){
   rod(B,.31*d,.778,-.253,.446*d,1.209,-.41,.063,dark)
   B(.446*d,1.206,-.41,.112,.102,.11,red,'sphere',0,0,4)
   B(.267*d,.672,.456,.22,.234,.181,steel)
   B(.267*d,.672,.531,.15,.161,.121,0xffad26,'sphere',0,0,4)
   rod(B,.21*d,.47,.414,.28*d,.28,.686,.118,silver)
 }
 B(0,.59,.46,.57,.14,.11,warn?0xfff599:red,'box',0,0,4)
 for(let i of sides)for(let j of sides){
 // Diagonal foot pairs take turns planting and swinging through.
 const moving=state==='approach'
 const phase=(((e.travel||0)/1.14+(e.phase||0)+(i*j===1?.5:0))%1+1)%1
 const swing=phase>.5
 const stride=moving?.57*(Math.abs(phase*2-1)-.5):0
 const footY=.09+(moving&&swing?.235*Math.sin((phase-.5)*2*pi):0)
 const footZ=j*(atk?.92:.704)+stride
 const kneeZ=j*.48+stride*.54,kneeY=.68+bounce+(footY-.09)*.54
 rod(anchored,i*.302,.51+bounce,j*.28,i*.663,kneeY,kneeZ,.185,steel)
 rod(anchored,i*.663,kneeY,kneeZ,i*.91,footY,footZ,.139,silver)
 rod(anchored,i*.663,kneeY,kneeZ,i*.815,.39*kneeY+.61*footY,kneeZ*.39+footZ*.61,.195,dark)
 anchored(i*.663,kneeY,kneeZ,.287,.274,.287,paint)
 anchored(i*.663,kneeY+.146,kneeZ,.135,.079,.135,silver,'pipe')
 anchored(i*.91,footY,footZ,.229,.179,.259,black,'block',i*j*.951)
 }
 }
}
// Raised hoops leave an opening at wheel height, tall fins guard the
// flanks, and ground anchors show where a shockwave can lift the shell.
function plating(e,t,now){
 if(e.armor==null){
   if(e.openUntil>now)disc(e.x,e.z,e.r+.29,0x78ffd2,.96,2,.08*(e.openUntil-now)/3)
   return
 }
 const f=e.armor,r=e.r+.24
 const c=e.blockedUntil>now?0xfff1d5:e.armorColor
 disc(e.x,e.z,r+.1,c,.91,2,.057)
 const count=f===2?4:8
 for(let i=0;i<count;i++){
   const a=i*pi*2/count+(f===0?t*1.9:f===1?e.a+t*.47:pi/4)
   const B=model(e.x,0,e.z,a)
   if(f===0){
     const y=.87+.07*Math.sin(t*4)
     B(0,y,r,r*.765,.17,.11,steel)
     B(0,y+.074,r+.038,r*.72,.071,.09,c,'box',0,0,4)
     B(0,y+.16,r,.118,.118,.118,c,'sphere',0,0,4)
   }else if(f===1){
     B(0,.64,r,r*.59,1,.14,dark)
     B(0,.62,r+.077,r*.47,.74,.072,steel)
     for(const side of sides)B(0,.66+side*.36,r+.09,r*.5,.08,.089,c,'box',0,0,4)
   }else{
     B(0,.24,r,r*.42,.49,.52,black)
     B(0,.53,r,r*.38,.16,.44,steel)
     B(0,.63,r,r*.31,.073,.35,c,'block',0,0,4)
     B(0,.28,r+.28,r*.29,.126,.04,c,'box',0,0,4)
   }
 }
}
export function combat(g,t){
 player(g.p,t)
 for(let e of g.enemies){
   if(!e.boss)enemy(e,t)
   plating(e,t,g.time)
   if(e.tag>0||e.mark>0)disc(e.x,e.z,e.r*1.47,0xffda65,.84,2,.069)
   if(e.chill>0)disc(e.x,e.z,e.r*1.33,0x8edfff,.96,2,.134)
   if(e.burn>0)disc(e.x,e.z,e.r*1.22,0xff8333,.99,2,.127)
 }
 for(const f of g.effects||[]){
   const dx=f.tx-f.x,dz=f.tz-f.z,len=Math.hypot(dx,dz)
   if(!len||f.life<=0)continue
   draw('box',f.x+dx*.5,.53,f.z+dz*.5,.069,.072,len,f.color||cyan,Math.atan2(dx,dz),0,4)
   draw('box',f.x+dx*.5,.56,f.z+dz*.5,.034,.034,len,0xfcffff,Math.atan2(dx,dz),0,4)
 }
 for(let b of g.bolts){
 let c=b.color||(b.friend?cyan:0xff6215)
 disc(b.x,b.z,.85,c,.84,3)
 draw('sphere',b.x,b.y,b.z,.31,.31,.56,c,Math.atan2(b.vx,b.vz),0,4)
 }
 for(let r of g.rings){
 if(r.r<=0)continue
 disc(r.x,r.z,r.r,r.color||cyan,.92,2,.08)
 disc(r.x,r.z,r.r*.9,0xffffff,.75,2,.03)
 }
 for(let v of g.pool)if(v.life>0){
 let s=v.size*Math.min(1,v.life*6)
 draw(v.smoke?'sphere':'box',v.x,v.smoke?.7+1-v.life:v.y,v.z,s,s,v.size<.09?s*3:s,v.smoke?steel:v.c,v.life*8,v.life*13,v.size<.09?4:0)
 }
 for(let v of g.loot){
 let c=v.value>6?gold:cyan
 disc(v.x,v.z,.74,c,.61,3)
 draw('gem',v.x,v.y+.17,v.z,.41,.54,.41,c,t*4)
 }
}
export function titleScene(t,wide,bot=0,paint=gold,tier=0){
 let width=wide?Math.max(11,innerWidth/innerHeight*5.65):7.7
 let h=width*innerHeight/innerWidth
 let offset=wide?.158*width:0,down=wide?-.69:-.69+.235*h
 let x=0,z=-8
 cameraForTitle(down-offset,z+down+offset,width)
 arena(t,true)
 let a=.13+.095*Math.sin(t*.68)
 player({x,z,y:.05,a,form:1,hp:100,swap:0,bot,paint,tier},t,true)
 for(let d of sides){
 let X=Math.cos(a)*d*1.26-Math.sin(a)*1.82,Z=z-Math.sin(a)*d*1.26-Math.cos(a)*1.82
 disc(X,Z,.84,0xff8017,.92,3,0,1.09)
 }
 for(let i=0;i<64;i++){
 let k=(i*.693+t*.17)%1,X=Math.sin(i*16)*5+.2*k,Z=z+Math.cos(i*43)*4
 let s=.028*Math.sin(pi*k); if(s<.0001)continue
 draw('box',X,k*3,Z,s,s*2,s,0xffbf44,t+i,.4,4)
 disc(X,Z,.14,0xff7311,.62,3,0,k*3)
 }
}
