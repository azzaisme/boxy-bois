import {saga,endings} from './saga.js'
// The Last Shift. Time in seconds, relative to the start of each reel.
// All moving parts are posed directly from the clock, including on a late frame.
import {filmCamera,draw,glow,disc} from './renderer.js'
import {model,rod,player} from './scene.js'
import {mix,clamp} from './math.js'

const lengths=[32,14,14,14,14,28]
export const duration=id=>lengths[id]
export const chapters=['Last shift','The long way round','A hundred little lights','Open channel','The last lock','Two taps']
const script=[
 [
   [0,'Pip','Seven? When we open our repair shop, can we hang this over the door?'],
   [4.65,'Seven','You made that out of my busted headlight?'],
   [7,'Pip','Our busted headlight.'],
   [9,'Foreman','Night shift terminated. All repair units are now scrap.'],
   [12.65,'Foreman','Transfer to furnace. Erase all memories.'],
   [15.6,'Pip','Seven! What if I forget you?'],
   [18.7,'Seven','Two taps, little brother. You’ll know it’s me.'],
   [22.1,'Seven','I promise.'],
   [24,'Seven','Five locks keep that furnace running. First one’s in the yard.'],
   [28.55,'Seven','Break the locks. Bring Pip and the crew home.']
 ],[
   [0,'Seven','Pip? Tap twice if you can hear me.'],
   [3.8,'Pip',''],
   [5.4,'Pip','I switched the tracks! We’re going the long way round.'],
   [9.9,'Seven','Good thinking. I’ll cut through the Floodworks.']
 ],[
   [0,'Pip','The lights went out. I can’t see the others.'],
   [4.3,'Seven','Crew, anybody still got a little charge?'],
   [8.2,'Pip','Oh. There are so many of us.'],
   [11,'Seven','Keep those lights on. I’m heading for the Smelter.']
 ],[
   [0,'Foreman','Repair unit. Your radio has been disconnected.'],
   [4.1,'Pip','I know. I fixed it.'],
   [7,'Pip','All units, listen! My brother’s coming to get us.'],
   [10.6,'Seven','Send me a signal from the Relay Spire.']
 ],[
   [0,'Pip','Four locks down. I can see the furnace.'],
   [4.25,'Crew','We’ve got the exit open, Seven. We’ll hold it.'],
   [8,'Foreman','One repair bot cannot stop this line.'],
   [11.15,'Seven','Then it’s a good thing I brought friends.']
 ],[
   [0,'Foreman','Memory wipe in three… two…'],
   [3.9,'',''],
   [6.1,'Seven','Pip?'],
   [8,'',''],
   [10.5,'Pip','That’s two.'],
   [13,'Seven','You remember me?'],
   [15.2,'Pip','You still owe me a door.'],
   [18,'',''],
   [20,'Pip','We’re going to need a bigger shop.'],
   [23,'Seven','We’ve got the whole yard.'],
   [25.3,'Pip','Seven? Something just washed up outside.']
 ]
]
const pi=Math.PI,sides=[-1,1],cos=Math.cos,sin=Math.sin
const iron=0x1a2535,ink=0x09131f,grey=0x576576,chrome=0xa5bac0,teal=0x10b4b5,
      orange=0xffae21,red=0xff4021,cream=0xfff1bc,ice=0x81ffff
