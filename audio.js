// The score and the machine noises share a master but have independent voice
// budgets. A scrapyard full of pickups cannot steal the melody or an alarm.
let ctx, master, musicBus, duck, noise, muted=false, level=.7
let track, previous, phrase=0, impactAt=-Infinity
const activeFX=new Set(), activeMusic=new Set(), activeFilm=new Set(), lastFX=new Map(), waves={}
try{
  muted=localStorage.getItem('bois.mute')==='1'
  const stored=localStorage.getItem('bois.music')
  if(stored!==null&&Number.isFinite(+stored))level=Math.min(1,Math.max(0,+stored))
}catch{}
export const isMuted=()=>muted
export const getMusic=()=>level
export function setMusic(value){
  if(!Number.isFinite(value))return
  level=Math.max(0,Math.min(1,value))
  if(musicBus)musicBus.gain.setTargetAtTime(level,ctx.currentTime,.018)
  try{localStorage.setItem('bois.music',String(level))}catch{}
}
export function toggle(){
  muted=!muted
  if(master)master.gain.setTargetAtTime(muted?0:.29,ctx.currentTime,.008)
  try{localStorage.setItem('bois.mute',muted?'1':'0')}catch{}
  return muted
}

function bus(destination,volume){
  const node=ctx.createGain()
  node.gain.value=volume
  node.connect(destination)
  return node
}
function init(){
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-11
  limiter.ratio.value=12
  limiter.attack.value=.002
  limiter.release.value=.14
  limiter.knee.value=8
  const clip=ctx.createWaveShaper()
  clip.curve=Float32Array.from({length:2049},(_,i)=>.93*Math.tanh((i-1024)/1024))
  limiter.connect(clip).connect(ctx.destination)
  master=bus(limiter,muted?0:.29)
  effectsBus=bus(master,effectsLevel)
  fxChannel=bus(effectsBus,1)
  voiceChannel=bus(master,voiceVolume)
  bedChannel=bus(fxChannel,1)
  loadFX()
  musicBus=bus(master,level)
  duck=bus(musicBus,1)
  // Short asymmetric reflections let bells hang over the stereo synth bed.
  for(const side of [-1,1]){
    const echo=ctx.createDelay(.6), air=ctx.createBiquadFilter(), pan=ctx.createStereoPanner()
    echo.delayTime.value=side<0?.256:.386
    air.frequency.value=3100
    pan.pan.value=side*.8
    duck.connect(echo).connect(air).connect(pan).connect(bus(musicBus,.129))
    air.connect(bus(echo,.22))
  }
  // Band-limited harmonic profiles. In particular the bass retains some body
  // in the second and third harmonics for small speakers.
  const instruments={
    brass:[1,.44,.51,.19,.13,.16,.02,.07,.01],
    reed:[1,.27,.15,.052,.073,.014,.007],
    bass:[1,.78,.21,.18,.054,.035],
    tine:[1,.33,.06,.072,.021,.005,0,.01]
  }
  for(const [name,amps] of Object.entries(instruments)){
    waves[name]=ctx.createPeriodicWave(new Float32Array(amps.length+1),new Float32Array([0,...amps]))
  }
  noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.83),ctx.sampleRate)
  const data=noise.getChannelData(0)
  let seed=31837
  for(let i=0;i<data.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    data[i]=seed/2147483648-1
  }
  if(typeof document!=='undefined'){
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)ctx.suspend().catch(()=>{})
      else if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    })
  }
}
export function unlock(){
  if(!ctx){
    try{ctx=new AudioContext({latencyHint:'interactive'})}catch{return}
    init()
    if(previous)score(...previous)
  }
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
}

