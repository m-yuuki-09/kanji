/* 漢字クエスト — BGM・効果音（Web Audio でその場で合成。音声ファイルは使わない） */
(function(){
const KEY='kanji-snd';
let cfg={bgm:1,se:1,vol:.6};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
let ctx=null,master=null,bgmGain=null,seGain=null,noiseBuf=null,cur=null,timer=null,want=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}};
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=s=>{const m=/^([A-G])(#|b)?(-?\d)$/.exec(s);if(!m)return null;return 12*(+m[3]+1)+NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)};
const hz=m=>440*Math.pow(2,(m-69)/12);
function init(){
  if(ctx)return true;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  try{ctx=new AC()}catch(e){return false}
  master=ctx.createGain();master.gain.value=cfg.vol;
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=8;
  bgmGain=ctx.createGain();bgmGain.gain.value=.5;seGain=ctx.createGain();seGain.gain.value=1;
  bgmGain.connect(master);seGain.connect(master);master.connect(lim);lim.connect(ctx.destination);
  noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  return true;
}
function tone(dst,t,f,dur,o){
  o=o||{};const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=o.w||'square';osc.frequency.setValueAtTime(f,t);
  if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+dur);
  const v=o.v==null?.2:o.v,a=o.a==null?.005:o.a;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a+.01,dur));
  osc.connect(g);g.connect(dst);osc.start(t);osc.stop(t+dur+.05);
}
function noise(dst,t,dur,v,hp){
  const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=hp||6000;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(dst);s.start(t);s.stop(t+dur+.02);
}
/* ---- 効果音 ---- */
const SEF={
  tap:t=>tone(seGain,t,880,.05,{w:'triangle',v:.12}),
  page:t=>{tone(seGain,t,520,.07,{w:'triangle',v:.1});tone(seGain,t+.05,700,.08,{w:'triangle',v:.1})},
  ok:t=>{tone(seGain,t,1047,.09,{w:'triangle',v:.28});tone(seGain,t+.08,1568,.22,{w:'triangle',v:.28})},
  ng:t=>{tone(seGain,t,220,.28,{w:'sawtooth',v:.16,to:110})},
  coin:t=>{tone(seGain,t,1976,.07,{v:.12});tone(seGain,t+.07,2637,.3,{v:.12})},
  feed:t=>{tone(seGain,t,600,.1,{w:'sine',v:.25,to:900});tone(seGain,t+.1,700,.12,{w:'sine',v:.25,to:1100})},
  buy:t=>{[784,988,1175,1568].forEach((f,i)=>tone(seGain,t+i*.07,f,.2,{w:'triangle',v:.22}))},
  clear:t=>{[523,659,784,1047].forEach((f,i)=>tone(seGain,t+i*.11,f,.18,{v:.15}));[523,659,784,1047].forEach(f=>tone(seGain,t+.5,f,.9,{w:'triangle',v:.16}))},
  lose:t=>{[440,370,330,262].forEach((f,i)=>tone(seGain,t+i*.2,f,.34,{w:'triangle',v:.22}))},
  evo:t=>{[523,587,659,784,880,988,1175,1319,1568].forEach((f,i)=>tone(seGain,t+i*.09,f,.3,{w:'triangle',v:.2}));[1047,1319,1568].forEach(f=>tone(seGain,t+.95,f,1.2,{w:'sine',v:.18}))},
  boss:t=>{tone(seGain,t,110,.9,{w:'sawtooth',v:.2,to:55});noise(seGain,t,.5,.25,800)},
  hit:t=>{noise(seGain,t,.09,.22,2500);tone(seGain,t,900,.11,{w:'sawtooth',v:.12,to:260})},
  down:t=>{noise(seGain,t,.4,.3,500);tone(seGain,t,520,.5,{w:'sawtooth',v:.18,to:70});[1319,1568,2093].forEach((f,i)=>tone(seGain,t+.3+i*.08,f,.25,{w:'triangle',v:.12}))},
  bossdown:t=>{noise(seGain,t,.9,.38,300);tone(seGain,t,300,.9,{w:'sawtooth',v:.24,to:40});tone(seGain,t+.15,150,.8,{w:'square',v:.16,to:35});
    [523,659,784,1047,1319,1568].forEach((f,i)=>tone(seGain,t+.7+i*.1,f,.3,{w:'triangle',v:.2}));[523,784,1047,1568].forEach(f=>tone(seGain,t+1.4,f,1.4,{w:'sine',v:.18}))}
};
/* ---- BGM（8小節のループ） ---- */
function seq(s){return s.trim().split(/\s+/).map(x=>{const[n,d]=x.split(':');return[n==='R'?null:midi(n),+d]})}
const bassOf=(r,f)=>Array.from({length:8},(_,i)=>[midi(i%2?f:r),.5]);
const TRACKS={
  field:{bpm:108,vol:{lead:.11,bass:.2,hat:.05},
    lead:seq('E5:1 G5:.5 E5:.5 C5:1 D5:.5 E5:.5 D5:1 B4:.5 D5:.5 G4:2 C5:1 E5:.5 C5:.5 A4:1 C5:1 A4:1 C5:.5 F5:.5 E5:1 D5:1 E5:1 G5:.5 E5:.5 C6:1 B5:.5 G5:.5 A5:1 G5:.5 F5:.5 D5:1 B4:1 C5:1 F5:1 A5:1 G5:1 G5:.5 F5:.5 E5:.5 D5:.5 C5:2'),
    bass:[['C3','G3'],['G2','D3'],['A2','E3'],['F2','C3'],['C3','G3'],['G2','D3'],['F2','C3'],['G2','D3']].flatMap(([a,b])=>bassOf(midi(a),midi(b))),
    drum:'k.h.s.h.'},
  battle:{bpm:156,vol:{lead:.12,bass:.22,hat:.06},
    lead:seq('A4:.5 C5:.5 E5:.5 A5:.5 G5:1 E5:1 F5:.5 E5:.5 C5:.5 A4:.5 F4:2 G4:.5 B4:.5 D5:.5 G5:.5 F5:1 D5:1 E5:1 C5:.5 B4:.5 A4:2 A4:.5 C5:.5 E5:.5 A5:.5 B5:1 A5:1 C6:.5 A5:.5 F5:.5 A5:.5 C6:2 B5:.5 A5:.5 G5:.5 F5:.5 D5:1 G5:1 E5:.5 G#5:.5 B5:.5 E5:.5 G#5:1 R:1'),
    bass:[['A2','E3'],['F2','C3'],['G2','D3'],['A2','E3'],['A2','E3'],['F2','C3'],['G2','D3'],['E2','B2']].flatMap(([a,b])=>bassOf(midi(a),midi(b))),
    drum:'k.hhs.hk'},
  story:{bpm:66,vol:{lead:.1,bass:.0,hat:0},
    lead:seq('A4:2 D5:1 F5:1 D5:2 C5:1 Bb4:1 A4:1 C5:1 F5:2 E5:2 C#5:1 E5:1 D5:2 F5:1 A5:1 G5:2 F5:1 D5:1 E5:2 G5:1 E5:1 A4:3 R:1'),
    pad:[['D3','A3','F4'],['Bb2','F3','D4'],['F3','C4','A4'],['A2','E3','C#4'],['D3','A3','F4'],['Bb2','F3','D4'],['C3','G3','E4'],['A2','E3','C#4']].map(c=>c.map(midi)),
    wave:'triangle'}
};
/* ---- ワールドごとのBGM（基本の曲を移調・テンポ違い・ドラム違いにして作る） ---- */
const xp=(T,sh,o)=>Object.assign({},T,o||{},{lead:T.lead.map(([m,d])=>[m==null?null:m+sh,d]),bass:T.bass&&T.bass.map(([m,d])=>[m+sh,d]),pad:T.pad&&T.pad.map(c=>c.map(m=>m+sh))});
const WORLDS={k4:[0,108,156,'k.h.s.h.','square'],k3:[2,100,150,'k.hhs.h.','triangle'],p2:[5,116,160,'k.h.s.hh','square'],k2:[-2,96,148,'k.h.s.h.','triangle'],p1:[7,120,164,'k.hhs.hk','square'],k1:[-4,104,168,'k.h.skh.','sawtooth']};
for(const k in WORLDS){const[sh,bf,bb,dr,wv]=WORLDS[k],lv=wv==='sawtooth'?.7:1;
  const sc=(T)=>Object.assign({},T.vol,{lead:T.vol.lead*lv});
  TRACKS['field:'+k]=xp(TRACKS.field,sh,{bpm:bf,drum:dr,wave:wv==='sawtooth'?'square':wv});
  TRACKS['battle:'+k]=xp(TRACKS.battle,sh,{bpm:bb,wave:wv,vol:sc(TRACKS.battle)});
  TRACKS['boss:'+k]=xp(TRACKS.battle,sh-5,{bpm:bb+18,drum:'kkhskhsk',wave:'sawtooth',vol:{lead:.085,bass:.27,hat:.07}});
}
function playBar(tr,bar,t0,spb){
  // 1小節（4拍）ぶんの音を予約
  const T=TRACKS[tr],bt=bar*4;
  let b=0;for(const[m,d]of T.lead){if(b>=bt+4)break;if(b>=bt&&m!=null)tone(bgmGain,t0+(b-bt)*spb,hz(m),d*spb*.92,{w:T.wave||'square',v:T.vol.lead,a:.01});b+=d}
  if(T.bass){const bs=T.bass.slice(bar*8,bar*8+8);bs.forEach(([m],i)=>tone(bgmGain,t0+i*.5*spb,hz(m),.45*spb,{w:'triangle',v:T.vol.bass,a:.005}))}
  if(T.pad)T.pad[bar].forEach(m=>tone(bgmGain,t0,hz(m),4*spb,{w:'sine',v:.07,a:.5}));
  if(T.drum){for(let i=0;i<8;i++){const c=T.drum[i],t=t0+i*.5*spb;
    if(c==='k')tone(bgmGain,t,150,.12,{w:'sine',v:.3,to:45,a:.002});
    else if(c==='s')noise(bgmGain,t,.1,.12,1500);
    else if(c==='h')noise(bgmGain,t,.03,T.vol.hat,7000)}}
}
function tick(){
  if(!cur||!ctx)return;const T=TRACKS[cur.n],spb=60/T.bpm,bars=Math.max(...[T.lead.reduce((a,x)=>a+x[1],0)/4]);
  while(cur.next<ctx.currentTime+.4){playBar(cur.n,cur.bar%bars,cur.next,spb);cur.next+=4*spb;cur.bar++}
}
function startTrack(n){
  if(!init())return;if(ctx.state==='suspended')ctx.resume();
  if(cur&&cur.n===n)return;stopTrack(.4);
  cur={n,bar:0,next:ctx.currentTime+.15};bgmGain.gain.cancelScheduledValues(ctx.currentTime);bgmGain.gain.setValueAtTime(0,ctx.currentTime);bgmGain.gain.linearRampToValueAtTime(.5,ctx.currentTime+.8);
  clearInterval(timer);timer=setInterval(tick,120);tick();
}
function stopTrack(fade){
  if(!ctx||!cur)return;const t=ctx.currentTime;bgmGain.gain.cancelScheduledValues(t);bgmGain.gain.setValueAtTime(bgmGain.gain.value,t);bgmGain.gain.linearRampToValueAtTime(0,t+(fade||.3));
  cur=null;clearInterval(timer);timer=null;
  // フェード中に古い音が混ざらないよう、新しいゲインに差しかえる
  const old=bgmGain;bgmGain=ctx.createGain();bgmGain.gain.value=0;bgmGain.connect(master);setTimeout(()=>{try{old.disconnect()}catch(e){}},((fade||.3)+.6)*1000);
}
window.SND={
  get cfg(){return cfg},
  /** 流したいBGMを伝える（ユーザーが画面をさわるまでは鳴らない） */
  bgm(n){want=n;if(!cfg.bgm||!ctx||ctx.state==='suspended'&&!armed){return}n?startTrack(n):stopTrack(.5)},
  se(n){if(!cfg.se||!SEF[n]||!init())return;if(ctx.state==='suspended')ctx.resume();try{SEF[n](ctx.currentTime+.01)}catch(e){}},
  set(k,v){cfg[k]=v;save();if(master)master.gain.value=cfg.vol;if(k==='bgm'){v?(want&&startTrack(want)):stopTrack(.3)}},
  unlock(){armed=1;if(init()){if(ctx.state==='suspended')ctx.resume();if(cfg.bgm&&want)startTrack(want)}}
};
window.SND._t={init,playBar,TRACKS,SEF,ctx:()=>ctx,gains:()=>({bgm:bgmGain,se:seGain})};
let armed=0;
const un=()=>{SND.unlock();removeEventListener('pointerdown',un,true);removeEventListener('keydown',un,true)};
addEventListener('pointerdown',un,true);addEventListener('keydown',un,true);
document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():(ctx.resume())});
})();
