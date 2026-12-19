/* 漢字クエスト — 画面とロジック（データは data*.js） */
const KEY='gyosei-navi-v1',SIDKEY='gyosei-sync-id';
const fmt=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>fmt(new Date());
const addDays=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return fmt(new Date(y,m-1,d+n))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const INT=[0,1,3,7,14,30,60];
const daysLeft=()=>{if(!S.exam)return null;const e=new Date(S.exam+'T00:00:00');return isNaN(e)?null:Math.max(0,Math.ceil((e-new Date(new Date().toDateString()))/864e5))};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const len=s=>[...s.replace(/\s/g,'')].length;
const IC={map:'<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
pet:'<circle cx="6.5" cy="10" r="1.9"/><circle cx="10.5" cy="6.2" r="1.9"/><circle cx="15.5" cy="6.2" r="1.9"/><circle cx="19" cy="10" r="1.9"/><path d="M12.8 11.5c-3 0-6 2.6-6 5.2 0 1.9 1.6 2.4 3 2.1 1-.2 1.9-.5 3-.5s2 .3 3 .5c1.4.3 3-.2 3-2.1 0-2.6-3-5.2-6-5.2z"/>',
home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
learn:'<path d="M12 6.5C10.3 5 7.8 4.5 4 4.6v13.8c3.8-.1 6.3.4 8 1.9 1.7-1.5 4.2-2 8-1.9V4.6c-3.8-.1-6.3.4-8 1.9z"/><path d="M12 6.5v13.8"/>',
mock:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 2.8h5"/>',
quiz:'<circle cx="8" cy="12" r="4.3"/><path d="m14.5 7.7 6 8.6m0-8.6-6 8.6"/>',
cards:'<rect x="3" y="7" width="13" height="13" rx="2.5"/><path d="M8 4h10.5A2.5 2.5 0 0 1 21 6.5V17"/>',
write:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7.5 3 3"/>',
shop:'<path d="M4 9h16l-1.2 10.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/>',
skin:'<path d="M8 4 3.5 7.5 6 11l2-1.2V20h8V9.8l2 1.2 2.5-3.5L16 4c-.6 1.4-2 2.2-4 2.2S8.6 5.4 8 4z"/>',
title:'<path d="M12 3.5l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.7 5.4-.7z"/>',
weak:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
record:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
friends:'<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9.5" r="2.6"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15.5 14.2c2.9-.4 5.5 1.3 5.5 4.3"/>',
me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/>',
settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
tutor:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 8.5h7M8.5 11.5h4.5"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
document.querySelectorAll('#tabs a').forEach(a=>{const k=a.getAttribute('href').slice(1);a.insertAdjacentHTML('afterbegin',k==='tutor'?'<img class="tabface" src="/quest/tutor_face.webp" alt="">':svg(k))});

/* ========= 状態 ========= */
let S={it:{},mins:{},cnt:{},ok:{},goal:30,gt:0,mock:[],pf:null,mp:{}};
try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.it)S=Object.assign(S,r)}catch(e){}
if(S.ver!==3){if(!S.ver||S.ver<2){S.mock=[];S.it={}}S.mp={};S.ver=3}
let ft=null,canPush=false,aiOn=false,sid=null;
try{sid=localStorage.getItem(SIDKEY)}catch(e){}
let WIPED=0;
function saveLocal(){if(WIPED)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function persist(){saveLocal();clearTimeout(ft);ft=setTimeout(flush,1500)}
async function flush(){
  if(!canPush||!sid)return;
  try{const r=await fetch('/api/sync?id='+sid,{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(S)});
    setSync(r.ok?'クラウドに保存中':'この端末に保存中（同期エラー）')}
  catch(e){setSync('この端末に保存中（オフライン）')}
}
function setSync(t){$('#sync').textContent=t}

/* ========= 理解度（間隔反復の箱から自動で決まる） ========= */
const ST=[['perfect','完璧'],['ok','覚えた'],['unsure','不安あり'],['redo','要復習'],['new','未学習']];
function status(id){const it=S.it[id];if(!it)return'new';if(it.b===0)return'redo';if(it.b>=5)return'perfect';if(it.b>=3)return'ok';return'unsure'}
const isDue=id=>!!S.it[id]&&S.it[id].d<=today();
/* ===== 相棒診断：はじめの10日間の勉強から、3つの力を測って相棒を決める ===== */
const DX_DAYS=10,QSEC=25;
let QID=null;
const axisOf=id=>{QID=QID||Object.fromEntries(Q.map(q=>[q[0],q]));const q=QID[id];if(!q)return'b';const a=AXES.find(x=>x.units.includes(q[2]));return a?a.k:'b'};
function dxGet(){const p=S.pf;if(!p)return null;if(!p.dx)p.dx={start:today(),days:[],b:[0,0],u:[0,0],f:[0,0],m:[0,0,0,0],done:0,shown:0,sc:[0,0,0]};return p.dx}
function dxRec(id,ok,sec){const d=dxGet();if(!d||d.done)return;
  const k=axisOf(id)==='u'?'u':'b';d[k][1]++;if(ok)d[k][0]++;
  if(sec!=null){d.f[1]++;if(sec<=QSEC)d.f[0]++}
  const t=today();if(!d.days.includes(t))d.days.push(t);S.pf.t=Date.now()}
function dxScores(d){const pc=x=>x[1]?x[0]/x[1]*100:0,onT=pc(d.f),mAcc=d.m[1]?d.m[0]/d.m[1]*100:0,mCom=d.m[1]?d.m[2]/d.m[1]*100:0;
  return[pc(d.b),pc(d.u),(onT+mAcc+mCom)/3].map(Math.round)}
const isMys=p=>!(p&&p.dx&&p.dx.done);
function dxDecide(){const p=S.pf,d=dxGet();if(!p||!d||d.done||d.days.length<DX_DAYS)return false;
  const sc=dxScores(d);let bi=0;sc.forEach((v,i)=>{if(v>sc[bi])bi=i});
  d.sc=sc;d.done=1;d.shown=0;p.pet=AXES[bi].pet;p.seen=petStage(p.love||0);p.t=Date.now();persist();return true}
function dxCard(p){const d=dxGet();if(!d)return'';const sc=d.done?d.sc:dxScores(d),left=Math.max(0,DX_DAYS-d.days.length);
  const bars=AXES.map((a,i)=>`<div class="srow"><div class="row"><b style="font-size:14px">${a.who}　${esc(a.n)}</b><span class="sm mut">${sc[i]}点</span></div><div class="bar"><i style="width:${sc[i]}%;background:${d.done&&PETS[p.pet]&&a.pet===p.pet?'var(--acc)':'#5b9cf0'}"></i></div><div class="sm mut">${esc(a.d)}</div></div>`).join('');
  return `<h3 style="margin:22px 0 4px">相棒しんだん</h3>
  <p class="sm mut" style="margin:0 0 8px">${d.done?'はじめの10日間の勉強で、いちばん高かった力の相棒に決まった。':`勉強した日が10日たまると、3つの力のうち、いちばん高かった力の相棒に決まる。いま ${d.days.length}/${DX_DAYS}日（あと${left}日）。`}</p>
  <div class="card">${bars}${d.done?'':'<div class="sm mut" style="margin-top:8px">「慣れ」は、1問を25秒以内に答えることと、模擬試験を受けることで上がる。</div>'}</div>`}
function grade(id,ok,sec){
  const it=Object.assign({b:0,r:0,w:0},S.it[id]);
  if(ok){it.b=Math.min(it.b+1,INT.length-1);it.r++;it.d=addDays(today(),INT[it.b])}
  else{it.b=0;it.w++;it.d=addDays(today(),1)}
  it.t=Date.now();S.it[id]=it;
  dxRec(id,ok,sec);const k=today();S.cnt[k]=(S.cnt[k]||0)+1;S.ok[k]=(S.ok[k]||0)+(ok?1:0);persist();
}
const counts=list=>{const c={perfect:0,ok:0,unsure:0,redo:0,new:0};list.forEach(x=>c[status(x[0])]++);return c};
const stk=c=>{const t=ST.reduce((a,k)=>a+c[k[0]],0)||1;return `<div class="stk" role="img" aria-label="${ST.map(k=>k[1]+c[k[0]]).join('、')}">${ST.map(k=>`<i style="width:${c[k[0]]/t*100}%;background:var(--s-${k[0]})"></i>`).join('')}</div>`};
const legend=c=>`<div class="lgs">${ST.map(k=>`<span class="lg"><i style="background:var(--s-${k[0]})"></i>${k[1]} ${c[k[0]]}</span>`).join('')}</div>`;
const ALLITEMS=()=>[...Q,...CL,...N];

/* ========= ホーム ========= */
function curPhase(){const a=curArea();return Math.min(PH.length-1,Math.max(0,AREAS.findIndex(x=>x.k===a.k)))}
function streak(){let n=0,d=today();if(!(S.cnt[d]||S.mins[d]))d=addDays(d,-1);
  while(S.cnt[d]||S.mins[d]){n++;d=addDays(d,-1)}return n}
function renderHome(){
  const days=daysLeft();
  $('#days').textContent=days===null?'—':days;const ex=$('#examd');if(ex&&ex.value!==(S.exam||''))ex.value=S.exam||'';
  const pi=curPhase(),p=PH[pi];
  $('#phase').innerHTML=`<div class="mut sm">いまのステージ</div><h3 style="font-size:22px;margin:2px 0 6px">${esc(p.n)}：${esc(p.focus)}</h3>
  <ul style="margin:6px 0 4px;padding-left:1.2em">${p.tk.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
  /* 今日の目標 */
  const done=S.cnt[today()]||0,goal=S.goal||30;
  $('#goalcard').innerHTML=`<div class="row" style="justify-content:space-between"><h3>今日の目標</h3>
    <div class="row" style="gap:6px"><button class="gbtn" data-g="-5" aria-label="目標を5問減らす">−</button><b style="min-width:3.2em;text-align:center">${goal}問</b><button class="gbtn" data-g="5" aria-label="目標を5問増やす">＋</button></div></div>
    <div class="goalnum"><b>${done}</b><span>/ ${goal}問</span><em>${done>=goal?'達成！':'あと'+(goal-done)+'問'}</em></div>
    <div class="bar" style="margin-bottom:12px"><i style="width:${Math.min(100,done/goal*100)}%"></i></div>
    <button class="btn" id="goauto" style="width:100%;min-height:52px;font-size:17px">おまかせ出題で始める</button>`;
  const dq=Q.filter(q=>isDue(q[0])).length,dc=[...CL,...N].filter(x=>isDue(x[0])).length;
  const G=[];
  $('#quick').innerHTML=G.map(([t,it])=>`<div class="qgh">${t}</div><div class="qg">${it.map(([k,t2,d])=>k==='timer'?`<button id="tmtile" class="qgi"><span class="ic">⏱</span><b>${t2}</b></button>`:`<a href="#${k}" class="qgi"><span class="ic">${svg(k)}</span><b>${t2}</b>${d?`<span class="badge">${d}</span>`:''}</a>`).join('')}</div>`).join('');
  renderQuest();
  const due=ALLITEMS().filter(x=>isDue(x[0])).length;
  $('#stats').innerHTML=`<div><b>${done}</b><span class="sm mut">今日解いた数</span></div><div><b>${due}</b><span class="sm mut">復習待ち</span></div><div><b>${streak()}</b><span class="sm mut">連続日数</span></div>`;
  /* 週間 */
  const ds=[...Array(7)].map((_,i)=>addDays(today(),i-6)),mx=Math.max(10,...ds.map(d=>S.cnt[d]||0));
  const tot=ds.reduce((a,d)=>a+(S.cnt[d]||0),0),okd=ds.filter(d=>S.ok[d]!==undefined),n2=okd.reduce((a,d)=>a+(S.cnt[d]||0),0),k2=okd.reduce((a,d)=>a+S.ok[d],0);
  $('#weekcard').innerHTML=`<div class="row" style="justify-content:space-between"><h3>この1週間</h3><span class="sm mut">${tot}問${n2?'・正答率 '+Math.round(k2/n2*100)+'%':''}</span></div>
  <div class="wk">${ds.map((d,i)=>{const v=S.cnt[d]||0,o=S.ok[d]||0,h=Math.round(v/mx*80),[y,m,dd]=d.split('-').map(Number);
    return `<div class="${i===6?'today':''}"><span>${v||''}</span><div class="col" style="height:${Math.max(4,h)}px"><i style="height:${v?Math.round(o/v*100):0}%"></i></div><span>${'日月火水木金土'[new Date(y,m-1,dd).getDay()]}</span></div>`}).join('')}</div>
  <div class="sm mut" style="margin-top:8px">棒の濃い部分が正解した分。</div>`;
  const tm=Object.values(S.mins).reduce((a,b)=>a+b,0),h=tm/60;
  $('#hrs').textContent=`${h.toFixed(1)} / ${GOAL_H}時間（今日 ${S.mins[today()]||0}分）`;
  $('#hbar').style.width=Math.min(100,h/GOAL_H*100)+'%';
  /* 内訳 */
  const all=ALLITEMS(),c=counts(all);
  $('#overall').innerHTML=`${stk(c)}${legend(c)}<div class="sm mut" style="margin-top:10px">収録：4択${Q.length}問・四字熟語${CL.length}問・熟字訓カード${N.length}枚・書き取り${W.length}問</div>`;
  $('#subj').innerHTML=Object.keys(SUB).map(k=>{
    const items=all.filter(x=>x[1]===k),cc=counts(items),qs=Q.filter(q=>q[1]===k);let r=0,w=0;
    qs.forEach(q=>{const it=S.it[q[0]];if(it){r+=it.r;w+=it.w}});
    const acc=r+w?Math.round(r/(r+w)*100)+'%':'未着手';
    return `<div class="srow"><div class="row"><b>${SUB[k]} <span class="mut sm">合格の目安 ${PTS[k]}%</span></b><span class="sm mut">${items.length}問・正答率 ${acc}</span></div>${stk(cc)}</div>`}).join('');
  $('#road').innerHTML=PH.map((p,i)=>`<div class="step${i===pi?' now':''}"><div class="m">${i+1}F<br><span class="mut sm">目安${p.h}h</span></div><div><b>${esc(p.n)}</b><div class="sm">${esc(p.focus)}</div></div></div>`).join('');
  renderSyncCard();
  checkEvo();
}
$('#v-home').addEventListener('click',e=>{
  const g=e.target.closest('[data-g]');
  if(g){S.goal=Math.max(5,Math.min(200,(S.goal||30)+(+g.dataset.g)));S.gt=Date.now();persist();renderHome();return}
  if(e.target.closest('#goauto')){const ap=()=>Q.filter(q=>q[1]===curArea().k),l=buildAuto(ap(),20);if(l.length){startQuiz(l,()=>buildAuto(ap(),20));location.hash='#quiz'}}
});
let tStart=null,tTick=null;
$('#timer').addEventListener('click',()=>{
  if(tStart){const m=Math.round((Date.now()-tStart)/6e4);tStart=null;clearInterval(tTick);$('#timer').textContent='タイマー開始';if(m>0)addMin(m)}
  else{tStart=Date.now();const up=()=>{$('#timer').textContent='停止して記録（'+Math.floor((Date.now()-tStart)/6e4)+'分）'};up();tTick=setInterval(up,15000)}
});
document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addMin(+b.dataset.add)));
function addMin(m){const k=today();S.mins[k]=(S.mins[k]||0)+m;persist();renderHome()}

function goQuiz(mk){const l=mk();if(l.length){startQuiz(l,mk);location.hash='#quiz'}}

/* ========= 相棒（選択・育成・ごはん・進化） ========= */
const PETS={
 k:{n:'フクロウ系',tag:'ほしの学び手',d:'ものしりで、学びをそっと支えてくれる紫のフクロウ',st:['ほしふくろう','まほうふくろう','けんじゃふくろう']},
 l:{n:'あおぎつね系',tag:'ひらめきの探検家',d:'ひらめきと分析が得意な、青いきつね',st:['あおぎつね','たんけんぎつね','しんぴぎつね']},
 u:{n:'あかぎつね系',tag:'かしこい読書家',d:'本と作戦が大好きな、赤いきつね',st:['あかぎつね','がくしゃぎつね','だいけんじゃぎつね']}
};
const EVO=[0,10,30],FEED_MAX=10,FOODLB={3:3,5:5}; /* 親密度の進化ライン／1日にあげられる回数／ログインボーナスのごはん（日目:個数） */
const HLV=[1,8,20,40],HK={m:[.838,.943,.997,1],f:[.788,.888,.967,1]},HN=['ちいさな冒険者','見習い冒険者','若き冒険者','一人前の冒険者'];
const heroStage=()=>{const l=questLv().lv;return l>=HLV[3]?3:l>=HLV[2]?2:l>=HLV[1]?1:0};
const SKH={"1":{"f":[0.863,0.959,0.997,1.0],"m":[0.843,0.948,0.993,1.0]},"2":{"m":[0.924,0.965,0.994,1.0],"f":[0.805,0.912,0.989,1.0]},"3":{"m":[0.901,0.975,1.0,1.0],"f":[0.936,0.967,0.996,1.0]},"4":{"f":[0.817,0.902,0.983,1.0],"m":[0.794,0.892,0.971,1.0]}};
const heroImg=(h,sk,st)=>sk?`/quest/skin/${h==='f'?'f':'m'}${sk}_${(st==null?heroStage():st)+1}.webp`:`/quest/hero/${h==='f'?'f':'m'}${(st||0)+1}.webp`,heroOf=p=>heroImg(p&&p.hero,p&&p.skin,heroStage()),
heroH=(base,p,st)=>Math.round(base*((p&&p.skin)?SKH[p.skin][p.hero==='f'?'f':'m'][st==null?heroStage():st]:HK[p&&p.hero==='f'?'f':'m'][st==null?heroStage():st])),petImg=(k,i)=>`/quest/${k}${i}.webp`;
const petStage=b=>b>=EVO[2]?2:b>=EVO[1]?1:0;
// コインはステージ初クリア（+20）・ログインボーナス・共闘ごほうびで増える。以前の「正解1問=1コイン」分は、一度だけ所持コインに移す
function coinMig(){const p=S.pf;if(!p||p.cv)return;p.bonus=(p.bonus||0)+Object.values(S.ok).reduce((a,b)=>a+b,0);p.cv=1;p.t=Date.now();saveLocal()}
const STAGE_COIN=20;
const coinsLeft=()=>{coinMig();return((S.pf&&S.pf.bonus)||0)-((S.pf&&S.pf.spent)||0)};
function satNow(){const p=S.pf;if(!p)return 0;const d=Math.max(0,Math.round((new Date(today())-new Date(p.satDay||today()))/864e5));return Math.max(0,(p.sat==null?5:p.sat)-d)}
function syncBest(){const p=S.pf;if(!p)return;const s=streak();if(s>(p.best||0)){p.best=s;p.t=Date.now();persist()}}
const feedLeft=()=>{const p=S.pf,f=(p&&p.fd)||{};return Math.max(0,FEED_MAX-(f.d===today()?f.n||0:0))};
function feed(){const p=S.pf;if(!p||(p.food||0)<1||feedLeft()<1)return false;p.food--;p.fd={d:today(),n:FEED_MAX-feedLeft()+1};p.sat=Math.min(10,satNow()+3);p.satDay=today();p.love=Math.min(9999,(p.love||0)+1);wk().fd++;p.t=Date.now();persist();SND.se('feed');return true}
function gauge(l,v,max,col,txt){return `<span>${l}</span><div class="g"><i style="width:${Math.min(100,v/max*100)}%;background:${col}"></i></div><span>${txt}</span>`}
function renderPet(){
  const p=S.pf,el=$('#v-pet');if(!p){el.innerHTML='';return}
  const mys=isMys(p),D=PETS[p.pet],love=p.love||0,st=mys?0:petStage(love),L=questLv(),sat=satNow(),food=p.food||0,left=feedLeft(),nick=p.nick||(mys?'？？？':D.st[st]);
  const msg=mys?'ぼくは だれに なるのかな…？ 勉強を つづけてね':sat===0?'おなかがすいたよ…ごはんがほしいな':sat<=3?'そろそろ ごはんの時間かな？':love>=EVO[1]?'いつも いっしょで うれしいな！':'きょうも いっしょに がんばろう！';
  el.innerHTML=`<div class="card pcard pc2"><div class="bub${sat===0?' hungry':''}" id="pbub">${msg}</div>
    <div class="prow"><div class="pimg"><img src="${petImg(mys?'k':p.pet,st)}" alt="${mys?'？':esc(D.st[st])}" id="pimg"${mys?' class="mys"':''}></div>
    <div class="pside"><div class="pnm"><b>${esc(nick)}</b><span class="sm mut">${mys?'相棒はまだ決まっていない':D.st[st]}　Lv.${L.lv}</span></div>
    <div class="gauges">${gauge('EXP',L.exp,L.need,'#5b9cf0',L.exp+'/'+L.need)}${gauge('親密度',Math.min(love,EVO[2]),EVO[2],'#f08aa8',love>=EVO[2]?'MAX':love+'/'+EVO[2])}${gauge('満腹',sat,10,'#f2a33a',sat+'/10')}</div></div></div></div>
  <button class="btn feed" id="feed" ${food>0&&left>0?'':'disabled'}>🍖 ごはんをあげる（もっている ${food}個）</button>
  <div class="sm mut" style="text-align:center;margin:4px 0 0">今日あと ${left}回　／　ごはんはログインボーナスでもらえる</div>
  <details class="fold"><summary>相棒しんだん（10日間）</summary>${dxCard(p)}</details>
  ${mys?'':`<details class="fold"><summary>進化のようす</summary>
  <div class="evos">${[0,1,2].map(i=>{const un=love>=EVO[i],now=i===st;return `<div class="ev${now?' now':''}${un?'':' lock'}"><img src="${petImg(p.pet,i)}" alt=""><b>${D.st[i]}</b><small>親密度 ${EVO[i]}</small><em>${now?'いまここ':un?'進化ずみ':'あと'+(EVO[i]-love)}</em></div>`}).join('')}</div></details>`}
  <details class="fold"><summary>主人公の成長</summary>
  <div class="evos h4">${[0,1,2,3].map(i=>{const hs=heroStage(),un=hs>=i,now=hs===i;return `<div class="ev${now?' now':''}${un?'':' lock'}"><span class="evimg"><img src="${heroImg(p.hero,0,i)}" alt="" style="height:${heroH(96,{hero:p.hero},i)}px"></span><b>${HN[i]}</b><small>Lv.${HLV[i]}〜</small><em>${now?'いまここ':un?'成長ずみ':'あと Lv.'+(HLV[i]-L.lv)}</em></div>`}).join('')}</div></details>
  <details class="fold"><summary>名前・主人公の性別</summary>
  <div class="card" style="margin-top:8px"><label class="sm mut" for="pnick">相棒のニックネーム（12字まで）</label>
    <input id="pnick" maxlength="12" value="${esc(p.nick||'')}" placeholder="${mys?'？？？':D.st[st]}" style="width:100%;min-height:46px;font:inherit;font-size:16px;margin:6px 0 12px;border:1px solid var(--line);border-radius:6px;padding:8px 12px;background:#17130f;color:var(--ink)">
    <div class="sm mut" style="margin-bottom:6px">主人公</div>
    <div class="row"><button class="chipb" data-hero="m" aria-pressed="${p.hero!=='f'}">男性</button><button class="chipb" data-hero="f" aria-pressed="${p.hero==='f'}">女性</button></div></div></details>`;
}
$('#v-pet').addEventListener('click',e=>{
  if(e.target.closest('#feed')){const ok=feed();renderPet();if(ok){const im=$('#pimg');im.classList.add('hop');$('#pbub').textContent='もぐもぐ… おいしい！ ありがとう！'}return}
  const h=e.target.closest('[data-hero]');if(h){S.pf.hero=h.dataset.hero;S.pf.t=Date.now();persist();renderPet()}
});
$('#v-pet').addEventListener('change',e=>{if(e.target.id==='pnick'&&S.pf){S.pf.nick=e.target.value.trim().slice(0,12);S.pf.t=Date.now();persist()}});
function checkEvo(){
  const p=S.pf;if(!p||!$('#evo').hidden||!$('#onb').hidden)return;dxDecide();const dx=dxGet(),st=petStage(p.love||0);
  if(dx&&dx.done&&!dx.shown){const D=PETS[p.pet];
    $('#evo').innerHTML=`<div class="evo-in"><div class="big">相棒が決まった！</div><div class="sm">10日間の勉強から、${esc(AXES.find(a=>a.pet===p.pet).n)}がいちばん高かったよ。<br>相棒は「${D.st[0]}」（${D.n}）！</div><img src="${petImg(p.pet,0)}" alt=""><div class="sm mut">${AXES.map((a,i)=>a.who+' '+dx.sc[i]+'点').join('　')}</div><button class="btn" id="dxok">よろしくね！</button></div>`;
    $('#evo').hidden=false;SND.se('evo');return}
  if(!isMys(p)&&st>(p.seen||0)){
    const D=PETS[p.pet];
    $('#evo').innerHTML=`<div class="evo-in"><div class="big">進化！</div><div class="sm">${esc(p.nick||D.st[st-1])} は ${D.st[st]} に進化した！</div><img src="${petImg(p.pet,st)}" alt=""><div class="sm mut">親密度 ${EVO[st]} に なったよ。いつも ありがとう！</div><button class="btn" id="evook">やったー！</button></div>`;
    $('#evo').hidden=false;SND.se('evo');return}
  const hs=heroStage();
  if(p.hseen==null){p.hseen=hs;p.t=Date.now();persist();return}
  if(hs>p.hseen){
    $('#evo').innerHTML=`<div class="evo-in"><div class="big">成長！</div><div class="sm">Lv.${HLV[hs]} に到達！ 主人公が「${HN[hs]}」に成長した！</div><img src="${heroImg(p.hero,0,hs)}" alt="" style="height:${heroH(230,{hero:p.hero},hs)}px;max-height:none"><div class="sm mut">学ぶほど、もっと大きくなるよ。</div><button class="btn" id="hgok">やったー！</button></div>`;
    $('#evo').hidden=false;SND.se('evo')}
}
$('#evo').addEventListener('click',e=>{
  if(e.target.closest('#dxok')){S.pf.dx.shown=1;S.pf.t=Date.now();persist();$('#evo').hidden=true;route();return}
  if(e.target.closest('#evook')){S.pf.seen=petStage(S.pf.love||0);S.pf.t=Date.now();persist();$('#evo').hidden=true;route()}
  if(e.target.closest('#hgok')){S.pf.hseen=heroStage();S.pf.t=Date.now();persist();$('#evo').hidden=true;route()}
});
/* はじめて開いたとき：主人公→相棒の順に選ぶ */
let onbStep=0,onbSel={hero:'m',pet:'k'},booted=false;
const ONB_V=2;
function maybeOnb(){booted=true;if(!S.pf||(S.pf.ov||0)<ONB_V){if(S.pf){onbSel.hero=S.pf.hero;onbSel.pet=S.pf.pet}onbStep=0;$('#onb').hidden=false;renderOnb()}}
function renderOnb(){
  const el=$('#onb');
  if(onbStep===0){
    el.innerHTML=`<div class="onb-in"><div class="ostep"><i class="on"></i><i></i></div>
    <div class="speech"><img src="${heroImg(onbSel.hero)}" alt=""><div><b>主人公を選ぼう。</b><small>合格の塔をのぼる、あなたの分身だよ。学ぶほど、大きく成長するよ</small></div></div>
    <div class="hsel">${[['m','男性','やんちゃな笑顔の少年冒険者'],['f','女性','元気いっぱいの少女冒険者']].map(([k,n,d])=>`<button class="hc${onbSel.hero===k?' sel':''}" data-oh="${k}"><img src="${heroImg(k)}" alt=""><b>${n}</b><small>${d}</small></button>`).join('')}</div>
    <button class="btn onext" id="onext">この主人公で進む</button></div>`;
  }else{
    el.innerHTML=`<div class="onb-in"><div class="ostep"><i class="on"></i><i class="on"></i></div>
    <div class="speech"><img src="${heroImg(onbSel.hero)}" alt=""><div><b>相棒がやってくる</b><small>いっしょに冒険する仲間だよ</small></div></div>
    <div class="card" style="text-align:center"><img src="${petImg('k',0)}" alt="" class="mys" style="height:110px"><p style="margin:8px 0 0"><b>どんな相棒になるかは、お楽しみ</b></p><p class="sm mut" style="margin:6px 0 0">はじめの10日間の勉強で、「読み書き・知識の基礎力」「文章内での運用力」「出題形式と時間配分への慣れ」のうち、いちばん高かった力で決まるよ。フクロウ・あおぎつね・あかぎつねの3種類。</p></div>
    <label class="sm mut" for="onick">相棒のニックネーム（任意・12字まで）</label>
    <input id="onick" maxlength="12" placeholder="？？？" style="width:100%;min-height:46px;font:inherit;font-size:16px;margin:4px 0 4px;border:1px solid var(--line);border-radius:6px;padding:8px 12px;background:#17130f;color:var(--ink)">
    <div class="sm mut" style="margin-bottom:12px">名前や見た目は、あとから変えられるよ</div>
    <button class="btn onext" id="ostart">この主人公で冒険をはじめる</button></div>`;
  }
}
$('#onb').addEventListener('click',e=>{
  const h=e.target.closest('[data-oh]');if(h){onbSel.hero=h.dataset.oh;renderOnb();return}
    if(e.target.closest('#onext')){onbStep=1;renderOnb();$('#onb').scrollTop=0;return}
  if(e.target.closest('#ostart')){
    const nk=($('#onick').value||'').trim().slice(0,12),old=S.pf;
    S.pf=old?Object.assign({},old,{hero:onbSel.hero,nick:nk||old.nick||'',ov:ONB_V,t:Date.now()})
      :{hero:onbSel.hero,pet:'k',nick:nk,sat:7,satDay:today(),love:0,spent:0,best:streak(),food:3,seen:0,ov:ONB_V,t:Date.now()};
    dxGet();persist();$('#onb').hidden=true;route();checkLogin();
  }
});

/* ========= ショップ（主人公のスキン） ========= */
const SKINS=[
 {id:0,n:'はじめの服',d:'冒険をはじめたときの服。学ぶほど、からだも大きく成長する',c:0},
 {id:1,n:'白金のローブ',d:'金の鎖をあしらった白と紺のローブ',c:150},
 {id:2,n:'森の狩人',d:'矢筒を背負った緑の外套。成長すると毛皮と翼飾りがつく',c:250},
 {id:3,n:'星詠みの魔導士',d:'星の紋章をまとう青いローブ',c:300},
 {id:4,n:'聖騎士',d:'十字の紋章の白い騎士装束。成長するとよろいをまとう',c:500}
];
let shopSel=null;
const owns=id=>id===0||!!(S.pf&&(S.pf.own||[]).includes(id));
function renderShop(){
  const el=$('#v-shop'),p=S.pf;if(!p){el.innerHTML='';return}
  const cur=p.skin||0;if(shopSel==null)shopSel=cur;
  const sk=SKINS.find(x=>x.id===shopSel)||SKINS[0],coins=coinsLeft(),own=owns(sk.id),eq=sk.id===cur;
  const act=eq?'<button class="btn shopact" disabled>✔ 装備中</button>'
    :own?`<button class="btn shopact" data-equip="${sk.id}">装備する</button>`
    :`<button class="btn shopact" data-buy="${sk.id}" ${coins>=sk.c?'':'disabled'}>${coins>=sk.c?'🪙'+sk.c+' で買う':'あと 🪙'+(sk.c-coins)}</button>`;
  el.innerHTML=`<div class="row" style="justify-content:space-between;margin-top:18px"><h2 style="margin:0">ショップ</h2><span class="shopcoin2">🪙 ${coins}</span></div>
  <div class="card shopsel"><div class="shopimg2"><img src="${heroImg(p.hero,sk.id,heroStage())}" alt="${esc(sk.n)}" class="shophero" id="shero" style="height:${heroH(170,{hero:p.hero,skin:sk.id})}px"></div>
    <div class="shopinfo"><b class="shopnm">${esc(sk.n)}</b><div class="sm mut">${esc(sk.d)}</div>${act}<div id="shopmsg" class="sm" style="min-height:1.3em;color:var(--acc)"></div></div></div>
  <div class="sm mut" style="margin:14px 0 8px">好きな服をえらぶ（コインはステージの初クリアでもらえる）</div>
  <div class="skins2">${SKINS.map(x=>{const o=owns(x.id),st=x.id===cur?'<em class="eq">装備中</em>':o?'<em>持っている</em>':`<em class="pr${coins>=x.c?' can':''}">🪙${x.c}</em>`;return `<button class="skin2${x.id===shopSel?' sel':''}" data-sk="${x.id}" aria-pressed="${x.id===shopSel}"><span class="skimg"><img src="${heroImg(p.hero,x.id,heroStage())}" alt="" loading="lazy" style="height:${heroH(96,{hero:p.hero,skin:x.id})}px"></span><b>${esc(x.n)}</b>${st}</button>`}).join('')}</div>`;
}
$('#v-shop').addEventListener('click',e=>{
  const p=S.pf;if(!p)return;
  const s=e.target.closest('[data-sk]');if(s){shopSel=+s.dataset.sk;renderShop();return}
  const q=e.target.closest('[data-equip]');if(q){p.skin=+q.dataset.equip;p.t=Date.now();persist();renderShop();$('#shopmsg').textContent='着がえた！';return}
  const b=e.target.closest('[data-buy]');if(b){
    const sk=SKINS.find(x=>x.id===+b.dataset.buy);if(!sk||owns(sk.id)||coinsLeft()<sk.c)return;
    p.spent=(p.spent||0)+sk.c;p.own=[...(p.own||[]),sk.id];p.skin=sk.id;p.t=Date.now();persist();SND.se('buy');renderShop();
    $('#shopmsg').textContent=`「${sk.n}」を手に入れた！`;$('#shero').classList.add('hop');
  }
});

/* ========= ログインボーナス（7日で1周。7日目はプレゼント） ========= */
const LB=[5,5,10,10,15,20];
const GIFT=[[10,40],[30,28],[50,17],[80,10],[100,5]]; /* [コイン, 確率%] */
const rollGift=()=>{let r=Math.random()*100;for(const[c,w]of GIFT){if((r-=w)<0)return c}return GIFT[0][0]};
/* 実力チェック：やさしい級から3問ずつ。2問以上正解で次の級へ、つまずいた級の世界からスタート */
let PLC=null;
function showPlc(redo){PLC={st:'intro',redo:!!redo,lv:0,i:0,ok:0,res:[],qs:shuffle(Q.filter(q=>q[1]==='k4')).slice(0,3),pick:null};renderPlc();$('#plc').hidden=false;$('#plc').scrollTop=0}
function plcQs(lv){return shuffle(Q.filter(q=>q[1]===AREAS[lv].k)).slice(0,3)}
function renderPlc(){
  const el=$('#plc'),P=PLC;if(!P)return;let h='';
  if(P.st==='intro')h=`<div class="onb-in"><h2 style="margin-top:6px">実力チェック</h2>
   <div class="card soft"><p style="margin:0 0 8px">いまの実力に合わせて、冒険のスタート地点を決めよう。</p>
   <ul class="sm" style="margin:0;padding-left:1.2em;line-height:1.7"><li>やさしい4級から、各3問ずつ。</li><li>2問以上正解で、つぎの級へ。</li><li>つまずいた級の世界から、冒険がはじまる。</li><li>1〜3分ほど。成績や学習記録には入らない。</li></ul></div>
   <p class="sm mut">スタートより前の世界は、とばしてOK（あとからでも遊べる）。スタートの世界は、ボスを倒さないと、つぎの世界に進めない。</p>
   <div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn" id="plgo">実力をチェックする</button><button id="plskip">${P.redo?'やめる':'はじまりの筆の里から始める'}</button></div></div>`;
  else if(P.st==='q'){const q=P.qs[P.i],done=P.pick!=null;
   h=`<div class="onb-in"><div class="sess"><span class="sm mut">${SUB[AREAS[P.lv].k]}　${P.i+1} / 3</span><div class="bar"><i style="width:${(P.lv*3+P.i)/18*100}%"></i></div></div>
   <div class="card qcard"><div class="sm mut">${SUB[q[1]]}・${esc(q[2])}</div><p class="q">${esc(q[3])}</p></div>
   <div class="chs">${q[7].map((c,j)=>`<button class="opt" data-pa="${j}" ${done?'disabled':''} style="${done?(j===q[4]?'border-color:var(--ok)':j===P.pick?'border-color:var(--ng)':''):''}"><b>${j+1}</b><span>${esc(c)}</span></button>`).join('')}</div>
   ${done?`<div class="verdict ${P.pick===q[4]?'v-ok':'v-ng'}" style="margin-top:10px">${P.pick===q[4]?'正解！':'答えは '+(q[4]+1)+'（'+esc(q[7][q[4]])+'）'}</div><div class="row" style="margin-top:12px"><button class="btn" id="plnext">つぎへ</button></div>`:''}</div>`}
  else{const k=P.start,nm=AREAS[k].nm;
   h=`<div class="onb-in"><h2 style="margin-top:6px">チェック完了！</h2><div class="card soft">
   ${P.res.map((r,i)=>`<div class="row" style="justify-content:space-between;margin:4px 0"><span>${SUB[AREAS[i].k]}</span><b style="color:${r>=2?'var(--ok)':'var(--ng)'}">${r} / 3 ${r>=2?'◎':'△'}</b></div>`).join('')}</div>
   <div class="card" style="margin-top:12px;text-align:center"><div class="sm mut">冒険のスタートは</div><div style="font-size:24px;font-weight:800;color:#f6c46a;margin:6px 0">${esc(nm)}</div><div class="sm">${SUB[AREAS[k].k]}の世界${k>0?'。ここより前の世界は、とばして進める':'。ここから、はじめよう'}</div></div>
   <div class="row" style="margin-top:14px"><button class="btn" id="plfin">冒険へ！</button></div></div>`}
  el.innerHTML=h;
}
function plcFinish(k,skip){
  const old=startIdx();if(k<old)k=old; // やり直しでも、いちど開いた世界は閉じない
  S.pf.pl={k:AREAS[k].k,t:Date.now()};if(skip)S.pf.pl.s=1;persist();
  $('#plc').hidden=true;PLC=null;route();checkLogin();
}
$('#plc').addEventListener('click',e=>{
  const P=PLC;if(!P)return;
  if(e.target.closest('#plskip')){if(P.redo){$('#plc').hidden=true;PLC=null;return}plcFinish(0,1);return}
  if(e.target.closest('#plgo')){P.st='q';renderPlc();$('#plc').scrollTop=0;return}
  const a=e.target.closest('[data-pa]');
  if(a&&P.pick==null){P.pick=+a.dataset.pa;const q=P.qs[P.i];if(P.pick===q[4])P.ok++;SND.se&&SND.se(P.pick===q[4]?'ok':'ng');renderPlc();return}
  if(e.target.closest('#plnext')){
    P.pick=null;P.i++;
    if(P.i>=3){P.res[P.lv]=P.ok;
      if(P.ok<2||P.lv>=5){P.start=P.ok<2?P.lv:5;P.st='r';SND.se&&SND.se('clear')}
      else{P.lv++;P.i=0;P.ok=0;P.qs=plcQs(P.lv)}}
    renderPlc();$('#plc').scrollTop=0;return}
  if(e.target.closest('#plfin')){plcFinish(P.start,0);return}
});
let lbGot=null,lbFood=0;
function checkLogin(){
  const p=S.pf;if(!booted||!p||!$('#onb').hidden||!$('#lbm').hidden||!$('#plc').hidden)return;
  if(!p.pl){if(Object.values(S.mp||{}).some(m=>m&&m.c>0)){p.pl={k:'k4',a:1,t:Date.now()};persist()}else{showPlc();return}}
  const lb=p.lb||{n:0,d:''};if(lb.d===today())return;
  lbGot=null;renderLB();$('#lbm').hidden=false;
}
function renderLB(){
  const lb=S.pf.lb||{n:0,d:''},claimed=lb.d===today(),day=claimed?((lb.n-1)%7)+1:(lb.n%7)+1;
  const cell=i=>{const done=i<day||(claimed&&i===day),now=i===day,gift=i===7;
    return `<div class="lbd${done?' got':''}${now?' now':''}${gift?' gift':''}"><small>${i}日目</small><span>${gift?'🎁':'🪙'}</span><b>${gift?'???':LB[i-1]}</b>${FOODLB[i]?`<small class="lbf">🍖+${FOODLB[i]}</small>`:''}${done?'<em>✔</em>':''}</div>`};
  const gift=day===7;
  $('#lbm').innerHTML=`<div class="lb-in"><div class="big">ログインボーナス</div>
   <div class="sm mut">毎日ひらいて受け取ろう。3日目と5日目は🍖ごはんも！7日目はプレゼント！</div>
   <div class="lbg">${[1,2,3,4,5,6,7].map(cell).join('')}</div>
   ${lbGot!=null?`<div class="lbres${gift?' open':''}">${gift?'<div class="sm">プレゼントの中身は…</div>':''}<b>🪙 +${lbGot}</b>${lbFood?`<div class="sm" style="margin-top:6px">🍖 ごはん +${lbFood}</div>`:''}</div><button class="btn" id="lbok">とじる</button>`
     :gift?`<button class="lbbox" id="lbget" aria-label="プレゼントを開ける">🎁</button><div class="sm mut">タップして開けよう（10〜100コイン）</div>`
     :`<button class="btn" id="lbget">🪙${LB[day-1]} を受け取る</button>`}</div>`;
}
$('#lbm').addEventListener('click',e=>{
  if(e.target.closest('#lbget')&&lbGot==null){
    const p=S.pf,lb=Object.assign({n:0,d:''},p.lb);if(lb.d===today())return;
    const day=(lb.n%7)+1,c=day===7?rollGift():LB[day-1];
    SND.se('coin');lb.n++;lb.d=today();p.lb=lb;p.bonus=(p.bonus||0)+c;lbFood=FOODLB[day]||0;if(lbFood)p.food=(p.food||0)+lbFood;p.t=Date.now();persist();lbGot=c;renderLB();return}
  if(e.target.closest('#lbok')){$('#lbm').hidden=true;route()}
});

/* ========= AI家庭教師 ========= */
const TKEY='gyosei-tutor';
let TUT=[],tutBusy=false,tutDraft='',tutImg=null;
try{TUT=JSON.parse(localStorage.getItem(TKEY)||'[]')}catch(e){}
const tSave=()=>{try{localStorage.setItem(TKEY,JSON.stringify(TUT.slice(-30)))}catch(e){}};
const TSUG=['今日はなにを勉強すればいい？','部首の覚え方を教えて','同音異字の使い分けのコツは？','四字熟語を覚えるコツは？'];
function tutCtx(){
  const days=daysLeft();
  const sub=Object.keys(SUB).map(k=>{let r=0,w=0,n=0;Q.forEach(q=>{if(q[1]!==k)return;const it=S.it[q[0]];if(it){n++;r+=it.r;w+=it.w}});
    return `${SUB[k]}：${n}/${Q.filter(q=>q[1]===k).length}問に着手・正答率${r+w?Math.round(r/(r+w)*100)+'%':'—'}`}).join('\n');
  const wrong=Q.filter(q=>S.it[q[0]]&&S.it[q[0]].b===0).sort((a,b)=>S.it[b[0]].t-S.it[a[0]].t).slice(0,5).map(q=>`・${q[3]}（答え：${q[7][q[4]]}）`).join('\n');
  const tm=Object.values(S.mins).reduce((a,b)=>a+b,0);
  const wu=unitStats().filter(o=>o.n>=3).sort((a,b)=>a.acc-b.acc).slice(0,3).map(o=>`${SUB[o.k]}・${o.u}（正答率${Math.round(o.acc*100)}%、${o.n}回）`).join('、');
  const wk7=(()=>{let n=0,d=new Date();for(let i=0;i<7;i++){n+=S.cnt[fmt(d)]||0;d.setDate(d.getDate()-1)}return n})();
  return `${S.pf&&S.pf.nick?'呼び名：'+S.pf.nick+'／':''}1日の目標${S.goal||30}問／直近7日で${wk7}問\n${wu?'苦手な分野：'+wu+'\n':''}${days===null?'受検日は未設定':'受検日まであと'+days+'日'}／連続${streak()}日／今日解いた数${S.cnt[today()]||0}問／復習待ち${ALLITEMS().filter(x=>isDue(x[0])).length}問／累計学習${(tm/60).toFixed(1)}時間\n${sub}${wrong?'\n最近まちがえた問題：\n'+wrong:''}`;
}
function renderTutor(){
  const el=$('#v-tutor'),av='/quest/tutor_face.webp';
  const msgs=TUT.map((m,i)=>m.r==='q'?tutQuizHtml(m,i,av):m.r==='p'?`<div class="tm a"><img src="${av}" alt=""><p class="tplan">${esc(m.t)}</p></div>`:m.r==='u'?`<div class="tm u"><p>${m.img?'📷 ':''}${esc(m.t)}</p></div>`:`<div class="tm a${m.err?' err':''}"><img src="${av}" alt=""><p>${esc(m.t)}</p></div>`).join('');
  el.innerHTML=`${TUT.length?'<div class="row" style="justify-content:flex-end;margin-top:10px"><button id="tclr" class="sm">会話を消す</button></div>':''}
  <div class="tcard${TUT.length?' mini':''}" style="margin-top:${TUT.length?4:16}px"><img class="tfig" src="/quest/tutor.webp" alt="AI家庭教師の先生"><div class="tsay"><b>先生</b><p>${esc(tutHello())}</p></div></div>
  ${aiOn?'':'<div class="card soft sm">AI機能は準備中（サーバーの設定待ち）。</div>'}
  <div class="tlog" id="tlog">${msgs}${tutBusy?`<div class="tm a"><img src="${av}" alt=""><p class="mut">考え中…</p></div>`:''}</div>
  <div class="tacts"><button data-ta="plan">📋 今日のプラン</button><button data-ta="quiz">✏️ 先生が出題</button><button data-ta="weak">🎯 弱点を相談</button><button data-ta="img">📷 写真で質問</button></div>
  <input type="file" id="timg" accept="image/*" hidden>
  ${tutImg?`<div class="tpre"><img src="${tutImg}" alt="添付した写真"><button id="timgx" class="sm">取り消す</button></div>`:''}
  ${TUT.length?'':`<div class="chips tsug">${TSUG.slice(0,3).map(t=>`<button data-ts="${esc(t)}">${esc(t)}</button>`).join('')}</div>`}
  <div class="tin"><textarea id="tq" rows="2" maxlength="800" placeholder="質問を入力" aria-label="家庭教師への質問" ${aiOn?'':'disabled'}>${esc(tutDraft)}</textarea><button class="btn" id="tsend" ${aiOn&&!tutBusy?'':'disabled'}>送信</button></div>
  <div class="sm mut" style="margin-top:4px;font-size:11px;text-align:center">AIの答えはまちがえることがあるよ</div>`;
  const lg=$('#tlog');if(lg&&TUT.length)lg.lastElementChild.scrollIntoView({block:'nearest'});
}
function tutHello(){
  const n=(S.pf&&S.pf.nick)||'',nm=n?n+'、':'',due=ALLITEMS().filter(x=>isDue(x[0])).length,done=S.cnt[today()]||0,st=streak();
  if(TUT.length)return 'つづけて聞きたいことがあれば、どうぞ。';
  if(st>=7)return `${nm}${st}日連続はすごい！この調子で、今日もいこう。`;
  if(done>=(S.goal||30))return `${nm}今日の目標はもう達成。えらい！気になることがあれば聞いてね。`;
  if(due>0)return `${nm}復習待ちが${due}問あるよ。まずそこからやろう。`;
  return `やあ${n?'、'+n:''}！漢字や漢検のことなら なんでも聞いてね。わからない問題を写真でみせてもいいよ。`;
}
function tutQuizHtml(m,i,av){
  const done=m.pick!=null;
  const ch=m.c.map((c,j)=>`<button class="tqc${done?(j===m.a?' ok':j===m.pick?' ng':''):''}" data-tq="${i}:${j}" ${done?'disabled':''}>${j+1}. ${esc(c)}</button>`).join('');
  return `<div class="tm a"><img src="${av}" alt=""><div class="tqz"><div class="tqh">先生の出題　<span class="mut">${esc(m.lab||'')}</span></div><p class="tqq">${esc(m.q)}</p>${ch}${done?`<div class="tqr ${m.pick===m.a?'v-ok':'v-ng'}"><b>${m.pick===m.a?'正解！':'おしい！答えは '+(m.a+1)+'（'+esc(m.c[m.a])+'）'}</b><p>${esc(m.e)}</p><div class="row" style="gap:8px"><button class="sm" data-ta="quiz">もう1問</button><button class="sm" data-tdoubt="${i}">先生に質問</button></div></div>`:''}</div></div>`;
}
function tutPickUnit(){
  const us=unitStats(),r=us.filter(o=>o.n>=3).sort((a,b)=>a.acc-b.acc);
  if(r.length)return r[Math.floor(Math.random()*Math.min(3,r.length))];
  const t=us.filter(o=>o.n>0).sort((a,b)=>b.n-a.n)[0]||us.filter(o=>o.k==='k4')[0]||us[0];
  return t;
}
async function tutAct(a){
  if(tutBusy||!aiOn)return;
  if(a==='img'){$('#timg').click();return}
  if(a==='weak'){const us=unitStats().filter(o=>o.n>=3).sort((x,y)=>x.acc-y.acc).slice(0,3);
    return tutSend(us.length?'私の苦手な分野を見て、なぜ間違えやすいのか、どう覚えればいいかを教えて。':'まだ問題を解いた数が少ないけど、これから何から始めるといい？')}
  tutBusy=true;SND.se&&SND.se('tap');
  try{
    if(a==='plan'){TUT.push({r:'u',t:'今日のプランを作って'});tSave();renderTutor();
      const t=await ai('plan',{c:tutCtx()});TUT.push({r:'p',t})}
    else if(a==='quiz'){const u=tutPickUnit();TUT.push({r:'u',t:`${SUB[u.k]}・${u.u}で問題を出して`});tSave();renderTutor();
      const avoid=TUT.filter(x=>x.r==='q').map(x=>x.q);
      const q=await ai('quiz',{k:SUB[u.k],u:u.u,avoid});TUT.push({r:'q',q:q.q,c:q.c,a:q.a,e:q.e,lab:`${SUB[u.k]}・${u.u}`,pick:null})}
  }catch(err){TUT.push({r:'a',t:err.message,err:1})}
  tutBusy=false;tSave();if(location.hash==='#tutor')renderTutor();
}
function tutResize(file){return new Promise((ok,ng)=>{const im=new Image(),u=URL.createObjectURL(file);
  im.onload=()=>{const k=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);let q=.75,d=c.toDataURL('image/jpeg',q);while(d.length>850000&&q>.3){q-=.15;d=c.toDataURL('image/jpeg',q)}d.length>890000?ng(new Error('写真が大きすぎる')):ok(d)};
  im.onerror=()=>ng(new Error('写真を読みこめなかった'));im.src=u})}