function sound(music,time,type,hz,endHz,length,volume,attack=.003,pan=0,hold=0){
  const pool=music==='film'?activeFilm:music?activeMusic:activeFX
  if(pool.size>=(music?52:40)||!Number.isFinite(hz)||hz<=0)return
  const start=Math.max(ctx.currentTime,time),stop=start+length
  const gain=ctx.createGain()
  let source,filter,stereo
  if(type.endsWith('pass')){
    source=ctx.createBufferSource()
    source.buffer=noise
    source.loop=true
    filter=ctx.createBiquadFilter()
    filter.type=type
    filter.frequency.value=hz
    source.connect(filter).connect(gain)
  }else{
    source=ctx.createOscillator()
    if(waves[type])source.setPeriodicWave(waves[type])
    else source.type=type
    source.frequency.setValueAtTime(hz,start)
    if(endHz>0&&endHz!==hz)source.frequency.exponentialRampToValueAtTime(endHz,start+length*.76)
    source.connect(gain)
  }
  const dest=music===true?duck:fxChannel
  if(pan){
    stereo=ctx.createStereoPanner()
    stereo.pan.value=pan
    gain.connect(stereo).connect(dest)
  }else gain.connect(dest)
  const envelope=gain.gain
  envelope.setValueAtTime(.00001,start)
  envelope.linearRampToValueAtTime(volume,start+Math.min(attack,length*.45))
  if(hold)envelope.linearRampToValueAtTime(volume*.76,start+length*hold)
  envelope.exponentialRampToValueAtTime(.00001,stop)
  const voice={source,gain,start}
  pool.add(voice)
  source.onended=()=>{
    pool.delete(voice)
    source.disconnect()
    filter?.disconnect()
    stereo?.disconnect()
    gain.disconnect()
  }
  source.start(start)
  source.stop(stop+.005)
}
function hush(pool){
  const t=ctx.currentTime
  for(const {source,gain,start} of pool){
    if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(t)
    else gain.gain.cancelScheduledValues(t)
    if(start>t)gain.gain.setValueAtTime(0,t)
    else gain.gain.setTargetAtTime(0,t,.017)
    source.stop(t+.09)
  }
  pool.clear()
}
const toHz=key=>440*2**((key-69)/12)
function bell(time,key,volume=.34,length=.98,pan=0,music=true){
  const f=toHz(key)
  sound(music,time,'tine',f*1.009,f,length,volume,.004,pan)
  sound(music,time+.009,'sine',f*2.73,f*2.69,.12,volume*.41,.002,-pan)
  sound(music,time,'sine',f*4.014,f*4.003,length*.52,volume*.23,.002,pan)
}
function chime(t,keys){
  keys.forEach((key,i)=>bell(t+i*.093,key,.6,.72,(i%2?.33:-.33),false))
}
const gaps={pickup:.047,fire:.024,hit:.032,kill:.052,warning:.18,break:.09,slam:.07,shift:.037,select:.045}
export function play(name,n=0){
  if(!ctx||muted)return
  const t=ctx.currentTime,last=lastFX.get(name)??-1000
  if(t-last<(gaps[name]??.02))return
  lastFX.set(name,t)
  const v=1+Math.sin(t*83)*.055
  if(['slam','damage','hit','boss','kill','boost','launch','break'].includes(name)){
    impactAt=t
    duck.gain.cancelScheduledValues(t)
    duck.gain.setTargetAtTime(.56,t,.009)
    duck.gain.setTargetAtTime(1,t+.084,.109)
  }
  const fx=(type,hz,end,len,volume,delay=0,pan=0)=>sound(false,t+delay,type,hz,end,len,volume,.002,pan)
  const clip=name==='boost'&&n===1?'dash':name
  const weight={hit:.81,pickup:.44,select:.51,slam:1.95,damage:1.43,boss:1.65,fire:.7,kill:.96,warning:1.28}
  if(clipFX(clip,t,activeFX,weight[clip]??1.1,(clip==='pickup'?1+Math.min(n,25)*.023:1)*v,.15*Math.sin(t*51))){
    if(name==='boost'&&n===0)clipFX('roll',t+.031,activeFX,.65,1.34)
    if(name==='shift')clipFX('servo',t+.043,activeFX,.69,.88+n*.13,.24)
    if(name==='slam'||name==='boss'||name==='kill')fx('bass',123*v,34,.49,name==='kill'?.72:1.73)
    if(name==='pickup')bell(t,76+Math.min(21,n)*.47,.25,.28,.29,false)
    if(name==='rescue'||name==='repair')chime(t+.08,name==='repair'?[74,78]:[74,81,83])
    return
  }
  switch(name){
    case 'shift':
      fx('reed',270*v,57,.17,.8)
      fx('highpass',3700,0,.07,.48)
      fx('triangle',570,420,.085,.27,.047)
      break
    case 'slam':case 'boss':
      fx('bass',148,33,.65,1.95)
      fx('lowpass',1080,0,.68,1.75)
      fx('bandpass',2170,0,.29,.77,.04)
      if(name==='boss'){
        fx('lowpass',570,0,1.42,2.5,.19)
        fx('brass',307,38,.92,.75,.18)
        fx('sine',82,36,1.62,1,.4)
      }
      break
    case 'warning':
      fx('reed',510,466,.23,.57)
      fx('reed',510,466,.23,.57,.18)
      break
    case 'fire':
      fx('brass',1250*v,71,.24,.53)
      fx('sine',1180*v,230,.18,.26)
      break
    case 'ping':
      fx('sine',570,2180,.29,.78)
      fx('triangle',940,1550,.21,.24,.026)
      break
    case 'pickup':{
      const pitch=76+Math.min(24,Math.max(0,n))*.51
      bell(t,pitch,.39,.24,Math.sin(t*12)*.4,false)
      fx('sine',toHz(pitch+7),0,.17,.22,.055)
      break
    }
    case 'boost':case 'launch':
      fx('bass',74,493,.41,.76)
      fx('lowpass',2680,0,.34,.72)
      fx('sine',98,44,.24,.8)
      break
    case 'clear':chime(t,[62,69,74,77,81]);break
    case 'rescue':chime(t,[69,74,76,81]);break
    case 'repair':chime(t,[59,66,71]);break
    case 'buy':chime(t,[62,69,76]);break
    case 'select':fx('triangle',663,527,.095,.32);break
    case 'pip':chime(t,[74,79]);break
    case 'damage':
      fx('brass',155,41,.41,1.31)
      fx('lowpass',1340,0,.24,1.3)
      fx('reed',313,212,.23,.55,.094)
      break
    default:
      fx('brass',194*v,40,.21,.93)
      fx('sine',142,33,.32,1.36)
      fx('triangle',name==='break'?1820:760*v,540,.28,.47)
      fx('highpass',1450,0,.18,.38)
      if(name==='break'||name==='kill'){
        fx('bandpass',2200,0,.23,.62,.044,-.45)
        fx('lowpass',820,0,.42,1.3,.049,.37)
      }
  }
}

