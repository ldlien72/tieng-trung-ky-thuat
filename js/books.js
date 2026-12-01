/* Book selector: Quyển 1 (thượng, 30 ngày) / Quyển 2 (hạ, 45 ngày). Merges pinyin dicts. */
(function(w){
  const META={
    q1:{id:'q1', short:'Quyển 1', label:'Tập 1 · Quyển thượng', title_zh:'汉语教程 第一册 上', lessonsHint:'Bài 1–15', planDays:30, start:'2026-11-30', end:'2026-12-29', startVi:'30/11/2026', endVi:'29/12/2026'},
    q2:{id:'q2', short:'Quyển 2', label:'Tập 1 · Quyển hạ', title_zh:'汉语教程 第一册 下', lessonsHint:'Bài 16–30', planDays:45, start:'2026-12-30', end:'2027-02-12', startVi:'30/12/2026', endVi:'12/02/2027'}
  };
  if(!w.HN_DATA_Q1 && w.HN_DATA) w.HN_DATA_Q1=w.HN_DATA;

  function unionPy(){
    const a=w.HN_DATA_Q1||{}, b=w.HN_DATA_Q2||{};
    const charPy=Object.assign({}, a.charPy||{}, b.charPy||{});
    const wordPy=Object.assign({}, a.wordPy||{}, b.wordPy||{});
    return {charPy, wordPy};
  }
  function snapshot(id){
    const src=id==='q2'?(w.HN_DATA_Q2||{}):(w.HN_DATA_Q1||w.HN_DATA||{});
    const py=unionPy();
    /* shallow copy so callers can read; pinyin dicts are shared union */
    const out=Object.assign({}, src);
    out.charPy=py.charPy;
    out.wordPy=py.wordPy;
    out.bookId=id;
    out.bookMeta=META[id];
    return out;
  }
  function apply(id){
    if(id!=='q1'&&id!=='q2') id='q1';
    w.HN_DATA=snapshot(id);
    return w.HN_DATA;
  }
  function bookOfLesson(n){
    n=Number(n);
    if(n>=16) return 'q2';
    return 'q1';
  }
  /* Keep HN_DATA pointing at the stored book as soon as Q2 data is present. */
  function init(){
    let id='q1';
    try{ id=(w.HNStore&&HNStore.currentBook)?HNStore.currentBook():'q1'; }catch(e){}
    if(id==='q2' && !w.HN_DATA_Q2) id='q1';
    apply(id);
  }
  w.HNBooks={META, apply, snapshot, bookOfLesson, init, unionPy};
  init();
})(window);