async function tutSend(text){
  text=String(text||'').trim().slice(0,800);if(tutBusy||!aiOn||(!text&&!tutImg))return;
  if(!text)text='この写真の漢字や問題を見て、教えてください。';
  const img=tutImg;tutImg=null;
  TUT.push({r:'u',t:text,img:img?1:0});tutDraft='';tutBusy=true;tSave();renderTutor();
  try{
    const m=TUT.filter(x=>!x.err&&(x.r==='u'||x.r==='a')).slice(-12).map(x=>({r:x.r,t:x.t}));
    const a=await ai('tutor',{m,c:tutCtx(),img});TUT.push({r:'a',t:a});
  }catch(err){TUT.push({r:'a',t:err.message,err:1})}
  tutBusy=false;tSave();if(location.hash==='#tutor')renderTutor();
}
$('#v-tutor').addEventListener('click',e=>{
  const s=e.target.closest('[data-ts]');if(s){tutSend(s.dataset.ts);return}
  const ta=e.target.closest('[data-ta]');if(ta){tutAct(ta.dataset.ta);return}
  const tq=e.target.closest('[data-tq]');if(tq){const[i,j]=tq.dataset.tq.split(':').map(Number),m=TUT[i];if(m&&m.r==='q'&&m.pick==null){m.pick=j;SND.se&&SND.se(j===m.a?'ok':'ng');tSave();renderTutor()}return}
  const td=e.target.closest('[data-tdoubt]');if(td){const m=TUT[+td.dataset.tdoubt];if(m){tutDraft=`この問題について質問があります。\n「${m.q}」\n選択肢：${m.c.join('／')}\n答えは「${m.c[m.a]}」`;renderTutor();const q=$('#tq');q&&q.focus()}return}
  if(e.target.closest('#timgx')){tutImg=null;renderTutor();return}
  if(e.target.closest('#tsend')){tutSend($('#tq').value);return}
  if(e.target.closest('#tclr')){if(confirm('会話を消しますか？')){TUT=[];tSave();renderTutor()}}
});
$('#v-tutor').addEventListener('change',async e=>{if(e.target.id!=='timg')return;const f=e.target.files&&e.target.files[0];if(!f)return;
  try{tutImg=await tutResize(f);renderTutor()}catch(err){TUT.push({r:'a',t:err.message,err:1});renderTutor()}});