// Each chord is a low root and a close upper voicing, in MIDI notes. The
// factory's falling minor sequence opens out into D major at the reunion.
const chords={
  d:[38,53,57,62,64],b:[34,53,57,58,62],f:[29,53,57,60,65],
  c:[36,52,55,60,62],g:[31,50,55,58,62],a:[33,52,57,60,64],
  A:[33,52,57,61,64],D:[38,54,57,62,64],G:[31,50,55,59,62],
  B:[35,54,59,62,66],e:[28,52,55,59,62],x:[39,51,58,63,67]
}
function pad(t,chord,dur,vol=.15,transpose=0){
  chord.forEach((note,i)=>{
    const hz=toHz(note+transpose)
    const start=t+i*.014
    if(i===0)sound(true,t,'bass',hz,hz,dur,vol*1.62,.09,0,.71)
    else sound(true,start,i%2?'reed':'sine',hz*.996,hz*1.003,dur,vol,.25,i%2?.62:-.62,.66)
  })
}
function kick(t,size){
  sound(true,t,'bass',176,41,.39,size,.002)
  sound(true,t,'lowpass',2350,0,.058,size*.37)
}
function snare(t,size){
  sound(true,t,'triangle',317,177,.21,size*.58)
  sound(true,t,'bandpass',1740,0,.21,size*.91,.003,-.12)
}
function tick(t,size,pan=.43){
  sound(true,t,'highpass',7550,0,.136,size,.002,pan)
}
const districts=[
  {bpm:108,shift:0, progression:'dbfcdbga',groove:[0,3,6]},
  {bpm:114,shift:-2,progression:'gfcdgdbA',groove:[0,4,6]},
  {bpm:123,shift:2, progression:'ddxbbcgA',groove:[0,2,3,5,7]},
  {bpm:132,shift:5, progression:'bcdaffgA',groove:[0,3,5,6]},
  {bpm:126,shift:0, progression:'dxdbgxAA',groove:[0,2,4,7]},
  // The harbor bell, the ice choir, and the orbital sequencer.
  {bpm:102,shift:-3,progression:'gdbcfagA',groove:[0,3,4,7]},
  {bpm:116,shift:2,progression:'cgbbdcfa',groove:[0,2,5,6]},
  {bpm:120,shift:0,progression:'gbxdfcAA',groove:[0,1,4,6]},
  {bpm:110,shift:3,progression:'DBGeBGAA',groove:[0,3,6]},
  {bpm:127,shift:-2,progression:'dggbxxAA',groove:[0,3,4,5,7]},
  {bpm:112,shift:4,progression:'bcfgdcba',groove:[0,2,5]},
  {bpm:118,shift:1,progression:'facbgcAA',groove:[0,3,5,7]},
  {bpm:124,shift:0,progression:'BGDeDGGA',groove:[0,2,4,7]},
  {bpm:114,shift:5,progression:'xedgxbga',groove:[0,3,4]},
  {bpm:131,shift:-1,progression:'ggdbxbAA',groove:[0,1,4,5,6]},
  {bpm:123,shift:0,progression:'DDGABeGA',groove:[0,1,3,6]},
  {bpm:119,shift:-2,progression:'GBeAGBDA',groove:[0,2,5,7]},
  {bpm:128,shift:4,progression:'daxbgddA',groove:[0,2,3,7]},
  {bpm:133,shift:2,progression:'gcfaxbAA',groove:[0,3,4,6]},
  {bpm:138,shift:0,progression:'xddAbxAA',groove:[0,1,3,4,7]}
]
// Pip's five-note call, passed between the bell and the lower answering line.
const motif=[74,81,79,76,77,72,69,74]
const bright=[74,81,83,81,78,76,69,74]
const chordIndex=[1,3,2,4,3,1,2,3]
function arrange(song,index,t){
  const {mode,zone,step,offset}=song
  const boss=mode==='boss',combat=mode==='play'||boss
  const district=districts[zone]||districts[0]
  const beat=index%8,bar=(index>>3)+offset
  const win=mode==='victory',loss=mode==='defeat'
  const progression=combat?district.progression:win?'DGBAGDGA':loss?'bgda':'dgcfaGbA'
  if(beat%2)t+=step*(boss?.043:.126)
  const order=combat&&bar%16>=8?[0,2,1,5,3,6,4,7][bar%8]:bar%progression.length
  const root=chords[progression[order]]
  const shift=combat?district.shift:0
  const chord=root.map(note=>note+shift)
  if((beat===1||beat===5||beat===7)&&!loss){
    const f=toHz(chord[[1,3,4,2][(beat+bar)%4]]+(boss?0:12))
    sound(true,t,'triangle',f*1.026,f,step*2,.19,.016,beat===5?.48:-.47,.14)
    if(beat===5)sound(true,t+step*.43,'sine',f*.5,f*.5,.42,.18,.02,.21)
  }
  if(!combat){
    const quiet=mode==='menu'||loss
    if(!beat)pad(t,chord,step*9,quiet?.12:.165)
    if(!beat||beat===3||beat===6){
      const note=chord[chordIndex[(beat+bar)%8]]+12
      bell(t,note,quiet?.24:.31,1.3,beat===3?-.37:.32)
    }
    if(!quiet&&bar%4<2&&beat%2===0){
      const note=(win?bright:motif)[(bar%2)*4+beat/2]
      sound(true,t,'reed',toHz(note),toHz(note),step*2.6,.17,.07,.13,.4)
    }
    if(!quiet&&beat%4===0)kick(t,.49)
    if(loss&&!beat)sound(true,t,'sine',84,41,1.21,.49)
    return
  }
  const hot=t-impactAt<1.45
  const part=(bar>>2)%4
  const breakBar=!boss&&part===3&&bar%4<2
  if(beat===0)pad(t,chord,step*9,boss?.16:.12)
  if(!breakBar){
    if(!beat||beat===4||(boss&&beat===3)||(hot&&beat===7))kick(t,boss?1.16:.92)
    if(beat===2||beat===6)snare(t,boss?.74:.56)
    if(beat%2||boss)tick(t,beat%2?.19:.09)
    if(boss&&bar%4===3&&beat>4)tick(t+step*.5,.16,-.37)
    if(district.groove.includes(beat)||(boss&&beat===1)){
      const f=toHz(chord[0]+(beat===6?12:0))
      sound(true,t,boss?'brass':'bass',f*1.06,f,step*1.81,.48,.012,0,.23)
    }
  }
  if((part!==0||hot||boss)&&(beat%2||zone===3||boss)){
    const note=chord[chordIndex[(beat+zone)%8]]+(part===2?12:0)
    const hz=toHz(note)
    sound(true,t,'tine',hz,hz,step*1.94,.21,.006,beat%4<2?-.46:.46)
  }
  if(zone>=15){
    const pitch=toHz(chord[[1,3,4,2][(beat+bar)%4]]+12)
    sound(true,t+step*.5,'triangle',pitch,pitch,.17,.11,.01,.52*Math.sin(index))
  }else if(zone>=10){
    if(beat===0||beat===5){
      const f=toHz(chord[beat?2:4])
      sound(true,t,'reed',f*1.008,f,step*4,.15,.33,beat?.5:-.5,.57)
    }
  }else if(zone>=5&&(beat===0||beat===3||beat===7)){
    bell(t,chord[beat===3?4:1],.24,1.32,beat?.4:-.4)
  }
  if(bar%8<2&&beat%2===0){
    const note=motif[bar%2*4+beat/2]+shift
    const f=toHz(note)
    sound(true,t,boss?'brass':'reed',f,f,step*2.45,.17,.052,.18,.41)
  }
  if(bar%8===7&&beat===6)sound(true,t,'bandpass',1860,0,step*2,.37,step*1.32)
}