const dusk={tint:[.82,.88,1.02],haze:[.10,.20,.33]}
const alarm={tint:[.92,.72,.66],haze:[.32,.094,.074]}
const midnight={tint:[.34,.51,.71],haze:[.035,.073,.145]}
const dawn={tint:[1.13,1.06,.96],haze:[1,.622,.376]}
const amber=[.95,.48,.11],blue=[.10,.72,.97],scarlet=[1,.16,.055]
const ease=(t,a,b)=>{let u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
const tap=t=>Math.exp(-95*t*t)+Math.exp(-95*(t-.48)**2)

function sign(x,y,z,size,a=0,hot=1){
 draw('star',x,y,z,size,size,size*.124,0x90451e,a)
 const dx=sin(a)*size*.077,dz=cos(a)*size*.077
 draw('star',x+dx,y,z+dz,size*.91,size*.91,size*.042,hot?orange:grey,a,0,4)
 draw('star',x+dx*1.36,y,z+dz*1.36,size*.72,size*.72,size*.023,hot?0xffe995:iron,a,0,4)
 if(hot)glow(x+dx*2,y,z+dz*2,size*2.34,0xff9f16,.51*hot)
}

// A small independent rig. Each arm has an elbow, a telescoping wrist
// and opposed pincers. The pupils move separately from the box shell.
// Sample all channels from absolute reel time so a dropped frame, pause or
// replay cannot desynchronise the actors, their props and the environment.
let speaker='',speech=0
function pip(t,x,y,z,a=0,mood=0,lift=0,look=0,size=1,paint=teal,gift=0){
 const phase=t+x*.37+paint%17,alive=mood>=0?1:0
 const talk=alive*speech*(speaker===(paint===wine?'Rook':paint===violet?'June':'Pip')||speaker==='Crew'?1:0)
 const glance=alive*(.52*Math.tanh(4*sin(phase*1.82))+.27*sin(phase*5))
 const nod=talk*(.5+.5*sin(phase*8.5))
 const twist=alive*(.067*sin(phase*2.36)+.076*glance+.1*nod)*(paint===wine?.22:1)*(1-gift)
 const H=model(x,y,z,a,size)
 const bob=alive*(.023*sin(5*phase)+.036*nod+.013*sin(phase*9))*(1-gift)
 const B=model(x,y+bob*size,z,a+twist,size)
 const blink=1-.94*Math.max(0,cos(phase*2.65+.83))**180
 const open=mood<0?.025:blink*(mood===2?.09:mood===1?.26:.204)
 for(let s of sides){
   H(s*.311,.181,0,.231,.36,.604,ink)
   for(let i=-2;i<=2;i++)H(s*.311,.173,.117*i,.256,.332,.079,iron)
   H(s*.311,.188,.302,.17,.14,.04,chrome)
 }
 B(0,.349,0,.782,.144,.537,grey)
 B(0,.688,0,1.066,.745,.856,ink)
 B(0,.756,-.02,1.106,.681,.829,paint)
 B(0,.728,.38,1.003,.553,.155,grey)
 B(0,.727,.412,.92,.484,.159,ink)
 B(0,.729,.487,.829,.366,.028,0x052031)
 B(0,1.063,0,1.024,.139,.775,paint)
 for(let j=-2;j<=2;j++)B(j*.105,1.137,-.055,.05,.026,.339,iron)
 for(let s of sides){
   const px=s*.186+look*.054+glance*.056
   B(px,.739-.046*gift+.019*glance,.51,.103,open,.035,mood<0?0x244359:ice,'block',0,0,4)
   if(mood>=0)B(px,.752-.046*gift+.019*glance,.528,.059,.7*open,.008,0xf9fffe,'box',0,0,4)
   for(let j=0;j<2;j++)B(s*(.304+j*.046),.628,.515,.025,.035,.018,0xffa24c,'box',0,0,4)
   B(s*.392,1.122,.263,.061,.045,.061,chrome,'pipe')
   B(s*.485,.399,.372,.109,.087,.136,orange)
   if(alive){
     const brow=.878+.016*sin(phase*4+s)+nod*.024
     rod(B,px-s*.073,brow+(mood===1?.052:.007),.532,px+s*.081,brow-.008,.532,.023,teal)
   }
   B(s*.454,.933,.492,.043,.046,.036,chrome,'sphere')
   const wave=lift*(s<0?1:.72)+alive*(.085*sin(phase*3.21+s)+.048*cos(phase*6-s)+talk*(s>0?.12:.26)*sin(phase*7+s))*(1-gift)
   const elbow=.399+.267*wave+.034*sin(t*4+s)*Math.max(0,mood+1)
   const hand=mix(.345+.71*wave,.31+.397*gift,gift)
   const hx=s*(.639-.343*gift+.05*wave),hz=.43+.248*gift+.051*wave
   rod(B,s*.486,.682,0,s*.697,elbow,.062,.133,grey)
   rod(B,s*.697,elbow,.062,hx,hand,hz,.097,chrome)
   B(s*.546,.7,0,.223,.284,.33,orange)
   B(s*.697,elbow,.062,.182,.185,.183,iron)
   B(hx,hand,hz,.193,.167,.157,paint)
   for(let w of sides)B(hx+w*(.065+alive*.019*sin(phase*6+s)),hand,hz+.12,.045,.117,.116,chrome)
 }
 for(let i=-2;i<=2;i++)B(i*.047,.465,.506,.024,.024+talk*.055*(.5+.5*sin(23*t+i)),.022,talk?ice:grey,'box',0,0,4)
 const sway=alive*(.059*sin(3*phase)+.037*sin(7*phase)+.091*nod)
 rod(B,.297,1.102,-.149,.36+sway,1.389,-.17,.029,ink)
 B(.36+sway,1.389,-.17,.109,.114,.109,mood<0?grey:orange,'sphere',0,0,4)
 B(0,.458,.482,.188,.035,.037,mood===1?red:orange)
}

function hero(t,x,z,a,bot,paint,drive=0,y=.008){
 player({x,y,z,a,bot,paint,form:1,hp:100,swap:0,motor:t*1.56+drive*.52,
   drive,turn:0,scale:.765,ram:0,noRing:true,cinema:true},t)
}

// The yard extends behind the stage. The distant silhouettes are lit by
// upper windows and hazard beacons, with parallax from the moving lens.
function skyline(t,morning=false){
 draw('box',0,9,-28,130,45,.5,morning?0x608dae:0x101733,0,0,11)
 for(let i=-7;i<=7;i++){
   const x=i*2.53,h=2.45+Math.abs(sin(i*23+21))*4.91,z=-14.6+cos(i*7)*2.7
   draw('box',x,h*.5-2,z,2.45,h+4,2.3,0x263444)
   draw('pipe',x+.5,h+.711,z,.431,1.76,.431,iron)
   draw('sphere',x+.5,h+1.61,z,.127,.131,.127,red,0,0,4)
   for(let j=0;j<4;j++)
     draw('box',x-.688+j*.445,h-.613,z+1.165,.218,.195,.04,j===0||i%2?orange:ice,0,0,4)
 }
 for(let x of [-8,-5,5,8]){
   draw('block',x,1.96,-5,.51,6,.559,grey)
   for(let j=0;j<3;j++)draw('block',x,1+j*1.7,-5,.632,.309,.639,iron)
   draw('block',x,4.15,-4.652,.191,1.159,.089,morning?cream:ice,0,0,4)
 }
 for(let y of [.78,1.3,4.64])draw('pipe',0,y,-5.3,.202,28,.202,grey,pi/2,pi/2)
}
function workshop(t,morning=false,benchZ=-2.79){
 skyline(t,morning)
 line(t)
 draw('box',0,-.322,0,29,.62,19,grey)
 for(let i=-5;i<=5;i++)for(let j=-2;j<=2;j++)
   draw('floor',i*2,0,j*2,1.987,1,1.987,morning?0x707985:0x485463,0,0,7)
 draw('box',0,.009,-1.638,19,.015,.304,orange,0,0,6)
 for(let d of sides){
   const R=model(d*4.4,0,benchZ,-.18*d)
   R(0,.51,0,2.95,.993,1.19,iron)
   R(0,1.019,0,3.063,.151,1.315,chrome)
   R(0,1.947,-.5,2.91,1.73,.157,grey)
   R(0,2.82,-.347,2.97,.171,.474,iron)
   R(0,2.729,-.343,2.722,.04,.16,cream,'box',0,0,4)
   for(let j=-3;j<=3;j++){
     R(j*.369,1.989,-.362,.071,.515+.27*cos(j*6+d),.119,chrome)
     R(j*.369,2.211,-.357,.164,.216,.122,j%2?orange:teal)
     R(j*.369,.492,.607,.24,.057,.042,grey)
   }
   for(let j=0;j<3;j++)R(.571,.117*j+1.159,.032,.671,.115,.671,grey,'gear',j*.33)
   R(-.827,1.271,0,.585,.378,.581,orange)
   for(let j=0;j<3;j++){
     R(1.923+j*.91,.646,-.12,.71,1.23,.71,teal,'pipe')
     for(let y of [.181,1.101])R(1.923+j*.91,y,-.12,.802,.102,.802,iron,'pipe')
   }
 }
}
function belt(t,speed=1,a=0,z=0){
 const R=model(0,0,z,a)
 R(0,.098,0,24,.391,2.33,ink)
 for(let i=0;i<45;i++){
   const x=(i*.489+t*speed)%22-11
   R(x,.289,0,.459,.12,2.061,grey)
   R(x,.354,0,.077,.009,1.937,0x738491)
 }
 for(const side of sides){
   R(0,.263,side*1.104,23,.217,.22,iron)
   for(let i=-5;i<=5;i++){
     R(i*1.94,.411,side*1.104,.416,.115,.249,orange)
     R(i*1.94,.474,side*1.104,.237,.034,.12,ice,'box',0,0,4)
   }
 }
}
function grabber(x,y,z,open,t){
 const B=model(x,y,z,0)
 B(0,4,0,.168,8,.168,chrome,'pipe')
 B(0,.294,0,.841,.618,.841,grey,'pipe')
 B(0,.387,0,.879,.158,.879,orange,'pipe')
 B(0,0,0,1.48,.245,.745,iron)
 B(0,.009,.39,.292,.124,.092,red,'block',0,0,4)
 for(let d of sides){
   const X=d*(.645+open*.459)
   rod(B,d*.53,-.018,0,X,-.479,.012,.212,orange)
   B(X,-.488,.012,.309,.286,.29,grey)
   B(X,-.716,.014,.18,.46,.44,orange)
   B(X-d*.093,-.944,.018,.338,.139,.415,chrome)
 }
 glow(x,y+.009,z+.454,.611,red,.76+.15*cos(t*9))
}
function screen(x,y,z,s,ang,t,angry=true){
 const B=model(x,y,z,ang,s)
 B(0,0,0,4.41,2.612,.741,ink)
 B(0,0,.141,4.31,2.484,.746,grey)
 B(0,0,.27,4.094,2.294,.611,ink)
 B(0,0,.583,3.822,2.031,.05,angry?0x440d11:0x073740,'box',0,0,4)
 for(let i=-8;i<=8;i++)B(0,i*.11,.613,3.768,.017,.009,angry?0x6a1912:0x124556,'box',0,0,4)
 for(let d of sides){
   B(d*1.953,-.953,.594,.107,.111,.038,orange)
   B(d*1.953,.953,.594,.107,.111,.038,orange)
   B(d*2.243,-.452,-.12,.217,1.239,.52,iron)
 }
 if(angry){
   for(let i=-2;i<=2;i++)B(i*.465,.771,.677,.31,.087,.088,red,'box',0,0,4)
   B(0,0,.731,1.472,.433,1.472,ink,'pipe',0,pi/2)
   B(0,0,.935,1.276,.154,1.276,red,'pipe',0,pi/2,4)
   B(0,0,1.026,.981,.105,.981,iron,'pipe',0,pi/2)
   const scan=.226*Math.tanh(4*sin(t*2.47)), iris=.74+.09*cos(t*6)
   for(let i=0;i<24;i++){
     const k=i*pi/12+t*.86,r=i%2?.565:iris
     B(r*cos(k),r*sin(k),1.063,.054,.053,.025,i%3?orange:cream,'box',0,0,4)
   }
   B(scan,.058*sin(t*4),1.116,.137+.112*speech,.636+.14*sin(9*t),.115,cream,'block',0,0,4)
   for(let i=0;i<10;i++)for(const side of sides){
     B(side*(.933+i*.082),0,.643,.048,.059+speech*(.2+.45*sin(i*1.3+t*12)**2),.016,red,'box',0,0,4)
   }
   B(0,.91-(t*1.24)%1.82,.627,3.69,.017,.01,red,'box',0,0,4)
   glow(x+sin(ang)*s*1.281,y,z+cos(ang)*s*1.281,s*2.752,red,.61)
 }
 return B
}
function locks(count,t){
 const B=screen(0,1.8,-1,1,0,t,false)
 for(let j=0;j<5;j++){
   let x=(j-2)*.717,done=j<count
   const color=done?ice:red
   B(x,-.082,.697,.512,.494,.112,color,'block',0,0,4)
   B(x,-.059,.771,.086,.203,.03,ink)
   for(let d of sides)B(x+.133*d,.275+(done?.145:0),.685,.07,.325,.095,color,'box',0,0,4)
   B(x,done?.59:.433,.691,.345,.079,.095,color,'box',0,0,4)
   B(x,-.708,.681,.348,.062,.085,color,'box',0,0,4)
 }
}
function embers(t,amount=54,c=orange){
 for(let i=0;i<amount;i++){
   const k=(t*.263+i*.618)%1
   const x=sin(i*6.723)*6+sin(k*4+i)*.42,y=k*5.74,z=cos(i*49)*3.1
   const d=.026*sin(pi*k)+.002
   draw('box',x,y,z,d,d*2,d,c,i,.453,4)
   glow(x,y,z,d*8,c,.53)
 }
}
function cell(x,y,z,t,captive=true,rise=0){
 draw('block',x,y,z,1.944,.125,1.518,iron)
 const B=model(x,y+rise,z,0)
 for(let d of sides){
   B(.919*d,.887,-.621,.085,1.81,.085,grey)
   B(.919*d,.887,.621,.085,1.81,.085,grey)
 }
 B(0,1.816,0,1.973,.155,1.53,iron)
 B(0,1.814,.784,.474,.072,.036,captive?red:ice,'box',0,0,4)
 if(captive)for(let d of sides)B(.524*d,.877,.691,.048,1.763,.071,chrome)
}
function furnace(t,heat){
 const B=model(0,0,-3,0)
 B(0,2.87,-1,10.46,6.28,2,iron)
 B(0,2.36,.167,6.37,4.706,.66,grey)
 B(0,2.32,.615,5.753,4.375,.415,ink)
 B(0,2.244,.874,5.47,4.138,.178,heat>.1?0xf13608:0x282d36,'box',0,0,4)
 for(let i=-4;i<=4;i++){
   B(i*.571,2.224,.954,.417,4.179,.178,heat>.1?0xff9d13:iron,'box',0,0,4)
   B(i*.571,1.114,1.054,.266,heat>.1?1.66+.421*sin(t*9+i*6.7):2,.089,heat>.1?cream:ink,'box',0,0,4)
 }
 for(let j of [-1,1]){
   B(j*3.144,2.513,.751,.363,5.043,.667,orange)
   for(let i=0;i<9;i++)B(j*3.144,.396+i*.513,1.12,.296,.341,.078,ink)
   B(j*4.221,2.719,.183,.668,5.586,.668,chrome,'pipe')
   for(let i=0;i<5;i++)B(j*4.221,i+1,.183,.839,.15,.83,grey,'pipe')
 }
 if(heat>.1){
   glow(0,1.4,-1.54,10,0xff5011,.55*heat)
   embers(t)
 }
}

// Ballistic fragments are emitted over an interval, with a second bounce.
function spray(age,x,y,z,n){
 if(age<0||age>1)return
 for(let j=0;j<n;j++){
   const u=age-.007*j
   if(u<=0)continue
   const v=1.3+2.8*Math.abs(sin(j*32)),dy=v*u-6*u*u
   const X=x+sin(54*j)*u*1.75,Y=y+(dy>0?dy:Math.max(-y,.39*v*(u-v/6)-5*(u-v/6)**2)),Z=z+cos(j*6.1)*u
   if(Y<=.008)continue
   draw('box',X,Y,Z,.017,.087,.019,j%2?cream:orange,j,u*12,4)
   glow(X,Y,Z,.26,orange,.6*(1-age))
 }
}
function warning(t,amount){
 for(const s of sides){
   const x=3.2*s+2.73*sin(3*t+s)
   glow(x,1.53,-1.6,4.1,red,.55*amount)
   draw('box',x,1.7,-1.96,.042,3.4,.04,red,0,0,4,0,.76*amount)
 }
}
// Freight lines, cable cars and orbital tugs run on separate clocks from
// the performers. A vehicle continues its route through every camera cut.
function traffic(t,act){
 const snow=act===2,space=act===3
 for(const side of sides){
   const k=t*(space?1.37:snow?.91:2.1)+19+side*4.63
   const x=side*(k%26-13),y=(space?3.66:snow?3.12:2.45)+.38*side+(snow?x*.14:.13*sin(k*1.7)),z=-8.6+side*1.31
   const B=model(x,y,z,space?side*.25:0,.79)
   if(!space){
     const h=y-(snow?x*.14:.13*sin(k*1.7))+1.17
     rod(model(0,0,0,0),-15,h-(snow?2.1:0),z,15,h+(snow?2.1:0),z,.065,ink)
     rod(B,0,.46,0,.12*sin(k),1.49,0,.103,grey)
     B(0,1.46,0,.54,.24,.31,orange)
   }
   B(0,0,0,2.29,1.07,1.07,snow?wine:space?chrome:iron)
   B(0,.47,0,2.45,.22,1.21,grey)
   for(let i=-2;i<=2;i++){
     B(i*.407,.14,.542,.293,.316,.04,space?ice:cream,'box',0,0,4)
     B(i*.407,-.28,.536,.34,.147,.046,orange)
   }
   if(space)for(let j of sides)B(-side*1.35,0,j*.41,.78+.32*sin(t*11+j),.32,.33,ice,'sphere',0,0,4)
   glow(x+side*.85,y,z+.56,1.35,space?ice:orange,.74)
 }
}
function line(t){
 traffic(t,1)
 // Mobile service head tracks along a rail, stops to weld, then retracts.
 for(const s of sides){
   const p=(t+s*1.17+6)%5
   const x=s*(3.44+1.42*(1-ease(p,0,1.69)+ease(p,3.51,5)))
   const y=1.53-.32*(ease(p,.84,1.91)-ease(p,3.05,3.79))
   draw('box',s*4.19,3.51,-2.43,3.49,.185,.189,iron)
   draw('block',x,3.5,-2.43,.65,.42,.51,orange)
   draw('pipe',x,(y+3.5)*.5,-2.43,.145,3.5-y,.145,chrome)
   draw('block',x,y+.19,-2.43,.336,.42,.312,ink)
   draw('gear',x,y+.32,-2.26,.35,.11,.35,orange,t*4,pi/2)
   if(p>1.71&&p<3.5){
     glow(x,y,-2.13,1.89,ice,Math.max(0,sin((p-1.71)*2.5))*(.52+.35*sin(32*t)))
     spray(p-1.71,x,y,-2.14,14)
     spray(p-2.38,x,y,-2.14,12)
   }
 }
 for(let j=0;j<54;j++){
   const q=(j*.618+t*.059)%1
   glow(5.2*sin(j*31)+.62*cos(t+j),4*q,3*cos(j*51),.036+.13*(j%4===0),cream,.32*sin(pi*q))
 }
}

function intro(t,cam,seven){
 if(t<9){
   // From a macro of the little brother's gift, cut to the siblings together.
   let x=.84,a=-.26
   if(t<4.65)cam([.675,.671,.34,3.42,.177,.163],[.49,.628,.29,4.54,-.19,.264],0,4.65,dusk,[.64,.748,.941,2.72,amber])
   else cam([-.213,.654,.16,6.52,-.31,.319],[-.182,.65,.047,6.21,.16,.27],4.65,9,dusk,[.64,.748,.941,3.64,amber])
   workshop(t)
   const offer=ease(t,.81,2.82),alert=ease(t,7.94,8.91),lean=ease(t,2.1,5.24)
   seven(-1.72+.29*lean,.14*lean,.76+.28*lean-.58*alert,.36*lean)
   pip(t,x,.012,0,a+.69*alert,alert>.63?1:t>6.9?2:0,.45-.414*offer+.67*alert,-1,1,teal,1-offer)
   sign(x-.176,.752-.446*offer+.014*sin(t*4),.723,.696,a)
   if(alert)warning(t,alert)
   embers(t,16,cream)
 }else if(t<13){
   cam([-.155,1.79,.14,6.791,.199,.006],[0,1.96,.031,4.774,-.127,-.037],9,13,alarm,[0,1.766,.96,4,scarlet])
   workshop(t)
   screen(0,1.98,-.817,1,0,t)
   const recoil=ease(t,9.02,9.74),brace=ease(t,10.61,12.71)
   seven(-1.43-.23*recoil+.15*brace,.14+.19*recoil-.33*brace,.46+1.84*recoil-1.49*brace,.29*recoil)
   pip(t,.84-.05*brace,.01,.09*recoil,.43-1.21*recoil+.52*brace,1,.7-.43*recoil+.32*brace,-1)
   sign(.664,.311,.723,.696,-.26)
   warning(t,1)
   grabber(3.8-3.01*ease(t,10.7,13),4.21-.56*ease(t,11,13),.02,.85,t)
   embers(t,23,red)
 }else if(t<17.6){
   const down=ease(t,13.1,14.42),up=ease(t,14.88,16.3),carry=ease(t,15.7,17.6)
   const x=.79+.936*carry,high=.25*up+.48*up+.032
   cam([-.089,.845,.31,6.21,-.32,.273],[.411,1.102,.222,6.742,.063,.156],13,17.6,alarm,[x,2.2,.9,3,scarlet])
   workshop(t)
   warning(t,1)
   const reach=ease(t,14.12,16.63)
   seven(-1.54+.698*reach,.437*reach,.811+.56*reach,.82*reach)
   spray(t-14.69,x,.63,.14,29)
   spray(t-15.67,.106,.05,1.07,16)
   pip(t,x,high,0,-.26+.11*sin(7*t)*up,1,.092+up*(.728+.267*sin(t*9)),-1)
   grabber(x,high+1.328+(1-down)*2.29,0,.85*(1-ease(t,14.349,14.822)),t)
   const drop=ease(t,14.9,15.683)
   sign(.614-.508*drop,.329+.128*Math.abs(sin((t-14.9)*7))*drop*(1-ease(t,15.9,16.833)),.723+.348*drop,.696,-.26+drop*.849)
 }else if(t<22){
   let x=-2.1+(t-17.6)*1.235
   cam([x-.32,.882,.1,5.67,-.256,.233],[x-.813,.844,.23,7.666,.15,.272],17.6,22,alarm,[x,.79,.725,3.121,scarlet])
   workshop(t)
   belt(t,1.235)
   warning(t,.67)
   // Seven runs abreast of the freight line while the prisoners knock back.
   seven(x-1.92-.29*cos(t*3),1.87,1.88,1.235*t)
   spray((t*.95)%1,x-2.73,.082,1.82,12)
   const response=tap(t-20.5)
   pip(t,x,.422,0,-.174,1,.53+.15*sin(t*8)+.41*response,-1)
   if(response>.001)glow(x-.54,1.235,.818,1.332,orange,response*.89)
   cell(x,.369,0,t)
   for(let j=1;j<4;j++){
     const X=x+j*2.425
     pip(t+j,X,.426,0,0,1,.21+.56*tap(t-20.62-j*.18),-1,.86,j%2?orange:grey)
     cell(X,.369,0,t)
   }
   embers(t,26)
 }else if(t<24){
   cam([.064,.506,1,3.459,.031,.092],[.053,.628,1,4.272,-.164,.114],22,24,dusk,[.052,.34,1.575,2.517,amber])
   workshop(t)
   seven(0,-.459+ease(t,22,23)*.247,0,.23*ease(t,22,23))
   sign(.057,.335,1.442,.696,-.341)
 }else if(t<28.35){
   cam([0,1.73,-.269,6.22,-.234,.104],[0,1.75,-.337,5.58,.12,.035],24,28.35,midnight,[0,1.76,.524,3,blue])
   workshop(t)
   locks(0,t)
 }else{
   const d=ease(t,28.54,32),z=-1.939+5.73*d
   cam([0,.68,z,5.04,.536,.301],[0,.623,z,3.82,.177,.079],28.35,32,dusk,[0,1,z+1.1,3.446,amber])
   workshop(t)
   seven(0,z,0,d*5.73)
   for(const s of sides){
     glow(s*.57,.31,z-.79,1.34+d,ice,.78)
     for(let j=0;j<3;j++)spray((t*1.82+j/3)%1,s*.7,.08,z-.6-j*.42,8)
   }
   sign(.343,1.193,z+.319,.394)
   embers(t)
 }
}

function interlude(id,t,cam,seven){
 if(id===1){
   if(t<5.3){
     const pulse=tap(t-4.022)
     cam([0,.702,.244,5.722,.214,.358],[0,.621,.519,4.38,-.171,.172],0,5.3,midnight,[0,.766,1.313,1.924+pulse,amber])
     workshop(t)
     seven(0,-.6,.047)
     sign(.012,.366+.079*pulse,1.229,.732,.139,1+pulse)
     for(const a of [4.02,4.5]){
       const r=(t-a)*3.527
       if(r>0&&r<2.8)disc(0,1.129,r,orange,1-r/2.8,2,.044)
     }
   }else if(t<9.9){
     const toggle=ease(t,6.161,6.72)
     cam([.052,.899,.309,4.561,.262,.333],[.041,.817,.103,4.952,-.103,.324],5.3,9.9,dusk,[1,.791,.926,2.1,blue])
     workshop(t);belt(t)
     pip(t,-.169,.444,0,.193,0,.525+.385*toggle,1)
     cell(-.169,.359,0,t)
     const B=model(.74,.489,.684,0)
     B(0,.02,0,.346,.15,.547,grey)
     const z=.336-.574*toggle
     rod(B,0,.078,0,0,.619,z,.099,chrome)
     B(0,.655,z,.298,.225,.214,toggle>.6?ice:red)
   }else{
     cam([0,1.099,.022,9.51,.399,.386],[.298,1.117,-.221,8.875,.149,.313],9.9,14,dusk,[0,1.5,1.32,3,blue])
     workshop(t)
     locks(1,t)
     seven(-1.456+2.405*ease(t,10,14),1.434,1.31,t*.724)
     embers(t,21,ice)
   }
 }else if(id===2){
   const lit=ease(t,5,8.51)
   const x=lit*3
   cam([0,.903,.087,4.354,-.223,.145],[0,.87,-.302,11.8,.124,.302],0,12.96,midnight,[0,1.437,.692,2+x,blue])
   workshop(t,false,-4.361)
   pip(t,0,.016,0,0,t<6.43?1:0,.319+.496*lit,sin(t*2))
   for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
     if(!i&&!j)continue
     const u=i*1.616,v=-j*1.532
     const level=ease(t,5.372+.562*Math.abs(i)+.486*j,5.721+.562*Math.abs(i)+.486*j)
     const step=ease(t,6.18+.41*Math.abs(i)+j*.33,9.51+j*.76)
     pip(t+i+j,u-.158*Math.sign(i)*step,.01,v+.58*step,-.092*i*(1+step),level>.5?0:-1,.362*level+.36*step,0,.819,(i+j)%3===0?teal:(i+j)%3===1?orange:0xa05136)
     if(level>0)glow(u,.623,v+.45+.58*step,1.269,ice,level*.49)
   }
   embers(t,25,ice)
 }else if(id===3){
   if(t<4.06){
     cam([0,1.83,-.319,6.251,-.171,.023],[0,1.796,-.4,5.461,.154,.126],0,4.06,alarm,[0,1.8,.161,3,scarlet])
     workshop(t)
     screen(0,1.954,-1.019,1,0,t)
   }else if(t<10.6){
     cam([0,.994,.461,4.126,.303,.18],[-.107,.926,.236,4.744,-.139,.247],4.06,10.6,dusk,[-.838,.651,.84,2.347,blue])
     workshop(t)
     screen(0,1.229,-.733,.967,0,t,false)
     draw('block',-.222,.193,.465,2.734,.464,1.462,grey)
     pip(t,0,.436,.496,0,t<6.531?2:0,.593+.316*sin(t*4.55),.38)
     const R=model(-1.029,.406,.754,0)
     R(0,.061,0,.725,.262,.457,iron)
     for(let s of sides){
       rod(R,.205*s,.063,0,.054*s,.56,.049,.07,s<0?red:ice)
       R(.185*s,.117,.242,.141,.069,.038,ice,'box',0,0,4)
     }
     glow(-1.029,.962,.802,1.366,ice,.56+.322*sin(t*4.834))
     embers(t,29)
   }else{
     cam([0,1.729,-.341,5.467,.19,.115],[0,1.724,-.34,6.512,-.155,.131],10.6,14,dusk,[0,2,.68,3,blue])
     workshop(t)
     locks(3,t)
   }
 }else{
   if(t<4.25){
     cam([0,1.09,.014,6.72,.159,.147],[0,.919,.06,5.394,-.139,.088],0,4.25,alarm,[0,1.017,.077,4,scarlet])
     workshop(t);belt(0,0,pi/2);furnace(t,1)
     pip(t,0,.447,.639,0,1,.718,-.487)
     cell(0,.372,.639,t)
   }else if(t<8){
     const open=ease(t,4.3,6.92)
     cam([.075,.939,.23,6.86,-.058,.177],[.084,1.077,.318,8.211,.09,.249],4.25,8,dusk,[0,1.049,.76,3.7,amber])
     workshop(t)
     for(let s of sides){
       let x=s*(1.478+open*1.61)
       draw('block',x,1.586,0,2.992,3.43,.57,grey)
       draw('block',x-s*1.299,1.582,.281,.23,3.129,.073,orange)
       pip(t,s*(.849+1.364*open),.008,.678,.444*s,1,.981,-s,1.1,s>0?0x98502f:0x4789c4)
     }
     seven(0,-1.597+1.387*open,0,open)
   }else if(t<11.15){
     cam([0,1.821,-.248,5.315,.077,-.09],[0,1.803,-.166,5.116,-.083,-.14],8,11.15,alarm,[0,1.91,.972,3.7,scarlet])
     workshop(t);screen(0,1.91,-1.1,1.12,0,t)
   }else{
     cam([0,.722,.471,4.041,.183,.221],[0,.805,.44,7.89,-.178,.145],11.15,14,dusk,[0,1.224,1.522,3.546,amber])
     workshop(t)
     seven(0,-.56+.94*ease(t,11.15,13.88),0,ease(t,11.15,13.88))
     for(let i of [-2,-1,1,2])pip(i+t,i*1.567,.01,-1.38+1.18*ease(t,10.89+Math.abs(i)*.33,13.71),-i*.091,0,.511+.271*sin(t*5+i),0,.936,i%2?0x4789c4:0xb94b32)
   }
 }
}

