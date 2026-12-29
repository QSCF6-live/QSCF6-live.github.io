const REL='https://github.com/QSCF6-live/QSCF6-live.github.io/releases/download/v1.6.6';
/* 夸克网盘备用下载：拿到分享链接后填在这里（例如 https://pan.quark.cn/s/xxxx），留空则官网不显示该入口 */
const QUARK_URL='https://pan.quark.cn/s/035903a33a6f';
const FILES={
  mac:{label:'macOS',primary:{href:REL+'/Hermo.1.6.6-universal-mac.zip',t:'下载macOS版',d:'通用压缩包 · 支持Apple芯片与Intel',sz:'188 MB'}},
  win:{label:'Windows',primary:{href:REL+'/Hermo.1.6.6-win64.exe',t:'下载Windows版',d:'安装向导 · 可自选安装位置',sz:'93 MB'},ocr:{href:'https://github.com/QSCF6-live/QSCF6-live.github.io/releases/download/v1.6.4/BOSS-OCR-Extension-1.0.0-win64.exe',sz:'61 MB'}}
};
const detectedOS=/Windows/i.test(navigator.userAgent)?'win':(/Macintosh/i.test(navigator.userAgent)?'mac':'');
let os=detectedOS||'mac';
function syncCTA(){
  const direct=!!detectedOS;
  const fallback=document.body.getAttribute('data-page')==='download'?'#download':'download.html';
  [].slice.call(document.querySelectorAll('.js-primary-dl')).forEach(a=>{
    a.setAttribute('href',direct?FILES[os].primary.href:fallback);
    if(direct)a.setAttribute('download','');else a.removeAttribute('download');
    if(a.id==='nav-cta')a.textContent=direct?'免费试用3天':'获取应用';
    else a.textContent=direct?FILES[os].primary.t:'获取应用';
    a.setAttribute('aria-label',direct?FILES[os].primary.t:'获取应用');
  });
}
function pick(o){if(o===os)return;os=o;const body=document.getElementById('dl-body');if(!body)return;body.classList.add('sw');setTimeout(()=>{render();body.classList.remove('sw')},190);render()}
function moveThumb(){const btn=document.getElementById(os==='win'?'seg-win':'seg-mac'),th=document.getElementById('seg-thumb');if(!btn||!th)return;th.style.width=btn.offsetWidth+'px';th.style.transform='translateX('+(btn.offsetLeft-3)+'px)'}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function render(){
  syncCTA();
  if(!document.getElementById('dl-body'))return;
  document.getElementById('seg-mac').classList.toggle('on',os==='mac');document.getElementById('seg-win').classList.toggle('on',os==='win');
  document.getElementById('seg-mac').setAttribute('aria-pressed',os==='mac'?'true':'false');document.getElementById('seg-win').setAttribute('aria-pressed',os==='win'?'true':'false');
  document.getElementById('dl-title').textContent=FILES[os].label;syncCTA();
  const p=FILES[os],body=document.getElementById('dl-body');
  const quark=QUARK_URL?`<a class="dl-quark" href="${esc(QUARK_URL)}" target="_blank" rel="noopener"><span>夸克网盘备用</span><span class="q-tag">备用</span></a>`:'';
  const alt=p.alt?`<a class="dl-alt" href="${esc(p.alt.href)}" download><span>${esc(p.alt.t)}</span><span>${esc(p.alt.sz)}</span></a>`:'';
  const links=(alt||quark)?`<div class="dl-links">${alt}${quark}</div>`:'';
  const ocrPanel=os==='win'?`<div class="ocr-extra" id="windows-ocr"><div class="ocr-row"><span class="ocr-ic">⌕</span><div><b>离线OCR扩展包<span class="sz">${esc(p.ocr.sz)}</span></b><p>把简历截图里的字读出来，装完即用。</p></div><a class="ocr-dl" href="${esc(p.ocr.href)}" download>下载</a></div><details class="ocr-more"><summary>什么时候需要？</summary><p>Windows默认不带本机OCR；想免费离线用就装这个扩展包，不装也可在「设置→OCR」填腾讯云或百度密钥走云端识别。macOS不用下载，系统自带Vision。</p></details></div>`:'';
  body.innerHTML=`<a class="dl-main" href="${esc(p.primary.href)}" download><span class="dl-arrow">↓</span><div class="dl-mtext"><div class="t">${esc(p.primary.t)}</div><div class="d">${esc(p.primary.d)}</div></div><div class="sz">${esc(p.primary.sz)}</div></a>`+links+ocrPanel;
  moveThumb();
}
function openWindowsOcr(){if(os!=='win'){os='win';render()}setTimeout(()=>{const el=document.getElementById('windows-ocr');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})},40);return false}
render();window.addEventListener('resize',moveThumb);
(function(){if(location.hash==='#windows-ocr')setTimeout(openWindowsOcr,80);window.addEventListener('hashchange',()=>{if(location.hash==='#windows-ocr')openWindowsOcr()})})();
(function(){if(document.body.getAttribute('data-page')!=='home')return;const m={demo:'demo.html',controls:'features.html',more:'features.html',flow:'features.html',notice:'notice.html',support:'faq.html'},hash=location.hash,to=m[hash.slice(1)];if(to)location.replace(to+hash)})();

