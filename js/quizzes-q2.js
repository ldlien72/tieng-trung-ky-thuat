/* Quizzes for Quyển 2 (Bài 16–30). Built from textbook vocab + 课文. */
(function(w){
  function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
  function vocabOf(lessons, data){
    const out=[];
    (lessons||[]).forEach(n=>{
      const L=(data.lessons||{})[String(n)];
      (L&&L.vocab||[]).forEach(v=>{ if(v.hanzi && v.vi) out.push(Object.assign({lesson:n},v)); });
    });
    return out;
  }
  function linesOf(lessons, data){
    const out=[];
    (lessons||[]).forEach(n=>{
      const L=(data.lessons||{})[String(n)];
      (L&&L.dialogues||[]).forEach(d=> (d.lines||[]).forEach(ln=>{
        if(ln.zh && ln.vi && ln.who!=='旁白') out.push(Object.assign({lesson:n},ln));
      }));
    });
    return out;
  }
  function pickWrong(pool, correct, key, n){
    const opts=[], seen={[correct]:1};
    const sh=shuffle(pool.filter(x=>x[key] && !seen[x[key]]));
    for(const x of sh){ if(opts.length>=n) break; if(!seen[x[key]]){ opts.push(x[key]); seen[x[key]]=1; } }
    return opts;
  }
  function buildQuiz(id, title, lessons, count, data){
    const vocab=vocabOf(lessons,data).filter(v=>v.hanzi.length<=6 && !/专|tên riêng/.test(v.typ||''));
    const lines=linesOf(lessons,data).filter(l=>l.zh.length>=4 && l.zh.length<=24);
    if(vocab.length<8) return null;
    const qs=[];
    const used=new Set();
    function takeV(){ const c=shuffle(vocab).find(v=>!used.has('v'+v.hanzi)); if(c) used.add('v'+c.hanzi); return c; }
    function takeL(){ const c=shuffle(lines).find(v=>!used.has('l'+v.zh)); if(c) used.add('l'+c.zh); return c; }
    // 8 mc meaning
    for(let i=0;i<8;i++){
      const v=takeV(); if(!v) break;
      const wrong=pickWrong(vocab,v.vi,'vi',3);
      if(wrong.length<3) continue;
      const options=shuffle([v.vi].concat(wrong));
      qs.push({type:'mc',prompt:"Từ <span class='hanzi zh'>"+v.hanzi+"</span> ("+v.py+") nghĩa là gì?",options,answer:options.indexOf(v.vi),explain:v.hanzi+" "+v.py+" — "+v.vi});
    }
    // 4 listen
    for(let i=0;i<4;i++){
      const v=takeV(); if(!v) break;
      const wrong=pickWrong(vocab,v.vi,'vi',3);
      if(wrong.length<3) continue;
      const options=shuffle([v.vi].concat(wrong));
      qs.push({type:'listen',audio:v.hanzi,prompt:"Bạn vừa nghe từ nào / nghĩa nào?",options,answer:options.indexOf(v.vi),explain:v.hanzi+" "+v.py+" — "+v.vi});
    }
    // 4 pinyin mc
    for(let i=0;i<4;i++){
      const v=takeV(); if(!v) break;
      const wrong=pickWrong(vocab,v.py,'py',3);
      if(wrong.length<3) continue;
      const options=shuffle([v.py].concat(wrong));
      qs.push({type:'mc',prompt:"Pinyin của <span class='hanzi zh'>"+v.hanzi+"</span> là gì?",options,answer:options.indexOf(v.py),explain:v.hanzi+" — "+v.py+" — "+v.vi});
    }
    // 4 fill from short lines (last hanzi word or a vocab item appearing)
    for(let i=0;i<4;i++){
      const v=takeV(); if(!v) break;
      qs.push({type:'fill',prompt:"Điền chữ Hán: nghĩa “"+v.vi+"” (pinyin: "+v.py+")",answer:v.hanzi,alts:[],explain:v.hanzi+" ("+v.py+") — "+v.vi});
    }
    // 5 order from dialogue lines
    for(let i=0;i<5;i++){
      const ln=takeL(); if(!ln) break;
      const raw=ln.zh.replace(/[“”]/g,'');
      const tokens=raw.split(/((?:[^\u4e00-\u9fff]+)|(?:[\u4e00-\u9fff]))/).filter(Boolean);
      // better: split into 2-3 char chunks if long
      let toks;
      if(raw.length<=6) toks=raw.split('');
      else {
        toks=[]; let buf='';
        for(const ch of raw){
          buf+=ch;
          if(/[，。？！、；：]/.test(ch) || buf.replace(/[^\u4e00-\u9fff]/g,'').length>=3){ toks.push(buf); buf=''; }
        }
        if(buf) toks.push(buf);
        if(toks.length<2) toks=raw.split('');
      }
      toks=toks.filter(t=>t && t!==' ');
      if(toks.length<2) continue;
      qs.push({type:'order',prompt:"Sắp xếp thành câu đúng (nghĩa: "+ln.vi+").",tokens:toks,answer:toks.join(''),explain:ln.zh+" — "+ln.vi});
    }
    const final=qs.slice(0,count);
    while(final.length<count){
      const v=vocab[final.length % vocab.length];
      const wrong=pickWrong(vocab,v.vi,'vi',3);
      if(wrong.length<3) break;
      const options=shuffle([v.vi].concat(wrong));
      final.push({type:'mc',prompt:"Từ <span class='hanzi zh'>"+v.hanzi+"</span> nghĩa là gì?",options,answer:options.indexOf(v.vi),explain:v.vi});
    }
    return {id,file:'q2',title,kind:'generated',lesson:lessons[0],week:null,count:final.length,types:['mc','listen','fill','order'],questions:final};
  }
  function buildAll(){
    const data=w.HN_DATA_Q2; if(!data) return {};
    const out={};
    const tests=[
      ['q2-t1','Kiểm tra tuần 1 · Quyển 2 (Bài 16–17)',[16,17],25],
      ['q2-t2','Kiểm tra tuần 2 · Quyển 2 (Bài 18–20)',[18,19,20],25],
      ['q2-t3','Kiểm tra tuần 3 · Quyển 2 (Bài 20–22)',[20,21,22],25],
      ['q2-t4','Kiểm tra tuần 4 · Quyển 2 (Bài 23–25)',[23,24,25],25],
      ['q2-t5','Kiểm tra tuần 5 · Quyển 2 (Bài 25–27)',[25,26,27],25],
      ['q2-cuoi','Kiểm tra cuối khóa · Quyển 2 (Bài 16–30)',[16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],40]
    ];
    tests.forEach(([id,title,les,c])=>{ const q=buildQuiz(id,title,les,c,data); if(q) out[id]=q; });
    for(let n=16;n<=30;n++){
      const L=data.lessons[String(n)];
      const q=buildQuiz('luyen-'+n,'Luyện Bài '+n+(L?(' · '+L.title_vi):''),[n],20,data);
      if(q) out['luyen-'+n]=q;
    }
    return out;
  }
  w.HN_QUIZZES_Q2=buildAll();
})(window);
