/* 首页·滚动分镜（预览页）
   桌面且允许动态：300vh 轨道 + 粘性舞台，一格滚轮走完一幕，动画期间锁滚轮，两端交还原生滚动。
   小屏 / 触摸 / 减少动态：CSS 回退为正常滚动的三张卡片，本脚本不接管滚动。 */
(function(){
  const root=document.getElementById('cine');
  if(!root)return;
  const pin=document.getElementById('cinePin');
  const tabs=[].slice.call(root.querySelectorAll('.cine-tab'));
  const acts=[].slice.call(root.querySelectorAll('.cine-act'));
  const thumb=document.getElementById('cineThumb');
  const prog=[].slice.call(root.querySelectorAll('#cineProg i'));
  const hint=document.getElementById('cineHint');
  const mq=window.matchMedia('(min-width: 981px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  let mode='static';
  let idx=0;
  let stops=[0,0,0];
  let start=0,end=0,navH=62;
  let raf=0,tweening=false,cooldownUntil=0;
  let live=false,io=null;
  let resizeRaf=0;

  function fitThumb(){
    if(mode!=='cine'||!thumb)return;
    const t=tabs[idx];
    if(!t)return;
    thumb.style.width=t.offsetWidth+'px';
    thumb.style.transform='translateX('+t.offsetLeft+'px)';
  }

  function paint(next){
    next=Math.max(0,Math.min(acts.length-1,next));
    const was=idx;
    idx=next;
    acts.forEach(function(a,j){
      const on=j===idx;
      a.classList.toggle('on',on);
      a.classList.toggle('before',j<idx);
      a.classList.toggle('after',j>idx);
      if(on)a.classList.add('seen');
      if(mode==='cine'){
        a.setAttribute('aria-hidden',on?'false':'true');
        if('inert' in a)a.inert=!on;
      }else{
        a.removeAttribute('aria-hidden');
        if('inert' in a)a.inert=false;
      }
    });
    tabs.forEach(function(t,j){
      const on=j===idx;
      t.classList.toggle('on',on);
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
    });
    prog.forEach(function(p,j){
      p.classList.toggle('on',j===idx);
      p.classList.toggle('done',j<idx);
    });
    if(hint)hint.textContent=(idx===acts.length-1)?'看完三步，继续往下':'滚轮一格，看下一幕';
    root.setAttribute('data-act',String(idx));
    if(was!==idx||!thumb||!thumb.style.width)fitThumb();
  }

  function nearest(y){
    const span=end-start;
    if(span<=0)return 0;
    const p=Math.max(0,Math.min(1,(y-start)/span));
    return Math.round(p*(acts.length-1));
  }

  function markLive(){
    if(live)return;
    live=true;
    root.classList.add('cine-live');
    if(io){io.disconnect();io=null;}
  }

  function watchEntry(){
    if(live||mode!=='cine')return;
    if(!('IntersectionObserver' in window)){markLive();return;}
    if(io)io.disconnect();
    io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting)markLive();
      });
    },{threshold:0.06});
    io.observe(root);
  }

  function measure(){
    if(mode!=='cine')return;
    const nav=document.querySelector('nav');
    navH=(nav&&nav.offsetHeight)||62;
    const r=root.getBoundingClientRect();
    const y=window.scrollY||window.pageYOffset||0;
    /* 取整：scrollTo 最终会落到整数像素，避免 end 与 scrollY 差 0.几像素导致边界反复吸附 */
    start=Math.round(r.top+y-navH);
    const travel=Math.max(1,Math.round(root.offsetHeight-pin.offsetHeight));
    end=start+travel;
    stops=[start,Math.round((start+end)/2),end];
    fitThumb();
  }

  function cancelTween(){
    if(raf){cancelAnimationFrame(raf);raf=0;}
    tweening=false;
  }

  function startTween(to,targetIdx){
    cancelTween();
    if(!live)markLive();
    const from=window.scrollY||window.pageYOffset||0;
    const dist=to-from;
    if(Math.abs(dist)<2){
      window.scrollTo({top:to,left:0,behavior:'instant'});
      paint(targetIdx);
      cooldownUntil=performance.now()+180;
      return;
    }
    const dur=Math.min(950,Math.max(520,420+Math.abs(dist)*0.36));
    const t0=performance.now();
    tweening=true;
    paint(targetIdx);
    function step(t){
      const k=Math.min(1,(t-t0)/dur);
      const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
      window.scrollTo({top:from+dist*e,left:0,behavior:'instant'});
      if(k<1){
        raf=requestAnimationFrame(step);
      }else{
        raf=0;
        tweening=false;
        window.scrollTo({top:to,left:0,behavior:'instant'});
        cooldownUntil=performance.now()+200;
      }
    }
    raf=requestAnimationFrame(step);
  }

  function jumpTo(label){
    const n=Math.max(0,Math.min(acts.length-1,label));
    if(tweening)return;
    if(n===idx)return; /* 点击当前已激活的标签不重播、不滚动 */
    startTween(stops[n],n);
  }

  function wheelUnit(e){
    if(e.deltaMode===1)return 16;
    if(e.deltaMode===2)return window.innerHeight;
    return 1;
  }

  function onWheel(e){
    if(mode!=='cine'||e.ctrlKey)return;
    const dy=e.deltaY*wheelUnit(e);
    if(!dy)return;
    const now=performance.now();
    const y=window.scrollY||window.pageYOffset||0;

    /* 切幕动画中：吞掉滚轮，避免触控板惯性连跳 */
    if(tweening){
      e.preventDefault();
      cooldownUntil=now+180;
      return;
    }
    /* 刚落到完整一幕后的收尾窗口：继续吞掉余量，静止后解锁 */
    if(now<cooldownUntil&&y>=start-2&&y<=end+2){
      e.preventDefault();
      cooldownUntil=now+140;
      return;
    }
    /* 从上方进入：干净落到第一幕，不让一次快速滚动直接滑走（留出 1px 容差，已贴住轨道就不算“进入”） */
    if(y<start-1&&dy>0&&y+dy>=start-1){
      e.preventDefault();
      startTween(stops[0],0);
      return;
    }
    /* 从下方倒着进入：先落在第三幕完整画面 */
    if(y>end+1&&dy<0&&y+dy<=end+1){
      e.preventDefault();
      startTween(stops[acts.length-1],acts.length-1);
      return;
    }
    /* 轨道内：一格滚轮走完一幕 */
    if(y>=start-1&&y<=end+1){
      if(dy>0){
        if(idx<acts.length-1){
          e.preventDefault();
          startTween(stops[idx+1],idx+1);
        }
      }else if(dy<0){
        if(idx>0){
          e.preventDefault();
          startTween(stops[idx-1],idx-1);
        }
      }
    }
  }

  function onScroll(){
    if(mode!=='cine'||tweening)return;
    const y=window.scrollY||window.pageYOffset||0;
    if(y>=start-1&&y<=end+1){
      const real=nearest(y);
      if(real!==idx)paint(real);
    }
  }

  function onResize(){
    if(resizeRaf)return;
    resizeRaf=requestAnimationFrame(function(){
      resizeRaf=0;
      if(mode!=='cine')return;
      measure();
      fitThumb();
      if(!tweening){
        const y=window.scrollY||window.pageYOffset||0;
        if(y>=start-1&&y<=end+1){
          const real=nearest(y);
          if(real!==idx)paint(real);
        }
      }
    });
  }

  function enterCine(){
    mode='cine';
    root.classList.add('cine-armed');
    root.classList.remove('cine-live');
    live=false;
    cancelTween();
    measure();
    const y=window.scrollY||window.pageYOffset||0;
    paint(y>start?nearest(y):0);
    const r=root.getBoundingClientRect();
    if(r.top<window.innerHeight*0.94&&r.bottom>0)markLive();
    else watchEntry();
  }

  function enterStatic(){
    mode='static';
    cancelTween();
    if(io){io.disconnect();io=null;}
    live=false;
    root.classList.remove('cine-armed','cine-live');
    paint(idx);
  }

  function syncMode(){
    const want=mq.matches?'cine':'static';
    if(want===mode)return;
    if(want==='cine')enterCine();else enterStatic();
  }

  /* 交互绑定 */
  tabs.forEach(function(t,j){
    t.addEventListener('click',function(){
      if(mode!=='cine')return;
      jumpTo(j);
    });
    t.addEventListener('keydown',function(e){
      if(mode!=='cine')return;
      let n=idx;
      if(e.key==='ArrowRight')n=Math.min(acts.length-1,idx+1);
      else if(e.key==='ArrowLeft')n=Math.max(0,idx-1);
      else if(e.key==='Home')n=0;
      else if(e.key==='End')n=acts.length-1;
      else return;
      e.preventDefault();
      if(n===idx)return;
      tabs[n].focus();
      jumpTo(n);
    });
  });
  window.addEventListener('wheel',onWheel,{passive:false});
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onResize);
  if(mq.addEventListener)mq.addEventListener('change',syncMode);
  else if(mq.addListener)mq.addListener(syncMode);

  if(mq.matches)enterCine();else enterStatic();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(mode==='cine'){measure();fitThumb();}});
  window.addEventListener('load',function(){if(mode==='cine')measure();});
})();