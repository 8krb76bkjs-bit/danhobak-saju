'use strict';
/* 단호박 도령 — 공유하기 (사이트 링크 공유 / 결과 리포트 전문 공유) */
var SHARE_SITE_URL='https://8krb76bkjs-bit.github.io/danhobak-saju/';
var SHARE_SITE_TITLE='단호박 도령의 뼈때리는 사주';
var SHARE_SITE_PITCH='단호박 도령한테 사주 팩폭 당하고 왔어 🔥 너도 봐봐';
var SHARE_SITE_FOOTER='👉 나도 사주 보러 가기: '+SHARE_SITE_URL;
var SHARE_TOAST_LINK='공유 링크가 복사됐어요! 카톡이나 문자에 붙여넣어 보세요.';
var SHARE_TOAST_RESULT='결과 전체가 복사됐어요! 카톡이나 문자에 붙여넣어 보세요.';
var SHARE_TOAST_FAIL='복사하지 못했어요. 다시 한 번 눌러 보거나 주소창의 링크를 복사해 보세요.';
var SHARE_TOAST_EMPTY='아직 공유할 결과가 없어요. 결과를 먼저 봐 줘.';
var shareToastTimer=null,shareToastHideTimer=null;

function showShareToast(msg){
  var t=$('shareToast');
  if(!t)return;
  if(shareToastHideTimer){clearTimeout(shareToastHideTimer);shareToastHideTimer=null;}
  t.textContent=msg;
  t.hidden=false;
  t.classList.remove('show');
  void t.offsetWidth;
  t.classList.add('show');
  if(shareToastTimer)clearTimeout(shareToastTimer);
  shareToastTimer=setTimeout(function(){
    t.classList.remove('show');
    shareToastHideTimer=setTimeout(function(){t.hidden=true;},280);
  },2800);
}

function copyTextToClipboard(text){
  return new Promise(function(resolve){
    function viaExec(){
      var ok=false,ta=null;
      try{
        ta=document.createElement('textarea');
        ta.value=text;
        ta.setAttribute('readonly','');
        ta.style.position='fixed';
        ta.style.top='0';
        ta.style.left='-9999px';
        ta.style.opacity='0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try{ta.setSelectionRange(0,ta.value.length);}catch(e){}
        ok=document.execCommand('copy');
      }catch(e){ok=false;}
      if(ta&&ta.parentNode)ta.parentNode.removeChild(ta);
      resolve(!!ok);
    }
    if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
      try{
        navigator.clipboard.writeText(text).then(function(){resolve(true);},function(){viaExec();});
      }catch(e){viaExec();}
    }else{
      viaExec();
    }
  });
}

function tryNativeShare(data,onFail){
  if(typeof navigator==='undefined'||typeof navigator.share!=='function')return false;
  var p;
  try{p=navigator.share(data);}catch(err){if(onFail)onFail(err);return true;}
  if(p&&typeof p.then==='function'){
    p.then(function(){announce('공유 창을 열었다.');}).catch(function(err){
      if(err&&(err.name==='AbortError'||err.message==='Share canceled'||err.message==='Share cancel'))return;
      if(onFail)onFail(err);
    });
  }
  return true;
}

function copySiteLink(){
  copyTextToClipboard(SHARE_SITE_PITCH+'\n'+SHARE_SITE_URL).then(function(ok){
    showShareToast(ok?SHARE_TOAST_LINK:SHARE_TOAST_FAIL);
  });
}
function copyShareUrlOnly(){
  copyTextToClipboard(SHARE_SITE_URL).then(function(ok){
    showShareToast(ok?SHARE_TOAST_LINK:SHARE_TOAST_FAIL);
  });
}
function copyResultText(text){
  copyTextToClipboard(text).then(function(ok){
    showShareToast(ok?SHARE_TOAST_RESULT:SHARE_TOAST_FAIL);
  });
}
function shareSite(){
  var data={title:SHARE_SITE_TITLE,text:SHARE_SITE_PITCH,url:SHARE_SITE_URL};
  var used=tryNativeShare(data,copySiteLink);
  if(!used)copySiteLink();
}