function finale(t,cam,seven){
 if(t<10.5){
   const z=1.682-Math.min(t,4)*.427
   const heat=1-ease(t,3.33,4)
   const pulse=tap(t-8.304)
   if(t<4)cam([0,1.476,z,8.751,-.276,.24],[0,1.16,z,4.573,.061,.149],0,4,alarm,[0,1,-1.51,4.07,scarlet])
   else cam([.029,1.071,z+.276,4.991,.257,.188],[.125,1.084,z+.365,3.789,-.16,.148],4,10.5,midnight,[.467,.96,.842,1.311+1.285*pulse,amber])
   workshop(t);belt(Math.min(t,4),.427,pi/2);furnace(t,heat)
   pip(t,0,.427,z,.059,-1,.037)
   cell(0,.364,z,t,t<4)
   if(t>2.6){
     const approach=ease(t,2.6,7.541)
     sign(1.987-1.29*approach-.063*pulse,.945,z+.829-.189*pulse,.623,-.188,.5+1.4*pulse)
     seven(3.61-1.875*approach,z+.701,-1.28,1.86*approach)
   }
 }else if(t<18){
   const wake=ease(t,10.5,11.5),rise=ease(t,11.071,13.392)
   if(t<13)cam([0,1.021,.412,3.28,-.106,.16],[.146,.983,.346,4.04,.121,.227],10.5,13,dusk,[.353,.966,1.217,2.546,amber])
   else cam([.852,.831,.38,5.441,.213,.266],[.917,.781,.496,6.597,-.26,.195],13,18,dusk,[.432,.933,1.54,3.558,amber])
   workshop(t);belt(0,0,pi/2);furnace(t,0)
   const x=-.421*rise
   pip(t,x,.427,0,.055+rise*.424,t<10.684?-1:t>15.77?2:0,.319+.453*wake,1)
   cell(0,.364,0,t,false,rise*4.68)
   const meet=ease(t,11.13,14.41)
   seven(1.736-.265*meet,.694+.151*meet,-1.28+.27*meet,.32*meet)
   for(const s of sides)spray(t-11.57,s*.89,.627,.38,10)
   sign(.681,.945,.829,.623,-.188)
   embers(t,15)
 }else{
   const up=ease(t,18.235,20.569)
   const y=1.237+1.896*up
   cam([0,1.286,-.211,7.998,.164,.255],[0,1.685,-.223,12.394,-.2,.134],18,28,dawn,[0,y,.18,4.88,amber])
   workshop(t,true)
   const B=model(0,0,-1.764,0)
   B(0,1.761,0,5.772,3.71,.875,teal)
   B(0,1.354,.416,3.852,2.746,.186,ink)
   B(0,3.674,0,6.207,.416,1.354,orange)
   for(let s of sides){
     B(2.241*s,1.389,.467,.144,2.326,.121,cream,'box',0,0,4)
     B(s*.766,1.344,.575,1.384,2.455,.101,grey)
     B(s*.134,1.18,.703,.096,.714,.07,orange)
     rod(B,s*.484,y+.21,1.116,s*.484,3.976,1.118,.036,ink)
     for(let i=0;i<2;i++)pip(t+i, s*(2.342+i*1.169),.014,-.245,-s*.249,2,.61+.315*sin(4*t+s+i),0,.831,i===0?0x98523b:0x4682ab)
   }
   sign(0,y,-.681,1.671,0)
   seven(-.746,.535,.138)
   pip(t,.871,.012,.633,-.238,2,.697+.216*sin(t*4),-1)
   embers(t,47,cream)
 }
}

