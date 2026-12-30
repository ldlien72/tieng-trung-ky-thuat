/* Luyện nghe / viết / đọc / nhớ / hội thoại đối đáp */
(function(w){
  const esc=s=>HNSpeech.esc(s);
  function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
  function pick(a,n){return shuffle(a).slice(0,Math.min(n,a.length));}
  function onlyHan(s){return HNSpeech.onlyHan(s);}
  function isSecure(){return HNSpeech.isSecure();}
  function lesson(n){return (w.HN_DATA&&HN_DATA.lessons||{})[String(n)];}
  function allLessonNums(){return Object.keys((w.HN_DATA&&HN_DATA.lessons)||{}).map(Number).sort((a,b)=>a-b);}

  /* ---------- lexicon (textbook + Excel bổ sung) ---------- */
  let _lex=null;
  function lex(){
    if(_lex) return _lex;
    const map=new Map();
    function add(h,p,v,src,bonus){
      if(!h) return;
      const prev=map.get(h);
      if(!prev || (!prev.v && v) || (prev.bonus && !bonus)){
        map.set(h,{h,p:p||'',v:v||'',src:src||'',bonus:!!bonus});
      }
    }
    const D=w.HN_DATA||{};
    Object.keys(D.wordPy||{}).forEach(h=>add(h,D.wordPy[h],'','wordPy',false));
    allLessonNums().forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.vocab||[]).forEach(v=>add(v.hanzi,v.py,v.vi,'bai'+n,false));
      (L.bonus||[]).forEach(v=>add(v.hanzi,v.py,v.vi,'bosung'+n,true));
    });
    const decks=(w.HN_EXTRA&&HN_EXTRA.decks)||{};
    Object.keys(decks).forEach(lv=>{
      (decks[lv]||[]).forEach(it=>add(it.h,it.p,it.v,'excel-'+lv,true));
    });
    const words=[...map.keys()].sort((a,b)=>b.length-a.length);
    _lex={map,words};
    return _lex;
  }
  function lookup(h){
    const L=lex();
    const hit=L.map.get(h);
    if(hit) return hit;
    return {h,p:HNSpeech.pinyinLine(h),v:'',src:'',bonus:false};
  }
  function segment(zh){
    const L=lex();
    const s=zh||'';
    const out=[];
    let i=0;
    while(i<s.length){
      const ch=s[i];
      if(ch<'\u4e00'||ch>'\u9fff'){
        let j=i+1;
        while(j<s.length && (s[j]<'\u4e00'||s[j]>'\u9fff')) j++;
        out.push({t:s.slice(i,j),isWord:false});
        i=j; continue;
      }
      let hit=null;
      for(const w0 of L.words){
        if(w0.length && s.startsWith(w0,i)){ hit=w0; break; }
      }
      if(hit){ out.push({t:hit,isWord:true,info:lookup(hit)}); i+=hit.length; }
      else { out.push({t:ch,isWord:true,info:lookup(ch)}); i++; }
    }
    return out;
  }

  /* ---------- pools ---------- */
  function textbookVocab(includeBonus){
    const out=[];
    allLessonNums().forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.vocab||[]).forEach(v=>out.push({hanzi:v.hanzi,py:v.py,vi:v.vi,src:'textbook',lesson:n,bonus:false,x:null}));
      if(includeBonus) (L.bonus||[]).forEach(v=>out.push({hanzi:v.hanzi,py:v.py,vi:v.vi,src:'bosung',lesson:n,bonus:true,x:null}));
    });
    return out;
  }
  function extraDeck(lv){
    const arr=((w.HN_EXTRA&&HN_EXTRA.decks)||{})[lv]||[];
    return arr.map(it=>({hanzi:it.h,py:it.p,vi:it.v,src:'excel-'+lv,lesson:null,bonus:true,x:it.x||null,lv}));
  }
  function textbookLines(){
    const out=[];
    allLessonNums().forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.dialogues||[]).forEach(d=>(d.lines||[]).forEach(ln=>{
        if(onlyHan(ln.zh)) out.push({zh:ln.zh,py:ln.py,vi:ln.vi,who:ln.who,lesson:n,title:d.title,bonus:false,src:'textbook'});
      }));
    });
    return out;
  }
  function extraExamples(levels, limit){
    const out=[];
    (levels||['hsk1','hsk2']).forEach(lv=>{
      extraDeck(lv).forEach(it=>{
        if(it.x && it.x.zh && onlyHan(it.x.zh)){
          out.push({zh:it.x.zh,py:it.x.py||'',vi:it.x.vi||it.vi,who:'',lesson:null,title:'bổ sung · '+lv.toUpperCase(),bonus:true,src:'excel-'+lv});
        }
      });
    });
    return typeof limit==='number'?pick(out,limit):out;
  }
  function readingPassages(){
    const out=[];
    allLessonNums().forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.dialogues||[]).forEach((d,i)=>{
        const lines=d.lines||[];
        if(!lines.length) return;
        out.push({
          id:'bai'+n+'-'+i,
          title:'Bài '+n+' · '+(d.title||L.title_zh),
          zhTitle:L.title_zh,
          level:n<=5?1:n<=10?2:3,
          bonus:false, lesson:n, src:'textbook',
          lines:lines.map(ln=>({who:ln.who,zh:ln.zh,py:ln.py,vi:ln.vi}))
        });
      });
    });
    /* short Excel example passages, HSK 1–2 default */
    pick(extraExamples(['hsk1'], 40), 12).forEach((ex,i)=>{
      out.push({
        id:'ex-hsk1-'+i, title:'Đoạn ngắn bổ sung · HSK 1', zhTitle:'', level:1, bonus:true, lesson:null, src:'excel-hsk1',
        lines:[{who:'',zh:ex.zh,py:ex.py,vi:ex.vi}]
      });
    });
    return out;
  }

  /* ---------- pinyin / fuzzy ---------- */
  function stripToneNum(s){
    return String(s||'').toLowerCase().replace(/[üv]/g,'u').replace(/[0-9]/g,'').replace(/[^a-z]/g,'');
  }
  function barePy(s){
    if(!s) return '';
    let t=String(s).toLowerCase();
    const marks={'ā':'a','á':'a','ǎ':'a','à':'a','ē':'e','é':'e','ě':'e','è':'e','ī':'i','í':'i','ǐ':'i','ì':'i','ō':'o','ó':'o','ǒ':'o','ò':'o','ū':'u','ú':'u','ǔ':'u','ù':'u','ǖ':'u','ǘ':'u','ǚ':'u','ǜ':'u','ü':'u'};
    Object.keys(marks).forEach(k=>{ t=t.split(k).join(marks[k]); });
    return t.replace(/[0-9\s'’·.\-_,，。！？、]/g,'');
  }
  function pyMatch(input, target){
    const a=barePy(input), b=barePy(target);
    if(!a||!b) return 0;
    if(a===b) return 100;
    if(stripToneNum(input)===stripToneNum(target) || a===barePy(target)) return 92;
    const d=lev(a,b);
    const m=Math.max(a.length,b.length);
    return Math.max(0, Math.round((1-d/m)*100));
  }
  function lev(a,b){
    a=String(a); b=String(b);
    const n=a.length,m=b.length;
    if(!n) return m; if(!m) return n;
    const dp=new Array(m+1);
    for(let j=0;j<=m;j++) dp[j]=j;
    for(let i=1;i<=n;i++){
      let prev=dp[0]; dp[0]=i;
      for(let j=1;j<=m;j++){
        const tmp=dp[j];
        dp[j]=a[i-1]===b[j-1]?prev:Math.min(prev,dp[j],dp[j-1])+1;
        prev=tmp;
      }
    }
    return dp[m];
  }
  function normAns(s){
    return onlyHan(String(s||'').replace(/[啊呀哦呢吧啦嘛哇了着过]/g, function(ch, i, str){
      /* keep 了/着/过 if they're the only content; strip sentence particles more carefully below */
      return ch;
    }));
  }
  function coreHan(s){
    /* strip common sentence-final particles for loose match */
    return onlyHan(s).replace(/[啊呀哦哇嘛]/g,'').replace(/(呢|吧)$/,'');
  }
  function hanScore(input, target){
    const a=onlyHan(input), b=onlyHan(target);
    if(!a||!b) return 0;
    if(a===b) return 100;
    const ac=coreHan(input), bc=coreHan(target);
    if(ac && ac===bc) return 92;
    if(bc && (ac===bc+'了' || bc===ac+'了' || ac.indexOf(bc)>=0 || bc.indexOf(ac)>=0) && Math.min(ac.length,bc.length)>=2){
      const ratio=Math.min(ac.length,bc.length)/Math.max(ac.length,bc.length);
      if(ratio>=0.7) return Math.round(70+ratio*20);
    }
    const d=lev(ac||a, bc||b);
    const m=Math.max((ac||a).length,(bc||b).length);
    return Math.max(0, Math.round((1-d/m)*100));
  }
  const SYN=[
    ['你好','您好','你好啊','您好啊'],
    ['谢谢','谢谢你','谢谢您'],
    ['没关系','没什么'],
    ['好','好的','好吧','行'],
    ['对','是','是的'],
    ['要','要的'],
    ['有问题','坏了','有故障'],
    ['不客气','不谢']
  ];
  const FILLERS_YES=['嗯','对','好的','好','行','没问题','是','对了','好吧'];
  function synGroup(zh){
    const h=coreHan(zh)||onlyHan(zh);
    return SYN.find(g=>g.some(x=>coreHan(x)===h || onlyHan(x)===onlyHan(zh)))||null;
  }
  function keywordScore(user, target){
    const u=coreHan(user)||onlyHan(user);
    const t=coreHan(target)||onlyHan(target);
    if(!u||!t) return 0;
    if(u===t) return 100;
    /* content chars overlap */
    let hit=0;
    for(const ch of t){ if(u.indexOf(ch)>=0) hit++; }
    const cov=hit/t.length;
    const extra=u.length>t.length? (u.length-t.length)/Math.max(t.length,1):0;
    if(cov>=0.7) return Math.round(Math.max(0, cov*100-extra*15));
    if(t.length>=2 && u.indexOf(t)>=0) return 88;
    if(t.length>=2 && t.indexOf(u)>=0 && u.length>=2) return Math.round(70+u.length/t.length*20);
    return 0;
  }
  function matchExpect(user, expects){
    let best={score:0, hit:null};
    const uh=onlyHan(user);
    const isFillerYes=FILLERS_YES.some(f=>coreHan(user)===coreHan(f) || onlyHan(user)===onlyHan(f));
    expects.forEach(ex=>{
      let sc=hanScore(user, ex.zh);
      if(ex.py) sc=Math.max(sc, pyMatch(user, ex.py));
      sc=Math.max(sc, keywordScore(user, ex.zh));
      const g=synGroup(ex.zh);
      if(g && g.some(x=>coreHan(x)===coreHan(user) || onlyHan(x)===uh)) sc=Math.max(sc, 90);
      const tags=ex.tags||[];
      const isYes= /^(好|行|对|是|要|有)/.test(onlyHan(ex.zh)) || tags.indexOf('colloquial')>=0 && onlyHan(ex.zh).length<=3;
      if(isFillerYes && (onlyHan(ex.zh)==='好'||onlyHan(ex.zh)==='好的'||onlyHan(ex.zh)==='行'||onlyHan(ex.zh)==='对'||onlyHan(ex.zh)==='要'||onlyHan(ex.zh)==='是'))
        sc=Math.max(sc, 86);
      if(sc>best.score) best={score:sc, hit:ex};
    });
    return best;
  }
  function pickNpc(node){
    if(!node) return null;
    const arr=(node.npcs&&node.npcs.length)?node.npcs:(node.npc?[node.npc]:[]);
    if(!arr.length) return null;
    return arr[Math.floor(Math.random()*arr.length)];
  }

  /* ---------- session state ---------- */
  const st={
    nghe:{mode:'dictation', i:0, items:[], rate:0.6, feedback:'', choice:null, reveal:false},
    viet:{mode:'stroke', i:0, items:[], writer:null, feedback:'', built:[], bank:[], typed:''},
    doc:{i:0, passages:[], showPy:true, showVi:false, popup:null, q:null, qAnswered:false, readScore:null},
    nho:{i:0, queue:[], current:null, flipped:false, feedback:null, typOverride:null},
    conv:{list:true, sid:null, node:null, feedback:null, typed:'', history:[]}
  };

  function crumbs(cur){
    return '<p class="crumbs"><a href="#/luyen">← Luyện</a>'+(cur?' · '+cur:'')+'</p>';
  }
  function insecureNotice(){
    if(isSecure() && HNSpeech.canRecognize()) return '';
    if(location.protocol==='file:'){
      return '<div class="notice">Đang mở bằng <code>file://</code>. Nghe mẫu và gõ vẫn dùng được. Micro cần HTTPS.</div>';
    }
    if(!HNSpeech.canRecognize()) return '<div class="notice">Trình duyệt này chưa nhận dạng giọng (hãy dùng Chrome). Vẫn nghe và gõ được.</div>';
    return '<div class="notice">Micro cần HTTPS hoặc localhost.</div>';
  }
  function rateBtns(cur){
    return '<div class="seg rate-seg">'+
      [['0.6','Chậm'],['0.8','Vừa'],['1.0','Chuẩn']].map(([r,lab])=>{
        return '<button type="button" data-act="sk-rate" data-rate="'+r+'" class="'+(Number(cur)===Number(r)?'on':'')+'">'+lab+' '+r+'×</button>';
      }).join('')+'</div>';
  }
  function playAt(zh, rate){
    HNSpeech.speak(zh, null, rate);
  }

  /* ===================== HUB ===================== */
  function viewHub(){
    const due=HNStore.srsDueCount?HNStore.srsDueCount():0;
    const stats=HNStore.srsStats?HNStore.srsStats():{};
    return '<div class="hero"><h1>Luyện</h1><p>Năm kỹ năng mới: nghe, viết, đọc, nhớ từ vựng (SRS), và hội thoại đối đáp tự nhiên. Vẫn giữ luyện nói từng âm như trước.</p></div>'+
      insecureNotice()+
      '<a class="rowlink" href="#/nghe-luyen"><div class="badge">👂</div><div class="grow"><strong>Luyện nghe</strong><span class="muted">Nghe chép, nghe chọn, shadowing, chỉnh tốc độ</span></div></a>'+
      '<a class="rowlink" href="#/viet"><div class="badge">✍️</div><div class="grow"><strong>Luyện viết</strong><span class="muted">Nét chữ Hán, gõ pinyin, xếp câu</span></div></a>'+
      '<a class="rowlink" href="#/doc"><div class="badge">📖</div><div class="grow"><strong>Luyện đọc</strong><span class="muted">Đoạn hội thoại, chạm từ, câu hỏi hiểu, đọc thành tiếng</span></div></a>'+
      '<a class="rowlink" href="#/nho"><div class="badge">🃏</div><div class="grow"><strong>Luyện nhớ từ vựng</strong><span class="muted">'+(due?due+' thẻ đến hạn hôm nay':'Chưa có thẻ đến hạn — thêm thẻ mới')+(stats.reviewedToday?(' · đã ôn '+stats.reviewedToday):'')+'</span></div>'+(due?'<span class="tag green">'+due+'</span>':'<span class="tag">SRS</span>')+'</a>'+
      '<a class="rowlink" href="#/hoi-thoai-tn"><div class="badge">💬</div><div class="grow"><strong>Hội thoại đối đáp</strong><span class="muted">Tình huống rẽ nhánh, nói hoặc gõ, góp ý văn nói tự nhiên</span></div></a>'+
      '<a class="rowlink" href="#/tu-luyen"><div class="badge">∞</div><div class="grow"><strong>Tự luyện</strong><span class="muted">Chọn dạng, số câu 10/20/50, nhiều ngày cùng lúc</span></div></a>'+
      '<a class="rowlink" href="#/chon-ngay"><div class="badge">📅</div><div class="grow"><strong>Chọn ngày học</strong><span class="muted">Ôn ngày cũ, học trước ngày sau, hoặc chọn nhiều ngày</span></div></a>'+
      '<div class="card"><h3>Luyện nói (như trước)</h3>'+
      '<a class="rowlink" href="#/luyen-noi/the"><div class="badge">🔁</div><div class="grow"><strong>Thẻ lật nhanh</strong><span class="muted">Vuốt phải / trái — không thay SRS</span></div></a>'+
      '<a class="rowlink" href="#/danh-gia"><div class="badge">📍</div><div class="grow"><strong>Đánh giá đầu vào</strong></div></a>'+
      '<a class="rowlink" href="#/nha-may"><div class="badge">🏭</div><div class="grow"><strong>Từ bổ sung nhà máy</strong></div></a></div>';
  }

  /* ===================== NGHE ===================== */
  function nghePool(){
    let lines=textbookLines();
    lines=lines.concat(extraExamples(['hsk1'], 40));
    return lines.filter(x=>onlyHan(x.zh).length>=1);
  }
  function ngheEnsure(){
    if(st.nghe.items.length) return;
    const pool=nghePool();
    const mode=st.nghe.mode;
    let items=pick(pool, 12);
    if(mode==='choose'){
      items=items.map(it=>{
        const others=pick(pool.filter(x=>x.zh!==it.zh && x.vi), 3).map(x=>x.vi);
        const opts=shuffle([it.vi].concat(others));
        return Object.assign({},it,{opts, answer:it.vi});
      });
    }
    st.nghe.items=items; st.nghe.i=0; st.nghe.feedback=''; st.nghe.choice=null; st.nghe.reveal=false;
  }
  function viewNghe(){
    ngheEnsure();
    const m=st.nghe;
    const it=m.items[m.i];
    const modes=[['dictation','Nghe chép'],['choose','Nghe chọn'],['shadow','Shadowing']];
    let body='';
    if(!it){
      body='<div class="hero center"><h1>Hết lượt nghe</h1><button type="button" class="btn block" data-act="sk-nghe-rebuild">Luyện bộ mới</button></div>';
    }else{
      const src=it.bonus?' <span class="tag">bổ sung</span>':' <span class="tag">Bài '+(it.lesson||'')+'</span>';
      body='<div class="hero"><h1>Luyện nghe</h1><p class="meta">'+(m.i+1)+' / '+m.items.length+src+'</p>'+
        '<div class="progress"><span style="width:'+Math.round(m.i/Math.max(m.items.length,1)*100)+'%"></span></div></div>'+
        '<div class="card center">'+
        '<p class="muted">Nghe câu, chỉnh tốc độ, rồi làm bài. Không hiện chữ cho tới khi bạn chấm hoặc bấm hiện.</p>'+
        rateBtns(m.rate)+
        '<div class="flex" style="justify-content:center;gap:8px;margin:10px 0">'+
        '<button type="button" class="btn" data-act="sk-play" data-zh="'+esc(it.zh)+'">▶ Nghe</button>'+
        (m.reveal||m.mode==='shadow'?'':'<button type="button" class="btn ghost sm" data-act="sk-nghe-reveal">Hiện chữ</button>')+
        '</div>'+
        ((m.reveal||m.mode==='shadow')?('<div class="zh hanzi">'+esc(it.zh)+'</div><div class="tpy">'+esc(it.py||HNSpeech.pinyinLine(it.zh))+'</div><p class="muted">'+esc(it.vi||'')+'</p>'):'<p class="muted">…</p>')+
        (m.mode==='dictation'?(
          '<label class="muted">Gõ chữ Hán hoặc pinyin</label>'+
          '<input class="search" id="sk-in" data-sk="nghe-dict" placeholder="你好 / ni hao" autocomplete="off">'+
          '<button type="button" class="btn block" data-act="sk-nghe-grade">Chấm</button>'
        ):'')+
        (m.mode==='choose'?(
          '<p class="muted">Chọn nghĩa đúng</p><div class="stack">'+
          (it.opts||[]).map(o=>'<button type="button" class="qopt" data-act="sk-nghe-pick" data-val="'+esc(o)+'">'+esc(o)+'</button>').join('')+
          '</div><button type="button" class="btn block" data-act="sk-nghe-grade" style="margin-top:8px">Chấm</button>'
        ):'')+
        (m.mode==='shadow'?(
          insecureNotice()+
          '<p class="muted">Nghe mẫu, rồi nhấn mic để nói theo (shadowing). Nói xong máy tự dừng.</p>'+
          HNSpeech.speakCardHTML(it.zh,it.py||'',it.vi,{skill:'nghe',kind:'shadow'})+
          '<button type="button" class="btn ghost block" data-act="sk-nghe-next">Câu tiếp</button>'
        ):'')+
        (m.feedback||'')+
        '</div>';
    }
    return crumbs('Luyện nghe')+
      '<div class="seg">'+modes.map(([id,lab])=>'<button type="button" data-act="sk-nghe-mode" data-mode="'+id+'" class="'+(m.mode===id?'on':'')+'">'+lab+'</button>').join('')+'</div>'+
      body;
  }
  function ngheGrade(){
    const m=st.nghe; const it=m.items[m.i]; if(!it) return;
    let sc=0, detail='';
    if(m.mode==='dictation'){
      const el=document.getElementById('sk-in');
      const val=el?el.value.trim():'';
      const hs=hanScore(val, it.zh);
      const ps=it.py?pyMatch(val,it.py):pyMatch(val, HNSpeech.pinyinLine(it.zh));
      sc=Math.max(hs,ps);
      detail= sc>=80 ? '<p class="ok-msg">Đúng'+(sc<100?' (gần đúng)':'')+'.</p>' : '<p>Đáp án: <span class="zh">'+esc(it.zh)+'</span> · '+esc(it.py||'')+' · '+esc(it.vi||'')+'</p>';
    }else if(m.mode==='choose'){
      const ok=m.choice && m.choice===it.answer;
      sc=ok?100:0;
      detail=ok?'<p class="ok-msg">Đúng.</p>':'<p>Đáp án: '+esc(it.answer)+'</p><p class="muted"><span class="zh">'+esc(it.zh)+'</span> · '+esc(it.py||'')+'</p>';
    }
    m.reveal=true;
    m.feedback='<div class="score-block"><p><strong>'+sc+'%</strong></p>'+detail+
      '<button type="button" class="btn block" data-act="sk-nghe-next">Câu tiếp</button></div>';
    HNStore.recordAttempt({skill:'nghe',score:sc,kind:'nghe-'+m.mode,words:[{hanzi:onlyHan(it.zh),score:sc}],target:it.zh});
    if(sc>=80) HNStore.addXP(4,'nghe');
    rerender();
  }

  /* ===================== VIET ===================== */
  function vietChars(){
    const vocab=textbookVocab(true);
    const chars=[];
    const seen={};
    vocab.forEach(v=>{
      [...onlyHan(v.hanzi)].forEach(ch=>{
        if(!seen[ch]){ seen[ch]=1; chars.push({hanzi:ch,py:HNSpeech.charPy?HNSpeech.charPy(ch): (lookup(ch).p||HNSpeech.pinyinLine(ch)), vi:lookup(ch).v||v.vi, src:v.src, bonus:v.bonus, lesson:v.lesson, typ:'char'}); }
      });
    });
    return chars;
  }
  function vietSentences(){
    return textbookLines().filter(x=>onlyHan(x.zh).length>=2 && onlyHan(x.zh).length<=18);
  }
  function vietPinyinItems(){
    return textbookVocab(true).concat(pick(extraDeck('hsk1'), 40));
  }
  function vietEnsure(){
    if(st.viet.items.length) return;
    if(st.viet.mode==='stroke') st.viet.items=pick(vietChars(), 12);
    else if(st.viet.mode==='pinyin') st.viet.items=pick(vietPinyinItems(), 12);
    else {
      st.viet.items=pick(vietSentences(), 8).map(it=>{
        const toks=segment(it.zh).filter(x=>x.isWord || /[A-Za-z0-9]/.test(x.t)).map(x=>x.t).filter(Boolean);
        const fallback=[...onlyHan(it.zh)];
        const bank=shuffle((toks.length>=2?toks:fallback).slice());
        return Object.assign({},it,{bank, built:[]});
      });
    }
    st.viet.i=0; st.viet.feedback=''; st.viet.typed=''; st.viet.writer=null;
  }
  function viewViet(){
    vietEnsure();
    const m=st.viet;
    const modes=[['stroke','Viết nét'],['pinyin','Gõ pinyin'],['build','Xếp câu']];
    const it=m.items[m.i];
    let body='';
    if(!it){
      body='<div class="hero center"><h1>Hết lượt viết</h1><button type="button" class="btn block" data-act="sk-viet-rebuild">Luyện bộ mới</button></div>';
    }else if(m.mode==='stroke'){
      body='<div class="hero"><h1>Viết chữ Hán</h1><p class="meta">'+(m.i+1)+' / '+m.items.length+(it.bonus?' · bổ sung':'')+(it.lesson?(' · Bài '+it.lesson):'')+'</p></div>'+
        '<div class="card center"><div class="zh hanzi" style="font-size:2rem">'+esc(it.hanzi)+'</div>'+
        '<div class="tpy">'+esc(it.py||'')+'</div><p class="muted">'+esc(it.vi||'')+'</p>'+
        '<div class="flex" style="justify-content:center;gap:8px;flex-wrap:wrap;margin:8px 0">'+
        '<button type="button" class="btn sm" data-act="sk-hw-anim">Xem nét mẫu</button>'+
        '<button type="button" class="btn sm teal" data-act="sk-hw-quiz">Luyện viết (quiz)</button>'+
        '<button type="button" class="btn sm ghost" data-act="sk-viet-next">Chữ tiếp</button>'+
        '</div>'+
        '<div id="hw-box" class="hw-box" data-char="'+esc(it.hanzi)+'"></div>'+
        '<p class="muted">Tô theo nét. Dữ liệu nét tải từ CDN và được lưu để dùng offline.</p>'+(m.feedback||'')+'</div>';
    }else if(m.mode==='pinyin'){
      body='<div class="hero"><h1>Gõ pinyin</h1><p class="meta">'+(m.i+1)+' / '+m.items.length+(it.bonus?' · bổ sung':'')+'</p></div>'+
        '<div class="card center"><div class="zh hanzi" style="font-size:2.4rem">'+esc(it.hanzi)+'</div>'+
        '<p class="muted">Gõ pinyin (có thanh hoặc ni3 hao3 / nihao). Có thể bấm nghe.</p>'+
        '<div class="flex" style="justify-content:center">'+HNSpeech.playBtn(it.hanzi,'Nghe')+'</div>'+
        '<input class="search" id="sk-in" data-sk="viet-py" placeholder="pinyin…" autocomplete="off" autocapitalize="off">'+
        '<button type="button" class="btn block" data-act="sk-viet-grade">Chấm</button>'+(m.feedback||'')+'</div>';
    }else{
      const built=it.built||[];
      const bank=it.bank||[];
      body='<div class="hero"><h1>Xếp câu</h1><p class="meta">'+(m.i+1)+' / '+m.items.length+(it.bonus?' · bổ sung':' · Bài '+(it.lesson||''))+'</p>'+
        '<p class="muted">'+esc(it.vi||'')+'</p></div>'+
        '<div class="card"><p class="muted">Chạm từ theo đúng thứ tự:</p>'+
        '<div class="slot" id="sk-built">'+built.map((t,i)=>'<button type="button" class="chipbtn" data-act="sk-unbuild" data-i="'+i+'">'+esc(t)+'</button>').join('')+'</div>'+
        '<div class="flex" style="flex-wrap:wrap;gap:8px">'+bank.map((t,i)=>'<button type="button" class="chipbtn" data-act="sk-build" data-i="'+i+'">'+esc(t)+'</button>').join('')+'</div>'+
        '<div class="stack" style="margin-top:12px"><button type="button" class="btn block" data-act="sk-viet-grade">Chấm câu</button>'+
        '<button type="button" class="btn ghost block" data-act="sk-viet-reset">Làm lại</button></div>'+(m.feedback||'')+'</div>';
    }
    return crumbs('Luyện viết')+'<div class="seg">'+modes.map(([id,lab])=>'<button type="button" data-act="sk-viet-mode" data-mode="'+id+'" class="'+(m.mode===id?'on':'')+'">'+lab+'</button>').join('')+'</div>'+body;
  }
  function mountHanzi(){
    const box=document.getElementById('hw-box');
    if(!box || typeof HanziWriter==='undefined') return;
    const ch=box.getAttribute('data-char');
    if(!ch) return;
    box.innerHTML='';
    const size=Math.min(300, Math.max(220, (box.clientWidth||280)));
    try{
      st.viet.writer=HanziWriter.create(box, ch, {
        width:size, height:size,
        padding:8,
        strokeAnimationSpeed:1,
        delayBetweenStrokes:180,
        showCharacter:false,
        showOutline:true,
        strokeColor:'#5b3cc4',
        outlineColor:'#d9d0ef',
        drawingColor:'#1a7f4e',
        quizStartStrokeFadeSpeed:0.4,
        charDataLoader: function(char, onComplete){
          const url='https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/'+encodeURIComponent(char)+'.json';
          fetch(url).then(r=>{
            if(!r.ok) throw new Error('no-data');
            return r.json();
          }).then(onComplete).catch(()=>{
            box.insertAdjacentHTML('afterend','<div class="notice">Chưa tải được dữ liệu nét cho chữ này. Cần mạng lần đầu (sau đó dùng offline).</div>');
          });
        }
      });
    }catch(e){
      box.innerHTML='<p class="muted">Không tạo được bảng viết.</p>';
    }
  }
  function vietGrade(){
    const m=st.viet; const it=m.items[m.i]; if(!it) return;
    let sc=0, detail='';
    if(m.mode==='pinyin'){
      const el=document.getElementById('sk-in');
      const val=el?el.value.trim():'';
      sc=pyMatch(val, it.py||HNSpeech.pinyinLine(it.hanzi));
      detail=sc>=80?'<p class="ok-msg">Đúng. '+esc(it.py||'')+'</p>':'<p>Đáp án: <strong>'+esc(it.py||'')+'</strong></p>';
    }else if(m.mode==='build'){
      const got=(it.built||[]).join('');
      const want=onlyHan(it.zh);
      sc=hanScore(got, it.zh);
      if(got===onlyHan(it.zh) || got===it.zh.replace(/\s/g,'')) sc=100;
      detail=sc>=80?'<p class="ok-msg">Đúng.</p>':'<p>Đáp án: <span class="zh">'+esc(it.zh)+'</span><br>'+esc(it.py||'')+'</p>';
    }
    m.feedback='<div class="score-block"><p><strong>'+sc+'%</strong></p>'+detail+
      '<button type="button" class="btn block" data-act="sk-viet-next">Mục tiếp</button></div>';
    HNStore.recordAttempt({skill:'viet',score:sc,kind:'viet-'+m.mode,words:[{hanzi:it.hanzi||onlyHan(it.zh),score:sc}],target:it.hanzi||it.zh});
    if(sc>=80) HNStore.addXP(4,'viet');
    rerender();
  }

  /* ===================== DOC ===================== */
  function docEnsure(){
    if(!st.doc.passages.length){
      st.doc.passages=readingPassages();
      st.doc.i=0; st.doc.popup=null; st.doc.q=null; st.doc.qAnswered=false; st.doc.readScore=null;
    }
  }
  function makeQuestion(p){
    const lines=(p.lines||[]).filter(l=>l.vi && onlyHan(l.zh));
    if(!lines.length) return null;
    const target=lines[Math.floor(Math.random()*lines.length)];
    const others=readingPassages().filter(x=>x.id!==p.id).flatMap(x=>x.lines||[]).filter(l=>l.vi && l.vi!==target.vi);
    const opts=shuffle([target.vi].concat(pick(others,3).map(x=>x.vi))).slice(0,4);
    if(opts.length<2) return null;
    const type = target.who && Math.random()<0.4 ? 'who' : 'mean';
    if(type==='who' && target.who){
      const whos=shuffle([...new Set((p.lines||[]).map(l=>l.who).filter(Boolean))]);
      if(whos.length>=2){
        return {type:'who', q:'Ai nói: 「'+target.zh+'」?', opts:whos, answer:target.who, line:target};
      }
    }
    return {type:'mean', q:'Câu 「'+target.zh+'」 nghĩa là gì?', opts, answer:target.vi, line:target};
  }
  function viewDoc(){
    docEnsure();
    const m=st.doc;
    const p=m.passages[m.i];
    if(!p){
      return crumbs('Luyện đọc')+'<div class="hero center"><h1>Hết đoạn đọc</h1><button type="button" class="btn block" data-act="sk-doc-rebuild">Xáo bộ mới</button></div>';
    }
    const nav='<div class="flex" style="justify-content:space-between;gap:8px">'+
      '<button type="button" class="btn sm ghost" data-act="sk-doc-prev"'+(m.i===0?' disabled':'')+'>Trước</button>'+
      '<span class="muted">'+(m.i+1)+' / '+m.passages.length+'</span>'+
      '<button type="button" class="btn sm ghost" data-act="sk-doc-next">Sau</button></div>';
    const body=(p.lines||[]).map((ln,li)=>{
      const segs=segment(ln.zh).map((sg,si)=>{
        if(!sg.isWord) return '<span class="rd-punc">'+esc(sg.t)+'</span>';
        return '<button type="button" class="rd-w" data-act="sk-doc-tap" data-li="'+li+'" data-si="'+si+'" data-w="'+esc(sg.t)+'">'+
          esc(sg.t)+(m.showPy?'<small>'+esc((sg.info&&sg.info.p)||HNSpeech.pinyinLine(sg.t))+'</small>':'')+'</button>';
      }).join('');
      return '<div class="rd-line">'+(ln.who?'<div class="who">'+esc(ln.who)+'</div>':'')+'<div class="grow">'+
        '<div class="rd-zh">'+segs+'</div>'+
        (m.showVi?'<div class="muted">'+esc(ln.vi||'')+'</div>':'')+
        '</div></div>';
    }).join('');
    const pop=m.popup?('<div class="rd-pop card"><strong class="zh">'+esc(m.popup.h)+'</strong>'+
      (m.popup.bonus?' <span class="tag">bổ sung</span>':'')+
      '<div class="tpy">'+esc(m.popup.p||'')+'</div><p>'+esc(m.popup.v||'Chưa có nghĩa trong từ điển hiện có.')+'</p>'+
      '<div class="flex">'+HNSpeech.playBtn(m.popup.h,'Nghe')+'<button type="button" class="btn sm ghost" data-act="sk-doc-popclose">Đóng</button></div></div>'):'';
    if(!m.q) m.q=makeQuestion(p);
    const q=m.q;
    const qhtml=q?('<div class="card"><h3>Câu hỏi hiểu bài</h3><p>'+esc(q.q)+'</p><div class="stack">'+
      q.opts.map(o=>'<button type="button" class="qopt" data-act="sk-doc-ans" data-val="'+esc(o)+'">'+esc(o)+'</button>').join('')+
      '</div>'+(m.qFeedback||'')+'</div>'):'';
    return crumbs('Luyện đọc')+'<div class="hero"><h1>'+esc(p.title)+'</h1>'+
      (p.bonus?'<p class="meta">Tài liệu bổ sung (Excel)</p>':'<p class="meta">Từ hội thoại giáo trình'+(p.zhTitle?(' · '+p.zhTitle):'')+'</p>')+
      nav+'</div>'+
      '<div class="seg"><button type="button" data-act="sk-doc-tog" data-k="showPy" class="'+(m.showPy?'on':'')+'">Pinyin</button>'+
      '<button type="button" data-act="sk-doc-tog" data-k="showVi" class="'+(m.showVi?'on':'')+'">Nghĩa Việt</button></div>'+
      '<div class="card rd-pass">'+body+'</div>'+pop+
      '<div class="card"><h3>Đọc thành tiếng</h3>'+insecureNotice()+
      '<p class="muted">Đọc cả đoạn (hoặc từng câu). Nhấn mic, đợi “Sẵn sàng, hãy nói”, rồi đọc. Nói xong nhấn <strong>Kết thúc</strong> hoặc im vài giây để máy tự dừng.</p>'+
      HNSpeech.speakCardHTML((p.lines||[]).map(l=>l.zh).join(''),'','',{skill:'doc',kind:'readaloud'})+'</div>'+qhtml;
  }

  /* ===================== NHO (SRS) ===================== */
  const DECK_META=[
    {id:'textbook',label:'Giáo trình Hán ngữ 1'},
    {id:'hsk1',label:'HSK 1 (bổ sung)'},
    {id:'hsk2',label:'HSK 2 (bổ sung)'},
    {id:'hsk3',label:'HSK 3 (bổ sung)'},
    {id:'hsk4',label:'HSK 4 (bổ sung)'},
    {id:'hsk4plus',label:'HSK 4+ (bổ sung)'},
    {id:'hsk5',label:'HSK 5 (bổ sung)'},
    {id:'hsk6',label:'HSK 6 (bổ sung)'},
    {id:'hsk6plus',label:'HSK 6+ (bổ sung)'}
  ];
  function deckWords(id){
    if(id==='textbook') return textbookVocab(true);
    return extraDeck(id);
  }
  function nhoFillNew(){
    HNStore.srsResetNewCounterIfNeeded();
    const left=HNStore.srsNewRemaining();
    if(left<=0) return;
    const on=HNStore.srsGetDecks();
    const typCycle=['hanzi-nghia','nghia-hanzi','audio-hanzi'];
    const pool=[];
    DECK_META.forEach(d=>{ if(on[d.id]) pool.push.apply(pool, deckWords(d.id).map(w=>Object.assign({},w,{deck:d.id}))); });
    const have={};
    Object.keys(HNStore.load().srsCards).forEach(id=>{ const c=HNStore.load().srsCards[id]; if(c) have[c.typ+'|'+c.src+'|'+c.hanzi]=1; });
    const fresh=shuffle(pool.filter(w=>w.hanzi && w.vi));
    let added=0;
    for(const w of fresh){
      if(added>=left) break;
      const typ=typCycle[added%3];
      const src=w.bonus?(w.lv?('excel-'+w.lv):'bosung'):'textbook';
      const id=HNStore.srsId(src, typ, w.hanzi);
      if(HNStore.load().srsCards[id]) continue;
      HNStore.srsIntroduce({hanzi:w.hanzi,py:w.py,vi:w.vi,src,typ,bonus:w.bonus});
      added++;
    }
  }
  function nhoEnsure(){
    if(st.nho.queue.length || st.nho.current) return;
    nhoFillNew();
    const due=shuffle(HNStore.srsDueCards());
    st.nho.queue=due.slice();
    st.nho.current=st.nho.queue.shift()||null;
    st.nho.flipped=false; st.nho.feedback=null;
  }
  function viewNho(){
    nhoEnsure();
    const stats=HNStore.srsStats();
    const on=HNStore.srsGetDecks();
    const decks='<div class="card"><h3>Bộ thẻ</h3><p class="muted">Mặc định: giáo trình + HSK 1 (bổ sung). Bật thêm nếu bạn muốn.</p>'+
      DECK_META.map(d=>'<label class="chk"><input type="checkbox" data-act="sk-nho-deck" data-deck="'+d.id+'" '+(on[d.id]?'checked':'')+'> '+esc(d.label)+'</label>').join('')+'</div>';
    const c=st.nho.current;
    if(!c){
      return crumbs('Luyện nhớ')+'<div class="hero"><h1>Luyện nhớ từ vựng</h1>'+
        '<p>Hôm nay không còn thẻ đến hạn.'+(stats.newLeft?' Còn '+stats.newLeft+' suất thẻ mới — bấm bắt đầu để thêm.':'')+'</p>'+
        '<p class="muted">Đã học '+stats.total+' thẻ · nhớ chắc '+stats.learned+' · ôn hôm nay '+stats.reviewedToday+(stats.retentionToday!=null?(' · đúng '+stats.retentionToday+'%'):'')+'</p>'+
        (stats.newLeft?'<button type="button" class="btn block" data-act="sk-nho-start">Thêm thẻ mới và học</button>':'')+
        '</div>'+nhoStatCard(stats)+decks;
    }
    const typ=c.typ||'hanzi-nghia';
    const typLab={ 'hanzi-nghia':'Chữ → nghĩa', 'nghia-hanzi':'Nghĩa → chữ', 'audio-hanzi':'Nghe → chữ' }[typ]||typ;
    let front='', back='';
    if(typ==='hanzi-nghia'){
      front='<div class="zh hanzi" style="font-size:2.6rem">'+esc(c.hanzi)+'</div><p class="muted">Nghĩa là gì?</p>';
      back='<div class="zh hanzi">'+esc(c.hanzi)+'</div><div class="tpy">'+esc(c.py||'')+'</div><div class="mean">'+esc(c.vi||'')+'</div>';
    }else if(typ==='nghia-hanzi'){
      front='<div class="mean" style="font-size:1.3rem">'+esc(c.vi||'')+'</div><p class="muted">Viết / nhớ chữ Hán?</p>';
      back='<div class="zh hanzi" style="font-size:2.4rem">'+esc(c.hanzi)+'</div><div class="tpy">'+esc(c.py||'')+'</div>';
    }else{
      front='<p class="muted">Nghe rồi nhớ chữ Hán</p><div class="flex" style="justify-content:center">'+HNSpeech.playBtn(c.hanzi,'Nghe')+'</div>';
      back='<div class="zh hanzi" style="font-size:2.4rem">'+esc(c.hanzi)+'</div><div class="tpy">'+esc(c.py||'')+'</div><div class="mean">'+esc(c.vi||'')+'</div>';
    }
    return crumbs('Luyện nhớ')+'<div class="hero"><h1>Luyện nhớ từ vựng</h1>'+
      '<p class="meta">'+typLab+' · còn '+(st.nho.queue.length+1)+' thẻ · '+(c.bonus||(c.src||'').indexOf('excel')===0?'bổ sung':('giáo trình'))+'</p>'+
      nhoStatCard(stats)+'</div>'+
      '<div class="card center srs-card">'+(st.nho.flipped?back:front)+
      (st.nho.flipped?'':'<button type="button" class="btn block" data-act="sk-nho-flip" style="margin-top:12px">Hiện đáp án</button>')+
      '</div>'+
      (st.nho.flipped?('<div class="srs-grades">'+
        '<button type="button" class="btn ghost" data-act="sk-nho-grade" data-q="1">Lại<br><small>hôm nay</small></button>'+
        '<button type="button" class="btn ghost" data-act="sk-nho-grade" data-q="3">Khó<br><small>+1–2 ngày</small></button>'+
        '<button type="button" class="btn teal" data-act="sk-nho-grade" data-q="4">Ổn<br><small>SM-2</small></button>'+
        '<button type="button" class="btn" data-act="sk-nho-grade" data-q="5">Dễ<br><small>lâu hơn</small></button>'+
        '</div>'):'')+decks;
  }
  function nhoStatCard(stats){
    return '<div class="stat-row"><span>Đến hạn <strong>'+stats.due+'</strong></span><span>Mới hôm nay <strong>'+stats.newToday+'</strong></span><span>Đã ôn <strong>'+stats.reviewedToday+'</strong></span>'+
      (stats.retentionToday!=null?'<span>Đúng <strong>'+stats.retentionToday+'%</strong></span>':'')+'</div>';
  }
  function nhoGrade(q){
    const c=st.nho.current; if(!c) return;
    HNStore.srsReview(c.id, Number(q));
    if(Number(q)<3){
      st.nho.queue.push(c); /* again later today */
    }
    st.nho.current=st.nho.queue.shift()||null;
    st.nho.flipped=false;
    rerender();
  }

  /* ===================== CONVO ===================== */
  function viewConvo(){
    const m=st.conv;
    if(!m.sid){
      const items=w.HN_SCENARIOS||[];
      const groups={'greetings':'Chào hỏi','intro':'Giới thiệu','daily':'Sinh hoạt','shopping':'Mua sắm','work':'Công ty (giáo trình)','factory':'Nhà máy (bổ sung)','boya':'Quyển 3 · Boya Sơ cấp 1 (theo 课文)','boya2':'Quyển 4 · Boya Sơ cấp 2 (theo 课文)'};
      let html=crumbs('Hội thoại')+'<div class="hero"><h1>Hội thoại đối đáp tự nhiên</h1>'+
        '<p>Ứng dụng nói trước (TTS), bạn đáp bằng giọng hoặc gõ. Máy chấp nhận nhiều cách nói tự nhiên, góp ý kiểu formal / văn nói, rồi rẽ nhánh tiếp.</p>'+
        '<p class="muted">Không dùng mạng máy chủ. Tình huống lấy từ hội thoại giáo trình và câu/từ Excel hoặc từ nhà máy (có nhãn bổ sung).</p></div>'+insecureNotice();
      Object.keys(groups).forEach(k=>{
        const list=items.filter(s=>s.topic===k);
        if(!list.length) return;
        html+='<div class="card"><h3>'+esc(groups[k])+'</h3>'+list.map(s=>
          '<a class="rowlink" href="#/hoi-thoai-tn/'+esc(s.id)+'"><div class="badge">'+(s.src==='bosung'?'＋':'📘')+'</div><div class="grow"><strong>'+esc(s.title)+'</strong><span class="muted"><span class="zh">'+esc(s.title_zh)+'</span>'+
          (s.src==='bosung'?' · bổ sung':(s.book==='q3'?' · Boya Bài ':(s.book==='q4'?' · Boya 2 Bài ':(s.book==='q5'?' · Hán ngữ 3 Bài ':(s.book==='q6'?' · Hán ngữ 4 Bài ':(s.book==='q7'?' · Hán ngữ 5 Bài ':' · Bài ')))))+(s.lesson||''))+' · cấp '+s.level+'</span></div></a>'
        ).join('')+'</div>';
      });
      return html;
    }
    const sc=(w.HN_SCENARIOS||[]).find(x=>x.id===m.sid);
    if(!sc){ st.conv.sid=null; return viewConvo(); }
    const node=sc.nodes[m.node];
    const hist=(m.history||[]).map(h=>{
      if(h.who==='npc') return '<div class="bubble npc"><div class="zh">'+esc(h.zh)+'</div><div class="tpy">'+esc(h.py||'')+'</div><div class="muted">'+esc(h.vi||'')+'</div></div>';
      return '<div class="bubble me"><div class="zh">'+esc(h.zh)+'</div>'+(h.note?'<div class="muted">'+h.note+'</div>':'')+'</div>';
    }).join('');
    if(!node){
      return crumbs('Hội thoại')+'<div class="hero"><h1>'+esc(sc.title)+'</h1>'+(sc.src==='bosung'?'<p class="meta">bổ sung</p>':'')+'</div>'+
        '<div class="chat">'+hist+'</div>'+
        '<div class="card center"><h2>Xong tình huống</h2><p>Bạn có thể luyện lại hoặc chọn tình huống khác.</p>'+
        '<button type="button" class="btn block" data-act="sk-conv-restart" data-id="'+esc(sc.id)+'">Luyện lại</button>'+
        '<a class="btn ghost block" href="#/hoi-thoai-tn">Tình huống khác</a></div>';
    }
    const expects=node.expect||[];
    return crumbs('Hội thoại')+'<div class="hero"><h1>'+esc(sc.title)+' <span class="zh">'+esc(sc.title_zh)+'</span></h1>'+
      (sc.src==='bosung'?'<p class="meta">Tài liệu bổ sung'+(sc.note?(' — '+sc.note):'')+'</p>':'<p class="meta">Theo hội thoại '+(sc.book==='q3'?'Boya Bài ':(sc.book==='q4'?'Boya 2 Bài ':(sc.book==='q5'?'Hán ngữ 3 Bài ':(sc.book==='q6'?'Hán ngữ 4 Bài ':(sc.book==='q7'?'Hán ngữ 5 Bài ':'Bài ')))))+sc.lesson+((sc.book==='q3'||sc.book==='q4'||sc.book==='q5'||sc.book==='q6'||sc.book==='q7')?' · nghĩa tiếng Việt: dịch tham khảo (bổ sung)':'')+'</p>')+'</div>'+
      '<div class="chat">'+hist+'</div>'+
      '<div class="card"><p class="muted">'+esc(node.hint||'Hãy đáp lại.')+' Máy đọc câu trước, rồi tự mở mic. Nhấn lần nữa để dừng, hoặc gõ.</p>'+insecureNotice()+
      HNSpeech.speakCardHTML('','','',{mode:'convo',skill:'hoithoai',kind:'convo'})+
      '<details class="hint-box"><summary>Gợi ý đáp án</summary><ul>'+expects.map(e=>'<li><span class="zh">'+esc(e.zh)+'</span> · '+esc(e.py)+' — '+esc(e.vi)+(e.tags&&e.tags.indexOf('formal')>=0?' <span class="tag">lịch sự</span>':'')+(e.tags&&e.tags.indexOf('colloquial')>=0?' <span class="tag">văn nói</span>':'')+'</li>').join('')+'</ul></details>'+
      (m.feedback||'')+'</div>';
  }
  function speakThenListen(zh){
    if(!zh || !HNSpeech.speak) return;
    HNSpeech.speak(zh).then(function(){
      const card=document.querySelector('.speak-card[data-mode="convo"]');
      if(card && HNSpeech.isSecure() && HNSpeech.canRecognize() && HNSpeech.startListeningOn){
        HNSpeech.startListeningOn(card,{auto:true});
      }
    });
  }
  function convStart(id, autoSpeak){
    const sc=(w.HN_SCENARIOS||[]).find(x=>x.id===id);
    st.conv.sid=id; st.conv.node=sc?sc.start:null; st.conv.feedback=null; st.conv.typed=''; st.conv.history=[];
    const node=sc&&sc.nodes[sc.start];
    const n=pickNpc(node);
    if(n) st.conv.history.push({who:'npc',zh:n.zh,py:n.py,vi:n.vi});
    if(autoSpeak!==false && n) setTimeout(function(){ speakThenListen(n.zh); }, 400);
  }
  function convFeedback(best, user){
    const node=((w.HN_SCENARIOS||[]).find(x=>x.id===st.conv.sid)||{}).nodes[st.conv.node]||{};
    const hit=best.hit;
    const sc=best.score;
    let html='<div class="score-block"><p><strong>'+sc+'%</strong> · bạn nói: <span class="zh">'+esc(user)+'</span></p>';
    if(hit){
      html+='<p>'+(sc>=90?'Khớp tốt.':sc>=70?'Chấp nhận được — gần đúng ý.':'Chưa khớp ý lắm.')+' Gợi ý: <span class="zh">'+esc(hit.zh)+'</span> <span class="muted">'+esc(hit.py)+' — '+esc(hit.vi)+'</span></p>';
      const tags=hit.tags||[];
      if(tags.indexOf('formal')>=0) html+='<p class="muted">Đây là cách <strong>lịch sự / trang trọng</strong>.</p>';
      if(tags.indexOf('colloquial')>=0) html+='<p class="muted">Đây là cách <strong>văn nói tự nhiên</strong>.</p>';
    }
    const alts=(node.expect||[]).filter(e=>!hit || e.zh!==hit.zh);
    const col=alts.find(e=>(e.tags||[]).indexOf('colloquial')>=0);
    const form=alts.find(e=>(e.tags||[]).indexOf('formal')>=0);
    if(col && (!hit || (hit.tags||[]).indexOf('colloquial')<0))
      html+='<p>Nói tự nhiên hơn: <span class="zh">'+esc(col.zh)+'</span> · '+esc(col.py)+' — '+esc(col.vi)+'</p>';
    if(form && (!hit || (hit.tags||[]).indexOf('formal')<0))
      html+='<p>Cách lịch sự hơn: <span class="zh">'+esc(form.zh)+'</span> · '+esc(form.py)+' — '+esc(form.vi)+'</p>';
    if(node.tipColloquial) html+='<p class="muted">'+esc(node.tipColloquial)+'</p>';
    if(node.tipFormal) html+='<p class="muted">'+esc(node.tipFormal)+'</p>';
    html+='</div>';
    return html;
  }
  function convSubmit(text, meta){
    const sc=(w.HN_SCENARIOS||[]).find(x=>x.id===st.conv.sid);
    if(!sc) return;
    const node=sc.nodes[st.conv.node];
    if(!node) return;
    const user=String(text||'').trim();
    if(!user){ st.conv.feedback='<div class="notice">Hãy nói hoặc gõ một câu.</div>'; rerender(); return; }
    const best=matchExpect(user, node.expect||[]);
    const score=best.score;
    st.conv.history.push({who:'me', zh:user, note:score>=70?('Khớp '+score+'%'):('Chưa khớp lắm ('+score+'%)')});
    st.conv.feedback=convFeedback(best, user);
    if(meta && (meta.pcm||meta.analysis) && w.HNVoice){
      try{
        const target=(best.hit&&best.hit.zh)||user;
        const an=meta.analysis && (!best.hit || meta.analysis.target===target) ? meta.analysis :
          (meta.pcm?HNVoice.analyzePcm(meta.pcm, meta.sampleRate||48000, target, user, {pronScore:score}):null);
        if(an) st.conv.feedback+=HNVoice.renderPanel(an,{light:true});
      }catch(e){}
    }
    HNStore.recordAttempt({skill:'hoithoai',score:score,kind:'convo',words:[{hanzi:onlyHan((best.hit&&best.hit.zh)||user),score}],target:(best.hit&&best.hit.zh)||user,recognized:user});
    if(score>=70) HNStore.addXP(6,'convo');
    const next= score>=70 && best.hit && best.hit.next ? best.hit.next : (score>=70 ? 'end' : null);
    if(next){
      if(next==='end' || !sc.nodes[next]){
        st.conv.node='__end__';
        st.conv.history.push({who:'npc',zh:'好，谢谢！',py:'Hǎo, xièxie!',vi:'Được, cảm ơn! (kết thúc tình huống)'});
      }else{
        st.conv.node=next;
        const nn=sc.nodes[next];
        const n2=pickNpc(nn);
        if(n2){
          st.conv.history.push({who:'npc',zh:n2.zh,py:n2.py,vi:n2.vi});
          setTimeout(function(){ speakThenListen(n2.zh); }, 450);
        }
      }
    }
    rerender();
  }

  /* ===================== wiring ===================== */
  function rerender(){
    if(w.HNApp && HNApp.render) HNApp.render();
    else location.hash=location.hash;
  }
  function viewFor(a,b){
    if(a==='luyen' || (a==='luyen-noi' && !b)) return viewHub();
    if(a==='nghe-luyen') return viewNghe();
    if(a==='viet') return viewViet();
    if(a==='doc') return viewDoc();
    if(a==='nho') return viewNho();
    if(a==='hoi-thoai-tn'){
      if(b && st.conv.sid!==b){ convStart(b, true); /* render will be called again; fall through after state set */ }
      if(b && !st.conv.sid) convStart(b, true);
      if(!b){ st.conv.sid=null; st.conv.node=null; }
      return viewConvo();
    }
    return null;
  }
  function afterRender(a,b){
    if(a==='viet' && st.viet.mode==='stroke') mountHanzi();
    if(a==='hoi-thoai-tn' && b && st.conv.sid!==b){
      /* started from hash */
    }
    const inp=document.getElementById('sk-in');
    if(inp){
      inp.addEventListener('keydown', ev=>{
        if(ev.key==='Enter'){
          ev.preventDefault();
          const sk=inp.getAttribute('data-sk');
          if(sk==='nghe-dict') ngheGrade();
          else if(sk==='viet-py') vietGrade();
          else if(sk==='conv') convSubmit(inp.value);
        }
      });
    }
  }
  function handle(act, t, e){
    if(!act || act.indexOf('sk-')!==0) return false;
    if(act==='sk-rate'){ st.nghe.rate=parseFloat(t.getAttribute('data-rate')); rerender(); return true; }
    if(act==='sk-play'){ playAt(t.getAttribute('data-zh'), st.nghe.rate); return true; }
    if(act==='sk-nghe-mode'){ st.nghe.mode=t.getAttribute('data-mode'); st.nghe.items=[]; ngheEnsure(); rerender(); return true; }
    if(act==='sk-nghe-rebuild'){ st.nghe.items=[]; rerender(); return true; }
    if(act==='sk-nghe-reveal'){ st.nghe.reveal=true; rerender(); return true; }
    if(act==='sk-nghe-pick'){
      t.parentElement.querySelectorAll('.qopt').forEach(b=>b.classList.remove('on'));
      t.classList.add('on'); st.nghe.choice=t.getAttribute('data-val'); return true;
    }
    if(act==='sk-nghe-grade'){ ngheGrade(); return true; }
    if(act==='sk-nghe-next'){ st.nghe.i++; st.nghe.feedback=''; st.nghe.choice=null; st.nghe.reveal=false; rerender(); return true; }

    if(act==='sk-viet-mode'){ st.viet.mode=t.getAttribute('data-mode'); st.viet.items=[]; st.viet.feedback=''; vietEnsure(); rerender(); return true; }
    if(act==='sk-viet-rebuild'){ st.viet.items=[]; rerender(); return true; }
    if(act==='sk-viet-next'){ st.viet.i++; st.viet.feedback=''; st.viet.typed=''; rerender(); return true; }
    if(act==='sk-viet-grade'){ vietGrade(); return true; }
    if(act==='sk-viet-reset'){
      const it=st.viet.items[st.viet.i];
      if(it){ it.bank=shuffle((it.built||[]).concat(it.bank||[])); it.built=[]; }
      st.viet.feedback=''; rerender(); return true;
    }
    if(act==='sk-build'){
      const it=st.viet.items[st.viet.i]; if(!it) return true;
      const i=parseInt(t.getAttribute('data-i'),10);
      const tok=(it.bank||[]).splice(i,1)[0];
      if(tok){ it.built=it.built||[]; it.built.push(tok); }
      rerender(); return true;
    }
    if(act==='sk-unbuild'){
      const it=st.viet.items[st.viet.i]; if(!it) return true;
      const i=parseInt(t.getAttribute('data-i'),10);
      const tok=(it.built||[]).splice(i,1)[0];
      if(tok){ it.bank=it.bank||[]; it.bank.push(tok); }
      rerender(); return true;
    }
    if(act==='sk-hw-anim'){
      if(st.viet.writer) st.viet.writer.animateCharacter();
      return true;
    }
    if(act==='sk-hw-quiz'){
      if(!st.viet.writer) return true;
      st.viet.writer.quiz({
        onComplete: function(){
          st.viet.feedback='<p class="ok-msg">Viết đúng thứ tự nét. +XP</p><button type="button" class="btn block" data-act="sk-viet-next">Chữ tiếp</button>';
          const it=st.viet.items[st.viet.i];
          HNStore.recordAttempt({skill:'viet',score:100,kind:'stroke',words:it?[{hanzi:it.hanzi,score:100}]:[] ,target:it&&it.hanzi});
          HNStore.addXP(6,'viet-stroke');
          const box=document.querySelector('#hw-box');
          const slot=box && box.parentElement;
          if(slot){ const d=document.createElement('div'); d.innerHTML=st.viet.feedback; slot.appendChild(d); }
        },
        onMistake: function(){}
      });
      return true;
    }

    if(act==='sk-doc-prev'){ st.doc.i=Math.max(0,st.doc.i-1); st.doc.popup=null; st.doc.q=null; st.doc.qFeedback=''; rerender(); return true; }
    if(act==='sk-doc-next'){ st.doc.i=Math.min(st.doc.passages.length-1, st.doc.i+1); st.doc.popup=null; st.doc.q=null; st.doc.qFeedback=''; rerender(); return true; }
    if(act==='sk-doc-rebuild'){ st.doc.passages=[]; st.doc.i=0; rerender(); return true; }
    if(act==='sk-doc-tog'){ const k=t.getAttribute('data-k'); st.doc[k]=!st.doc[k]; rerender(); return true; }
    if(act==='sk-doc-tap'){
      const w0=t.getAttribute('data-w');
      st.doc.popup=lookup(w0);
      rerender(); return true;
    }
    if(act==='sk-doc-popclose'){ st.doc.popup=null; rerender(); return true; }
    if(act==='sk-doc-ans'){
      const q=st.doc.q; if(!q||st.doc.qAnswered) return true;
      const ok=t.getAttribute('data-val')===q.answer;
      t.classList.add(ok?'good':'bad');
      document.querySelectorAll('.qopt').forEach(b=>{ if(b.getAttribute('data-val')===q.answer) b.classList.add('good'); });
      st.doc.qAnswered=true;
      st.doc.qFeedback=ok?'<p class="ok-msg">Đúng.</p>':'<p>Đáp án: '+esc(q.answer)+'</p>';
      const p=st.doc.passages[st.doc.i];
      HNStore.recordAttempt({skill:'doc',score:ok?100:0,kind:'reading-q',target:q.answer});
      if(ok) HNStore.addXP(4,'doc');
      const out=t.closest('.card');
      if(out && !out.querySelector('.ok-msg') && !out.querySelector('p:not(.muted) + p')){
        /* fallback: rerender keeps classes lost, so just rerender with feedback */
      }
      rerender();
      return true;
    }

    if(act==='sk-nho-deck'){
      const id=t.getAttribute('data-deck');
      HNStore.srsSetDeck(id, t.checked);
      return true;
    }
    if(act==='sk-nho-start'){ st.nho.queue=[]; st.nho.current=null; nhoEnsure(); rerender(); return true; }
    if(act==='sk-nho-flip'){ st.nho.flipped=true; rerender(); return true; }
    if(act==='sk-nho-grade'){ nhoGrade(t.getAttribute('data-q')); return true; }

    if(act==='sk-conv-restart'){
      const id=t.getAttribute('data-id')||st.conv.sid;
      convStart(id, true); rerender(); return true;
    }
    if(act==='sk-conv-send'){
      const el=document.getElementById('sk-in');
      convSubmit(el?el.value:''); return true;
    }
    return false;
  }
  function receiveSpeech(text, audioUrl, meta){
    convSubmit(text||'', meta||{audioUrl:audioUrl});
  }

  HNSpeech.onUtterance=function(card, payload){
    if((payload && payload.mode==='convo') || (card && card.getAttribute('data-mode')==='convo')){
      receiveSpeech(payload&&payload.text, payload&&payload.audioUrl, payload);
      return true;
    }
    return false;
  };

  w.HNSkills={viewHub,viewNghe,viewViet,viewDoc,viewNho,viewConvo,viewFor,afterRender,handle,receiveSpeech,dueCount:()=>HNStore.srsDueCount(),lex,segment,lookup};
})(window);