// Film cues run on the director's clock in quarter-second subdivisions. The
// gap in the score at 8–10s leaves space for two taps on the casing.
function film(id,index,t){
  const beat=index%8,bar=index>>3
  if((beat===3||beat===6)&&!(id===5&&bar===4)&&!(id===48&&bar===4)){
    const f=toHz((id===5||id>=47?bright:motif)[(bar+beat)%8]-12)
    sound(true,t+.034,'triangle',f*.992,f,1.16,.128,.083,beat===3?-.54:.54,.38)
  }
  if(id>=6){
    const final=id>=47,act=Math.floor((id-6)/14)
    const chart=final?['DBAGDBGADGBAAD','dxbaxgdbcfdbGD','BGDeAGDBAGDBGD','gbxABGDeABGADD'][id-47]:
      [['gdbcgbA','fgbcdgD'],['xbfgdaA','bedcgAD'],['AGBdxgA','xgAdbGD']][act][id%2]
    if(!chart[bar])return
    if(id===48&&bar===4)return
    const chord=chords[chart[bar]]
    if(!beat)pad(t,chord,2.46,.17)
    if(beat===0||beat===3||beat===6){
      const key=chord[1+((beat+bar+id)%4)]
      bell(t,key+(act===1?12:0),.26,1.36,beat===0?-.47:.47)
    }
    if((!final||bar<9)&&beat===0&&bar%2===0)kick(t,.53)
    if(final&&bar>=8&&beat%2===0){
      const f=toHz(bright[bar%2*4+beat/2])
      sound(true,t,'reed',f,f,.9,.23,.06,.21,.32)
    }
    return
  }
  const finish=id===5,opening=id===0
  if((opening&&index>=128)||(finish&&index>=112)||(!opening&&!finish&&index>=56))return
  const chart=opening?'dgcfxagxbgdAgcAA':finish?'xbgADGBADGABGD':['','gbfcdbA','fbgddcA','dbxgcbA','gxAxdAA'][id]
  if(!chart)return
  if(finish&&bar===4)return
  const chord=chords[chart[bar]]
  if(!beat)pad(t,chord,finish&&bar===3?1.7:2.37,.19)
  if(opening){
    if(bar<4&&beat%2===0)bell(t,motif[index/2%8],.47,1.17,beat<4?-.3:.3)
    if(index===32||index===52||index===68||index===96){
      kick(t,1.55)
      sound(true,t,'lowpass',1050,0,.95,1.3)
    }
    if(index>=32&&index<52&&beat%4===0)sound(true,t,'reed',413,290,.77,.39,.052,-.14,.35)
    if(index===52||index===68)sound(true,t,'brass',321,63,1.32,.66,.17,-.22,.36)
    if(index>=52&&index<84&&beat%2===0)tick(t,.31)
    if(index===84||index===87)bell(t,index===84?69:74,.52,1.74)
    if(index>=96){
      if(beat%2===0)kick(t,bar<14?.67:1.1)
      if(beat%2||bar>=14)bell(t,chord[chordIndex[beat]]+12,.31,.6)
    }
  }else if(finish){
    if(index<16&&beat%2===0)kick(t,.9)
    if(index===16)sound(true,t,'brass',247,30,2.28,.64,.03,0,.3)
    if(index===40||index===41)bell(t,index===40?74:81,.49,.84)
    if(index>=52&&beat%2===0){
      const key=bright[((index-52)/2)%8]
      bell(t,key,.37,1.14)
      if(index>=72)sound(true,t,'reed',toHz(key-12),toHz(key-12),.87,.24,.07,.32,.37)
    }
    if(index===88||index===104)kick(t,.89)
  }else{
    if(index===0||index===40)kick(t,.92)
    if(beat%2===0)bell(t,chord[chordIndex[(beat+id)%8]]+12,.28,1.02,beat===4?.32:-.25)
    if(bar>=5&&beat%4===0)snare(t,.33)
  }
}