/* ---------- 결과 리포트 텍스트 조합 (개인정보 제외, 본문 전체 + 링크) ---------- */
function buildFortuneShareText(){
  if(!state.report||!state.chart)return '';
  var c=state.chart,rep=state.report,out=[];
  out.push('🎃 단호박 도령의 뼈때리는 사주');
  out.push('5단계 팩폭 리포트');
  out.push('');
  out.push('💬 한마디');
  out.push(oneLiner(c));
  rep.stages.forEach(function(st,i){
    out.push('');
    out.push('━━━━━━━━━━━━━━');
    out.push(st.emoji+' '+(i+1)+'단계 · '+st.title+' — '+st.sub);
    out.push('━━━━━━━━━━━━━━');
    st.blocks.forEach(function(b){
      out.push('');
      out.push('▸ '+b.k);
      if(b.h&&b.h!==b.t)out.push(b.h);
      out.push(b.t);
    });
  });
  out.push('');
  out.push('━━━━━━━━━━━━━━');
  out.push(SHARE_SITE_FOOTER);
  return out.join('\n');
}

function buildTodayShareText(){
  var f=state.todayF;
  if(!f)return '';
  var out=[];
  out.push('🎃 단호박 도령의 오늘의 점사');
  out.push('');
  out.push('📅 '+f.y+'년 '+f.mo+'월 '+f.d+'일 ('+weekdayOf({y:f.y,mo:f.mo,d:f.d})+') · '+f.pillar+' ('+STEM_KO[f.stem]+BRANCH_KO[f.branch]+'일)');
  out.push('점수 '+f.score+'점 · '+(f.tone==='good'?'흐름 좋음':(f.tone==='bad'?'조심':'무난')));
  var chips=(f.chips||[]).map(function(ch){return ch.sipsin?(ch.text+' · '+ch.sipsin):ch.text;});
  if(chips.length)out.push('구성: '+chips.join(' / '));
  out.push('');
  out.push('💬 '+f.line+' '+doryDailyTag(f));
  out.push('');
  out.push('⚠️ 오늘 조심할 것');
  out.push(f.warn);
  out.push('');
  out.push('🚀 오늘 치고 나갈 것');
  out.push(f.push);
  out.push('');
  out.push('🍀 행운: 색 '+f.lucky.color+' · 방향 '+f.lucky.dir+' · 기운 '+f.lucky.el+'('+EL_HANJA[f.lucky.el]+')');
  out.push(f.lucky.action);
  out.push('');
  out.push('🔮 오늘의 단호박 부적 카드 — 「'+f.card.key+'」 '+f.card.hanja);
  out.push(f.card.rule);
  out.push(f.card.text);
  out.push('');
  out.push('━━━━━━━━━━━━━━');
  out.push(SHARE_SITE_FOOTER);
  return out.join('\n');
}

function buildWaveShareText(){
  if(!state.report||!state.report.years)return '';
  var y=state.report.years,out=[];
  out.push('🎃 단호박 도령의 2027 정미년 신년운세');
  out.push('');
  out.push('丁未 '+y.year+' 정미년 · '+ANIMALS[y.branch]+'('+BRANCHES[y.branch]+')띠 세운');
  var tone=y.score>=64?'치고 나갈 해':(y.score>=52?'무난한 해':(y.score>=42?'버티는 해':'조심할 해'));
  out.push('점수 '+y.score+'점 · '+tone);
  if(y.chips&&y.chips.length)out.push('신호: '+y.chips.map(function(x){return x.text;}).join(' / '));
  out.push('');
  out.push('💬 '+y.verdict);
  if(y.notes&&y.notes.length){
    out.push('');
    out.push('📌 2027 세운 포인트');
    y.notes.forEach(function(n){out.push('• '+n);});
  }
  if(y.fields&&y.fields.length){
    y.fields.forEach(function(f){
      out.push('');
      out.push('━━━━━━━━━━━━━━');
      out.push('['+f.seal+'] '+f.label);
      out.push('━━━━━━━━━━━━━━');
      out.push(f.h);
      out.push(f.t);
    });
  }
  var dae=$('waveDaeun');
  if(dae&&dae.textContent&&dae.textContent.trim()&&dae.textContent.trim()!=='—'){
    out.push('');
    out.push('🔄 대운 흐름');
    out.push(dae.textContent.trim());
  }
  out.push('');
  out.push('📈 2027 월별 기운 파동');
  y.months.forEach(function(m){
    out.push('');
    out.push('· '+m.month+'월 '+m.pillar+' ('+m.dateText+') — '+m.nar.score+'점 · '+m.nar.stemSip);
    out.push('  '+m.nar.lines[0]);
    out.push('  '+m.nar.lines[1]);
  });
  out.push('');
  out.push('━━━━━━━━━━━━━━');
  out.push(SHARE_SITE_FOOTER);
  return out.join('\n');
}