$('#v-tutor').addEventListener('input',e=>{if(e.target.id==='tq')tutDraft=e.target.value});

/* ========= ワールドマップ・ダンジョン（敵ごとに固定の問題） ========= */
const AREAS=[
 {k:'k4',nm:'はじまりの筆の里',x:.50,y:.775},
 {k:'k3',nm:'部首の港町',x:.80,y:.625},
 {k:'p2',nm:'熟語の古城',x:.15,y:.50},
 {k:'k2',nm:'常用の水晶殿',x:.49,y:.40},
 {k:'p1',nm:'難読の城塞',x:.15,y:.245},
 {k:'k1',nm:'蒼穹の字宮',x:.52,y:.115},
 {k:'boss',nm:'漢の頂',x:.87,y:.195}
];
/* 敵の絵：行（r1〜r5）ごとに 弱い・中くらい・ボス の3体。1ワールド＝弱い敵8体＋中くらいの敵7体＋ボス1体 */
const ESET={
 r1:[['r1c1','炎の仔竜'],['r1c2','紅蓮の守護騎士'],['r1c3','業火の魔竜王']],
 r2:[['r2c1','ルーンゴーレム'],['r2c2','ラビリンスミノタウロス'],['r2c3','水晶城の白竜']],
 r3:[['r3c1','影の刺客'],['r3c2','紫紺の暗黒騎士'],['r3c3','闇の覇王']],
 r4:[['r4c1','黄金トカゲ'],['r4c2','黄金の槍騎士'],['r4c3','黄金竜']],
 r5:[['r5c1','フードゴースト'],['r5c2','紫水晶の結晶体'],['r5c3','結晶の魔導王']]};