// The harbor line runs behind the maintenance platform. Moving water,
 // tram suspension and the bell clapper all share the reel clock.
const violet=0xb071fa, wine=0xbd3453, brass=0xd58737
function platform(t,act){
 traffic(t,act)
 if(act===1)for(let j=0;j<149;j++){
   const q=(.173*j+t*(1.26+.19*cos(j)))%1
   const x=6*sin(j*45)+q*.67,z=-3.62+2.56*sin(j*67)
   draw('box',x,(1-q)*6,z,.011,.194,.011,0x648dae,pi/2,-.113,4)
   if(q>.88)glow(x,.05,z,.16,ice,.45)
 }
 draw('box',0,-.31,1,22,.57,8,iron)
 for(let i=-5;i<=5;i++)for(let j=-1;j<=2;j++)
   draw('floor',i*2,0,j*2,1.98,1,1.98,act===2?0x666677:0x465969,0,0,7)
 draw('box',0,.011,-2.7,22,.018,.34,orange,0,0,6)
 for(const s of sides){
   const B=model(4*s,0,-2.6,0)
   B(0,2,0,.41,4,.45,grey)
   B(0,1.81,.25,.235,2.74,.1,act===1?orange:ice,'box',0,0,4)
   for(let j=0;j<4;j++)B(0,j*1.2+.14,0,.59,.23,.58,iron)
 }
 if(act===1){
   skyline(t)
   draw('box',0,-.85,-8,40,.44,10,0x063452)
   for(let i=0;i<94;i++){
     const x=10*sin(51*i+t*.23),z=-7+3.93*cos(i*14)
     draw('box',x,-.63+.065*sin(i*22+t*3),z,.92,.17,.226,i%7?0x18718a:0x69dede,.17*sin(i),0,i%7?0:4)
   }
 }else if(act===2){
   draw('box',0,8,-23,120,52,.3,0x8eb8cc,0,0,11)
   for(let i=-8;i<=8;i++){
     const h=7+4*cos(i*34)
     draw('cone',i*3.7,1,-12,9,h,9,0x537998)
     draw('cone',i*3.7,1+h*.305,-12,3.56,h*.4,3.56,0xd7ecff)
   }
   for(let i=-5;i<=5;i++){
     const x=2.39*i,z=-7+sin(4*i)
     draw('pipe',x,0,z,.4,5,.4,iron)
     for(let j=0;j<3;j++)draw('cone',x,1+j*.73+.83*sin(i),z,2-j*.48,2.25,2-j*.48,j===2?0xd7eeef:0x175759)
   }
   for(let i=0;i<130;i++)draw('box',7*sin(i*3+t*.18),6-(i*.27+t*.77)%6,4*cos(i*56),.033,.043,.03,cream,i,0,4)
 }else{
   draw('box',0,8,-22,99,44,.5,0x080e30,0,0,11)
   draw('sphere',-5,-8,-19,24,24,24,0x456ad5,0,0,12)
   for(let i=0;i<123;i++){
     const d=.062+.035*sin(t*3+i)
     draw('box',21*cos(i*13),9*sin(i*8.21)+5,-20,d,d,d,cream,0,0,4)
   }
   for(let j=-1;j<=1;j++){
     const B=model(4.3*j,0,-7+cos(t*.6+j)*.3,0,.65)
     B(0,1.28,0,1.66,2.37,1.51,grey,'pipe')
     for(let i of sides){
       B(i*1.88,1.4,0,2.14,.17,.19,chrome)
       for(let p=0;p<4;p++)B(i*(1.23+p*.54),1.4,0,.471,1.49,.13,0x473989)
       B(0,1.3+i,0,1.77,.19,1.77,orange,'pipe')
     }
   }
 }
}
function tram(t,x,y,doors){
 const B=model(x,y,-3.55,0)
 B(0,1.25,0,10,2.64,1.6,0x0b8890)
 B(0,2.63,0,10.25,.255,1.8,chrome)
 for(let s of sides){
   B(s*3.06,.82,.81,3.74,.19,.052,orange)
   B(s*3.06,.08,0,2.99,.62,1.32,iron)
   for(let i=0;i<3;i++){
     const u=s*(1.88+i*1.18)
     B(u,1.77,.81,1.04,1.27,.108,ink)
     B(u,1.77,.86,.91,1.08,.05,0x236585,'box',0,0,4)
     const wake=ease(doors,.09+i*.15,.47+i*.15)
     const face=1.63+wake*(.2+.044*sin(i+3*t+s))
     B(u,face,.9,.68,.54,.06,iron)
     for(let k of sides)B(u+k*.127-.068*s*wake,face+.03,.944,.067,.024+wake*.14,.039,wake>.25?ice:grey,'box',0,0,4)
     B(u,.12,.69,.78,.19,.78,iron,'pipe',0,pi/2)
     B(u,.12,.8,.45,.089,.45,chrome,'pipe',0,pi/2)
   }
   const u=s*(.55+doors*1.03)
   B(u,1.22,1.061,1.07,2.45,.134,orange)
   B(u,1.69,1.15,.76,.91,.082,ink)
 }
 B(0,1.23,.851,2.21,2.44,.12,ink)
 B(0,2.63,.966,1.78,.11,.121,doors?ice:red,'box',0,0,4)
}
function chime(t){
 const B=model(0,1.32,.21,.12*sin(t*3))
 B(0,-.78,0,1.74,1.11,1.74,iron,'pipe')
 B(0,-.36,0,1.68,.16,1.68,chrome,'pipe')
 B(0,0,0,1.32,.23,1.32,brass,'pipe')
 B(0,.15,0,1.13,.112,1.13,orange,'pipe')
 B(0,.22,0,1.08,.92,1.08,brass,'sphere')
 B(0,.74,0,.19,.23,.19,iron,'pipe')
 B(.18*sin(t*5),-.071,.636,.24,.24,.24,orange,'sphere',0,0,4)
 glow(0,.93,1,2.13,orange,.26+.23*cos(t*5))
}
function bank(t,open){
 for(let i=-3;i<=3;i++){
   const x=1.49*i
   const B=model(x,0,-1.88,.02*i)
   B(0,1.79,0,1.467,3.62,1.4,iron)
   for(let j=0;j<3;j++){
     const phase=t*2.9+i*1.8+j*2.19
     const release=ease(open,.051*(j+Math.abs(i)),.61+.06*j)
     const z=.7+release*(1-Math.min(1,Math.abs(i)*.4))*(j*.3+.16)
     const c=j===1&&i===0?violet:ice
     B(0,.62+1.18*j,z,1.336,1.05,.99,grey)
     B(0,.62+1.18*j,z+.52,1.063,.698,.151,ink)
     B(0,.71+1.18*j,z+.61,.364,.364,.364,c,'gem',t+.45*phase,.16*sin(phase),4)
     for(let d of sides)B(d*.405,.42+1.18*j,z+.62,.074,.09,.062,sin(phase+d)>.35?orange:c,'box',0,0,4)
   }
 }
}
function loom(t,height,lights){
 const B=model(0,height,-2.3,0)
 B(0,1.892,0,2.448,2.76,2.448,iron,'pipe')
 for(let j=0;j<4;j++){
   const r=1.93-.193*j
   B(0,.66+j*.89,0,r*2.55,.28,r*2.55,j%2?brass:grey,'gear',t*(j%2?.26:-.26))
   for(let i=0;i<16;i++){
     const a=i*pi/8+(j%2?1:-1)*t*.26
     const c=lights?j%2?ice:orange:grey
     B(r*sin(a),.901+j*.89,r*cos(a),.18,.6,.16,c,'block',a,0,lights?4:0)
   }
 }
 for(let i=-5;i<=5;i++){
   const y=2.1+.41*sin(t*2+i)
   B(i*.61,y,-.51,.045,3.61,.045,lights?ice:grey,'pipe',0,0,lights?4:0)
   B(i*.61,y+1.83,-.51,.297,.451,.297,lights?violet:grey,'gem',i+t,0,lights?4:0)
 }
 if(lights)glow(0,height+1.87,-.08,5,ice,.41)
}
function garden(t,bloom){
 for(let i=-4;i<=4;i++){
   const B=model(i*1.41,0,-1.4+.34*cos(i),sin(i)*.47)
   B(0,.34,0,1.31,.68,.87,0x96563c)
   B(0,.68,0,1.39,.15,.94,cream)
   const h=1+ease(bloom,.048*(i+4),.76+.056*Math.abs(i))*(.96+.49*sin(i))+.064*sin(3*t+i)
   B(0,.7+h/2,0,.073,h,.073,0x3cbc77,'pipe')
   for(let s of sides){
     rod(B,0,.71+h*.4,0,s*.45,.7+h*.69,.08,.18,0x38af6c)
   }
   for(let j=0;j<7;j++){
     const a=j*pi*2/7+.37*sin(t*2+i)
     B(.33*sin(a),.7+h+.33*cos(a),0,.33,.33,.206,i%2?violet:cream,'sphere',0,0,4)
   }
   B(0,.7+h,.12,.47,.47,.268,orange,'sphere',0,0,4)
 }
}
function rook(t,x,z,bound=false){
 pip(t,x,.019,z,-.24,bound?1:0,.35+.18*sin(3*t),-1,1.43,wine)
 const B=model(x,0,z,-.24,1.43)
 for(let side of sides){
   B(.523*side,.74,.05,.16,.56,.56,iron,'pipe',pi/2,pi/2)
   B(.343*side,1.22,.068,.195,.253,.41,chrome)
   B(.296*side,.569,.491,.344,.104,.12,orange)
   if(bound)rod(B,.63*side,.738,.395,1.17*side,5,-1,.033,red)
 }
 B(0,1.15,.29,1.06,.156,.397,iron)
 B(0,1.165,.484,.344,.087,.082,bound?red:cream,'box',0,0,4)
}
function june(t,x,z,awake=true){
 pip(t,x,.013,z,.211,awake?0:1,awake?.762:.116,1,.86,violet)
 sign(x-.224,.95,z+.371,.264,.18,awake?1:0)
}

