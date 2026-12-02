/* Neural TTS playback, karaoke timings, prefetch, reference-meta loader. */
(function(w){
  'use strict';

  let current=null, currentBtn=null, currentZh='', currentWords=null, currentLoop=null;
  const metaCache={};
  const kara={wrap:null, lines:[], i:0, a:null, b:null, loop:false, timer:null};

  function normText(t){ return String(t||'').trim(); }
  function indexObj(){ return w.HN_AUDIO_INDEX||{}; }
  function indexMap(){ const idx=indexObj(); return idx.map||{}; }
  function voiceKey(){
    try{
      if(w.HNStore && HNStore.getVoice) return HNStore.getVoice();
      const v=(HNStore.load().settings||{}).voice;
      return v==='m'?'m':'f';
    }catch(e){ return 'f'; }
  }
  function voiceLabel(){
    const id=voiceKey();
    const v=(indexObj().voices||{})[id];
    return v&&v.label?v.label:(id==='m'?'Giọng nam':'Giọng nữ');
  }
  function hashFor(text){
    const map=indexMap();
    const t=normText(text);
    if(!t) return null;
    if(map[t]) return map[t];
    const compact=t.replace(/[\s，。！？、；：""''“”‘’（）()\u3000]/g,'');
    return map[compact]||null;
  }
  function urlFor(text, kind){
    const h=hashFor(text);
    if(!h) return null;
    const vk=voiceKey();
    if(kind==='json' || kind==='meta') return './audio/meta/'+vk+'/'+h+'.json';
    return './audio/'+vk+'/'+h+'.mp3';
  }
  function has(text){ return !!hashFor(text); }
  function getSpeed(){
    try{
      const s=Number((w.HNStore?HNStore.load().settings:{}).speed);
      return (isFinite(s)&&s>0)?s:1;
    }catch(e){ return 1; }
  }

  function emit(name, detail){
    try{ w.dispatchEvent(new CustomEvent(name,{detail:detail||{}})); }catch(e){}
  }

  function stop(opts){
    opts=opts||{};
    if(current){
      try{ current.onended=null; current.onerror=null; current.ontimeupdate=null; current.pause(); }catch(e){}
      current=null;
    }
    if(currentBtn){ try{ currentBtn.classList.remove('on'); }catch(e){} currentBtn=null; }
    currentZh=''; currentWords=null; currentLoop=null;
    if(typeof speechSynthesis!=='undefined') try{ speechSynthesis.cancel(); }catch(e){}
    if(!opts.keepKara){
      kara.wrap=null; kara.lines=[]; kara.i=0;
    }
    clearHighlights();
    emit('hn-audio-stop', {});
  }

  function clearHighlights(){
    document.querySelectorAll('.kara-on').forEach(el=>el.classList.remove('kara-on'));
    document.querySelectorAll('.kara-w.on').forEach(el=>el.classList.remove('on'));
  }

  function highlightAt(t){
    if(currentWords && currentWords.length){
      document.querySelectorAll('.kara-w').forEach(el=>{
        const a=Number(el.getAttribute('data-t')), d=Number(el.getAttribute('data-d'));
        const on=isFinite(a)&&t>=a-0.04 && t<=a+(isFinite(d)&&d>0?d:0.28)+0.05;
        el.classList.toggle('on', on);
      });
    }
  }

  function fillWordSpans(root, words, zh){
    if(!root) return;
    const targets=root.querySelectorAll('.kara-zh[data-zh="'+cssEsc(zh)+'"], .kara-zh');
    const list=targets.length?targets:[];
    if(!list.length && root.classList && root.classList.contains('kara-zh')) list.push(root);
    /* also the line itself */
    const line=root.classList&&root.classList.contains('line')?root:root.querySelector('.line[data-zh="'+cssEsc(zh)+'"]');
    (list.length?list:[]).forEach(el=>{
      if(!words || !words.length){ return; }
      if(el.getAttribute('data-kara-built')===zh) return;
      el.setAttribute('data-kara-built', zh);
      el.innerHTML=words.map(w=>{
        const txt=w.text||'';
        return '<span class="kara-w" data-t="'+w.t+'" data-d="'+w.dur+'">'+esc(txt)+'</span>';
      }).join('');
    });
  }
  function cssEsc(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/"/g,'\\"'); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function playFile(url, opts){
    opts=opts||{};
    return new Promise(resolve=>{
      stop({keepKara:!!opts.keepKara});
      const a=new Audio();
      current=a;
      currentZh=opts.zh||'';
      currentWords=opts.words||null;
      currentLoop=opts.loop?{a:opts.a||0, b:opts.b}:null;
      a.preload='auto';
      try{ a.preservesPitch=true; a.mozPreservesPitch=true; a.webkitPreservesPitch=true; }catch(e){}
      const rate=(typeof opts.rate==='number'&&isFinite(opts.rate)&&opts.rate>0)?opts.rate:getSpeed();
      a.playbackRate=rate;
      if(opts.btn){ currentBtn=opts.btn; opts.btn.classList.add('on'); }
      if(opts.lineEl) opts.lineEl.classList.add('kara-on');
      a.ontimeupdate=function(){
        const t=a.currentTime;
        if(currentLoop && currentLoop.b!=null && t>=currentLoop.b-0.02){
          try{ a.currentTime=currentLoop.a||0; }catch(e){}
          return;
        }
        highlightAt(t);
        if(opts.onTime) opts.onTime(t, a.duration||0);
        emit('hn-audio-time', {zh:currentZh, t:t, duration:a.duration||0, words:currentWords});
      };
      const done=(ok)=>{
        if(current===a) current=null;
        if(opts.btn) opts.btn.classList.remove('on');
        if(opts.lineEl) opts.lineEl.classList.remove('kara-on');
        emit('hn-audio-end', {zh:opts.zh||'', ok:!!ok});
        resolve(!!ok);
      };
      a.onended=()=>done(true);
      a.onerror=()=>done(false);
      a.src=url;
      const p=a.play();
      emit('hn-audio-start', {zh:currentZh, words:currentWords, url:url});
      if(p&&p.catch) p.catch(()=>done(false));
    });
  }

  function fallbackTTS(text, btn, rate){
    return new Promise(resolve=>{
      if(!text || typeof speechSynthesis==='undefined'){
        resolve(false); return;
      }
      try{ speechSynthesis.cancel(); }catch(e){}
      const u=new SpeechSynthesisUtterance(text);
      u.lang='zh-CN';
      u.rate=(typeof rate==='number'&&isFinite(rate)&&rate>0)?rate:getSpeed();
      const vs=speechSynthesis.getVoices()||[];
      const prefer=voiceKey()==='m'
        ? (x=>/male|yunxi|yunyang|yunjian|kangkang|male/i.test((x.name||'')+(x.voiceURI||'')))
        : (x=>/female|xiaoxiao|xiaoyi|huihui|yaoyao|female/i.test((x.name||'')+(x.voiceURI||'')));
      const zh=vs.filter(x=>x.lang&&x.lang.toLowerCase().startsWith('zh'));
      const v=zh.find(prefer)||zh.find(x=>/zh-cn/i.test(x.lang))||zh[0]||vs.find(x=>x.lang&&x.lang.toLowerCase().startsWith('zh'));
      if(v) u.voice=v;
      const done=()=>{ if(btn) btn.classList.remove('on'); resolve(true); };
      if(btn) btn.classList.add('on');
      u.onend=done; u.onerror=done;
      try{ speechSynthesis.speak(u); }catch(e){ done(); }
    });
  }

  function refMeta(text){
    const url=urlFor(text,'json');
    if(!url) return Promise.resolve(null);
    const key=voiceKey()+'|'+url;
    if(metaCache[key]) return Promise.resolve(metaCache[key]);
    return fetch(url).then(r=>r.ok?r.json():null).then(j=>{
      if(j) metaCache[key]=j;
      return j||null;
    }).catch(()=>null);
  }

  function findFillRoot(zh){
    const nodes=document.querySelectorAll('.line[data-zh], .kara-zh[data-zh]');
    for(let i=0;i<nodes.length;i++){
      if((nodes[i].getAttribute('data-zh')||'')===zh){
        return nodes[i].closest('.line')||nodes[i];
      }
    }
    return null;
  }
  function speak(text, btn, rate, extra){
    extra=extra||{};
    const zh=normText(text);
    const url=urlFor(zh);
    if(url){
      return refMeta(zh).then(meta=>{
        const root=extra.fillRoot||extra.lineEl||findFillRoot(zh);
        if(root){
          fillWordSpans(root, (meta&&meta.w)||[], zh);
          if(!extra.lineEl && root.classList && root.classList.contains('line')) extra.lineEl=root;
        }
        const loop=!!extra.loop;
        let a=extra.a, b=extra.b;
        if(loop && (a==null||b==null) && meta){
          a=0; b=(meta.dur||0)+0.05;
        }
        return playFile(url, {
          btn:btn, rate:rate, zh:zh, words:(meta&&meta.w)||null,
          loop:loop, a:a, b:b, onTime:extra.onTime, lineEl:extra.lineEl, keepKara:extra.keepKara
        }).then(ok=>{
          if(ok) return true;
          return fallbackTTS(zh, btn, rate);
        });
      });
    }
    return fallbackTTS(zh, btn, rate);
  }

  function prefetch(texts, onProg){
    const uniq=[];
    const seen={};
    (texts||[]).forEach(t=>{
      const h=hashFor(t);
      if(!h||seen[h]) return;
      seen[h]=1;
      uniq.push(t);
    });
    let i=0, ok=0, fail=0;
    function next(){
      if(i>=uniq.length) return Promise.resolve();
      const t=uniq[i++];
      const u=urlFor(t);
      const m=urlFor(t,'json');
      return Promise.all([
        fetch(u).then(r=>{ if(r.ok) ok++; else fail++; }).catch(()=>{ fail++; }),
        m?fetch(m).catch(()=>null):Promise.resolve()
      ]).then(()=>{
        if(onProg) onProg(i, uniq.length, ok, fail);
        return next();
      });
    }
    return Promise.all([next(), next(), next()]).then(()=>({ok, fail, total:uniq.length, voice:voiceKey()}));
  }

  /* ----- dialogue karaoke ----- */
  function collectLines(wrap){
    return [...wrap.querySelectorAll('.line[data-zh]')].map((el,i)=>({
      el, i, zh:el.getAttribute('data-zh')||''
    })).filter(x=>x.zh);
  }
  function playDialogue(wrap, opts){
    opts=opts||{};
    stop();
    kara.wrap=wrap;
    kara.lines=collectLines(wrap);
    kara.loop=!!opts.loop;
    if(opts.a!=null) kara.a=Number(opts.a);
    if(opts.b!=null) kara.b=Number(opts.b);
    if(kara.a==null) kara.a=0;
    if(kara.b==null) kara.b=kara.lines.length-1;
    kara.a=Math.max(0, Math.min(kara.a, kara.lines.length-1));
    kara.b=Math.max(kara.a, Math.min(kara.b, kara.lines.length-1));
    kara.i=kara.a;
    return playKaraNext();
  }
  function playKaraNext(){
    if(!kara.wrap || !kara.lines.length) return Promise.resolve(false);
    if(kara.i>kara.b){
      if(kara.loop){ kara.i=kara.a; }
      else { stop(); return Promise.resolve(true); }
    }
    const ln=kara.lines[kara.i];
    if(!ln){ stop(); return Promise.resolve(false); }
    return speak(ln.zh, null, getSpeed(), {lineEl:ln.el, fillRoot:ln.el, keepKara:true}).then(ok=>{
      if(!kara.wrap) return ok;
      kara.i++;
      return playKaraNext();
    });
  }
  function playLine(el, loop){
    if(!el) return Promise.resolve(false);
    const zh=el.getAttribute('data-zh')||'';
    return speak(zh, null, getSpeed(), {lineEl:el, fillRoot:el, loop:!!loop, keepKara:false});
  }
  function markAB(wrap, which, lineEl){
    const lines=collectLines(wrap);
    const i=lines.findIndex(x=>x.el===lineEl);
    if(i<0) return;
    if(which==='a') wrap.setAttribute('data-ab-a', String(i));
    else wrap.setAttribute('data-ab-b', String(i));
    lines.forEach((ln,j)=>{
      ln.el.classList.toggle('ab-a', String(j)===wrap.getAttribute('data-ab-a'));
      ln.el.classList.toggle('ab-b', String(j)===wrap.getAttribute('data-ab-b'));
    });
  }
  function playAB(wrap){
    let a=Number(wrap.getAttribute('data-ab-a'));
    let b=Number(wrap.getAttribute('data-ab-b'));
    if(!isFinite(a)) a=0;
    if(!isFinite(b)) b=collectLines(wrap).length-1;
    if(b<a){ const t=a; a=b; b=t; }
    return playDialogue(wrap, {a,b, loop:true});
  }

  w.HNAudio={
    urlFor, hashFor, has, speak, stop, playFile, refMeta, prefetch,
    voiceKey, voiceLabel, getSpeed, playDialogue, playLine, playAB, markAB,
    fillWordSpans, currentZh:()=>currentZh
  };
})(window);
