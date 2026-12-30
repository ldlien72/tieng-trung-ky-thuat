/* Mobile SPA — Tiếng Trung Kỹ Thuật */
(function(w){
  const SKILLS=[
    {id:'phatam',  key:'phatam',  label:'Phát âm', ic:'🗣️'},
    {id:'tuvung',  key:'tuvung',  label:'Từ vựng', ic:'📘'},
    {id:'nghe',    key:'nghe',    label:'Nghe', ic:'👂'},
    {id:'hoithoai',key:'hoithoai',label:'Hội thoại', ic:'💬'},
    {id:'nguphap', key:'nguphap', label:'Ngữ pháp', ic:'🧩'}
  ];
  const TEST_DAYS_Q1={7:'kt-tuan-1',14:'kt-tuan-2',21:'kt-tuan-3',29:'kt-cuoi'};
  const D=()=>w.HN_DATA;
  const QZ=()=>Object.assign({}, w.HN_QUIZZES||{}, w.HN_QUIZZES_Q2||{}, w.HN_QUIZZES_Q3||{}, w.HN_QUIZZES_Q4||{}, w.HN_QUIZZES_Q5||{}, w.HN_QUIZZES_Q6||{}, w.HN_QUIZZES_Q7||{}, (D()&&D().quizzes)||{});
  function lessonQuizId(n){ const b=currentBk(); return ((b==='q3'||b==='q4'||b==='q5'||b==='q6'||b==='q7')?b+'-luyen-':'luyen-')+n; }
  function testDays(){ return (D()&&D().tests)|| ((currentBk()==='q2'||currentBk()==='q3'||currentBk()==='q4'||currentBk()==='q5'||currentBk()==='q6'||currentBk()==='q7')?{}:TEST_DAYS_Q1); }
  function currentBk(){ return (w.HNStore&&HNStore.currentBook)?HNStore.currentBook():'q1'; }
  function planN(){ return (w.HNStore&&HNStore.planLen)?HNStore.planLen():((D().plan||[]).length||30); }
  function markedCount(){
    const s=HNStore.load();
    if(HNStore.isDayMarked){
      let n=0; const N=planN();
      for(let i=1;i<=N;i++) if(HNStore.isDayMarked(i)) n++;
      return n;
    }
    return Object.keys(s.days||{}).filter(k=>s.days[k]).length;
  }
  function bookBar(){
    if(!(w.HNBooks&&HNStore.currentBook)) return '';
    const cur=currentBk();
    const today=HNStore.todayISO();
    const tip=cur==='q7'
      ? '<p class="muted">Quyển 7 · Giáo trình Hán ngữ 5 (Bài 1–13, bản tiếng Việt + audio gốc của sách) — kế hoạch 45 ngày 12/08/2027–25/09/2027. Nghĩa câu 课文 là dịch tham khảo (bổ sung).</p>'
      : cur==='q6'
      ? '<p class="muted">Quyển 6 · Giáo trình Hán ngữ 4 (Bài 11–20, bản tiếng Việt + audio gốc của sách) — kế hoạch 45 ngày 28/06/2027–11/08/2027. Nghĩa câu 课文 là dịch tham khảo (bổ sung). Quyển 7 (Hán ngữ 5) từ 12/08/2027.</p>'
      : cur==='q5'
      ? '<p class="muted">Quyển 5 · Giáo trình Hán ngữ 3 (10 bài, bản tiếng Việt + audio gốc của sách) — kế hoạch 45 ngày 14/05/2027–27/06/2027. Nghĩa câu 课文 là dịch tham khảo (bổ sung). Quyển 6 (Hán ngữ 4) từ 28/06/2027.</p>'
      : cur==='q4'
      ? '<p class="muted">Quyển 4 · Boya Hán ngữ Sơ cấp 2 (25 bài, bản tiếng Việt) — kế hoạch 45 ngày 30/03/2027–13/05/2027. Nghĩa câu 课文 là dịch tham khảo (bổ sung). Quyển 5 (Hán ngữ 3) từ 14/05/2027.</p>'
      : cur==='q3'
      ? '<p class="muted">Quyển 3 · Boya Hán ngữ Sơ cấp 1 (30 bài) — kế hoạch 45 ngày 13/02/2027–29/03/2027. Nghĩa câu hội thoại là dịch tham khảo (bổ sung). Quyển 4 (Boya Sơ cấp 2) từ 30/03/2027.</p>'
      : today<'2026-12-30'
      ? '<p class="muted">Hôm nay vẫn trong lịch Quyển 1 (đến 29/12). Quyển 2 mở tự do — kế hoạch 45 ngày bắt đầu 30/12/2026. Quyển 3–5 mở tự do.</p>'
      : today<'2027-02-13'
      ? '<p class="muted">Lịch gợi ý đã chuyển sang Quyển 2 (30/12/2026–12/02/2027). Quyển 1 vẫn mở để ôn. Quyển 3–5 mở tự do.</p>'
      : today<'2027-03-30'
      ? '<p class="muted">Lịch gợi ý đã chuyển sang Quyển 3 · Boya Sơ cấp 1 (13/02–29/03/2027). Quyển 1, 2 vẫn mở để ôn.</p>'
      : today<'2027-05-14'
      ? '<p class="muted">Lịch gợi ý đã chuyển sang Quyển 4 · Boya Sơ cấp 2 (30/03–13/05/2027). Quyển 1–3 vẫn mở để ôn. Quyển 5 từ 14/05/2027.</p>'
      : today<'2027-06-28'
      ? '<p class="muted">Lịch gợi ý đã chuyển sang Quyển 5 · Giáo trình Hán ngữ 3 (14/05–27/06/2027). Quyển 1–4 vẫn mở để ôn. Quyển 6 từ 28/06/2027.</p>'
      : today<'2027-08-12'
      ? '<p class="muted">Lịch gợi ý đã chuyển sang Quyển 6 · Giáo trình Hán ngữ 4 (28/06–11/08/2027). Quyển 1–5 vẫn mở để ôn. Quyển 7 từ 12/08/2027.</p>'
      : '<p class="muted">Lịch gợi ý đã chuyển sang Quyển 7 · Giáo trình Hán ngữ 5 (12/08–25/09/2027). Quyển 1–6 vẫn mở để ôn.</p>';
    return '<div class="seg book-seg">'+['q1','q2','q3','q4','q5','q6','q7'].map(id=>{
      const m=HNBooks.META[id];
      return '<button type="button" data-act="book-set" data-val="'+id+'" class="'+(cur===id?'on':'')+'">'+m.short+' · '+m.lessonsHint+'</button>';
    }).join('')+'</div>'+tip;
  }
  const esc=s=>HNSpeech.esc(s);
  const lesson=n=>D().lessons[String(n)];
  const go=h=>{ location.hash = h.charAt(0)==='#'?h:('#'+h); };
  function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
  function pick(a,n){return shuffle(a).slice(0,Math.min(n,a.length));}
  function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
  function isSecure(){ return HNSpeech.isSecure(); }
  function isFile(){ return location.protocol==='file:'; }

  function safeHtml(s){
    const t=String(s||'');
    if(/<\s*(script|iframe|object|img|link|style)|on\w+=|javascript:/i.test(t)) return esc(t);
    return t.replace(/<(?!\/?(span|strong|em|b|i|br)\b)[^>]*>/gi, '');
  }

  function vocabOf(nums, includeBonus){
    const out=[];
    (nums||[]).forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.vocab||[]).forEach(v=>out.push(Object.assign({lesson:n,bonus:false},v)));
      if(includeBonus) (L.bonus||[]).forEach(v=>out.push(Object.assign({lesson:n,bonus:true},v)));
    });
    return out;
  }
  function allBonus(){ return vocabOf(Object.keys(D().lessons).map(Number), true).filter(v=>v.bonus); }
  function linesOf(nums){
    const out=[];
    (nums||[]).forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.dialogues||[]).forEach(d=>(d.lines||[]).forEach(line=>out.push(Object.assign({lesson:n,dtitle:d.title},line))));
    });
    return out;
  }
  function grammarOf(nums){
    const out=[];
    (nums||[]).forEach(n=>{
      const L=lesson(n); if(!L) return;
      (L.grammar||[]).forEach(g=>out.push(Object.assign({lesson:n},g)));
    });
    return out;
  }
  function planOf(n){ return (D().plan||[]).find(p=>p.n===n); }
  function allLessonNums(){ return Object.keys(D().lessons).map(Number).sort((a,b)=>a-b); }

  function personalize(){
    const s=HNStore.load();
    const p=s.placement;
    const score=p?p.score:null;
    return {
      score, weak:(p&&p.weak)?p.weak.slice():[],
      startLesson:p&&p.startLesson?p.startLesson:1,
      phoneticsHeavy: score==null || score<65,
      convoHeavy: score!=null && score>=80,
      profile: p&&p.profile
    };
  }
  function derivePlacement(itemResults){
    const scores=itemResults.map(x=>x.score);
    const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):0;
    const weak=[];
    const items=D().placement;
    itemResults.forEach((r,i)=>{
      if(r.score<70) ((items[i]&&items[i].tags)||[]).forEach(t=>{ if(weak.indexOf(t)<0) weak.push(t); });
    });
    let startLesson=1;
    if(avg>=88) startLesson=8;
    else if(avg>=75) startLesson=5;
    else if(avg>=60) startLesson=3;
    return {
      score:avg, at:HNStore.todayISO(), items:itemResults, weak, startLesson,
      profile:{l1:'Tiếng Việt', role:'Kỹ thuật nhà máy (Karofi)', goal:'Giao tiếp công việc và từ vựng kỹ thuật nhà máy'}
    };
  }
  function focusLessons(dayN){
    const p=planOf(dayN)||planOf(HNStore.planDayNumber())||planOf(1);
    let ls=(p&&p.lessons&&p.lessons.length)?p.lessons.slice():[1];
    const start=personalize().startLesson||1;
    if(start>Math.max.apply(null,ls) && p && (p.kind==='study'||p.kind==='foundation')){
      const extra=clamp(start,1,15);
      if(ls.indexOf(extra)<0) ls=ls.concat([extra]);
    }
    return {plan:p, lessons:ls};
  }

  function themeMode(){ const s=HNStore.load(); return (s.settings&&s.settings.theme)||'system'; }
  function applyTheme(){
    const t=themeMode();
    if(t==='system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
    const btn=document.getElementById('theme-btn');
    if(btn) btn.textContent = (t==='dark' || (t==='system' && w.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)) ? '☀️' : '🌙';
  }
  function cycleTheme(){
    const cur=themeMode();
    const next=cur==='system'?'dark':cur==='dark'?'light':'system';
    const s=HNStore.load(); s.settings=s.settings||{}; s.settings.theme=next; HNStore.save(s);
    applyTheme();
  }

  function refreshChrome(){
    const s=HNStore.load();
    const streak=s.streak&&s.streak.count?s.streak.count:0;
    const el=document.getElementById('chrome-stats');
    if(el) el.textContent='🔥 '+streak+' · Lv.'+(s.level||1);
    const bk=document.getElementById('chrome-book');
    if(bk){
      const m=(D()&&D().bookMeta)||{};
      const n=planN();
      bk.textContent=(m.short||'Hán ngữ')+' · '+n+' ngày · '+(m.lessonsHint||'');
    }
    const hash=location.hash||'#/hom-nay';
    let tab='hom-nay';
    if(/luyen-noi|\/luyen$|\/luyen\/|danh-gia|hoi-thoai|unit|the|nha-may|nghe-luyen|\/viet|\/doc|\/nho|tu-luyen|bai-tap|de-tuan/.test(hash)) tab='luyen-noi';
    else if(/bai-hoc|bai\//.test(hash)) tab='bai-hoc';
    else if(/kiem-tra|quiz/.test(hash)) tab='kiem-tra';
    else if(/tien-do|ke-hoach|huong-dan|on-yeu|tu-dien/.test(hash)) tab='tien-do';
    document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on', a.getAttribute('data-tab')===tab));
    applyTheme();
  }

  function insecureNotice(){
    if(isSecure() && HNSpeech.canRecognize()) return '';
    if(isFile()){
      return '<div class="notice">Bạn đang mở trực tiếp tệp trên điện thoại (<code>file://</code>). Nghe mẫu và tự chấm vẫn dùng được. <strong>Micro và cài ra màn hình chính cần mở qua HTTPS</strong> (xem mục Tiến độ → Cài đặt). Có thể tự chấm 3 mức sau mỗi câu.</div>';
    }
    if(!HNSpeech.canRecognize()){
      return '<div class="notice">Trình duyệt này chưa nhận dạng giọng (hãy dùng Chrome). Vẫn nghe mẫu và tự chấm được.</div>';
    }
    return '<div class="notice">Micro cần địa chỉ HTTPS hoặc localhost. Tạm thời hãy tự chấm 3 mức.</div>';
  }

  function selfBtns(){
    return '<div class="self"><span class="muted">Tự chấm (không phán xét):</span>'+
      '<button type="button" class="btn sm teal" data-act="self" data-score="90">Tốt 90</button>'+
      '<button type="button" class="btn sm ghost" data-act="self" data-score="65">Tạm 65</button>'+
      '<button type="button" class="btn sm ghost" data-act="self" data-score="40">Cần luyện 40</button></div>';
  }
  function speakStage(zh,py,vi){
    return HNSpeech.speakCardHTML(zh,py,vi);
  }

  let lastMeta={skill:'phatam',kind:'speak'};
  function applyMicResult(card, result, audioUrl){
    applyResult(card, result, lastMeta, audioUrl);
  }
  function applyResult(card, result, meta, audioUrl){
    const slot=card.querySelector('.result-slot');
    if(slot) slot.innerHTML=HNSpeech.renderScore(result,{audioUrl:audioUrl})+selfBtns();
    try{ card.dispatchEvent(new CustomEvent('hn-score',{bubbles:true,detail:{score:result.overall,result:result,audioUrl:audioUrl}})); }catch(e){}
    const words=(result.syls||[]).map(s=>({hanzi:s.ch,score:s.score}));
    if(result.target&&result.target.length>1) words.push({hanzi:HNSpeech.onlyHan(result.target),score:result.overall});
    HNStore.recordAttempt({skill:(card.getAttribute('data-skill'))||(meta&&meta.skill)||'phatam',score:result.overall,kind:(card.getAttribute('data-kind'))||(meta&&meta.kind)||'speak',words,target:result.target,recognized:result.recognized});
    if(placeMem._started){ placeMem._lastScore=result.overall; placeMem._lastRec=result.recognized; placeMem._lastSelf=false; }
    if(meta&&meta.onScore) meta.onScore(result.overall);
    refreshChrome();
  }
  function applySelf(card, score, meta){
    const zh=card.getAttribute('data-zh')||'';
    const band=HNSpeech.colorFor(score);
    const slot=card.querySelector('.result-slot');
    if(slot) slot.innerHTML='<div class="score-block"><div class="ring '+band+'"><span>'+score+'</span><small>%</small></div>'+
      '<p class="muted center">Bạn tự chấm. Luyện lại bất cứ lúc nào.</p>'+selfBtns()+'</div>';
    const chars=[...HNSpeech.onlyHan(zh)].map(ch=>({hanzi:ch,score}));
    if(zh) chars.push({hanzi:HNSpeech.onlyHan(zh),score});
    HNStore.recordAttempt({skill:(meta&&meta.skill)||'phatam',score,kind:'self',words:chars,target:zh,recognized:'(tự chấm)'});
    if(placeMem._started){ placeMem._lastScore=score; placeMem._lastRec='(tự chấm)'; placeMem._lastSelf=true; }
    if(meta&&meta.onScore) meta.onScore(score);
    refreshChrome();
  }

  const holdState={active:false, session:null, btn:null, card:null};
  function beginHold(btn){
    const card=btn.closest('.speak-card')||btn.closest('[data-zh]');
    if(!card) return;
    if(!HNSpeech.canRecognize() || !isSecure()){
      const slot=card.querySelector('.result-slot');
      if(slot) slot.innerHTML=insecureNotice()+selfBtns();
      return;
    }
    if(holdState.active) return;
    holdState.active=true; holdState.btn=btn; holdState.card=card;
    btn.classList.add('hot');
    const hint=card.querySelector('.mic-hint');
    if(hint) hint.textContent='Đang nghe… hãy nói';
    const sess=HNSpeech.listenHold({lang:'zh-CN'});
    holdState.session=sess;
    let last='';
    sess.on('onresult', ev=>{ last=ev.text||last; });
    sess.on('onend', ev=>{ finishHold((ev&&ev.text)||last); });
    sess.on('onerror', err=>{
      const slot=card.querySelector('.result-slot');
      let tip='Không nhận được lời nói. Thử lại hoặc tự chấm.';
      if(err&&(err.code==='not-allowed'||err.code==='service-not-allowed')) tip='Chrome đang chặn micro. Vào biểu tượng khóa / cài đặt trang → cho phép Micro.';
      if(slot) slot.innerHTML='<div class="notice">'+esc(tip)+'</div>'+selfBtns();
    });
    sess.start().catch(err=>{
      const slot=card.querySelector('.result-slot');
      if(slot) slot.innerHTML='<div class="notice">'+esc((err&&err.code)||'Không bật được micro.')+'</div>'+selfBtns();
      endHold(true);
    });
  }
  function endHold(skipStop){
    const sess=holdState.session;
    if(holdState.btn) holdState.btn.classList.remove('hot');
    const card=holdState.card;
    if(card){ const hint=card.querySelector('.mic-hint'); if(hint) hint.textContent='Nhấn giữ để nói · thả tay để chấm'; }
    holdState.active=false;
    if(!skipStop && sess) sess.stop();
  }
  function finishHold(text){
    const card=holdState.card;
    const btn=holdState.btn;
    if(btn) btn.classList.remove('hot');
    holdState.active=false; holdState.session=null;
    if(!card) return;
    const zh=card.getAttribute('data-zh')||'';
    if(!text){
      const slot=card.querySelector('.result-slot');
      if(slot) slot.innerHTML='<div class="notice">Chưa kịp nghe. Nhấn giữ lâu hơn một chút rồi nói.</div>'+selfBtns();
      return;
    }
    applyResult(card, HNSpeech.scoreUtterance(zh, text), lastMeta);
  }

  function itemsPhatam(lessons,pers){
    const items=[];
    const tones=D().toneSets||[];
    const pairs=D().pairs||[];
    const setList=pers.phoneticsHeavy?tones:tones.slice(0,4);
    setList.forEach(set=>{
      (pers.phoneticsHeavy?set.items:set.items.slice(0,1)).forEach(it=>{
        items.push({kind:'speak',skill:'phatam',zh:it.zh,py:it.py,vi:it.vi+' — '+set.hint});
      });
    });
    pick(pairs, pers.phoneticsHeavy?5:3).forEach(pr=>{
      items.push({kind:'speak',skill:'phatam',zh:pr.a.zh,py:pr.a.py,vi:pr.a.vi+' · '+pr.focus});
      items.push({kind:'speak',skill:'phatam',zh:pr.b.zh,py:pr.b.py,vi:pr.b.vi+' · '+pr.focus});
    });
    pick(vocabOf(lessons,false).filter(v=>HNSpeech.onlyHan(v.hanzi).length<=2),4).forEach(v=>{
      items.push({kind:'speak',skill:'phatam',zh:v.hanzi,py:v.py,vi:v.vi});
    });
    return items.slice(0, pers.phoneticsHeavy?18:14);
  }
  function itemsTuvung(lessons){
    const weak=HNStore.weakWords(6);
    const pool=vocabOf(lessons,true);
    const items=[];
    weak.forEach(w=>{
      const hit=pool.find(v=>v.hanzi===w.hanzi)||{hanzi:w.hanzi,py:HNSpeech.pinyinLine(w.hanzi),vi:'Từ đang ôn'};
      items.push({kind:'speak',skill:'tuvung',zh:hit.hanzi,py:hit.py,vi:(hit.vi||'')+' — ôn lại'});
    });
    pick(pool,8).forEach(v=>{
      if(items.some(it=>it.zh===v.hanzi)) return;
      items.push({kind:'speak',skill:'tuvung',zh:v.hanzi,py:v.py,vi:(v.bonus?'[bổ sung] ':'')+v.vi});
    });
    pick(pool,8).forEach(v=>{
      const opts=shuffle([v.vi].concat(pick(pool.filter(x=>x.hanzi!==v.hanzi),3).map(x=>x.vi))).slice(0,4);
      items.push({kind:'mc',skill:'tuvung',prompt:'Nghĩa của <span class="zh hanzi">'+esc(v.hanzi)+'</span> <span class="py">'+esc(v.py)+'</span>?',answer:v.vi,options:opts,words:[{hanzi:v.hanzi}]});
    });
    pick(pool.filter(v=>v.vi),6).forEach(v=>{
      const opts=shuffle([v.hanzi].concat(pick(pool.filter(x=>x.hanzi!==v.hanzi),3).map(x=>x.hanzi))).slice(0,4);
      items.push({kind:'mc',skill:'tuvung',prompt:'“'+esc(v.vi)+'” là chữ nào?',answer:v.hanzi,options:opts,words:[{hanzi:v.hanzi}]});
    });
    return items.slice(0,20);
  }
  function itemsNghe(lessons){
    const pool=linesOf(lessons).length?linesOf(lessons):linesOf([1,2,3]);
    const items=pick(pool,12).map(ln=>{
      const options=shuffle([ln.vi].concat(pick(pool.filter(x=>x.zh!==ln.zh),3).map(x=>x.vi))).slice(0,4);
      return {kind:'listen-mc',skill:'nghe',zh:ln.zh,py:ln.py,vi:ln.vi,prompt:'Nghe rồi chọn nghĩa đúng.',answer:ln.vi,options,words:[{hanzi:HNSpeech.onlyHan(ln.zh)}]};
    });
    pick(pool,6).forEach(ln=>items.push({kind:'speak',skill:'nghe',zh:ln.zh,py:ln.py,vi:'Nghe và nói lại: '+ln.vi}));
    return items.slice(0,18);
  }
  function itemsHoithoai(lessons){
    const L=lesson(lessons[0])||lesson(1);
    const dlg=(L.dialogues||[])[0]||{lines:[],title:'课文'};
    const items=[{kind:'info',skill:'hoithoai',html:'<p>Đóng vai hội thoại <strong>'+esc(dlg.title||L.title_zh)+'</strong> (Bài '+L.n+').</p><a class="btn block" href="#/hoi-thoai/'+L.n+'">Mở chế độ đóng vai</a>'}];
    (dlg.lines||[]).forEach(ln=>items.push({kind:'speak',skill:'hoithoai',zh:ln.zh,py:ln.py,vi:(ln.who?ln.who+' — ':'')+ln.vi}));
    return items;
  }
  function itemsNguphap(lessons){
    const items=[];
    const gs=grammarOf(lessons);
    gs.forEach(g=>{
      const ex=(g.examples||[])[0];
      items.push({kind:'info',skill:'nguphap',html:'<div class="box grammar"><h3>'+esc(g.title)+'</h3><p>'+esc(g.body)+'</p>'+
        (ex?'<p class="zh hanzi">'+esc(ex.zh)+'</p><p class="py">'+esc(ex.py)+'</p><p class="muted">'+esc(ex.vi)+'</p>'+HNSpeech.playBtn(ex.zh):'')+'</div>'});
      (g.examples||[]).slice(0,2).forEach(ex=>items.push({kind:'speak',skill:'nguphap',zh:ex.zh,py:ex.py,vi:ex.vi+' — '+g.title}));
    });
    HNStore.weakWords(6).forEach(w=>items.push({kind:'speak',skill:'nguphap',zh:w.hanzi,py:HNSpeech.pinyinLine(w.hanzi),vi:'Ôn từ yếu ('+w.score+'%)'}));
    if(!gs.length){
      ((lesson(lessons[0])||lesson(1)).phonetics||[]).forEach(p=>items.push({kind:'info',skill:'nguphap',html:'<div class="box"><h3>'+esc(p.title)+'</h3><p>'+esc(p.body)+'</p></div>'}));
      [].concat(D().classroom.teacher||[],D().classroom.student||[]).slice(0,4).forEach(row=>{
        items.push({kind:'speak',skill:'nguphap',zh:row[0],py:row[1],vi:row[2]+' — tiếng Hán trên lớp'});
      });
    }
    return items.slice(0,18);
  }
  const BUILDERS={phatam:itemsPhatam,tuvung:itemsTuvung,nghe:itemsNghe,hoithoai:itemsHoithoai,nguphap:itemsNguphap};
  const unitMem={day:0,id:'',items:[],i:0,scores:[]};
  function ensureUnit(id,dayN){
    if(unitMem.id===id && unitMem.day===dayN && unitMem.items.length) return unitMem;
    const {lessons}=focusLessons(dayN);
    unitMem.day=dayN; unitMem.id=id; unitMem.i=0; unitMem.scores=[];
    unitMem.items=(BUILDERS[id]||itemsTuvung)(lessons, personalize());
    unitMem.skill=(SKILLS.find(s=>s.id===id)||{}).key||id;
    return unitMem;
  }
  function unitKey(dayN,id){ return (HNStore.unitKey)?HNStore.unitKey(dayN,id):('d'+dayN+'-'+id); }


  function skillLinks(){
    const due=(HNStore.srsDueCount?HNStore.srsDueCount():0);
    return '<div class="card"><h3>Luyện kỹ năng</h3><p class="muted">Nghe, viết, đọc, nhớ từ vựng (SRS) và hội thoại đối đáp.</p>'+
      '<a class="rowlink" href="#/nghe-luyen"><div class="badge">👂</div><div class="grow"><strong>Luyện nghe</strong><span class="muted">Nghe chép, nghe chọn, shadowing</span></div></a>'+
      '<a class="rowlink" href="#/viet"><div class="badge">✍️</div><div class="grow"><strong>Luyện viết</strong><span class="muted">Nét chữ, pinyin, xếp câu</span></div></a>'+
      '<a class="rowlink" href="#/doc"><div class="badge">📖</div><div class="grow"><strong>Luyện đọc</strong><span class="muted">Chạm từ, câu hỏi, đọc thành tiếng</span></div></a>'+
      '<a class="rowlink" href="#/nho"><div class="badge">🃏</div><div class="grow"><strong>Luyện nhớ từ vựng</strong><span class="muted">'+(due?due+' thẻ đến hạn hôm nay':'SRS · giáo trình + HSK bổ sung')+'</span></div>'+(due?'<span class="tag green">'+due+'</span>':'')+'</a>'+
      '<a class="rowlink" href="#/hoi-thoai-tn"><div class="badge">💬</div><div class="grow"><strong>Hội thoại đối đáp</strong><span class="muted">Tình huống rẽ nhánh, văn nói tự nhiên</span></div></a></div>';
  }
  function viewHome(){
    const todayN=HNStore.planDayNumber();
    const dayN=HNStore.focusDay?HNStore.focusDay():todayN;
    const {plan,lessons}=focusLessons(dayN);
    const p=plan||{};
    const s=HNStore.load();
    const done=markedCount();
    const pct=Math.round(done/planN()*100);
    const units=SKILLS.map(u=>{
      const rec=s.units[unitKey(dayN,u.id)];
      return '<a class="rowlink" href="#/unit/'+u.id+'/'+dayN+'"><div class="badge">'+u.ic+'</div><div class="grow"><strong>'+esc(u.label)+
        '</strong><span class="muted">'+(rec?('Đã luyện · '+rec.score+'%'):'Chưa làm')+'</span></div>'+
        (rec?'<span class="tag green">'+rec.score+'%</span>':'<span class="tag">Mới</span>')+'</a>';
    }).join('');
    const les=lessons.map(n=>{
      const L=lesson(n); if(!L) return '';
      return '<a class="btn sm ghost" href="#/bai/'+n+'">Bài '+n+' <span class="zh">'+esc(L.title_zh)+'</span></a>';
    }).join('');
    const place=s.placement
      ? '<a class="rowlink" href="#/danh-gia/ket-qua"><div class="badge">📍</div><div class="grow"><strong>Điểm đầu vào '+s.placement.score+'%</strong><span class="muted">Gợi ý từ Bài '+s.placement.startLesson+'</span></div></a>'
      : '<a class="rowlink" href="#/danh-gia"><div class="badge">📍</div><div class="grow"><strong>Làm bài đánh giá đầu vào</strong><span class="muted">16 mục, khoảng 5–8 phút — để máy chỉnh lộ trình</span></div></a>';
    const tid=testDays()[dayN];
    const testBanner=tid?'<a class="rowlink" href="#/quiz/'+tid+'"><div class="badge">📝</div><div class="grow"><strong>Hôm nay có kiểm tra</strong><span class="muted">Mở đề trong ứng dụng, chấm tự động</span></div></a>':'';
    const recBanner=dayN!==todayN?('<div class="notice">Bạn đang xem <strong>Ngày '+dayN+'</strong>. Gợi ý hôm nay là Ngày '+todayN+'. Không bị khóa — có thể quay lại hoặc học trước. <a href="#/ngay/'+todayN+'">Về ngày gợi ý</a> · <a href="#/chon-ngay">Chọn ngày</a></div>'):('<p class="muted">Hôm nay gợi ý Ngày '+todayN+'. Muốn ôn ngày khác? <a href="#/chon-ngay">Chọn ngày tự do</a>.</p>');
    const bm=D().bookMeta||{};
    return '<div class="hero"><h1>'+(dayN===todayN?'Hôm nay':'Đang học')+' · Ngày '+dayN+'/'+planN()+'</h1>'+bookBar()+'<p class="meta">'+esc(bm.short||'')+' · '+esc(p.date_vi||'')+' ('+esc(p.wday||'')+')</p>'+
      '<p><strong>'+esc(p.title||'')+'</strong></p><p class="muted">'+esc(p.detail||'')+'</p>'+recBanner+
      '<div class="progress"><span style="width:'+pct+'%"></span></div><p class="muted">'+done+'/'+planN()+' ngày đã đánh dấu xong.</p>'+
      '<p style="margin-top:10px"><a class="btn sm" href="#/chon-ngay">Chọn ngày học</a> <a class="btn sm teal" href="#/bai-tap">Bài tập</a> <a class="btn sm ghost" href="#/tu-luyen">Tự luyện</a></p></div>'+
      place+testBanner+
      '<div class="card"><h3>Bài hôm nay</h3>'+voiceBar()+'<div class="flex">'+(les||'<span class="muted">Ngày tổng kết — ôn chỗ yếu.</span>')+'</div>'+prefetchBtn('day',dayN,'Tải âm thanh ngày này để nghe offline')+
      '<p style="margin-top:10px"><a class="btn sm ghost" href="#/nho">Nhớ từ vựng</a> <a class="btn sm ghost" href="#/luyen-noi/the">Thẻ lật</a> <a class="btn sm ghost" href="#/ke-hoach">Kế hoạch '+planN()+' ngày</a></p></div>'+
      skillLinks()+      '<div class="card"><h3>Năm đơn vị luyện</h3><p class="muted">Khoảng 10–15 phút, phản hồi từng âm.</p>'+units+'</div>'+
      '<label class="chk"><input type="checkbox" data-act="daydone" data-day="'+dayN+'" '+((HNStore.isDayMarked?HNStore.isDayMarked(dayN):s.days[String(dayN)])?'checked':'')+'> Đã hoàn thành ngày '+dayN+'</label>';
  }

  const placeMem={i:0,results:[],_started:false,_lastScore:null};
  function viewPlacement(){
    return '<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a></p><div class="hero"><h1>Đánh giá đầu vào</h1>'+
      '<p>16 mục từ giáo trình. Nhấn giữ nút đỏ để nói, thả tay để chấm. Không có chuyện trượt — điểm chỉ để cá nhân hóa.</p></div>'+
      insecureNotice()+'<div id="place-progress" class="muted">Mục 1 / 16</div><div id="place-body"></div>'+
      '<p class="stack" style="margin-top:10px"><button type="button" class="btn block" data-act="place-next">Mục tiếp theo</button>'+
      '<button type="button" class="btn ghost block" data-act="place-skip">Bỏ qua mục này</button></p>';
  }
  function renderPlaceItem(){
    const items=D().placement||[];
    const i=placeMem.i;
    const el=document.getElementById('place-body');
    const lab=document.getElementById('place-progress');
    if(!el) return;
    if(i>=items.length){ HNStore.setPlacement(derivePlacement(placeMem.results)); go('#/danh-gia/ket-qua'); return; }
    const it=items[i];
    if(lab) lab.textContent='Mục '+(i+1)+' / '+items.length;
    lastMeta={skill:'phatam',kind:'placement'};
    el.innerHTML=speakStage(it.zh,it.py,it.vi);
  }
  function viewPlaceResult(){
    const p=HNStore.load().placement;
    if(!p) return viewPlacement();
    const rows=(p.items||[]).map((it,i)=>{
      const src=(D().placement||[])[i]||{};
      const band=HNSpeech.colorFor(it.score);
      return '<div class="voc-item"><div class="grow"><span class="zh hanzi">'+esc(src.zh||'')+'</span> <span class="py">'+esc(src.py||'')+'</span></div><span class="tag '+band+'">'+it.score+'%</span></div>';
    }).join('');
    let path='Coach sẽ tăng phát âm và đi từ Bài 1.';
    if(p.score>=60 && p.score<75) path='Nền tảng đã có. Ôn nhóm còn yếu, học đúng nhịp kế hoạch.';
    else if(p.score>=75 && p.score<88) path='Khá vững. Bớt khoan âm cơ bản, tăng hội thoại. Gợi ý xem từ Bài '+p.startLesson+'.';
    else if(p.score>=88) path='Điểm cao. Tập trung đóng vai, câu dài và từ nhà máy. Vẫn nên đi hết 15 bài.';
    return '<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a></p><div class="hero center"><h1>Kết quả đánh giá</h1>'+
      '<div class="ring '+HNSpeech.colorFor(p.score)+'"><span>'+p.score+'</span><small>%</small></div>'+
      '<p>'+esc(p.profile.l1)+' · '+esc(p.profile.role)+'</p><p>Gợi ý bắt đầu từ <strong>Bài '+p.startLesson+'</strong>.</p>'+
      '<p class="muted">'+esc(path)+'</p><a class="btn block" href="#/hom-nay">Vào hôm nay</a>'+
      '<p><a class="btn ghost block" href="#/danh-gia">Làm lại</a></p></div><div class="card"><h3>Chi tiết</h3>'+rows+'</div>';
  }

  function renderUnitItem(){
    const u=unitMem;
    if(u.i>=u.items.length) return finishUnit();
    const it=u.items[u.i];
    const skill=SKILLS.find(s=>s.id===u.id);
    lastMeta={skill:u.skill||'phatam',kind:'unit',onScore:sc=>unitMem.scores.push(sc)};
    let body='';
    if(it.kind==='speak'){ body=speakStage(it.zh,it.py,it.vi)+insecureNotice(); }
    else if(it.kind==='mc'||it.kind==='listen-mc'){
      const opts=(it.options||[]).map(o=>'<button type="button" class="qopt" data-act="pick-opt" data-val="'+esc(o)+'">'+esc(o)+'</button>').join('');
      const listen=it.kind==='listen-mc'?'<div class="flex" style="justify-content:center">'+HNSpeech.playBtn(it.zh,'Nghe')+
        '<button type="button" class="btn sm ghost" data-act="reveal-zh">Hiện chữ</button></div>'+
        '<p class="center muted zh" id="hidden-zh" hidden>'+esc(it.zh)+' · '+esc(it.py||'')+'</p>':'';
      body='<div class="card" id="mcq"><p>'+safeHtml(it.prompt||'Chọn đáp án.')+'</p>'+listen+'<div class="stack">'+opts+'</div>'+
        '<button type="button" class="btn block" data-act="grade-mc" style="margin-top:8px">Chấm câu này</button><div class="mc-out"></div></div>';
    } else body=it.html||'';
    return '<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a></p><div class="hero"><h1>'+(skill?skill.ic+' ':'')+esc(skill?skill.label:u.id)+'</h1>'+
      '<p class="meta">'+(u.i+1)+' / '+u.items.length+' · Ngày '+u.day+'</p>'+
      '<div class="progress"><span style="width:'+Math.round(u.i/Math.max(u.items.length,1)*100)+'%"></span></div></div>'+body+
      '<div class="flex" style="margin-top:12px"><button type="button" class="btn ghost sm" data-act="unit-prev"'+(u.i===0?' disabled':'')+'>Trước</button>'+
      '<button type="button" class="btn sm" data-act="unit-next" style="flex:1">Mục tiếp</button></div>';
  }
  function finishUnit(){
    const u=unitMem;
    const scores=u.scores;
    const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):0;
    const xp=scores.length?Math.max(5, Math.round(avg/10)+(avg>=85?6:2)):3;
    HNStore.addXP(xp,'unit'); HNStore.markUnit(unitKey(u.day,u.id),avg,xp); refreshChrome();
    return '<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a></p><div class="hero center"><h1>Đã xong đơn vị</h1>'+
      '<div class="ring '+HNSpeech.colorFor(avg)+'"><span>'+avg+'</span><small>%</small></div><p>Bạn nhận '+xp+' XP.</p>'+
      '<a class="btn block" href="#/hom-nay">Về hôm nay</a><p><button type="button" class="btn ghost block" data-act="unit-redo">Luyện lại</button></p></div>';
  }
  function viewUnit(id,dayN){ ensureUnit(id,dayN); return renderUnitItem(); }

  function viewSpeakHub(){ return (w.HNSkills&&HNSkills.viewHub)?HNSkills.viewHub():'<p>Đang tải…</p>'; }

  const deckMem={cards:[],i:0};
  function buildDeck(){
    const dayN=HNStore.planDayNumber();
    const {lessons}=focusLessons(dayN);
    const weak=HNStore.weakWords(8);
    const pool=vocabOf(lessons,true);
    const cards=[];
    weak.forEach(w=>{
      const hit=pool.find(v=>v.hanzi===w.hanzi)||{hanzi:w.hanzi,py:HNSpeech.pinyinLine(w.hanzi),vi:'Từ đang ôn',lesson:'?'};
      cards.push(Object.assign({srs:true,score:w.score},hit));
    });
    pick(pool,16).forEach(v=>{ if(!cards.some(c=>c.hanzi===v.hanzi)) cards.push(v); });
    if(!cards.length) vocabOf([1],true).forEach(v=>cards.push(v));
    deckMem.cards=shuffle(cards); deckMem.i=0;
  }
  function viewFlash(){
    if(!deckMem.cards.length) buildDeck();
    const i=deckMem.i, cards=deckMem.cards, c=cards[i];
    if(!c){
      return '<p class="crumbs"><a href="#/luyen-noi">← Luyện nói</a></p><div class="hero center"><h1>Hết bộ thẻ</h1><p>Bạn đã duyệt hết lượt này.</p>'+
        '<button type="button" class="btn block" data-act="deck-rebuild">Xáo bộ mới</button></div>';
    }
    return '<p class="crumbs"><a href="#/luyen-noi">← Luyện nói</a></p><div class="hero"><h1>Thẻ từ vựng</h1>'+
      '<p class="meta">'+(i+1)+' / '+cards.length+(c.srs?' · ôn lại':'')+(c.bonus?' · bổ sung':'')+'</p>'+
      '<div class="progress"><span style="width:'+Math.round(i/Math.max(cards.length,1)*100)+'%"></span></div></div>'+
      '<p class="muted center">Chạm để lật · vuốt phải = đã nhớ · vuốt trái = cần ôn</p>'+
      '<div class="deck" id="deck"><div class="fcard" id="fcard" data-zh="'+esc(c.hanzi)+'">'+
      '<div class="front"><div class="han zh">'+esc(c.hanzi)+'</div><p class="muted">Chạm để xem nghĩa</p></div>'+
      '<div class="back"><div class="han zh">'+esc(c.hanzi)+'</div><div class="tpy">'+esc(c.py)+'</div>'+
      '<div class="mean">'+esc(c.vi||'')+(c.bonus?' (bổ sung)':'')+'</div><p class="muted">Bài '+esc(String(c.lesson||''))+'</p>'+
      '<div class="flex" style="justify-content:center;margin-top:8px">'+HNSpeech.playBtn(c.hanzi)+'</div></div></div></div>'+
      '<div class="stack"><button type="button" class="btn ghost block" data-act="deck-left">👈 Cần ôn</button>'+
      '<button type="button" class="btn teal block" data-act="deck-right">Đã nhớ 👉</button></div>';
  }

  function viewRoleplay(n){
    const L=lesson(n); if(!L) return '<p>Không có bài.</p>';
    const audio=D().audio[String(n)];
    const mp3=(audio&&audio.local)?'<div class="orig-audio"><strong>🎧 Nghe audio gốc của sách</strong><audio controls preload="metadata" src="'+esc(audio.local)+'"></audio></div>':((audio&&audio.view)?'<a class="btn sm ghost" href="'+esc(audio.view)+'" target="_blank" rel="noopener">MP3 giáo trình</a>':'');
    const blocks=(L.dialogues||[]).map(d=>{
      const lines=(d.lines||[]).map(ln=>
        '<div class="role-line" data-who="'+esc(ln.who||'')+'" data-zh="'+esc(ln.zh)+'" data-py="'+esc(ln.py||'')+'">'+
        '<div class="voc-item" style="border:0;display:block"><div class="flex"><span class="who">'+esc(ln.who||'·')+'</span>'+HNSpeech.playBtn(ln.zh)+'</div>'+
        '<div class="zh hanzi">'+esc(ln.zh)+'</div><div class="py">'+esc(ln.py)+'</div><div class="muted">'+esc(ln.vi)+'</div>'+
        '<button type="button" class="btn sm" data-act="mic-line" data-zh="'+esc(ln.zh)+'" style="margin-top:6px">🎤 Nói lượt này</button>'+
        '<div class="result-slot"></div></div></div>').join('');
      return '<div class="card"><h3>'+esc(d.title||'课文')+'</h3>'+lines+'</div>';
    }).join('');
    return '<p class="crumbs"><a href="#/bai/'+n+'">← Bài '+n+'</a></p><div class="hero"><h1>Đóng vai · Bài '+n+' <span class="zh">'+esc(L.title_zh)+'</span></h1>'+
      '<p>Chọn vai, nói đúng lượt của bạn.</p><div class="seg">'+
      '<button type="button" data-act="role" data-role="A">Tôi là A</button>'+
      '<button type="button" data-act="role" data-role="B">Tôi là B</button>'+
      '<button type="button" data-act="role" data-role="*">Mọi lượt</button></div>'+mp3+'</div>'+insecureNotice()+blocks;
  }

  function viewLessons(){
    const list=allLessonNums().map(n=>{
      const L=lesson(n);
      return '<a class="rowlink" href="#/bai/'+n+'"><div class="badge zh" style="font-weight:800">'+n+'</div>'+
        '<div class="grow"><strong><span class="zh">'+esc(L.title_zh)+'</span></strong>'+
        '<span class="muted">'+esc(L.title_py)+' — '+esc(L.title_vi)+'</span></div></a>';
    }).join('');
    const bm=D().bookMeta||{};
    const head=currentBk()==='q7'
      ? '<div class="hero"><h1>13 bài Giáo trình Hán ngữ 5</h1><p class="muted">Quyển 7 · 汉语教程 第三册（上）(Bài 1–13, bản tiếng Việt + 13 file audio gốc). Nghĩa câu 课文: dịch tham khảo (bổ sung).</p></div>'
      : currentBk()==='q6'
      ? '<div class="hero"><h1>10 bài Giáo trình Hán ngữ 4</h1><p class="muted">Quyển 6 · 汉语教程 第二册（下）(Bài 11–20, bản tiếng Việt + 10 file audio gốc). Nghĩa câu 课文: dịch tham khảo (bổ sung).</p></div>'
      : currentBk()==='q5'
      ? '<div class="hero"><h1>10 bài Giáo trình Hán ngữ 3</h1><p class="muted">Quyển 5 · 汉语教程 第二册（上）(bản tiếng Việt + 10 file audio gốc). Nghĩa câu 课文: dịch tham khảo (bổ sung).</p></div>'
      : currentBk()==='q4'
      ? '<div class="hero"><h1>25 bài Boya Sơ cấp 2</h1><p class="muted">Quyển 4 · 博雅汉语 初级起步篇 II (bản tiếng Việt). Nghĩa câu 课文: dịch tham khảo (bổ sung).</p></div>'
      : currentBk()==='q3'
      ? '<div class="hero"><h1>30 bài Boya Sơ cấp 1</h1><p class="muted">Quyển 3 · 博雅汉语 初级起步篇 I (V3). Nghĩa câu: dịch tham khảo (bổ sung).</p></div>'
      : currentBk()==='q2'
      ? '<div class="hero"><h1>15 bài giáo trình</h1><p class="muted">Tập 1 Quyển hạ · ISBN '+esc(D().meta.isbn)+'</p></div>'
      : '<div class="hero"><h1>15 bài giáo trình</h1><p class="muted">Tập 1 Quyển thượng · ISBN '+esc(D().meta.isbn)+'</p></div>';
    return head+bookBar()+list+
      '<a class="rowlink" href="#/bai/0/nghe"><div class="badge">🏫</div><div class="grow"><strong>Tiếng Hán trên lớp</strong><span class="muted">Chào hỏi thầy cô, bắt đầu tiết học</span></div></a>';
  }

  function viewLesson(n){
    const L=lesson(n); if(!L) return '<p>Không có bài.</p>';
    const audio=D().audio[String(n)];
    const voc=(L.vocab||[]).map(v=>'<div class="voc-item">'+HNSpeech.playBtn(v.hanzi)+'<div class="grow"><div class="zh hanzi">'+esc(v.hanzi)+'</div>'+
      '<div class="py">'+esc(v.py)+'</div><div class="muted">'+esc(v.typ||'')+' · '+esc(v.vi||'')+(v.hanviet?' ('+esc(v.hanviet)+')':'')+'</div></div></div>').join('');
    const dlg=(L.dialogues||[]).map(d=>'<div class="card"><h3>'+esc(d.title||'课文')+'</h3>'+
      (d.lines||[]).map(ln=>'<div class="line"><div class="who">'+esc(ln.who||'')+'</div><div>'+HNSpeech.playBtn(ln.zh)+
      ' <span class="zh hanzi">'+esc(ln.zh)+'</span><div class="py">'+esc(ln.py)+'</div><div class="muted">'+esc(ln.vi)+'</div></div></div>').join('')+'</div>').join('');
    const gram=(L.grammar||[]).map(g=>'<div class="box grammar"><h2>'+esc(g.title)+'</h2><p>'+esc(g.body)+'</p>'+
      (g.examples||[]).map(ex=>'<p>'+HNSpeech.playBtn(ex.zh)+' <span class="zh hanzi">'+esc(ex.zh)+'</span><br><span class="py">'+esc(ex.py)+'</span> — '+esc(ex.vi)+'</p>').join('')+'</div>').join('');
    const reading=(L.reading||[]).map(r=>'<div class="card reading"><h2>扩展阅读 · Bài đọc thêm'+(r.title&&r.title!=='扩展阅读'?(' — <span class="zh">'+esc(r.title)+'</span>'):'')+'</h2>'+
      '<p class="muted">Pinyin bài đọc sinh tự động (bổ sung).</p>'+
      (r.lines||[]).map(ln=>'<div class="line"><div>'+HNSpeech.playBtn(ln.zh)+' <span class="zh hanzi">'+esc(ln.zh)+'</span><div class="py">'+esc(ln.py)+'</div></div></div>').join('')+'</div>').join('');
    const phon=(L.phonetics||[]).map(p=>'<div class="box"><h2>'+esc(p.title)+'</h2><p>'+esc(p.body)+'</p></div>').join('');
    const bonus=(L.bonus&&L.bonus.length)?'<div class="box bonus"><h2>Từ bổ sung — nhà máy</h2>'+(L.bonus_note?'<p>'+esc(L.bonus_note)+'</p>':'')+
      (L.bonus||[]).map(v=>'<div class="voc-item">'+HNSpeech.playBtn(v.hanzi)+'<div class="grow"><div class="zh hanzi">'+esc(v.hanzi)+'</div><div class="py">'+esc(v.py)+'</div><div>'+esc(v.vi)+'</div></div></div>').join('')+'</div>':'';
    return '<p class="crumbs"><a href="#/bai-hoc">← Bài học</a></p><div class="hero"><h1>Bài '+n+'. <span class="zh">'+esc(L.title_zh)+'</span></h1>'+
      '<p class="py">'+esc(L.title_py)+'</p><p>'+esc(L.title_vi)+'</p><p class="muted">Trang sách ≈ '+L.page+(D().meta&&D().meta.viNote?' · Nghĩa câu hội thoại: '+esc(D().meta.viNote):'')+'</p>'+
      '<div class="stack"><a class="btn block" href="#/bai/'+n+'/nghe">Nghe bài này</a>'+
      '<a class="btn ghost block" href="#/hoi-thoai/'+n+'">Đóng vai hội thoại</a>'+
      '<a class="btn ghost block" href="#/quiz/'+lessonQuizId(n)+'">Luyện tập bài '+n+'</a></div>'+
      (audio&&audio.local?'<div class="orig-audio"><strong>🎧 Nghe audio gốc của sách</strong>'+(audio.label?' <span class="muted">('+esc(audio.label)+')</span>':'')+'<audio controls preload="metadata" src="'+esc(audio.local)+'"></audio></div>':(audio&&audio.view?'<p style="margin-top:10px"><a href="'+esc(audio.view)+'" target="_blank" rel="noopener">Mở MP3 giáo trình trên Drive</a></p>':''))+
      '</div>'+dlg+'<div class="card"><h2>Từ mới</h2>'+voc+'</div>'+
      ((L.proper&&L.proper.length)?'<div class="card"><h2>专有名词 · Danh từ riêng</h2>'+L.proper.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>':'')+phon+gram+reading+bonus;
  }

  function voiceBar(){
    const v=(HNStore.getVoice?HNStore.getVoice():((HNStore.load().settings||{}).voice))||'f';
    const spd=Number((HNStore.load().settings||{}).speed||1);
    function onSpd(r){ return Math.abs(spd-r)<0.08?'on':''; }
    return '<div class="voice-bar">'+
      '<div class="seg">'+
        '<button type="button" data-act="audio-voice" data-val="f" class="'+(v==='f'?'on':'')+'">♀ Giọng nữ</button>'+
        '<button type="button" data-act="audio-voice" data-val="m" class="'+(v==='m'?'on':'')+'">♂ Giọng nam</button></div>'+
      '<div class="seg">'+
        '<button type="button" data-act="audio-speed" data-val="0.6" class="'+onSpd(0.6)+'">Chậm 0,6×</button>'+
        '<button type="button" data-act="audio-speed" data-val="0.8" class="'+onSpd(0.8)+'">Vừa 0,8×</button>'+
        '<button type="button" data-act="audio-speed" data-val="1" class="'+onSpd(1)+'">Chuẩn 1×</button></div>'+
      '<p class="muted voice-note">Giọng mẫu neural (nữ Xiaoxiao / nam Yunxi). Tốc độ chậm giữ nguyên cao độ. Nếu chưa có file, máy dùng giọng trình duyệt.</p></div>';
  }
  function collectLessonTexts(n){
    const out=[];
    const L=lesson(n);
    if(!L){
      if(String(n)==='0' || n===0){
        [].concat((D().classroom&&D().classroom.teacher)||[], (D().classroom&&D().classroom.student)||[]).forEach(r=>{ if(r&&r[0]) out.push(r[0]); });
      }
      return out;
    }
    (L.vocab||[]).forEach(v=>{ if(v.hanzi) out.push(v.hanzi); if(v.example) out.push(v.example); if(v.ex) out.push(v.ex); });
    (L.sentences||[]).forEach(s=>out.push(s.zh||s.hanzi||s));
    (L.examples||[]).forEach(s=>out.push(s.zh||s.hanzi||s));
    (L.dialogues||[]).forEach(d=>(d.lines||[]).forEach(ln=>{ if(ln.zh) out.push(ln.zh); }));
    (L.texts||[]).forEach(s=>out.push(s.zh||s));
    return out.filter(x=>typeof x==='string' && x.trim());
  }
  function collectDayTexts(dayN){
    const {lessons}=focusLessons(dayN|| (HNStore.focusDay?HNStore.focusDay():HNStore.planDayNumber()));
    let out=[];
    (lessons||[]).forEach(n=>{ out=out.concat(collectLessonTexts(n)); });
    return out;
  }
  function prefetchBtn(kind, n, label){
    return '<button type="button" class="btn ghost block" data-act="audio-prefetch" data-kind="'+kind+'" data-n="'+(n||'')+'">'+(label||'Tải âm thanh ngày này để nghe offline')+'</button><p class="muted" id="prefetch-status" hidden></p>';
  }

  function viewListen(n){
    if(String(n)==='0' || n===0){
      const rows=[].concat(D().classroom.teacher||[], D().classroom.student||[]).map(r=>
        '<div class="voc-item">'+HNSpeech.playBtn(r[0])+'<div class="grow"><div class="zh hanzi kara-zh" data-zh="'+esc(r[0])+'">'+esc(r[0])+'</div><div class="py">'+esc(r[1])+'</div><div class="muted">'+esc(r[2])+'</div></div></div>').join('');
      return '<p class="crumbs"><a href="#/bai-hoc">← Bài học</a></p><div class="hero"><h1>Tiếng Hán trên lớp</h1><p>Nghe mẫu neural, đọc theo. Tải trước để dùng khi không mạng.</p>'+
        voiceBar()+prefetchBtn('lesson',0,'Tải âm thanh bài này để nghe offline')+'</div>'+
        insecureNotice()+'<div class="card">'+rows+'</div>';
    }
    const L=lesson(n); if(!L) return '<p>Không có bài.</p>';
    const audio=D().audio[String(n)];
    const vocab=(L.vocab||[]).map(v=>'<div class="voc-item">'+HNSpeech.playBtn(v.hanzi)+'<div class="grow"><div class="zh hanzi kara-zh" data-zh="'+esc(v.hanzi)+'">'+esc(v.hanzi)+'</div><div class="py">'+esc(v.py)+'</div><div class="muted">'+esc(v.vi)+'</div></div>'+
      '<button type="button" class="btn sm" data-act="goto-speak" data-zh="'+esc(v.hanzi)+'" data-py="'+esc(v.py)+'" data-vi="'+esc(v.vi)+'">Nói lại</button></div>').join('');
    const dlg=(L.dialogues||[]).map((d,di)=>{
      const lines=(d.lines||[]).map((ln,li)=>'<div class="line" data-zh="'+esc(ln.zh)+'">'+
        '<div class="who">'+esc(ln.who||'')+'</div><div class="grow">'+
        HNSpeech.playBtn(ln.zh)+
        ' <span class="zh hanzi kara-zh" data-zh="'+esc(ln.zh)+'">'+esc(ln.zh)+'</span>'+
        '<div class="py">'+esc(ln.py)+'</div><div class="muted">'+esc(ln.vi)+'</div>'+
        '<div class="line-acts">'+
          '<button type="button" class="btn sm ghost" data-act="kara-loop" data-zh="'+esc(ln.zh)+'">🔁 Lặp dòng</button>'+
          '<button type="button" class="btn sm ghost" data-act="kara-ab" data-which="a">A</button>'+
          '<button type="button" class="btn sm ghost" data-act="kara-ab" data-which="b">B</button>'+
          '<button type="button" class="btn sm" data-act="kara-shadow" data-zh="'+esc(ln.zh)+'" data-py="'+esc(ln.py||'')+'" data-vi="'+esc(ln.vi||'')+'">🎤 Đọc theo</button>'+
          '<button type="button" class="btn sm" data-act="goto-speak" data-zh="'+esc(ln.zh)+'" data-py="'+esc(ln.py)+'" data-vi="'+esc(ln.vi)+'">Nói lại</button>'+
        '</div></div></div>').join('');
      return '<div class="card kara-card" data-kara="d'+di+'"><h3>'+esc(d.title||'课文')+'</h3>'+
        '<div class="kara-ctrl flex">'+
          '<button type="button" class="btn sm teal" data-act="kara-play">▶ Phát đoạn</button>'+
          '<button type="button" class="btn sm ghost" data-act="kara-ab-play">🔁 Lặp A–B</button>'+
          '<button type="button" class="btn sm ghost" data-act="kara-stop">⏹ Dừng</button>'+
        '</div>'+lines+'</div>';
    }).join('');
    return '<p class="crumbs"><a href="#/bai/'+n+'">← Bài '+n+'</a></p><div class="hero"><h1>Nghe Bài '+n+': <span class="zh">'+esc(L.title_zh)+'</span></h1>'+
      '<p>Giọng mẫu neural (nữ/nam), dùng được offline sau khi tải. MP3 gốc giáo trình trên Drive vẫn cần mạng.</p>'+
      voiceBar()+prefetchBtn('lesson',n,'Tải âm thanh bài này để nghe offline')+
      (audio?'<div class="stack"><a class="btn block" href="'+esc(audio.view)+'" target="_blank" rel="noopener">Mở MP3 giáo trình trên Drive</a></div>':'')+
      '</div>'+
      insecureNotice()+'<div class="card"><h2>Từ mới</h2>'+vocab+'</div>'+dlg+'<div id="shadow-box"></div>';
  }

  function viewTests(){
    const s=HNStore.load();
    const qs=s.quizScores||{};
    function row(id, extra){
      const q=QZ()[id]; if(!q) return '';
      const sc=qs[id];
      const mark=sc?'<span class="tag '+HNSpeech.colorFor(sc.pct)+'">'+sc.pct+'%</span>':'<span class="tag">Chưa làm</span>';
      return '<a class="rowlink" href="#/quiz/'+id+'"><div class="badge">'+(extra||'📝')+'</div><div class="grow"><strong>'+esc(q.title)+
        '</strong><span class="muted">'+q.count+' câu · '+(sc?('Lần gần nhất '+sc.pct+'% ('+sc.at+')'):'Chấm tự động, làm lại không giới hạn')+'</span></div>'+mark+'</a>';
    }
    const weeks=(D().weeks||((currentBk()==='q2'||currentBk()==='q3'||currentBk()==='q4'||currentBk()==='q5'||currentBk()==='q6'||currentBk()==='q7')?[]:[
      {n:1,label:'Tuần 1 · Bài 1–3'},{n:2,label:'Tuần 2 · Bài 4–7'},{n:3,label:'Tuần 3 · Bài 8–11'},{n:4,label:'Tuần 4 · Bài 12–15'}
    ]));
    const official=Object.keys(testDays()).sort((a,b)=>Number(a)-Number(b)).map((d,i,arr)=>{
      const id=testDays()[d];
      return row(id, i===arr.length-1?'★':('W'+(i+1)));
    }).join('') || (row('kt-tuan-1','W1')+row('kt-tuan-2','W2')+row('kt-tuan-3','W3')+row('kt-tuan-4','W4')+row('kt-cuoi','★'));
    return '<div class="hero"><h1>Kiểm tra & luyện tập</h1>'+bookBar()+'<p class="muted">Đề theo quyển đang chọn. Chấm tự động, làm lại không giới hạn.</p></div>'+
      '<div class="card"><h3>Đề tuần và cuối khóa</h3>'+official+'</div>'+
      '<div class="card"><h3>Luyện theo bài</h3>'+allLessonNums().map(n=>row(lessonQuizId(n), String(n))).join('')+'</div>'+
      '<div class="card"><h3>Đề luyện hỗn hợp theo tuần</h3><p class="muted">25 câu nhiều dạng (nghe, từ vựng, pinyin, xếp câu, đọc hiểu, nói) sinh từ bài của tuần.</p>'+
      weeks.map(w0=>'<a class="rowlink" href="#/de-tuan/'+w0.n+'"><div class="badge">'+w0.n+'</div><div class="grow"><strong>'+esc(w0.label)+'</strong></div></a>').join('')+
      '<a class="btn ghost block" href="#/tu-luyen">Tự luyện không giới hạn</a></div>';
  }

  const quizMem={id:null,i:0,picked:null,answers:[],questions:null};
  function startQuiz(id){
    const q=QZ()[id]; if(!q) return;
    quizMem.id=id; quizMem.i=0; quizMem.picked=null; quizMem.answers=[]; quizMem.busy=false;
    quizMem.questions=q.questions.map(item=>{
      const copy=Object.assign({}, item);
      if(copy.tokens) copy._bank=shuffle(copy.tokens.slice());
      return copy;
    });
  }
  function viewQuiz(id){
    const q=QZ()[id];
    if(!q) return '<p>Không tìm thấy đề.</p><a href="#/kiem-tra">Về kiểm tra</a>';
    if(quizMem.id!==id || !quizMem.questions) startQuiz(id);
    if(quizMem.i>=quizMem.questions.length) return viewQuizDone();
    const item=quizMem.questions[quizMem.i];
    const n=quizMem.questions.length, k=quizMem.i+1;
    let body='';
    if(item.type==='mc'||item.type==='listen'){
      const opts=(item.options||[]).map((o,j)=>'<button type="button" class="qopt" data-act="quiz-pick" data-idx="'+j+'">'+safeHtml(o)+'</button>').join('');
      const listen=item.type==='listen'?'<div class="center" style="margin:8px 0">'+HNSpeech.playBtn(item.audio||'','Nghe câu')+'</div>':'';
      body=listen+'<p>'+safeHtml(item.prompt)+'</p><div class="stack">'+opts+'</div>';
    } else if(item.type==='fill'){
      body='<p>'+safeHtml(item.prompt)+'</p><input class="fill-in" data-role="fill" autocomplete="off" placeholder="Điền đáp án" value="">';
    } else if(item.type==='order'){
      const chips=(item._bank||item.tokens||[]).map(t=>'<button type="button" class="chipbtn" data-act="quiz-chip" data-tok="'+esc(t)+'">'+esc(t)+'</button>').join('');
      body='<p>'+safeHtml(item.prompt)+'</p><div class="slot" id="qslot"></div><div class="chips" id="qbank">'+chips+'</div>'+
        '<button type="button" class="btn sm ghost" data-act="quiz-reset-order">Làm lại câu này</button>';
    }
    return '<p class="crumbs"><a href="#/kiem-tra">← Kiểm tra</a></p><div class="hero"><h1>'+esc(q.title)+'</h1>'+
      '<p class="meta">Câu '+k+' / '+n+'</p><div class="progress"><span style="width:'+Math.round((k-1)/n*100)+'%"></span></div></div>'+
      '<div class="card" id="qbox">'+body+'<div class="mc-out" id="qfb"></div></div>'+
      '<button type="button" class="btn block" data-act="quiz-submit">Chấm và sang câu sau</button>';
  }

  function viewQuizDone(){
    const answers=quizMem.answers;
    const ok=answers.filter(a=>a.good).length;
    const total=answers.length;
    const pct=total?Math.round(100*ok/total):0;
    const s=HNStore.load(); s.quizScores=s.quizScores||{};
    s.quizScores[quizMem.id]={pct,ok,total,at:HNStore.todayISO()}; HNStore.save(s);
    HNStore.addXP(Math.max(5,Math.round(pct/8)),'quiz');
    refreshChrome();
    const rows=answers.map((a,i)=>{
      const item=quizMem.questions[i];
      return '<div class="voc-item"><div class="grow"><strong>Câu '+(i+1)+'</strong><div class="muted">'+safeHtml(item.prompt)+'</div>'+
        (a.good?'':'<div>Đáp án: <strong>'+safeHtml(String(item.explain||item.answer||(item.tokens||[]).join(' ')))+'</strong></div>')+
        '</div><span class="tag '+(a.good?'green':'red')+'">'+(a.good?'Đúng':'Sai')+'</span></div>';
    }).join('');
    const msg=pct>=80?'Rất tốt, chuyển bài tiếp được rồi.':pct>=60?'Ổn, hãy xem câu sai rồi làm thêm lần nữa.':'Hãy mở lại bài học, đọc ngữ pháp rồi làm lại đề.';
    return '<p class="crumbs"><a href="#/kiem-tra">← Kiểm tra</a></p><div class="hero center"><h1>Kết quả</h1>'+
      '<div class="ring '+HNSpeech.colorFor(pct)+'"><span>'+pct+'</span><small>%</small></div><p>Đúng '+ok+'/'+total+' câu. '+esc(msg)+'</p>'+
      '<button type="button" class="btn block" data-act="quiz-retry">Làm đề mới (xáo câu)</button>'+
      '<p><a class="btn ghost block" href="#/kiem-tra">Về danh sách đề</a></p></div><div class="card"><h3>Xem lại</h3>'+rows+'</div>';
  }

  function radarSVG(avgs){
    const labels=SKILLS.map(s=>s.label);
    const cx=110,cy=110,r=80;
    const pts=SKILLS.map((s,i)=>{
      const v=(avgs[s.key]==null?0:avgs[s.key])/100;
      const ang=-Math.PI/2+i*2*Math.PI/SKILLS.length;
      return [cx+r*v*Math.cos(ang), cy+r*v*Math.sin(ang)];
    });
    const axis=SKILLS.map((s,i)=>{
      const ang=-Math.PI/2+i*2*Math.PI/SKILLS.length;
      const x=cx+r*Math.cos(ang), y=cy+r*Math.sin(ang);
      const lx=cx+(r+16)*Math.cos(ang), ly=cy+(r+16)*Math.sin(ang);
      return '<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="currentColor" opacity=".2"/>'+
        '<text x="'+lx+'" y="'+ly+'" font-size="10" text-anchor="middle" fill="currentColor">'+esc(labels[i])+'</text>';
    }).join('');
    return '<svg viewBox="0 0 220 220" width="220" height="220" style="max-width:100%">'+axis+
      '<polygon points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="color-mix(in srgb, var(--violet) 30%, transparent)" stroke="var(--violet)" stroke-width="2"/></svg>';
  }

  function micSettingsCard(s){
    const mic=HNStore.micSettings?HNStore.micSettings():{sensitivity:'medium',silenceMs:2000};
    const sens=mic.sensitivity||'medium';
    const sil=mic.silenceMs||2000;
    return '<div class="card" id="mic-cai"><h3>Micro &amp; phân tích giọng</h3>'+
      '<p class="muted">Khử tiếng ồn, chỉ lấy dải giọng nói (khoảng 85–3500 Hz). Sau khi nhấn mic, máy đo ồn nền rồi chờ bạn mở lời (tối đa 8 giây). Thời gian nói được tính từ lúc có giọng. Nói xong hãy nhấn <strong>Kết thúc</strong>, hoặc im khoảng thời gian bên dưới để máy tự dừng. Nếu nói quá 18 giây, micro tự tắt — nhấn lại để nói tiếp.</p>'+
      '<p>Độ nhạy (thấp = ít bắt tạp âm, cần nói rõ hơn)</p><div class="seg">'+
      [['low','Thấp'],['medium','Vừa'],['high','Cao']].map(x=>'<button type="button" data-act="mic-sens" data-val="'+x[0]+'" class="'+(sens===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+
      '</div>'+
      '<p>Chờ khi đã im (sau khi có giọng)</p><div class="seg">'+
      [[1500,'1,5 giây'],[2000,'2 giây'],[2500,'2,5 giây'],[3000,'3 giây']].map(x=>'<button type="button" data-act="mic-silence" data-ms="'+x[0]+'" class="'+(sil===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+
      '</div>'+
      '<p class="muted">Phân tích thanh điệu / ngữ điệu chạy ngay trên máy, chỉ là ước lượng.</p></div>';
  }
  function viewProgress(){
    const s=HNStore.load();
    const extraSkills=[{key:'viet',label:'Viết',ic:'✍️'},{key:'doc',label:'Đọc',ic:'📖'},{key:'nho',label:'Nhớ TV',ic:'🃏'}];
    const avgs={}; SKILLS.concat(extraSkills).forEach(k=>avgs[k.key]=HNStore.skillAvg(k.key,10));
    const bars=SKILLS.concat(extraSkills).map(k=>{
      const v=avgs[k.key];
      return '<div class="skill-row"><span>'+k.ic+' '+esc(k.label)+'</span><div class="bar"><span style="width:'+(v||0)+'%"></span></div><strong>'+(v==null?'—':v+'%')+'</strong></div>';
    }).join('');
    const done=markedCount();
    return '<div class="hero"><h1>Tiến độ</h1>'+bookBar()+'<p>🔥 Chuỗi '+(s.streak&&s.streak.count||0)+' ngày · ⭐ '+(s.xp||0)+' XP · Cấp '+(s.level||1)+'</p>'+
      '<div class="progress"><span style="width:'+Math.round(done/planN()*100)+'%"></span></div><p class="muted">'+done+'/'+planN()+' ngày trong kế hoạch '+esc((D().bookMeta&&D().bookMeta.short)||'')+'.</p></div>'+
      '<div class="card center">'+radarSVG(avgs)+bars+'</div>'+
      '<a class="rowlink" href="#/on-yeu"><div class="badge">🔁</div><div class="grow"><strong>Từ cần ôn (SRS)</strong></div></a>'+
      '<a class="rowlink" href="#/ke-hoach"><div class="badge">📅</div><div class="grow"><strong>Kế hoạch '+planN()+' ngày</strong></div></a>'+
      '<a class="rowlink" href="#/tu-dien"><div class="badge">📖</div><div class="grow"><strong>Từ điển giáo trình</strong></div></a>'+
      '<a class="rowlink" href="#/huong-dan"><div class="badge">ℹ️</div><div class="grow"><strong>Hướng dẫn & triết lý học</strong></div></a>'+
      '<div class="card"><h3>Giao diện</h3><div class="seg">'+
      '<button type="button" data-act="theme-set" data-theme="system" class="'+(themeMode()==='system'?'on':'')+'">Theo máy</button>'+
      '<button type="button" data-act="theme-set" data-theme="light" class="'+(themeMode()==='light'?'on':'')+'">Sáng</button>'+
      '<button type="button" data-act="theme-set" data-theme="dark" class="'+(themeMode()==='dark'?'on':'')+'">Tối</button></div>'+
      voiceBar()+'</div>'+
      micSettingsCard(s)+installHelp();
  }
  function installHelp(){
    const canSW=isSecure() && typeof navigator!=='undefined' && 'serviceWorker' in navigator;
    const file=isFile();
    return '<div class="card" id="cai-dat"><h3>Cài ra màn hình chính (Xiaomi / Chrome)</h3>'+
      (file?'<div class="notice">Đang mở từ tệp trên máy. PWA (cài icon, dùng offline qua service worker) và micro <strong>không bật được</strong> ở chế độ này. Hãy mở bản HTTPS nếu có, hoặc xem hướng dẫn bên dưới.</div>':'')+
      (canSW?'<p>Trang này chạy HTTPS — có thể cài như một ứng dụng.</p>':'')+
      '<ol><li>Mở bằng <strong>Chrome</strong> trên điện thoại (không dùng trình duyệt của Xiaomi nếu có thể).</li>'+
      '<li>Bấm ba chấm (⋮) ở góc phải → <strong>Thêm vào màn hình chính</strong> hoặc <strong>Cài đặt ứng dụng</strong>.</li>'+
      '<li>Trên một số máy Xiaomi: nếu không thấy mục đó, vào Cài đặt Chrome → Thêm vào màn hình chính. Tắt “Mở sẵn liên kết” của trình duyệt Mi nếu icon mở sai ứng dụng.</li></ol>'+
      '<p id="install-cta-wrap">'+(deferredPromptObj?'<button type="button" class="btn block" data-act="install">Cài đặt ngay</button>':'')+'</p>'+
      '<p class="muted">Khi đã cài, ứng dụng mở toàn màn hình và học được không cần mạng (trừ file MP3 trên Drive).</p></div>';
  }

  function viewPlan(){
    const s=HNStore.load();
    const today=HNStore.planDayNumber();
    const rows=(D().plan||[]).map(p=>{
      const les=(p.lessons||[]).map(n=>'<a href="#/bai/'+n+'">Bài '+n+'</a>').join(', ');
      const test=testDays()[p.n]?' · <a href="#/quiz/'+testDays()[p.n]+'">Đề</a>':'';
      return '<div class="day '+(p.n===today?'today':'')+'"><div class="date">Ngày '+p.n+'<div class="muted">'+esc(p.date_vi)+'</div></div>'+
        '<div class="grow"><strong>'+esc(p.title)+'</strong><div class="muted">'+esc(p.detail)+'</div><div>'+les+test+'</div>'+
        '<label class="chk"><input type="checkbox" data-act="daydone" data-day="'+p.n+'" '+((HNStore.isDayMarked?HNStore.isDayMarked(p.n):s.days[String(p.n)])?'checked':'')+'> Xong</label></div></div>';
    }).join('');
    const bm=D().bookMeta||{};
    return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Kế hoạch '+planN()+' ngày</h1>'+bookBar()+
      '<p class="meta">'+(bm.startVi||'')+' – '+(bm.endVi||'')+' · '+esc(bm.label||'')+' · '+esc(bm.lessonsHint||'')+'</p></div><div class="card">'+rows+'</div>';
  }
  function viewWeak(){
    const ws=HNStore.weakWords(30);
    if(!ws.length) return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Ôn từ yếu</h1><p>Chưa có từ dưới 80% hoặc tới hạn ôn.</p></div>';
    return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Ôn từ yếu</h1>'+
      '<p>Từ dưới 80% ôn ngày hôm sau; 80–94% sau 2 ngày; ≥95% sau 4 ngày.</p></div>'+insecureNotice()+
      ws.map(w=>'<div class="card">'+speakStage(w.hanzi,HNSpeech.pinyinLine(w.hanzi),'Điểm '+w.score+'% · ôn '+w.next)+'</div>').join('');
  }
  function viewDict(){
    return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Từ điển giáo trình</h1>'+
      '<input class="search" id="qdict" placeholder="Chữ Hán, pinyin hoặc nghĩa…" data-act="dict"></div>'+
      '<div id="dict-out" class="card"><p class="muted">Gõ để tìm trong 15 bài, từ nhà máy và tiếng trên lớp.</p></div>';
  }
  function searchDict(q){
    q=(q||'').trim().toLowerCase();
    if(!q) return '<p class="muted">Gõ để tìm.</p>';
    const rows=[];
    vocabOf(allLessonNums(),true).forEach(v=>{
      if([v.hanzi,v.py,v.vi,v.hanviet,v.typ].join(' ').toLowerCase().indexOf(q)>=0) rows.push(v);
    });
    [].concat(D().classroom.teacher||[],D().classroom.student||[]).forEach(row=>{
      if([row[0],row[1],row[2]].join(' ').toLowerCase().indexOf(q)>=0)
        rows.push({hanzi:row[0],py:row[1],vi:row[2],lesson:'lớp',bonus:false});
    });
    if(!rows.length) return '<p>Không thấy mục nào.</p>';
    return rows.slice(0,80).map(v=>'<div class="voc-item">'+HNSpeech.playBtn(v.hanzi)+'<div class="grow"><div class="zh hanzi">'+esc(v.hanzi)+'</div>'+
      '<div class="py">'+esc(v.py)+'</div><div>'+(v.bonus?'<span class="tag yellow">bổ sung</span> ':'')+esc(v.vi)+
      ' <span class="muted"> · '+(v.lesson==='lớp'?'Trên lớp':'Bài '+v.lesson)+'</span></div></div></div>').join('');
  }
  function viewFactory(){
    const items=allBonus();
    return '<p class="crumbs"><a href="#/luyen-noi">← Luyện nói</a></p><div class="hero"><h1>Từ bổ sung — nhà máy</h1>'+
      '<p>Không có trong giáo trình. Học song song, không thay 课文.</p></div>'+insecureNotice()+
      '<div class="card bonus">'+items.map(v=>'<div class="voc-item">'+HNSpeech.playBtn(v.hanzi)+'<div class="grow"><div class="zh hanzi">'+esc(v.hanzi)+'</div>'+
      '<div class="py">'+esc(v.py)+'</div><div>'+esc(v.vi)+' · <a href="#/bai/'+v.lesson+'">Bài '+v.lesson+'</a></div></div></div>').join('')+'</div>'+
      '<div class="card"><h3>Luyện nói nhanh</h3>'+pick(items,5).map(v=>speakStage(v.hanzi,v.py,v.vi+' (bổ sung)')).join('')+'</div>';
  }
  function viewGuide(){
    return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Hướng dẫn</h1>'+
      '<p>Gói học trên điện thoại: 15 bài Giáo trình Hán ngữ Tập 1 Quyển thượng, luyện nói, nghe, đề tuần và đề cuối — tất cả trong một ứng dụng.</p></div>'+
      '<div class="card"><h2>Mỗi ngày</h2><ol><li>Vào <a href="#/hom-nay">Hôm nay</a> — 5 đơn vị ngắn.</li>'+
      '<li>Lần đầu: <a href="#/danh-gia">đánh giá đầu vào</a>.</li>'+
      '<li>Đọc bài, nghe, đóng vai. Ngày kiểm tra: mở đề trong mục Kiểm tra.</li></ol></div>'+
      '<div class="card"><h2>Micro và file trên máy</h2>'+
      '<p>Nhấn giữ nút đỏ để nói (Chrome). Micro và cài ra màn hình cần <strong>HTTPS</strong>. Mở trực tiếp tệp HTML trên Xiaomi: nghe mẫu và tự chấm 90/65/40 vẫn được; micro thường bị chặn.</p>'+
      '<p>Máy tính: trong thư mục gói, chạy <code>python3 -m http.server 8080</code> rồi mở <code>http://localhost:8080/</code>.</p></div>'+
      philosophyHTML()+
      '<div class="card"><h2>Giới hạn</h2><ul><li>Nhận dạng giọng của Chrome không phải mô hình ELSA Speak (không đo formant/IPA).</li>'+
      '<li>Giọng đọc máy không thay MP3 giáo trình.</li><li>Quyển hạ (bài 16–30) chưa có trong gói 1 tháng.</li></ul></div>';
  }
  function philosophyHTML(){
    return '<section class="philo" id="triet-ly-hoc"><h2>Triết lý học</h2>'+
      '<p>Dựa trên bài nói của CEO ELSA (Vũ Văn / Văn Đình Hồng Vũ) về giáo dục trong kỷ nguyên AI: '+
      '<a href="https://www.youtube.com/watch?v=DFdORdgriXw" target="_blank" rel="noopener">youtube.com/watch?v=DFdORdgriXw</a>.</p>'+
      '<blockquote>Biết thông tin chưa phải là biết dùng. Cần luyện với phản hồi — như chuyện tấm “information sheet” và từ <em>she</em>: đọc quy tắc chưa đủ, phải nói được.</blockquote>'+
      '<ol><li><strong>Gia sư 1:1 và phản hồi tức thì</strong> (Bloom two-sigma): nghe → nói → chấm từng âm → sửa ngay.</li>'+
      '<li><strong>Hồ sơ người học → lộ trình thích ứng</strong>: tiếng Việt, kỹ thuật nhà máy, bài đánh giá 16 mục, ôn từ dưới 80%.</li>'+
      '<li><strong>AI là huấn luyện viên, không thay nỗ lực của bạn</strong>. Không dùng điểm để phán xét đậu/rớt.</li>'+
      '<li><strong>Động lực bền</strong>: chuỗi ngày, XP, bảng kỹ năng, đơn vị ngắn.</li>'+
      '<li><strong>Nội dung theo nghề</strong>: từ bổ sung nhà máy.</li>'+
      '<li><strong>Tiếp cận được</strong>: chạy trên máy, tự chấm khi không có micro.</li></ol></section>';
  }

  function maybeSwitchBook(parts){
    if(!(w.HNBooks&&HNStore.setBook)) return;
    let need=null;
    if(parts[0]==='bai' && parts[1]) need=HNBooks.bookOfLesson(parseInt(parts[1],10));
    if(need && need!==HNStore.currentBook()){ HNStore.setBook(need); }
  }
  function render(){
    const raw=(location.hash||'#/hom-nay').replace(/^#/,'');
    const parts=raw.split('/').filter(Boolean);
    maybeSwitchBook(parts);
    const root=document.getElementById('app');
    if(!root) return;
    const a=parts[0]||'hom-nay';
    const b=parts[1];
    const c=parts[2];
    let html='';
    try{
      if(a==='hom-nay'||a==='home'||a==='') html=viewHome();
      else if(a==='luyen-noi' && b==='the') html=viewFlash();
      else if(a==='luyen' || a==='luyen-noi') html=viewSpeakHub();
      else if(a==='nghe-luyen'||a==='viet'||a==='doc'||a==='nho'||a==='hoi-thoai-tn') html=(w.HNSkills&&HNSkills.viewFor)?HNSkills.viewFor(a,b):'<p>Đang tải…</p>';
      else if(a==='danh-gia' && b==='ket-qua') html=viewPlaceResult();
      else if(a==='danh-gia') html=viewPlacement();
      else if(a==='unit' && b) html=viewUnit(b, parseInt(c|| (HNStore.focusDay?HNStore.focusDay():HNStore.planDayNumber()),10)||1);
      else if(a==='hoi-thoai' && b) html=viewRoleplay(parseInt(b,10));
      else if(a==='bai-hoc') html=viewLessons();
      else if(a==='bai' && b && c==='nghe') html=viewListen(parseInt(b,10));
      else if(a==='bai' && b) html=viewLesson(parseInt(b,10));
      else if(a==='kiem-tra') html=viewTests();
      else if(a==='quiz' && b) html=viewQuiz(b);
      else if(a==='tien-do') html=viewProgress();
      else if(a==='chon-ngay'||a==='ngay'||a==='tu-luyen'||a==='bai-tap'||a==='de-tuan') html=(w.HNPractice&&HNPractice.viewFor)?HNPractice.viewFor(a,b):'<p>Đang tải…</p>';
      else if(a==='ke-hoach') html=viewPlan();
      else if(a==='on-yeu') html=viewWeak();
      else if(a==='tu-dien') html=viewDict();
      else if(a==='nha-may') html=viewFactory();
      else if(a==='huong-dan') html=viewGuide();
      else html=viewHome();
    }catch(err){
      html='<div class="notice">Lỗi hiển thị: '+esc(err&&err.message||err)+'</div>';
      console.error(err);
    }
    root.innerHTML=html;
    refreshChrome();
    w.scrollTo(0,0);
    if(a==='danh-gia' && b!=='ket-qua'){
      if(!placeMem._started){ placeMem.i=0; placeMem.results=[]; placeMem._started=true; placeMem._lastScore=null; }
      renderPlaceItem();
    } else placeMem._started=false;
    bindSpeed();
    if(w.HNSkills && HNSkills.afterRender) HNSkills.afterRender(a,b);
    if(w.HNPractice && HNPractice.afterRender) HNPractice.afterRender(a,b);
  }
  function bindSpeed(){
    const range=document.getElementById('speed');
    if(!range || range._bound) return;
    range._bound=true;
    range.addEventListener('input',()=>{
      HNStore.setSpeed(parseFloat(range.value));
      const lab=document.getElementById('speedlab');
      if(lab) lab.textContent=parseFloat(range.value).toFixed(2)+'×';
    });
  }

  let deferredPromptObj=null;
  w.addEventListener('beforeinstallprompt', ev=>{
    ev.preventDefault();
    deferredPromptObj=ev;
    const wrap=document.getElementById('install-cta-wrap');
    if(wrap) wrap.innerHTML='<button type="button" class="btn block" data-act="install">Cài đặt ngay</button>';
  });

  function gradeCurrentMc(){
    const box=document.getElementById('mcq'); if(!box) return;
    const it=unitMem.items[unitMem.i];
    const sel=box.querySelector('.qopt.on');
    const out=box.querySelector('.mc-out');
    if(!sel){ if(out) out.innerHTML='<p class="muted">Hãy chọn một đáp án.</p>'; return; }
    const ok=sel.getAttribute('data-val')===it.answer;
    sel.classList.add(ok?'good':'bad');
    box.querySelectorAll('.qopt').forEach(b=>{ if(b.getAttribute('data-val')===it.answer) b.classList.add('good'); });
    if(out) out.innerHTML=ok?'<p class="ok-msg">Đúng.</p>':'<p>Đáp án: '+esc(it.answer)+'</p>';
    const sc=ok?100:0;
    HNStore.recordAttempt({skill:it.skill||'nghe',score:sc,kind:'mc',words:(it.words||[]).map(w=>({hanzi:w.hanzi,score:sc})),target:it.zh||it.answer});
    unitMem.scores.push(sc);
    refreshChrome();
  }

  function quizGradeAndNext(){
    if(quizMem.busy) return; /* chặn bấm chấm 2 lần khi đang chuyển câu */
    const item=quizMem.questions[quizMem.i];
    if(!item) return;
    let good=false, user='';
    const fb=document.getElementById('qfb');
    if(item.type==='mc'||item.type==='listen'){
      const sel=document.querySelector('#qbox .qopt.on');
      if(!sel){ if(fb) fb.innerHTML='<p class="muted">Hãy chọn đáp án.</p>'; return; }
      const idx=+sel.getAttribute('data-idx');
      good=idx===item.answer; user=item.options[idx];
      document.querySelectorAll('#qbox .qopt').forEach((b,j)=>{
        if(j===item.answer) b.classList.add('good');
        if(j===idx && !good) b.classList.add('bad');
      });
    } else if(item.type==='fill'){
      const inp=document.querySelector('.fill-in');
      user=inp?inp.value.trim():'';
      const acc=[item.answer].concat(item.alts||[]);
      const norm=s=>String(s||'').replace(/\s+/g,'').toLowerCase();
      good=acc.some(a=>norm(user)===norm(a));
    } else if(item.type==='order'){
      const toks=[...document.querySelectorAll('#qslot .chipbtn')].map(b=>b.textContent);
      user=toks.join(' ');
      good=toks.join('')===item.tokens.join('');
    }
    quizMem.answers.push({good,user});
    quizMem.busy=true;
    if(fb) fb.innerHTML=good?'<p class="ok-msg">Đúng.</p>':'<p>Chưa đúng. Đáp án: <strong>'+safeHtml(String(item.explain||item.answer||(item.tokens||[]).join(' ')))+'</strong></p>';
    setTimeout(()=>{ quizMem.busy=false; quizMem.i++; quizMem.picked=null; render(); }, good?350:900);
  }

  function onClick(e){
    if(e.target.id==='theme-btn' || (e.target.closest && e.target.closest('#theme-btn'))){ cycleTheme(); return; }
    const t=e.target.closest('[data-act]');
    if(!t) return;
    const act=t.getAttribute('data-act');
    if(w.HNSpeech && HNSpeech.handleMicAct && HNSpeech.handleMicAct(act,t)) return;
    if(w.HNPractice && HNPractice.handle && HNPractice.handle(act,t,e)) return;
    if(w.HNSkills && HNSkills.handle && HNSkills.handle(act,t,e)) return;
    if(act==='self'){
      const card=t.closest('.speak-card'); const sc=parseInt(t.getAttribute('data-score'),10);
      if(card) applySelf(card, sc, lastMeta);
    } else if(act==='book-set'){
      const id=t.getAttribute('data-val');
      if(HNStore.setBook) HNStore.setBook(id);
      if(w.HNBooks) HNBooks.apply(id);
      render();
    } else if(act==='audio-voice'){
      const val=t.getAttribute('data-val');
      if(HNStore.setVoice) HNStore.setVoice(val);
      if(w.HNAudio && HNAudio.stop) HNAudio.stop();
      render();
    } else if(act==='audio-speed'){
      const val=parseFloat(t.getAttribute('data-val'));
      if(isFinite(val)) HNStore.setSpeed(val);
      render();
    } else if(act==='audio-prefetch'){
      const kind=t.getAttribute('data-kind');
      const n=t.getAttribute('data-n');
      const texts=kind==='lesson'?collectLessonTexts(n==='0'?0:parseInt(n,10)):collectDayTexts(n?parseInt(n,10):null);
      const st=document.getElementById('prefetch-status')||t.nextElementSibling;
      if(st){ st.hidden=false; st.textContent='Đang tải 0/'+texts.length+'…'; }
      if(!w.HNAudio || !HNAudio.prefetch){ if(st) st.textContent='Chưa có bộ âm thanh.'; return; }
      HNAudio.prefetch(texts, function(i,tot,ok,fail){
        if(st) st.textContent='Đang tải '+i+'/'+tot+' (lưu '+ok+', thiếu '+fail+')…';
      }).then(function(r){
        if(st) st.textContent='Đã lưu '+r.ok+'/'+r.total+' file ('+(r.voice==='m'?'giọng nam':'giọng nữ')+'). Nghe được khi không mạng.';
      }).catch(function(){ if(st) st.textContent='Tải chưa xong — kiểm tra mạng rồi thử lại.'; });
    } else if(act==='kara-play'){
      const wrap=t.closest('.kara-card');
      if(wrap && w.HNAudio) HNAudio.playDialogue(wrap, {loop:false});
    } else if(act==='kara-stop'){
      if(w.HNAudio) HNAudio.stop();
    } else if(act==='kara-loop'){
      const line=t.closest('.line');
      if(line && w.HNAudio) HNAudio.playLine(line, true);
    } else if(act==='kara-ab'){
      const wrap=t.closest('.kara-card');
      const line=t.closest('.line');
      if(wrap && line && w.HNAudio) HNAudio.markAB(wrap, t.getAttribute('data-which'), line);
    } else if(act==='kara-ab-play'){
      const wrap=t.closest('.kara-card');
      if(wrap && w.HNAudio) HNAudio.playAB(wrap);
    } else if(act==='kara-shadow'){
      const zh=t.getAttribute('data-zh')||'';
      const py=t.getAttribute('data-py')||'';
      const vi=t.getAttribute('data-vi')||'';
      const box=document.getElementById('shadow-box');
      const playThen=function(){
        if(box){
          box.innerHTML='<div class="card"><h3>Đọc theo giọng mẫu</h3><p class="muted">Nghe xong, nhấn mic và nói lại cùng nhịp.</p>'+HNSpeech.speakCardHTML(zh,py,vi,{skill:'nghe',kind:'shadow'})+'</div>';
          try{ box.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){}
        }
      };
      if(w.HNSpeech && zh){
        HNSpeech.speak(zh, t).then(playThen).catch(playThen);
      } else playThen();
    } else if(act==='daydone'){
      const n=t.getAttribute('data-day');
      if(HNStore.markDay) HNStore.markDay(n, !!t.checked);
      refreshChrome();
    } else if(act==='unit-next'){
      const it=unitMem.items[unitMem.i];
      if(it && it.kind==='info') unitMem.scores.push(100);
      unitMem.i++; document.getElementById('app').innerHTML=renderUnitItem(); refreshChrome();
    } else if(act==='unit-prev'){
      unitMem.i=Math.max(0,unitMem.i-1); document.getElementById('app').innerHTML=renderUnitItem();
    } else if(act==='unit-redo'){
      const id=unitMem.id, day=unitMem.day; unitMem.items=[]; ensureUnit(id,day);
      document.getElementById('app').innerHTML=renderUnitItem();
    } else if(act==='pick-opt'){
      t.parentElement.querySelectorAll('.qopt').forEach(b=>b.classList.remove('on'));
      t.classList.add('on');
    } else if(act==='grade-mc'){ gradeCurrentMc(); }
    else if(act==='reveal-zh'){ const h=document.getElementById('hidden-zh'); if(h) h.hidden=!h.hidden; }
    else if(act==='place-next'||act==='place-skip'){
      const items=D().placement||[];
      const it=items[placeMem.i]; if(!it) return;
      if(act==='place-skip') placeMem.results.push({id:it.id,score:0,recognized:'(bỏ qua)',self:true});
      else placeMem.results.push({id:it.id,score:typeof placeMem._lastScore==='number'?placeMem._lastScore:0,recognized:placeMem._lastRec||'(chưa nói)',self:!!placeMem._lastSelf});
      placeMem._lastScore=null; placeMem._lastRec=null; placeMem._lastSelf=false;
      placeMem.i++; renderPlaceItem();
    } else if(act==='role'){
      const role=t.getAttribute('data-role');
      document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on', b===t));
      document.querySelectorAll('.role-line').forEach(el=>{
        const who=el.getAttribute('data-who')||'';
        el.style.opacity=(role==='*'||who===role)?'1':'.42';
      });
    } else if(act==='mic-line'){
      const wrap=t.closest('.role-line'); if(!wrap) return;
      wrap.classList.add('speak-card');
      lastMeta={skill:'hoithoai',kind:'roleplay'};
      const slot=wrap.querySelector('.result-slot');
      const zh=wrap.getAttribute('data-zh');
      const py=wrap.getAttribute('data-py');
      if(slot) slot.innerHTML=speakStage(zh,py,'')+insecureNotice();
    } else if(act==='deck-left'||act==='deck-right'){
      const c=deckMem.cards[deckMem.i];
      if(c) HNStore.recordAttempt({skill:'tuvung',score:act==='deck-right'?95:50,kind:'flash',words:[{hanzi:c.hanzi,score:act==='deck-right'?95:50}],target:c.hanzi});
      deckMem.i++; render();
    } else if(act==='deck-rebuild'){ deckMem.cards=[]; buildDeck(); render(); }
    else if(act==='quiz-pick'){
      document.querySelectorAll('#qbox .qopt').forEach(b=>b.classList.remove('on'));
      t.classList.add('on');
    } else if(act==='quiz-chip'){
      const slot=document.getElementById('qslot'); if(slot) slot.appendChild(t);
    } else if(act==='quiz-reset-order'){
      const item=quizMem.questions[quizMem.i];
      item._bank=shuffle(item.tokens.slice());
      render();
    } else if(act==='quiz-submit'){ quizGradeAndNext(); }
    else if(act==='quiz-retry'){ startQuiz(quizMem.id); render(); }
    else if(act==='mic-sens'){
      if(HNStore.setMicSettings) HNStore.setMicSettings({sensitivity:t.getAttribute('data-val')});
      render();
    } else if(act==='mic-silence'){
      if(HNStore.setMicSettings) HNStore.setMicSettings({silenceMs:parseInt(t.getAttribute('data-ms'),10)});
      render();
    } else if(act==='theme-set'){
      const s=HNStore.load(); s.settings=s.settings||{}; s.settings.theme=t.getAttribute('data-theme'); HNStore.save(s); applyTheme(); render();
    } else if(act==='install'){
      if(deferredPromptObj){ deferredPromptObj.prompt(); deferredPromptObj=null; }
    } else if(act==='goto-speak'){
      const box=document.getElementById('shadow-box');
      if(box){ box.innerHTML='<div class="card">'+speakStage(t.getAttribute('data-zh'),t.getAttribute('data-py'),t.getAttribute('data-vi'))+insecureNotice()+'</div>'; box.scrollIntoView({behavior:'smooth',block:'center'}); }
    }
  }

  const swipe={x:0,y:0,on:false,moved:false};
  function onPointerDown(e){
    if(e.target.closest && e.target.closest('.mic-btn')) return; /* tap-to-talk uses click, not hold */
    const card=e.target.closest && e.target.closest('#fcard');
    if(card){ swipe.on=true; swipe.x=e.clientX; swipe.y=e.clientY; swipe.moved=false; card.style.transition='none'; }
  }
  function onPointerMove(e){
    if(!swipe.on) return;
    const card=document.getElementById('fcard'); if(!card) return;
    const dx=e.clientX-swipe.x;
    if(Math.abs(dx)>8) swipe.moved=true;
    card.style.transform='translateX('+dx+'px) rotate('+(dx/18)+'deg)';
    card.style.opacity=String(1-Math.min(0.4, Math.abs(dx)/400));
  }
  function onPointerUp(e){
    if(holdState.active) endHold();
    if(!swipe.on) return;
    swipe.on=false;
    const card=document.getElementById('fcard'); if(!card) return;
    const dx=e.clientX-swipe.x;
    card.style.transition='transform .2s ease,opacity .2s ease';
    if(swipe.moved && Math.abs(dx)>60){
      const remembered=dx>0;
      card.style.transform='translateX('+(remembered?'120%':'-120%')+') rotate('+(remembered?12:-12)+'deg)';
      setTimeout(()=>{
        const c=deckMem.cards[deckMem.i];
        if(c) HNStore.recordAttempt({skill:'tuvung',score:remembered?95:50,kind:'flash',words:[{hanzi:c.hanzi,score:remembered?95:50}],target:c.hanzi});
        deckMem.i++; render();
      },180);
    } else {
      card.style.transform=''; card.style.opacity='1';
      if(!swipe.moved) card.classList.toggle('flipped');
    }
  }

  document.addEventListener('click', onClick);
  document.addEventListener('change', e=>{
    if(!e.target || !e.target.getAttribute('data-act')) return;
    const act=e.target.getAttribute('data-act');
    if(act==='daydone') onClick(e);
    else if(w.HNPractice && HNPractice.handle && HNPractice.handle(act, e.target, e)) {}
    else if(w.HNSkills && HNSkills.handle) HNSkills.handle(act, e.target, e);
  });
  document.addEventListener('input', e=>{
    if(e.target && e.target.id==='qdict'){
      const out=document.getElementById('dict-out');
      if(out) out.innerHTML=searchDict(e.target.value);
    }
  });
  document.addEventListener('pointerdown', onPointerDown, {passive:false});
  document.addEventListener('pointermove', onPointerMove, {passive:true});
  document.addEventListener('pointerup', onPointerUp, {passive:true});
  document.addEventListener('pointercancel', onPointerUp, {passive:true});
  document.addEventListener('contextmenu', e=>{ if(e.target.closest && e.target.closest('.mic-btn')) e.preventDefault(); });
  w.addEventListener('hashchange', render);
  if(w.matchMedia) w.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  function registerSW(){
    if(!('serviceWorker' in navigator)) return;
    if(location.protocol!=='https:' && location.hostname!=='localhost' && location.hostname!=='127.0.0.1') return;
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }

  applyTheme();
  if(typeof speechSynthesis!=='undefined'){ speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ()=>{ render(); registerSW(); });
  else { render(); registerSW(); }

  w.HNApp={render,go,searchDict,philosophyHTML,applyTheme,applyMicResult,applyResult,selfBtns,speakStage};
})(window);