// Prop and radio cues stay audible with music turned down. Schedule them on
// the same timeline as the camera, including the two taps on Pip's casing.
const foley=[
  [[.42,'star'],[2.52,'set'],[8.16,'sweep'],[9,'alarm'],[11.21,'rails'],[12.94,'crane'],[14.69,'grip'],[15.66,'set'],[16.4,'drive'],[17.43,'rails'],[18.94,'rails'],[20.5,'knock'],[24,'lock'],[28.47,'drive'],[29.39,'rails'],[30.35,'sweep']],
  [[4.022,'knock'],[5.4,'rails'],[9.89,'radio']],
  [[.6,'radio'],[5.8,'star'],[7.6,'star'],[8.7,'star']],
  [[.2,'alarm'],[3.97,'radio'],[6.87,'radio'],[10.43,'radio']],
  [[.1,'rails'],[4.23,'lock'],[8,'alarm'],[11,'drive']],
  [[.12,'alarm'],[3.9,'off'],[8.304,'knock'],[10.07,'star'],[18,'rails'],[23.42,'star']]
]
for(let id=6;id<47;id++)foley[id]=[[.38,'radio'],[3.61,'sweep'],[7.05,id<20?'rails':id<34?'lock':'star'],[10.9,'radio']]
for(let id=47;id<=50;id++)foley[id]=[[.13,'alarm'],[7.2,id===48?'off':id===50?'drive':'star'],[9.73,['sweep','grip','set','rails'][id-47]],[11.51,id===50?'drive':'sweep'],[18.25,'knock'],[24.5,'star']]
function filmCue(name,t){
  const playCue=(type,hz,to,len,vol,delay=0,pan=0,attack=.003)=>
    sound('film',t+delay,type,hz,to,len,vol,attack,pan)
  if(clipFX(name,t,activeFilm,name==='knock'?2.02:name==='rails'?.26:1.05)){
    if(name==='knock'){
      clipFX(name,t+.48,activeFilm,2.16,1.053)
      for(const delay of [0,.48]){
        playCue('sine',459,delay?369:347,.32,.84,delay)
        playCue('triangle',1094,913,.117,.64,delay)
        playCue('bandpass',2167,0,.064,.74,delay)
      }
    }
    if(name==='alarm'||name==='grip')playCue('bass',134,42,.81,1.08)
    return
  }
  switch(name){
    case 'sweep':
      for(let i=0;i<4;i++)playCue('bandpass',870-114*i,0,.89,.21,.21*i,-.69+.46*i,.24)
      playCue('sine',132,58,1.52,.168,0,0,.52)
      break
    case 'grip':
      playCue('lowpass',1190,0,.44,1.06)
      playCue('sine',148,39,.47,.81)
      playCue('bandpass',3340,0,.22,.54,.053,.28)
      playCue('tine',484,377,.63,.21,.061)
      break
    case 'set':
      for(let i=0;i<3;i++){
        playCue('bandpass',1744,0,.057,.44/(i+1),i*.102,.13)
        playCue('tine',1354,1308,.57,.28/(i+1),i*.102,.13)
      }
      break
    case 'star':
      playCue('tine',1174,1174,.73,.26,0,-.26)
      playCue('sine',1760,1760,1.18,.23,.12,.28)
      break
    case 'knock':
      for(const delay of [0,.48]){
        const f=delay?310:296
        playCue('bandpass',2230,0,.073,1.07,delay)
        playCue('triangle',f*1.27,f,.15,.87,delay)
        playCue('sine',f*1.48,f*1.48,.34,.44,delay+.012)
        playCue('sine',f*3.47,f*3.47,.72,.27,delay+.012,.11)
      }
      break
    case 'alarm':
      playCue('lowpass',1510,0,.24,.94)
      playCue('brass',134,75,.94,.69)
      playCue('reed',330,428,.5,.31,.12)
      break
    case 'crane':
      playCue('reed',171,557,1.3,.54,0,-.21,.23)
      playCue('lowpass',1732,0,1.3,1,0,.17,.43)
      playCue('brass',172,49,.34,1,.76)
      playCue('bandpass',2181,0,.3,1,.76)
      break
    case 'rails':
      for(let i=0;i<6;i++){
        const delay=i*.25,pan=(i-2.5)*.26
        playCue('bandpass',1100+i*37,0,.26,.57,delay,pan)
        playCue('triangle',131+i*7,64,.24,.29,delay+.02,pan)
      }
      break
    case 'radio':
      playCue('highpass',2670,0,.13,.18)
      playCue('sine',780,860,.11,.29,.065)
      break
    case 'lock':
      playCue('bandpass',1950,0,.18,.94)
      playCue('reed',163,77,.37,.69)
      playCue('triangle',699,655,.72,.29,.14)
      break
    case 'drive':
      playCue('bass',56,178,1.3,.57,0,0,.24)
      playCue('lowpass',1270,0,1.2,.55,0,.24,.3)
      break
    case 'off':
      playCue('lowpass',910,0,.76,1)
      playCue('reed',648,23,1.65,.46)
      break
  }
}