const AREASET={k4:'r4',k3:'r2',p2:'r3',k2:'r5',p1:'r1',k1:'r4'};
const NW=8,NM=7,QW=8,QMD=10,QB=12;
let STG=null;
const sid2=(k,n)=>k+'-'+(100+n);
function stages(){
  if(STG)return STG;STG=[];
  for(const a of AREAS){if(a.k==='boss')continue;
    const T=NW+NM+1,E=ESET[AREASET[a.k]];
    // 問題が多いので、ワールドごとに決まった並べ替えをして、ステージごとに重ならないように配る（分野も混ざる）
    const pool=Q.filter(q=>q[1]===a.k).sort((x,y)=>x[0]<y[0]?-1:1),RR=rng(a.k.split('').reduce((h,c)=>h*31+c.charCodeAt(0),7)),L=pool.length;
    for(let i=L-1;i>0;i--){const j=Math.floor(RR()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    let off=0;
    for(let n=1;n<=T;n++){
      const t=n<=NW?0:n<=NW+NM?1:2,need=[QW,QMD,QB][t],c=Math.min(L,need+[2,3,4][t]);const ids=[];
      for(let j=0;j<c;j++)ids.push(pool[(off+j)%L]);off+=c;
      const boss=t===2;
      STG.push({id:sid2(a.k,n),area:a.k,n,boss,ids:ids.map(q=>q[0]),size:ids.length,need:Math.min(need,ids.length),h:boss?5:t?4:3,img:'en/'+E[t][0],name:E[t][1],rank:boss?'ボス':t?'強敵':'通常'});
    }
  }
  return STG;
}
const mpOf=id=>(S.mp&&S.mp[id])||{c:0,s:0,n:0};
const stageNext=st=>stages().find(x=>x.area===st.area&&x.n===st.n+1);
const startIdx=()=>{const k=S.pf&&S.pf.pl&&S.pf.pl.k;const i=AREAS.findIndex(a=>a.k===k);return i>0&&i<6?i:0};
const bossDone=k=>mpOf(sid2(k,NW+NM+1)).c>0;
const areaOpen=k=>{const i=AREAS.findIndex(a=>a.k===k);return i<=startIdx()||bossDone(AREAS[i-1].k)};
const stageOpen=st=>areaOpen(st.area)&&(st.n===1||mpOf(sid2(st.area,st.n-1)).c>0);
const areaProg=a=>{const ss=stages().filter(x=>x.area===a.k);return{ss,done:ss.filter(x=>mpOf(x.id).c>0).length}};
const curArea=()=>{const si=startIdx();return AREAS.slice(si).concat(AREAS.slice(0,si)).find(a=>a.k!=='boss'&&areaProg(a).done<areaProg(a).ss.length)||AREAS[5]};
let mapSel=null,mapDet=null,stSel=null,stView=false;
let lockT=0;
function lockMsg(nm,pv,txt){
  const el=$('#lockmsg');SND.se&&SND.se('ng');
  el.innerHTML=`<div class="lm-in"><div class="lm-ic">🔒</div><b>ここは まだ行けないよ</b><p>${txt||`「${esc(pv)}」のボスを倒すと、<br>この先の世界が姿をあらわす。`}</p><span class="sm mut">タップで とじる</span></div>`;
  el.hidden=false;el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
  clearTimeout(lockT);lockT=setTimeout(()=>{el.hidden=true},2600)}
$('#lockmsg').addEventListener('click',()=>{clearTimeout(lockT);$('#lockmsg').hidden=true});
function questTiles(){
  const dq=Q.filter(q=>isDue(q[0])).length,dc=[...CL,...N].filter(x=>isDue(x[0])).length;
  const T=[['go','⚔','おまかせ20問',0],['quiz','','一問一答',dq],['mock','','模擬試験',0],['write','','書き取り',0],['cards','','暗記カード',dc],['learn','','入門講義',0]];
  return `<div class="qtiles">${T.map(([k,ic,t,d])=>k==='go'?`<button id="qgo" class="qgi"><span class="ic">${ic}</span><b>${t}</b></button>`:`<a href="#${k}" class="qgi"><span class="ic">${svg(k)}</span><b>${t}</b>${d?`<span class="badge">${d}</span>`:''}</a>`).join('')}</div>`}
function renderMap(){
  const el=$('#v-map'),cur=curArea(),sel=AREAS.find(a=>a.k===mapSel)||cur,pf=S.pf||{hero:'m'};
  const nodes=AREAS.map(a=>{
    if(a.k==='boss'){const bl=!areaOpen('k1');return `<button class="wn boss${bl?' locked':''}" data-area="boss" style="left:${a.x*100}%;top:${a.y*100}%"><i>${bl?'？':'👑'}</i><span>${bl?'？？？':a.nm}</span></button>`}
    const p=areaProg(a),full=p.done===p.ss.length;
    const lk=!areaOpen(a.k);
    return `<button class="wn${a===sel?' sel':''}${a===cur?' cur':''}${full?' full':''}${lk?' locked':''}" data-area="${a.k}" style="left:${a.x*100}%;top:${a.y*100}%"><i>${lk?'？':full?'✔':p.done+'/'+p.ss.length}</i><span>${lk?'？？？':a.nm}</span></button>`}).join('');
  let seen;try{seen=JSON.parse(localStorage.getItem('kanji-wo')||'null')}catch(e){seen=null}
  const openNow=AREAS.filter(a=>a.k!=='boss'&&areaOpen(a.k)).map(a=>a.k);
  if(!Array.isArray(seen))seen=openNow; // はじめて見る端末では、いま開いている世界を「見た」ことにする
  const mistOf=ks=>{ // 霧のマスク：マップの上側を世界ごとの区画に分け、隠す世界の区画を雲で覆う
    if(!ks.length)return '';
    const C={k3:[.77,.57],p2:[.20,.52],k2:[.50,.41],p1:[.22,.25],k1:[.51,.11],boss:[.82,.19]},ZW=70,ZH=105,AR=[[0,.83],[.1,.75],[.28,.67],[.5,.60],[.75,.65],[.89,.69],[1,.80]];
    const arch=x=>{for(let i=1;i<AR.length;i++)if(x<=AR[i][0]){const q=AR[i-1],r=AR[i],t=(x-q[0])/(r[0]-q[0]);return q[1]+(r[1]-q[1])*t}return AR[AR.length-1][1]};
    let f=new Float32Array(ZW*ZH);
    for(let j=0;j<ZH;j++)for(let i=0;i<ZW;i++){
      let x=i/ZW,y=j/ZH;
      const wx=x+.035*Math.sin(y*19+x*6)+.02*Math.sin(y*47-x*9),wy=y+.03*Math.sin(x*23+y*7)+.015*Math.sin(x*51);
      if(wy>arch(wx))continue;
      let best=1e9,bk='';for(const k in C){const dx=(wx-C[k][0])*700,dy=(wy-C[k][1])*1050,d=dx*dx+dy*dy;if(d<best){best=d;bk=k}}
      if(ks.includes(bk))f[j*ZW+i]=1}
    for(let n=0;n<2;n++){const g=new Float32Array(f.length);
      for(let j=0;j<ZH;j++)for(let i=0;i<ZW;i++){let t=0,c=0;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){const ii=i+u,jj=j+v;if(ii<0||jj<0||ii>=ZW||jj>=ZH)continue;t+=f[jj*ZW+ii];c++}g[j*ZW+i]=t/c}
      f=g}
    const cv=document.createElement('canvas');cv.width=ZW;cv.height=ZH;const cx=cv.getContext('2d'),im=cx.createImageData(ZW,ZH);
    for(let q=0;q<f.length;q++){im.data[q*4+3]=Math.round(255*Math.min(1,Math.max(0,(f[q]-.18)/.5)))}
    cx.putImageData(im,0,0);return cv.toDataURL()};
  const bossVis=areaOpen('k1');
  const lockedKs=AREAS.filter(a=>a.k!=='boss'&&!areaOpen(a.k)).map(a=>a.k);if(!bossVis)lockedKs.push('boss');
  const revKs=AREAS.filter(a=>a.k!=='boss'&&areaOpen(a.k)&&!seen.includes(a.k)).map(a=>a.k);
  const mm=u=>u?`-webkit-mask-image:url(${u});mask-image:url(${u})`:'';
  const mu=mistOf(lockedKs),ru=mistOf(revKs);
  const dark=mu?`<img class="wmist" src="/quest/mist.webp" alt="" style="${mm(mu)}">`:'';
  const fog=ru?`<img class="wmist reveal" src="/quest/mist.webp" alt="" style="${mm(ru)}">`:'';
  try{localStorage.setItem('kanji-wo',JSON.stringify([...new Set([...seen,...openNow])]))}catch(e){}
  const hero=`<img class="whero" src="${heroOf(pf)}" alt="" style="left:${cur.x*100}%;top:${cur.y*100}%">`;
  if(mapDet&&mapDet!=='boss'&&areaOpen(mapDet)){
    const ar=AREAS.find(x=>x.k===mapDet),p=areaProg(ar);
    if(!stSel||!p.ss.some(x=>x.id===stSel))stSel=(p.ss.find(x=>!mpOf(x.id).c&&stageOpen(x))||p.ss[0]).id;
    const sx=p.ss.find(x=>x.id===stSel),sm=mpOf(sx.id),sop=stageOpen(sx);
    if(stView){
      el.innerHTML=`<div class="row" style="margin-top:12px"><button id="pback">‹ ${esc(ar.nm)}へ</button></div>
      <div class="card stscr"><span class="tag">${sx.rank}　${sx.n} / ${p.ss.length}</span><img src="/quest/${sx.img}.webp" alt=""><h2>${esc(sx.name)}</h2>
        <div class="stl"><div><small>撃破</small><b>正解${sx.need}問</b></div><div><small>ライフ</small><b>${'♥'.repeat(sx.h)}</b></div><div><small>記録</small><b>${sm.c?'★'.repeat(sm.s)+'☆'.repeat(3-sm.s):'—'}</b></div></div>
        <button class="btn" data-st="${sx.id}" style="width:100%;min-height:56px;font-size:19px">${sm.c?'再戦する':'挑戦する'}</button></div>`;
      return}
    const rows=[];for(let i=0;i<p.ss.length;i+=4){const r=p.ss.slice(i,i+4);rows.push(Math.floor(i/4)%2?r.reverse():r)}
    const nd=x=>{const m=mpOf(x.id),op=stageOpen(x),isNext=op&&!m.c;
      return `<button class="pn${m.c?' clr':''}${op?'':' lock'}${isNext?' next':''}${x.id===stSel?' sel':''}${x.boss?' bossn':''}" data-ps="${x.id}" aria-label="${x.n}. ${esc(x.name)}"><img src="/quest/${x.img}.webp" alt=""><i>${op?x.n:'🔒'}</i>${m.c?`<em>${'★'.repeat(m.s)}</em>`:''}</button>`};
    el.innerHTML=`<div class="row" style="justify-content:space-between;margin-top:12px"><button id="mback">‹ マップへ</button><span class="tag">${SUB[ar.k]} ・ ${p.done}/${p.ss.length}</span></div>
    <h2 style="margin:10px 0 4px">${esc(ar.nm)}</h2>
    <div class="ppath">${rows.map((r,ri)=>`<div class="pr${ri%2?' rev':''}">${r.map(nd).join('')}</div>`).join('')}</div>`;
    return;
  }
  mapDet=null;
  el.innerHTML=`<div class="wscroll" id="wscr"><div class="wmap"><img src="/quest/map.webp" alt="ワールドマップ">${dark}${fog}${nodes}${hero}</div></div>${questTiles()}`;
  [0,120,400].forEach(dl=>setTimeout(()=>{const sc=$('#wscr');if(!sc||!sc.clientHeight||sc.dataset.ap)return;if(dl)sc.dataset.ap=1;const w=sc.clientWidth||innerWidth-32,h=sc.clientHeight||innerHeight-355;sc.scrollTop=Math.max(0,cur.y*w*1.5-h*.6)},dl));
}
$('#v-map').addEventListener('click',e=>{
  if(e.target.closest('#qgo')){goQuiz(()=>buildAuto(Q.filter(q=>q[1]===curArea().k),20));return}
  const a=e.target.closest('[data-area]');
  if(a){if(a.dataset.area==='boss'){if(!areaOpen('k1')){lockMsg('？？？',areaOpen('k2')?AREAS[4].nm:'？？？');return}location.hash='#mock';return}if(!areaOpen(a.dataset.area)){const i=AREAS.findIndex(x=>x.k===a.dataset.area);lockMsg(AREAS[i].nm,areaOpen(AREAS[i-1].k)?AREAS[i-1].nm:'？？？');return}mapSel=mapDet=a.dataset.area;stSel=null;stView=false;renderMap();bgmSync();window.scrollTo(0,0);return}
  if(e.target.closest('#pback')){stView=false;renderMap();window.scrollTo(0,0);return}
  if(e.target.closest('#mback')){mapDet=null;stView=false;renderMap();window.scrollTo(0,0);return}
  const ps=e.target.closest('[data-ps]');if(ps){const x=stages().find(z=>z.id===ps.dataset.ps);if(!x||!stageOpen(x)){lockMsg('','','ひとつ前の敵を倒すと、<br>この敵に挑戦できる。');return}stSel=x.id;stView=true;renderMap();window.scrollTo(0,0);return}
  const b=e.target.closest('[data-st]');if(b){const st=stages().find(x=>x.id===b.dataset.st);if(st)startStage(st)}
});
function startStage(st){
  stView=false;
  const by=new Map(Q.map(q=>[q[0],q])),list=st.ids.map(i=>by.get(i)).filter(Boolean);
  startQuiz(list,null,{stage:st,hearts:st.h,mon:[st.img,st.name,st.rank]});
  if(location.hash!=='#quiz')location.hash='#quiz';else route();
  window.scrollTo(0,0);
}
function stageEnd(){
  const st=sess.stage,win=!sess.over,stars=sess.ng===0?3:sess.ng<=1?2:1,el=$('#qplay');
  let first=false;
  if(!sess.rec){sess.rec=1;S.mp=S.mp||{};const m=Object.assign({c:0,s:0,n:0},S.mp[st.id]);first=win&&!m.c;if(first&&S.pf){coinMig();S.pf.bonus=(S.pf.bonus||0)+STAGE_COIN;S.pf.t=Date.now()}m.n++;if(win){m.c++;m.s=Math.max(m.s,stars)}m.t=Date.now();S.mp[st.id]=m;if(win)wk().cl++;sess.first=first;persist();SND.se(win?(st.boss?'boss':'clear'):'lose');if(first)setTimeout(()=>SND.se('coin'),1000)}
  first=sess.first;const nx=stageNext(st);
  if(!sess.sePlayed){sess.sePlayed=1;sess.ended=1;SND.se(win?(st.boss?'bossdown':'clear'):'lose');bgmSync()}
  el.innerHTML=`<div class="qonly qclear fx${fxSkin()} ${win?'win':'lose'}${win&&st.boss?' bossdown':''}">${win?'<i class="burst"></i>':''}<div class="big">${win?(st.boss?'BOSS 撃破！':'STAGE CLEAR'):'DEFEAT'}</div>
   <div class="sm">${win?`${esc(st.name)}を倒した！`:'ライフがなくなった…'}</div><img src="/quest/${st.img}.webp" alt="" class="${win?'down':''}">
   ${win?`<div class="stars">${'★'.repeat(stars)}<span>${'★'.repeat(3-stars)}</span></div><div class="sm mut">ノーミスで★3</div>${first?`<div class="sm" style="color:var(--acc)">🪙 +${STAGE_COIN}</div>`:''}${first&&nx?'<div class="sm" style="color:var(--acc)">次の敵が解放された！</div>':''}`
     :`<div class="sm mut">正解 ${sess.ok}／${sess.list.length}問。同じ問題が同じ順番で出る。間違えた問題は明日の復習にも出る。</div>`}</div>
   <h2 class="qhide">${win?'クリア':'やり直し'}</h2>
   <div class="row" style="margin-top:14px;flex-wrap:wrap">${win?(nx?'<button class="btn" id="snext">次の敵へ</button><button id="sretry">もう一度</button>':'<button class="btn" id="smap">マップへ</button><button id="sretry">もう一度</button>'):'<button class="btn" id="sretry">最初から再挑戦</button>'}${win&&nx?'':''}<button id="smap">マップへ戻る</button></div>`;
}

/* ========= ホームのクエスト画面 ========= */
const FLOORS=['k4','k3','p2','k2','p1','k1'];
function questLv(){let exp=Object.values(S.ok).reduce((a,b)=>a+b,0)*10+Object.values(S.mins).reduce((a,b)=>a+b,0);
  let lv=1,need=100;while(exp>=need){exp-=need;lv++;need=100+lv*40}return{lv,exp,need}}
const isGen=q=>/g\d{4}$/.test(q[0]);
function floorInfo(){return FLOORS.map(k=>{const it=Q.filter(q=>q[1]===k&&!isGen(q)),c=counts(it),got=c.ok+c.perfect;return{k,tot:it.length,got,p:it.length?got/it.length:0}})}
const sat0=()=>S.pf&&satNow()===0?1:0;
/* ========= ウィークリーミッション・称号 ========= */
let qtab='d',qopen=false;
const wkStart=()=>{const dow=(new Date().getDay()+6)%7;return addDays(today(),-dow)}; // 月曜はじまり
function wk(){const p=S.pf;if(!p)return{w:'',cl:0,fd:0,co:0,got:[],all:0};if(!p.wk||p.wk.w!==wkStart()){p.wk={w:wkStart(),cl:0,fd:0,co:0,got:[],all:0};saveLocal()}return p.wk}
const wkDays=()=>{const w=wkStart();let n=0;for(let i=0;i<7;i++){const d=addDays(w,i);if(S.cnt[d]>0||S.mins[d]>0)n++}return n};
const wkSum=f=>{const w=wkStart();let n=0;for(let i=0;i<7;i++)n+=f(addDays(w,i))||0;return n};
const WKM=[
 {id:'d5',n:'5日学習する',max:5,val:()=>wkDays(),c:40},
 {id:'q150',n:'150問解く',max:150,val:()=>wkSum(d=>S.cnt[d]),c:40},
 {id:'st3',n:'ステージを3回クリアする',max:3,val:()=>wk().cl,c:60},
 {id:'fd7',n:'相棒にごはんを7回あげる',max:7,val:()=>wk().fd,f:2},
 {id:'co1',n:'共闘ボスを1回倒す',max:1,val:()=>wk().co,c:80}];
const WK_ALL=100;
const rwTxt=m=>[m.c?'🪙'+m.c:'',m.f?'ごはん'+m.f:''].filter(Boolean).join(' ');
const wkClaimable=()=>{const w=wk();return WKM.some(m=>m.val()>=m.max&&!w.got.includes(m.id))||(w.got.length===WKM.length&&!w.all)};
const wkLeft=()=>{const d=6-((new Date().getDay()+6)%7);return d?`あと${d}日でリセット`:'今日でリセット'};
function wkHTML(){const w=wk();
  return WKM.map(m=>{const v=Math.min(m.max,m.val()),done=v>=m.max,got=w.got.includes(m.id);
    return `<div class="qq${got?' ok':''}" style="grid-template-columns:24px minmax(0,1fr) auto"><span class="ck">${got?'✔':''}</span><span>${m.n}<span class="sm mut">（${v}/${m.max}）</span><div class="bar" style="height:6px;margin-top:4px"><i style="width:${v/m.max*100}%"></i></div></span>${got?'<span class="sm mut">受取済</span>':done?`<button class="btn" data-wc="${m.id}" style="min-height:38px;font-size:13px">${rwTxt(m)}</button>`:`<span class="rw sm">${rwTxt(m)}</span>`}</div>`}).join('')
   +`<div class="qq${w.all?' ok':''}" style="grid-template-columns:24px minmax(0,1fr) auto"><span class="ck">${w.all?'✔':''}</span><span>ぜんぶ達成ボーナス</span>${w.all?'<span class="sm mut">受取済</span>':w.got.length===WKM.length?`<button class="btn" data-wc="all" style="min-height:38px;font-size:13px">🪙${WK_ALL}</button>`:`<span class="rw sm">🪙${WK_ALL}</span>`}</div>`}
function wkClaim(id){const p=S.pf,w=wk();if(!p)return;
  if(id==='all'){if(w.got.length!==WKM.length||w.all)return;w.all=1;p.wa=(p.wa||0)+1;p.bonus=(p.bonus||0)+WK_ALL}
  else{const m=WKM.find(x=>x.id===id);if(!m||m.val()<m.max||w.got.includes(id))return;w.got.push(id);if(m.c)p.bonus=(p.bonus||0)+m.c;if(m.f)p.food=(p.food||0)+m.f}
  p.t=Date.now();persist();SND.se('coin');renderQuest()}
const TITLES=(()=>{const T=[];
 const tot=()=>Object.values(S.cnt).reduce((a,b)=>a+b,0),bs=()=>Math.max((S.pf&&S.pf.best)||0,streak());
 T.push(['first','はじめの一歩','問題を1問解く',()=>tot()>=1],['q100','百問の旅人','合計100問を解く',()=>tot()>=100],['q500','五百問の勇者','合計500問を解く',()=>tot()>=500],['q1000','千問の賢者','合計1000問を解く',()=>tot()>=1000],
  ['s3','三日坊主を卒業','3日連続で学習する',()=>bs()>=3],['s7','一週間の継続者','7日連続で学習する',()=>bs()>=7],['s30','月の守り人','30日連続で学習する',()=>bs()>=30],
  ['c1','初めての勝利','ステージを1つクリアする',()=>Object.values(S.mp||{}).some(v=>v.c>0)]);
 AREAS.filter(a=>a.k!=='boss').forEach(a=>T.push(['a_'+a.k,a.nm+'の英雄',`${SUB[a.k]}のステージを全部クリアする`,()=>{const p=areaProg(a);return p.ss.length>0&&p.done===p.ss.length}]));
 T.push(['pet','相棒と歩む者','10日間の診断で相棒が決まる',()=>!isMys(S.pf)],['pet2','相棒を育てきった者','相棒を最終進化させる',()=>!isMys(S.pf)&&petStage((S.pf&&S.pf.love)||0)>=2],
  ['lv20','熟練の冒険者','Lv.20に到達する',()=>questLv().lv>=20],['lv40','伝説の冒険者','Lv.40に到達する',()=>questLv().lv>=40],
  ['co','共闘の勇士','共闘ボスを倒してごほうびをもらう',()=>((S.pf&&S.pf.cw)||0)>=1],['wk','週間の覇者','ウィークリーミッションをぜんぶ達成する',()=>((S.pf&&S.pf.wa)||0)>=1],
  ['mock','模試の合格者','模擬試験で合格の目安をとる',()=>(S.mock||[]).some(x=>x.tot&&x.ok/x.tot*100>=70)]);
 return T.map(([id,n,d,f])=>({id,n,d,f}))})();
let toastT=null;
function toast(t){let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';document.body.appendChild(el)}el.innerHTML=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),3800)}
function checkTitles(){const p=S.pf;if(!p||!$('#onb').hidden)return;
  const have=TITLES.filter(t=>{try{return t.f()}catch(e){return false}}).map(t=>t.id),old=p.tl;
  if(!old){p.tl=have;saveLocal();return}
  const nw=have.filter(x=>!old.includes(x));if(!nw.length)return;
  p.tl=[...new Set([...old,...have])];p.t=Date.now();persist();
  SND.se('evo');toast('🏅 称号を獲得！<br><b>'+nw.map(id=>esc(TITLES.find(t=>t.id===id).n)).join('、')+'</b>')}
let tlockOpen=false;
function renderTitles(){
  const el=$('#v-title'),p=S.pf;if(!p){el.innerHTML='';return}
  const have=new Set(p.tl||[]),cur=p.ti||'';
  const row=t=>{const ok=have.has(t.id);return `<div class="card fr" style="${ok?'':'opacity:.55'}"><span style="font-size:24px">${ok?'🏅':'🔒'}</span><div class="fi"><b>${ok?esc(t.n):'？？？'}</b><span class="sm mut">${esc(t.d)}</span></div>${ok?(t.id===cur?'<button disabled>着けている</button>':`<button data-ti="${t.id}">着ける</button>`):''}</div>`};
  const got=TITLES.filter(t=>have.has(t.id)),lock=TITLES.filter(t=>!have.has(t.id));
  el.innerHTML=`<h2 style="margin-top:18px">称号</h2><div class="card soft"><div class="sm mut">いま着けている称号（${have.size} / ${TITLES.length}）</div><div style="font-size:20px;margin:6px 0 0">🏅 ${cur&&have.has(cur)?esc(TITLES.find(t=>t.id===cur).n):'なし'}</div></div>
  ${got.map(row).join('')}
  ${lock.length?`<details class="fold" id="tlock"${tlockOpen?' open':''}><summary>まだの称号（${lock.length}）</summary>${lock.map(row).join('')}</details>`:''}`;
}
$('#v-title').addEventListener('toggle',e=>{if(e.target.id==='tlock')tlockOpen=e.target.open},true);
$('#v-title').addEventListener('click',e=>{const b=e.target.closest('[data-ti]');if(!b||!S.pf)return;S.pf.ti=b.dataset.ti;S.pf.t=Date.now();persist();SND.se('buy');renderTitles()});
const myTitle=()=>{const p=S.pf;if(!p||!p.ti||!(p.tl||[]).includes(p.ti))return'';const t=TITLES.find(x=>x.id===p.ti);return t?t.n:''};
function nextStage(){const si=startIdx();for(const a of AREAS.slice(si).concat(AREAS.slice(0,si))){if(a.k==='boss')continue;const st=stages().filter(x=>x.area===a.k).find(x=>!mpOf(x.id).c&&stageOpen(x));if(st)return{a,st}}return null}
function renderQuest(){
  {const n=nextStage(),b=$('#qcont');if(b)b.innerHTML=n?`<span class="cl">▶ つづきから冒険する</span><small>${esc(n.a.nm)}　${n.st.n}. ${esc(n.st.name)}</small>`:`<span class="cl">👑 ボスに挑戦する</span><small>すべてのステージをクリア！ 模擬試験で最後の戦いへ</small>`}
  const days=daysLeft(),st=streak(),L=questLv();
  $('#qstat').innerHTML=`<span class="fire">🔥 連続 ${st}日</span><a href="#shop" class="qcoin" aria-label="ショップへ">🪙${coinsLeft()}</a><span class="mut">Lv.${L.lv}${days===null?'':' ・ あと'+days+'日'}</span>`;
  const F=floorInfo();let cur=F.findIndex(f=>f.p<.6);const boss=cur<0;if(boss)cur=F.length;
  const f=F[Math.min(cur,F.length-1)];
  $('#qtower').innerHTML=`<div class="row" style="justify-content:space-between"><b>🏰 合格の塔　${boss?'最上階':(cur+1)+'F'}</b><span class="sm mut">${boss?'模擬試験で挑戦！':SUB[f.k]+'　'+f.got+' / '+f.tot+'問'}</span></div>
    <div class="floors">${F.map((x,i)=>`<button class="fl ${i<cur?'clr':i===cur?'now':'lock'}" data-fl="${x.k}" aria-label="${i+1}階 ${SUB[x.k]}"><span>${i<cur?'✔':i===cur?'⚔':'🔒'}</span><small>${i+1}F</small></button>`).join('')}<button class="fl boss ${boss?'now':'lock'}" data-fl="boss" aria-label="最上階 ボス"><span>👿</span><small>BOSS</small></button></div>`;
  const pf=S.pf||{hero:'m',pet:'k',best:0},pmys=isMys(S.pf),pst=pmys?0:petStage(pf.love||0);
  $('#qparty').innerHTML=`<a href="#pet" class="party" aria-label="相棒の育成へ"><div class="chars"><span class="flame">🔥</span><img src="${heroOf(pf)}" alt="主人公" style="height:${heroH(120,pf)}px"><img src="${petImg(pmys?'k':pf.pet,pst)}" alt="相棒" class="fox${pmys?' mys':''}"><span class="flame">🔥</span></div>
    <div class="gauges"><span>EXP</span><div class="g"><i style="width:${L.exp/L.need*100}%;background:#5b9cf0"></i></div><span>${L.exp}/${L.need}</span></div></a>`;
  const done=S.cnt[today()]||0,goal=S.goal||30,due=ALLITEMS().filter(x=>isDue(x[0])).length,mins=S.mins[today()]||0;
  const QS=[[`一問一答を${goal}問解く（${Math.min(done,goal)}/${goal}）`,done>=goal,true],[`復習待ちの敵をすべて倒す（残り${due}）`,due===0],[`30分の修行を記録する（${mins}分）`,mins>=30]];
  const nOk=QS.filter(x=>x[1]).length;
  const body=qtab==='w'?`<div class="row" style="justify-content:flex-end"><button class="lnk" data-qt="d">今日のクエスト ›</button></div>${wkHTML()}`
   :`${QS.map(([t,ok])=>`<div class="qq${ok?' ok':''}"><span class="ck">${ok?'✔':''}</span><span>${t}</span></div>`).join('')}<div class="row" style="justify-content:flex-end"><button class="lnk" data-qt="w">今週のミッション${wkClaimable()?' ●':''} ›</button></div>`;
  $('#qquests').innerHTML=`<button class="qhead" data-qo="1" aria-expanded="${qopen}"><b>📜 今日のクエスト　${nOk}/${QS.length}${wkClaimable()?' ●':''}</b><span>${qopen?'−':'＋'}</span></button>${qopen?body:''}`;
}
$('#v-home').addEventListener('click',e=>{
  const qo=e.target.closest('[data-qo]');if(qo){qopen=!qopen;renderQuest();return}
  const qt=e.target.closest('[data-qt]');if(qt){qtab=qt.dataset.qt;renderQuest();return}
  const wc=e.target.closest('[data-wc]');if(wc){wkClaim(wc.dataset.wc);return}
  if(e.target.closest('#qcont')){const n=nextStage();if(n)startStage(n.st);else location.hash='#mock';return}
  if(e.target.closest('#qgo')){goQuiz(()=>buildAuto(Q.filter(q=>q[1]===curArea().k),20));return}
  const b=e.target.closest('[data-fl]');if(!b)return;
  if(b.dataset.fl==='boss'){location.hash='#mock';return}
  const k=b.dataset.fl;goQuiz(()=>pickBy(Q.filter(q=>q[1]===k),20));
});
const MON=[['golem','ルーンゴーレム','通常'],['minotaur','ラビリンスミノタウロス','強敵']];
const hpMax=x=>x.stage?Math.max(1,x.list.length-((x.hearts||3)-1)):x.list.length;
const fxSkin=()=>{const k=(S.pf&&S.pf.skin)||0;return k>=0&&k<=4?k:0};
function fxHTML(kind){ // kind: hit / die / boss
  const n=kind==='boss'?22:kind==='die'?14:5,k=fxSkin();let h='';
  if(kind==='hit')h+='<b class="fxs"></b>';else h+='<b class="fxr"></b>'+(k===4?'<b class="fxp"></b>':'');
  for(let i=0;i<n;i++){const a=Math.round(360/n*i+(Math.random()*16-8)),d=(kind==='boss'?64:kind==='die'?50:30)+Math.round(Math.random()*22),dl=Math.round(Math.random()*120);
    h+=`<i style="--a:${a}deg;--d:${d}px;--dl:${dl}ms;--s:${(.7+Math.random()*.7).toFixed(2)}"></i>`}
  return `<span class="fxo fx${k} ${kind}">${h}</span>`}
function battleHTML(){
  if(!sess.mon)sess.mon=sess.list.length>=20?MON[1]:MON[0];
  const[img,nm,rk]=sess.mon,HM=hpMax(sess),hp=Math.max(0,HM-sess.ok),H=sess.hearts||3,lf=Math.max(0,H-sess.ng),isBoss=!!(sess.stage&&sess.stage.boss);
  const fx=sess.ans===true?fxHTML(hp?'hit':isBoss?'boss':'die'):'';
  return `<div class="qonly qbattle${/c3$/.test(img)?' w3':/c2$/.test(img)?' w2':''}"><img src="/quest/${img}.webp" alt="${nm}" class="${hp?(sess.ans===true?'hit':''):'down die'}">${fx}<div class="bi"><div class="row" style="justify-content:space-between"><b>${nm}</b><span class="tag">${rk}</span></div>
  <div class="hp"><i style="width:${hp/HM*100}%"></i></div><div class="row sm" style="justify-content:space-between"><span>HP ${hp} / ${HM}</span><span class="hearts">冒険者 ${'♥'.repeat(lf)}${'♡'.repeat(H-lf)}</span></div></div></div>`;
}
function clearHTML(){
  const r=sess.ok/sess.list.length,win=r>=.6,stars=r>=.9?3:r>=.75?2:1;
  return `<div class="qonly qclear ${win?'win':'lose'}"><div class="big">${win?'STAGE CLEAR':'撤退…'}</div><div class="sm">${win?`${sess.mon[1]}を倒した！`:`${sess.mon[1]}は まだ立っている…`}</div>
  <img src="/quest/${sess.mon[0]}.webp" alt="" class="${win?'down':''}">${win?`<div class="stars">${'★'.repeat(stars)}<span>${'★'.repeat(3-stars)}</span></div><div class="sm mut">正答率90%以上で★3</div>`:'<div class="sm mut">正答率6割で撃破。間違えた問題は明日の復習に出てくる。</div>'}
  <div class="rw2"><span>✨ 経験値 EXP</span><b>+${sess.ok*10}</b></div></div>`;
}

/* ========= 講義 ========= */
$('#lessons').innerHTML=L.map((l,i)=>`<details class="card lesson"${i===0?' open':''}><summary>${i+1}. ${esc(l[0])}</summary>${l[1]}</details>`).join('');

/* ========= 一問一答 ========= */
let qsub='all',sess=null;
const qpool=()=>Q.filter(q=>qsub==='all'||q[1]===qsub);
const prio=q=>{const s=status(q[0]);return isDue(q[0])||s==='redo'?0:s==='new'?1:2};
const pickBy=(P,n)=>shuffle([0,1,2].flatMap(k=>shuffle(P.filter(q=>prio(q)===k))).slice(0,n));
function buildAuto(P,n){
  const due=shuffle(P.filter(q=>isDue(q[0]))).slice(0,Math.ceil(n*.6));
  let list=due.concat(shuffle(P.filter(q=>!S.it[q[0]])).slice(0,n-due.length));
  if(list.length<n){const u=new Set(list.map(q=>q[0]));list=list.concat(shuffle(P.filter(q=>!u.has(q[0])&&status(q[0])!=='perfect')).slice(0,n-list.length))}
  return shuffle(list);
}
function startQuiz(list,again,x){sess=Object.assign({list,i:0,ok:0,ng:0,ans:null,again},x||{});$('#qmenu').hidden=true;$('#qplay').hidden=false;renderQ();bgmSync()}
let qunOpen=false;
function renderQMenu(){
  $('#qchips').innerHTML=[['all','すべて'],...Object.entries(SUB)].map(([k,v])=>`<button data-s="${k}" aria-pressed="${qsub===k}">${v}</button>`).join('');
  const P=qpool(),due=P.filter(q=>isDue(q[0])),fresh=P.filter(q=>!S.it[q[0]]),weak=P.filter(q=>['redo','unsure'].includes(status(q[0])));
  const units=qsub==='all'?[]:[...new Set(P.map(q=>q[2]))];
  $('#qunits').innerHTML=units.length?`<details class="fold" ${qunOpen?'open':''} id="qud"><summary>単元から選ぶ（${units.length}）</summary>`+units.map(u=>{const it=P.filter(q=>q[2]===u),c=counts(it);
    return `<div class="unit"><div><div class="nm">${esc(u)} <span class="mut sm">${it.length}問</span></div>${stk(c)}</div><button data-u="${esc(u)}">解く</button></div>`}).join('')+'</details>':'';
  const M=[['auto','おまかせ',Math.min(20,P.length),''],['due','今日の復習',due.length,'復習の日が来た問題'],['new','新しい問題',Math.min(10,fresh.length),'まだ解いていない問題を10問'],['weak','苦手な問題',weak.length,'間違えた問題と、定着しきっていない問題'],['rand','ランダム',Math.min(10,P.length),'範囲内から無作為に']];
  $('#qmodes').innerHTML=`<div class="mgrid" style="margin-top:12px">`+M.map((m,i)=>`<button class="card mcard${i===0?' main':''}" data-m="${m[0]}" ${m[2]?'':'disabled'}><b class="mt">${m[1]}</b><b class="mn">${m[2]}<small>問</small></b></button>`).join('')+`</div>`;
}
$('#qunits').addEventListener('toggle',e=>{if(e.target.id==='qud')qunOpen=e.target.open},true);
$('#qchips').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){qsub=b.dataset.s;renderQMenu()}});
$('#qmenu').addEventListener('click',e=>{
  const u=e.target.closest('[data-u]');
  if(u){const mk=()=>pickBy(qpool().filter(q=>q[2]===u.dataset.u),20);const l=mk();if(l.length)startQuiz(l,mk);return}
  const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m,P=qpool();
  const mk=m==='auto'?()=>buildAuto(qpool(),20):m==='due'?()=>shuffle(qpool().filter(q=>isDue(q[0]))):m==='new'?()=>shuffle(qpool().filter(q=>!S.it[q[0]])).slice(0,10):m==='weak'?()=>shuffle(qpool().filter(q=>['redo','unsure'].includes(status(q[0])))).slice(0,20):()=>shuffle(qpool()).slice(0,10);
  const l=mk();if(l.length)startQuiz(l,m==='due'?null:mk);
});
function renderQ(){
  const el=$('#qplay');
  if(sess.stage&&(sess.over||sess.killed||sess.i>=sess.list.length)){stageEnd();return}
  if(sess.i>=sess.list.length){
    el.innerHTML=`${clearHTML()}<h2 class="qhide">おつかれさま</h2><div class="stats"><div><b>${sess.list.length}</b><span class="sm mut">解いた</span></div><div><b style="color:var(--ok)">${sess.ok}</b><span class="sm mut">正解</span></div><div><b style="color:var(--ng)">${sess.ng}</b><span class="sm mut">不正解</span></div></div>
    <p class="mut">間違えた問題は明日の「今日の復習」に出てくる。</p>
    <div class="row">${sess.again?'<button class="btn" id="qagain">もう1セット</button>':''}<button id="qback">メニューに戻る</button></div>`;return}
  const q=sess.list[sess.i];sess.t0=Date.now();
  el.innerHTML=`${battleHTML()}<div class="sess" style="margin-top:18px"><span class="sm mut">${sess.i+1} / ${sess.list.length}</span><div class="bar"><i style="width:${sess.i/sess.list.length*100}%"></i></div></div>
  <div class="card qcard"><div class="sm mut">${SUB[q[1]]}・${esc(q[2])}</div><p class="q">${esc(q[3])}</p></div>
  <div class="chs">${q[7].map((c,j)=>`<button class="opt" data-a="${j}"><b>${j+1}</b><span>${esc(c)}</span></button>`).join('')}</div><div id="qres"></div>
  <div class="row" style="margin-top:16px"><button id="qback">中断する</button></div>`;
}
$('#qplay').addEventListener('click',async e=>{
  if(e.target.closest('#qback')){const wasSt=sess&&sess.stage;sess=null;setTimeout(bgmSync,0);if(wasSt){$('#qplay').hidden=true;$('#qmenu').hidden=false;location.hash='#map';return}$('#qplay').hidden=true;$('#qmenu').hidden=false;renderQMenu();renderHome();return}
  if(e.target.closest('#qagain')){const l=sess.again();if(l.length)startQuiz(l,sess.again);return}
  const a=e.target.closest('[data-a]'),q=sess&&sess.list[sess.i];
  if(a&&sess.ans===null){const ok=+a.dataset.a===q[4],sec=(Date.now()-(sess.t0||Date.now()))/1000;sess.ans=ok;ok?sess.ok++:sess.ng++;grade(q[0],ok,sec);SND.se(ok?'ok':'ng');{const bt=document.querySelector('.qbattle');if(bt)bt.outerHTML=battleHTML()}
    if(ok){const dead=sess.ok>=hpMax(sess);setTimeout(()=>SND.se(dead?((sess.stage&&sess.stage.boss)?'bossdown':'down'):'hit'),dead?220:130)}
    document.querySelectorAll('.chs button').forEach(b=>{b.disabled=true;if(+b.dataset.a===q[4]){b.style.borderColor='var(--ok)';b.classList.add('okp')}else if(b===a){b.style.borderColor='var(--ng)';b.classList.add('ngp')}});
    $('#qres').innerHTML=`<div class="card soft expl"><div class="verdict ${ok?'v-ok':'v-ng'}">${ok?'正解':'不正解'}　答えは ${q[4]+1}（${esc(q[7][q[4]])}）</div><p style="margin:4px 0">${esc(q[5])}</p><span class="ref">${esc(q[6])}</span></div>
    <div class="row" style="margin-top:14px"><button class="btn" id="qnext">次へ</button>${aiOn?'<button id="qai">AIにくわしく聞く</button><button id="qtut">家庭教師に質問</button>':''}</div><div id="qaiout"></div>`;
    $('#qnext').focus();return}
  if(e.target.closest('#qnext')){sess.i++;sess.ans=null;if(sess.stage&&sess.ng>=sess.hearts)sess.over=true;if(sess.stage&&sess.ok>=hpMax(sess))sess.killed=1;renderQ();return}
  if(e.target.closest('#sretry')){startStage(sess.stage);return}
  if(e.target.closest('#snext')){const nx=stageNext(sess.stage);if(nx)startStage(nx);return}
  if(e.target.closest('#smap')){sess=null;setTimeout(bgmSync,0);$('#qplay').hidden=true;$('#qmenu').hidden=false;location.hash='#map';return}
  if(e.target.closest('#qtut')){tutDraft=`この問題がよくわかりません。\n「${q[3]}」\n選択肢：${q[7].join('／')}\n答えは「${q[7][q[4]]}」`;location.hash='#tutor';return}
  if(e.target.closest('#qai')){const out=$('#qaiout'),btn=$('#qai');btn.disabled=true;out.className='ai';out.textContent='考え中…';
    try{out.textContent=await ai('explain',{q:q[3]+'\n選択肢：'+q[7].join('／'),a:q[7][q[4]],n:q[5],r:q[6]})}catch(err){out.textContent=err.message}
    btn.disabled=false}
});