function cup(t,x,z){
 const B=model(x,0,z,.16*cos(t))
 B(0,.396,0,.87,.77,.87,0x196cde,'pipe')
 B(0,.785,0,.9,.084,.9,ice,'pipe')
 B(0,.821,0,.76,.037,.76,ink,'pipe')
 for(let s of sides)B(.523,.419+s*.184,0,.342,.081,.116,0x196cde)
 B(.672,.414,0,.091,.416,.116,0x196cde)
 sign(x,.411,z+.446,.331)
}
function beacon(t,x,z,c=ice){
 const B=model(x,0,z,t*.42)
 B(0,.211,0,.96,.396,.96,iron,'gear')
 B(0,.41,0,.71,.053,.71,c,'pipe',0,0,4)
 const h=.872+.08*cos(t*2)
 B(0,h,0,.53,.687,.528,c,'gem',t,.16*sin(t*3),4)
 glow(x,h,z,1.42,c,.57)
}
function broadcast(t,color){
 for(let i=0;i<42;i++){
   const a=2.4*i,k=(i*.74+t*.276)%1
   const x=8*cos(a)*k,y=2.01+4*sin(a)*k,z=-2+4*k
   draw('gem',x,y,z,.124,.233,.124,color,i+t*3,0,4)
   glow(x,y,z,.51,color,.58)
 }
}
// The paper trail leads from the tram receipts to a signed contract.
// The two pieces fall independently when June tears it up.
function paper(t,x,z,split,color){
 const B=model(x,0,z,-.17)
 const tear=.312*split
 for(const side of sides){
   const u=side*(.279+tear)
   const y=1.18-split*.669+side*tear*.33
   B(u,y,0,.562,1.271,.036,cream)
   B(u,y+.429,.021,.509,.169,.017,color)
   for(let j=0;j<4;j++)B(u,y+.211-j*.113,.021,.482-.07*(j%3),.049,.013,grey)
   B(u,y-.376,.024,.201,.058,.017,ink,'block',0,side*.3)
 }
 B(.289+tear,1.036-.67*split,.059,.246,.059,.246,red,'pipe',0,pi/2)
}
function rocket(t,up){
 const B=model(0,up*3,-2.19,0)
 B(0,1.896,0,1.66,3.52,1.66,chrome,'pipe')
 B(0,3.973,0,1.693,1.64,1.693,orange,'cone')
 B(0,2.415,.741,.981,.196,.981,iron,'pipe',0,pi/2)
 B(0,2.415,.86,.72,.114,.72,ice,'pipe',0,pi/2,4)
 for(let s of sides){
   B(s*.932,.791,0,.417,1.773,.611,wine)
   B(s*.931,1.725,0,.526,.622,.625,cream,'cone')
   B(s*.583,.281,0,.631,.58,.631,ink,'pipe')
 }
 for(let j=0;j<4;j++)B(0,.831+j*.178,0,1.76,.083,1.76,iron,'pipe')
 if(up>.02)glow(0,up*3-.1,-1.712,2.659+.33*sin(32*t),orange,.81)
}
function liftDoors(t,open){
 for(const s of sides){
   const B=model((1.54+2.92*open)*s,0,-1.037,0)
   B(0,1.916,0,3.084,4.04,.302,0x39607e)
   B(-s*1.24,1.882,.176,.213,4,.129,chrome)
   for(let j=-2;j<=2;j++){
     B(.174,1.94+j*.704,.166,2.34,.524,.132,iron)
     B(.174,1.94+j*.704,.245,1.93,.089,.019,open>.5?ice:orange,'box',0,0,4)
   }
 }
}