export function score(mode,zone=0,time=0,guardian=zone){
  if(!ctx){previous=[mode,zone,time,guardian];return}
  if(!Number.isFinite(time))return
  const now=ctx.currentTime
  const cinema=mode==='cinema'
  const changed=!track||track.mode!==mode||track.zone!==zone||(cinema&&time+.2<track.time)
  if(changed){
    hush(activeMusic)
    hush(activeFilm)
    if(mode==='pause')hush(activeFX)
    const district=districts[zone]||districts[0]
    const bpm=mode==='boss'?district.bpm+14:mode==='play'?district.bpm:mode==='victory'?95:mode==='defeat'?64:80
    const offset=mode==='play'?4*(phrase++%4):0
    track={mode,zone,offset,step:cinema?.25:30/bpm,origin:now+.018,index:0,cue:0,time}
    if(cinema)track.index=Math.max(0,Math.floor(time/track.step))
  }
  track.time=time
  const recorded=musicLoader&&conduct(mode,zone,guardian,time)
  ambience(mode,zone)
  if(changed&&mode==='defeat')clipFX('fail',now)
  if(changed&&mode==='victory')clipFX('stage',now)
  if(mode==='pause'||muted||ctx.state!=='running')return
  if(cinema&&foley[zone]){
    const list=foley[zone]
    while(track.cue<list.length&&list[track.cue][0]<time+.17){
      const [at,name]=list[track.cue++]
      if(at>time-.45)filmCue(name,now+Math.max(.003,at-time))
    }
  }
  if(level===0||recorded)return
  const elapsed=cinema?time:now-track.origin
  // Skip missed notes after a suspension, rather than replaying them in a burst.
  if(elapsed-track.index*track.step>.35)track.index=Math.floor(elapsed/track.step)
  while(track.index*track.step<elapsed+.22){
    const at=now+Math.max(.004,track.index*track.step-elapsed)
    if(cinema)film(zone,track.index,at)
    else arrange(track,track.index,at)
    track.index++
  }
}