/* ========= 暗記（四字熟語・熟字訓） ========= */
let ctype='cloze',csess=null;
const CI=()=>ctype==='cloze'?CL:N;
const nBlank=t=>(t.match(/\{\{/g)||[]).length;
function renderCMenu(){
  $('#ctypes').innerHTML=[['cloze','四字熟語'],['num','熟字訓']].map(([k,v])=>`<button data-t="${k}" aria-pressed="${ctype===k}">${v}</button>`).join('');
  $('#chelp').hidden=true;$('#chelp').textContent=ctype==='cloze'?'四字熟語の空欄をタップして答えを確認。思い出せたかを自分で判定する。':'読みにくい熟字訓・当て字。間隔反復で出し直す。';
  const P=CI(),due=P.filter(x=>isDue(x[0])),fresh=P.filter(x=>!S.it[x[0]]),weak=P.filter(x=>['redo','unsure'].includes(status(x[0])));
  const M=[['due','今日の復習',due.length],['new','新しいカード',Math.min(10,fresh.length)],['weak','苦手な問題',Math.min(20,weak.length)],['all','全部まとめて（20枚）',Math.min(20,P.length)]];
  $('#cmodes').innerHTML=M.map(m=>`<button class="card" style="display:block;width:100%;text-align:left" data-c="${m[0]}" ${m[2]?'':'disabled'}><div class="row" style="justify-content:space-between"><b style="font-size:17px">${m[1]}</b><b style="color:var(--acc);font-size:20px">${m[2]}枚</b></div></button>`).join('');
  $('#clist').innerHTML=ctype==='cloze'
    ?CL.map(c=>`<div class="card soft"><div class="sm mut">${SUB[c[1]]}・${esc(c[2])}</div><div>${esc(c[3]).replace(/\{\{(.+?)\}\}/g,'<mark>$1</mark>')}</div><div class="sm mut" style="margin-top:4px">${esc(c[4])}</div></div>`).join('')
    :N.map(n=>`<div class="card soft"><div class="sm mut">${SUB[n[1]]}</div><b>${esc(n[2])}</b><div style="color:var(--acc);font-weight:700;white-space:pre-line">${esc(n[3])}</div></div>`).join('');
}
$('#ctypes').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){ctype=b.dataset.t;renderCMenu()}});
$('#cmodes').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const m=b.dataset.c,P=CI();
  const list=m==='due'?shuffle(P.filter(x=>isDue(x[0]))):m==='new'?P.filter(x=>!S.it[x[0]]).slice(0,10):m==='weak'?shuffle(P.filter(x=>['redo','unsure'].includes(status(x[0])))).slice(0,20):shuffle(P).slice(0,20);
  csess={type:ctype,list,i:0,open:false,rev:null};$('#cmenu').hidden=true;$('#cplay').hidden=false;renderC()});
function renderC(){const el=$('#cplay');
  if(csess.i>=csess.list.length){el.innerHTML=`<h2>おつかれさま</h2><p class="mut">「まだ」にしたカードは明日また出てくる。</p><button class="btn" id="cback">メニューに戻る</button>`;return}
  const n=csess.list[csess.i],head=`<div class="sess" style="margin-top:18px"><span class="sm mut">${csess.i+1} / ${csess.list.length}</span><div class="bar"><i style="width:${csess.i/csess.list.length*100}%"></i></div></div>`;
  const back=`<div class="row" style="margin-top:16px"><button id="cback">中断する</button></div>`;
  const rate=`<div class="ox" style="margin-top:12px"><button data-k="0" style="font-size:18px">まだ</button><button data-k="1" class="btn" style="font-size:18px">覚えた</button></div>`;
  if(csess.type==='cloze'){
    if(!csess.rev)csess.rev=Array(nBlank(n[3])).fill(false);
    let k=0;const body=esc(n[3]).replace(/\{\{(.+?)\}\}/g,(m,a)=>{const j=k++,on=csess.rev[j];return `<button class="blank${on?' on':''}" data-b="${j}" aria-label="${on?'答え':'空欄'}">${on?a:'＿'.repeat(Math.min(6,Math.max(2,[...a].length)))}</button>`});
    const all=csess.rev.every(Boolean);
    el.innerHTML=`${head}<div class="card"><div class="sm mut">${SUB[n[1]]}・${esc(n[2])}</div><div class="cloze">${body}</div>${all?`<span class="ref">${esc(n[4])}</span>`:''}</div>${all?rate:'<button class="btn" id="creveal" style="width:100%;min-height:56px;font-size:17px">全部見る</button>'}${back}`;
  }else{
    el.innerHTML=`${head}<div class="card flip"><div class="sm mut">${SUB[n[1]]}</div><div>${esc(n[2])}</div>${csess.open?`<div class="back">${esc(n[3])}</div>`:''}</div>${csess.open?rate:'<button class="btn" id="copen" style="width:100%;min-height:64px;font-size:18px">答えを見る</button>'}${back}`;
  }
}
$('#cplay').addEventListener('click',e=>{
  if(e.target.closest('#cback')){csess=null;$('#cplay').hidden=true;$('#cmenu').hidden=false;renderCMenu();renderHome();return}
  if(e.target.closest('#copen')){csess.open=true;renderC();return}
  if(e.target.closest('#creveal')){csess.rev=csess.rev.map(()=>true);renderC();return}
  const b=e.target.closest('[data-b]');if(b){const j=+b.dataset.b;csess.rev[j]=!csess.rev[j];renderC();return}
  const k=e.target.closest('[data-k]');if(k){grade(csess.list[csess.i][0],k.dataset.k==='1');csess.i++;csess.open=false;csess.rev=null;renderC()}
});

/* ========= 書き取り ========= */
function renderWMenu(){$('#wlist').innerHTML=W.map(w=>{const it=S.it[w[0]];return `<button class="card" style="display:block;width:100%;text-align:left" data-w="${w[0]}"><div class="row" style="justify-content:space-between"><span class="sm mut">${SUB[w[1]]}</span><span class="sm mut">${it?'練習 '+(it.r+it.w)+'回':'未練習'}</span></div><div style="margin-top:4px">${esc(w[2])}</div></button>`}).join('')}
$('#wlist').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=W.find(x=>x[0]===b.dataset.w);
  $('#wmenu').hidden=true;$('#wplay').hidden=false;
  $('#wplay').innerHTML=`<div class="card qcard"><div class="sm mut">${SUB[w[1]]}・書き取り</div><p class="q">${esc(w[2])}</p></div>
  <label for="wans" class="sm mut">あなたの答え（<span id="wlen">0</span>字）</label>
  <textarea id="wans" placeholder="ここに書く"></textarea>
  <div class="row" style="margin-top:12px"><button class="btn" id="wgo">採点する</button><button id="wback">一覧に戻る</button></div><div id="wres"></div>`;
  $('#wplay').dataset.id=w[0];$('#wans').focus()});
$('#wplay').addEventListener('input',e=>{if(e.target.id==='wans'){const n=len(e.target.value);$('#wlen').textContent=n;$('#wlen').style.color=''}});
$('#wplay').addEventListener('click',async e=>{
  if(e.target.closest('#wback')){$('#wplay').hidden=true;$('#wmenu').hidden=false;renderWMenu();return}
  if(e.target.closest('#wgo')){
    const w=W.find(x=>x[0]===$('#wplay').dataset.id),ans=$('#wans').value.trim();if(!ans){$('#wans').focus();return}
    const hit=w[4].map(alts=>alts.some(a=>ans.includes(a)));const rate=hit.filter(Boolean).length/hit.length;
    grade(w[0],rate>=0.75&&len(ans)<=12);
    $('#wres').innerHTML=`<h3 style="margin-top:20px">答え合わせ</h3><div>${w[4].map((alts,i)=>`<span class="kw ${hit[i]?'y':'n'}">${hit[i]?'✓':'✗'} ${esc(alts[0])}</span>`).join('')}</div>
    <h3 style="margin-top:16px">正しい書き方</h3><p style="margin:4px 0">${esc(w[3])}</p>
    ${aiOn?'<div class="row" style="margin-top:12px"><button id="wai">AIにくわしく見てもらう</button></div>':''}<div id="waiout"></div>`;
    $('#wres').dataset.ans=ans;return}
  if(e.target.closest('#wai')){
    const w=W.find(x=>x[0]===$('#wplay').dataset.id),ans=$('#wres').dataset.ans,out=$('#waiout'),btn=$('#wai');
    btn.disabled=true;out.className='ai';out.textContent='採点中…';
    try{out.textContent=await ai('grade',{q:w[2],m:w[3],a:ans})}catch(err){out.textContent=err.message}
    btn.disabled=false}
});

