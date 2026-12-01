/* Pinyin lookup, speech synthesis, recognition, ELSA-style syllable scoring */
(function(w){
  const TONE_MARKS={
    'ā':'a1','á':'a2','ǎ':'a3','à':'a4',
    'ē':'e1','é':'e2','ě':'e3','è':'e4',
    'ī':'i1','í':'i2','ǐ':'i3','ì':'i4',
    'ō':'o1','ó':'o2','ǒ':'o3','ò':'o4',
    'ū':'u1','ú':'u2','ǔ':'u3','ù':'u4',
    'ǖ':'ü1','ǘ':'ü2','ǚ':'ü3','ǜ':'ü4'
  };
  function toneOf(py){
    if(!py) return 0;
    if(/[āēīōūǖ]/.test(py)) return 1;
    if(/[áéíóúǘ]/.test(py)) return 2;
    if(/[ǎěǐǒǔǚ]/.test(py)) return 3;
    if(/[àèìòùǜ]/.test(py)) return 4;
    return 0; /* neutral */
  }
  function bare(py){
    if(!py) return '';
    let s=py.toLowerCase();
    Object.keys(TONE_MARKS).forEach(k=>{ s=s.split(k).join(TONE_MARKS[k][0]); });
    return s.replace(/[0-9]/g,'').replace(/[’']/g,'');
  }
  function onlyHan(s){ return (s||'').replace(/[^\u4e00-\u9fff]/g,''); }

  function wordPy(word){
    const D=w.HN_DATA||{};
    if(D.wordPy && D.wordPy[word]) return D.wordPy[word];
    return null;
  }
  function charPy(ch){
    const D=w.HN_DATA||{};
    if(D.charPy && D.charPy[ch]) return D.charPy[ch];
    return '';
  }
  /* Greedy longest-word then char */
  function toPinyinList(hanzi){
    const D=w.HN_DATA||{};
    const words=Object.keys(D.wordPy||{}).sort((a,b)=>b.length-a.length);
    const s=hanzi||'';
    const out=[];
    let i=0;
    while(i<s.length){
      const c=s[i];
      if(c<'\u4e00'||c>'\u9fff'){ i++; continue; }
      let hit=null;
      for(const w0 of words){
        if(w0.length>=1 && s.startsWith(w0,i)){ hit=w0; break; }
      }
      if(hit && hit.length>1){
        const py=D.wordPy[hit];
        const syls=splitPyStr(py);
        const chars=[...hit].filter(ch=>ch>='\u4e00'&&ch<='\u9fff');
        if(chars.length===syls.length){
          chars.forEach((ch,k)=>out.push({ch,py:syls[k]}));
        } else {
          [...hit].forEach(ch=>{ if(ch>='\u4e00'&&ch<='\u9fff') out.push({ch,py:charPy(ch)||py}); });
        }
        i+=hit.length;
      } else {
        out.push({ch:c, py:charPy(c)});
        i++;
      }
    }
    return out;
  }
  function splitPyStr(py){
    if(!py) return [];
    if(/[\s/]/.test(py)) return py.split(/[\s/]+/).filter(Boolean);
    /* light split: already spaced preferred; fallback whole token */
    return [py];
  }
  function pinyinLine(hanzi){
    return toPinyinList(hanzi).map(x=>x.py||'?').join(' ');
  }

  /* --- synthesis --- */
  function getSpeed(){
    try{ return (HNStore.load().settings.speed)||0.9; }catch(e){return 0.9}
  }
  function speak(text, btn, rate){
    return new Promise(resolve=>{
      if(!text || typeof speechSynthesis==='undefined'){
        try{ alert('Trình duyệt chưa hỗ trợ đọc tiếng Trung (speechSynthesis).'); }catch(e){}
        resolve(false); return;
      }
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(text);
      u.lang='zh-CN'; u.rate=(typeof rate==='number'&&isFinite(rate))?rate:getSpeed();
      const vs=speechSynthesis.getVoices()||[];
      const v=vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith('zh-cn'))||vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith('zh'));
      if(v) u.voice=v;
      const done=()=>{ if(btn) btn.classList.remove('on'); resolve(true); };
      if(btn) btn.classList.add('on');
      u.onend=done;
      u.onerror=done;
      try{ speechSynthesis.speak(u); }catch(e){ done(); }
    });
  }
  function stopSpeak(){ if(typeof speechSynthesis!=='undefined') speechSynthesis.cancel(); }

  /* --- recognition --- */
  function Recognition(){
    return w.SpeechRecognition||w.webkitSpeechRecognition||null;
  }
  function canRecognize(){
    return !!Recognition();
  }
  function isSecure(){
    return location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1';
  }
  function listenOnce(opts){
    return new Promise((resolve,reject)=>{
      const R=Recognition();
      if(!R){ reject({code:'no-api'}); return; }
      const rec=new R();
      rec.lang=(opts&&opts.lang)||'zh-CN';
      rec.interimResults=false;
      rec.maxAlternatives=3;
      rec.continuous=false;
      let done=false;
      const finish=(fn,val)=>{ if(done) return; done=true; try{rec.stop()}catch(e){}; fn(val); };
      rec.onresult=ev=>{
        const alt=[...ev.results[0]].map(a=>({text:a.transcript,conf:a.confidence}));
        finish(resolve,{text:alt[0].text, alts:alt});
      };
      rec.onerror=ev=>finish(reject,{code:ev.error||'error'});
      rec.onend=()=>{ if(!done) finish(reject,{code:'no-speech'}); };
      try{ rec.start(); }catch(e){ finish(reject,{code:'start-fail',err:e}); }
    });
  }

  /* --- scoring like ELSA colors per syllable --- */
  function align(target, recognized){
    /* Levenshtein backtrace */
    const a=[...target], b=[...recognized];
    const n=a.length,m=b.length;
    const dp=Array.from({length:n+1},()=>Array(m+1).fill(0));
    const op=Array.from({length:n+1},()=>Array(m+1).fill(''));
    for(let i=0;i<=n;i++){dp[i][0]=i;op[i][0]='D';}
    for(let j=0;j<=m;j++){dp[0][j]=j;op[0][j]='I';}
    op[0][0]='';
    for(let i=1;i<=n;i++){
      for(let j=1;j<=m;j++){
        if(a[i-1]===b[j-1]){ dp[i][j]=dp[i-1][j-1]; op[i][j]='M'; }
        else {
          const sub=dp[i-1][j-1]+1, del=dp[i-1][j]+1, ins=dp[i][j-1]+1;
          const best=Math.min(sub,del,ins);
          dp[i][j]=best;
          op[i][j]= best===sub?'S': best===del?'D':'I';
        }
      }
    }
    const pairs=[];
    let i=n,j=m;
    while(i>0||j>0){
      const o=op[i][j];
      if(o==='M'||o==='S'){ pairs.push({t:a[i-1],r:b[j-1],op:o}); i--; j--; }
      else if(o==='D'){ pairs.push({t:a[i-1],r:'',op:'D'}); i--; }
      else { pairs.push({t:'',r:b[j-1],op:'I'}); j--; }
    }
    return pairs.reverse();
  }

  function scoreUtterance(targetZh, recognizedZh){
    const tList=toPinyinList(targetZh);
    const rList=toPinyinList(onlyHan(recognizedZh));
    const tChars=tList.map(x=>x.ch);
    const rChars=rList.map(x=>x.ch);
    const rMap={};
    rList.forEach(x=>{ rMap[x.ch]=x; });
    const pairs=align(tChars,rChars);
    /* rebuild pinyin for recognized chars */
    const rPy={};
    rList.forEach(x=>rPy[x.ch]=(rPy[x.ch]||x.py));
    let iR=0;
    const syls=[];
    /* walk pairs, attach pinyin from lists in order */
    let ti=0, ri=0;
    /* Use lists in sequence instead of only align chars — better: zip via pairs */
    const tQ=tList.slice();
    const rQ=rList.slice();
    pairs.forEach(p=>{
      const t=p.op==='I'?null:tQ.shift();
      const r=p.op==='D'?null:rQ.shift();
      if(!t) return;
      const tpy=t.py||'';
      const rpy=r? (r.py||charPy(r.ch)) : '';
      let band='red', score=0, tip='Chưa khớp âm này.';
      if(p.op==='M' && t.ch===(r&&r.ch)){
        band='green'; score=100; tip='Đúng chữ.';
      } else if(r && bare(tpy) && bare(tpy)===bare(rpy)){
        if(toneOf(tpy)!==toneOf(rpy) && toneOf(tpy) && toneOf(rpy)){
          band='yellow'; score=62; tip='Đúng vần, thanh điệu khác (cần '+toneOf(tpy)+', nhận được thanh '+toneOf(rpy)+').';
        } else {
          band='yellow'; score=75; tip='Cùng pinyin (có thể đúng âm, khác chữ).';
        }
      } else if(r && tpy && rpy){
        const tb=bare(tpy), rb=bare(rpy);
        const tInit=tb.slice(0,2).replace(/[aeiouvü].*/,'') || tb[0];
        /* rough initial */
        const init=(s)=>{
          const m=s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcswy])/);
          return m?m[1]:'';
        };
        const fin=(s)=>s.slice(init(s).length);
        if(init(tb)===init(rb) && init(tb)){
          band='yellow'; score=45; tip='Đúng thanh mẫu, sai vận mẫu hoặc thanh điệu.';
        } else if(fin(tb) && fin(tb)===fin(rb)){
          band='yellow'; score=45; tip='Đúng vận mẫu, sai thanh mẫu.';
        } else {
          band='red'; score=10; tip='Khác âm. Mẫu: '+tpy+' · nhận: '+(rpy||r.ch);
        }
      } else {
        band='red'; score=0; tip='Không nhận ra âm này. Hãy nghe mẫu rồi nói lại.';
      }
      syls.push({
        ch:t.ch, py:tpy, rec:r?r.ch:'', recPy:rpy, band, score, tip, tone:toneOf(tpy)
      });
    });
    const overall=syls.length? Math.round(syls.reduce((a,b)=>a+b.score,0)/syls.length) : 0;
    return {
      overall, syls,
      recognized: recognizedZh,
      target: targetZh,
      targetPy: pinyinLine(targetZh)
    };
  }

  function colorFor(score){
    if(score>=85) return 'green';
    if(score>=60) return 'yellow';
    return 'red';
  }

  function renderScore(result, opts){
    const pct=result.overall;
    const band=colorFor(pct);
    const chips=result.syls.map(s=>
      `<span class="syl ${s.band}" title="${esc(s.tip)}"><b class="zh">${esc(s.ch)}</b><small>${esc(s.py||'')}</small></span>`
    ).join('');
    const tips=result.syls.filter(s=>s.band!=='green').slice(0,6).map(s=>
      `<li><span class="zh">${esc(s.ch)}</span> (${esc(s.py||'?')}): ${esc(s.tip)}</li>`
    ).join('');
    return `<div class="score-block band-${band}">
      <div class="ring ${band}"><span>${pct}</span><small>%</small></div>
      <div class="syl-row">${chips}</div>
      <p class="rec-line">Hệ thống nhận: <span class="zh">${esc(result.recognized||'—')}</span></p>
      ${tips?`<ul class="tips">${tips}</ul>`: `<p class="ok-msg">Rất tốt — các âm đều khớp.</p>`}
      <div class="flex score-actions" style="justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px">
        ${playBtn(result.target,'Nghe mẫu')}
        ${(opts&&opts.audioUrl)?`<button type="button" class="btn sm ghost" data-act="mic-replay-me" data-url="${esc(opts.audioUrl)}">Nghe lại tôi</button>`:''}
        <button type="button" class="btn sm" data-act="mic-retry">Thử lại</button>
      </div>
    </div>`;
  }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function playBtn(text, label){
    const t=esc(text);
    return `<button type="button" class="play" title="${label||'Nghe mẫu'}" onclick="HNSpeech.speak(this.getAttribute('data-zh'),this)" data-zh="${t}">▶</button>`;
  }

  w.HNSpeech={
    toneOf,bare,onlyHan,toPinyinList,pinyinLine,charPy,wordPy,
    speak,stopSpeak,getSpeed,canRecognize,isSecure,listenOnce,
    scoreUtterance,colorFor,renderScore,playBtn,esc
  };
})(window);


