(function(){
  var root=document.getElementById('tf');
  if(!root) return;
  var track=document.getElementById('tfTrack');
  var scenes=[].slice.call(root.querySelectorAll('.tf-scene'));
  var tabs=[].slice.call(root.querySelectorAll('.tf-tab'));
  var prog=[].slice.call(root.querySelectorAll('.tf-prog > i'));
  var thumb=document.getElementById('tfThumb');
  var cap=document.getElementById('tfCap');
  var timeEl=document.getElementById('tfTime');
  var replay=document.getElementById('tfReplay');
  if(!track||!scenes.length) return;

  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR=[5000,5400,5200];
  var CAPS=[
    '扫码连接｜微信扫一扫就能连上',
    '改条件｜说人话改，确认后才生效',
    '看结果｜结论能回到简历原话'
  ];
  scenes.forEach(function(sc,i){
    var d=parseInt(sc.getAttribute('data-dur'),10);
    if(d>0) DUR[i]=d;
    var c=sc.getAttribute('data-cap');
    if(c) CAPS[i]=c;
  });
  var idx=0,timer=0,started=false,active=false;

  function place(){
    scenes.forEach(function(sc){
      var t=sc.querySelector('[data-cursor]');
      if(!t) return;
      var sr=sc.getBoundingClientRect(),tr=t.getBoundingClientRect();
      if(sr.width<1||tr.width<1) return;
      sc.style.setProperty('--sx',Math.round(sr.width*.74)+'px');
      sc.style.setProperty('--sy',Math.round(sr.height*.82)+'px');
      sc.style.setProperty('--cx',Math.round(tr.left-sr.left+tr.width*.66)+'px');
      sc.style.setProperty('--cy',Math.round(tr.top-sr.top+tr.height*.62)+'px');
    });
  }
  function moveThumb(){
    var t=tabs[idx];
    if(!t||!thumb) return;
    thumb.style.width=t.offsetWidth+'px';
    thumb.style.transform='translateX('+t.offsetLeft+'px)';
  }
  function setProgress(){
    prog.forEach(function(p,i){
      p.className=i<idx?'done':(i===idx?'on':'');
      var b=p.firstElementChild;
      if(!b) return;
      b.style.animation='none';
      void b.offsetWidth;
      if(i===idx&&!reduce&&active) b.style.animation='tfFill '+DUR[i]+'ms linear forwards';
    });
  }
  function paint(){
    track.style.transform='translate3d(-'+(idx*100)+'%,0,0)';
    scenes.forEach(function(s,i){
      s.classList.toggle('on',i===idx);
      s.setAttribute('aria-hidden',i===idx?'false':'true');
    });
    tabs.forEach(function(t,i){
      var on=i===idx;
      t.classList.toggle('on',on);
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
    });
    if(cap) cap.textContent=CAPS[idx]||'';
    moveThumb();
    setProgress();
  }
  function clearTimer(){if(timer){clearTimeout(timer);timer=0;}}
  function finish(){
    active=false;
    root.classList.remove('playing');
    root.classList.add('ended');
    if(timeEl) timeEl.textContent='已播完';
  }
  function play(n){
    clearTimer();
    active=true;started=true;idx=n;
    root.classList.add('playing');
    root.classList.remove('ended');
    scenes.forEach(function(s){s.classList.remove('play');});
    paint();
    var sc=scenes[n];
    void sc.offsetWidth;
    sc.classList.add('play');
    if(timeEl) timeEl.textContent='自动播放';
    if(reduce){active=false;return;}
    timer=setTimeout(function(){
      if(idx<scenes.length-1) play(idx+1);
      else finish();
    },DUR[n]);
  }
  function goManual(n){
    if(n===idx) return;
    play(n);
  }

  tabs.forEach(function(t){
    t.addEventListener('click',function(){
      goManual(parseInt(t.getAttribute('data-go'),10));
    });
    t.addEventListener('keydown',function(e){
      var k=e.key,n=idx;
      if(k==='ArrowRight'||k==='ArrowDown') n=(idx+1)%scenes.length;
      else if(k==='ArrowLeft'||k==='ArrowUp') n=(idx-1+scenes.length)%scenes.length;
      else if(k==='Home') n=0;
      else if(k==='End') n=scenes.length-1;
      else return;
      e.preventDefault();
      play(n);
      tabs[n].focus();
    });
  });
  if(replay) replay.addEventListener('click',function(){play(0);});

  function refresh(){place();moveThumb();}
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener('resize',refresh);

  if(reduce){
    root.classList.add('tf-static');
    if(timeEl) timeEl.textContent='点章节切换';
    paint();
    refresh();
    return;
  }

  paint();
  refresh();

  function start(){
    if(started) return;
    started=true;
    play(0);
  }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(ents){
      for(var i=0;i<ents.length;i++){
        if(ents[i].isIntersecting){start();io.disconnect();break;}
      }
    },{threshold:.3});
    io.observe(root);
  } else {
    start();
  }
})();