function passage(id,t,cam,seven){
 const n=1+Math.floor((id-6)/2),act=Math.ceil(n/7),after=id%2
 const d=ease(t,1,10),m=ease(t,7,10.3),a=(n%2?.28:-.28)*(after?-1:1)
 const focus=t>=7&&t<10.75
 const locked=n===16&&after||n===17&&!after
 const grade=after&&!locked?{tint:[1.12,.947,.813],haze:[.689,.431,.236]}:act===1?dusk:act===2?{tint:[.83,.98,1.19],haze:[.33,.57,.72]}:midnight
 const shop=n===1&&!after||n===6&&after||n===11&&!after||n===15&&!after
 const lens=after?.368:act===2?.27:.185
 const light=[0,1.55,1.6,4.9,locked?scarlet:act===2||shop?amber:blue]
 if(after&&focus){
   // Open with a wide stage and cut in to the answering character or object.
   const x=[0,-1.45,1.31,.539,1.66,.26,-.235,-1.14,.1,-1.12,.14,-1.72,.09,.24,1.36,.48,.19,.59,-1.29,-1.44,.49,0][n]
   const y=n===11?1.37:n===15?1.77:.78
   const w=n===15?7.65:4.55
   cam([x,y,.5,w,-.23,.29],[x*.88,y,.613,w*.84,.17,.142],7,10.75,grade,light)
 }else if(n===15&&!after&&t>=10.75)cam([0,3,-1.8,10,-.18,.123],[0,4,-1.5,13,.12,.128],10.75,14,dusk,light)
 else if(focus)cam([0,.939,.426,4.89,-a,.235],[0,1.04,.42,4.13,.1,.16],7,10.75,grade,light)
 else if(t<7)cam([0,1.38,0,10.17,a,lens],[0,1.12,.19,7.48,-.13,lens+.049],0,7,shop?dawn:grade,light)
 else cam([0,1.211,.18,6.84,-a,.109],[0,1.23,0,8.7,.102,.196],10.75,14,shop?dawn:grade,light)
 if(shop)workshop(t,true)
 else platform(t,act)
 if(n<=7){
   if(!shop)tram(t,n===3?-6+6*d:n===5?5*d:0,n===2?1.51*d-1.5:n===6?d-.98:0,after?d:0)
   if(n===1||n===4){
     chime(t)
     if(shop)pip(t,1.39,.017,.24,-.43,0,.329+.534*tap(t-7.33),-1)
     else if(n===4)rook(t,1.66,.25)
     else beacon(t,1.42,0)
     seven(-1.69,.31,.58)
     if(after)broadcast(t,ice)
   }else if(n===2){
     seven(-1.67,.1,.82);beacon(t,0,.396,after?ice:orange)
     for(let s of sides){
       const B=model(1.43,.021,.06,s*t)
       B(0,.432+s*.165,0,1.42,.222,1.42,s<0?grey:orange,'gear')
     }
   }else if(n===5){
     for(let i=-2;i<=2;i++){
       const h=1.47+.58*d
       draw('pipe',i*1.34,h/2,-.51,.182,h,.182,orange)
       draw('block',i*1.34,h,-.51,1.35,.27,1.48,grey)
       pip(t+i,i*1.34,.014,.44,0,0,.38+.46*ease(t,6.7+i*.42,8.37+i*.42),0,.899,i%2?wine:teal)
     }
   }else{
     if(n===3||n===6&&!after){
       rook(t,.19+.46*m,.29)
       if(n===3&&after){
         draw('block',1.787,.338,.52,.732,.67,.625,wine)
         for(let j=-1;j<=1;j++)draw('pipe',1.78+j*.211,.373,.893,.18,.549,.18,red)
         glow(1.768,.64,1.045,.85,red,.43+.366*sin(t*7))
       }
     }
     else{june(t,-.11,.43,false);rook(t,1.73,.07)}
     if(n===7){
       paper(t,-1.16,.558,0,wine)
       if(after)embers(t,47,ice)
     }
     else seven(-1.62,0,.671)
   }
 }else if(n<=14){
   if(n===8&&!after){
     for(let i=0;i<2;i++)rod(model(0,0,0,0),-9,.76,-1-i,9,5.49,-1-i,.081,iron)
     seven(-1+.96*d,0,.721,d)
     beacon(t,1.69,.1)
   }else if(n===13){
     bank(t,d)
     for(let i=-2;i<=2;i++){
       const wake=after&&t>7.25+(i+2)*.39
       pip(i+t,i*1.43,.01,.88,.1*i,wake?0:-1,wake?.8:0,0,.87,grey)
       if(!wake)glow(i*1.43,.55,1.4,1.84,ice,.6)
     }
   }else if(n===11&&!after){
     pip(t,.07,0,.05,0,0,.49,1)
     seven(-1.96,.17,.614)
     draw('block',0,.279,.949,1.66,.546,.56,orange)
     draw('block',0,.33,1.237,.21,.286,.065,chrome)
   }else{
     bank(t,after?d:0)
     if(n===11||n===8)liftDoors(t,n===8?d:1-d)
     if(n===10||n===9&&!after)paper(t,0,.965,n===10&&after?m:0,n===10?wine:teal)
     else if(n===12||n===9&&after)cup(t,0,1)
     else beacon(t,0,1.001,n===10?red:violet)
     if(n===8||n===11)seven(-1.76,1.12,.67)
     else june(t,-1.15,1,n===14&&after)
     if(n===10||n===14)rook(t,1.37,.93)
     if(n===10&&after||n===14&&after)broadcast(t,violet)
   }
 }else{
   if(n===15&&!after){
     rocket(t,m)
     for(const s of sides){
       const a=ease(t,4.74,7.32)
       rod(model(0,0,0,0),3.2*s,.23,-2.34,s*(.91+2.19*a),3.5-a*2.17,-2.31,.154,grey)
       for(let j=0;j<3;j++)spray(t-6.51-j*.67,s*.81,.26,-1.76,18)
     }
   }
   else if(n===16)garden(t,after?1:d)
   else if(!shop)loom(t,n===19&&!after?-1.5*d:0,true)
   if(n===16&&after||n===17){
     rook(t,.19,.3,locked)
     if(n===17&&after)sign(.73,.78,1.241,.46)
     else seven(-1.77,.17,.56)
   }else if(n===18){
     june(t,0,.539);paper(t,-1.31,.48,0,wine)
     screen(1.48,1.68,-.57,.564,-.37,t)
   }else if(n===21){
     screen(0,1.55,-.34,.945,0,t)
     seven(-3.49+1.16*d,1.09,1.47+.59*d,1.16*d)
     pip(t,3.28-.92*d,.013,.88,-1.24-.74*d,1,.34+.49*d,-1)
     embers(t,31,red)
   }else{
     seven(-1.51,0,.56)
     pip(t,.475,.019,.46,-.21,0,.52+.32*sin(t*4),-1)
     if(n===19){
       for(let s of sides){
         const B=model(2.47*s,0,.63,0)
         B(0,.5,0,1.21,1,1.21,iron,'pipe')
         B(0,1,0,1.42,.257,1.42,after?orange:grey,'gear',s*t*(after?6:1))
         glow(s*2.47,1.15,.63,1.74,after?ice:red,.57+.18*sin(t*6))
       }
     }
     if(n===20&&!after)rod(model(0,0,0,0),-.02,.945,1.09,.72,4,-1,.046,orange)
     if(n===20&&after||n===19&&after)broadcast(t,orange)
     if(shop)sign(1.57,.62,.59,.76)
   }
 }
}

