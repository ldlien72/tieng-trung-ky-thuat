/* Day picker, generated exercises, Tự luyện, weekly mixed tests */
(function(w){
  const esc=s=>HNSpeech.esc(s);
  const TYPES=[
    {id:'listen-mc',label:'Nghe chọn nghĩa'},
    {id:'dictation',label:'Nghe chép'},
    {id:'tone',label:'Nhận thanh điệu'},
    {id:'pinyin',label:'Gõ pinyin'},
    {id:'hz-vi',label:'Chữ → nghĩa'},
    {id:'vi-hz',label:'Nghĩa → chữ'},
    {id:'order',label:'Xếp câu'},
    {id:'cloze',label:'Điền từ'},
    {id:'match',label:'Ghép cặp'},
    {id:'read-mc',label:'Đọc hiểu'},
    {id:'speak',label:'Nói lại'}
  ];
  function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
  function pick(a,n){return shuffle(a).slice(0,Math.min(n,a.length));}
  function D(){ return w.HN_DATA||{}; }
  function lesson(n){ return (D().lessons||{})[String(n)]; }
  function planOf(n){ return (D().plan||[]).find(p=>p.n===n); }
  function lessonsOfDays(days){
    const set=[];
    (days||[]).forEach(d=>{
      const p=planOf(d);
      (p&&p.lessons&&p.lessons.length?p.lessons:[1]).forEach(n=>{ if(set.indexOf(n)<0 && lesson(n)) set.push(n); });
    });
    if(!set.length) set.push(1);
    return set.sort((a,b)=>a-b);
  }
  function vocab(lessons, bonus){
    const out=[];
    (lessons||[]).forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.vocab||[]).forEach(v=>out.push(Object.assign({lesson:n,bonus:false},v)));
      if(bonus) (L.bonus||[]).forEach(v=>out.push(Object.assign({lesson:n,bonus:true},v)));
    });
    return out;
  }
  function lines(lessons){
    const out=[];
    (lessons||[]).forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.dialogues||[]).forEach(d=>(d.lines||[]).forEach(ln=>out.push(Object.assign({lesson:n,dtitle:d.title},ln))));
    });
    return out;
  }
  function hskPool(levels){
    const decks=(w.HN_EXTRA&&HN_EXTRA.decks)||{};
    const out=[];
    (levels||[]).forEach(lv=>(decks[lv]||[]).forEach(it=>{
      if(it.h && it.v) out.push({hanzi:it.h,py:it.p,vi:it.v,lesson:null,bonus:true,lv});
    }));
    return out;
  }
  function onlyHan(s){ return HNSpeech.onlyHan(s); }
  function tokensOf(zh){
    if(w.HNSkills && HNSkills.segment){
      const segs=HNSkills.segment(zh).filter(x=>x.isWord && onlyHan(x.t));
      if(segs.length>=2) return segs.map(x=>x.t);
    }
    const h=onlyHan(zh);
    return h.length? [...h]: [zh];
  }

  function makeListenMC(pool){
    if(pool.length<2) return null;
    const ln=pick(pool,1)[0];
    const opts=shuffle([ln.vi].concat(pick(pool.filter(x=>x.vi&&x.vi!==ln.vi),3).map(x=>x.vi))).slice(0,4);
    if(opts.length<2) return null;
    return {kind:'listen-mc',skill:'nghe',zh:ln.zh,py:ln.py,vi:ln.vi,prompt:'Nghe rồi chọn nghĩa đúng.',answer:ln.vi,options:opts,bonus:!!ln.bonus};
  }
  function makeDictation(pool){
    const ln=pick(pool,1)[0]; if(!ln) return null;
    return {kind:'dictation',skill:'nghe',zh:ln.zh,py:ln.py,vi:ln.vi,prompt:'Nghe và gõ chữ Hán hoặc pinyin.',answer:onlyHan(ln.zh),bonus:!!ln.bonus};
  }
  function makeTone(voc){
    const v=pick(voc.filter(x=>x.py && /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(x.py)),1)[0];
    if(!v) return null;
    const tone=HNSpeech.toneOf(v.py.split(/[\s·]/)[0]||v.py);
    if(!tone) return null;
    return {kind:'tone',skill:'phatam',zh:v.hanzi,py:v.py,vi:v.vi,prompt:'Chữ này mang thanh điệu nào? (âm đầu)',answer:String(tone),options:['1','2','3','4'],bonus:!!v.bonus};
  }
  function makePinyin(voc){
    const v=pick(voc.filter(x=>x.py),1)[0]; if(!v) return null;
    return {kind:'pinyin',skill:'viet',zh:v.hanzi,py:v.py,vi:v.vi,prompt:'Gõ pinyin của chữ này (có thanh hoặc ni3hao3).',answer:v.py,bonus:!!v.bonus};
  }
  function makeHzVi(voc){
    const pool=voc.filter(x=>x.vi); if(pool.length<4) return null;
    const v=pick(pool,1)[0];
    const opts=shuffle([v.vi].concat(pick(pool.filter(x=>x.vi!==v.vi),3).map(x=>x.vi))).slice(0,4);
    return {kind:'hz-vi',skill:'tuvung',zh:v.hanzi,py:v.py,vi:v.vi,prompt:'Nghĩa của <span class="zh hanzi">'+esc(v.hanzi)+'</span> là gì?',answer:v.vi,options:opts,bonus:!!v.bonus};
  }
  function makeViHz(voc){
    const pool=voc.filter(x=>x.vi && onlyHan(x.hanzi).length<=4); if(pool.length<4) return null;
    const v=pick(pool,1)[0];
    const opts=shuffle([v.hanzi].concat(pick(pool.filter(x=>x.hanzi!==v.hanzi),3).map(x=>x.hanzi))).slice(0,4);
    return {kind:'vi-hz',skill:'tuvung',zh:v.hanzi,py:v.py,vi:v.vi,prompt:'“'+esc(v.vi)+'” là chữ nào?',answer:v.hanzi,options:opts,bonus:!!v.bonus};
  }
  function makeOrder(pool){
    const ln=pick(pool.filter(x=>onlyHan(x.zh).length>=3 && onlyHan(x.zh).length<=16),1)[0];
    if(!ln) return null;
    const toks=tokensOf(ln.zh);
    if(toks.length<2) return null;
    return {kind:'order',skill:'nguphap',zh:ln.zh,py:ln.py,vi:ln.vi,prompt:'Xếp lại câu đúng với nghĩa: '+ln.vi,answer:toks.join(''),tokens:shuffle(toks.slice()),_orig:toks,built:[],bonus:!!ln.bonus};
  }
  function makeCloze(pool, voc){
    const ln=pick(pool.filter(x=>onlyHan(x.zh).length>=4),1)[0];
    if(!ln) return null;
    const toks=tokensOf(ln.zh);
    if(toks.length<2) return null;
    const idx=Math.floor(Math.random()*toks.length);
    const ans=toks[idx];
    const blank=toks.slice(); blank[idx]='____';
    const others=voc.filter(v=>v.hanzi!==ans).map(v=>v.hanzi);
    const opts=shuffle([ans].concat(pick(others,3))).slice(0,4);
    if(opts.length<2) return null;
    return {kind:'cloze',skill:'nguphap',zh:ln.zh,py:ln.py,vi:ln.vi,prompt:'Điền từ vào chỗ trống: <span class="zh">'+esc(blank.join(''))+'</span>',answer:ans,options:opts,bonus:!!ln.bonus};
  }
  function makeMatch(voc){
    const pool=pick(voc.filter(x=>x.vi && x.hanzi),4);
    if(pool.length<3) return null;
    return {kind:'match',skill:'tuvung',prompt:'Ghép chữ Hán với nghĩa tiếng Việt.',pairs:pool.map(v=>({zh:v.hanzi,py:v.py,vi:v.vi})),left:shuffle(pool.map(v=>v.hanzi)),right:shuffle(pool.map(v=>v.vi)),picked:null,done:{},bonus:pool.some(v=>v.bonus)};
  }
  function makeRead(lessons){
    const n=pick(lessons,1)[0];
    const L=lesson(n); if(!L||!L.dialogues||!L.dialogues[0]) return null;
    const d=pick(L.dialogues,1)[0];
    const lined=(d.lines||[]).filter(l=>l.vi && l.zh);
    if(lined.length<2) return null;
    const target=pick(lined,1)[0];
    const opts=shuffle([target.vi].concat(pick(lined.filter(x=>x.vi!==target.vi),3).map(x=>x.vi))).slice(0,4);
    if(opts.length<2) return null;
    return {kind:'read-mc',skill:'doc',prompt:'Đọc đoạn rồi chọn nghĩa của câu 「'+target.zh+'」.',passage:lined,answer:target.vi,options:opts,zh:target.zh,py:target.py,vi:target.vi,lesson:n};
  }
  function makeSpeak(pool){
    const ln=pick(pool,1)[0]; if(!ln) return null;
    return {kind:'speak',skill:'phatam',zh:ln.zh||ln.hanzi,py:ln.py,vi:ln.vi,prompt:'Nghe mẫu rồi nói lại.',bonus:!!ln.bonus};
  }

  const MAKERS={
    'listen-mc':(ctx)=>makeListenMC(ctx.lines),
    'dictation':(ctx)=>makeDictation(ctx.lines),
    'tone':(ctx)=>makeTone(ctx.voc),
    'pinyin':(ctx)=>makePinyin(ctx.voc),
    'hz-vi':(ctx)=>makeHzVi(ctx.voc),
    'vi-hz':(ctx)=>makeViHz(ctx.voc),
    'order':(ctx)=>makeOrder(ctx.lines),
    'cloze':(ctx)=>makeCloze(ctx.lines, ctx.voc),
    'match':(ctx)=>makeMatch(ctx.voc),
    'read-mc':(ctx)=>makeRead(ctx.lessons),
    'speak':(ctx)=>makeSpeak(ctx.lines.length?ctx.lines:ctx.voc)
  };

  function generate(days, typeIds, count, includeHsk){
    const lessons=lessonsOfDays(days);
    let voc=vocab(lessons, true);
    const ln=lines(lessons);
    if(includeHsk){
      const lv=includeHsk===true?['hsk1']:includeHsk;
      voc=voc.concat(pick(hskPool(lv), 80));
    }
    const ctx={lessons,voc,lines:ln};
    const ids=(typeIds && typeIds.length && typeIds[0]!=='mix')?typeIds:TYPES.map(t=>t.id);
    const items=[];
    let guard=0;
    while(items.length<count && guard<count*8){
      guard++;
      const id=ids[items.length % ids.length];
      const mk=MAKERS[id]; if(!mk) continue;
      const it=mk(ctx);
      if(!it) continue;
      it._type=id;
      items.push(it);
    }
    return {lessons, items:shuffle(items), days:days.slice()};
  }

  const st={items:[],i:0,scores:[],days:[],title:'Bài tập',mode:'day',typ:'mix',count:20,endless:false,includeHsk:false,hsk:['hsk1'],feedback:'',choice:null,matchPick:null};

  function startSession(opts){
    const days=opts.days&&opts.days.length?opts.days:[HNStore.focusDay()];
    const typ=opts.typ||'mix';
    const count=opts.count||30;
    const typeIds=typ==='mix'?null:[typ];
    const pack=generate(days, typeIds, count, opts.includeHsk? (opts.hsk||['hsk1']): false);
    st.items=pack.items; st.i=0; st.scores=[]; st.days=days; st.title=opts.title||'Bài tập';
    st.mode=opts.mode||'day'; st.typ=typ; st.count=count; st.endless=!!opts.endless;
    st.includeHsk=!!opts.includeHsk; st.hsk=opts.hsk||['hsk1'];
    st.feedback=''; st.choice=null; st.matchPick=null;
    w.location.hash='#/bai-tap/lam';
  }

  function bookBar(){
    if(!(w.HNBooks&&HNStore.currentBook)) return '';
    const cur=HNStore.currentBook();
    return '<div class="seg book-seg">'+['q1','q2','q3','q4','q5','q6','q7'].map(id=>{
      const m=HNBooks.META[id];
      return '<button type="button" data-act="book-set" data-val="'+id+'" class="'+(cur===id?'on':'')+'">'+m.short+' · '+m.lessonsHint+'</button>';
    }).join('')+'</div>';
  }
  function planN(){ return (w.HNStore&&HNStore.planLen)?HNStore.planLen():((D().plan||[]).length||30); }
  function crumbs(cur){
    return '<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a> · <a href="#/chon-ngay">Chọn ngày</a>'+(cur?(' · '+cur):'')+'</p>';
  }
  function statusLabel(stt, score){
    if(stt==='done') return '<span class="tag green">Xong'+(score!=null?(' '+score+'%'):'')+'</span>';
    if(stt==='progress') return '<span class="tag yellow">Đang học'+(score!=null?(' '+score+'%'):'')+'</span>';
    return '<span class="tag">Chưa học</span>';
  }

  function viewPicker(){
    const today=HNStore.planDayNumber();
    const focus=HNStore.focusDay();
    const selected=HNStore.selectedDays();
    const plan=D().plan||[];
    const cells=plan.map(p=>{
      const stt=HNStore.dayStatus(p.n);
      const sc=HNStore.dayScore(p.n);
      const on=selected.indexOf(p.n)>=0;
      const rec=p.n===today;
      const foc=p.n===focus;
      return '<div class="day-cell '+stt+(rec?' today':'')+(foc?' focus':'')+(on?' sel':'')+'" data-day="'+p.n+'">'+
        '<button type="button" class="day-main" data-act="pr-open-day" data-day="'+p.n+'">'+
        '<strong>Ngày '+p.n+'</strong><span class="muted">'+esc(p.date_vi)+'</span>'+
        statusLabel(stt, sc)+
        (rec?'<span class="mini">Gợi ý hôm nay</span>':'')+
        '</button>'+
        '<label class="day-check"><input type="checkbox" data-act="pr-toggle-day" data-day="'+p.n+'" '+(on?'checked':'')+'> Chọn</label>'+
        '</div>';
    }).join('');
    const n=selected.length;
    const bar=n?('<div class="card sel-bar"><p>Đã chọn <strong>'+n+'</strong> ngày: '+selected.map(d=>'Ngày '+d).join(', ')+'</p>'+
      '<div class="stack"><a class="btn block" href="#/bai-tap">Làm bài tập các ngày đã chọn</a>'+
      '<a class="btn teal block" href="#/tu-luyen">Tự luyện các ngày đã chọn</a>'+
      '<button type="button" class="btn ghost block" data-act="pr-clear-sel">Bỏ chọn hết</button></div></div>'):
      '<p class="muted">Chọn một hoặc nhiều ngày (ví dụ Ngày 1 và Ngày 3) rồi mở bài tập / tự luyện. Hoặc bấm vào ô ngày để học đúng ngày đó. Không bị khóa theo hôm nay.</p>';
    const meta=(D().bookMeta)||{};
    const range=(meta.startVi&&meta.endVi)?(meta.startVi+'–'+meta.endVi):'';
    return crumbs()+'<div class="hero"><h1>Chọn ngày học</h1>'+
      bookBar()+
      '<p>'+(range?('Kế hoạch '+range+'. '):'')+'Hôm nay gợi ý <strong>Ngày '+today+'</strong>, bạn đang xem <strong>Ngày '+focus+'</strong>. Có thể ôn ngày cũ hoặc học trước ngày sau.</p></div>'+
      bar+'<div class="day-grid">'+cells+'</div>';
  }

  function viewDay(n){
    n=parseInt(n,10)||HNStore.focusDay();
    HNStore.setFocusDay(n);
    const p=planOf(n)||{};
    const today=HNStore.planDayNumber();
    const stt=HNStore.dayStatus(n);
    const sc=HNStore.dayScore(n);
    const les=(p.lessons||[]).map(x=>'<a class="btn sm ghost" href="#/bai/'+x+'">Bài '+x+' <span class="zh">'+(lesson(x)?esc(lesson(x).title_zh):'')+'</span></a>').join('');
    const SK=[{id:'phatam',ic:'🗣️',label:'Phát âm'},{id:'tuvung',ic:'📘',label:'Từ vựng'},{id:'nghe',ic:'👂',label:'Nghe'},{id:'hoithoai',ic:'💬',label:'Hội thoại'},{id:'nguphap',ic:'🧩',label:'Ngữ pháp'}];
    const units=SK.map(u=>{
      const rec=(HNStore.load().units||{})[(HNStore.unitKey?HNStore.unitKey(n,u.id):('d'+n+'-'+u.id))];
      return '<a class="rowlink" href="#/unit/'+u.id+'/'+n+'"><div class="badge">'+u.ic+'</div><div class="grow"><strong>'+esc(u.label)+'</strong><span class="muted">'+(rec?('Đã luyện · '+rec.score+'%'):'Chưa làm')+'</span></div></a>';
    }).join('');
    return crumbs('Ngày '+n)+'<div class="hero"><h1>Ngày '+n+'/'+planN()+'</h1>'+
      '<p class="meta">'+esc(p.date_vi||'')+' ('+esc(p.wday||'')+')'+(n===today?' · gợi ý hôm nay':'')+'</p>'+
      '<p><strong>'+esc(p.title||'')+'</strong></p><p class="muted">'+esc(p.detail||'')+'</p>'+
      statusLabel(stt,sc)+'</div>'+
      '<div class="card"><h3>Bài học</h3><div class="flex">'+(les||'<span class="muted">Ngày tổng kết — ôn chỗ yếu hoặc tự luyện.</span>')+'</div></div>'+
      '<div class="card"><h3>Bài tập ngày này</h3><p class="muted">Khoảng 30 câu nhiều dạng: nghe, viết pinyin, điền từ, xếp câu, đọc hiểu, nói.</p>'+
      '<button type="button" class="btn block" data-act="pr-start-day" data-day="'+n+'" data-count="30">Làm 30 câu bài tập</button>'+
      '<a class="btn ghost block" href="#/tu-luyen">Tự luyện (chọn dạng & số câu)</a></div>'+
      '<div class="card"><h3>Năm đơn vị luyện nói</h3>'+units+'</div>'+
      '<label class="chk"><input type="checkbox" data-act="daydone" data-day="'+n+'" '+((HNStore.isDayMarked?HNStore.isDayMarked(n):HNStore.load().days[String(n)])?'checked':'')+'> Đã hoàn thành ngày '+n+'</label>';
  }

  function viewTuLuyen(){
    const selected=HNStore.selectedDays();
    const focus=HNStore.focusDay();
    const days=selected.length?selected:[focus];
    const typ=st.typ||'mix';
    const count=st.count||20;
    const typeBtns=['mix'].concat(TYPES.map(t=>t.id)).map(id=>{
      const lab=id==='mix'?'Hỗn hợp':(TYPES.find(t=>t.id===id)||{}).label;
      return '<button type="button" class="chipbtn '+(typ===id?'on':'')+'" data-act="pr-set-typ" data-typ="'+id+'">'+esc(lab)+'</button>';
    }).join('');
    return crumbs('Tự luyện')+'<div class="hero"><h1>Tự luyện</h1>'+
      '<p>Luyện không giới hạn từ các ngày bạn chọn (giáo trình'+(st.includeHsk?' + HSK bổ sung':'')+'). Hôm nay không khóa ngày khác.</p></div>'+
      '<div class="card"><h3>Nguồn ngày</h3>'+
      '<p>Đang dùng: <strong>'+days.map(d=>'Ngày '+d).join(', ')+'</strong></p>'+
      '<a class="btn sm ghost" href="#/chon-ngay">Chọn thêm / bớt ngày</a></div>'+
      '<div class="card"><h3>Dạng bài</h3><div class="flex typ-wrap">'+typeBtns+'</div></div>'+
      '<div class="card"><h3>Số câu</h3><div class="seg">'+
      [10,20,50].map(c=>'<button type="button" data-act="pr-set-count" data-count="'+c+'" class="'+(count===c?'on':'')+'">'+c+' câu</button>').join('')+
      '</div>'+
      '<label class="chk"><input type="checkbox" data-act="pr-endless" '+(st.endless?'checked':'')+'> Luyện liên tục (hết lượt thì xáo thêm)</label>'+
      '<label class="chk"><input type="checkbox" data-act="pr-hsk" '+(st.includeHsk?'checked':'')+'> Thêm từ HSK 1 (bổ sung)</label>'+
      '<button type="button" class="btn block" data-act="pr-start-tu">Bắt đầu tự luyện</button></div>'+
      '<div class="card"><h3>Đề luyện theo tuần</h3>'+
      (D().weeks||[{n:1,label:'Tuần 1'},{n:2,label:'Tuần 2'},{n:3,label:'Tuần 3'},{n:4,label:'Tuần 4'}]).map(w0=>
        '<a class="rowlink" href="#/de-tuan/'+w0.n+'"><div class="badge">'+w0.n+'</div><div class="grow"><strong>'+esc(w0.label)+'</strong><span class="muted">25 câu hỗn hợp</span></div></a>'
      ).join('')+'</div>';
  }

  function viewWeekly(week){
    week=parseInt(week,10)||1;
    const weeks=D().weeks||[];
    const fromData=weeks.find(w0=>Number(w0.n)===week);
    const map={1:[1,2,3,4,5,6,7],2:[8,9,10,11,12,13,14],3:[15,16,17,18,19,20,21],4:[22,23,24,25,26,27,28]};
    const days=(fromData&&fromData.days)||map[week]||map[1];
    startSession({days, typ:'mix', count:25, title:'Đề luyện tuần '+week, mode:'weekly', includeHsk:false});
    return '<p class="muted">Đang mở đề tuần '+week+'…</p>';
  }

  function barePy(s){
    if(w.HNSkills && HNSkills /* no export */){}
    let t=String(s||'').toLowerCase();
    const marks={'ā':'a','á':'a','ǎ':'a','à':'a','ē':'e','é':'e','ě':'e','è':'e','ī':'i','í':'i','ǐ':'i','ì':'i','ō':'o','ó':'o','ǒ':'o','ò':'o','ū':'u','ú':'u','ǔ':'u','ù':'u','ǖ':'u','ǘ':'u','ǚ':'u','ǜ':'u','ü':'u'};
    Object.keys(marks).forEach(k=>{ t=t.split(k).join(marks[k]); });
    return t.replace(/[0-9\s'’·.\-_]/g,'');
  }
  function gradeCurrent(){
    const it=st.items[st.i]; if(!it) return;
    let sc=0, detail='';
    const kind=it.kind;
    if(kind==='listen-mc'||kind==='hz-vi'||kind==='vi-hz'||kind==='cloze'||kind==='read-mc'||kind==='tone'){
      const ok=st.choice && String(st.choice)===String(it.answer);
      sc=ok?100:0;
      detail=ok?'<p class="ok-msg">Đúng.</p>':'<p>Đáp án: <strong class="zh">'+esc(String(it.answer))+'</strong>'+(it.py?(' · '+esc(it.py)):'')+(it.vi && kind!=='hz-vi'?' — '+esc(it.vi):'')+'</p>';
    }else if(kind==='dictation'||kind==='pinyin'){
      const el=document.getElementById('pr-in');
      const val=el?el.value.trim():'';
      if(kind==='dictation'){
        const a=onlyHan(val), b=onlyHan(it.zh);
        if(a&&a===b) sc=100;
        else if(barePy(val) && barePy(val)===barePy(it.py||HNSpeech.pinyinLine(it.zh))) sc=90;
        else sc=0;
        detail=sc>=80?'<p class="ok-msg">Đúng.</p>':'<p>Đáp án: <span class="zh">'+esc(it.zh)+'</span> · '+esc(it.py||'')+'</p>';
      }else{
        sc= barePy(val) && barePy(val)===barePy(it.py) ? (val===it.py?100:92) : 0;
        /* loose: ignore tone numbers match */
        if(!sc && barePy(val) && barePy(val)===barePy(it.py)) sc=90;
        detail=sc>=80?'<p class="ok-msg">Đúng. '+esc(it.py)+'</p>':'<p>Đáp án: <strong>'+esc(it.py)+'</strong></p>';
      }
    }else if(kind==='order'){
      const got=(it.built||[]).join('');
      sc=(got===it.answer || got===onlyHan(it.zh))?100:0;
      detail=sc?'<p class="ok-msg">Đúng.</p>':'<p>Đáp án: <span class="zh">'+esc(it.zh)+'</span></p>';
    }else if(kind==='match'){
      const n=it.pairs.length;
      const ok=Object.keys(it.done||{}).length;
      sc=n?Math.round(ok/n*100):0;
      detail='<p>Bạn ghép đúng '+ok+'/'+n+' cặp.</p>';
    }else if(kind==='speak'){
      /* scored via mic already; if no score, skip */
      sc=typeof it._score==='number'?it._score:0;
      detail=sc?(''):'<p class="muted">Hãy nói hoặc tự chấm trước khi sang câu sau.</p>';
      if(!sc && !it._self){ st.feedback='<div class="notice">Hãy nói vào mic hoặc tự chấm, rồi bấm Câu tiếp.</div>'; rerender(); return; }
    }
    it._score=sc;
    st.feedback='<div class="score-block"><p><strong>'+sc+'%</strong></p>'+detail+
      '<button type="button" class="btn block" data-act="pr-next">Câu tiếp</button></div>';
    HNStore.recordAttempt({skill:it.skill||'tuvung',score:sc,kind:'practice-'+kind,words:it.zh?[{hanzi:onlyHan(it.zh),score:sc}]:[],target:it.zh||it.answer});
    if(sc>=80) HNStore.addXP(3,'practice');
    rerender();
  }

  function finishSession(){
    const scores=st.scores.concat(st.items[st.i] && typeof st.items[st.i]._score==='number' && st.scores.length===st.i ? [st.items[st.i]._score]: []);
    /* scores already pushed on next */
    const arr=st.scores;
    const avg=arr.length?Math.round(arr.reduce((a,b)=>a+b,0)/arr.length):0;
    (st.days||[]).forEach(d=>HNStore.recordDayPractice(d, avg, arr.length));
    if(st.mode==='weekly'){
      const s=HNStore.load(); s.quizScores=s.quizScores||{};
      s.quizScores[((HNStore.currentBook&&(HNStore.currentBook()==='q3'||HNStore.currentBook()==='q4'||HNStore.currentBook()==='q5'||HNStore.currentBook()==='q6'||HNStore.currentBook()==='q7'))?HNStore.currentBook()+'-':'')+'luyen-tuan-'+((st.title||'').replace(/\D/g,'')||'?')]={pct:avg,ok:arr.filter(x=>x>=80).length,total:arr.length,at:HNStore.todayISO()};
      HNStore.save(s);
    }
    return crumbs(st.title)+'<div class="hero center"><h1>Hết lượt</h1>'+
      '<div class="ring '+HNSpeech.colorFor(avg)+'"><span>'+avg+'</span><small>%</small></div>'+
      '<p>Đúng mức trung bình '+avg+'% · '+arr.length+' câu'+(st.days&&st.days.length?(' · Ngày '+st.days.join(', ')): '')+'.</p>'+
      '<button type="button" class="btn block" data-act="pr-again">Luyện bộ mới</button>'+
      '<a class="btn ghost block" href="#/tu-luyen">Về tự luyện</a>'+
      '<a class="btn ghost block" href="#/chon-ngay">Chọn ngày khác</a></div>';
  }

  function goNext(){
    const it=st.items[st.i];
    if(it && typeof it._score==='number') st.scores.push(it._score);
    st.i++; st.feedback=''; st.choice=null; st.matchPick=null;
    if(st.i>=st.items.length){
      if(st.endless){
        const pack=generate(st.days, st.typ==='mix'?null:[st.typ], st.count, st.includeHsk?st.hsk:false);
        st.items=st.items.concat(pack.items);
      }
    }
    rerender();
  }

  function viewExercise(){
    if(!st.items.length) return crumbs()+'<div class="hero"><h1>Chưa có bài</h1><p><a class="btn" href="#/tu-luyen">Tới Tự luyện</a></p></div>';
    if(st.i>=st.items.length) return finishSession();
    const it=st.items[st.i];
    const typLab=(TYPES.find(t=>t.id===it._type||t.id===it.kind)||{}).label||it.kind;
    let body='';
    if(it.kind==='speak'){
      body=HNSpeech.speakCardHTML(it.zh,it.py,it.vi||it.prompt,{skill:it.skill||'phatam',kind:'practice-speak'});
    }else if(it.kind==='dictation'||it.kind==='pinyin'){
      body='<div class="card center">'+(it.kind==='pinyin'?'<div class="zh hanzi" style="font-size:2.2rem">'+esc(it.zh)+'</div>':'<p class="muted">Không hiện chữ — hãy nghe.</p>')+
        '<div class="flex" style="justify-content:center;margin:8px 0">'+HNSpeech.playBtn(it.zh,'Nghe')+'</div>'+
        '<input class="search" id="pr-in" placeholder="'+(it.kind==='pinyin'?'pinyin…':'chữ Hán / pinyin…')+'" autocomplete="off" autocapitalize="off">'+
        '<button type="button" class="btn block" data-act="pr-grade">Chấm</button></div>';
    }else if(it.kind==='order'){
      body='<div class="card"><p class="muted">'+esc(it.vi||'')+'</p>'+
        '<div class="slot">'+(it.built||[]).map((t,i)=>'<button type="button" class="chipbtn" data-act="pr-unbuild" data-i="'+i+'">'+esc(t)+'</button>').join('')+'</div>'+
        '<div class="flex" style="flex-wrap:wrap;gap:8px">'+(it.tokens||[]).map((t,i)=>'<button type="button" class="chipbtn" data-act="pr-build" data-i="'+i+'">'+esc(t)+'</button>').join('')+'</div>'+
        '<button type="button" class="btn block" style="margin-top:12px" data-act="pr-grade">Chấm câu</button></div>';
    }else if(it.kind==='match'){
      const done=it.done||{};
      body='<div class="card"><div class="match-grid">'+
        '<div>'+(it.left||[]).map(z=>{
          const used=Object.keys(done).indexOf(z)>=0;
          return '<button type="button" class="qopt'+(st.matchPick===z?' on':'')+(used?' good':'')+'" data-act="pr-match-l" data-z="'+esc(z)+'" '+(used?'disabled':'')+'><span class="zh">'+esc(z)+'</span></button>';
        }).join('')+'</div>'+
        '<div>'+(it.right||[]).map(v=>{
          const used=Object.values(done).indexOf(v)>=0;
          return '<button type="button" class="qopt'+(used?' good':'')+'" data-act="pr-match-r" data-v="'+esc(v)+'" '+(used?'disabled':'')+'>'+esc(v)+'</button>';
        }).join('')+'</div></div>'+
        '<button type="button" class="btn block" style="margin-top:12px" data-act="pr-grade">Chấm cặp đã ghép</button></div>';
    }else if(it.kind==='read-mc'){
      const pass=(it.passage||[]).map(l=>'<div class="rd-line">'+(l.who?'<div class="who">'+esc(l.who)+'</div>':'')+'<div><div class="zh">'+esc(l.zh)+'</div><div class="tpy">'+esc(l.py||'')+'</div></div></div>').join('');
      body='<div class="card rd-pass">'+pass+'</div><div class="card"><p>'+esc(it.prompt)+'</p><div class="stack">'+
        (it.options||[]).map(o=>'<button type="button" class="qopt" data-act="pr-pick" data-val="'+esc(o)+'">'+esc(o)+'</button>').join('')+
        '</div><button type="button" class="btn block" style="margin-top:8px" data-act="pr-grade">Chấm</button></div>';
    }else if(it.kind==='tone'){
      body='<div class="card center"><div class="zh hanzi" style="font-size:2.2rem">'+esc(it.zh)+'</div>'+
        '<div class="flex" style="justify-content:center">'+HNSpeech.playBtn(it.zh,'Nghe')+'</div>'+
        '<p>'+esc(it.prompt)+'</p><div class="seg">'+
        [['1','Thanh 1 ˉ'],['2','Thanh 2 ˊ'],['3','Thanh 3 ˇ'],['4','Thanh 4 ˋ']].map(([v,lab])=>'<button type="button" data-act="pr-pick" data-val="'+v+'" class="'+(String(st.choice)===v?'on':'')+'">'+lab+'</button>').join('')+
        '</div><button type="button" class="btn block" data-act="pr-grade">Chấm</button></div>';
    }else{
      /* mc types */
      const play=it.kind==='listen-mc'?'<div class="flex" style="justify-content:center;margin:8px 0">'+HNSpeech.playBtn(it.zh,'Nghe')+'</div>':'';
      const show=it.kind==='listen-mc'?'':'';
      body='<div class="card">'+play+'<p>'+(it.prompt||'')+'</p><div class="stack">'+
        (it.options||[]).map(o=>'<button type="button" class="qopt" data-act="pr-pick" data-val="'+esc(o)+'">'+(it.kind==='vi-hz'?'<span class="zh hanzi">'+esc(o)+'</span>':esc(o))+'</button>').join('')+
        '</div><button type="button" class="btn block" style="margin-top:8px" data-act="pr-grade">Chấm</button></div>';
    }
    return crumbs(esc(st.title))+'<div class="hero"><h1>'+esc(st.title)+'</h1>'+
      '<p class="meta">'+(st.i+1)+' / '+(st.endless?'∞ ('+st.items.length+')':st.items.length)+' · '+esc(typLab)+
      (it.bonus?' · bổ sung':'')+(st.days&&st.days.length?(' · Ngày '+st.days.join(', ')): '')+'</p>'+
      '<div class="progress"><span style="width:'+Math.round(st.i/Math.max(st.items.length,1)*100)+'%"></span></div></div>'+
      body+(st.feedback||'');
  }

  function viewBaiTapHub(){
    const selected=HNStore.selectedDays();
    const focus=HNStore.focusDay();
    const days=selected.length?selected:[focus];
    return crumbs('Bài tập')+'<div class="hero"><h1>Bài tập</h1>'+
      '<p>Làm nhiều dạng câu từ ngày bạn chọn. Đang dùng: <strong>'+days.map(d=>'Ngày '+d).join(', ')+'</strong>.</p>'+
      '<a class="btn sm ghost" href="#/chon-ngay">Đổi ngày</a></div>'+
      '<div class="card"><button type="button" class="btn block" data-act="pr-start-mix" data-count="30">Làm 30 câu hỗn hợp</button>'+
      '<button type="button" class="btn ghost block" data-act="pr-start-mix" data-count="20">Làm 20 câu</button>'+
      '<a class="btn ghost block" href="#/tu-luyen">Tự luyện (chọn dạng)</a></div>';
  }

  function rerender(){ if(w.HNApp&&HNApp.render) HNApp.render(); }

  function handle(act,t,e){
    if(!act || act.indexOf('pr-')!==0 && act!=='pr-endless' && act!=='pr-hsk') return false;
    if(act==='pr-toggle-day'){
      HNStore.toggleSelectedDay(t.getAttribute('data-day'));
      if(location.hash.indexOf('chon-ngay')>=0) rerender();
      return true;
    }
    if(act==='pr-clear-sel'){ HNStore.setSelectedDays([]); rerender(); return true; }
    if(act==='pr-open-day'){
      const d=t.getAttribute('data-day');
      HNStore.setFocusDay(d);
      location.hash='#/ngay/'+d;
      return true;
    }
    if(act==='pr-start-day'){
      startSession({days:[parseInt(t.getAttribute('data-day'),10)], typ:'mix', count:parseInt(t.getAttribute('data-count'),10)||30, title:'Bài tập ngày '+t.getAttribute('data-day'), mode:'day'});
      return true;
    }
    if(act==='pr-start-mix'){
      const selected=HNStore.selectedDays();
      const days=selected.length?selected:[HNStore.focusDay()];
      startSession({days, typ:'mix', count:parseInt(t.getAttribute('data-count'),10)||30, title:'Bài tập', mode:'day'});
      return true;
    }
    if(act==='pr-set-typ'){ st.typ=t.getAttribute('data-typ'); rerender(); return true; }
    if(act==='pr-set-count'){ st.count=parseInt(t.getAttribute('data-count'),10); rerender(); return true; }
    if(act==='pr-endless'){ st.endless=!!t.checked; return true; }
    if(act==='pr-hsk'){ st.includeHsk=!!t.checked; return true; }
    if(act==='pr-start-tu'){
      const selected=HNStore.selectedDays();
      const days=selected.length?selected:[HNStore.focusDay()];
      startSession({days, typ:st.typ, count:st.count, title:'Tự luyện', mode:'tu', endless:st.endless, includeHsk:st.includeHsk, hsk:st.hsk});
      return true;
    }
    if(act==='pr-pick'){
      const box=t.closest('.card')||t.closest('#app');
      if(box) box.querySelectorAll('.qopt,.seg button').forEach(b=>b.classList.remove('on'));
      t.classList.add('on');
      st.choice=t.getAttribute('data-val');
      return true;
    }
    if(act==='pr-grade'){ gradeCurrent(); return true; }
    if(act==='pr-next'){ goNext(); return true; }
    if(act==='pr-again'){
      startSession({days:st.days, typ:st.typ, count:st.count, title:st.title, mode:st.mode, endless:st.endless, includeHsk:st.includeHsk, hsk:st.hsk});
      return true;
    }
    if(act==='pr-build'){
      const it=st.items[st.i]; if(!it) return true;
      const i=parseInt(t.getAttribute('data-i'),10);
      const tok=(it.tokens||[]).splice(i,1)[0];
      if(tok){ it.built=it.built||[]; it.built.push(tok); }
      rerender(); return true;
    }
    if(act==='pr-unbuild'){
      const it=st.items[st.i]; if(!it) return true;
      const i=parseInt(t.getAttribute('data-i'),10);
      const tok=(it.built||[]).splice(i,1)[0];
      if(tok){ it.tokens=it.tokens||[]; it.tokens.push(tok); }
      rerender(); return true;
    }
    if(act==='pr-match-l'){ st.matchPick=t.getAttribute('data-z'); rerender(); return true; }
    if(act==='pr-match-r'){
      const it=st.items[st.i]; if(!it||!st.matchPick) return true;
      const v=t.getAttribute('data-v');
      const pair=it.pairs.find(p=>p.zh===st.matchPick);
      it.done=it.done||{};
      if(pair && pair.vi===v){ it.done[st.matchPick]=v; }
      st.matchPick=null;
      rerender(); return true;
    }
    return false;
  }

  function viewFor(a,b){
    if(a==='chon-ngay'||a==='ke-hoach') return viewPicker();
    if(a==='ngay') return viewDay(b);
    if(a==='tu-luyen') return viewTuLuyen();
    if(a==='bai-tap' && b==='lam') return viewExercise();
    if(a==='bai-tap') return viewBaiTapHub();
    if(a==='de-tuan') return viewWeekly(b);
    return null;
  }

  function afterRender(a){
    const inp=document.getElementById('pr-in');
    if(inp){
      inp.addEventListener('keydown', ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); gradeCurrent(); } });
    }
    /* speak items: capture score via HNApp.applyMicResult already records; mark _score from last attempt is harder.
       We'll hook HNSpeech.onUtterance? applyMicResult in app will set last score. Store on item via event. */
    const card=document.querySelector('.speak-card');
    if(card && st.items[st.i] && st.items[st.i].kind==='speak'){
      card.addEventListener('hn-score', ev=>{
        if(st.items[st.i]) st.items[st.i]._score=ev.detail&&ev.detail.score;
      });
    }
  }

  w.HNPractice={viewPicker,viewDay,viewTuLuyen,viewExercise,viewBaiTapHub,viewFor,handle,afterRender,generate,startSession,TYPES,lessonsOfDays};
})(window);