function anonCompatText(s,name,alias,aliasHasBatchim){
  var t=String(s==null?'':s);
  if(!name)return t;
  var pairs=aliasHasBatchim
    ?[['은','은'],['는','은'],['이','이'],['가','이'],['을','을'],['를','을'],['과','과'],['와','과'],['의','의']]
    :[['은','는'],['는','는'],['이','가'],['가','가'],['을','를'],['를','를'],['과','와'],['와','와'],['의','의']];
  pairs.forEach(function(p){t=t.split(name+p[0]).join(alias+p[1]);});
  t=t.split(name).join(alias);
  return t;
}
function buildCompatShareText(){
  var res=state.compatResult;
  if(!res||!res.A||!res.B)return '';
  var A=res.A,B=res.B;
  var aName=A.name||'',bName=B.name||'';
  function anon(s){
    var t=anonCompatText(s,aName,'나',false);
    if(bName&&bName!==aName)t=anonCompatText(t,bName,'상대',false);
    return t;
  }
  var out=[];
  out.push('🎃 단호박 도령의 2인 정곡 궁합');
  out.push('');
  out.push('💘 연애 궁합 '+res.love+'점 — '+res.loveWord);
  out.push('🤝 일·협업 궁합 '+res.work+'점 — '+res.workWord);
  out.push('');
  out.push('구성: '+res.chips.map(function(x){return x.text;}).join(' / '));
  out.push('나 — 일간 '+STEMS[A.dS]+'('+EL_HANJA[A.dayEl]+') · 일지 '+BRANCHES[A.dB]+' / 상대 — 일간 '+STEMS[B.dS]+'('+EL_HANJA[B.dayEl]+') · 일지 '+BRANCHES[B.dB]);
  out.push('');
  out.push('🔥 둘이 붙으면 왜 터지나');
  out.push(anon(res.three.why));
  out.push('');
  out.push('💥 누가 더 참다가 폭발하나');
  out.push(anon(res.three.explode));
  out.push('');
  out.push('🧭 오래 가는 현실 팁');
  out.push(anon(res.three.tip));
  out.push('');
  out.push('━━━━━━━━━━━━━━');
  out.push(SHARE_SITE_FOOTER);
  return out.join('\n');
}

function getResultSharePayload(kind){
  if(kind==='fortune')return{title:'단호박 도령의 뼈때리는 사주 — 5단계 팩폭 리포트',text:buildFortuneShareText()};
  if(kind==='today')return{title:'단호박 도령의 오늘의 점사',text:buildTodayShareText()};
  if(kind==='wave')return{title:'단호박 도령의 2027 정미년 신년운세',text:buildWaveShareText()};
  if(kind==='compat')return{title:'단호박 도령의 2인 정곡 궁합',text:buildCompatShareText()};
  return{title:SHARE_SITE_TITLE,text:''};
}

function shareResult(kind){
  var payload=getResultSharePayload(kind);
  if(!payload||!payload.text){showShareToast(SHARE_TOAST_EMPTY);return;}
  var data={title:payload.title,text:payload.text};
  var used=tryNativeShare(data,function(){copyResultText(payload.text);});
  if(!used)copyResultText(payload.text);
}

function shareButtonsHtml(kind){
  return '<div class="share-actions">'
    +'<button type="button" class="btn btn-share" data-share="'+kind+'"><span class="share-ic" aria-hidden="true">🔗</span>결과 공유하기</button>'
    +'<button type="button" class="btn btn-ghost btn-copyresult" data-copyresult="'+kind+'">본문 복사</button>'
    +'<button type="button" class="btn btn-ghost btn-copylink" data-copylink="'+kind+'">링크만 복사</button>'
    +'</div>';
}

function copyResultOnly(kind){
  var payload=getResultSharePayload(kind);
  if(!payload||!payload.text){showShareToast(SHARE_TOAST_EMPTY);return;}
  copyResultText(payload.text);
}

document.addEventListener('click',function(e){
  var el=e.target&&e.target.closest?e.target.closest('[data-share],[data-copylink],[data-copyresult]'):null;
  if(!el)return;
  e.preventDefault();
  if(el.hasAttribute('data-copylink')){copyShareUrlOnly();return;}
  if(el.hasAttribute('data-copyresult')){copyResultOnly(el.getAttribute('data-copyresult'));return;}
  var kind=el.getAttribute('data-share');
  if(kind==='site'){shareSite();return;}
  shareResult(kind);
});