(function(){
  const toggle=document.getElementById('nav-toggle'),links=document.getElementById('nav-links'),nav=toggle&&toggle.closest('nav');
  function closeMenu(returnFocus){if(!toggle||!links)return;links.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','打开菜单');if(returnFocus)toggle.focus()}
  if(toggle&&links){
    toggle.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',open?'true':'false');toggle.setAttribute('aria-label',open?'关闭菜单':'打开菜单')});
    [].slice.call(links.querySelectorAll('a')).forEach(a=>a.addEventListener('click',e=>{if(a.classList.contains('on'))e.preventDefault();closeMenu(false)}));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open'))closeMenu(true)});
    document.addEventListener('click',e=>{if(links.classList.contains('open')&&nav&&!nav.contains(e.target))closeMenu(false)});
  }
  [].slice.call(document.querySelectorAll('[data-dialog]')).forEach(btn=>btn.addEventListener('click',()=>{const d=document.getElementById(btn.getAttribute('data-dialog'));if(!d)return;if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');document.body.classList.add('modal-open')}));
  [].slice.call(document.querySelectorAll('.info-dialog')).forEach(d=>{
    [].slice.call(d.querySelectorAll('[data-close]')).forEach(b=>b.addEventListener('click',()=>{if(typeof d.close==='function')d.close();else{d.removeAttribute('open');document.body.classList.remove('modal-open')}}));
    d.addEventListener('close',()=>document.body.classList.remove('modal-open'));
    d.addEventListener('click',e=>{if(e.target===d){if(typeof d.close==='function')d.close();else{document.body.classList.remove('modal-open')}}});
  });
})();

(function(){
  const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bar=document.getElementById('progress');
  function onScroll(){if(!bar)return;const h=document.documentElement.scrollHeight-window.innerHeight,p=h>0?Math.min(1,Math.max(0,window.scrollY/h)):0;bar.style.transform='scaleX('+p.toFixed(4)+')'}
  window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);onScroll();

  (function(){
    const cv=document.getElementById('fx');if(!cv||!cv.getContext)return;
    const ctx=cv.getContext('2d',{alpha:true}),mqDark=window.matchMedia('(prefers-color-scheme: dark)'),dpr=Math.min(1.5,window.devicePixelRatio||1);
    let W=0,H=0,cols=0,rows=0,pts=[],RGB='47,107,240',raf=0,lastFrame=0,lastAct=0,glow=document.createElement('canvas'),glowRGB='';const SP=46,R=132,LINK=112,mouse={x:-999,y:-999,on:false},ripples=[];
    function palette(){RGB=mqDark.matches?'104,158,248':'47,107,240'}palette();
    function buildGlow(){const S=540,px=Math.round(S*dpr);glow.width=px;glow.height=px;const g2=glow.getContext('2d');const grd=g2.createRadialGradient(px/2,px/2,0,px/2,px/2,px/2);grd.addColorStop(0,'rgba('+RGB+',0.15)');grd.addColorStop(1,'rgba('+RGB+',0)');g2.fillStyle=grd;g2.fillRect(0,0,px,px);glowRGB=RGB}
    function tNow(){return performance.now()}
    function build(){cols=Math.ceil(W/SP)+1;rows=Math.ceil(H/SP)+1;pts=new Array(cols*rows);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const bx=i*SP+(j%2?SP/2:0),by=j*SP;pts[j*cols+i]={bx,by,x:bx,y:by}}}
    function resize(){W=window.innerWidth;H=window.innerHeight;cv.width=Math.max(1,Math.floor(W*dpr));cv.height=Math.max(1,Math.floor(H*dpr));cv.style.width=W+'px';cv.style.height=H+'px';ctx.setTransform(dpr,0,0,dpr,0,0);build();if(glowRGB!==RGB)buildGlow();if(reduce)draw(0)}
    function draw(t){
      ctx.clearRect(0,0,W,H);const time=t*0.001;
      for(let ri=ripples.length-1;ri>=0;ri--){const rp=ripples[ri],age=t-rp.t0;if(age>950){ripples.splice(ri,1);continue}rp.r=age*0.42;rp.a=1-age/950}
      for(let i=0;i<pts.length;i++){const p=pts[i];let ox=0,oy=0,dx,dy,d,f;if(mouse.on){dx=p.x-mouse.x;dy=p.y-mouse.y;d=Math.sqrt(dx*dx+dy*dy);if(d<R&&d>0.01){f=1-d/R;ox+=dx/d*f*30;oy+=dy/d*f*30}}
        for(let j=0;j<ripples.length;j++){const r2=ripples[j];dx=p.x-r2.x;dy=p.y-r2.y;d=Math.sqrt(dx*dx+dy*dy);const gap=Math.abs(d-r2.r);if(gap<48&&d>0.01){f=(1-gap/48)*r2.a*16;ox+=dx/d*f;oy+=dy/d*f}}
        const w1=Math.sin(time*0.9+p.bx*0.016+p.by*0.009)*6,w2=Math.sin(time*0.5+p.by*0.024)*6,w3=Math.sin(time*0.26+p.bx*0.01+p.by*0.007)*4;p.x=p.bx+ox+(w1+w2+w3)*0.9;p.y=p.by+oy+(w1*0.7+w2*0.9+w3*0.5)*0.9;
      }
      /* 性能：连线统一单次 stroke（网格线长度近似恒定、原版即呈均匀淡网格，1个draw-call）、基础点合入单个 Path2D一次fill、仅鼠标圈内点单独高亮 */
      ctx.lineWidth=1;ctx.strokeStyle='rgba('+RGB+',0.07)';const lines=new Path2D(),L2=LINK*LINK;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const idx=j*cols+i,a=pts[idx];
        if(i+1<cols){const b=pts[idx+1],dx=a.x-b.x,dy=a.y-b.y;if(dx*dx+dy*dy<=L2){lines.moveTo(a.x,a.y);lines.lineTo(b.x,b.y)}}
        if(j+1<rows){const c2=pts[idx+cols],dx2=a.x-c2.x,dy2=a.y-c2.y;if(dx2*dx2+dy2*dy2<=L2){lines.moveTo(a.x,a.y);lines.lineTo(c2.x,c2.y)}}
      }
      ctx.stroke(lines);
      const base=new Path2D();
      for(let i=0;i<pts.length;i++){const p=pts[i];let near=0;if(mouse.on){const dx=p.x-mouse.x,dy=p.y-mouse.y,d=Math.sqrt(dx*dx+dy*dy);if(d<R)near=1-d/R}
        if(near>0.05){ctx.fillStyle='rgba('+RGB+','+(0.15+near*0.72).toFixed(3)+')';ctx.beginPath();ctx.arc(p.x,p.y,1.1+near*1.8,0,6.2832);ctx.fill()}
        else{base.moveTo(p.x+1.1,p.y);base.arc(p.x,p.y,1.1,0,6.2832)}
      }
      ctx.fillStyle='rgba('+RGB+',0.15)';ctx.fill(base);
      if(mouse.on){if(glowRGB!==RGB)buildGlow();ctx.drawImage(glow,mouse.x-270,mouse.y-270,540,540)}
    }
    /* 帧率策略：交互时不限帧（跟手），静止 4秒后降到 ~11fps（省电）；页面隐藏时完全停 */
    function frame(t){raf=requestAnimationFrame(frame);const gap=(t-lastAct>4000)?90:0;if(t-lastFrame<gap)return;lastFrame=t;try{draw(t)}catch(e){}}
    function start(){if(!raf&&!reduce)raf=requestAnimationFrame(frame)}
    function stop(){if(raf){cancelAnimationFrame(raf);raf=0}}
    window.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true;lastAct=tNow()},{passive:true});window.addEventListener('pointerleave',()=>mouse.on=false);document.addEventListener('mouseleave',()=>mouse.on=false);
    window.addEventListener('pointerdown',e=>{lastAct=tNow();if(reduce)return;ripples.push({x:e.clientX,y:e.clientY,t0:performance.now(),r:0,a:1});if(ripples.length>4)ripples.shift()});
    window.addEventListener('scroll',()=>{lastAct=tNow()},{passive:true});
    window.addEventListener('keydown',()=>{lastAct=tNow()});
    window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else{lastAct=tNow();start()}});
    const onScheme=()=>{palette();if(reduce)draw(0)};if(mqDark.addEventListener)mqDark.addEventListener('change',onScheme);else if(mqDark.addListener)mqDark.addListener(onScheme);
    resize();lastAct=tNow();start();
  })();

  const groups=[].slice.call(document.querySelectorAll('.frow,.flow,.faq,.shots'));
  groups.forEach(box=>{if(reduce)return;[].slice.call(box.children).forEach((el,i)=>{el.classList.add('stg');el.style.setProperty('--d',(i*70)+'ms')})});
  const hasIO='IntersectionObserver'in window;
  if(hasIO){
    const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');[].slice.call(e.target.children).forEach(c=>c.classList.add('in'));io.unobserve(e.target)})},{threshold:0.12,rootMargin:'0px 0px -6% 0px'});
    [].slice.call(document.querySelectorAll('.rv')).concat(groups).forEach(el=>io.observe(el));
    const numIO=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;countUp(e.target);numIO.unobserve(e.target)})},{threshold:0.4});[].slice.call(document.querySelectorAll('[data-count]')).forEach(el=>numIO.observe(el));
  }else{[].slice.call(document.querySelectorAll('.rv')).forEach(el=>el.classList.add('in'));[].slice.call(document.querySelectorAll('[data-count]')).forEach(el=>el.textContent=el.dataset.count+(el.dataset.suffix||''))}
  function countUp(el){const target=parseFloat(el.dataset.count)||0,suf=el.dataset.suffix||'';if(reduce){el.textContent=target+suf;return}const dur=900,t0=performance.now();function frame(t){const k=Math.min(1,(t-t0)/dur),e=k===1?1:1-Math.pow(2,-10*k);el.textContent=Math.round(target*e)+suf;if(k<1)requestAnimationFrame(frame)}requestAnimationFrame(frame)}

  let openQA=null;
  function setOpen(qa,open){const h=qa.querySelector('h3 button'),ans=qa.querySelector('.ans');if(!h||!ans)return;qa.classList.toggle('open',open);h.setAttribute('aria-expanded',open?'true':'false');ans.style.maxHeight=open?(ans.scrollHeight+'px'):'0px'}
  [].slice.call(document.querySelectorAll('.qa')).forEach(qa=>{const h=qa.querySelector('h3 button'),ans=qa.querySelector('.ans');if(!h||!ans)return;h.setAttribute('aria-expanded','false');function toggle(){const willOpen=!qa.classList.contains('open');if(openQA&&openQA!==qa)setOpen(openQA,false);setOpen(qa,willOpen);openQA=willOpen?qa:null}h.addEventListener('click',toggle)});
  window.addEventListener('resize',()=>{if(openQA)setOpen(openQA,true)});


  (function(){
    const root=document.querySelector('.demo-shot');if(!root)return;
    const tabs=[].slice.call(root.querySelectorAll('.demo-tab')),panes=[].slice.call(root.querySelectorAll('.demo-stage .demo-pane'));
    const title=root.querySelector('#demoTitle'),cap=root.querySelector('#demoCaption'),bar=root.querySelector('.demo-progress i');
    const stage=root.querySelector('#demoStage');
    let idx=0,timer=0;
    if(!tabs.length||!panes.length)return;
    function fitScaled(){
      if(!stage)return;
      const w=stage.clientWidth;if(!w)return;
      const sc=w/1440;
      panes.forEach(function(pn){pn.style.transform='scale('+sc+')'});
    }
    fitScaled();
    if(window.ResizeObserver&&stage){new ResizeObserver(fitScaled).observe(stage)}
    window.addEventListener('resize',fitScaled);
    function paint(i){
      idx=(i+tabs.length)%tabs.length;
      tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===idx?'true':'false')});
      tabs.forEach(function(t,j){t.classList.toggle('on',j===idx)});
      panes.forEach(function(im,j){im.classList.toggle('on',j===idx);if(j===idx)im.removeAttribute('aria-hidden');else im.setAttribute('aria-hidden','true')});
      const t=tabs[idx];if(title)title.textContent=t.getAttribute('data-title')||'';if(cap)cap.textContent=t.getAttribute('data-note')||'';if(stage&&t.id)stage.setAttribute('aria-labelledby',t.id);
    }
    function stop(){if(timer){clearTimeout(timer);timer=0}if(bar)bar.classList.remove('run')}
    function start(){stop();if(reduce||document.hidden)return;if(bar){void bar.offsetWidth;bar.classList.add('run')}timer=setTimeout(function(){paint(idx+1);start()},4500)}
    function jump(i){paint(i);start()}
    tabs.forEach(function(t,j){t.addEventListener('click',function(){jump(j)})});
    tabs.forEach(function(t,j){t.addEventListener('keydown',function(e){if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();const n=(j+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[n].focus();jump(n)})});
    root.addEventListener('mouseenter',stop);root.addEventListener('mouseleave',start);
    root.addEventListener('focusin',stop);root.addEventListener('focusout',function(e){if(!root.contains(e.relatedTarget))start()});
    document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else start()});
    paint(0);start();
  })();


  (function(){
    const root=document.getElementById('story');if(!root)return;
    const scenes=[].slice.call(root.querySelectorAll('.scene')),tabs=[].slice.call(root.querySelectorAll('.stage-tab'));
    const typeEl=document.getElementById('typeText'),scanEl=document.getElementById('scanNum');
    const fullText=typeEl?typeEl.textContent.trim():'';
    let idx=0,timer=0,typer=0,countRaf=0,clickTimers=[];
    if(!scenes.length||!tabs.length)return;
    function clearAnims(){if(typer){clearInterval(typer);typer=0}if(countRaf){cancelAnimationFrame(countRaf);countRaf=0}while(clickTimers.length)clearTimeout(clickTimers.pop());root.classList.remove('armed','clicking')}
    function typePrompt(){if(!typeEl)return;if(typer){clearInterval(typer);typer=0}if(reduce){typeEl.textContent=fullText;return}typeEl.textContent='';let i=0;typeEl.textContent=fullText.slice(0,0);typer=setInterval(()=>{i++;typeEl.textContent=fullText.slice(0,i);if(i>=fullText.length){clearInterval(typer);typer=0;clickTimers.push(setTimeout(()=>root.classList.add('armed'),380));clickTimers.push(setTimeout(()=>root.classList.add('clicking'),900));clickTimers.push(setTimeout(()=>root.classList.remove('clicking'),1180));clickTimers.push(setTimeout(()=>root.classList.remove('armed'),1750))}},38)}
    function countTo(el,to,dur){const t0=performance.now();function step(t){const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
    function animateScan(){if(!scanEl)return;if(reduce){scanEl.textContent='128';return}scanEl.textContent='0';if(countRaf)cancelAnimationFrame(countRaf);const t0=performance.now();function step(t){const k=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-k,3);scanEl.textContent=Math.round(128*e);if(k<1)countRaf=requestAnimationFrame(step)}countRaf=requestAnimationFrame(step)}
    function animateResults(){const nums=[].slice.call(root.querySelectorAll('.res b[data-to]'));nums.forEach(el=>{const to=parseInt(el.getAttribute('data-to'),10)||0;if(reduce){el.textContent=to;return}el.textContent='0';const t0=performance.now();function step(t){const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)})}
    function paint(i){
      idx=(i+scenes.length)%scenes.length;clearAnims();
      scenes.forEach((sc,j)=>{sc.classList.toggle('on',j===idx);if(j===idx)sc.removeAttribute('aria-hidden');else sc.setAttribute('aria-hidden','true')});
      tabs.forEach((tb,j)=>{tb.classList.toggle('on',j===idx);tb.setAttribute('aria-selected',j===idx?'true':'false');const b=tb.querySelector('.bar');if(b){const n=b.cloneNode(true);b.parentNode.replaceChild(n,b)}});
      if(idx===0)typePrompt();else if(idx===1)animateScan();else animateResults();
    }
    function stop(){if(timer){clearTimeout(timer);timer=0}}
    function start(){stop();if(reduce||document.hidden||root.classList.contains('paused'))return;timer=setTimeout(()=>{paint(idx+1);start()},5200)}
    function jump(i){paint(i);start()}
    tabs.forEach((tb,j)=>tb.addEventListener('click',()=>jump(j)));
    tabs.forEach((tb,j)=>tb.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();const n=(j+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[n].focus();jump(n)}));
    root.addEventListener('mouseenter',()=>{root.classList.add('paused');stop()});
    root.addEventListener('mouseleave',()=>{if(!root.querySelector(':focus-visible')){root.classList.remove('paused');const b=root.querySelector('.stage-tab.on .bar');if(b){const n=b.cloneNode(true);b.parentNode.replaceChild(n,b)}start()}});
    root.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches(':focus-visible')){root.classList.add('paused');stop()}});
    root.addEventListener('focusout',()=>{if(!root.matches(':hover')&&!root.querySelector(':focus-visible')){root.classList.remove('paused');const b=root.querySelector('.stage-tab.on .bar');if(b){const n=b.cloneNode(true);b.parentNode.replaceChild(n,b)}start()}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
    paint(0);start();
  })();

  (function(){
    const root=document.querySelector('#controls .frow.four');if(!root)return;
    const cards=[].slice.call(root.querySelectorAll('.appwin')).map(function(w){
      const st=w.querySelector('.st-txt');
      return {w:w,typed:w.querySelector('.comp-typed'),nums:[].slice.call(w.querySelectorAll('[data-countto]')),st:st,idle:st?st.textContent:'',busy:w.getAttribute('data-busy')||'处理中…',text:w.getAttribute('data-type')||'',gen:0};
    });
    if(!cards.length||reduce)return;
    const CYCLE=7600,STARTS=[0,650,1300,1950],timers=[];
    function later(fn,ms){timers.push(setTimeout(fn,ms))}
    function clearTimers(){while(timers.length)clearTimeout(timers.pop())}
    function zeroFor(to){if(to.indexOf('%')>=0)return to.indexOf('.')>=0?'0.0%':'0%';return to.indexOf('.')>=0?'0.0':'0'}
    function countTo(el,to,dur,delay,card){
      const raw=to.replace('%',''),dec=raw.indexOf('.')>=0,suf=to.slice(raw.length),target=parseFloat(raw)||0,g=card.gen;
      later(function(){
        if(card.gen!==g)return;
        let t0=0;
        function step(t){
          if(card.gen!==g)return;
          if(!t0)t0=t;
          const k=Math.max(0,Math.min(1,(t-t0)/dur)),e=1-Math.pow(1-k,3),v=target*e;
          el.textContent=(dec?v.toFixed(1):Math.round(v))+suf;
          if(k<1)requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      },delay);
    }
    function prep(c){
      c.gen++;
      c.w.classList.add('pre');c.w.classList.remove('armed','clicking','sending');
      if(c.typed)c.typed.textContent='';
      if(c.st)c.st.textContent=c.idle;
      c.nums.forEach(function(el){el.textContent=zeroFor(el.getAttribute('data-countto'))});
    }
    function play(c,offset){
      prep(c);
      const text=c.text,T=text.length;
      const tType=offset+760,tClick=tType+T*72+340;
      later(function(){c.w.classList.add('armed')},tClick-520);
      for(let n=1;n<=T;n++)later((function(k){return function(){if(c.typed)c.typed.textContent=text.slice(0,k)}})(n),tType+(n-1)*72);
      later(function(){c.w.classList.add('clicking')},tClick);
      later(function(){
        c.w.classList.remove('clicking');
        c.w.classList.remove('pre');
        if(c.st)c.st.textContent=c.busy;
        c.nums.forEach(function(el,i){countTo(el,el.getAttribute('data-countto'),720,i*90,c)});
      },tClick+210);
      later(function(){c.w.classList.remove('armed')},tClick+900);
      later(function(){if(c.st)c.st.textContent=c.idle},tClick+1500);
      if(c.w.querySelector('.pkt')){
        later(function(){c.w.classList.add('sending')},tClick+60);
        later(function(){c.w.classList.remove('sending')},tClick+1700);
      }
    }
    let running=false;
    function loop(){
      clearTimers();
      cards.forEach(function(c,i){play(c,STARTS[i]||0)});
      timers.push(setTimeout(function(){if(running)loop()},CYCLE));
    }
    if('IntersectionObserver'in window){
      const io=new IntersectionObserver(function(es){
        es.forEach(function(e){
          if(e.isIntersecting){if(!running){running=true;loop()}}
          else{running=false;clearTimers()}
        });
      },{threshold:0.12});
      io.observe(root);
    }else{running=true;loop()}
  })();


  /* 首页能力卡：工作年限按月滚动 */
  (function(){
    const els=[].slice.call(document.querySelectorAll('[data-months]'));
    if(!els.length||reduce)return;
    function fmt(m){const mo=Math.max(0,Math.round(m));return Math.floor(mo/12)+'年'+(mo%12)+'个月'}
    function run(el){const to=parseInt(el.dataset.months,10)||0,t0=performance.now();function step(t){const k=Math.min(1,(t-t0)/760),e=1-Math.pow(1-k,3);el.textContent=fmt(to*e);if(k<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
    if(hasIO){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;run(e.target);io.unobserve(e.target)}),{threshold:.5});els.forEach(el=>io.observe(el))}
    else els.forEach(el=>el.textContent=fmt(parseInt(el.dataset.months,10)||0));
  })();

  /* 首页：三步筛简历横向故事滑块（自动播放，悬停/键盘聚焦暂停，支持触摸横滑） */
  (function(){
    const root=document.getElementById('howCard');
    if(!root)return;
    const tabs=[].slice.call(root.querySelectorAll('.how-tab'));
    const track=document.getElementById('howTrack');
    const thumb=document.getElementById('howThumb');
    const stage=document.getElementById('howStage');
    if(!tabs.length||!track||!stage)return;
    const slides=[].slice.call(track.children);
    let idx=0,timer=0,hover=false,kbdFocus=false,visible=!hasIO;

    function fitThumb(){
      const t=tabs[idx];if(!t||!thumb)return;
      thumb.style.width=t.offsetWidth+'px';
      thumb.style.transform='translateX('+t.offsetLeft+'px)';
    }
    function paint(i){
      idx=(i+tabs.length)%tabs.length;
      tabs.forEach((t,j)=>{const on=j===idx;t.classList.toggle('on',on);t.setAttribute('aria-selected',on?'true':'false')});
      track.style.transform='translateX(-'+(idx*100)+'%)';
      slides.forEach((s,j)=>{const on=j===idx;s.classList.toggle('on',on);s.setAttribute('aria-hidden',on?'false':'true')});
      stage.setAttribute('aria-labelledby',tabs[idx].id);
      fitThumb();
    }
    function stop(){if(timer){clearTimeout(timer);timer=0}root.classList.remove('playing')}
    function start(){
      stop();
      if(reduce||document.hidden||!visible||hover||kbdFocus)return;
      void root.offsetWidth;
      root.classList.add('playing');
      timer=setTimeout(function(){paint(idx+1);start()},5200);
    }
    function sync(){if(hover||kbdFocus)stop();else start()}
    function jump(i){if(i===idx)return;paint(i);start()}

    tabs.forEach(function(t,j){
      t.addEventListener('click',function(){jump(j)});
      t.addEventListener('keydown',function(e){
        if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
        e.preventDefault();
        const n=(j+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
        tabs[n].focus();jump(n);
      });
    });
    root.addEventListener('mouseenter',function(){hover=true;sync()});
    root.addEventListener('mouseleave',function(){hover=false;sync()});
    root.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches(':focus-visible')){kbdFocus=true;sync()}});
    root.addEventListener('focusout',function(e){if(root.contains(e.relatedTarget))return;kbdFocus=false;sync()});
    document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else sync()});
    window.addEventListener('resize',fitThumb);

    let tx=0,ty=0;
    stage.addEventListener('touchstart',function(e){if(e.touches.length!==1)return;tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
    stage.addEventListener('touchend',function(e){
      if(!tx)return;
      const t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;tx=0;
      if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){paint(idx+(dx<0?1:-1));start()}
    },{passive:true});

    if(hasIO){
      const vio=new IntersectionObserver(function(es){
        es.forEach(function(e){visible=e.isIntersecting;sync()});
      },{threshold:.35});
      vio.observe(root);
    }
    paint(0);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitThumb);
    if(visible)start();
  })();

  /* 首页首屏：工作台真实对话回放（章节可跳、可暂停、当前章节不重播） */
  (function(){
    const root=document.getElementById('heroDemo');if(!root)return;
    const turns=[].slice.call(root.querySelectorAll('.hd-turn'));
    const tabs=[].slice.call(root.querySelectorAll('.hd-tab'));
    const chips=[].slice.call(root.querySelectorAll('[data-hd-jump]'));
    const flows=[].slice.call(root.querySelectorAll('.hd-fpane'));
    const flowsWrap=root.querySelector('#hdFlows');
    const chat=root.querySelector('#hdChat');
    const typing=root.querySelector('#hdTyping');
    const ph=root.querySelector('#hdPh');
    const send=root.querySelector('#hdSend');
    const playBtn=root.querySelector('#hdPlay');
    const flowTag=root.querySelector('#hdFlowTag');
    const thumb=root.querySelector('#hdTabThumb');
    const tabsWrap=thumb&&thumb.parentElement;
    if(!turns.length||!tabs.length||!chat)return;
    const PH_ORIG=ph?ph.textContent:'';
    const prompts=turns.map(function(t){const u=t.querySelector('.hd-msg.user span');return u?u.textContent.trim():'';});
    const holds=[1400,1600,380];
    const flowLabels=['待开始','已看完128份','证据已打开'];
    let idx=0,playing=false,started=false,timers=[],typer=0,run=0,countRaf=0,scrollRaf=0;
    root.classList.add('hd-js');

    function clearTimers(){
      while(timers.length)clearTimeout(timers.pop());
      if(typer){clearInterval(typer);typer=0;}
      if(countRaf){cancelAnimationFrame(countRaf);countRaf=0;}
    }
    function later(fn,ms){const g=run;timers.push(setTimeout(function(){if(g===run)fn();},ms));}
    function setPlayBtn(label,finish){
      if(!playBtn)return;
      playBtn.textContent=label;
      playBtn.classList.toggle('finish',!!finish);
      playBtn.setAttribute('aria-label',label==='暂停'?'暂停自动回放':label==='继续'?'继续自动回放':'重新播放对话');
    }
    function fitThumb(){
      if(!thumb||!tabsWrap)return;
      const t=tabs[idx];if(!t)return;
      const r=t.getBoundingClientRect(),pr=tabsWrap.getBoundingClientRect();
      thumb.style.width=r.width+'px';
      thumb.style.transform='translateX('+(r.left-pr.left-tabsWrap.clientLeft)+'px)';
    }
    function setTab(i,focus){
      idx=i;
      tabs.forEach(function(t,j){const on=j===i;t.classList.toggle('on',on);t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;if(on&&focus)t.focus();});
      fitThumb();
    }
    function showFlow(i){
      const prev=flows.findIndex(function(f){return f.classList.contains('on');});
      if(prev!==i&&flowsWrap)flowsWrap.classList.toggle('rev',prev>i);
      flows.forEach(function(f,j){const on=j===i;f.classList.toggle('on',on);f.setAttribute('aria-hidden',on?'false':'true');});
      if(flowTag)flowTag.textContent=flowLabels[i]||'';
    }
    function scrollChat(){
      if(scrollRaf)cancelAnimationFrame(scrollRaf);
      scrollRaf=requestAnimationFrame(function(){
        scrollRaf=0;const top=chat.scrollHeight-chat.clientHeight;
        if(top<=0)return;
        chat.scrollTo({top:top,behavior:reduce?'auto':'smooth'});
      });
    }
    function resetInput(){
      if(ph){ph.classList.remove('typing');ph.textContent=PH_ORIG;}
      if(send)send.classList.remove('armed','clicking');
    }
    function hideTyping(){if(typing)typing.hidden=true;}
    function setCounts(turn){
      if(countRaf){cancelAnimationFrame(countRaf);countRaf=0;}
      if(!turn)return;
      [].slice.call(turn.querySelectorAll('[data-hdnum]')).forEach(function(el){el.textContent=el.dataset.hdnum;});
    }
    function zeroCounts(turn){
      if(!turn)return;
      [].slice.call(turn.querySelectorAll('[data-hdnum]')).forEach(function(el){el.textContent='0';});
    }
    function countUp(turn){
      if(!turn)return;
      if(countRaf){cancelAnimationFrame(countRaf);countRaf=0;}
      const items=[].slice.call(turn.querySelectorAll('[data-hdnum]')).map(function(el){return {el:el,to:parseInt(el.dataset.hdnum,10)||0};});
      items.forEach(function(it){it.el.textContent='0';});
      const t0=performance.now(),dur=680;
      function step(t){
        const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);
        items.forEach(function(it){it.el.textContent=Math.round(it.to*e);});
        if(k<1)countRaf=requestAnimationFrame(step);
        else{items.forEach(function(it){it.el.textContent=it.to;});countRaf=0;}
      }
      countRaf=requestAnimationFrame(step);
    }
    function finishTurnInstant(turn){
      if(!turn)return;
      if(turn.dataset.turn==='1'){
        turn.classList.add('on','ai-on');
        const crit=turn.querySelector('.hd-crit');if(crit)crit.classList.add('confirmed');
        const btn=turn.querySelector('.hd-crit-btn');if(btn)btn.classList.remove('clicking');
        turn.classList.add('batch-on');
        setCounts(turn);
      }
    }
    function resetTurn(turn){
      if(!turn)return;
      turn.classList.remove('on','ai-on','batch-on');
      const crit=turn.querySelector('.hd-crit');if(crit)crit.classList.remove('confirmed');
      const btn=turn.querySelector('.hd-crit-btn');if(btn)btn.classList.remove('clicking');
      if(turn.dataset.turn==='1')zeroCounts(turn);
    }
    function completeUpTo(i){
      clearTimers();run++;playing=false;hideTyping();resetInput();
      chat.classList.toggle('has-msg',i>=0);
      turns.forEach(function(t,j){
        const on=j<=i;t.classList.toggle('on',on);t.classList.toggle('ai-on',on);
        if(on&&j===1)finishTurnInstant(t);
      });
      if(i<1){
        const t1=turns[1];
        if(t1){const crit=t1.querySelector('.hd-crit');if(crit)crit.classList.remove('confirmed');t1.classList.remove('batch-on');zeroCounts(t1);}
      }
      showFlow(i);setTab(i);scrollChat();
      setPlayBtn(i===turns.length-1?'重播':'继续',i===turns.length-1);
    }
    function finishPlayback(){
      clearTimers();run++;playing=false;hideTyping();resetInput();
      setTab(turns.length-1);showFlow(turns.length-1);setPlayBtn('重播',true);
    }
    function nextTurn(i){
      if(idx!==i)return;
      if(i<turns.length-1)playTurn(i+1);else finishPlayback();
    }
    function showAiReply(i){
      hideTyping();
      const turn=turns[i];
      if(!turn)return;
      if(i===0){
        turn.classList.add('on','ai-on');showFlow(0);scrollChat();
        later(function(){nextTurn(0);},holds[0]);
      }else if(i===1){
        turn.classList.add('on','ai-on');showFlow(1);scrollChat();
        const crit=turn.querySelector('.hd-crit'),btn=turn.querySelector('.hd-crit-btn');
        later(function(){if(btn)btn.classList.add('clicking');},420);
        later(function(){if(crit)crit.classList.add('confirmed');if(btn)btn.classList.remove('clicking');},700);
        later(function(){turn.classList.add('batch-on');countUp(turn);scrollChat();},1100);
        later(function(){nextTurn(1);},1100+holds[1]);
      }else{
        turn.classList.add('on','ai-on');setTab(2);showFlow(2);scrollChat();
        later(finishPlayback,holds[2]);
      }
    }
    function playTurn(i){
      if(!turns[i])return;
      clearTimers();run++;
      playing=true;setPlayBtn('暂停',false);setTab(i);resetInput();hideTyping();
      for(let j=i;j<turns.length;j++)resetTurn(turns[j]);
      const turn=turns[i],txt=prompts[i]||'';
      if(ph){ph.classList.add('typing');ph.textContent='';}
      later(function(){
        if(!ph)return;
        let n=0;const per=Math.max(22,Math.min(34,Math.round(440/Math.max(1,txt.length))));
        typer=setInterval(function(){
          n++;ph.textContent=txt.slice(0,n);
          if(n>=txt.length){clearInterval(typer);typer=0;afterTyping();}
        },per);
      },100);
      function afterTyping(){
        later(function(){if(send)send.classList.add('armed');},120);
        later(function(){if(send)send.classList.add('clicking');},340);
        later(function(){
          if(send)send.classList.remove('armed','clicking');
          resetInput();turn.classList.add('on');chat.classList.add('has-msg');scrollChat();
        },570);
        later(function(){if(typing)typing.hidden=false;scrollChat();},870);
        later(function(){showAiReply(i);},1550);
      }
    }
    function manualJump(i){
      if(i===idx)return;
      started=true;
      completeUpTo(i);
    }
    function replay(){
      clearTimers();run++;playing=false;
      turns.forEach(resetTurn);
      resetInput();hideTyping();chat.classList.remove('has-msg');chat.scrollTop=0;
      showFlow(0);setTab(0);started=true;
      playTurn(0);
    }
    function onPlay(){
      if(playing){started=true;completeUpTo(idx);return;}
      if(playBtn&&playBtn.classList.contains('finish')){replay();return;}
      if(idx<turns.length-1){started=true;playTurn(idx+1);}else replay();
    }

    tabs.forEach(function(t,j){
      t.addEventListener('click',function(){manualJump(j);});
      t.addEventListener('keydown',function(e){
        if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'&&e.key!=='Home'&&e.key!=='End')return;
        e.preventDefault();
        let n=j;
        if(e.key==='ArrowRight')n=(j+1)%tabs.length;
        else if(e.key==='ArrowLeft')n=(j-1+tabs.length)%tabs.length;
        else if(e.key==='Home')n=0;else n=tabs.length-1;
        if(n!==idx)manualJump(n);
        tabs[n].focus();
      });
    });
    chips.forEach(function(b){b.addEventListener('click',function(){manualJump(parseInt(b.dataset.hdJump,10)||0);});});
    if(playBtn)playBtn.addEventListener('click',onPlay);
    window.addEventListener('resize',fitThumb);

    if(reduce){
      root.classList.add('hd-static');
      turns.forEach(function(t){t.classList.add('on','ai-on');});
      finishTurnInstant(turns[1]);
      showFlow(turns.length-1);setTab(turns.length-1);
      chat.scrollTop=0;
      return;
    }

    // 初始态：清空对话，等进入视口后自动播一遍
    turns.forEach(resetTurn);
    resetInput();hideTyping();chat.classList.remove('has-msg');showFlow(0);setTab(0);
    fitThumb();
    requestAnimationFrame(function(){if(tabsWrap)tabsWrap.classList.add('ready');});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitThumb);

    function startAuto(){
      if(started)return;started=true;
      setTimeout(function(){playTurn(0);},160);
    }
    if(hasIO){
      const io=new IntersectionObserver(function(es){
        es.forEach(function(e){if(e.isIntersecting){startAuto();io.disconnect();}});
      },{threshold:.28});
      io.observe(root);
    }else{startAuto();}
  })();

  const toast=document.getElementById('toast');let toastTimer;
  function say(msg){if(!toast)return;toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1900)}
  function copyText(txt){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(txt).then(()=>say('已复制：'+txt),()=>say('复制没成功，请手动选中复制'));return}const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:-1000px;left:0;opacity:0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);say(ok?'已复制：'+txt:'复制没成功，请手动选中复制')}
  [].slice.call(document.querySelectorAll('[data-copy]')).forEach(btn=>btn.addEventListener('click',()=>copyText(btn.getAttribute('data-copy'))));
  [].slice.call(document.querySelectorAll('[data-toast]')).forEach(btn=>btn.addEventListener('click',()=>say(btn.getAttribute('data-toast'))));
})();