/* ========= 模擬試験（級ごとの4択） ========= */
const MKEY='gyosei-mock-cur';
const QM=Object.fromEntries(Q.map(q=>[q[0],q]));
const MORDER=['k4','k3','p2','k2','p1','k1'];
const MP=[{k:'real',n:'本番模試',q:50,m:60,d:'本番と同じ60分・200点満点。分野の配分と順番も、本番に近づけた',real:1},{k:'mini',n:'ミニ模試',q:20,m:30,d:'まずはここから。20問・30分'},{k:'full',n:'フル模試',q:40,m:60,d:'その級の問題をすべて解く。40問・60分'}];
let cur=null,mtick=null;
try{cur=JSON.parse(localStorage.getItem(MKEY)||'null')}catch(e){}
if(cur&&!cur.v)cur=null;
const mSave=()=>{try{cur?localStorage.setItem(MKEY,JSON.stringify(cur)):localStorage.removeItem(MKEY)}catch(e){}};
const fmtT=ms=>{ms=Math.max(0,ms);const s=Math.ceil(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function markRedo(id){const it=Object.assign({b:0,r:0,w:0},S.it[id]);it.b=0;it.w++;it.d=addDays(today(),1);it.t=Date.now();S.it[id]=it}
let mkyu='k4';
const REAL_Q=[['読み',15],['部首',3],['熟語の構成',2],['四字熟語',6],['対義語・類義語',3],['同音・同訓異字',6],['送り仮名',3],['書き取り',12]]; // 本番風の配分と並び（読みから始まり、書き取りで終わる）
function genMock(k,n,real){
  const P=Q.filter(q=>q[1]===k),mk=q=>({s:k,u:q[2],id:q[0],c:q[4],o:q[7]});
  if(!real)return shuffle(P).slice(0,n).map(mk);
  const used=new Set(),part=[];
  REAL_Q.forEach(([u,m])=>{const g=shuffle(P.filter(q=>q[2]===u)).slice(0,m);g.forEach(q=>used.add(q[0]));part.push([u,g])});
  let lack=n-part.reduce((a,x)=>a+x[1].length,0);
  if(lack>0){const more=shuffle(P.filter(q=>!used.has(q[0])&&(q[2]==='読み'||q[2]==='書き取り'))).slice(0,lack);more.forEach(q=>{const t=part.find(x=>x[0]===q[2]);t[1].push(q)})}
  return part.flatMap(x=>x[1]).map(mk);
}
function startMock(cfg,k,n){
  const qs=genMock(k,n,cfg.real);
  if(!qs.length)return;
  cur={v:2,cfg:{n:cfg.n,m:cfg.m,k,real:cfg.real?1:0},qs,a:qs.map(()=>-1),f:qs.map(()=>0),i:0,start:Date.now(),done:false,ask:false};
  mSave();runTick();renderMock();window.scrollTo(0,0);
}
function runTick(){clearInterval(mtick);mtick=setInterval(()=>{
  if(!cur||cur.done){clearInterval(mtick);return}
  const left=cur.cfg.m*60000-(Date.now()-cur.start),el=$('#mtime');
  if(el){el.textContent=fmtT(left);el.classList.toggle('low',left<5*60000)}
  if(left<=0)finishMock()},1000)}
function finishMock(){
  if(!cur||cur.done)return;
  cur.done=true;cur.ask=false;cur.end=Math.min(Date.now(),cur.start+cur.cfg.m*60000);
  let ok=0,ans=0;const by={};
  const dd=dxGet();if(dd&&!dd.done){dd.m[0]+=cur.qs.filter((q,j)=>cur.a[j]===q.c).length;dd.m[1]+=cur.qs.length;dd.m[2]+=cur.a.filter(x=>x>=0).length;dd.m[3]++;const t=today();if(!dd.days.includes(t))dd.days.push(t)}
  cur.qs.forEach((q,j)=>{const r=cur.a[j]===q.c;if(dd&&!dd.done&&cur.a[j]>=0){const k=axisOf(q.id)==='u'?'u':'b';dd[k][1]++;if(r)dd[k][0]++}by[q.u]=by[q.u]||[0,0];by[q.u][1]++;if(r){ok++;by[q.u][0]++}if(cur.a[j]>=0)ans++;if(!r)markRedo(q.id)});
  const k=today();S.cnt[k]=(S.cnt[k]||0)+ans;S.ok[k]=(S.ok[k]||0)+ok;
  const used=Math.max(1,Math.round((cur.end-cur.start)/60000)),pm=PTS[cur.cfg.k]||70;
  cur.res={ok,tot:cur.qs.length,by,used,pm};
  S.mock.push({t:cur.end,n:cur.cfg.n,ok,tot:cur.qs.length,min:used,pm,v:2});S.mock=S.mock.slice(-30);
  persist();mSave();clearInterval(mtick);renderMock();window.scrollTo(0,0);
}
function renderMock(){
  const menu=$('#mmenu'),play=$('#mplay');
  if(!cur){play.hidden=true;menu.hidden=false;return renderMmenu()}
  menu.hidden=true;play.hidden=false;
  if(cur.done)renderMres();else{renderMplay();if(!mtick)runTick()}
}
function renderMmenu(){
  const hist=(S.mock||[]).filter(x=>x.v===2).slice(-5).reverse();
  const pcts=(S.mock||[]).filter(x=>x.v===2).map(x=>x.ok/x.tot);
  $('#mmenu').innerHTML=`<div class="qonly card qboss"><img src="/quest/dragon.webp" alt="塔の守護者"><div><b>合格の塔 最上階の守護者</b><div class="sm mut">模試で合格の目安をとれば撃破。本番を意識して挑め！</div></div></div>
  <div class="chips" id="mchips">${MORDER.map(k=>`<button data-mk="${k}" aria-pressed="${mkyu===k}">${SUB[k]}</button>`).join('')}</div>
  ${MP.map(p=>`<button class="card mpre" data-mp="${p.k}"><div class="row"><b>${SUB[mkyu]} ${p.n}</b><b style="color:var(--acc)">${p.q}問・${p.m}分</b></div><div class="sm mut" style="margin-top:4px">${p.d}（合格の目安 ${PTS[mkyu]}%）</div></button>`).join('')}
  <details class="fold"><summary>出題のしくみ</summary><div class="sm" style="padding-bottom:4px">このアプリの自作問題（読み・書き取り・四字熟語・部首など）から、選んだ級の問題を並べ替えて出す。一問一答で見た問題がそのまま出ることがある。本番の検定は記述式の問題が中心で、これは4択の練習用。合格の目安は協会が公表している「約${PTS[mkyu]}%」を使っている。</div></details>
  ${hist.length?`<details class="fold"><summary>これまでの成績</summary><div class="card">${hist.map(x=>{const d=new Date(x.t);return `<div class="row" style="justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)"><span class="sm mut">${d.getMonth()+1}/${d.getDate()}　${esc(x.n)}</span><b>${/本番/.test(x.n)?x.ok*4+'点 / 200点':x.ok+' / '+x.tot}　<span style="color:${x.ok/x.tot*100>=(x.pm||70)?'var(--ok)':'var(--ng)'}">${Math.round(x.ok/x.tot*100)}%</span></b></div>`}).join('').replace('border-top:1px solid var(--line)','border-top:0')}${pcts.length>1?`<div class="sm mut" style="margin-top:8px">最高 ${Math.round(Math.max(...pcts)*100)}%・平均 ${Math.round(pcts.reduce((a,b)=>a+b,0)/pcts.length*100)}%（${pcts.length}回）</div>`:''}</div></details>`:''}`;
}
function renderMpre(){
  const pm=PTS[mkyu]||70;
  $('#mmenu').innerHTML=`<div class="card exam"><div class="exam-h">${SUB[mkyu]}　本番模試</div>
  <div class="exam-g"><div><small>試験時間</small><b>60分</b></div><div><small>問題数</small><b>50問</b></div><div><small>満点</small><b>200点</b></div><div><small>合格の目安</small><b>${Math.ceil(200*pm/100)}点</b></div></div>
  <ol class="exam-n"><li>時間がたつと自動で提出される。途中でアプリを閉じても、時間は進む。</li><li>解いている間は、正解は表示されない。見直しマークで、あとから戻れる。</li><li>問題は、読み → 部首 → 熟語 → 四字熟語 → 同音・同訓異字 → 送り仮名 → 書き取りの順に並ぶ。</li><li>1問4点。間違えた問題は、明日の復習に回る。</li></ol>
  <p class="sm mut" style="margin:6px 0 0">本番の検定は記述式で、配点も異なる。これは4択の練習用。</p>
  <div class="row" style="margin-top:14px"><button class="btn" id="mpgo" style="flex:1;min-height:52px">試験をはじめる</button><button id="mpback">もどる</button></div></div>`;window.scrollTo(0,0)}
function renderMplay(){
  const q=cur.qs[cur.i],n=cur.qs.length,a=cur.a[cur.i],left=cur.cfg.m*60000-(Date.now()-cur.start);
  const un=cur.a.filter(x=>x<0).length,x=QM[q.id];
  $('#mplay').innerHTML=`<div class="mbar"><span class="t${left<5*60000?' low':''}" id="mtime">${fmtT(left)}</span><span class="pg">${esc(cur.cfg.n)}　${cur.i+1} / ${n}</span><button class="btn" id="msub">提出</button></div>
  ${cur.ask?`<div class="card ask"><b>${un?`まだ ${un}問 が未回答です。`:'すべて回答しました。'}</b><div class="sm mut">提出すると採点される。</div><div class="row" style="margin-top:10px"><button class="btn" id="msub2">提出する</button><button id="mcont">続ける</button></div></div>`:''}
  <div class="card qcard"><div class="sm mut">問${cur.i+1}・${esc(q.u)}</div><p class="q" style="margin-bottom:0">${esc(x[3])}</p></div>
  <div>${q.o.map((o,j)=>`<button class="opt${a===j?' sel':''}" data-o="${j}" aria-pressed="${a===j}"><b>${j+1}</b><span>${esc(o)}</span></button>`).join('')}</div>
  <div class="mnav"><button id="mprev" ${cur.i?'':'disabled'}>← 前へ</button><button id="mflag" aria-pressed="${!!cur.f[cur.i]}">${cur.f[cur.i]?'★ 見直し中':'☆ 見直す'}</button><button id="mnext" ${cur.i<n-1?'':'disabled'}>次へ →</button></div>
  <div class="qn">${cur.qs.map((_,j)=>`<button data-j="${j}" aria-label="問${j+1}" class="${j===cur.i?'cur':cur.a[j]>=0?'ans':''}${cur.f[j]?' flg':''}">${j+1}</button>`).join('')}</div>
  <div class="sm mut">色が付いた番号は回答済み、黄色の枠は見直しマーク。</div>`;
}
function renderMres(){
  const r=cur.res,pct=Math.round(r.ok/r.tot*100),pm=r.pm||70,need=Math.ceil(r.tot*pm/100),pass=r.ok>=need;
  const ord=Object.keys(r.by);
  $('#mplay').innerHTML=`<div class="qonly qclear ${pass?'win':'lose'}"><div class="big">${pass?'VICTORY':'DEFEAT'}</div><div class="sm">${pass?'塔の守護者を撃破した！':'塔の守護者に はね返された…'}</div><img src="/quest/dragon.webp" alt="" class="${pass?'down':''}"></div><h2 style="margin-top:18px">${esc(cur.cfg.n)}の結果（${SUB[cur.cfg.k]}）</h2>
  ${cur.cfg.real&&pass?`<div class="cert"><div class="cert-t">合 格 証</div><div class="cert-k">${SUB[cur.cfg.k]}　本番模試</div><div class="cert-s"><b>${r.ok*4}</b>点 / 200点</div><div class="cert-d">${new Date(cur.end).getFullYear()}年${new Date(cur.end).getMonth()+1}月${new Date(cur.end).getDate()}日　漢字クエスト</div></div>`:''}<div class="card"><div class="bigscore">${cur.cfg.real?`<b>${r.ok*4}</b><span>/ 200点</span><em>${r.ok}/${r.tot}問</em>`:`<b>${r.ok}</b><span>/ ${r.tot}問</span><em>${pct}%</em>`}</div>
  <p style="margin:8px 0 0"><b style="color:var(${pass?'--ok':'--ng'})">${pass?`合格の目安（約${pm}%）に届いた。`:`合格の目安（約${pm}%）まであと${need-r.ok}問${cur.cfg.real?'（'+(need-r.ok)*4+'点）':''}。`}</b>　本番の検定は記述式で、配点も違う。これは4択の練習用の目安。</p>
  <div class="sm mut" style="margin-top:6px">かかった時間 ${r.used}分 / 制限 ${cur.cfg.m}分</div></div>
  <h3 style="margin:18px 0 4px">分野別</h3>
  <div class="card">${ord.map(k=>{const[o,t]=r.by[k],p=Math.round(o/t*100);return `<div class="srow"><div class="row"><b>${esc(k)}</b><span class="sm mut">${o} / ${t}　${p}%</span></div><div class="bar"><i style="width:${p}%;background:${p>=pm?'var(--ok)':'var(--ng)'}"></i></div></div>`}).join('')}</div>
  <p class="sm mut">間違えた問題と未回答の問題は、明日の復習に回した。</p>
  <h3 style="margin:18px 0 4px">解説</h3>
  <div class="qn">${cur.qs.map((q,j)=>`<button data-rj="${j}" class="${cur.a[j]===q.c?'okq':'ngq'}">${j+1}</button>`).join('')}</div>
  <div id="mrev">${cur.qs.map((q,j)=>{const ok=cur.a[j]===q.c,x=QM[q.id];
    return `<details class="card rv" id="rv${j}"${ok?'':' open'}><summary><span class="mk ${ok?'y':'n'}">${ok?'○':'×'}</span><span>問${j+1}<span class="sm2">　${esc(q.u)}</span></span></summary>
    <p style="margin:8px 0 0;white-space:pre-line">${esc(x[3])}</p>
    <p style="margin:8px 0 0"><b>正解：${q.c+1}（${esc(q.o[q.c])}）</b>　<span class="${ok?'v-ok':'v-ng'}"><b>あなたの答え：${cur.a[j]<0?'未回答':(cur.a[j]+1)+'（'+esc(q.o[cur.a[j]])+'）'}</b></span></p>
    <p class="sm mut" style="margin:6px 0 0">${esc(x[5])}</p></details>`}).join('')}</div>
  <div class="row" style="margin-top:18px"><button class="btn" id="mdone">メニューに戻る</button></div>`;
}
$('#v-mock').addEventListener('click',e=>{
  const g=id=>e.target.closest(id);
  let b;
  if(b=g('[data-mk]')){mkyu=b.dataset.mk;renderMmenu();return}
  if(b=g('[data-mp]')){const p=MP.find(x=>x.k===b.dataset.mp);if(p.real){renderMpre();return}startMock({n:SUB[mkyu]+' '+p.n,m:p.m},mkyu,p.q);return}
  if(g('#mpgo')){const p=MP[0];startMock({n:SUB[mkyu]+' '+p.n,m:p.m,real:1},mkyu,p.q);return}
  if(g('#mpback')){renderMmenu();return}
  if(!cur)return;
  if(cur.done){
    if(g('#mdone')){cur=null;mSave();renderMock();return}
    if(b=g('[data-rj]')){const d=$('#rv'+b.dataset.rj);d.open=true;d.scrollIntoView({block:'start'})}
    return}
  if(b=g('[data-o]')){const j=+b.dataset.o;cur.a[cur.i]=cur.a[cur.i]===j?-1:j;mSave();renderMplay();return}
  if(g('#mprev')){cur.i--;mSave();renderMplay();window.scrollTo(0,0);return}
  if(g('#mnext')){cur.i++;mSave();renderMplay();window.scrollTo(0,0);return}
  if(g('#mflag')){cur.f[cur.i]=cur.f[cur.i]?0:1;mSave();renderMplay();return}
  if(b=g('[data-j]')){cur.i=+b.dataset.j;mSave();renderMplay();window.scrollTo(0,0);return}
  if(g('#msub')){cur.ask=true;renderMplay();window.scrollTo(0,0);return}
  if(g('#mcont')){cur.ask=false;renderMplay();return}
  if(g('#msub2')){finishMock()}
});
if(cur&&!cur.done)runTick();

/* ========= フレンド・共闘 ========= */
const FR={d:null,err:'',msg:'',inv:null,play:null,t:null,rk:'wc'};
const fcode=c=>c.slice(0,4)+'-'+c.slice(4);
const frName=p=>esc((p&&p.nick)||'ぼうけんしゃ');
function myProf(){const p=S.pf||{};let r=0,w=0;for(const k in S.it){r+=S.it[k].r||0;w+=S.it[k].w||0}
  const mys=isMys(p);return{nick:p.nick||'',hero:p.hero,skin:p.skin||0,pet:p.pet,stage:mys?0:petStage(p.love||0),mys:mys?1:0,lv:questLv().lv,hs:heroStage(),st:streak(),acc:r+w?Math.round(r/(r+w)*100):0,ti:myTitle(),wc:wkSum(d=>S.cnt[d]),wd:wkStart(),cl:Object.values(S.mp||{}).filter(m=>m.c>0).length}}
async function frApi(a,x){
  if(!sid||!canPush)throw new Error('クラウド同期が使える状態でないため、フレンド機能は使えません。');
  const r=await fetch('/api/friends',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.assign({a,sid,p:myProf()},x||{}))});
  const v=await r.json().catch(()=>({}));if(!r.ok)throw new Error(v.error||'うまくいかなかった。');return v}
function frAv(p){const pm=p.mys,hs=p.hs||0;return `<span class="fav"><img src="${heroImg(p.hero,p.skin,hs)}" alt="" style="height:${heroH(54,{hero:p.hero,skin:p.skin},hs)}px"><img src="${petImg(pm?'k':p.pet,pm?0:p.stage||0)}" alt="" class="${pm?'mys':''}" style="height:34px"></span>`}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function roomQs(r){const R=rng(r.seed),a=Q.filter(q=>q[1]===r.k).sort((x,y)=>x[0]<y[0]?-1:1);
  for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,r.n)}
const frBoss=k=>k==='k4'||k==='k3'?['golem','ルーンゴーレム']:['minotaur','ラビリンスミノタウロス'];
const frOpen=r=>r.status==='open'&&r.m[r.me].n<r.n;
function frBadge(){const n=FR.d?FR.d.reqs.length+FR.d.rooms.filter(frOpen).length:0;const t=document.querySelector('#tabs a[href="#friends"]');if(t)t.classList.toggle('dot',n>0)}
async function frLoad(){try{FR.d=await frApi('me');FR.err=''}catch(e){FR.err=e.message}frBadge();if(location.hash==='#friends'&&!FR.play)renderFriends()}
function frStop(){clearInterval(FR.t);FR.t=null}
function frStart(){frStop();frLoad();FR.t=setInterval(()=>{if(location.hash==='#friends'&&!FR.play&&!document.hidden)frLoad()},8000)}
function roomHTML(r){
  const [img,bn]=frBoss(r.k),nm=c=>frName((FR.d&&FR.d.names&&FR.d.names[c])||{}),hl=Math.max(0,Math.ceil((r.exp-Date.now())/36e5));
  const mem=Object.entries(r.m).map(([c,x])=>`<div class="row sm" style="justify-content:space-between"><span>${c===r.me?'あなた':nm(c)}</span><span>${x.n}/${r.n}問 ・ ダメージ <b>${x.d}</b></span></div>`).join('');
  const done=r.status!=='open',got=(S.pf&&S.pf.co||[]).includes(r.id);
  const st=r.status==='won'?'<span class="tag" style="background:var(--ok);color:#10200f">撃破！</span>':r.status==='lost'?'<span class="tag">失敗</span>':`<span class="tag">のこり${hl}時間</span>`;
  return `<div class="card frroom"><div class="row" style="justify-content:space-between"><b>${SUB[r.k]} ${bn}</b>${st}</div>
  <div class="hp" style="margin:8px 0"><i style="width:${r.hp/r.max*100}%"></i></div><div class="sm" style="margin-bottom:6px">ボスHP ${r.hp} / ${r.max}　（2人で合わせて${r.max}問正解で撃破）</div>${mem}
  <div class="row" style="margin-top:10px">${frOpen(r)?`<button class="btn" data-play="${r.id}">⚔ 戦う</button>`:''}${r.status==='won'&&!got?`<button class="btn" data-pay="${r.id}">🎁 ごほうびを受け取る</button>`:''}${r.status==='won'&&got?'<span class="sm mut">ごほうび受け取り済み（🪙100・ごはん1）</span>':''}${done&&r.status==='lost'?'<span class="sm mut">時間切れ。また誘ってみよう。</span>':''}${r.status==='open'&&!frOpen(r)?'<span class="sm mut">全問解き終わった。相手を待とう。</span>':''}</div></div>`}
const RKS={wc:['今週の問題数',p=>p.wd===wkStart()?p.wc||0:0,v=>v+'問'],st:['連続日数',p=>p.st||0,v=>v+'日'],lv:['レベル',p=>p.lv||1,v=>'Lv.'+v],cl:['クリア',p=>p.cl||0,v=>v+'面']};
function rankHTML(d){
  if(!d.friends.length)return '';
  const [lab,f,fmt]=RKS[FR.rk],me=Object.assign({code:'me',me:1},myProf());
  const rows=[me,...d.friends].map(p=>({p,v:f(p)})).sort((a,b)=>b.v-a.v||(a.p.me?-1:b.p.me?1:0));
  let last=null,rk=0;rows.forEach((r,i)=>{if(r.v!==last){rk=i+1;last=r.v}r.rk=rk});
  const medal=n=>n===1?'🥇':n===2?'🥈':n===3?'🥉':n;
  const mine=rows.find(r=>r.p.me);
  return `<h3>ランキング</h3><div class="rkh">${Object.entries(RKS).map(([k,v])=>`<button data-rk="${k}" aria-pressed="${FR.rk===k}">${v[0]}</button>`).join('')}</div>
  ${rows.map(r=>`<div class="rkr${r.p.me?' me':''}"><span class="no">${medal(r.rk)}</span>${frAv(r.p)}<span class="nm"><b>${r.p.me?'あなた':frName(r.p)}</b>${r.p.ti?`<span class="sm mut">🏅${esc(r.p.ti)}</span>`:''}</span><span class="v">${fmt(r.v)}</span></div>`).join('')}
  <p class="sm mut" style="margin:4px 0 14px">${mine.rk===1?'いま、フレンドの中でいちばん！':'あなたは'+rows.length+'人中'+mine.rk+'位。'}${FR.rk==='wc'?'今週（月曜はじまり）の問題数。相手の数は、相手がアプリを開いたときに更新される。':''}</p>`;
}
function renderFriends(){
  const el=$('#v-friends');if(!el)return;
  if(FR.play){renderFPlay();return}
  const d=FR.d;
  if(!sid||!canPush){el.innerHTML=`<h2>フレンド・共闘</h2><div class="card soft"><p>フレンド機能は、クラウド同期が有効なときに使える。つながったら、もう一度開いてみよう。</p></div>`;return}
  if(!d){el.innerHTML=`<h2>フレンド・共闘</h2><div class="card soft"><p>${FR.err?esc(FR.err):'読み込み中…'}</p></div>`;if(!FR.t)frStart();return}
  if(!FR.t)frStart();
  const msg=FR.msg?`<div class="sm" style="margin:6px 0;color:var(--acc)">${esc(FR.msg)}</div>`:'';
  el.innerHTML=`<h2 class="nofold" style="margin-top:14px">フレンド・共闘</h2>
  <div class="card soft"><div class="sm mut">あなたのフレンドコード</div><div class="frcode" id="frc">${fcode(d.code)}</div>
  <div class="row"><button id="frcopy">コピー</button>${navigator.share?'<button id="frshare">送る</button>':''}</div>
</div>
  <h3>フレンドを追加</h3><div class="card"><div class="row"><input id="frin" aria-label="フレンドコード" placeholder="XXXX-XXXX" maxlength="9" autocapitalize="characters" style="flex:1;min-height:44px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--bg);color:var(--ink)"><button class="btn" id="frreq">申請する</button></div>${msg}</div>
  ${d.reqs.length?`<h3>届いている申請</h3>${d.reqs.map(p=>`<div class="card fr">${frAv(p)}<div class="fi"><b>${frName(p)}</b><span class="sm mut">Lv.${p.lv||1}</span></div><div class="row" style="gap:6px"><button class="btn" data-acc="${p.code}">承認</button><button data-dec="${p.code}">見送る</button><button data-blk="${p.code}">ブロック</button></div></div>`).join('')}`:''}
  <h3>共闘ボス</h3>${d.rooms.length?d.rooms.map(roomHTML).join(''):'<div class="card soft sm">フレンドを誘って、同じボスを2人で倒そう。それぞれ自分のペースで解いて、正解の数だけボスのHPが減る。時間は48時間。</div>'}
  ${rankHTML(d)}
  <h3>フレンド（${d.friends.length}）</h3>${d.friends.length?d.friends.map(p=>`<div class="card fr">${frAv(p)}<div class="fi"><b>${frName(p)}</b><span class="sm mut">${p.ti?'🏅'+esc(p.ti)+'　':''}Lv.${p.lv||1} ・ 🔥${p.st||0}日 ・ 正答率${p.acc||0}%</span></div>
  <div class="row" style="gap:6px"><button class="btn" data-inv="${p.code}">共闘に誘う</button><button data-del="${p.code}">削除</button><button data-blk="${p.code}">ブロック</button></div>
  ${FR.inv===p.code?`<div class="chips" style="flex:1 1 100%">${Object.entries(SUB).map(([k,v])=>`<button data-mk="${k}">${v}</button>`).join('')}</div>`:''}</div>`).join(''):'<div class="card soft sm">まだフレンドがいない。コードを教え合って追加しよう。</div>'}
  <p class="sm mut" style="font-size:11px">ブロックすると、フレンドから外れて相手からの申請も届かなくなる（相手には通知されない）。共有されるのはニックネーム・レベル・連続日数・正答率・今週の問題数・クリアしたステージ数・称号・見た目だけ（ランキングにも使われる）。</p>`;
  foldify(el,['届いている申請','共闘ボス','ランキング','フレンド（*']);
}
function renderFPlay(){
  const el=$('#v-friends'),P=FR.play,r=P.room,[img,bn]=frBoss(r.k),i=r.m[r.me].n,hp=r.hp;
  if(P.done||i>=r.n||r.status!=='open'){
    el.innerHTML=`<div class="qonly qclear ${r.status==='won'?'win':'lose'}"><div class="big">${r.status==='won'?'BOSS DOWN':r.status==='lost'?'撤退…':'いったん終了'}</div><div class="sm">${r.status==='won'?bn+'を2人で倒した！':r.status==='lost'?'ボスは倒れなかった…':'あなたの分は解き終わった。相手が解くのを待とう。'}</div><img src="/quest/${img}.webp" alt="" class="${r.status==='won'?'down':''}"></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="frback">フレンド画面へ</button></div>`;return}
  const q=P.qs[i];
  el.innerHTML=`<div class="qonly qbattle"><img src="/quest/${img}.webp" alt="${bn}" class="${hp?'':'down'}"><div class="bi"><div class="row" style="justify-content:space-between"><b>${bn}</b><span class="tag">共闘</span></div><div class="hp"><i style="width:${hp/r.max*100}%"></i></div><div class="row sm" style="justify-content:space-between"><span>HP ${hp} / ${r.max}</span><span>${i+1} / ${r.n}問</span></div></div></div>
  <div class="card qcard"><div class="sm mut">${SUB[q[1]]}・${esc(q[2])}</div><p class="q">${esc(q[3])}</p></div>
  <div class="chs">${q[7].map((c,j)=>`<button class="opt" data-fa="${j}"><b>${j+1}</b><span>${esc(c)}</span></button>`).join('')}</div><div id="fres"></div>
  <div class="row" style="margin-top:16px"><button id="frback">中断する</button></div>`;
  P.t0=Date.now();P.ans=null;
}
$('#v-friends').addEventListener('click',async e=>{
  const g=s=>e.target.closest(s),act=async(a,x)=>{try{await frApi(a,x);FR.msg=''}catch(err){FR.msg=err.message}await frLoad();renderFriends()};
  if(g('#frcopy')){try{await navigator.clipboard.writeText(FR.d.code);FR.msg='コピーした。'}catch(err){FR.msg='コピーできなかった。'}renderFriends();return}
  if(g('#frshare')){try{await navigator.share({text:`漢字クエストのフレンドコード：${fcode(FR.d.code)}`})}catch(err){}return}
  if(g('#frreq')){const c=$('#frin').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==8){FR.msg='8文字のコードを入れてね。';renderFriends();return}
    try{const v=await frApi('req',{code:c});FR.msg=v.joined?'フレンドになった！':'申請を送った。承認されるとフレンドになる。'}catch(err){FR.msg=err.message}await frLoad();renderFriends();return}
  let b;
  if(b=g('[data-rk]')){FR.rk=b.dataset.rk;renderFriends();return}
  if(b=g('[data-acc]')){act('acc',{code:b.dataset.acc});return}
  if(b=g('[data-dec]')){act('dec',{code:b.dataset.dec});return}
  if(b=g('[data-del]')){if(confirm('フレンドから削除する？'))act('del',{code:b.dataset.del});return}
  if(b=g('[data-blk]')){if(confirm('ブロックする？ フレンドから外れ、相手からの申請も届かなくなる。'))act('blk',{code:b.dataset.blk});return}
  if(b=g('[data-inv]')){FR.inv=FR.inv===b.dataset.inv?null:b.dataset.inv;renderFriends();return}
  if(b=g('[data-mk]')){const c=FR.inv;FR.inv=null;act('mk',{code:c,k:b.dataset.mk});return}
  if(b=g('[data-pay]')){const id=b.dataset.pay;try{const v=await frApi('pay',{room:id}),p=S.pf;
      if(p){p.co=[...(p.co||[]),id].slice(-30);if(v.got){p.bonus=(p.bonus||0)+100;p.food=(p.food||0)+1;p.cw=(p.cw||0)+1;wk().co++}p.t=Date.now();persist()}
      if(v.got)SND.se('coin');FR.msg=v.got?'🪙100とごはん1をもらった！':'このごほうびは受け取り済み。'}catch(err){FR.msg=err.message}renderFriends();return}
  if(b=g('[data-play]')){const r=FR.d.rooms.find(x=>x.id===b.dataset.play);if(!r)return;FR.play={room:r,qs:roomQs(r)};renderFriends();bgmSync();return}
  if(g('#frback')){FR.play=null;await frLoad();renderFriends();bgmSync();return}
  if(b=g('[data-fa]')){const P=FR.play,r=P.room,i=r.m[r.me].n,q=P.qs[i];if(!q||P.ans!==null)return;
    const ok=+b.dataset.fa===q[4];P.ans=ok;grade(q[0],ok,(Date.now()-P.t0)/1000);SND.se(ok?'ok':'ng');
    document.querySelectorAll('.chs button').forEach(x=>{x.disabled=true;if(+x.dataset.fa===q[4]){x.style.borderColor='var(--ok)';x.classList.add('okp')}else if(x===b){x.style.borderColor='var(--ng)';x.classList.add('ngp')}});
    let note='';try{const v=await frApi('ans',{room:r.id,i,ok:ok?1:0});P.room=Object.assign(v.room,{});}catch(err){note=`<div class="sm" style="color:var(--ng)">${esc(err.message)}（結果が相手に届かなかった）</div>`}
    $('#fres').innerHTML=`<div class="card soft expl"><div class="verdict ${ok?'v-ok':'v-ng'}">${ok?'正解！ ボスに1ダメージ':'不正解'}　答えは ${q[4]+1}（${esc(q[7][q[4]])}）</div><p style="margin:4px 0">${esc(q[5])}</p><span class="ref">${esc(q[6])}</span>${note}</div>
    <div class="row" style="margin-top:14px"><button class="btn" id="frnext">次へ</button></div>`;$('#frnext').focus();return}
  if(g('#frnext')){const P=FR.play;if(P.room.m[P.room.me].n>=P.room.n||P.room.status!=='open')P.done=1;renderFriends();return}
});

