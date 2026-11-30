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
    if(!text || typeof speechSynthesis==='undefined'){
      alert('Trình duyệt chưa hỗ trợ đọc tiếng Trung (speechSynthesis).'); return;
    }
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='zh-CN'; u.rate=(typeof rate==='number'&&isFinite(rate))?rate:getSpeed();
    const vs=speechSynthesis.getVoices()||[];
    const v=vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith('zh-cn'))||vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith('zh'));
    if(v) u.voice=v;
    if(btn){ btn.classList.add('on'); u.onend=()=>btn.classList.remove('on'); }
    speechSynthesis.speak(u);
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

  function renderScore(result){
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
