/* Apple風さわり心地：押した瞬間の反応・ごほうびの粒（app.js のあとに読む） */
(function(){
  'use strict';
  var PRESS='button,a.qgi,#tabs a,.merow,.opt,.wn,.storybtn,[data-a],[data-fa],[role=button]';
  var SOUND='#tabs a,.qgi,.btn,.merow,.wn,.storybtn';
  var cur=null;
  var buzz=function(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
  var clear=function(){if(cur){cur.classList.remove('pressing');cur=null}};
  /* 指がふれた その瞬間に、見た目と音を出す（clickを待たない） */
  document.addEventListener('pointerdown',function(e){
    if(e.button>0)return;
    var t=e.target.closest&&e.target.closest(PRESS);
    if(!t||t.disabled)return;
    clear();cur=t;t.classList.add('pressing');
    if(t.matches(SOUND)&&window.SND&&SND.se&&t.id!=='sndbtn'){SND.se('tap');t.dataset.tp=String(performance.now());buzz(5)}
  },{passive:true,capture:true});
  /* 指を外へずらしたら取り消し */
  document.addEventListener('pointermove',function(e){
    if(!cur)return;var r=cur.getBoundingClientRect();
    if(e.clientX<r.left-14||e.clientX>r.right+14||e.clientY<r.top-14||e.clientY>r.bottom+14)clear();
  },{passive:true,capture:true});
  ['pointerup','pointercancel','dragstart','blur'].forEach(function(n){addEventListener(n,clear,true)});
  addEventListener('scroll',clear,{passive:true,capture:true});
  document.addEventListener('visibilitychange',clear);

  /* 粒：使い回しの小さな点。8〜20個、0.3〜0.6秒で消える */
  var pool=[];
  function dot(){var d=pool.pop();if(!d){d=document.createElement('i');d.className='fxp'}return d}
  function burst(x,y,n,colors){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    for(var i=0;i<n;i++){
      var d=dot(),a=Math.random()*Math.PI*2,s=50+Math.random()*90,life=300+Math.random()*300;
      d.style.background=colors[i%colors.length];document.body.appendChild(d);
      var an=d.animate([
        {transform:'translate('+(x-3)+'px,'+(y-3)+'px) scale(1)',opacity:1},
        {transform:'translate('+(x-3+Math.cos(a)*s)+'px,'+(y-3+Math.sin(a)*s-30)+'px) scale(.2)',opacity:0}
      ],{duration:life,easing:'cubic-bezier(.2,.7,.3,1)'});
      (function(d){an.onfinish=function(){d.remove();if(pool.length<60)pool.push(d)}})(d);
    }
  }
  window.FX={burst:burst,buzz:buzz};
  var GOLD=['#f6c46a','#f2a33a','#ffe9b0','#ffffff'],RED=['#ff7a63','#d4452e'];
  /* 正解・不正解・クリアを見はる */
  var seen=new WeakSet();
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.type==='attributes'){
        var el=m.target;if(!el.classList||seen.has(el))return;
        if(el.classList.contains('okp')){seen.add(el);var r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,12,GOLD);buzz(8)}
        else if(el.classList.contains('ngp')){seen.add(el);buzz(14)}
      }else{
        m.addedNodes.forEach(function(n){
          if(n.nodeType!==1)return;
          var w=n.matches&&n.matches('.qclear.win')?n:(n.querySelector&&n.querySelector('.qclear.win'));
          if(w&&!seen.has(w)){seen.add(w);setTimeout(function(){burst(innerWidth/2,innerHeight*.3,20,GOLD);buzz(12)},180)}
        });
      }
    });
  }).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true,childList:true});
})();
