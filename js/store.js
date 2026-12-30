/* Progress, XP, streak, SRS (SM-2), skill history — localStorage */
(function(w){
  const KEY='hanngu1_elsa_v1';
  const OLD='hanngu1_progress_v1';
  function todayISO(){
    const d=new Date();
    const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
    return y+'-'+m+'-'+day;
  }
  function empty(){
    return {
      xp:0, level:1,
      streak:{count:0,last:null},
      placement:null,
      days:{},
      units:{},
      attempts:[],
      wordScores:{},
      skillHist:{phatam:[],tuvung:[],hoithoai:[],nghe:[],nguphap:[],viet:[],doc:[],nho:[]},
      settings:{speed:1.0, voice:'f', dailyMin:15, role:'factory', srsNewPerDay:15, srsDecks:{textbook:true,hsk1:true}, focusDay:null, selectedDays:[], micSensitivity:'medium', micSilenceMs:2000, book:null, focusDayQ3:null, selectedDaysQ3:[], focusDayQ4:null, selectedDaysQ4:[], focusDayQ2:null, selectedDaysQ2:[]},
      daysQ2:{},
      dayPracticeQ2:{},
      daysQ3:{},
      dayPracticeQ3:{},
      daysQ4:{},
      dayPracticeQ4:{},
      selfMode:false,
      srsCards:{},
      srsNewToday:{iso:'',n:0},
      dayPractice:{}
    };
  }
  function load(){
    let s=null;
    try{
      const raw=localStorage.getItem(KEY);
      if(raw) s=Object.assign(empty(),JSON.parse(raw));
    }catch(e){}
    if(!s){
      s=empty();
      try{
        const old=JSON.parse(localStorage.getItem(OLD)||'{}');
        Object.keys(old).forEach(k=>{ if(k.startsWith('day-')) s.days[k.slice(4)]=!!old[k]; });
      }catch(e){}
    }
    s.skillHist=Object.assign(empty().skillHist, s.skillHist||{});
    s.settings=Object.assign(empty().settings, s.settings||{});
    if(s.settings.voice!=='m' && s.settings.voice!=='f') s.settings.voice='f';
    s.settings.srsDecks=Object.assign({textbook:true,hsk1:true}, s.settings.srsDecks||{});
    s.srsCards=s.srsCards||{};
    s.srsNewToday=s.srsNewToday||{iso:'',n:0};
    s.dayPractice=s.dayPractice||{};
    if(!Array.isArray(s.settings.selectedDays)) s.settings.selectedDays=[];
    if(!Array.isArray(s.settings.selectedDaysQ2)) s.settings.selectedDaysQ2=[];
    s.daysQ2=s.daysQ2||{};
    s.dayPracticeQ2=s.dayPracticeQ2||{};
    if(!Array.isArray(s.settings.selectedDaysQ3)) s.settings.selectedDaysQ3=[];
    s.daysQ3=s.daysQ3||{};
    s.dayPracticeQ3=s.dayPracticeQ3||{};
    if(!Array.isArray(s.settings.selectedDaysQ4)) s.settings.selectedDaysQ4=[];
    s.daysQ4=s.daysQ4||{};
    s.dayPracticeQ4=s.dayPracticeQ4||{};
    return s;
  }
  function save(s){ localStorage.setItem(KEY,JSON.stringify(s)); }
  function levelOf(xp){ return Math.floor(xp/120)+1; }
  function addXP(n, reason){
    const s=load();
    s.xp+=n; s.level=levelOf(s.xp);
    save(s); return s;
  }
  function bumpStreak(){
    const s=load();
    const t=todayISO();
    if(s.streak.last===t) return s;
    const y=new Date(); y.setDate(y.getDate()-1);
    const ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
    if(s.streak.last===ys) s.streak.count=(s.streak.count||0)+1;
    else s.streak.count=1;
    s.streak.last=t;
    s.xp += (s.streak.count>=7?15:5);
    s.level=levelOf(s.xp);
    save(s); return s;
  }
  function recordAttempt(rec){
    const s=load();
    const item=Object.assign({t:Date.now(),iso:todayISO()},rec);
    s.attempts.push(item);
    if(s.attempts.length>400) s.attempts=s.attempts.slice(-400);
    if(rec.skill && s.skillHist[rec.skill]){
      s.skillHist[rec.skill].push({t:item.t,iso:item.iso,score:rec.score});
      if(s.skillHist[rec.skill].length>80) s.skillHist[rec.skill]=s.skillHist[rec.skill].slice(-80);
    }
    if(rec.words){
      rec.words.forEach(w=>{
        const hz=w.hanzi||w;
        const sc=typeof w.score==='number'?w.score:rec.score;
        const cur=s.wordScores[hz]||{score:sc,n:0,last:item.iso,next:item.iso,hist:[]};
        cur.n+=1;
        cur.score=Math.round(cur.score*0.6 + sc*0.4);
        cur.last=item.iso;
        cur.hist=(cur.hist||[]).concat(sc).slice(-8);
        const d=new Date();
        const add= sc<80?1 : sc<95?2 : 4;
        d.setDate(d.getDate()+add);
        cur.next=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
        s.wordScores[hz]=cur;
      });
    }
    save(s);
    bumpStreak();
    return load();
  }
  function weakWords(limit){
    const s=load();
    const t=todayISO();
    const arr=Object.keys(s.wordScores).map(hz=>Object.assign({hanzi:hz},s.wordScores[hz]));
    arr.sort((a,b)=>{
      const ad=a.score<80||a.next<=t?0:1;
      const bd=b.score<80||b.next<=t?0:1;
      if(ad!==bd) return ad-bd;
      return a.score-b.score;
    });
    return arr.filter(w=>w.score<80 || w.next<=t).slice(0,limit||20);
  }
  function skillAvg(skill, lastN){
    const s=load();
    const h=(s.skillHist[skill]||[]).slice(-(lastN||10));
    if(!h.length) return null;
    return Math.round(h.reduce((a,b)=>a+b.score,0)/h.length);
  }
  function markDay(n, on){
    const s=load();
    const bag=dayStore(s);
    if(on===false) delete bag[String(n)];
    else bag[String(n)]=true;
    save(s);
  }
  function isDayMarked(n){
    const s=load();
    return !!(dayStore(s)[String(n)]);
  }
  function markUnit(key, score, xp){
    const s=load();
    s.units[key]={score:score,at:todayISO(),xp:xp||0};
    save(s);
  }
  function setPlacement(p){
    const s=load(); s.placement=p; save(s);
  }
  function setSpeed(v){
    const s=load(); s.settings.speed=v; save(s);
  }
  function getVoice(){
    try{
      const v=(load().settings||{}).voice;
      return v==='m'?'m':'f';
    }catch(e){ return 'f'; }
  }
  function setVoice(v){
    const s=load(); s.settings=s.settings||{};
    s.settings.voice=(v==='m'?'m':'f');
    save(s);
    return s.settings.voice;
  }
  function micSettings(){
    const s=load(); const st=s.settings||{};
    const sil=Number(st.micSilenceMs);
    const sens=(st.micSensitivity==='low'||st.micSensitivity==='high')?st.micSensitivity:'medium';
    return {sensitivity:sens, silenceMs:isFinite(sil)?Math.max(1200,Math.min(4000,sil)):2000, preSpeechMs:8000, maxMs:18000};
  }
  function setMicSettings(partial){
    const s=load(); s.settings=s.settings||{};
    if(partial.sensitivity) s.settings.micSensitivity=partial.sensitivity;
    if(partial.silenceMs!=null) s.settings.micSilenceMs=Math.max(1200,Math.min(4000,Number(partial.silenceMs)));
    save(s);
  }
  function defaultBookByDate(){
    const t=todayISO();
    return t<'2026-12-30'?'q1':(t<'2027-02-13'?'q2':(t<'2027-03-30'?'q3':(t<'2027-05-14'?'q4':(t<'2027-06-28'?'q5':(t<'2027-08-12'?'q6':'q7')))));
  }
  function currentBook(){
    const s=load();
    const b=s.settings&&s.settings.book;
    if(b==='q1'||b==='q2'||b==='q3'||b==='q4'||b==='q5'||b==='q6'||b==='q7') return b;
    return defaultBookByDate();
  }
  function setBook(id){
    const s=load();
    s.settings=s.settings||{};
    s.settings.book=(id==='q2'||id==='q3'||id==='q4'||id==='q5'||id==='q6'||id==='q7')?id:'q1';
    save(s);
    if(w.HNBooks) HNBooks.apply(s.settings.book);
    return s.settings.book;
  }
  function planLen(book){
    book=book||currentBook();
    return (book==='q2'||book==='q3'||book==='q4'||book==='q5'||book==='q6'||book==='q7')?45:30;
  }
  function planBounds(book){
    book=book||currentBook();
    if(book==='q2') return {start:new Date(2026,11,30), end:new Date(2027,1,12), days:45};
    if(book==='q3') return {start:new Date(2027,1,13), end:new Date(2027,2,29), days:45};
    if(book==='q4') return {start:new Date(2027,2,30), end:new Date(2027,4,13), days:45};
    if(book==='q5') return {start:new Date(2027,4,14), end:new Date(2027,5,27), days:45};
    if(book==='q6') return {start:new Date(2027,5,28), end:new Date(2027,7,11), days:45};
    if(book==='q7') return {start:new Date(2027,7,12), end:new Date(2027,8,25), days:45};
    return {start:new Date(2026,10,30), end:new Date(2026,11,29), days:30};
  }
  function planDayNumber(book){
    book=book||currentBook();
    const b=planBounds(book);
    const now=new Date(); now.setHours(0,0,0,0);
    let d=now;
    if(d<b.start) d=b.start;
    if(d>b.end) d=b.end;
    return Math.floor((d-b.start)/86400000)+1;
  }
  function dayStore(s, book){
    book=book||currentBook();
    if(book==='q2') return s.daysQ2||(s.daysQ2={});
    if(book==='q3') return s.daysQ3||(s.daysQ3={});
    if(book==='q4') return s.daysQ4||(s.daysQ4={});
    if(book==='q5') return s.daysQ5||(s.daysQ5={});
    if(book==='q6') return s.daysQ6||(s.daysQ6={});
    if(book==='q7') return s.daysQ7||(s.daysQ7={});
    return s.days;
  }
  function practiceStore(s, book){
    book=book||currentBook();
    if(book==='q2') return s.dayPracticeQ2||(s.dayPracticeQ2={});
    if(book==='q3') return s.dayPracticeQ3||(s.dayPracticeQ3={});
    if(book==='q4') return s.dayPracticeQ4||(s.dayPracticeQ4={});
    if(book==='q5') return s.dayPracticeQ5||(s.dayPracticeQ5={});
    if(book==='q6') return s.dayPracticeQ6||(s.dayPracticeQ6={});
    if(book==='q7') return s.dayPracticeQ7||(s.dayPracticeQ7={});
    return s.dayPractice||(s.dayPractice={});
  }
  function unitKey(day, skill, book){
    book=book||currentBook();
    return (book==='q2'?'q2-':(book==='q3'?'q3-':(book==='q4'?'q4-':(book==='q5'?'q5-':(book==='q6'?'q6-':(book==='q7'?'q7-':''))))))+'d'+day+'-'+skill;
  }


  /* --- SM-2 spaced repetition --- */
  function srsId(src, typ, hanzi){ return typ+'|'+src+'|'+hanzi; }
  function addDays(iso, n){
    const p=iso.split('-').map(Number);
    const d=new Date(p[0], p[1]-1, p[2]);
    d.setDate(d.getDate()+n);
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function srsGetDecks(){
    const s=load();
    return s.settings.srsDecks||{textbook:true,hsk1:true};
  }
  function srsSetDeck(id, on){
    const s=load();
    s.settings.srsDecks=s.settings.srsDecks||{};
    s.settings.srsDecks[id]=!!on;
    save(s);
  }
  function srsReview(id, q){
    const s=load();
    const card=s.srsCards[id];
    if(!card) return null;
    const today=todayISO();
    q=Number(q);
    card.ef = typeof card.ef==='number'?card.ef:2.5;
    card.reps = card.reps||0;
    card.ivl = card.ivl||0;
    card.lapses = card.lapses||0;
    if(q<3){
      card.lapses++;
      card.reps=0;
      card.ivl=0;
      card.due=today; /* lại trong phiên hôm nay */
    }else{
      card.reps++;
      if(q===3){
        card.ivl = card.reps<=1 ? 1 : Math.max(1, Math.round((card.ivl||1)*1.2));
      }else if(card.reps===1){
        card.ivl = q===5?3:1;
      }else if(card.reps===2){
        card.ivl = q===5?7:6;
      }else{
        let mul=card.ef;
        if(q===5) mul*=1.3;
        card.ivl=Math.max((card.ivl||1)+1, Math.round((card.ivl||1)*mul));
      }
      card.due=addDays(today, card.ivl);
    }
    card.ef=Math.max(1.3, card.ef+(0.1-(5-q)*(0.08+(5-q)*0.02)));
    card.last=today;
    card.lastQ=q;
    card.reviews=(card.reviews||0)+1;
    s.srsCards[id]=card;
    save(s);
    const sc=q<3?40:q===3?65:q===4?90:100;
    recordAttempt({skill:'nho',score:sc,kind:'srs-'+q,words:[{hanzi:card.hanzi,score:sc}],target:card.hanzi});
    if(q>=4) addXP(q===5?8:5, 'srs');
    return load().srsCards[id];
  }
  function srsIntroduce(item){
    const s=load();
    const today=todayISO();
    if(s.srsNewToday.iso!==today){ s.srsNewToday={iso:today,n:0}; }
    const limit=s.settings.srsNewPerDay||15;
    if(s.srsNewToday.n>=limit) return null;
    const typ=item.typ||'hanzi-nghia';
    const id=srsId(item.src, typ, item.hanzi);
    if(s.srsCards[id]) return s.srsCards[id];
    s.srsCards[id]={
      id, hanzi:item.hanzi, py:item.py||'', vi:item.vi||'', src:item.src, typ,
      ef:2.5, reps:0, ivl:0, lapses:0, due:today, reviews:0, last:null, bonus:!!item.bonus
    };
    s.srsNewToday.n++;
    save(s);
    return s.srsCards[id];
  }
  function srsDueCards(){
    const s=load();
    const today=todayISO();
    return Object.keys(s.srsCards).map(k=>s.srsCards[k]).filter(c=>c && c.due<=today);
  }
  function srsDueCount(){
    return srsDueCards().length + srsNewRemaining();
  }
  function srsNewRemaining(){
    const s=load();
    const today=todayISO();
    const used=(s.srsNewToday && s.srsNewToday.iso===today)?(s.srsNewToday.n||0):0;
    const limit=s.settings.srsNewPerDay||15;
    return Math.max(0, limit-used);
  }
  function srsStats(){
    const s=load();
    const today=todayISO();
    const cards=Object.keys(s.srsCards).map(k=>s.srsCards[k]);
    const due=cards.filter(c=>c.due<=today).length;
    const reviewedToday=cards.filter(c=>c.last===today).length;
    const newToday=(s.srsNewToday && s.srsNewToday.iso===today)?(s.srsNewToday.n||0):0;
    const learned=cards.filter(c=>c.reps>=2).length;
    const total=cards.length;
    const todayAttempts=(s.attempts||[]).filter(a=>a.iso===today && a.skill==='nho');
    const ok=todayAttempts.filter(a=>a.score>=80).length;
    return {
      due, newToday, newLeft:srsNewRemaining(), reviewedToday, learned, total,
      retentionToday: todayAttempts.length?Math.round(ok/todayAttempts.length*100):null
    };
  }
  function srsResetNewCounterIfNeeded(){
    const s=load();
    const today=todayISO();
    if(s.srsNewToday.iso!==today){ s.srsNewToday={iso:today,n:0}; save(s); }
  }


  function focusDay(){
    const s=load();
    const max=planLen();
    const bk=currentBook();
    const f=bk==='q2'?(s.settings&&s.settings.focusDayQ2):(bk==='q3'?(s.settings&&s.settings.focusDayQ3):(bk==='q4'?(s.settings&&s.settings.focusDayQ4):(bk==='q5'?(s.settings&&s.settings.focusDayQ5):(bk==='q6'?(s.settings&&s.settings.focusDayQ6):(bk==='q7'?(s.settings&&s.settings.focusDayQ7):(s.settings&&s.settings.focusDay))))));
    if(f>=1 && f<=max) return Number(f);
    return planDayNumber();
  }
  function setFocusDay(n){
    const s=load();
    s.settings=s.settings||{};
    const val=(n==null||n==='')?null:Number(n);
    if(currentBook()==='q2') s.settings.focusDayQ2=val;
    else if(currentBook()==='q3') s.settings.focusDayQ3=val;
    else if(currentBook()==='q4') s.settings.focusDayQ4=val;
    else if(currentBook()==='q5') s.settings.focusDayQ5=val;
    else if(currentBook()==='q6') s.settings.focusDayQ6=val;
    else if(currentBook()==='q7') s.settings.focusDayQ7=val;
    else s.settings.focusDay=val;
    save(s);
  }
  function selectedDays(){
    const s=load();
    const max=planLen();
    const bk=currentBook();
    const a=bk==='q2'?(s.settings&&s.settings.selectedDaysQ2):(bk==='q3'?(s.settings&&s.settings.selectedDaysQ3):(bk==='q4'?(s.settings&&s.settings.selectedDaysQ4):(bk==='q5'?(s.settings&&s.settings.selectedDaysQ5):(bk==='q6'?(s.settings&&s.settings.selectedDaysQ6):(bk==='q7'?(s.settings&&s.settings.selectedDaysQ7):(s.settings&&s.settings.selectedDays))))));
    return Array.isArray(a)?a.map(Number).filter(n=>n>=1&&n<=max).sort((x,y)=>x-y):[];
  }
  function setSelectedDays(arr){
    const s=load();
    s.settings=s.settings||{};
    const max=planLen();
    const val=[...new Set((arr||[]).map(Number).filter(n=>n>=1&&n<=max))].sort((a,b)=>a-b);
    if(currentBook()==='q2') s.settings.selectedDaysQ2=val;
    else if(currentBook()==='q3') s.settings.selectedDaysQ3=val;
    else if(currentBook()==='q4') s.settings.selectedDaysQ4=val;
    else if(currentBook()==='q5') s.settings.selectedDaysQ5=val;
    else if(currentBook()==='q6') s.settings.selectedDaysQ6=val;
    else if(currentBook()==='q7') s.settings.selectedDaysQ7=val;
    else s.settings.selectedDays=val;
    save(s);
  }
  function toggleSelectedDay(n){
    n=Number(n);
    const cur=selectedDays();
    const i=cur.indexOf(n);
    if(i>=0) cur.splice(i,1); else cur.push(n);
    setSelectedDays(cur);
    return selectedDays();
  }
  function recordDayPractice(day, score, nItems){
    const s=load();
    const bag=practiceStore(s);
    const key=String(day);
    const cur=bag[key]||{last:0,best:0,n:0,sessions:0,at:null};
    cur.last=score;
    cur.best=Math.max(cur.best||0, score);
    cur.n=(cur.n||0)+(nItems||0);
    cur.sessions=(cur.sessions||0)+1;
    cur.at=todayISO();
    bag[key]=cur;
    save(s);
    return cur;
  }
  function dayStatus(n){
    const s=load();
    if(dayStore(s)[String(n)]) return 'done';
    const hasUnit=Object.keys(s.units||{}).some(k=>k.indexOf((currentBook()==='q2'?'q2-d':(currentBook()==='q3'?'q3-d':(currentBook()==='q4'?'q4-d':(currentBook()==='q5'?'q5-d':(currentBook()==='q6'?'q6-d':(currentBook()==='q7'?'q7-d':'d'))))))+n+'-')===0);
    const pr=practiceStore(s)[String(n)];
    if(hasUnit||(pr&&pr.sessions)) return 'progress';
    return 'new';
  }
  function dayScore(n){
    const s=load();
    const units=Object.keys(s.units||{}).filter(k=>k.indexOf((currentBook()==='q2'?'q2-d':(currentBook()==='q3'?'q3-d':(currentBook()==='q4'?'q4-d':(currentBook()==='q5'?'q5-d':(currentBook()==='q6'?'q6-d':(currentBook()==='q7'?'q7-d':'d'))))))+n+'-')===0).map(k=>s.units[k]);
    const pr=practiceStore(s)[String(n)];
    const scores=units.map(u=>u&&u.score).filter(v=>typeof v==='number');
    if(pr && typeof pr.best==='number') scores.push(pr.best);
    if(!scores.length) return null;
    return Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
  }

  w.HNStore={load,save,addXP,bumpStreak,recordAttempt,weakWords,skillAvg,markDay,isDayMarked,markUnit,setPlacement,setSpeed,getVoice,setVoice,micSettings,setMicSettings,todayISO,planDayNumber,planLen,planBounds,currentBook,setBook,defaultBookByDate,unitKey,levelOf,focusDay,setFocusDay,selectedDays,setSelectedDays,toggleSelectedDay,recordDayPractice,dayStatus,dayScore,
    srsId,srsGetDecks,srsSetDeck,srsReview,srsIntroduce,srsDueCards,srsDueCount,srsNewRemaining,srsStats,srsResetNewCounterIfNeeded};
})(window);
