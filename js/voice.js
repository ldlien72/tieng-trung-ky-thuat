/* On-device VAD (noise-robust), mic session, and pitch/tone/prosody analysis */
(function(w){
  const DEFAULTS={
    sensitivity:'medium',
    silenceMs:2000,
    preSpeechMs:8000,
    maxMs:18000,
    calibMs:400,
    minSpeechMs:280,
    onsetMs:80
  };
  const SENS={
    low:    {mul:4.6, add:0.010, ratio:0.45, hang:3},
    medium: {mul:3.1, add:0.007, ratio:0.32, hang:2},
    high:   {mul:2.1, add:0.004, ratio:0.22, hang:2}
  };
  function clamp(n,a,b){ return Math.max(a, Math.min(b, n)); }
  function esc(s){ return (w.HNSpeech&&w.HNSpeech.esc)?w.HNSpeech.esc(s):String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }

  function getSettings(){
    let s={};
    try{ s=(w.HNStore.load().settings)||{}; }catch(e){}
    const sil=Number(s.micSilenceMs);
    return {
      sensitivity: (s.micSensitivity==='low'||s.micSensitivity==='high')?s.micSensitivity:'medium',
      silenceMs: isFinite(sil)?clamp(sil,1200,4000):DEFAULTS.silenceMs,
      preSpeechMs: DEFAULTS.preSpeechMs,
      maxMs: DEFAULTS.maxMs
    };
  }
  function setSettings(partial){
    try{
      const st=w.HNStore.load();
      st.settings=st.settings||{};
      if(partial.sensitivity) st.settings.micSensitivity=partial.sensitivity;
      if(partial.silenceMs!=null) st.settings.micSilenceMs=clamp(Number(partial.silenceMs),1200,4000);
      w.HNStore.save(st);
    }catch(e){}
  }

  /* ---------- DSP ---------- */
  function rms(buf, i0, i1){
    let s=0, n=0;
    const a=i0||0, b=i1==null?buf.length:i1;
    for(let i=a;i<b;i++){ const x=buf[i]; s+=x*x; n++; }
    return n?Math.sqrt(s/n):0;
  }
  function zcr(buf, i0, i1){
    let c=0; const a=i0||0, b=i1==null?buf.length:i1;
    for(let i=a+1;i<b;i++){ if((buf[i-1]>=0)!==(buf[i]>=0)) c++; }
    return (b-a)>1?c/(b-a-1):0;
  }
  /* YIN pitch (de Cheveigné & Kawahara). Returns f0 Hz or 0. */
  function yin(frame, sr, minF, maxF){
    minF=minF||70; maxF=maxF||500;
    const n=frame.length;
    const minT=Math.max(2, Math.floor(sr/maxF));
    const maxT=Math.min(Math.floor(sr/minF), Math.floor(n/2)-2);
    if(maxT<=minT+2) return {f0:0,conf:0};
    const d=new Float32Array(maxT+1);
    for(let tau=minT; tau<=maxT; tau++){
      let sum=0, lim=n-tau;
      for(let i=0;i<lim;i++){ const diff=frame[i]-frame[i+tau]; sum+=diff*diff; }
      d[tau]=sum;
    }
    let run=0;
    const cm=new Float32Array(maxT+1); cm[0]=1;
    for(let tau=1; tau<=maxT; tau++){
      run+=d[tau];
      cm[tau]=d[tau]*tau/(run||1);
    }
    const th=0.12;
    let best=-1, bestV=1;
    for(let tau=minT; tau<=maxT; tau++){
      if(cm[tau]<th){
        while(tau+1<=maxT && cm[tau+1]<cm[tau]) tau++;
        best=tau; bestV=cm[tau]; break;
      }
    }
    if(best<0){
      for(let tau=minT; tau<=maxT; tau++){ if(cm[tau]<bestV){ bestV=cm[tau]; best=tau; } }
      if(bestV>0.35) return {f0:0,conf:0};
    }
    /* parabolic interpolation */
    let tau=best;
    if(tau>minT && tau<maxT){
      const a=cm[tau-1], b=cm[tau], c=cm[tau+1];
      const den=2*(a-2*b+c);
      if(Math.abs(den)>1e-9) tau=tau+((a-c)/den);
    }
    const conf=clamp(1-bestV,0,1);
    return {f0:sr/tau, conf:conf};
  }

  function framePitch(pcm, sr, hop, win){
    hop=hop||Math.round(sr*0.010);
    win=win||Math.round(sr*0.045);
    const out=[];
    for(let i=0;i+win<=pcm.length;i+=hop){
      const slice=pcm.subarray?pcm.subarray(i,i+win):pcm.slice(i,i+win);
      const e=rms(slice);
      const p=(e>0.004)?yin(slice,sr):{f0:0,conf:0};
      out.push({t:i/sr, f0:p.f0, conf:p.conf, energy:e});
    }
    /* median-3 smooth to reduce octave jumps */
    for(let i=1;i<out.length-1;i++){
      const a=out[i-1].f0,b=out[i].f0,c=out[i+1].f0;
      if(a&&b&&c){
        const mid=[a,b,c].sort((x,y)=>x-y)[1];
        if(Math.abs(b-mid)/mid>0.18) out[i].f0=mid;
      }
    }
    return out;
  }

  function percentile(arr, p){
    if(!arr.length) return 0;
    const a=arr.slice().sort((x,y)=>x-y);
    const i=clamp(Math.floor((p/100)*(a.length-1)),0,a.length-1);
    return a[i];
  }
  function median(arr){ return percentile(arr,50); }

  /* ---------- tones & sandhi ---------- */
  function toneOfPy(py){
    if(w.HNSpeech&&w.HNSpeech.toneOf) return w.HNSpeech.toneOf(py);
    if(/[āēīōūǖ]/.test(py||'')) return 1;
    if(/[áéíóúǘ]/.test(py||'')) return 2;
    if(/[ǎěǐǒǔǚ]/.test(py||'')) return 3;
    if(/[àèìòùǜ]/.test(py||'')) return 4;
    return 0;
  }
  function expectedSyllables(zh){
    let list=[];
    if(w.HNSpeech&&w.HNSpeech.toPinyinList) list=w.HNSpeech.toPinyinList(zh||'');
    else list=[...(zh||'')].filter(ch=>ch>='\u4e00'&&ch<='\u9fff').map(ch=>({ch,py:''}));
    const items=list.map(x=>({ch:x.ch, py:x.py||'', tone:toneOfPy(x.py||'')}));
    return applySandhi(items);
  }
  function applySandhi(items){
    const out=items.map(x=>({ch:x.ch, py:x.py, tone:x.tone, surf:x.tone, sandhi:false}));
    for(let i=0;i<out.length-1;i++){
      if(out[i].tone===3 && out[i+1].tone===3){ out[i].surf=2; out[i].sandhi=true; }
    }
    for(let i=0;i<out.length-1;i++){
      const next=out[i+1].tone;
      if(out[i].ch==='不' && next===4){ out[i].surf=2; out[i].sandhi=true; }
      if(out[i].ch==='一' && next){
        out[i].surf = next===4?2:4;
        out[i].sandhi=true;
      }
    }
    return out;
  }
  const TONE_VI={1:'thanh 1 (ngang, cao đều)',2:'thanh 2 (lên)',3:'thanh 3 (hạ rồi nâng nhẹ)',4:'thanh 4 (xuống)',0:'thanh nhẹ'};
  const TONE_SHORT={1:'thanh 1',2:'thanh 2',3:'thanh 3',4:'thanh 4',0:'thanh nhẹ'};

  /* feat: start,end,mid,min,max,mean,slope,range,dur,energy — F0 already 0..1 in speaker range */
  function classifyTone(feat){
    if(!feat || feat.voicedFrac<0.25 || feat.nF0<3) return {tone:null, conf:0, scores:{}};
    const s={1:0,2:0,3:0,4:0,0:0};
    const slope=feat.slope, range=feat.range, mean=feat.mean, start=feat.start, end=feat.end, min=feat.min;
    const rise=end-start, fall=start-end;
    /* tone 1: high, flat */
    s[1]+= mean>0.55?2.2: mean>0.4?0.6:-0.4;
    s[1]+= range<0.18?2.4: range<0.28?1.0:-0.8;
    s[1]+= Math.abs(slope)<0.25?1.8: Math.abs(slope)<0.45?0.4:-1.0;
    /* tone 2: rising, often starts mid-low */
    s[2]+= rise>0.18?2.8: rise>0.10?1.4: rise>0.04?0.3:-1.2;
    s[2]+= slope>0.25?2.0: slope>0.10?0.8:-0.6;
    s[2]+= start<0.65?0.8: -0.3;
    s[2]+= end>0.55?0.8:0;
    /* tone 3: low, dip, may rise at end (end can still be below start) */
    const minPos=feat.minPos==null?0.5:feat.minPos;
    const dip=(min<start-0.08 && min<=end+0.02 && min<0.5);
    const valley=minPos>0.2 && minPos<0.8 && (min<start-0.12) && (end>min+0.08);
    const midLow=feat.mid<0.38 || min<0.32;
    s[3]+= mean<0.42?2.0: mean<0.52?0.6:-0.8;
    s[3]+= dip?2.8: midLow?1.0:-0.4;
    s[3]+= (end>min+0.08 && start>min+0.05)?1.2:0;
    s[3]+= feat.dur>0.14?0.4:0;
    if(valley){ s[3]+=2.6; s[4]-=1.8; s[2]-=0.4; }
    /* tone 4: high start, falling */
    s[4]+= fall>0.18?2.8: fall>0.10?1.4: fall>0.04?0.3:-1.2;
    s[4]+= slope<-0.25?2.0: slope<-0.10?0.8:-0.6;
    s[4]+= start>0.5?0.9: -0.2;
    s[4]+= end<0.5?0.6:0;
    /* neutral: short, weaker, mid, small range */
    s[0]+= feat.dur<0.11?2.6: feat.dur<0.16?0.8:-1.0;
    s[0]+= feat.energy<0.55?1.2: -0.3;
    s[0]+= range<0.22?0.8:0;
    let best=1, bestV=s[1];
    [2,3,4,0].forEach(k=>{ if(s[k]>bestV){ bestV=s[k]; best=k; } });
    const rest=Object.keys(s).filter(k=>+k!==best).map(k=>s[k]);
    const second=Math.max.apply(null, rest);
    const conf=clamp((bestV-second)/6+0.45, 0.15, 0.98);
    if(bestV<0.8) return {tone:null, conf:0.1, scores:s};
    return {tone:best, conf:conf, scores:s};
  }

  function contourFeatures(frames, t0, t1){
    const inr=frames.filter(f=>f.t>=t0 && f.t<t1);
    const voiced=inr.filter(f=>f.f0>0 && f.conf>0.25);
    const dur=Math.max(0.01, t1-t0);
    const eAvg=inr.length?inr.reduce((a,b)=>a+b.energy,0)/inr.length:0;
    if(voiced.length<2){
      return {start:0.5,end:0.5,mid:0.5,min:0.5,max:0.5,mean:0.5,slope:0,range:0,dur:dur,energy:eAvg,nF0:voiced.length,voicedFrac:inr.length?voiced.length/inr.length:0, minPos:0.5, raw:voiced};
    }
    const ys=voiced.map(f=>f.f0);
    /* will be replaced by speaker-normalized values by caller */
    const xs=voiced.map(f=>f.t);
    const start=ys[0], end=ys[ys.length-1], mid=ys[Math.floor(ys.length/2)];
    const mn=Math.min.apply(null,ys), mx=Math.max.apply(null,ys);
    let mi=0; for(let i=1;i<ys.length;i++) if(ys[i]<ys[mi]) mi=i;
    const minPos=(xs[mi]-xs[0])/(xs[xs.length-1]-xs[0]||1);
    const mean=ys.reduce((a,b)=>a+b,0)/ys.length;
    const dt=xs[xs.length-1]-xs[0]||0.01;
    const slope=(end-start)/dt;
    return {start,end,mid,min:mn,max:mx,mean,slope,range:mx-mn,dur,energy:eAvg,nF0:voiced.length,voicedFrac:voiced.length/inr.length, minPos, raw:voiced};
  }

  function speakerRange(frames){
    const f0s=frames.filter(f=>f.f0>0 && f.conf>0.25).map(f=>f.f0);
    if(f0s.length<4) return {lo:80, hi:300, ok:false};
    const lo=percentile(f0s,10), hi=percentile(f0s,90);
    if(hi-lo<20) return {lo:lo-30, hi:hi+30, ok:true};
    return {lo:lo, hi:hi, ok:true};
  }
  function normF0(f0, range){
    if(!f0) return null;
    const span=Math.max(20, range.hi-range.lo);
    return clamp((f0-range.lo)/span, 0, 1);
  }
  function normalizeFeat(feat, range){
    const n=Object.assign({}, feat);
    ['start','end','mid','min','max','mean'].forEach(k=>{ n[k]=feat[k]?normF0(feat[k], range):0.5; });
    n.minPos=feat.minPos;
    const span=Math.max(20, range.hi-range.lo);
    n.range=clamp(feat.range/span,0,1);
    n.slope=feat.slope/(span||1); /* per second, normalized */
    return n;
  }

  /* Split voiced energy into N syllable windows */
  function segmentSyllables(frames, n, tStart, tEnd){
    const tot0=tStart!=null?tStart:(frames[0]?frames[0].t:0);
    const tot1=tEnd!=null?tEnd:(frames.length?frames[frames.length-1].t+0.01:1);
    if(n<=0) return [];
    const e=frames.map(f=>f.energy);
    const sm=[];
    for(let i=0;i<e.length;i++){
      let s=0,c=0;
      for(let k=-2;k<=2;k++){ if(e[i+k]!=null){ s+=e[i+k]; c++; } }
      sm[i]=s/(c||1);
    }
    const thr=percentile(sm, 40)*0.9 + percentile(sm, 80)*0.15;
    /* regions above threshold */
    const regions=[];
    let cur=null;
    for(let i=0;i<frames.length;i++){
      if(sm[i]>=thr){
        if(!cur) cur={i0:i,i1:i};
        cur.i1=i;
      }else if(cur){ regions.push(cur); cur=null; }
    }
    if(cur) regions.push(cur);
    function boundsOf(regs){
      return regs.map(r=>({t0:frames[r.i0].t, t1:frames[r.i1].t+0.01, i0:r.i0, i1:r.i1}));
    }
    let regs=regions.slice();
    /* merge tiny gaps if too many */
    function gap(a,b){ return frames[b.i0].t-frames[a.i1].t; }
    while(regs.length>n && regs.length>1){
      let bi=0, bg=1e9;
      for(let i=0;i<regs.length-1;i++){ const g=gap(regs[i],regs[i+1]); if(g<bg){ bg=g; bi=i; } }
      regs[bi]={i0:regs[bi].i0, i1:regs[bi+1].i1};
      regs.splice(bi+1,1);
    }
    /* split longest if too few */
    while(regs.length<n && regs.length>0){
      let bi=0, bd=-1;
      for(let i=0;i<regs.length;i++){
        const d=frames[regs[i].i1].t-frames[regs[i].i0].t;
        if(d>bd){ bd=d; bi=i; }
      }
      const r=regs[bi];
      if(r.i1-r.i0<4) break;
      /* split at weakest interior energy */
      let wi=r.i0+1, wv=sm[wi];
      for(let i=r.i0+1;i<r.i1;i++){ if(sm[i]<wv){ wv=sm[i]; wi=i; } }
      if(wi<=r.i0+1 || wi>=r.i1-1) wi=Math.floor((r.i0+r.i1)/2);
      regs.splice(bi,1,{i0:r.i0,i1:wi},{i0:Math.min(wi+1,r.i1),i1:r.i1});
    }
    if(!regs.length){
      /* even split of the whole span */
      const out=[];
      for(let i=0;i<n;i++){
        out.push({t0:tot0+(tot1-tot0)*i/n, t1:tot0+(tot1-tot0)*(i+1)/n});
      }
      return out;
    }
    const b=boundsOf(regs);
    /* if still fewer, even-split remainder conceptually by stretching to n via even time among existing */
    if(b.length<n){
      const out=[];
      const span=b[b.length-1].t1-b[0].t0;
      for(let i=0;i<n;i++) out.push({t0:b[0].t0+span*i/n, t1:b[0].t0+span*(i+1)/n});
      return out;
    }
    return b;
  }

  function syntheticReference(syllables, segs, range){
    /* canonical F0 shape per tone, in speaker Hz */
    const pts=[];
    const mid=(range.lo+range.hi)/2, span=Math.max(20, range.hi-range.lo);
    function hz(n){ return range.lo+n*span; }
    const shapes={
      1:[ [0,0.82],[1,0.80] ],
      2:[ [0,0.32],[0.5,0.55],[1,0.86] ],
      3:[ [0,0.42],[0.45,0.16],[1,0.52] ],
      4:[ [0,0.90],[1,0.22] ],
      0:[ [0,0.48],[1,0.40] ]
    };
    segs.forEach((seg,i)=>{
      const tone=(syllables[i]&&syllables[i].surf!=null)?syllables[i].surf:1;
      const sh=shapes[tone]||shapes[1];
      sh.forEach(([x,y])=>{
        pts.push({t:seg.t0+x*Math.max(0.02,seg.t1-seg.t0), f0:hz(y), norm:y});
      });
    });
    return pts;
  }

  function isQuestion(zh){
    if(!zh) return false;
    return /[吗嗎呢？?]/.test(zh) || /吗\s*$/.test(zh);
  }

  function f0PairsToPts(arr){
    const pts=[];
    if(!arr||!arr.length) return pts;
    for(let i=0;i+1<arr.length;i+=2){
      const ms=Number(arr[i]), hz=Number(arr[i+1]);
      if(isFinite(hz)&&hz>0) pts.push({t:(isFinite(ms)?ms:0)/1000, f0:hz});
    }
    return pts;
  }
  function rangeOfHz(vals){
    const hz=(vals||[]).filter(x=>x>0).slice().sort((a,b)=>a-b);
    if(hz.length<3) return {lo:80,hi:300,ok:false};
    const lo=hz[Math.floor(hz.length*0.12)]||hz[0];
    const hi=hz[Math.min(hz.length-1, Math.floor(hz.length*0.90))]||hz[hz.length-1];
    return {lo:lo, hi:Math.max(lo+20, hi), ok:true};
  }
  function nativeRefPoints(meta){
    const pts=f0PairsToPts(meta&&meta.f0);
    const rg=rangeOfHz(pts.map(p=>p.f0));
    const span=Math.max(20, rg.hi-rg.lo);
    pts.forEach(p=>{ p.norm=clamp((p.f0-rg.lo)/span, 0, 1); });
    return {pts, range:rg};
  }
  function resampleSeries(pts, n){
    if(!pts||!pts.length) return [];
    const t0=pts[0].t, t1=pts[pts.length-1].t, span=Math.max(0.04, t1-t0);
    const out=[];
    for(let i=0;i<n;i++){
      const t=t0+span*(n<=1?0:i/(n-1));
      let j=0;
      while(j<pts.length-1 && pts[j+1].t<t) j++;
      const a=pts[j], b=pts[Math.min(j+1, pts.length-1)];
      const den=Math.max(1e-6, b.t-a.t);
      const u=clamp((t-a.t)/den, 0, 1);
      const na=a.norm!=null?a.norm:0.5, nb=b.norm!=null?b.norm:0.5;
      out.push(na+(nb-na)*u);
    }
    return out;
  }
  function dtwDist(a, b){
    const n=a.length, m=b.length;
    if(!n||!m) return 1;
    const INF=1e9;
    let prev=new Float64Array(m+1); prev.fill(INF); prev[0]=0;
    for(let i=1;i<=n;i++){
      const cur=new Float64Array(m+1); cur[0]=INF;
      const ai=a[i-1];
      for(let j=1;j<=m;j++){
        const cost=Math.abs(ai-b[j-1]);
        cur[j]=cost+Math.min(prev[j], cur[j-1], prev[j-1]);
      }
      prev=cur;
    }
    return prev[m]/(n+m);
  }
  function refCharDurs(meta){
    const words=(meta&&meta.w)||[];
    const chars=[];
    words.forEach(w=>{
      const cs=[...String(w.text||'')].filter(c=>/[\u4e00-\u9fff]/.test(c));
      const n=Math.max(1, cs.length);
      const dur=(w.dur||0)/n;
      if(cs.length) cs.forEach(c=>chars.push({ch:c, dur:dur}));
      else chars.push({ch:'', dur:w.dur||0});
    });
    const tot=chars.reduce((a,x)=>a+x.dur,0)||1;
    chars.forEach(c=>{ c.frac=c.dur/tot; });
    return chars;
  }
  function endTrendOf(pts){
    if(!pts||pts.length<3) return 0;
    const t0=pts[0].t, t1=pts[pts.length-1].t, cut=t0+(t1-t0)*0.7;
    const last=pts.filter(p=>p.t>=cut && p.norm!=null);
    if(last.length<3) return 0;
    return last[last.length-1].norm-last[0].norm;
  }

  function analyzePcm(pcm, sr, targetZh, recognizedZh, opts){

    opts=opts||{};
    const frames=framePitch(pcm, sr);
    const range=speakerRange(frames);
    const energySeries=frames.map(f=>f.energy);
    const eMax=Math.max.apply(null, energySeries.concat([0.01]));
    const voicedFrames=frames.filter(f=>f.f0>0);
    const tFirst=voicedFrames.length?voicedFrames[0].t:0;
    const tLast=voicedFrames.length?voicedFrames[voicedFrames.length-1].t:(frames.length?frames[frames.length-1].t:0.1);
    const sylsExp=expectedSyllables(targetZh||'');
    const n=Math.max(1, sylsExp.length);
    const segs=segmentSyllables(frames, n, tFirst, tLast);
    const recSyls=opts.recSyls||null;

    const sylOut=sylsExp.map((ex,i)=>{
      const seg=segs[i]||{t0:tFirst+(tLast-tFirst)*i/n, t1:tFirst+(tLast-tFirst)*(i+1)/n};
      const raw=contourFeatures(frames, seg.t0, seg.t1);
      raw.energy=eMax?raw.energy/eMax:0;
      const feat=normalizeFeat(raw, range);
      feat.dur=raw.dur; feat.energy=raw.energy; feat.nF0=raw.nF0; feat.voicedFrac=raw.voicedFrac;
      const cls=classifyTone(feat);
      const expect=ex.surf;
      let toneOk=false, toneBand='red', toneScore=0;
      if(cls.tone==null){ toneBand='yellow'; toneScore=40; }
      else if(cls.tone===expect){ toneOk=true; toneBand='green'; toneScore=Math.round(70+cls.conf*30); }
      else if((expect===3 && cls.tone===2) && ex.sandhi){ toneOk=true; toneBand='green'; toneScore=80; }
      else if((expect===0 && (cls.tone===0||feat.dur<0.14))){ toneOk=true; toneBand='green'; toneScore=85; }
      else if((expect===3 && cls.tone===0) || (expect===0 && cls.tone===3)){ toneBand='yellow'; toneScore=55; }
      else { toneBand='red'; toneScore=Math.round(25+cls.conf*15); }
      return {
        ch:ex.ch, py:ex.py, expect:expect, lexTone:ex.tone, sandhi:ex.sandhi,
        got:cls.tone, conf:cls.conf, feat:feat, seg:seg,
        toneOk, toneBand, toneScore
      };
    });

    /* pronunciation already computed outside; here tone / prosody */
    const toneAvg=sylOut.length?Math.round(sylOut.reduce((a,b)=>a+b.toneScore,0)/sylOut.length):0;

    /* stress / rhythm */
    const durs=sylOut.map(s=>s.feat.dur);
    const enes=sylOut.map(s=>s.feat.energy);
    const medD=median(durs)||0.18, medE=median(enes)||0.5;
    const rhythmTips=[];
    let rhythmScore=80;
    sylOut.forEach(s=>{
      if(s.expect===0){
        if(s.feat.dur>medD*1.35 || s.feat.energy>medE*1.4){
          rhythmScore-=12;
          rhythmTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> là thanh nhẹ — hãy đọc ngắn và nhẹ hơn (như phần “sinh” trong 学生).');
        }
      }else{
        if(s.feat.dur<medD*0.45 && s.expect!==0){
          rhythmScore-=8;
          rhythmTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> hơi ngắn, hãy giữ đủ thời gian cho '+TONE_SHORT[s.expect]+'.');
        }
      }
    });
    rhythmScore=clamp(rhythmScore, 20, 100);

    /* rate & pauses & fluency */
    const durSpeech=Math.max(0.05, tLast-tFirst);
    const rate=n/durSpeech; /* syl/s */
    let fluency=80, intonation=78;
    const flowTips=[];
    if(rate>6.2){ fluency-=18; flowTips.push('Nói hơi nhanh ('+rate.toFixed(1)+' chữ/giây). Hãy chậm lại một chút, đọc rõ từng thanh.'); }
    else if(rate>5.4){ fluency-=8; flowTips.push('Hơi nhanh. Thử chậm lại để thanh điệu rõ hơn.'); }
    else if(rate<2.0 && n>=3){ fluency-=12; flowTips.push('Nói hơi chậm. Khi đã đúng thanh, có thể đọc liền mạch hơn.'); }
    else { fluency+=4; }

    /* pauses: gaps between syllables */
    for(let i=0;i<segs.length-1;i++){
      const gap=segs[i+1].t0-segs[i].t1;
      if(gap>0.38){
        fluency-=10;
        const a=sylOut[i]&&sylOut[i].ch, b=sylOut[i+1]&&sylOut[i+1].ch;
        flowTips.push('Có ngắt hơi sau chữ <span class="zh">'+esc(a||'')+'</span>'+(b?(' trước <span class="zh">'+esc(b)+'</span>'):'')+'. Hãy nối mạch hơn, trừ khi hết cụm.');
      }
    }
    fluency=clamp(fluency,20,100);

    /* sentence intonation: last 20–30% trend */
    const lastFrames=voicedFrames.filter(f=>f.t>=tFirst+(tLast-tFirst)*0.7);
    let endTrend=0;
    if(lastFrames.length>=3){
      const a=normF0(lastFrames[0].f0, range)||0.5;
      const b=normF0(lastFrames[lastFrames.length-1].f0, range)||0.5;
      endTrend=b-a;
    }
    const q=isQuestion(targetZh||'');
    const lastCh=sylOut[sylOut.length-1];
    if(q){
      if(endTrend>=-0.05){ intonation=88; }
      else { intonation=58; flowTips.push('Câu hỏi (có 吗/呢 hoặc “?”) nên kết nhẹ, hơi lên hoặc giữ mức — tránh hạ giọng mạnh ở cuối.'); }
      if(lastCh && (lastCh.ch==='吗'||lastCh.ch==='呢'||lastCh.ch==='吧')){
        if(lastCh.feat && lastCh.feat.energy>medE*1.3){
          intonation-=8;
          flowTips.push('Trợ từ cuối câu <span class="zh">'+esc(lastCh.ch)+'</span> nên nhẹ và hơi lên, không nhấn mạnh.');
        }
      }
    }else if(sylOut.length>=2){
      if(endTrend>0.25 && lastCh && lastCh.expect!==2 && lastCh.expect!==3){
        intonation=65;
        flowTips.push('Câu trần thuật thường hạ nhẹ ở cuối. Bạn đang lên giọng như câu hỏi.');
      }else intonation=86;
    }
    intonation=clamp(intonation,20,100);

    const toneTips=[];
    sylOut.forEach(s=>{
      if(s.toneOk || s.got==null) return;
      const want=TONE_SHORT[s.expect], got=TONE_SHORT[s.got];
      let how='';
      if(s.expect===3 && s.got===4) how='Hãy hạ giọng xuống rồi nâng nhẹ ở cuối, đừng đổ giọng xuống luôn.';
      else if(s.expect===3 && s.got===2) how='Thanh 3 bắt đầu thấp hơn thanh 2: hạ xuống đã, rồi mới nâng.';
      else if(s.expect===2 && s.got===1) how='Hãy bắt đầu thấp hơn rồi trượt giọng lên.';
      else if(s.expect===2 && s.got===4) how='Thanh 2 đi lên, không phải đi xuống.';
      else if(s.expect===4 && (s.got===1||s.got===2)) how='Bắt đầu hơi cao rồi đổ giọng xuống dứt khoát.';
      else if(s.expect===1) how='Giữ giọng cao và đều, đừng trượt lên hay xuống.';
      else if(s.expect===0) how='Đọc ngắn, nhẹ, không nhấn.';
      else how='Nghe mẫu rồi bắt chước đường thanh.';
      if(s.sandhi && s.expect!==s.lexTone) how+=' (Biến thanh: '+esc(s.ch)+' gốc '+TONE_SHORT[s.lexTone]+' → đọc '+want+' trong cụm này.)';
      toneTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> cần '+want+' nhưng bạn đọc giống '+got+'. '+how);
    });

    const tips=[].concat(toneTips.slice(0,4), rhythmTips.slice(0,2), flowTips.slice(0,3));
    if(!range.ok) tips.unshift('Đường thanh (F0) hơi yếu — hãy nói gần mic hơn, rõ từng chữ, để máy ước lượng thanh điệu tốt hơn.');

    const scores={
      phatam: typeof opts.pronScore==='number'?opts.pronScore:null,
      thanhdieu: toneAvg,
      trongam: rhythmScore,
      ngudieu: intonation,
      luotat: fluency
    };
    const parts=[];
    if(scores.phatam!=null) parts.push([scores.phatam,0.34]);
    parts.push([scores.thanhdieu,0.30]);
    parts.push([scores.trongam,0.12]);
    parts.push([scores.ngudieu,0.10]);
    parts.push([scores.luotat,0.14]);
    const wsum=parts.reduce((a,b)=>a+b[1],0);
    const overall=Math.round(parts.reduce((a,b)=>a+b[0]*b[1],0)/wsum);

    const userPts=frames.filter(f=>f.f0>0).map(f=>({t:f.t, f0:f.f0, norm:normF0(f.f0,range)}));
    let refPts=syntheticReference(sylsExp, segs, range);
    let refIsNative=false;
    let nativeVoice='';
    let nativeScore=null;
    const refMeta=opts.refMeta||null;
    if(refMeta && ((refMeta.f0&&refMeta.f0.length>=4) || (refMeta.w&&refMeta.w.length))){
      const native=nativeRefPoints(refMeta);
      if(native.pts.length>=3){
        refPts=native.pts;
        refIsNative=true;
        nativeVoice=refMeta.v||'';
        const N=40;
        const uSeries=resampleSeries(userPts, N);
        const rSeries=resampleSeries(refPts, N);
        const dist=dtwDist(uSeries, rSeries);
        nativeScore=clamp(Math.round(100-dist*220), 8, 99);
        const contourTips=[];
        /* contour mismatches → tips (by relative time buckets = syllables) */
        if(uSeries.length && rSeries.length && sylOut.length){
          const bucket=Math.max(1, Math.floor(N/sylOut.length));
          sylOut.forEach((s,i)=>{
            const a=i*bucket, b=Math.min(N, (i+1)*bucket);
            if(b<=a) return;
            let du=0, dr=0, c=0;
            for(let k=a;k<b;k++){ du+=uSeries[k]; dr+=rSeries[k]; c++; }
            if(!c) return;
            const diff=(du-dr)/c;
            if(Math.abs(diff)<0.14){
              s.toneOk=true;
              if(s.toneBand==='red') s.toneBand='yellow';
              if(s.toneScore<85){ s.toneScore=Math.max(s.toneScore, 86); s.toneBand='green'; }
            }else if(diff>0.22){
              contourTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> đang cao hơn giọng mẫu — hãy hạ thấp một chút.');
            }else if(diff<-0.22){
              contourTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> đang thấp hơn giọng mẫu — hãy nâng giọng gần hơn người bản ngữ.');
            }
          });
          const toneAvg2=sylOut.length?Math.round(sylOut.reduce((a,b)=>a+b.toneScore,0)/sylOut.length):toneAvg;
          scores.thanhdieu=toneAvg2;
        }
        /* duration / rhythm vs native words */
        const refChars=refCharDurs(refMeta);
        const userTot=sylOut.reduce((a,s)=>a+(s.feat.dur||0),0)||durSpeech||1;
        if(refChars.length && sylOut.length){
          let rhythmAdj=0;
          sylOut.forEach((s,i)=>{
            const rc=refChars[i];
            if(!rc) return;
            const uf=(s.feat.dur||0)/userTot;
            if(s.expect===0 && uf>rc.frac*1.6){
              rhythmAdj+=10;
              rhythmTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> trong giọng mẫu rất ngắn (thanh nhẹ / không nhấn) — bạn đang kéo dài.');
            }else if(uf>rc.frac*1.85 && rc.frac>0){
              rhythmAdj+=6;
              rhythmTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> dài hơn giọng mẫu. Hãy khớp nhịp từng âm.');
            }else if(uf<rc.frac*0.45 && s.expect!==0 && rc.frac>0.08){
              rhythmAdj+=6;
              rhythmTips.push('Chữ <span class="zh">'+esc(s.ch)+'</span> ngắn hơn giọng mẫu — giữ đủ thời gian cho '+TONE_SHORT[s.expect]+'.');
            }
          });
          if(rhythmAdj){
            rhythmScore=clamp(rhythmScore-rhythmAdj, 20, 100);
            scores.trongam=rhythmScore;
          }
        }
        const refDur=Number(refMeta.dur)||0;
        if(refDur>0.2 && n>=2){
          const ratio=durSpeech/refDur;
          if(ratio>1.55){ flowTips.push('Cả câu chậm hơn giọng mẫu khoảng '+Math.round((ratio-1)*100)+'%. Khi thanh đã đúng, hãy đọc liền mạch hơn.'); fluency=clamp(fluency-8,20,100); }
          else if(ratio<0.62){ flowTips.push('Cả câu nhanh hơn giọng mẫu khoảng '+Math.round((1-ratio)*100)+'%. Hãy chậm lại để khớp nhịp người bản ngữ.'); fluency=clamp(fluency-10,20,100); }
          scores.luotat=fluency;
        }
        /* final intonation vs native */
        const uEnd=endTrendOf(userPts), rEnd=endTrendOf(refPts);
        if(Math.abs(uEnd-rEnd)>0.22){
          if(rEnd< -0.08 && uEnd>0.08){
            intonation=clamp(intonation-16,20,100);
            flowTips.push('Giọng mẫu hạ nhẹ ở cuối câu, bạn đang lên giọng. Hãy kết nhẹ hơn.');
          }else if(rEnd>0.08 && uEnd< -0.12){
            intonation=clamp(intonation-14,20,100);
            flowTips.push('Giọng mẫu hơi lên ở cuối (thường gặp câu hỏi), bạn đang hạ giọng.');
          }else {
            intonation=clamp(intonation-8,20,100);
            flowTips.push('Ngữ điệu cuối câu khác giọng mẫu. Nghe lại và bắt chước hướng đi của đường thanh cuối.');
          }
          scores.ngudieu=intonation;
        }else if(nativeScore>=80){
          intonation=clamp(intonation+4,20,100);
          scores.ngudieu=intonation;
        }
        scores.banngu=nativeScore;
        /* recompute overall with native-likeness */
        const parts2=[];
        if(scores.phatam!=null) parts2.push([scores.phatam,0.28]);
        parts2.push([scores.thanhdieu,0.24]);
        parts2.push([scores.trongam,0.12]);
        parts2.push([scores.ngudieu,0.10]);
        parts2.push([scores.luotat,0.10]);
        parts2.push([scores.banngu,0.16]);
        const w2=parts2.reduce((a,b)=>a+b[1],0);
        /* overwrite overall declared below via return */
        const nativeOverall=Math.round(parts2.reduce((a,b)=>a+b[0]*b[1],0)/w2);
        /* stitch tips: keep tone + new rhythm/flow, cap */
        const more=[].concat(toneTips.slice(0,3), contourTips.slice(0,3), rhythmTips.slice(0,2), flowTips.slice(0,3));
        if(nativeScore>=88 && !more.length) more.push('Đường thanh và nhịp khá gần giọng mẫu bản ngữ. Giữ đều như vậy.');
        else if(nativeScore<60) more.unshift('So với giọng mẫu, độ giống người bản ngữ còn thấp — nghe mẫu chậm 0,6× rồi nói theo (shadowing).');
        tips.length=0;
        if(!range.ok) tips.push('Đường thanh (F0) hơi yếu — hãy nói gần mic hơn, rõ từng chữ, để máy ước lượng thanh điệu tốt hơn.');
        more.forEach(x=>tips.push(x));
        /* replace overall */
        scores._nativeOverall=nativeOverall;
      }
    }

    const finalOverall=(scores._nativeOverall!=null)?scores._nativeOverall:overall;

    return {
      scores, overall:finalOverall, tips, syls:sylOut, segs, range, frames, userPts, refPts,
      rate, question:q, duration:durSpeech, target:targetZh, recognized:recognizedZh||'',
      refIsNative, nativeVoice, nativeScore,
      disclaimer: refIsNative
        ? 'So sánh với giọng mẫu neural (Microsoft Xiaoxiao/Yunxi). Đường thanh đã chuẩn hóa theo nửa cung để nam/nữ dùng chung. Đây là ước lượng trên máy, không thay được giáo viên.'
        : 'Phân tích thanh điệu, trọng âm và ngữ điệu là ước lượng ngay trên máy (không gửi máy chủ), không thay được giáo viên.'
    };
  }

  function normTimeList(list){
    if(!list||!list.length) return [];
    const t0=list[0].t, t1=list[list.length-1].t, span=Math.max(0.04, t1-t0);
    return list.map(p=>Object.assign({}, p, {t:(p.t-t0)/span}));
  }
  function pitchChartSVG(analysis, width, height){
    const W=width||300, H=height||118, padL=28, padR=8, padT=10, padB=22;
    let pts=analysis.userPts||[], ref=analysis.refPts||[], segs=analysis.segs||[];
    if(!pts.length && !ref.length) return '<p class="muted">Không vẽ được đường thanh — chưa bắt được F0.</p>';
    /* overlay in normalized time so user vs native align despite different duration / pitch range */
    if(pts.length && ref.length){
      const u0=pts[0].t, u1=pts[pts.length-1].t, us=Math.max(0.04,u1-u0);
      segs=segs.map(sg=>({t0:(sg.t0-u0)/us, t1:(sg.t1-u0)/us}));
      pts=normTimeList(pts);
      ref=normTimeList(ref);
    }
    const t0=Math.min.apply(null, (pts.length?pts:[ref[0]]).map(p=>p.t).concat(ref.map(p=>p.t)));
    const t1=Math.max.apply(null, (pts.length?pts:[ref[0]]).map(p=>p.t).concat(ref.map(p=>p.t)));
    const span=Math.max(0.05, t1-t0);
    const x=t=>padL+(t-t0)/span*(W-padL-padR);
    const y=n=>padT+(1-(n==null?0.5:n))*(H-padT-padB);
    function path(list, key){
      let d='', first=true;
      list.forEach(p=>{
        const nv=p.norm!=null?p.norm:null;
        if(nv==null) return;
        d+=(first?'M':'L')+x(p.t).toFixed(1)+' '+y(nv).toFixed(1)+' ';
        first=false;
      });
      return d;
    }
    const ticks=[0,0.5,1].map(v=>{
      const yy=y(v);
      return '<line x1="'+padL+'" y1="'+yy+'" x2="'+(W-padR)+'" y2="'+yy+'" stroke="currentColor" opacity=".12"/>'+
        '<text x="4" y="'+(yy+3)+'" font-size="9" fill="currentColor" opacity=".55">'+(v===1?'cao':v===0?'thấp':'')+'</text>';
    }).join('');
    const sylMarks=segs.map((sg,i)=>{
      const cx=((x(sg.t0)+x(sg.t1))/2);
      const ch=(analysis.syls[i]&&analysis.syls[i].ch)||'';
      return '<line x1="'+x(sg.t0).toFixed(1)+'" y1="'+padT+'" x2="'+x(sg.t0).toFixed(1)+'" y2="'+(H-padB)+'" stroke="currentColor" opacity=".12"/>'+
        '<text x="'+cx.toFixed(1)+'" y="'+(H-6)+'" font-size="11" text-anchor="middle" fill="currentColor">'+esc(ch)+'</text>';
    }).join('');
    return '<svg class="pitch-svg" viewBox="0 0 '+W+' '+H+'" width="100%" height="'+H+'" role="img" aria-label="Đường thanh F0">'+
      ticks+sylMarks+
      (ref.length?'<path d="'+path(ref)+'" fill="none" stroke="var(--violet)" stroke-width="1.6" stroke-dasharray="4 3" opacity=".85"/>':'')+
      (pts.length?'<path d="'+path(pts)+'" fill="none" stroke="var(--teal)" stroke-width="2.2"/>':'')+
      '</svg>'+
      '<p class="legend pitch-leg"><span><i style="background:var(--teal)"></i>Giọng bạn</span><span><i style="background:var(--violet);opacity:.7"></i>'+(analysis.refIsNative?('Giọng mẫu bản ngữ'+((/Yunxi|male/i.test(analysis.nativeVoice||''))?' (nam)':(/Xiaoxiao|female/i.test(analysis.nativeVoice||''))?' (nữ)':'')):('Hình mẫu (theo thanh cần đọc)'))+'</span></p>';
  }

  function renderPanel(analysis, opts){
    opts=opts||{};
    if(!analysis) return '';
    if(opts.light){
      const tips=(analysis.tips||[]).slice(0,2).map(t=>'<li>'+t+'</li>').join('');
      return '<div class="voice-light"><div class="stat-row">'+
        '<span>Thanh điệu <strong>'+analysis.scores.thanhdieu+'%</strong></span>'+
        '<span>Nhịp <strong>'+analysis.scores.trongam+'%</strong></span>'+
        '<span>Ngữ điệu <strong>'+analysis.scores.ngudieu+'%</strong></span></div>'+
        (tips?'<ul class="tips">'+tips+'</ul>':'')+'</div>';
    }
    const sc=analysis.scores;
    const rows=[
      ['Phát âm', sc.phatam],
      ['Thanh điệu', sc.thanhdieu],
      ['Trọng âm / nhịp', sc.trongam],
      ['Ngữ điệu', sc.ngudieu],
      ['Lưu loát', sc.luotat],
      ['Giống bản ngữ', sc.banngu]
    ].filter(r=>r[1]!=null).map(r=>{
      const band=r[1]>=85?'green':r[1]>=60?'yellow':'red';
      return '<div class="skill-row"><span>'+esc(r[0])+'</span><div class="bar"><span style="width:'+r[1]+'%"></span></div><strong class="'+band+'">'+r[1]+'%</strong></div>';
    }).join('');
    const chips=(analysis.syls||[]).map(s=>
      '<span class="syl '+s.toneBand+'" title="'+esc((s.expect!=null?TONE_SHORT[s.expect]:'')+' → '+(s.got==null?'?':TONE_SHORT[s.got]))+'">'+
      '<b class="zh">'+esc(s.ch)+'</b><small>'+esc(s.py||'')+' · '+(s.got==null?'?':'T'+s.got)+'</small></span>'
    ).join('');
    const tips=(analysis.tips||[]).slice(0,6).map(t=>'<li>'+t+'</li>').join('');
    return '<div class="voice-panel">'+
      '<h3>'+(analysis.refIsNative?'So với giọng mẫu bản ngữ':'Phân tích thanh điệu &amp; ngữ điệu')+'</h3>'+
      '<p class="muted">'+esc(analysis.disclaimer)+'</p>'+
      rows+
      '<p class="muted" style="margin-top:8px">Màu chữ bên dưới theo <strong>thanh điệu ước lượng</strong> (so với thanh cần đọc, đã tính biến thanh 3+3, 不, 一):</p>'+
      '<div class="syl-row">'+chips+'</div>'+
      pitchChartSVG(analysis)+
      (tips?'<ul class="tips">'+tips+'</ul>':'<p class="ok-msg">Thanh điệu và nhịp khá ổn.</p>')+
      '</div>';
  }

  /* ---------- VAD (offline or live frames) ---------- */
  function createVad(cfg){
    cfg=Object.assign({}, DEFAULTS, getSettings(), cfg||{});
    const sens=SENS[cfg.sensitivity]||SENS.medium;
    const st={
      cfg, sens,
      noise:0.004,
      calib:[],
      calibUntil:cfg.calibMs,
      t:0,
      speech:false,
      onsetT:null,
      lastSpeechT:null,
      hang:0,
      ready:false,
      readyT:null
    };
    function feed(rmsVal, ratio, z, dtMs){
      st.t+=dtMs;
      const r=ratio==null?1:ratio;
      /* calibration on first ~400 ms of ambient (use quiet percentile so a cough does not raise the floor) */
      if(!st.ready){
        st.calib.push(rmsVal);
        if(st.t>=st.calibUntil){
          const p20=percentile(st.calib,20), p50=median(st.calib);
          st.noise=Math.max(0.0015, (p20>0?(p20*0.9):0) || p50*0.6 || 0.003);
          st.ready=true;
          st.readyT=st.t;
        }
      }else if(!st.speech){
        /* slow adapt when waiting */
        st.noise=st.noise*0.98+Math.min(st.noise*1.5, rmsVal)*0.02;
      }
      const thr=st.noise*st.sens.mul + st.sens.add;
      const voiced=rmsVal>thr && r>=st.sens.ratio && (z==null || z<0.35);
      if(voiced){ st.hang=st.sens.hang; st.lastSpeechT=st.t; }
      else if(st.hang>0){ st.hang--; }
      const inSpeech=st.hang>0;
      let event=null;
      if(!st.speech && inSpeech && st.ready){
        /* need onsetMs confirmation: hang already counts consecutive-ish */
        if(st.lastSpeechT!=null){
          st.speech=true;
          st.onsetT=st.t;
          event='onset';
        }
      }else if(st.speech && !inSpeech){
        const silentFor=st.t-(st.lastSpeechT||st.t);
        const spoken=st.t-(st.onsetT||0);
        if(spoken>=cfg.minSpeechMs && silentFor>=cfg.silenceMs) event='silence';
      }
      if(!st.speech && st.ready && (st.t-(st.readyT||st.t))>=cfg.preSpeechMs) event=event||'timeout-pre';
      if(st.speech && st.onsetT!=null && (st.t-st.onsetT)>=cfg.maxMs) event=event||'timeout-max';
      return {
        event, speech:st.speech, ready:st.ready, t:st.t, onsetT:st.onsetT,
        rms:rmsVal, thr, noise:st.noise, level:clamp(rmsVal/(thr*3||0.02),0,1)
      };
    }
    return {feed, state:st, cfg};
  }

  /* ---------- Live mic session ---------- */
  const sess={
    active:false, card:null, ctx:null, source:null, hp:null, lp:null, proc:null, analyser:null,
    stream:null, mr:null, chunks:[], pcmParts:[], sr:48000,
    rec:null, recRestarting:false, finals:[], interim:'',
    vad:null, raf:null, audioUrl:null, onsetSample:0, startedAt:0,
    reason:null, levels:[], discarding:false
  };

  function micHint(card, msg){ const el=card&&card.querySelector('.mic-hint'); if(el) el.textContent=msg; }
  function micStatus(card, msg){ const el=card&&card.querySelector('.mic-status'); if(el) el.textContent=msg||''; }
  function setCardState(card, mode){
    if(!card) return;
    card.setAttribute('data-mic', mode||'ready');
    const btn=card.querySelector('.mic-btn');
    if(btn){
      btn.classList.toggle('hot', mode==='waiting'||mode==='listening');
      btn.classList.toggle('scoring', mode==='scoring');
    }
    const stop=card.querySelector('[data-act="mic-stop"]');
    if(stop) stop.hidden=!(mode==='waiting'||mode==='listening');
  }
  function drawMeter(card, level, hist){
    const cv=card&&card.querySelector('canvas.mic-meter');
    if(!cv) return;
    const ctx=cv.getContext('2d');
    const W=cv.width, H=cv.height;
    ctx.clearRect(0,0,W,H);
    const arr=hist||[];
    const n=Math.min(48, arr.length);
    const barW=W/48;
    for(let i=0;i<48;i++){
      const v=arr[arr.length-48+i]||0;
      const h=Math.max(2, v*H*0.92);
      ctx.fillStyle=v>0.72?'#d1265d': v>0.4?'#0e9a88':'#5b3cc4';
      ctx.globalAlpha=0.85;
      ctx.fillRect(i*barW+1, H-h, Math.max(1,barW-2), h);
    }
    ctx.globalAlpha=1;
  }
  function showLive(card, text){
    const el=card&&card.querySelector('.mic-live');
    if(!el) return;
    if(!text){ el.hidden=true; el.textContent=''; return; }
    el.hidden=false; el.textContent=text;
  }

  function cleanupAudio(){
    try{ if(sess.proc){ sess.proc.onaudioprocess=null; sess.proc.disconnect(); } }catch(e){}
    try{ if(sess.source) sess.source.disconnect(); }catch(e){}
    try{ if(sess.hp) sess.hp.disconnect(); }catch(e){}
    try{ if(sess.lp) sess.lp.disconnect(); }catch(e){}
    try{ if(sess.analyser) sess.analyser.disconnect(); }catch(e){}
    try{ if(sess.ctx && sess.ctx.state!=='closed') sess.ctx.close(); }catch(e){}
    sess.proc=sess.source=sess.hp=sess.lp=sess.analyser=sess.ctx=null;
    if(sess.stream){ try{ sess.stream.getTracks().forEach(t=>t.stop()); }catch(e){} sess.stream=null; }
  }
  function stopRec(){
    sess.recRestarting=false;
    try{ if(sess.rec) sess.rec.stop(); }catch(e){}
    sess.rec=null;
  }
  function startRec(){
    const Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Ctor) return;
    if(!sess.active) return;
    const rec=new Ctor();
    sess.rec=rec;
    rec.lang='zh-CN';
    rec.continuous=true;
    rec.interimResults=true;
    rec.maxAlternatives=3;
    rec.onresult=ev=>{
      let inter='';
      for(let i=0;i<ev.results.length;i++){
        const t=ev.results[i][0].transcript;
        if(ev.results[i].isFinal) sess.finals.push(t);
        else inter+=t;
      }
      sess.interim=inter;
      showLive(sess.card, (sess.finals.join('')+sess.interim).trim());
    };
    rec.onerror=ev=>{
      const code=ev.error||'';
      if(code==='no-speech'||code==='aborted') return;
      if(code==='network' && sess.card){
        /* keep VAD session; just note */
        micStatus(sess.card, 'Nhận dạng chữ cần mạng — vẫn đang nghe để phân tích giọng.');
      }
    };
    rec.onend=()=>{
      if(sess.active && !sess.recRestarting){
        sess.recRestarting=true;
        setTimeout(()=>{ sess.recRestarting=false; if(sess.active) startRec(); }, 60);
      }
    };
    try{ rec.start(); }catch(e){}
  }

  function concatPcm(parts){
    let n=0; parts.forEach(p=>n+=p.length);
    const out=new Float32Array(n);
    let o=0; parts.forEach(p=>{ out.set(p,o); o+=p.length; });
    return out;
  }

  function finishMr(){
    return new Promise(resolve=>{
      if(!sess.mr || sess.mr.state==='inactive'){ resolve(sess.audioUrl); return; }
      sess.mr.onstop=()=>{
        try{
          if(sess.chunks.length){
            if(sess.audioUrl){ try{ URL.revokeObjectURL(sess.audioUrl);}catch(e){} }
            const blob=new Blob(sess.chunks,{type:sess.mr.mimeType||'audio/webm'});
            sess.audioUrl=URL.createObjectURL(blob);
          }
        }catch(e){}
        resolve(sess.audioUrl);
      };
      try{ sess.mr.stop(); }catch(e){ resolve(sess.audioUrl); }
    });
  }

  async function endSession(reason, discard){
    if(!sess.active && reason!=='force') return;
    const card=sess.card;
    sess.active=false;
    sess.reason=reason||'stop';
    if(sess.raf){ cancelAnimationFrame(sess.raf); sess.raf=null; }
    stopRec();
    if(card){ setCardState(card,'scoring'); micHint(card,'Đang phân tích…'); micStatus(card,''); }
    const audioUrl=discard?null:await finishMr();
    const pcm=discard?null:concatPcm(sess.pcmParts);
    const sr=sess.sr;
    const onset=sess.onsetSample;
    const text=(sess.finals.join('')+sess.interim).trim();
    const spokenPcm=(pcm && onset>0 && onset<pcm.length)?pcm.subarray(onset):pcm;
    cleanupAudio();
    sess.mr=null;
    if(discard){
      if(card){ setCardState(card,'ready'); micHint(card,'Nhấn mic để nói'); showLive(card,''); }
      return;
    }
    if(w.HNSpeech && w.HNSpeech._completeMic){
      w.HNSpeech._completeMic(card, {text, audioUrl, pcm:spokenPcm, sampleRate:sr, reason:sess.reason, fullPcm:pcm});
    }
  }

  async function startSession(card, opts){
    opts=opts||{};
    if(sess.active && sess.card===card){ endSession('tap', false); return; }
    if(sess.active) await endSession('switch', true);
    const secure=(w.HNSpeech&&w.HNSpeech.isSecure)?w.HNSpeech.isSecure():(location.protocol==='https:'||location.hostname==='localhost');
    if(!secure){
      const slot=card.querySelector('.result-slot');
      if(slot) slot.innerHTML='<div class="notice">Micro cần HTTPS hoặc localhost. Bạn vẫn có thể gõ câu bên dưới.</div>';
      const fb=card.querySelector('.type-fallback'); if(fb) fb.open=true;
      return;
    }
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){
      const slot=card.querySelector('.result-slot');
      if(slot) slot.innerHTML='<div class="notice">Trình duyệt không cho thu âm. Hãy gõ câu.</div>';
      return;
    }
    sess.active=true; sess.card=card; sess.finals=[]; sess.interim=''; sess.pcmParts=[]; sess.chunks=[];
    sess.levels=[]; sess.onsetSample=0; sess.reason=null; sess.audioUrl=null;
    const slot=card.querySelector('.result-slot'); if(slot) slot.innerHTML='';
    showLive(card,'');
    setCardState(card,'waiting');
    micHint(card,'Đang đo tiếng ồn xung quanh…');
    micStatus(card,'Khử ồn bật · chỉ lấy dải giọng nói');
    let stream;
    try{
      stream=await navigator.mediaDevices.getUserMedia({
        audio:{
          echoCancellation:true,
          noiseSuppression:true,
          autoGainControl:true,
          channelCount:1
        }
      });
    }catch(e){
      sess.active=false;
      const slot2=card.querySelector('.result-slot');
      const code=(e&&(e.name||e.message))||'not-allowed';
      const tip=(w.HNSpeech&&w.HNSpeech.micErrorTip)?w.HNSpeech.micErrorTip(/NotAllowed|Permission/i.test(code)?'not-allowed':'audio-capture'):'Không bật được micro.';
      if(slot2) slot2.innerHTML='<div class="notice">'+esc(tip)+'</div>';
      const fb=card.querySelector('.type-fallback'); if(fb) fb.open=true;
      cleanupAudio();
      return;
    }
    if(!sess.active){ stream.getTracks().forEach(t=>t.stop()); return; }
    sess.stream=stream;
    const AC=w.AudioContext||w.webkitAudioContext;
    const ctx=new AC();
    sess.ctx=ctx; sess.sr=ctx.sampleRate||48000;
    const source=ctx.createMediaStreamSource(stream);
    const hp=ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=85; hp.Q.value=0.7;
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3500; lp.Q.value=0.7;
    const analyser=ctx.createAnalyser(); analyser.fftSize=512; analyser.smoothingTimeConstant=0.5;
    let proc;
    if(ctx.createScriptProcessor) proc=ctx.createScriptProcessor(2048,1,1);
    else if(ctx.createJavaScriptNode) proc=ctx.createJavaScriptNode(2048,1,1);
    sess.source=source; sess.hp=hp; sess.lp=lp; sess.proc=proc; sess.analyser=analyser;
    source.connect(hp); hp.connect(lp);
    if(proc){ lp.connect(proc); proc.connect(ctx.destination); proc.gain&& (proc.gain=0); }
    /* keep output silent: use a mute gain if needed */
    const mute=ctx.createGain(); mute.gain.value=0;
    if(proc){ /* already connected through proc to destination — disconnect dest, through mute */
      try{ proc.disconnect(); lp.connect(proc); proc.connect(mute); mute.connect(ctx.destination); }catch(e){}
    }else{
      lp.connect(mute); mute.connect(ctx.destination);
    }
    lp.connect(analyser);

    const cfg=getSettings();
    sess.vad=createVad(cfg);
    let samplesSeen=0;
    const rawTmp=new Float32Array(2048);
    if(proc){
      proc.onaudioprocess=ev=>{
        if(!sess.active) return;
        const input=ev.inputBuffer.getChannelData(0);
        /* copy — input buffer is reused */
        const copy=new Float32Array(input.length);
        copy.set(input);
        sess.pcmParts.push(copy);
        const e=rms(copy);
        /* unfiltered ratio approx: compare high-energy mid-band already filtered; use zcr */
        const z=zcr(copy);
        /* voice ratio: already bandpassed; treat high zcr as noise */
        const ratio=z<0.28?1: z<0.4?0.5:0.15;
        const dt=1000*copy.length/sess.sr;
        const evv=sess.vad.feed(e, ratio, z, dt);
        sess.levels.push(evv.level);
        if(sess.levels.length>120) sess.levels=sess.levels.slice(-120);
        if(evv.ready && !sess.vad.state.speech && evv.event!=='timeout-pre'){
          setCardState(card,'waiting');
          micHint(card,'Sẵn sàng, hãy nói');
          micStatus(card,'Chờ giọng nói · tự dừng nếu im quá '+(cfg.preSpeechMs/1000).toFixed(0)+' giây');
        }
        if(evv.event==='onset'){
          sess.onsetSample=Math.max(0, samplesSeen-copy.length);
          setCardState(card,'listening');
          micHint(card,'Đang nghe… nhấn Kết thúc khi nói xong');
          micStatus(card,'Đếm giờ từ lúc có giọng · im khoảng '+(cfg.silenceMs/1000).toFixed(1)+' giây sẽ dừng');
        }
        if(evv.event==='silence') endSession('silence');
        else if(evv.event==='timeout-pre') endSession('timeout-pre');
        else if(evv.event==='timeout-max') endSession('timeout-max');
        samplesSeen+=copy.length;
      };
    }
    /* MediaRecorder on the (browser-NS) stream */
    if(w.MediaRecorder){
      try{
        let mime='';
        if(MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) mime='audio/webm;codecs=opus';
        else if(MediaRecorder.isTypeSupported('audio/webm')) mime='audio/webm';
        else if(MediaRecorder.isTypeSupported('audio/mp4')) mime='audio/mp4';
        sess.mr=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
        sess.chunks=[];
        sess.mr.ondataavailable=e=>{ if(e.data&&e.data.size) sess.chunks.push(e.data); };
        sess.mr.start();
      }catch(e){ sess.mr=null; }
    }
    if(ctx.state==='suspended'){ try{ await ctx.resume(); }catch(e){} }
    startRec();
    const anaBuf=new Float32Array(analyser.fftSize||512);
    const loop=()=>{
      if(!sess.active) return;
      if(!proc){
        try{
          analyser.getFloatTimeDomainData(anaBuf);
          const copy=new Float32Array(anaBuf);
          sess.pcmParts.push(copy);
          const e=rms(copy);
          const z=zcr(copy);
          const ratio=z<0.28?1:z<0.4?0.5:0.15;
          const dt=1000*copy.length/sess.sr;
          const evv=sess.vad.feed(e, ratio, z, dt);
          sess.levels.push(evv.level);
          if(sess.levels.length>120) sess.levels=sess.levels.slice(-120);
          if(evv.ready && !sess.vad.state.speech && evv.event!=='timeout-pre'){
            setCardState(card,'waiting');
            micHint(card,'Sẵn sàng, hãy nói');
            micStatus(card,'Chờ giọng nói · tự dừng nếu im quá '+(cfg.preSpeechMs/1000).toFixed(0)+' giây');
          }
          if(evv.event==='onset'){
            sess.onsetSample=Math.max(0, samplesSeen-copy.length);
            setCardState(card,'listening');
            micHint(card,'Đang nghe… nhấn Kết thúc khi nói xong');
            micStatus(card,'Đếm giờ từ lúc có giọng · im khoảng '+(cfg.silenceMs/1000).toFixed(1)+' giây sẽ dừng');
          }
          if(evv.event==='silence') endSession('silence');
          else if(evv.event==='timeout-pre') endSession('timeout-pre');
          else if(evv.event==='timeout-max') endSession('timeout-max');
          samplesSeen+=copy.length;
        }catch(e){}
      }
      drawMeter(card, sess.levels[sess.levels.length-1]||0, sess.levels);
      sess.raf=requestAnimationFrame(loop);
    };
    sess.raf=requestAnimationFrame(loop);
  }

  function toggle(btn, opts){
    const card=btn&&(btn.closest('.speak-card')||btn.closest('[data-zh]'));
    if(!card) return;
    if(sess.active && sess.card===card) endSession('tap');
    else startSession(card, opts||{});
  }

  w.HNVoice={
    DEFAULTS, getSettings, setSettings,
    rms, yin, classifyTone, applySandhi, expectedSyllables, analyzePcm,
    createVad, framePitch, speakerRange, normalizeFeat, contourFeatures, segmentSyllables,
    renderPanel, pitchChartSVG, TONE_VI, TONE_SHORT, dtwDist, resampleSeries,
    startSession, endSession, toggle,
    isActive:()=>sess.active,
    drawMeter
  };
})(window);