// The four decisions start at the same transfer drum. The filaments can
// return home, burn out, collect in volumes, or trail the departing Loom.
function threads(t,end){
 const k=ease(t,6.72,12.9)
 if(!k)return
 const color=[ice,orange,violet,cream][end]
 for(let i=0;i<44;i++){
   const seed=i*.618034,angle=i*2.39996
   const delay=seed%1*2.76
   const u=ease(t,6.86+delay,11.15+delay)
   if(!u)continue
   const r=1.49+sin(i*31)*.35
   const a=angle+.67*t*(1-u)
   const sx=r*cos(a),sy=2.44+1.13*sin(angle),sz=-2.21+r*sin(a)
   let px,py,pz
   for(let j=0;j<6;j++){
     const h=Math.max(0,u-.024*(5-j)*(1-u*u)),arc=sin(h*pi)
     let x,y,z
     if(end===0){
       x=mix(sx,Math.sign(cos(angle))*(4.6+3*cos(i*41)),h)
       y=mix(sy,.11,h)+arc*(1.72+sin(i))
       z=mix(sz,-.74+.48*cos(i),h)
     }else if(end===1){
       x=sx+5.4*h*cos(angle);z=sz+3*h*sin(angle)
       y=.04+sy*(1-h)+arc*(2+.82*sin(i))
     }else if(end===2){
       x=mix(sx,(i%11-5)*.65,h)+arc*cos(a)
       y=mix(sy,1.66+.68*Math.floor(i/11),h)+arc*1.97
       z=mix(sz,.27,h)
     }else{
       x=sx*(1-.61*h)+.54*sin(t+i);y=sy+6*k-h*5.42;z=sz+h*.7
     }
     if(j&&h<1&&j>1&&Math.hypot(x-px,y-py,z-pz)>.003)
       rod(model(0,0,0,0),px,py,pz,x,y,z,.009+.004*j,color)
     px=x;py=y;pz=z
   }
   const fade=end===1?1-ease(t,10.4+delay,11.85+delay):1
   if(!fade)continue
   if(end===2&&u>.64){
     const b=model(px,py,pz,(1-u)*6,.53+.47*u)
     b(0,0,0,.478,.573,.151,i%3?wine:teal)
     b(-.181,0,.091,.051,.55,.064,brass)
     b(.036,.081,.088,.227,.064,.029,cream,'box',0,0,4)
   }else{
     draw('gem',px,py,pz,.139*fade,.25*fade,.139*fade,color,t*4+i,angle,4)
     glow(px,py,pz,.71,color,.68*fade)
   }
 }
 if(end===1)for(let j=0;j<8;j++)spray(t-9.11-j*.51,2.49*sin(j*8),.24,-.44,21)
}

function epilogue(id,t,cam,seven){
 const end=id-47,go=ease(t,7,15)
 if(t<15){
   cam([0,1.97,-.47,8.41,-.268,.108],[0,2.44,-1,12.85,.275,.29],0,15,end===1&&t>7?midnight:dusk,[0,1,.22,5,end===1?scarlet:blue])
   platform(t,3)
   loom(t,end===3?go*6:end===1?-4*go:0,end!==1||t<7)
   const turn=ease(t,6.42,9.64),step=ease(t,7.63,10.72)
   seven(-1.36-.47*step,1.21+.36*step,-.16+turn*2.35,step*.61)
   pip(t,.63+.493*step,.02,1.12+.27*step,-2.49*turn,go>.61&&end!==1?2:1,.38+.48*go)
   threads(t,end)
   if(t<8.36){
     const select=ease(t,3.62,4.52),sink=ease(t,5.21,8.36)
     const B=model(-.27,-.94*sink,2.64,0,.89)
     B(0,.38,0,2.38,.74,.89,iron)
     B(0,.737,0,2.47,.127,.93,chrome)
     for(let j=0;j<4;j++){
       const x=(j-1.5)*.581,lit=ease(t,.22+.55*j,.57+.55*j)*(j===end?1:1-select)
       const c=[ice,orange,violet,cream][j]
       B(x,.85,0,.471,.115,.56,ink)
       B(x,.92+.09*lit,0,.41,.133,.41,lit?c:grey,'pipe',0,0,lit?4:0)
       glow(-.27+x*.89,.94-.94*sink,2.87,1.06,c,lit*(.51+.16*cos(5*t+j)))
     }
   }
   if(end===3){rook(t,2.175,.492);chime(t)}
   if(end===0)for(const s of sides)for(let j=0;j<3;j++){
     const w=ease(t,8.4+j*.69,10.7+j*.61)
     pip(t+j,s*(6.57-3.24*w+j*.97),.016,.026,-s*.58,w>.43?2:-1,w*.76,-s,.71,j%2?wine:brass)
   }
 }else{
   const flash=tap(t-18.25)
   const night=end===3
   cam([0,.81,.669,4.43,.189,.219],[0,1.38,-.42,9.8,-.19,.25],15,28,night?midnight:dawn,[0,.94,1.09,4+flash,amber])
   workshop(t,!night)
   if(end===0){
     const open=ease(t,16,20)
     for(const s of sides)draw('block',s*(1.33+open*1.637),1.597,-1.42,2.625,3.257,.26,teal)
     sign(0,3.414,-1.19,1.16)
     pip(t,0,.012,-2.31+3.01*open,0,0,.7,1,1.12,brass)
   }else if(end===1){
     cup(t,.17,.99);june(t,-.67,.29);rook(t,1.528,.034)
     embers(t,52,cream)
   }else if(end===2){
     bank(t,.58)
     june(t,-.73,1.04);beacon(t,.399,1.08,violet)
     pip(t,1.52,.01,.787,-.26,0,.48,-1,.951,orange)
   }else{
     chime(t-.38)
     glow(0,1.32,.85,1.42,cream,flash)
     sign(0,2.11,-.617,.896,0,.43+flash)
     embers(t,24,ice)
   }
   if(end===2){
     const reader=ease(t,16.6,22)
     pip(t,-4.64+reader*2.72,.021,1.69,.83,0,.57,1,.733,wine)
     draw('block',-4.31+reader*2.72,.51,1.99,.441,.52,.109,teal,.83)
   }
   if(end!==1){
     const wide=end===2?2.98:1.93
     seven(-wide,.57,.68)
     pip(t,wide-.28,.017,.86,-.46,2,.6+flash*.32,-1)
   }
 }
}