/* ========= 利用規約・各種案内 ========= */
const APP_VER='2026.12.18',OPERATOR='',CONTACT='';
const DOCS=[
['利用規約',`<p class="sm mut">施行日：2026年12月17日</p>
<h4>第1条（適用）</h4><p>この規約は、「漢字クエスト」（以下「本アプリ」）の利用条件を定めるものです。本アプリを使うときは、この規約に同意したものとみなします。</p>
<h4>第2条（本アプリについて）</h4><ul><li>本アプリは、漢字の学習をゲーム形式で続けやすくするための学習支援アプリです。</li><li>本アプリは、公益財団法人日本漢字能力検定協会（以下「協会」）とは無関係の非公式アプリです。協会が運営・監修・推奨しているものではありません。</li><li>「漢検」「日本漢字能力検定」は協会の商標または登録商標です。本アプリでは、学習の目標となる試験の名前を示すためにだけ使っています。</li></ul>
<h4>第3条（問題と学習効果）</h4><ul><li>本アプリの問題は、すべてオリジナルです。過去に出題された問題や、市販の問題集の問題ではありません。</li><li>各問題の級の割り当て・読み・解説・用例は、制作者の判断で作ったものです。公式の級別漢字表や試験の出題範囲、出題形式、採点基準と一致することは保証しません。</li><li>問題や解説に誤りがあるかもしれません。大事な内容は、辞書や協会の公式情報で確認してください。</li><li>本アプリの利用で、検定に合格することや、点数・級が上がることを保証するものではありません。</li><li>受検日、申込方法、検定料、合格基準などの最新情報は、必ず協会の公式サイトで確認してください。</li></ul>
<h4>第4条（利用できる人）</h4><p>未成年の方は、保護者の方と内容を確認したうえで使ってください。フレンド機能とAI家庭教師は、特に保護者の方の目の届くところで使うことをおすすめします。</p>
<h4>第5条（データの保存と同期コード）</h4><ul><li>学習の記録は、まずお使いの端末のブラウザに保存されます。</li><li>クラウド同期が使える場合は、記録がサーバーにも保存されます。「同期コード」は、あなたのデータを呼び出すための鍵です。他人に教えないでください。コードを知っている人は、あなたの記録を読み込めてしまいます。</li><li>ブラウザのデータ消去、端末の故障や紛失、同期コードの紛失などで記録が失われても、制作者は復元できません。</li></ul>
<h4>第6条（フレンド・共闘機能）</h4><ul><li>フレンドコードは、友だちと遊ぶための公開用のコードです。同期コードとは別物です。</li><li>フレンドに見える情報は、ニックネーム、レベル、連続日数、正答率、主人公と相棒の見た目だけです。</li><li>次のことは禁止です：他人を傷つけるニックネームの使用、嫌がらせ、しつこい申請、電話番号・住所・学校名などの個人情報のやり取りの誘導、なりすまし。</li><li>共闘の結果は、各自の端末からの申告をもとにしています。不正な申告で結果をゆがめないでください。</li><li>いやな相手は、いつでも削除・ブロックできます。ブロックは相手に通知されません。</li></ul>
<h4>第7条（AI家庭教師・AIの解説）</h4><ul><li>AI家庭教師とAIの解説は、人工知能が自動で答えを作っています。誤った内容や不正確な内容を答えることがあります。</li><li>入力した質問などの内容は、回答を作るために外部のAI提供事業者に送信されます。名前・住所・電話番号・学校名など、個人を特定できる情報は入力しないでください。</li><li>AIの回答をもとに行った行動の結果について、制作者は責任を負いません。</li></ul>
<h4>第8条（ゲーム内のコインなど）</h4><ul><li>コイン、ごはん、スキンなどは、ゲーム内だけで使える仮想のものです。現金や他のサービスのポイントとの交換はできず、財産的な価値もありません。</li><li>現在、本アプリに課金はありません。</li><li>ゲームのバランス調整や不具合の修正のために、獲得量、必要な数、ステージの内容などを予告なく変えることがあります。</li></ul>
<h4>第9条（禁止事項）</h4><ul><li>法令や公序良俗に反する行為</li><li>サーバーやネットワークに過度な負荷をかける行為、不正アクセス、サービスの運営を妨げる行為</li><li>他人の同期コードを使って他人のデータを読み込む・書き換える行為</li><li>本アプリの問題・文章・画像を、許可なく大量にコピーして配ったり、販売したりする行為</li><li>その他、制作者が不適切と判断する行為</li></ul>
<h4>第10条（免責）</h4><ul><li>制作者は、本アプリが常に正常に動くこと、エラーがないこと、データが失われないことを保証しません。</li><li>本アプリの利用や利用できなかったことで生じた損害について、制作者は、法令上認められる範囲で責任を負いません。</li></ul>
<h4>第11条（サービスの変更・終了）</h4><p>制作者は、予告なく本アプリの内容を変えたり、一部の機能やサービス全体を止めたり、終了したりすることがあります。</p>
<h4>第12条（規約の変更）</h4><p>この規約は、必要に応じて変更します。変更後に本アプリを使い続けた場合は、変更後の規約に同意したものとみなします。</p>
<h4>第13条（準拠法）</h4><p>この規約は日本法に従います。</p>`],
['プライバシー（データの扱い）',`<h4>保存する情報</h4><ul><li>学習の記録（解いた問題の結果・日ごとの問題数と時間・ステージの進み具合・模擬試験の結果）</li><li>ニックネーム、主人公の性別、スキン、相棒の状態、コインやごはんの数</li><li>受検日、1日の目標問題数</li><li>同期コード、フレンドコード、フレンドと申請の一覧、共闘の記録</li></ul>
<h4>保存する場所</h4><ul><li>端末のブラウザ（localStorage）</li><li>クラウド同期が有効な場合：外部のデータベースサービス（Upstash Redis）。サーバーは Vercel 上で動いています。</li></ul>
<h4>外部への送信</h4><ul><li>AI家庭教師・AIの解説を使うときだけ、質問の内容、関係する問題の文章、学習状況の要約（正答率・苦手な分野・呼び名など）、添付した写真が、AI提供事業者（Anthropic）に送られます。写真はこのアプリには保存されません。</li><li>広告配信や、利用状況を追跡する仕組みは入れていません。</li></ul>
<h4>他の人に見える情報</h4><p>フレンドになった人には、ニックネーム、レベル、連続日数、正答率、主人公と相棒の見た目が見えます。それ以外の記録は見えません。同期コードは、誰にも見えません。</p>
<h4>データの削除</h4><ul><li>この端末のデータは、ブラウザのサイトデータを消すと消えます。</li><li>クラウドに保存したデータは、設定の「データを削除する」で、自分で消せます。フレンド・申請・共闘の情報もあわせて消えます。</li><li>削除すると元に戻せません。他の端末にあるデータは、その端末で別に消す必要があります。</li></ul>
<h4>お問い合わせ</h4><p class="sm">${CONTACT?esc(CONTACT):'お問い合わせ窓口は、現在準備中です。'}</p>`],
['このアプリについての注意',`<ul><li><b>非公式です。</b>日本漢字能力検定協会とは関係がありません。</li><li><b>問題はオリジナルです。</b>過去問ではありません。級の分け方は目安で、公式の級別漢字表とは異なることがあります。</li><li>実際の試験とは、問題の形式・難しさ・量・時間配分が違います。</li><li>最新の試験情報は、必ず協会の公式サイトで確認してください。</li><li>「合格の目安」（4級〜準2級が約70%、2級以上が約80%）は、協会が公表している目安をもとにした、ゲーム内の目標です。</li><li>解説に気になる点があったら、AI家庭教師に聞くか、辞書で確かめてください。</li></ul>`],
['フレンドと安全のルール',`<ul><li>ニックネームに、本名・学校名・住所などを使わないでください。</li><li>知らない人のフレンドコードに、むやみに申請しないでください。</li><li>フレンドコードを SNS などに公開すると、知らない人から申請が来ることがあります。教えるのは、安心できる友だちだけにしましょう。</li><li>いやなことがあったら、その相手を「削除」または「ブロック」してください。ブロックすると、フレンドから外れ、相手からの申請も届きません（相手には通知されません）。</li><li>共闘の問題は、自分の力で解いて楽しみましょう。</li></ul>`],
['AI家庭教師について',`<ul><li>人工知能が答えています。まちがうことがあります。</li><li>個人を特定できる情報は入力しないでください。</li><li>入力した内容は、回答を作るために外部のAI提供事業者に送信されます。</li><li>医療・法律・お金などの相談には使わないでください。</li><li>写真には、顔・住所・名前など、個人がわかるものを写さないでください。</li><li>先生の出題は、AIがその場で作ったオリジナル問題です。まちがいが混じることがあるので、気になる点は辞書で確かめてください。</li><li>過去問の問題文を出すことはしません。</li></ul>`]];

/* 見出しごとに折りたたむ（開閉状態は保持） */
const FOLDOPEN={};
function foldify(box,openDefault){
  if(!box)return;const kids=[...box.children];let cur=null;
  kids.forEach(k=>{
    if((k.tagName==='H2'||k.tagName==='H3')&&!k.classList.contains('nofold')){
      const t=k.textContent.trim(),d=document.createElement('details');d.className='fold';
      d.open=t in FOLDOPEN?FOLDOPEN[t]:(openDefault||[]).some(o=>o.endsWith('*')?t.startsWith(o.slice(0,-1)):o===t);
      d.addEventListener('toggle',()=>{FOLDOPEN[t]=d.open});
      const sm=document.createElement('summary');sm.textContent=t;d.appendChild(sm);box.replaceChild(d,k);cur=d;
    }else if(cur&&k.tagName!=='DETAILS'||(cur&&k.classList.contains('docs')))cur.appendChild(k);
  });
}
function renderSettings(){
  const p=S.pf||{},goal=S.goal||30;
  $('#setmain').innerHTML=`<h3 class="qmh">プロフィール</h3><div class="card"><h3>ニックネーム</h3><input id="setnick" maxlength="12" value="${esc(p.nick||'')}" placeholder="ぼうけんしゃ" aria-label="ニックネーム" style="width:100%;min-height:46px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:6px;padding:8px 12px;background:var(--bg);color:var(--ink)"><div class="sm mut" style="margin-top:6px">フレンドにも表示される。本名や学校名は使わないでね。</div></div>
  <h3 class="qmh">学習</h3><div class="card"><h3>1日の目標問題数</h3><div class="row" style="gap:10px"><button class="gbtn" data-sg="-5" aria-label="5問減らす">−</button><b style="min-width:3.5em;text-align:center">${goal}問</b><button class="gbtn" data-sg="5" aria-label="5問増やす">＋</button></div></div>`;
  renderSyncCard();
  const ex=$('#examd');if(ex&&ex.value!==(S.exam||''))ex.value=S.exam||'';
  $('#setmore').innerHTML=`<h3 class="qmh">実力チェック</h3><div class="card"><div class="sm mut" style="margin-bottom:8px">${S.pf&&S.pf.pl?'いまのスタート：'+AREAS[startIdx()].nm+'（'+SUB[AREAS[startIdx()].k]+'）':'まだ受けていない'}。やり直すと、いちど開いた世界は閉じないまま、スタート地点が上がることがある。</div><button id="splc">実力チェックをやり直す</button></div><h3 class="qmh">サウンド</h3><div class="card"><div class="row" style="justify-content:space-between"><b>BGM</b><button id="sbgm" aria-pressed="${SND.cfg.bgm?1:0}">${SND.cfg.bgm?'ON':'OFF'}</button></div><div class="row" style="justify-content:space-between;margin-top:10px"><b>効果音</b><button id="sse" aria-pressed="${SND.cfg.se?1:0}">${SND.cfg.se?'ON':'OFF'}</button></div><div style="margin-top:12px"><label class="sm">音量<input type="range" id="svol" min="0" max="100" value="${Math.round(SND.cfg.vol*100)}" style="width:100%"></label></div><div class="sm mut" style="margin-top:6px">音は端末の中でつくっていて、通信はしない。画面を一度さわってから鳴る。</div></div><h3 class="qmh">データ</h3><div class="card"><div class="sm">この端末と、クラウド同期（有効なとき）に学習記録を保存している。くわしくは下の「プライバシー」を見てね。</div><div class="row" style="margin-top:10px"><button id="wipe" style="color:var(--ng);border-color:var(--ng)">データを削除する</button></div><div class="sm mut" id="wipemsg" style="margin-top:6px"></div></div>
  <h3 class="qmh">利用規約・ご案内</h3>${DOCS.map((d,i)=>`<details class="card lesson docs"><summary>${esc(d[0])}</summary>${d[1]}</details>`).join('')}
  <h3 class="qmh">アプリ情報</h3><div class="card"><div class="row" style="justify-content:space-between"><span>バージョン</span><b>${APP_VER}</b></div>${OPERATOR?`<div class="row" style="justify-content:space-between;margin-top:6px"><span>運営者</span><b>${esc(OPERATOR)}</b></div>`:''}<div class="sm mut" style="margin-top:8px">漢字クエストは、日本漢字能力検定協会とは関係のない非公式アプリです。「漢検」は同協会の登録商標です。<br>追加の問題は、JMdict・KANJIDIC2（© EDRDG、CC BY-SA 4.0）のデータから自動で作ったものです。級の目安は漢字の使いやすさ順の編集者判断で、公式の級別漢字表とは一致しません。間違いに気づいたら教えてください。</div><div class="row" style="margin-top:10px"><button id="setstory">ストーリーをもう一度見る</button></div></div>`;
  foldify($('#setmain'),['プロフィール','学習']);foldify($('#synccard'));foldify($('#setmore'),[]);
}
$('#v-settings').addEventListener('click',async e=>{const g=e.target.closest('[data-sg]');if(g){S.goal=Math.max(5,Math.min(200,(S.goal||30)+(+g.dataset.sg)));S.gt=Date.now();persist();renderSettings();return}
  if(e.target.closest('#splc')){showPlc(true);return}
  if(e.target.closest('#sbgm')){SND.set('bgm',SND.cfg.bgm?0:1);if(SND.cfg.bgm)bgmSync();renderSettings();sndIcon();return}
  if(e.target.closest('#sse')){SND.set('se',SND.cfg.se?0:1);renderSettings();sndIcon();if(SND.cfg.se)SND.se('ok');return}
  if(e.target.closest('#setstory')){playStory();return}
  if(e.target.closest('#wipe')){
    if(!confirm('学習記録・コイン・相棒・フレンドなど、すべてのデータを削除する。元に戻せない。本当に削除する？'))return;
    if(!confirm('最終確認：この端末とクラウドのデータを消して、最初の状態に戻す。よろしい？'))return;
    const m=$('#wipemsg');m.textContent='削除中…';
    try{
      if(sid&&canPush){try{await frApi('wipe')}catch(err){}const r=await fetch('/api/sync?id='+sid,{method:'DELETE'});if(!r.ok)throw new Error('cloud')}
      clearTimeout(ft);canPush=false;WIPED=1;
      for(const k of [KEY,SIDKEY,TKEY,MKEY,STORYKEY])try{localStorage.removeItem(k)}catch(err){}
      location.reload();
    }catch(err){m.textContent='クラウドのデータを削除できなかった。通信を確認して、もう一度ためしてね。'}
  }
});
$('#v-settings').addEventListener('input',e=>{if(e.target.id==='svol')SND.set('vol',+e.target.value/100)});
$('#v-settings').addEventListener('change',e=>{if(e.target.id==='svol')SND.se('ok');if(e.target.id==='setnick'&&S.pf){S.pf.nick=e.target.value.trim().slice(0,12);S.pf.t=Date.now();persist()}});

/* ========= ストーリー（オープニングムービー） ========= */
const STORYKEY='kanji-story-seen';
function storyScenes(){
  const p=S.pf||{hero:'m',pet:'k'},nm=esc(p.nick||'きみ'),mys=isMys(p),map="url('/quest/map.webp')";
  return[
   {bg:map,fx:'brightness(.55)',o:'50% 50%',t:['むかし、世界は「字」の力で守られていた。']},
   {bg:map,fx:'grayscale(1) brightness(.35)',o:'50% 50%',fg:'/quest/en/r3c3.webp',fgcls:'wide',t:['だが、ある日、<span class="nw">「無字の王」</span>が目ざめた。','世界じゅうの字が、ひとつずつ食べられていく。']},
   {bg:map,fx:'brightness(.5) sepia(.4)',o:'50% 50%',fg:heroImg(p.hero,0,0),fgh:'40vh',t:[`はじまりの筆の里に、${nm}がいた。`,'まだ小さな見習い。でも、字をひとつだけ読めた。']},
   {bg:map,fx:'brightness(.4)',o:'50% 50%',fg:'/quest/tutor.webp',fgcls:'portrait',t:['「字を取り戻せるのは、字を覚えた者だけだ」','銀髪の賢者は、旅立ちの筆をさずけた。']},
   {bg:map,fx:'brightness(.45)',o:'50% 50%',fg:petImg(mys?'k':p.pet,0),fgcls:mys?'mys':'',t:['そばには、影の姿の「字の精霊」。','学ぶほどに、その正体があらわれる。']},
   {bg:map,fx:'brightness(.6)',o:'50% 50%',t:['4級の里から、1級の空の宮殿まで。','6つの地で、うばわれた字の欠片をさがせ。']},
   {bg:map,fx:'grayscale(1) brightness(.3)',o:'50% 50%',fg:'/quest/en/r3c3.webp',fgcls:'wide',t:['そして「漢の頂」で、','<span class="nw">無字の王</span>が待っている。']},
   {bg:map,fx:'brightness(.5)',o:'50% 50%',t:['<span class="ttl">漢字クエスト</span>','さあ、冒険のはじまりだ。'],end:1}];
}
let stTimer=null,stI=0,stScenes=[];
function stClose(){clearTimeout(stTimer);$('#story').hidden=true;$('#story').innerHTML='';bgmSync();try{localStorage.setItem(STORYKEY,'1')}catch(e){}stBtn()}
function stBtn(){const b=$('#qstory');if(!b)return;let seen=0;try{seen=localStorage.getItem(STORYKEY)}catch(e){}b.classList.toggle('new',!seen)}
function stShow(i){
  clearTimeout(stTimer);stI=i;if(i>=stScenes.length){stClose();return}
  if(i>0)SND.se('page');
  const c=stScenes[i],last=!!c.end;
  $('#story').innerHTML=`<div class="sc"><div class="bg" style="background-image:${c.bg};filter:${c.fx};--o:${c.o}"></div>${c.fg?`<img class="fg ${c.fgcls||''}" src="${c.fg}" alt=""${c.fgh?` style="max-height:${c.fgh}"`:''}>`:''}<div class="shade"></div>
   <div class="tx">${c.t.map((l,j)=>`<p style="animation-delay:${.6+j*1.4}s">${l}</p>`).join('')}${last?'<button class="btn go" id="stgo" style="animation:ln .9s 3.4s both">はじめる</button>':''}</div></div>
   <button class="sk" id="stsk">${last?'とじる':'スキップ'}</button><div class="dots">${stScenes.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>`;
  if(!last)stTimer=setTimeout(()=>stShow(i+1),Math.max(5200,2400+c.t.length*1800));
}
function playStory(){stScenes=storyScenes();$('#story').hidden=false;bgmSync();stShow(0)}
$('#story').addEventListener('click',e=>{if(e.target.closest('#stsk')||e.target.closest('#stgo')){stClose();return}if(stI<stScenes.length-1)stShow(stI+1)});
$('#qstory').addEventListener('click',playStory);stBtn();