// Short nonverbal radio phrases. Use the film bus so skipping or pausing
// cancels every scheduled syllable, including the delayed response.
function chirp(who,line){
 const f={Pip:544,Seven:178,June:406,Rook:129,Auditor:91,Foreman:82,Crew:314}[who]
 if(!f||!ctx||muted||ctx.state!=='running'||!line)return
 const words=line.split(' '),count=Math.min(7,words.length+1)
 let at=ctx.currentTime+.02
 for(let j=0;j<count;j++){
   const w=words[j%words.length],last=j===count-1
   const hz=f*2**(((w.charCodeAt(0)+j*3)%9-4)/12)
   const end=last?(line.endsWith('?')?1.35:.73):1+(w.length%5-2)*.084
   sound('film',at,f<150?'brass':'triangle',hz,hz*end,last?.23:.108,.142,.017,f>300?.23:-.23)
   sound('film',at,'sine',hz*2.04,hz*end*2,last?.18:.079,.074,.008)
   at+=.087+.011*w.length+(j===2?.136:0)
 }
}

// Encoded packs are static game assets. Cache decoded speech for recent
// scenes only. No service credentials or runtime synthesis requests.
const samples=new Map(),spoken=new Map(),activeVox=new Set(),activeBed=new Set()
let catalog={},fetchPack,fxData,reading=0,nowReading=null,bed='',bedChannel,fxChannel,voiceChannel
let effectsBus,effectsLevel=1
try{
 const stored=localStorage.getItem('bois.effects')
 if(stored!==null&&Number.isFinite(+stored))effectsLevel=Math.max(0,Math.min(1,+stored))
}catch{}
export const getEffects=()=>effectsLevel
export function setEffects(value){
 effectsLevel=Math.min(1,Math.max(0,value))
 if(ctx)effectsBus.gain.setTargetAtTime(effectsLevel,ctx.currentTime,.023)
 try{localStorage.setItem('bois.effects',effectsLevel)}catch{}
}
let voiceVolume=1
try{voiceVolume=Math.min(1,Math.max(0,parseFloat(localStorage.getItem('bois.voice')??1)))
 if(!Number.isFinite(voiceVolume))voiceVolume=1}catch{}
export const getVoice=()=>voiceVolume
export function setVoice(v){
 voiceVolume=Math.max(0,Math.min(1,v))
 try{localStorage.setItem('bois.voice',voiceVolume)}catch{}
 if(ctx)voiceChannel.gain.setTargetAtTime(voiceVolume,ctx.currentTime,.023)
}
function decode(data){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 return ctx.decodeAudioData(bytes.buffer)
}
export function library(lines,load,fx){
 catalog=lines;fetchPack=load;fxData=fx
 if(ctx)loadFX()
}
async function loadFX(){
 if(!fxData)return
 const entries=Object.entries(fxData)
 for(let i=0;i<entries.length;i+=6){
   await Promise.all(entries.slice(i,i+6).map(async([name,raw])=>{
     try{samples.set(name,await decode(raw))}catch{}
   }))
 }
}
export function warmVoice(who,line){
 const info=catalog[who+'|'+line]
 if(!info)return
 const [pack,id]=info
 if(!ctx){fetchPack(pack).catch(()=>{});return}
 if(!spoken.has(id)){
   if(spoken.size>=28)spoken.delete(spoken.keys().next().value)
   spoken.set(id,fetchPack(pack).then(m=>decode(m.default[id])).catch(()=>null))
 }
 return spoken.get(id)
}
function sample(buffer,group,out,t,volume,rate=1,pan=0,loop=false,offset=0){
 if(!buffer||offset>=buffer.duration)return
 const source=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner()
 source.buffer=buffer;source.playbackRate.value=rate;source.loop=loop
 if(loop){source.loopStart=.05;source.loopEnd=buffer.duration-.02}
 stereo.pan.value=pan
 source.connect(gain).connect(stereo).connect(out)
 gain.gain.setValueAtTime(.0001,t)
 gain.gain.linearRampToValueAtTime(volume,t+(loop?.72:.005))
 const node={source,gain,start:t}
 group.add(node)
 source.onended=()=>{
   group.delete(node);source.disconnect();gain.disconnect();stereo.disconnect()
   if(group===activeVox&&!group.size)undip()
 }
 source.start(t,offset)
 return node
}
function undip(){
 musicBus.gain.setTargetAtTime(level,ctx.currentTime,.18)
 fxChannel.gain.setTargetAtTime(1,ctx.currentTime,.16)
}
export function stopSpeech(){
 reading++;nowReading=null
 if(!ctx)return
 hush(activeVox);undip()
}
export function suspendSpeech(){
 if(!nowReading)return
 const v=nowReading
 if(v.node)v.offset+=Math.max(0,ctx.currentTime-v.node.start)
 stopSpeech()
 nowReading=v;v.node=null
}
export function continueSpeech(){
 if(nowReading)chatter(nowReading.who,nowReading.line,nowReading.offset)
}
export async function chatter(who,line,offset=0){
 if(!ctx)return
 stopSpeech()
 if(!line)return
 if(muted||!voiceVolume)return
 const job=reading,requested=ctx.currentTime
 nowReading={who,line,offset}
 const pending=warmVoice(who,line)
 const buffer=pending?await pending:null
 if(job!==reading||muted||!nowReading)return
 if(!buffer){nowReading=null;chirp(who,line);return}
 const t=ctx.currentTime
 if(offset>=buffer.duration||t-requested>1.2){nowReading=null;return}
 musicBus.gain.setTargetAtTime(level*.34,t,.038)
 fxChannel.gain.setTargetAtTime(.44,t,.031)
 const node=sample(buffer,activeVox,voiceChannel,t,2.26,1,0,false,offset)
 nowReading.node=node
 node.source.addEventListener('ended',()=>{if(job===reading)nowReading=null})
}
function ambience(mode,zone){
 const n=mode==='cinema'?(zone<6?0:zone<20?1:zone<34?2:3):mode==='boss'||mode==='play'?Math.floor(zone/5):0
 const next=mode==='pause'?'':['yard','sea','ice','space'][n]
 if(next===bed)return
 hush(activeBed);bed=''
 if(next&&samples.has(next)){
   sample(samples.get(next),activeBed,bedChannel,ctx.currentTime,.25,1,0,true)
   bed=next
 }
}
function clipFX(name,t,group=activeFX,size=1,rate=1,pan=0){
 const b=samples.get(name)
 if(!b||group.size>=32)return false
 sample(b,group,fxChannel,t,size,rate,pan)
 return true
}