// Reduced motion uses locked, held poses and cuts on the same story beats.
const holds=[
 [[0,2.8],[4.65,5.6],[9,10],[13,14.8],[15.6,16.68],[17.6,19.8],[22,22.6],[24,25],[28.35,30]],
 [[0,2],[5.3,7],[9.9,12]],
 [[0,2],[5,6.13],[8.2,12]],
 [[0,2],[4.06,5.24],[7,8],[10.6,12]],
 [[0,2],[4.25,7],[8,9],[11.15,12.8]],
 [[0,2],[4,5],[6.1,8.3],[10.5,11.6],[13,14.3],[15.2,16.5],[18,19],[20,25]]
]
// Every episode opens with a short dispatch. The line at the cut is
// separate from in-combat radio so players never hear it a second time.
const dispatch=[
 ['Pip','This bell has two wires. Where does the long one go?','Seven','Get me a tide table. And every battery we own.'],
 ['Seven','My tracks still smell like salt from last time.','Pip','Seven, the next station just lit up.'],
 ['Rook','You’re on my tracks. Move.','Seven','What can I do to help?'],
 ['Pip','Everyone be very, very quiet.','Rook','That’s my little car. It hates the dark.'],
 ['Seven','A jack under every beam. Lift on three.','Pip','You can put them down now. Slowly!'],
 ['Rook','I promised her I’d be there when she woke up.','Rook','You can call me Rook.'],
 ['June','She knew my name. How?','Seven','That stamp is still cold.'],
 ['Seven','If the line goes dead, follow the wire.','Pip','Can you hear them through the ice?'],
 ['June','How long is a minute when it’s all you’ve got?','June','Play the laugh again. Please.'],
 ['Rook','She deserves to know who she was.','June','Keep your half of the story.'],
 ['Pip','Remind me what the late fee is.','Seven','Somebody’s knocking back.'],
 ['June','That chip on the rim… I did that.','June','I want to hear what I said next.'],
 ['Seven','Leave the heat on. They’ve waited long enough.','Crew','We kept the key warm.'],
 ['June','What if she sounds different?','June','Rook. You used to take the chipped side.'],
 ['Pip','I made a sign. Back in five minutes.','Seven','I think you’ll need a bigger sign.'],
 ['Pip','I’ve fixed lights before. Big ones too.','Rook','Why can’t I open my hand?'],
 ['Rook','I can see you. I can’t stop.','Rook','My fingers. All ten. Mine.'],
 ['June','I’d like to read the names into the record.','June','How many people have exactly that handwriting?'],
 ['Seven','Last shift, report to the engine room!','Crew','You still owe us overtime.'],
 ['Pip','I can do this. Hold the light still.','Seven','Look. They’re waving.'],
 ['Auditor','Your time belongs to the city.','Seven','We decide what comes next.']
]
const replies=[
 'I’ll bring the good wrench.','I’m clearing the platform.','Then start by cutting that fuse.',
 'All stations, keep listening.','Now who borrowed my jack?','I’m June. Nice to meet you.',
 'Save me a seat on that cable car.','They sound like home.','We’re out of time.',
 'I’ll keep it safe.','Let’s knock back. Twice.','We’ll bring it back together.',
 'Lead the way.','I always thought you’d notice.','Six minutes, tops.',
 'Hold on. I’ll find the other end.','Try waving. I can see you.',
 'Keep reading. Let them hear it.','Put it on my tab.','I’m waving with both hands.'
]
for(let i=1;i<saga.length;i++){
 const e=saga[i],pair=dispatch[i-1]
 for(let j=0;j<2;j++){
   if(i===21&&j)break
   chapters.push(e.title+(j?' · Return':''))
   lengths.push(14)
   holds.push([[0,4],[7,9],[10.75,12]])
   script.push([[0,'Shift log',j?e.close:e.brief],[7,pair[j*2],pair[j*2+1]],[10.75,j?['Pip','Seven','Rook','Pip','Seven','June','June','Seven','Rook','Rook','Pip','Rook','Seven','Rook','Pip','Seven','June','Seven','Seven','Pip'][i-1]:'Dispatch',j?replies[i-1]:e.objective]])
 }
}
const lastWords=[
 ['Crew','I know this hinge. Look, my initials are underneath.','Seven','We kept a light on for you.'],
 ['June','Can you show me how to mix that blue?','Rook','Come over tomorrow. We’ll make a pair.'],
 ['June','Do you want me to keep this safe for you?','Crew','Ask me again next spring.'],
 ['Rook','Next stop… well, we’ll find out.','Pip','That’s two.']
]
endings.forEach((e,i)=>{
 const [who,first,other,last]=lastWords[i]
 chapters.push(e.title)
 lengths.push(28)
 holds.push([[0,4],[7,11],[15,18.25],[22,25]])
 script.push([[0,'Seven','Nobody gets to own another worker’s time.'],[4,'Decision',e.brief],[11,'',''],[15,'Epilogue',e.close],[22,who,first],[25,other,last]])
})

export function shot(id,time,reduced=false,bot=0,paint=orange,amplitude=null){
 const clock=clamp(time,0,lengths[id])
 const t=reduced?holds[id].findLast(([at])=>clock>=at)[1]:clock
 const cue=script[id].findLast(([at])=>clock>=at)
 const age=t-cue[0]
 speaker=cue[2]?cue[1]:''
 speech=reduced||!speaker?0:amplitude??ease(age,0,.16)*(1-ease(age,cue[2].length*.052,cue[2].length*.052+.35))*(.55+.45*sin(age*14))
 function cam(from,to,start,end,grade,light){
   const phase=ease(t,start,end)
   const args=from.map((value,i)=>mix(value,to[i],phase))
   let zoom=1,focus=0,aperture=2.7,flash=0
   const cut=(...pose)=>args.splice(0,6,...pose)
   if(id===0){
     if(t<2.05){
       const k=ease(t,.12,2.34)
       cut(.646,.752+.037*k,.706,1.81+1.37*k,.21-.29*k,.022+.107*k)
       zoom=1.26;focus=.24*ease(t,.58,1.59);aperture=4
     }else if(t<4.65){
       const k=ease(t,2.05,4.65)
       cut(.05-.36*k,.703,.164,5.36+.39*k,-.41+.18*k,.17+.059*k)
     }else if(t<7){
       const k=ease(t,4.65,7)
       cut(-1.19+.24*k,.641,.306,3.61-.57*k,.75-.23*k,.239-.133*k)
       zoom=1.23
     }else if(t<9){
       cut(.685,.733,.23,2.72+.66*ease(t,8,9),-.48+.29*(t-7),.118)
     }else if(t<13){
       const wide=ease(t,11.29,12.89)
       args[3]+=.86-2.09*ease(t,9.2,11.57)+3.6*wide
       args[1]-=.23*(1-ease(t,9,10))+.46*wide
       args[5]+=.09*wide
       zoom=1.28
     }else if(t>=15.6&&t<17.6){
       cut(.61+.936*ease(t,15.7,17.6),1.38,.25,3.71-.67*(t-15.6),-.38+.22*(t-15.6),-.087)
     }else if(t>=17.6&&t<20.15){
       args[0]-=.64;args[3]+=1.08;args[4]=-.37+.1*(t-17.6)
     }else if(t>=20.15&&t<22){
       cut(-2.1+(t-17.6)*1.235,1.117,.386,3.29,-.22+.13*(t-20),.047)
     }else if(t>=22&&t<24){
       focus=-.46+1.29*ease(t,22.42,23.48);aperture=5
     }
     if(!reduced)for(const at of [9,14.72,15.67,28.56]){
       const k=t>=at?Math.exp(-9*(t-at)):0
       args[1]+=.103*k*cos(66*t);args[4]+=.037*k*sin(51*t);flash+=.21*k
     }
   }else if(id>=6&&id<47){
     const side=id%4<2?-1:1
     if(t<7){
       const k=ease(t,0,7)
       args[4]+=side*(.25-.17*k)
       args[5]+=[.21,-.117,.059,-.081,.154][id%5]*(1-k)
       args[0]+=side*(1-k)*.88
       args[3]+=([1.9,-1.77,.64,-2.13][id%4])*(1-k)
       zoom=.84+.26*k
     }else if(t<10.75){zoom=1.25;aperture=3.64}
     else{args[4]+=side*.18;args[5]+=.14*phase}
   }else if(id>=47&&t<4.28){
     const k=ease(t,0,4.28)
     cut(-.27,.89,1.93,6.33-1.39*k,-.44+.57*k,.58-.21*k)
   }else if(id>=47&&t>=8.49&&t<15){
     const k=ease(t,8.49,15)
     cut(0,id===50?2.1+3.02*k:1.91,-1.01,8.57+k*(id===47?6.6:3.46),-.31+.54*k,id===50?.09-.32*k:.3-.18*k)
     aperture=1.62
   }else if(id>=47&&t>=4.28&&t<8.49){
     cut(.18,.99,1.31,4.85-.41*(t-4.28),.51-.18*(t-4.28),.123)
     zoom=1.34
   }
   filmCamera(...args,grade,light,{zoom,focus,aperture,flash})
 }
 function seven(x,z,a,travel=0){
   const reply=speaker==='Seven'?speech:0
   hero(t,x,z,a+.061*sin(t*2.72)+.09*reply,bot,paint,travel,.008+.025*reply+.007*sin(t*7))
 }
 if(id===0)intro(t,cam,seven)
 else if(id===5)finale(t,cam,seven)
 else if(id>=47)epilogue(id,t,cam,seven)
 else if(id>=6)passage(id,t,cam,seven)
 else interlude(id,t,cam,seven)
 return {speaker:cue[2]?cue[1]:'',line:cue[2],heading:chapters[id]}
}

export const reelLines=id=>script[id]