/* Press-and-hold recognition (mobile) */
(function(w){
  const S=w.HNSpeech; if(!S) return;
  S.listenHold=function(opts){
    const R=S.canRecognize() && (w.SpeechRecognition||w.webkitSpeechRecognition);
    let rec=null, done=false, acc='';
    const handlers={onresult:null,onerror:null,onend:null};
    function finish(fn,val){ if(done) return; done=true; try{ if(rec) rec.stop(); }catch(e){} if(fn) fn(val); }
    return {
      start(){
        return new Promise((resolve,reject)=>{
          if(!R){ reject({code:'no-api'}); return; }
          const Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;
          rec=new Ctor();
          rec.lang=(opts&&opts.lang)||'zh-CN';
          rec.interimResults=true;
          rec.maxAlternatives=3;
          rec.continuous=true;
          rec.onresult=ev=>{
            let text='';
            for(let i=0;i<ev.results.length;i++){
              text+=ev.results[i][0].transcript;
            }
            acc=text;
            if(handlers.onresult) handlers.onresult({text, isFinal: ev.results[ev.results.length-1].isFinal});
          };
          rec.onerror=ev=>{
            const err={code:ev.error||'error'};
            if(handlers.onerror) handlers.onerror(err);
            if(ev.error!=='no-speech') finish(reject, err);
          };
          rec.onend=()=>{
            if(handlers.onend) handlers.onend({text:acc});
            finish(resolve, {text:acc});
          };
          try{ rec.start(); }catch(e){ finish(reject,{code:'start-fail',err:e}); }
        });
      },
      stop(){ try{ if(rec) rec.stop(); }catch(e){} },
      on(ev,fn){ handlers[ev]=fn; }
    };
  };
})(window);