/* ========= 着せかえ・弱点分析・学習記録 ========= */
let skinSt=null,skinSel=null;
function renderSkin(){
  const el=$('#v-skin'),p=S.pf;if(!p){el.innerHTML='';return}
  const cur=p.skin||0,gs=heroStage();if(skinSt==null)skinSt=gs;if(skinSel==null)skinSel=cur;
  const sk=SKINS.find(x=>x.id===skinSel)||SKINS[0],own=owns(sk.id);
  el.innerHTML=`<h2 style="margin-top:18px">着せかえ</h2>
  <div class="card shoptop"><div class="shopimg"><img src="${heroImg(p.hero,sk.id,skinSt)}" alt="${esc(sk.n)}" class="shophero" style="height:${heroH(280,{hero:p.hero,skin:sk.id},skinSt)}px"></div>
    <b class="shopnm">${esc(sk.n)}</b><div class="sm mut">${esc(sk.d)}</div>
    <div class="chips" style="justify-content:center;flex-wrap:wrap;margin-top:8px">${HN.map((n,i)=>`<button data-sst="${i}" aria-pressed="${i===skinSt}">${i+1}. ${n}${i>gs?' 🔒':''}</button>`).join('')}</div>
    <div class="sm mut" style="margin:2px 0 8px">成長の段階ごとの見た目をくらべられる（今は「${HN[gs]}」）</div>
    ${sk.id===cur?'<button class="btn shopact" disabled>着ている</button>':own?`<button class="btn shopact" data-weq="${sk.id}">この服に着がえる</button>`:'<a href="#shop" class="btn shopact" style="display:block;text-align:center;line-height:48px;text-decoration:none">ショップで手に入れる（🪙'+sk.c+'）</a>'}
    <div id="skmsg" class="sm" style="min-height:1.4em;margin-top:6px;color:var(--acc)"></div></div>
  <h3 style="margin:18px 0 6px">持っている服</h3>
  <div class="skins">${SKINS.map(x=>{const o=owns(x.id);return `<button class="skin${x.id===skinSel?' sel':''}${o?'':' lockd'}" data-wsk="${x.id}" aria-pressed="${x.id===skinSel}"><span class="skimg"><img src="${heroImg(p.hero,x.id,skinSt)}" alt="" style="height:${heroH(120,{hero:p.hero,skin:x.id},skinSt)}px;${o?'':'filter:brightness(.35)'}"></span><b>${esc(x.n)}</b><small>${x.id===cur?'着ている':o?'所持':'🔒 🪙'+x.c}</small></button>`}).join('')}</div>`;
}
$('#v-skin').addEventListener('click',e=>{
  const p=S.pf;if(!p)return;let b;
  if(b=e.target.closest('[data-sst]')){skinSt=+b.dataset.sst;renderSkin();return}
  if(b=e.target.closest('[data-wsk]')){skinSel=+b.dataset.wsk;renderSkin();return}
  if(b=e.target.closest('[data-weq]')){p.skin=+b.dataset.weq;p.t=Date.now();persist();renderSkin();$('#skmsg').textContent='着がえた！'}
});
const wsc=id=>{const it=S.it[id];return it?(it.w||0)-(it.r||0)*.5:-1};
function unitStats(){
  const m=new Map();
  Q.forEach(q=>{const k=q[1]+'|'+q[2];let o=m.get(k);if(!o){o={k:q[1],u:q[2],n:0,r:0,w:0,tot:0};m.set(k,o)}o.tot++;const it=S.it[q[0]];if(it){o.r+=it.r||0;o.w+=it.w||0}});
  return[...m.values()].map(o=>({...o,n:o.r+o.w,acc:o.r+o.w?o.r/(o.r+o.w):null}));
}
function renderWeak(){
  const el=$('#v-weak'),us=unitStats(),tr=us.reduce((a,o)=>a+o.r,0),tw=us.reduce((a,o)=>a+o.w,0),tn=tr+tw;
  const ranked=us.filter(o=>o.n>=3).sort((a,b)=>a.acc-b.acc),few=us.filter(o=>o.n<3);
  const wq=Q.filter(q=>S.it[q[0]]&&(S.it[q[0]].w||0)>0&&wsc(q[0])>0).sort((a,b)=>wsc(b[0])-wsc(a[0])).slice(0,10);
  const col=a=>a<.6?'var(--ng)':a<.8?'var(--s-unsure)':'var(--ok)';
  const row=o=>`<div class="srow"><div class="row" style="justify-content:space-between"><b style="font-size:15px">${SUB[o.k]}・${esc(o.u)}</b><span class="sm" style="color:${col(o.acc)}">${Math.round(o.acc*100)}%　<span class="mut">（${o.n}回）</span></span></div><div class="bar"><i style="width:${Math.round(o.acc*100)}%;background:${col(o.acc)}"></i></div><div class="row" style="margin-top:6px"><button data-wu="${o.k}|${esc(o.u)}" style="min-height:38px;font-size:14px">この分野を練習</button></div></div>`;
  el.innerHTML=`<h2 class="nofold" style="margin-top:18px">弱点分析</h2>
  <div class="card soft"><div class="stats"><div><b>${tn?Math.round(tr/tn*100)+'%':'—'}</b><span class="sm mut">全体の正答率</span></div><div><b>${tn}</b><span class="sm mut">解いた回数</span></div><div><b style="color:var(--ng)">${wq.length}</b><span class="sm mut">苦手な問題</span></div></div></div>
  ${tn<10?'<div class="card"><p>まだデータが少ない。問題を10回ほど解くと、苦手な分野がここに出てくる。</p><a href="#map" class="btn" style="display:block;text-align:center;text-decoration:none;line-height:48px">マップで問題を解く</a></div>':`
  <h3>苦手な分野（正答率の低い順）</h3><div class="card">${ranked.length?ranked.slice(0,8).map(row).join(''):'<p class="mut sm">3回以上解いた分野がまだない。</p>'}</div>
  ${wq.length?`<h3>苦手な問題トップ${wq.length}</h3><div class="card">${wq.map(q=>{const it=S.it[q[0]];return `<div class="srow"><div class="sm mut">${SUB[q[1]]}・${esc(q[2])}　×${it.w||0} ○${it.r||0}</div><div style="white-space:pre-line">${esc(q[3].length>60?q[3].slice(0,60)+'…':q[3])}</div></div>`}).join('')}<button class="btn" id="wall" style="width:100%;min-height:50px;margin-top:8px">苦手をまとめて解く</button></div>`:''}
  ${few.length&&ranked.length?`<p class="sm mut">${few.length}分野はまだ解いた回数が少ないので、ランキングに入っていない。</p>`:''}`}`;
  foldify($('#v-weak'),['苦手な分野*']);
}
$('#v-weak').addEventListener('click',e=>{
  const u=e.target.closest('[data-wu]');
  if(u){const[k,n]=u.dataset.wu.split('|');goQuiz(()=>shuffle(Q.filter(q=>q[1]===k&&q[2]===n)).sort((a,b)=>wsc(b[0])-wsc(a[0])).slice(0,20));return}
  if(e.target.closest('#wall')){goQuiz(()=>Q.filter(q=>wsc(q[0])>0).sort((a,b)=>wsc(b[0])-wsc(a[0])).slice(0,20).sort(()=>Math.random()-.5))}
});
function renderRecord(){
  const el=$('#v-record'),days=Object.keys(S.cnt).filter(d=>S.cnt[d]>0||S.mins[d]>0).length,tc=Object.values(S.cnt).reduce((a,b)=>a+b,0),tok=Object.values(S.ok).reduce((a,b)=>a+b,0),tm=Object.values(S.mins).reduce((a,b)=>a+b,0);
  const cleared=Object.values(S.mp||{}).filter(v=>v.c>0).length,total=stages().length,best=Math.max((S.pf&&S.pf.best)||0,streak());
  const lv=n=>n<=0?0:n<10?1:n<30?2:n<60?3:4,t=today(),W=12,end=new Date(t+'T00:00:00'),dow=(end.getDay()+6)%7; // 月曜はじまり
  const start=addDays(t,-(W*7-1)-(6-dow)),cells=[];
  for(let i=0;i<W*7;i++){const d=addDays(start,i);cells.push(d>t?`<i class="hm h-"></i>`:`<i class="hm h${lv(S.cnt[d]||0)}" title="${d} ${S.cnt[d]||0}問"></i>`)}
  const wk=Array.from({length:7},(_,i)=>{const d=addDays(t,i-6);return{d,n:S.cnt[d]||0}}),mx=Math.max(10,...wk.map(x=>x.n));
  const mk=(S.mock||[]).slice(-8).reverse();
  el.innerHTML=`<h2 class="nofold" style="margin-top:18px">これまでの記録</h2>
  <div class="card soft"><div class="stats"><div><b>${days}</b><span class="sm mut">学習した日</span></div><div><b>${best}</b><span class="sm mut">最長の連続日数</span></div><div><b>${streak()}</b><span class="sm mut">いまの連続</span></div></div>
  <div class="stats" style="margin-top:10px"><div><b>${tc}</b><span class="sm mut">解いた問題</span></div><div><b>${tc?Math.round(tok/tc*100)+'%':'—'}</b><span class="sm mut">正解した割合</span></div><div><b>${Math.floor(tm/60)}<small style="font-size:14px">時間${tm%60}分</small></b><span class="sm mut">修行の時間</span></div></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">冒険の進み具合</h3><span class="sm mut">Lv.${questLv().lv}</span></div><div class="bar" style="margin:10px 0 6px"><i style="width:${total?cleared/total*100:0}%"></i></div><div class="sm mut">ステージ ${cleared} / ${total} クリア</div></div>
  <h3>直近7日</h3><div class="card"><div class="wkbars">${wk.map(x=>`<div class="wb"><span class="sm">${x.n||''}</span><i style="height:${Math.max(3,x.n/mx*80)}px"></i><small>${+x.d.slice(8)}日</small></div>`).join('')}</div></div>
  <h3>模擬試験の結果</h3><div class="card">${mk.length?mk.map(x=>{const r=x.tot?Math.round(x.ok/x.tot*100):0,d=new Date(x.t);return `<div class="row sm" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>${d.getMonth()+1}/${d.getDate()}　${esc(x.n||'模試')}</span><b>${x.ok}/${x.tot}（${r}%）</b></div>`}).join(''):'<p class="mut sm">まだ模擬試験を受けていない。</p>'}</div>`;
  foldify(el,['直近7日']);
}

/* ========= ルーティング ========= */
const VIEWS=['home','learn','quiz','cards','write','mock','pet','map','shop','tutor','friends','me','settings','skin','weak','record','title'];
const ME_SUB=['settings','skin','weak','record','title'];
const tabOf=v=>ME_SUB.includes(v)?'me':v==='learn'||v==='write'||v==='cards'||v==='mock'?'home':v==='quiz'&&sess&&sess.stage?'map':v==='quiz'?'home':v;
const WORLD_KEYS=['k4','k3','p2','k2','p1','k1'];
function bgmWorld(){const v=location.hash.slice(1);let w=null;
  if(sess&&sess.stage)w=sess.stage.area;else if(v==='map'&&mapSel)w=mapSel;else if(v==='friends'&&FR.play)w=FR.play.room.k;
  else{try{const n=nextStage();w=n&&n.a.k}catch(e){}}
  return WORLD_KEYS.includes(w)?w:'k4'}
function bgmSync(){
  const v=location.hash.slice(1),story=!$('#story').hidden,w=bgmWorld(),
    qf=v==='quiz'&&sess&&!$('#qplay').hidden&&!sess.ended,ff=v==='friends'&&FR.play&&!FR.play.done;
  SND.bgm(story?'story':ff?'boss:'+w:qf?((sess.stage&&sess.stage.boss)?'boss:':'battle:')+w:'field:'+w)}
function route(){let v=location.hash.slice(1);if(!VIEWS.includes(v))v='home';
  document.body.dataset.view=v;
  VIEWS.forEach(x=>$('#v-'+x).classList.toggle('on',x===v));
  document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+tabOf(v)));
  if(v==='home')renderHome();if(v==='me')renderMe();{const bk=$('#backme');if(bk)bk.hidden=!ME_SUB.includes(v)}if(v==='quiz'&&!sess)renderQMenu();if(v==='cards'&&!csess)renderCMenu();if(v==='write')renderWMenu();if(v==='pet')renderPet();if(v==='map')renderMap();if(v==='mock')renderMock();if(v==='shop')renderShop();if(v==='tutor')renderTutor();
  if(v==='friends'){renderFriends()}else frStop();if(v==='settings')renderSettings();if(v==='skin')renderSkin();if(v==='weak')renderWeak();if(v==='record')renderRecord();if(v==='title')renderTitles();
  syncBest();checkEvo();bgmSync();checkTitles();
  window.scrollTo(0,0)}
addEventListener('hashchange',route);route();
setSync('この端末に保存中');

/* ========= クラウド同期・AI ========= */
async function ai(kind,p){
  const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,id:sid,p})});
  const v=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(v.error||'AIの応答を取得できませんでした。');
  return kind==='quiz'?v.quiz:v.text;
}
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
function prune(){
  const ids=new Set([...Q,...CL,...N,...W].map(x=>x[0]));for(const k in S.it)if(!ids.has(k))delete S.it[k];
  const st=new Set(stages().map(x=>x.id));for(const k in (S.mp||{}))if(!st.has(k))delete S.mp[k];
}
function merge(o){
  for(const k in (o.it||{})){const a=S.it[k],b=o.it[k];if(!a||(b.t||0)>(a.t||0))S.it[k]=b}
  for(const f of['mins','cnt','ok']){const x=o[f]||{};for(const d in x)S[f][d]=Math.max(S[f][d]||0,x[d]||0)}
  if((o.gt||0)>(S.gt||0)&&o.goal){S.goal=o.goal;S.gt=o.gt}
  if(o.mp){S.mp=S.mp||{};for(const k in o.mp){const a=S.mp[k],b=o.mp[k];if(!a||(b.t||0)>(a.t||0))S.mp[k]=b}}
  if(o.pf&&(!S.pf||(o.pf.t||0)>(S.pf.t||0)))S.pf=o.pf;
  if(o.exam&&!S.exam)S.exam=o.exam;
  if(Array.isArray(o.mock)){const m=new Map((S.mock||[]).map(x=>[x.t,x]));o.mock.forEach(x=>{if(x&&x.t&&x.v===2)m.set(x.t,x)});S.mock=[...m.values()].sort((a,b)=>a.t-b.t).slice(-30)}
}
async function pull(){
  const r=await fetch('/api/sync?id='+sid);
  if(!r.ok)throw new Error('sync');
  const v=await r.json();
  if(v.data){merge(v.data);prune()}
  canPush=true;saveLocal();await flush();route();
}
function renderSyncCard(){
  const el=$('#synccard');if(!el)return;
  if(!canPush||!sid){el.innerHTML='';return}
  el.innerHTML=`<h2>他の端末で続ける</h2><div class="card soft"><p class="sm" style="margin:0 0 8px">この同期コードを別の端末に入れると、進み具合が引き継がれる。<b>人に見せないこと。</b></p>
  <div style="font-family:ui-monospace,monospace;font-size:15px;word-break:break-all;margin-bottom:12px" id="mycode">${esc(sid)}</div>
  <div class="row"><input id="codein" aria-label="別の端末の同期コード" placeholder="別の端末のコードを入力" style="flex:1;min-height:44px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--bg);color:var(--ink)"><button id="usecode">読み込む</button></div><div class="sm mut" id="codemsg" style="margin-top:8px"></div></div>`;
}
$('#synccard').addEventListener('click',async e=>{
  if(!e.target.closest('#usecode'))return;
  const c=$('#codein').value.trim().toLowerCase(),msg=$('#codemsg');
  if(!/^[a-z0-9]{16,40}$/.test(c)){msg.textContent='コードの形式が違う。';return}
  try{sid=c;localStorage.setItem(SIDKEY,sid);await pull();msg.textContent='引き継いだ。'}
  catch(err){msg.textContent='読み込めなかった。'}
});
if(S.pf){dxGet();if(S.pf.food==null)S.pf.food=3;S.pf.seen=Math.min(S.pf.seen||0,petStage(S.pf.love||0));if((S.pf.skin||0)>4)S.pf.skin=0;if(Array.isArray(S.pf.own))S.pf.own=S.pf.own.filter(n=>n>=1&&n<=4)}
prune();saveLocal();

$('#v-home').addEventListener('click',e=>{if(e.target.closest('#tmtile')){const t=$('#timecard');t.hidden=!t.hidden;if(!t.hidden)t.scrollIntoView({behavior:'smooth',block:'center'})}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='examd'){S.exam=e.target.value||'';persist();renderHome()}});
(async()=>{
  try{
    const c=await (await fetch('/api/config')).json();
    aiOn=!!c.ai;
    if(!c.sync){setSync('この端末に保存中');return}
    if(!sid){sid=newId();try{localStorage.setItem(SIDKEY,sid)}catch(e){}}
    await pull();
    setSync('クラウドに保存中');
  }catch(e){setSync('この端末に保存中')}
  finally{maybeOnb();checkLogin();if(canPush)frLoad()}
})();
if('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}

/* ========= 音（BGM・効果音）のきりかえ ========= */
function sndIcon(){const b=$('#sndbtn');if(b)b.textContent=SND.cfg.bgm||SND.cfg.se?'🔊':'🔇'}
$('#sndbtn').addEventListener('click',()=>{const on=SND.cfg.bgm||SND.cfg.se;SND.set('bgm',on?0:1);SND.set('se',on?0:1);if(!on){bgmSync();SND.se('ok')}sndIcon();if(location.hash==='#settings')renderSettings()});
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b||b.id==='sndbtn'||b.matches('.opt,[data-a],[data-fa]'))return;SND.se('tap')},true);
sndIcon();bgmSync();

/* ===== 数字のカウントアップ（点数・結果の数字が0から増える） ===== */
(function(){
  const run=el=>{if(el.dataset.cu)return;const txt=el.textContent.trim();if(!/^\d+$/.test(txt))return;const to=+txt;el.dataset.cu=1;if(to<2||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const t0=performance.now(),d=Math.min(900,300+to*4);el.style.fontVariantNumeric='tabular-nums';
    const f=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f);else el.textContent=to};requestAnimationFrame(f)};
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.matches&&n.matches('.bigscore b,.cu'))run(n);n.querySelectorAll&&n.querySelectorAll('.bigscore b,.cu').forEach(run)}}).observe(document.body,{childList:true,subtree:true});
})();

/* ========= マイページ ========= */
let calY=0,calM=0,calSel='';
function renderMe(){
  const el=$('#v-me'),p=S.pf;if(!p){el.innerHTML='';return}
  if(!calY){const n=new Date();calY=n.getFullYear();calM=n.getMonth()}if(!calSel)calSel=today();
  const L=questLv(),tc=Object.values(S.cnt).reduce((a,b)=>a+b,0),days=Object.keys(S.cnt).filter(d=>S.cnt[d]>0||S.mins[d]>0).length,ti=myTitle();
  const pad=n=>String(n).padStart(2,'0'),dim=new Date(calY,calM+1,0).getDate(),dow=new Date(calY,calM,1).getDay(),t=today();
  const lv=n=>n<=0?0:n<10?1:n<30?2:n<60?3:4;
  let cells='<i></i>'.repeat(dow),mDays=0,mQ=0;
  for(let d=1;d<=dim;d++){const ds=`${calY}-${pad(calM+1)}-${pad(d)}`,n=S.cnt[ds]||0,mn=S.mins[ds]||0,on=n>0||mn>0;if(on){mDays++;mQ+=n}
    cells+=`<button class="cd c${on?Math.max(1,lv(n)):0}${ds===t?' today':''}${ds===calSel?' sel':''}" data-cd="${ds}"><span>${d}</span></button>`}
  const sd=calSel,sn=S.cnt[sd]||0,so=S.ok[sd]||0,sm=S.mins[sd]||0,[sy,smo,sdd]=sd.split('-').map(Number);
  const det=sn||sm?`${smo}/${sdd}　解いた ${sn}問${sn?`（正解 ${Math.round(so/sn*100)}%）`:''}${sm?`　勉強 ${sm}分`:''}`:`${smo}/${sdd}　記録なし`;
  const row=(h,ic,t2,sub)=>`<a href="#${h}" class="merow"><span class="ic">${svg(ic)}</span><b>${t2}</b><small>${sub||''}</small><i>›</i></a>`;
  el.innerHTML=`<div class="card mepro"><img src="${heroImg(p.hero,p.skin||0,heroStage())}" alt="" style="height:${heroH(86,p)}px"><div class="mepi"><b>${esc(p.nick||'ぼうけんしゃ')}</b><span class="sm mut">Lv.${L.lv}${ti?'　🏅'+esc(ti):''}</span>
    <div class="mest"><span><b>${streak()}</b>連続日</span><span><b>${tc}</b>解いた問題</span><span><b>${days}</b>学習した日</span></div></div></div>
  <div class="card mecal"><div class="row" style="justify-content:space-between"><button class="cnav" data-cm="-1" aria-label="前の月">‹</button><b>${calY}年${calM+1}月</b><button class="cnav" data-cm="1" aria-label="次の月">›</button></div>
    <div class="cwk">${'日月火水木金土'.split('').map(x=>`<span>${x}</span>`).join('')}</div><div class="cgrid">${cells}</div>
    <div class="cdet">${det}</div><div class="sm mut" style="margin-top:4px">この月：${mDays}日学習・${mQ}問</div></div>
  <div class="merows">${row('weak','weak','弱点分析','苦手がわかる')}${row('title','title','称号','集めて飾る')}${row('skin','skin','着せかえ','主人公の服')}${row('record','record','これまでの記録','合計・模擬試験の結果')}${row('settings','settings','設定','ニックネーム・目標・サウンドなど')}</div>`;
}
$('#v-me').addEventListener('click',e=>{
  const c=e.target.closest('[data-cd]');if(c){calSel=c.dataset.cd;renderMe();return}
  const m=e.target.closest('[data-cm]');if(m){calM+=+m.dataset.cm;if(calM<0){calM=11;calY--}if(calM>11){calM=0;calY++}renderMe()}
});

document.querySelector('#tabs a[href="#map"]').addEventListener('click',()=>{if(mapDet){mapDet=null;stView=false;if(location.hash==='#map')renderMap()}});
