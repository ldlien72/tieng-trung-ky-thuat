/* Book selector: Quyển 1 (thượng, 30 ngày) / Quyển 2 (hạ, 45 ngày) / Quyển 3 (Boya Sơ cấp 1, 45 ngày) / Quyển 4 (Boya Sơ cấp 2, 45 ngày). Merges pinyin dicts. */
(function(w){
  const META={
    q1:{id:'q1', short:'Quyển 1', label:'Tập 1 · Quyển thượng', title_zh:'汉语教程 第一册 上', lessonsHint:'Bài 1–15', planDays:30, start:'2026-11-30', end:'2026-12-29', startVi:'30/11/2026', endVi:'29/12/2026'},
    q2:{id:'q2', short:'Quyển 2', label:'Tập 1 · Quyển hạ', title_zh:'汉语教程 第一册 下', lessonsHint:'Bài 16–30', planDays:45, start:'2026-12-30', end:'2027-02-12', startVi:'30/12/2026', endVi:'12/02/2027'},
    q3:{id:'q3', short:'Quyển 3', label:'Boya Sơ cấp 1', title_zh:'博雅汉语 初级起步篇 I', lessonsHint:'Boya 1–30', planDays:45, start:'2027-02-13', end:'2027-03-29', startVi:'13/02/2027', endVi:'29/03/2027'},
    q4:{id:'q4', short:'Quyển 4', label:'Boya Sơ cấp 2', title_zh:'博雅汉语 初级起步篇 II', lessonsHint:'Boya2 1–25', planDays:45, start:'2027-03-30', end:'2027-05-13', startVi:'30/03/2027', endVi:'13/05/2027'},
    q5:{id:'q5', short:'Quyển 5', label:'Giáo trình Hán ngữ 3', title_zh:'汉语教程 第二册上', lessonsHint:'HN3 1–10', planDays:45, start:'2027-05-14', end:'2027-06-27', startVi:'14/05/2027', endVi:'27/06/2027'},
    q6:{id:'q6', short:'Quyển 6', label:'Giáo trình Hán ngữ 4', title_zh:'汉语教程 第二册下', lessonsHint:'HN4 11–20', planDays:45, start:'2027-06-28', end:'2027-08-11', startVi:'28/06/2027', endVi:'11/08/2027'},
    q7:{id:'q7', short:'Quyển 7', label:'Giáo trình Hán ngữ 5', title_zh:'汉语教程 第三册上', lessonsHint:'HN5 1–13', planDays:45, start:'2027-08-12', end:'2027-09-25', startVi:'12/08/2027', endVi:'25/09/2027'}
  };
  if(!w.HN_DATA_Q1 && w.HN_DATA) w.HN_DATA_Q1=w.HN_DATA;

  function unionPy(){
    const a=w.HN_DATA_Q1||{}, b=w.HN_DATA_Q2||{}, c=w.HN_DATA_Q3||{}, d=w.HN_DATA_Q4||{}, e=w.HN_DATA_Q5||{}, f=w.HN_DATA_Q6||{}, g=w.HN_DATA_Q7||{};
    const charPy=Object.assign({}, g.charPy||{}, f.charPy||{}, e.charPy||{}, d.charPy||{}, c.charPy||{}, a.charPy||{}, b.charPy||{});
    const wordPy=Object.assign({}, g.wordPy||{}, f.wordPy||{}, e.wordPy||{}, d.wordPy||{}, c.wordPy||{}, a.wordPy||{}, b.wordPy||{});
    return {charPy, wordPy};
  }
  function snapshot(id){
    const src=id==='q2'?(w.HN_DATA_Q2||{}):(id==='q3'?(w.HN_DATA_Q3||{}):(id==='q4'?(w.HN_DATA_Q4||{}):(id==='q5'?(w.HN_DATA_Q5||{}):(id==='q6'?(w.HN_DATA_Q6||{}):(id==='q7'?(w.HN_DATA_Q7||{}):(w.HN_DATA_Q1||w.HN_DATA||{}))))));
    const py=unionPy();
    /* shallow copy so callers can read; pinyin dicts are shared union */
    const out=Object.assign({}, src);
    out.charPy=py.charPy;
    out.wordPy=py.wordPy;
    out.bookId=id;
    out.bookMeta=META[id];
    if(id==='q3' && w.HN_QUIZZES_Q3) out.quizzes=w.HN_QUIZZES_Q3;
    if(id==='q4' && w.HN_QUIZZES_Q4) out.quizzes=w.HN_QUIZZES_Q4;
    if(id==='q5' && w.HN_QUIZZES_Q5) out.quizzes=w.HN_QUIZZES_Q5;
    if(id==='q6' && w.HN_QUIZZES_Q6) out.quizzes=w.HN_QUIZZES_Q6;
    if(id==='q7' && w.HN_QUIZZES_Q7) out.quizzes=w.HN_QUIZZES_Q7;
    return out;
  }
  function apply(id){
    if(id!=='q1'&&id!=='q2'&&id!=='q3'&&id!=='q4'&&id!=='q5'&&id!=='q6'&&id!=='q7') id='q1';
    if(id==='q3' && !w.HN_DATA_Q3) id='q1';
    if(id==='q4' && !w.HN_DATA_Q4) id='q1';
    if(id==='q5' && !w.HN_DATA_Q5) id='q1';
    if(id==='q6' && !w.HN_DATA_Q6) id='q1';
    if(id==='q7' && !w.HN_DATA_Q7) id='q1';
    w.HN_DATA=snapshot(id);
    return w.HN_DATA;
  }
  function bookOfLesson(n){
    n=Number(n);
    /* Quyển 3 (Boya) đánh số lại từ Bài 1: khi đang ở Quyển 3 thì giữ nguyên quyển */
    let cur='q1';
    try{ cur=(w.HNStore&&HNStore.currentBook)?HNStore.currentBook():'q1'; }catch(e){}
    if(cur==='q3' && w.HN_DATA_Q3 && w.HN_DATA_Q3.lessons[String(n)]) return 'q3';
    if(cur==='q4' && w.HN_DATA_Q4 && w.HN_DATA_Q4.lessons[String(n)]) return 'q4';
    if(cur==='q5' && w.HN_DATA_Q5 && w.HN_DATA_Q5.lessons[String(n)]) return 'q5';
    if(cur==='q6' && w.HN_DATA_Q6 && w.HN_DATA_Q6.lessons[String(n)]) return 'q6';
    if(cur==='q7' && w.HN_DATA_Q7 && w.HN_DATA_Q7.lessons[String(n)]) return 'q7';
    if(n>=16) return 'q2';
    return 'q1';
  }
  /* Keep HN_DATA pointing at the stored book as soon as Q2 data is present. */
  function init(){
    let id='q1';
    try{ id=(w.HNStore&&HNStore.currentBook)?HNStore.currentBook():'q1'; }catch(e){}
    if(id==='q2' && !w.HN_DATA_Q2) id='q1';
    if(id==='q3' && !w.HN_DATA_Q3) id='q1';
    if(id==='q4' && !w.HN_DATA_Q4) id='q1';
    if(id==='q5' && !w.HN_DATA_Q5) id='q1';
    if(id==='q6' && !w.HN_DATA_Q6) id='q1';
    if(id==='q7' && !w.HN_DATA_Q7) id='q1';
    apply(id);
  }
  w.HNBooks={META, apply, snapshot, bookOfLesson, init, unionPy};
  init();
})(window);