/* ELSA-style tap-to-talk: tap start, auto-stop on silence, tap again to stop, optional MediaRecorder */
(function(w){
  const S=w.HNSpeech; if(!S) return;
  const SILENCE_MS=1600;
  const MAX_MS=15000;
  const st={active:false, card:null, btn:null, rec:null, mr:null, stream:null, chunks:[], audioUrl:null, text:'', timer:null, maxTimer:null, starting:false};

  function hint(card, msg){
    const el=card && card.querySelector('.mic-hint');
    if(el) el.textContent=msg;
  }
  function live(card, text, show){
    const el=card && card.querySelector('.mic-live');
    if(!el) return;
    if(!show || !text){ el.hidden=true; el.textContent=''; return; }
    el.hidden=false; el.textContent=text;
  }
  function setState(card, mode){
    if(!card) return;
    card.setAttribute('data-mic', mode||'ready');
    const btn=card.querySelector('.mic-btn');
    if(btn){
      btn.classList.toggle('hot', mode==='listening');
      btn.classList.toggle('scoring', mode==='scoring');
      btn.setAttribute('aria-label', mode==='listening'?'Đang nghe, nhấn để dừng': mode==='scoring'?'Đang chấm':'Nhấn để nói');
    }
  }
  function revoke(){
    if(st.audioUrl){ try{ URL.revokeObjectURL(st.audioUrl); }catch(e){} st.audioUrl=null; }
  }
  function stopStream(){
    if(st.stream){ try{ st.stream.getTracks().forEach(t=>t.stop()); }catch(e){} st.stream=null; }
    st.mr=null;
  }
  function clearTimers(){
    if(st.timer){ clearTimeout(st.timer); st.timer=null; }
    if(st.maxTimer){ clearTimeout(st.maxTimer); st.maxTimer=null; }
  }
  function bumpSilence(){
    if(st.timer) clearTimeout(st.timer);
    st.timer=setTimeout(()=>{ if(st.active) stopMic(false); }, SILENCE_MS);
  }

  async function startRecorder(){
    if(!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && w.MediaRecorder)) return;
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!st.active){ stream.getTracks().forEach(t=>t.stop()); return; }
      st.stream=stream; st.chunks=[];
      let mime='';
      if(MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) mime='audio/webm;codecs=opus';
      else if(MediaRecorder.isTypeSupported('audio/webm')) mime='audio/webm';
      else if(MediaRecorder.isTypeSupported('audio/mp4')) mime='audio/mp4';
      st.mr=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
      st.mr.ondataavailable=e=>{ if(e.data&&e.data.size) st.chunks.push(e.data); };
      st.mr.start();
    }catch(e){ st.mr=null; }
  }
  function finishRecorder(){
    return new Promise(resolve=>{
      if(!st.mr || st.mr.state==='inactive'){ resolve(st.audioUrl); return; }
      st.mr.onstop=()=>{
        try{
          if(st.chunks.length){
            revoke();
            const blob=new Blob(st.chunks, {type:st.mr.mimeType||'audio/webm'});
            st.audioUrl=URL.createObjectURL(blob);
          }
        }catch(e){}
        stopStream();
        resolve(st.audioUrl);
      };
      try{ st.mr.stop(); }catch(e){ stopStream(); resolve(st.audioUrl); }
    });
  }

  function errorTip(err){
    const code=(err&&err.code)||err||'';
    if(code==='not-allowed'||code==='service-not-allowed'||code==='permission-denied')
      return 'Trình duyệt đang chặn micro. Vào biểu tượng khóa / Cài đặt trang → cho phép Micro, rồi thử lại.';
    if(code==='audio-capture'||code==='no-device')
      return 'Không tìm thấy micro. Kiểm tra quyền và thiết bị thu âm.';
    if(code==='network')
      return 'Nhận dạng giọng của Chrome cần mạng lần này. Khi không có mạng, hãy gõ câu hoặc tự chấm.';
    if(code==='no-api')
      return 'Trình duyệt này chưa hỗ trợ nhận dạng giọng tiếng Trung (thường gặp trên iPhone Safari). Hãy gõ câu bên dưới, hoặc dùng Chrome trên Android / máy tính.';
    if(code==='no-speech'||code==='aborted')
      return 'Chưa nhận được lời nói. Nhấn mic, nói rõ rồi dừng — hoặc gõ câu.';
    return 'Không nhận được lời nói. Thử lại, hoặc gõ câu / tự chấm.';
  }

  function emitResult(card, text, audioUrl){
    const zh=card.getAttribute('data-zh')||'';
    const mode=card.getAttribute('data-mode')||'speak';
    const ev=new CustomEvent('hn-mic-result', {bubbles:true, detail:{text, audioUrl, zh, mode, card}});
    card.dispatchEvent(ev);
    if(w.HNSpeech.onUtterance && HNSpeech.onUtterance(card, {text, audioUrl, zh, mode})===true) return;
    /* default: score against data-zh */
    if(mode==='convo') return;
    const slot=card.querySelector('.result-slot');
    if(!text){
      if(slot) slot.innerHTML='<div class="notice">Chưa kịp nghe. Nhấn mic, nói rõ, máy sẽ tự dừng khi bạn ngừng nói.</div>'+(w.HNApp&&HNApp.selfBtns?HNApp.selfBtns():'');
      setState(card,'ready'); hint(card,'Nhấn mic để nói · nói xong máy tự dừng');
      return;
    }
    const result=S.scoreUtterance(zh, text);
    if(w.HNApp && HNApp.applyMicResult) HNApp.applyMicResult(card, result, audioUrl);
    else if(slot) slot.innerHTML=S.renderScore(result,{audioUrl:audioUrl});
    setState(card,'ready'); hint(card,'Nhấn mic để nói lại');
  }

  async function startMic(btn, opts){
    const card=btn.closest('.speak-card')||btn.closest('[data-zh]');
    if(!card) return;
    if(st.active && st.card===card){ stopMic(false); return; }
    if(st.active) await stopMic(true);
    if(!S.isSecure() || !S.canRecognize()){
      const slot=card.querySelector('.result-slot');
      if(slot) slot.innerHTML='<div class="notice">'+S.esc(errorTip(!S.isSecure()?'no-https': 'no-api'))+'</div>';
      const fb=card.querySelector('.type-fallback'); if(fb) fb.open=true;
      return;
    }
    st.active=true; st.starting=true; st.card=card; st.btn=btn; st.text=''; st.chunks=[];
    setState(card,'listening');
    hint(card, (opts&&opts.auto)?'Đang nghe… hãy đáp lại · nhấn mic để dừng':'Đang nghe… hãy nói · nhấn lần nữa để dừng');
    live(card,'',false);
    const slot=card.querySelector('.result-slot');
    if(slot) slot.innerHTML='';
    startRecorder();
    const Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;
    const rec=new Ctor();
    st.rec=rec;
    rec.lang='zh-CN';
    rec.interimResults=true;
    rec.maxAlternatives=3;
    rec.continuous=true;
    rec.onresult=ev=>{
      let text='';
      for(let i=0;i<ev.results.length;i++) text+=ev.results[i][0].transcript;
      st.text=text;
      live(card, text, true);
      bumpSilence();
    };
    rec.onerror=ev=>{
      const code=ev.error||'error';
      if(code==='no-speech' || code==='aborted') return;
      if(st.card===card){
        const slot=card.querySelector('.result-slot');
        if(slot) slot.innerHTML='<div class="notice">'+S.esc(errorTip(code))+'</div>';
        const fb=card.querySelector('.type-fallback'); if(fb && (code==='not-allowed'||code==='no-api')) fb.open=true;
      }
    };
    rec.onend=()=>{
      /* if still marked active, recognition ended on its own (silence) */
      if(st.active && st.card===card) stopMic(false, true);
    };
    try{ rec.start(); st.starting=false; bumpSilence(); }
    catch(e){
      st.starting=false; st.active=false;
      setState(card,'ready');
      const slot=card.querySelector('.result-slot');
      if(slot) slot.innerHTML='<div class="notice">'+S.esc(errorTip(e&&e.code||'start-fail'))+'</div>';
      stopStream();
      return;
    }
    st.maxTimer=setTimeout(()=>{ if(st.active) stopMic(false); }, MAX_MS);
  }

  async function stopMic(discard, fromRecEnd){
    if(!st.active && !st.starting) return;
    const card=st.card, text=st.text, btn=st.btn;
    st.active=false;
    clearTimers();
    if(card) setState(card,'scoring');
    if(card) hint(card,'Đang chấm…');
    if(!fromRecEnd){ try{ if(st.rec) st.rec.stop(); }catch(e){} }
    st.rec=null;
    const audioUrl=discard?null:await finishRecorder();
    if(discard){ stopStream(); if(card){ setState(card,'ready'); hint(card,'Nhấn mic để nói · nói xong máy tự dừng'); live(card,'',false);} return; }
    live(card,'',false);
    emitResult(card, text, audioUrl);
  }

  function toggleMic(btn, opts){
    const card=btn && (btn.closest('.speak-card')||btn.closest('[data-zh]'));
    if(st.active && st.card===card){ stopMic(false); return; }
    startMic(btn, opts||{});
  }

  function replayMe(url){
    if(!url) return;
    try{
      if(typeof speechSynthesis!=='undefined') speechSynthesis.cancel();
      const a=new Audio(url);
      a.play().catch(()=>{});
    }catch(e){}
  }

  function speakCardHTML(zh, py, vi, attrs){
    const pinyin=py||S.pinyinLine(zh);
    const extra=attrs||{};
    const data=Object.keys(extra).filter(k=>extra[k]!=null&&extra[k]!=='').map(k=>' data-'+k+'="'+S.esc(String(extra[k]))+'"').join('');
    const can=S.canRecognize() && S.isSecure();
    return '<div class="speak-stage speak-card" data-zh="'+S.esc(zh)+'" data-py="'+S.esc(pinyin)+'"'+data+'>'+
      (zh?'<div class="target zh">'+S.esc(zh)+'</div>':'')+
      (pinyin?'<div class="tpy">'+S.esc(pinyin)+'</div>':'')+
      (vi?'<p class="muted">'+S.esc(vi)+'</p>':'')+
      '<div class="flex" style="justify-content:center;margin-top:6px">'+S.playBtn(zh,'Nghe mẫu')+'</div>'+
      '<div class="mic-wrap">'+
        '<div class="mic-rings" aria-hidden="true"><i></i><i></i></div>'+
        '<button type="button" class="mic-btn" data-act="mic-tap" aria-label="Nhấn để nói">🎤</button>'+
        '<div class="mic-hint">'+(can?'Nhấn mic để nói · nói xong máy tự dừng':'Nhấn để xem hướng dẫn · hoặc gõ câu bên dưới')+'</div>'+
        '<div class="mic-live muted" hidden></div>'+
      '</div>'+
      '<div class="legend"><span><i class="g"></i>Đúng</span><span><i class="y"></i>Sai thanh / gần</span><span><i class="r"></i>Chưa khớp</span></div>'+
      '<div class="result-slot"></div>'+
      '<details class="hint-box type-fallback"><summary>Gõ câu nếu không dùng được micro</summary>'+
        '<p class="muted">Trên iPhone (Safari) nhận dạng giọng tiếng Trung thường không có. Hãy dùng Chrome trên Android, hoặc gõ chữ Hán / pinyin.</p>'+
        '<input class="search mic-type" placeholder="Gõ chữ Hán hoặc pinyin…" autocomplete="off">'+
        '<button type="button" class="btn block" data-act="mic-type">Chấm câu đã gõ</button>'+
      '</details></div>';
  }

  function handleAct(act, t){
    if(act==='mic-tap'){ toggleMic(t); return true; }
    if(act==='mic-retry'){
      const card=t.closest('.speak-card'); if(!card) return true;
      const slot=card.querySelector('.result-slot'); if(slot) slot.innerHTML='';
      const btn=card.querySelector('.mic-btn');
      if(btn) toggleMic(btn);
      return true;
    }
    if(act==='mic-replay-me'){ replayMe(t.getAttribute('data-url')); return true; }
    if(act==='mic-type'){
      const card=t.closest('.speak-card'); if(!card) return true;
      const inp=card.querySelector('.mic-type');
      const text=inp?inp.value.trim():'';
      emitResult(card, text, null);
      return true;
    }
    return false;
  }

  S.listenTap={startMic,stopMic,toggleMic};
  S.toggleMic=toggleMic;
  S.replayMe=replayMe;
  S.speakCardHTML=speakCardHTML;
  S.handleMicAct=handleAct;
  S.micErrorTip=errorTip;
  S.startListeningOn=function(card, opts){
    const btn=card && card.querySelector('.mic-btn');
    if(btn) startMic(btn, opts||{auto:true});
  };
})(window);
