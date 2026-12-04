(function(){
'use strict';
var A='assets/dol/';
var stage=document.getElementById('stage'),prog=document.getElementById('prog'),rate=document.getElementById('rate'),skipB=document.getElementById('skip'),sndB=document.getElementById('snd');

/* 테마곡 「아이, 돌겠네!」 126 BPM. 장면 길이는 마디(bar) 단위로 맞춰 컷이 박자에 떨어지게 한다. */
var BPM=126,BEAT=60/BPM,BAR=BEAT*4,OFF=110,FADE_BAR=37;   /* 파형 분석: 첫 박 0.11s, 코러스 히트 24마디(45.82s)·클라이맥스 히트 32마디(61.06s), 37마디(70.6s)에서 브레이크다운 */
var END_AT=null;               /* 엔딩 카드가 뜬 뒤 음악을 서서히 줄인다 */
var music=new Audio(A+'theme.mp3');music.preload='auto';var muted=false;
sndB.onclick=function(){muted=!muted;music.muted=muted;sndB.textContent=muted?'🔇 소리 꺼짐':'🔊 소리 켜짐'};

var CAST={
 eden:['서이든','23세 · 리더','#6b4aa8'],
 taeha:['윤태하','22세 · 메인보컬','#e0894a'],
 jaehyuk:['강재혁','22세 · 메인래퍼','#b03a5b'],
 siwoo:['한시우','20세 · 퍼포먼스','#2f7fc1'],
 dodam:['도담','만 3세 · 특별 출연','#ff4f9a']
};

/* ── helpers ── */
var timers=[];function later(fn,ms){timers.push(setTimeout(fn,ms))}
function show(h){var d=document.createElement('div');d.className='scene';d.innerHTML=h;var old=[].slice.call(stage.children);stage.appendChild(d);setTimeout(function(){old.forEach(function(o){if(o.parentNode)o.parentNode.removeChild(o)})},450);return d}   /* 이전 장면 위로 겹쳐 페이드 → 검은 화면 깜빡임 없음 */
function bg(src,mode,dim,wide){var u='url('+A+src+')';return (wide?'<div class="bgfill" style="background-image:'+u+'"></div>':'')+'<div class="bg '+(mode||'kin')+(wide?' wide':'')+'" style="background-image:'+u+'"></div><div class="dim" style="background:'+(dim||'rgba(0,0,0,.15)')+'"></div>'}
var COLORS=['#ffd23f','#ff4f9a','#49b6ff','#39d6a0','#b794ff','#ff9f43'];
function fx(n){var h='<div class="fx">';for(var i=0;i<n;i++){var w=6+Math.random()*8;h+='<i style="left:'+(Math.random()*100)+'%;width:'+w+'px;height:'+(w*.5)+'px;background:'+COLORS[i%COLORS.length]+';animation-duration:'+(3+Math.random()*4)+'s;animation-delay:-'+(Math.random()*6)+'s"></i>'}return h+'</div>'}
var tc0=0;
function rec(cam){return '<div class="rec"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i><span class="r">REC</span><span class="tc" id="tc">00:00:00:00</span><span class="bat">▮▮▮▯ 76%</span><span class="cam">'+(cam||'CAM 01 · 거실')+'</span></div>'}
function tickTC(){var el=document.getElementById('tc');if(!el)return;var t=Date.now()-tc0+32400000,f=Math.floor(t/40)%25,s=Math.floor(t/1000),p=function(n){return('0'+n).slice(-2)};el.textContent=p(Math.floor(s/3600)%24)+':'+p(Math.floor(s/60)%60)+':'+p(s%60)+':'+p(f)}
setInterval(tickTC,40);
function type(el,txt,sp){var i=0;el.innerHTML='<span></span><i class="cur"></i>';var s=el.firstChild;(function t(){if(i<=txt.length){s.innerHTML=txt.slice(0,i).replace(/\n/g,'<br>');i++;later(t,sp)}})()}
function cap(t,c){return '<div class="cap" style="--c:'+(c||'#7c4fd0')+'">'+t+'</div>'}
function who(id){var c=CAST[id];return '<div class="who" style="--c:'+c[2]+'"><b>'+c[0]+'</b><span>'+c[1]+'</span></div>'}

/* ── scene factories ── */
function sOpen(){return function(){show(fx(10)+'<div class="big"><div class="sm" style="animation-delay:.1s">ON:U TV ORIGINAL</div><div style="animation-delay:.45s">아이돌 넷이면</div><div class="hl" style="animation-delay:1.1s">애 하나쯤 거뜬하지!</div></div>')}}
function sQuestion(q,cam){return function(){var s=show(bg('group-suits.jpg','pan','rgba(20,12,40,.72)',true)+rec(cam)+'<div class="qt"><small>PRE-INTERVIEW</small><div id="ty"></div></div>');type(s.querySelector('#ty'),q,65)}}
function sInterview(id,img,ans,stamp){return function(){show(bg(img,'kin','linear-gradient(180deg,rgba(0,0,0,.25),transparent 40%,rgba(0,0,0,.5))')+rec('CAM 02 · 사전 인터뷰')+who(id)+(stamp?'<div class="stamp">'+stamp+'</div>':'')+cap('“'+ans+'”',CAST[id][2]))}}
function sBig(lines,src,dim){return function(){var h=lines.map(function(l,i){var k=l.charAt(0);var cls=k==='!'?' class="hl"':k==='~'?' class="sm"':k==='^'?' class="pk"':'';return '<div'+cls+' style="animation-delay:'+(.1+i*.5)+'s">'+l.replace(/^[!~^]/,'')+'</div>'}).join('');show((src?bg(src,'kout',dim||'rgba(30,15,60,.62)',true):'')+fx(18)+'<div class="big">'+h+'</div>')}}
function sKid(){return function(){show(bg('dodam-interview.jpg','kin','linear-gradient(180deg,rgba(0,0,0,.2),transparent 45%,rgba(0,0,0,.45))')+rec('CAM 03 · 첫 인터뷰')+who('dodam')+'<div class="emo" style="right:8%;top:30%">⭐</div><div class="emo" style="left:8%;top:44%;animation-delay:.3s">🧸</div>'+cap('“형아들이랑 <em>노올 거야!</em>”','#ff4f9a')+'<div class="wipe"></div>')}}
function sScene(img,stamp,text,c,emo,cam,wide){return function(){show(bg(img,'kin','linear-gradient(180deg,rgba(0,0,0,.2),transparent 40%,rgba(0,0,0,.45))',wide)+rec(cam||'CAM 01 · 거실')+(stamp?'<div class="stamp">'+stamp+'</div>':'')+(emo?'<div class="emo" style="left:10%;top:28%">'+emo+'</div>':'')+cap(text,c)+'<div class="flash"></div>')}}
function sMontage(list,step){return function(){var at=0;var h=list.map(function(x,i){var md=step*(x[2]||1),d=at;at+=md;return '<div'+(i?'':' class="first"')+' style="animation-delay:'+d+'s;--md:'+md+'s"><b style="background-image:url('+A+x[0]+')"></b><span class="mc">'+(x[1]||'')+'</span></div>'}).join('');show('<div class="mont">'+h+'</div>'+fx(14))}}
function sSigns(list,step){return function(){var h=list.map(function(x,i){var u='url('+A+x[0]+')';return '<div class="sg'+(i?'':' first')+'" style="animation-delay:'+(i*step)+'s;--md:'+step+'s"><i style="background-image:'+u+'"></i><b style="background-image:'+u+'"></b><span class="mc">'+x[1]+'</span></div>'}).join('');show('<div class="mont">'+h+'</div>'+fx(14))}}
function sGrid(capTxt){return function(){var ids=['eden','taeha','jaehyuk','siwoo','dodam'];var h=ids.map(function(id,i){return '<div class="'+(id==='dodam'?'kid':'')+'" style="animation-delay:'+(.4+i*.22)+'s"><img src="'+A+id+'-'+(id==='dodam'?'face':'promo')+'.jpg" alt=""><span>'+CAST[id][0]+'</span></div>'}).join('');show('<div class="dim" style="background:radial-gradient(circle at 50% 40%,#3a2366,#140b26 75%)"></div>'+fx(26)+'<div class="grid">'+h+'</div><div class="gridcap" style="animation-delay:1.7s">'+capTxt+'</div>')}}
function sTitle(){return function(){show('<div class="dim" style="background:radial-gradient(circle at 50% 45%,#fff3c4,#ffd6ea 55%,#c9b6ff)"></div>'+fx(60)+'<div class="tt"><div class="logo">아이,<br>돌<small>(dol)</small>겠네!</div><div class="t3" style="color:#5a33a3;text-shadow:0 2px 0 #fff">VEL0REN × 도담 · 30일 육아 리얼리티</div></div><div class="flash"></div>')}}

/* ── 예고 스크립트: [마디 수, 장면] — 파형 기준 구간: 인트로 0~4(베이스 없음) / 벌스 4~16 / 빌드업 16~24 / 코러스 24~32 / 클라이맥스 32~37 ── */
var T=[
 [4,sOpen()],
 [2,sQuestion('Q. 세 살 아이와 한 달,\n육아 자신 있으세요?','CAM 02 · 사전 인터뷰')],
 [1.5,sInterview('eden','eden-promo.jpg','계획은 다 세워 왔습니다. 시간표까지.','리더')],
 [1.5,sInterview('taeha','taeha-promo.jpg','애들이 저 좋아하는 편이에요. …아마도?','메인보컬')],
 [1.5,sInterview('jaehyuk','jaehyuk-promo.jpg','세 살? 그 정도는 껌이죠. 제가 또 애들 눈높이거든요.','메인래퍼')],
 [1.5,sInterview('siwoo','siwoo-promo.jpg','……열심히 하겠습니다.','막내')],
 [2,sBig(['~그리고 오늘,','세 살 장난꾸러기가','!숙소에 도착했다'],'dodam-camera.jpg','rgba(30,15,60,.55)')],
 [2,sKid()],
 [2,sScene('eden-scene.jpg','D+1 · 거실','정리 끝난 거실에… <em>블록 대습격</em>','#6b4aa8','🧱')],
 [1.5,sScene('jaehyuk-scene.jpg','D+2 · 밥 먹는 시간','자, 아~ <em>비행기 들어갑니다~</em>','#b03a5b','🥄','CAM 04 · 주방')],
 [1.5,sScene('taeha-scene.jpg','D+3 · 그림책','그림책 낭독 <em>17회차</em>','#e0894a','📖','CAM 01 · 거실')],
 [1.5,sScene('siwoo-scene.jpg','D+4 · 낮잠 시간','잠깐 쉬다가… <em>카메라에 걸림</em>','#2f7fc1','😳','CAM 05 · 소파')],
 [1.5,sBig(['서툴러도,','^매일이 처음이라'],'group-read.jpg','rgba(30,15,60,.5)')],
 [4,sMontage([['dodam-hide.jpg','장난감은 어디로?'],['dodam-snack.jpg','간식 타임'],['dodam-sticker.jpg','별 스티커 습격'],['group-blocks.jpg','블록 지뢰밭'],['dodam-doll.jpg','토끼 인형 재우기'],['dodam-sleepy.jpg','꾸벅…꾸벅…'],['dodam-park.jpg','바람개비 산책',2]],BAR/2)],
 [2,sGrid('네 명의 아이돌, 그리고 <span style="color:#ffd23f">한 명의 꼬마</span>')],
 [2,sSigns([['sign-eden.jpg','서이든'],['sign-taeha.jpg','윤태하'],['sign-jaehyuk.jpg','강재혁'],['sign-siwoo.jpg','한시우']],BAR/2)],
 [3,sBig(['~지금, 숙소에서','!촬영 중','^곧 만나요!'],'group-plush.jpg','rgba(30,15,60,.5)')]
];

/* ── playback: 음악 시계 기준으로 장면을 넘긴다 ── */
var raf=0,idx=0,starts=[],total=0,startWall=0,useMusic=true;
(function(){var at=OFF;T.forEach(function(s){starts.push(at);at+=s[0]*BAR*1000});total=at})();
var lastMT=-1,lastMW=0;
function clock(){
 if(useMusic&&music.currentTime>0){
  var mt=music.currentTime,now=Date.now();
  if(mt!==lastMT){lastMT=mt;lastMW=now;startWall=now-mt*1000}
  else if(now-lastMW>1500){useMusic=false}               /* 음원이 멈추거나 버퍼링이면 벽시계로 이어서 진행 */
  if(useMusic)return mt*1000;
 }
 return Date.now()-startWall;
}
var tickIv=0;
function loop(){
 cancelAnimationFrame(raf);
 var t=clock();
 while(idx<T.length&&t>=starts[idx]){var dur=T[idx][0]*BAR;T[idx][1]();prog.style.transition='width '+dur+'s linear';prog.style.width=((starts[idx]+dur*1000)/total*100)+'%';idx++}
 if(idx>=T.length&&t>=total){clearInterval(tickIv);endCard(false);return}
 raf=requestAnimationFrame(loop);
}
function fade(){if(music.paused)return;var v=music.volume-.04;if(v<=0){music.pause();music.volume=1;return}music.volume=v;later(fade,120)}
function endCard(fromSkip){
 clearInterval(tickIv); cancelAnimationFrame(raf);clear();skipB.style.display='none';prog.style.transition='none';prog.style.width='100%';
 if(fromSkip){try{music.currentTime=total/1000;if(music.paused&&!muted)music.play()}catch(e){}}
 later(fade,Math.max(1500,OFF+FADE_BAR*BAR*1000-clock()));   /* 음악이 37마디에서 내려앉을 때 페이드 */
 show(bg('group-mat.jpg','kin','rgba(40,20,80,.45)',true)+fx(30)+'<div class="end"><div class="lg"><b>ON:U</b> TV ORIGINAL</div><h1>아이, 돌<small>(dol)</small>겠네!</h1><div class="ko">VEL0REN × 도담 · 30일 육아 리얼리티</div><div class="d">돌(dol)아버리기 일보 직전, 네 남자의 좌충우돌 육아일기</div><div class="st"><i></i>지금 숙소에서 촬영 중</div>'+
  '<div class="btns"><a class="go" href="index.html">프로그램 소개 보러 가기</a><button class="rp" id="replay">↻ 예고 다시 보기</button></div></div>');
 document.getElementById('replay').onclick=play;
}
function clear(){timers.forEach(clearTimeout);timers=[]}
function play(){
 cancelAnimationFrame(raf);clear();idx=0;skipB.style.display='';rate.className='rate all';rate.textContent='ALL';tc0=Date.now();
 prog.style.transition='none';prog.style.width='0';music.volume=1;music.muted=muted;useMusic=true;
 var q=new URLSearchParams(location.search);
 if(q.has('scene')){T[+q.get('scene')][1]();return}          /* 확인용: ?scene=N 한 장면 고정(음악 없음) */
 var at=+(q.get('at')||0);                                   /* 확인용: ?at=초 부터 재생 */
 startWall=Date.now()-at*1000;
 try{music.currentTime=at}catch(e){}
 lastMT=-1;lastMW=Date.now();
 var p=music.play();if(p&&p.then)p.then(function(){if(at>0&&music.currentTime<at-0.5){useMusic=false;startWall=Date.now()-(at+music.currentTime)*1000}});if(p&&p.catch)p.catch(function(){useMusic=false;startWall=Date.now()-at*1000});
 clearInterval(tickIv);tickIv=setInterval(function(){if(idx<=T.length&&!document.hidden)loop()},250);
 loop();
}
skipB.onclick=function(){endCard(true)};
document.addEventListener('visibilitychange',function(){if(document.hidden&&!music.paused){music.pause();music.__r=true}else if(!document.hidden&&music.__r){music.__r=false;lastMW=Date.now();music.play()}});

/* ── start screen: 이미지·음원 미리 불러오기 ── */
var imgs=['dodam-snack','dodam-doll','sign-eden','sign-taeha','sign-jaehyuk','sign-siwoo','eden-promo','taeha-promo','jaehyuk-promo','siwoo-promo','dodam-camera','dodam-interview','eden-scene','jaehyuk-scene','taeha-scene','siwoo-scene','group-read','dodam-hide','group-mat','dodam-sticker','group-blocks','group-plush','dodam-sleepy','dodam-park','dodam-face','group-suits'].map(function(n){return n+'.jpg'});
var need=imgs.length+1,done=0,btn=document.getElementById('playBtn'),pbi=document.getElementById('pbi');
btn.disabled=true;
function one(){done++;pbi.style.width=(done/need*100)+'%';if(done>=need)ready()}
imgs.forEach(function(s){var im=new Image();im.onload=im.onerror=one;im.src=A+s});
var mOnce=false;function mDone(){if(!mOnce){mOnce=true;one()}}
music.addEventListener('canplaythrough',mDone);music.addEventListener('error',mDone);music.load();
var isReady=false;function ready(){if(isReady)return;isReady=true;btn.disabled=false;btn.querySelector('span').textContent=btn.getAttribute('data-label')}
setTimeout(ready,12000);
btn.onclick=function(){document.getElementById('start').classList.add('hide');play()};
if(new URLSearchParams(location.search).has('scene')){document.getElementById('start').classList.add('hide');play()}
})();
