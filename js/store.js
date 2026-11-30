/* Progress, XP, streak, SRS, skill history — localStorage */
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
      placement:null, /* {score, at, items:[{id,score,recognized}], weak:[], startLesson, profile} */
      days:{}, /* '1': true */
      units:{}, /* unitKey: {score,at,xp} */
      attempts:[], /* last ~400 */
      wordScores:{}, /* hanzi: {score,n,last,next,hist:[]} */
      skillHist:{phatam:[],tuvung:[],hoithoai:[],nghe:[],nguphap:[]},
      settings:{speed:0.9, dailyMin:15, role:'factory'},
      selfMode:false
    };
  }
  function load(){
    try{
      const raw=localStorage.getItem(KEY);
      if(raw){const o=Object.assign(empty(),JSON.parse(raw)); return o;}
    }catch(e){}
    const s=empty();
    try{
      const old=JSON.parse(localStorage.getItem(OLD)||'{}');
      Object.keys(old).forEach(k=>{ if(k.startsWith('day-')) s.days[k.slice(4)]=!!old[k]; });
    }catch(e){}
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
        /* simple SRS: <80 review tomorrow; >=80 in 2 days; >=95 in 4 days */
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
  function markDay(n){
    const s=load(); s.days[String(n)]=true; save(s);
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
  function planDayNumber(){
    /* map today onto 30/11–29/12/2026; if outside, clamp */
    const start=new Date(2026,10,30);
    const end=new Date(2026,11,29);
    const now=new Date(); now.setHours(0,0,0,0);
    let d=now;
    if(d<start) d=start;
    if(d>end) d=end;
    return Math.floor((d-start)/86400000)+1;
  }
  w.HNStore={load,save,addXP,bumpStreak,recordAttempt,weakWords,skillAvg,markDay,markUnit,setPlacement,setSpeed,todayISO,planDayNumber,levelOf};
})(window);