// Read a 45 ms window of the actual syllable, before the volume control.
export function voiceEnergy(){
 const v=nowReading
 if(!v?.node)return null
 const b=v.node.source.buffer,pcm=b.getChannelData(0)
 const pos=Math.max(0,Math.floor((ctx.currentTime-v.node.start+v.offset)*b.sampleRate))
 const end=Math.min(pcm.length,pos+Math.floor(.045*b.sampleRate))
 let sum=0
 for(let i=pos;i<end;i+=6)sum+=pcm[i]*pcm[i]
 return Math.min(1,5.9*Math.sqrt(6*sum/Math.max(1,end-pos)))
}

// Keep just two decoded themes. The source is always scheduled against the
// AudioContext clock. A film's clock wins after pauses, slow loads and seeks.
let musicLoader,currentMusic,loopLengths={}
const themes=new Map(),positions=new Map()
export function soundtrack(loader,lengths={}){
 musicLoader=loader
 loopLengths=lengths
}
export function musicKey(mode,zone,guardian=zone){
 if(mode==='cinema')return 'film'+zone
 if(mode==='boss')return 'boss'+guardian
 if(mode==='play')return 'district'+zone
 return mode==='pause'?null:mode
}
export function prepareMusic(key){
 if(!musicLoader||!key||!ctx)return
 if(themes.has(key))return themes.get(key)
 const entry={}
 themes.set(key,entry)
 if(themes.size>2)themes.delete(themes.keys().next().value)
 entry.ready=musicLoader(key).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
   entry.buffer=buffer
 }).catch(()=>{entry.failed=true})
 return entry
}
function fadeMusic(now,duration){
 if(!currentMusic)return
 const {source,gain,start,offset,key,span}=currentMusic
 positions.set(key,(now-start+offset)%span)
 const level=gain.gain
 if(level.cancelAndHoldAtTime)level.cancelAndHoldAtTime(now)
 else level.cancelScheduledValues(now)
 level.linearRampToValueAtTime(0,now+duration)
 source.stop(now+duration+.01)
 currentMusic=null
}
function conduct(mode,zone,guardian,time){
 const key=musicKey(mode,zone,guardian),now=ctx.currentTime
 const cinema=mode==='cinema'
 if(currentMusic&&currentMusic.key!==key)fadeMusic(now,!key ? .028 : cinema ? .15 : .43)
 if(!key||!level||muted){
   if(currentMusic)fadeMusic(now,.055)
   return true
 }
 const entry=prepareMusic(key)
 if(!entry||entry.failed)return false
 if(!entry.buffer)return true
 if(currentMusic){
   if(!cinema||Math.abs(currentMusic.start+time-currentMusic.offset-now)<.19)return true
   fadeMusic(now,.053)
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=entry.buffer
 source.loop=!cinema&&mode!=='victory'&&mode!=='defeat'
 // The exported 32 kHz MP3 streams have 1105 samples of encoder
 // and decoder latency. Skip padding on both sides of the loop.
 const pad=source.loop&&loopLengths[key]?1105/32000:0
 const span=Math.min(loopLengths[key]||entry.buffer.duration,entry.buffer.duration-pad)
 if(source.loop){source.loopStart=pad;source.loopEnd=pad+span}
 const offset=cinema?time:source.loop?positions.get(key)||0:0
 if(offset>=span)return true
 source.connect(gain).connect(musicBus)
 gain.gain.setValueAtTime(0,now)
 gain.gain.linearRampToValueAtTime(cinema?1.75:mode==='boss'?2.28:mode==='menu'?1.57:1.99,now+(cinema?.05:.39))
 source.onended=()=>{source.disconnect();gain.disconnect()}
 source.start(now,offset+pad)
 currentMusic={key,source,gain,start:now,offset,span}
 return true
}
