/* ========================================================================
   BOSS智能筛选 · 首页交互（只在 index.html 加载）
   1) 规矩02：通过 / 待人工核实 / 淘汰 三屏横向滑块（自动轮播可暂停）
   2) 规矩03：待人工核实小演示（点击通过/淘汰，盖章、切下一项、写台账）
   ======================================================================== */
(function () {
  'use strict';
  var reduceQ = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 规矩02：三屏横向滑块 ---------------- */
  (function initQuote() {
    var quote = document.getElementById('hxQuote');
    if (!quote) return;
    var track = document.getElementById('hxQTrack');
    var stage = document.getElementById('hxQStage');
    var ind = document.getElementById('hxQInd');
    var tabs = Array.prototype.slice.call(quote.querySelectorAll('.hx-q-tab'));
    var panes = Array.prototype.slice.call(quote.querySelectorAll('.hx-q-pane'));
    if (!track || !stage || !tabs.length || !panes.length) return;

    var TOTAL = tabs.length;
    var Q_MS = 5400;
    var idx = 0;
    var inView = false;
    var hovered = false;
    var focused = false;
    var timer = null;
    var startAt = 0;
    var remaining = Q_MS;

    function placeIndicator(animate) {
      var t = tabs[idx];
      if (!t || !ind) return;
      if (!animate) ind.style.transition = 'none';
      ind.style.width = t.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + t.offsetLeft + 'px)';
      if (!animate) {
        void ind.offsetWidth;
        ind.style.transition = '';
      }
    }

    function stopTimer() {
      if (timer) { clearTimeout(timer); timer = null; }
    }

    function syncCycle(restart) {
      if (reduceQ || !inView) {
        quote.classList.remove('playing', 'paused');
        stopTimer();
        return;
      }
      if (restart) {
        remaining = Q_MS;
        startAt = 0;
        quote.classList.remove('playing', 'paused');
        void quote.offsetWidth;
        quote.classList.add('playing');
      }
      if (hovered || focused) {
        if (!quote.classList.contains('playing')) quote.classList.add('playing');
        quote.classList.add('paused');
        if (startAt) {
          remaining = Math.max(200, Q_MS - (performance.now() - startAt));
          startAt = 0;
        }
        stopTimer();
        return;
      }
      quote.classList.remove('paused');
      if (!quote.classList.contains('playing')) {
        quote.classList.add('playing');
        remaining = Q_MS;
      }
      if (remaining <= 0) remaining = Q_MS;
      startAt = performance.now();
      stopTimer();
      timer = setTimeout(function () {
        startAt = 0;
        if (!inView || hovered || focused || reduceQ) return;
        go((idx + 1) % TOTAL, { auto: true });
      }, remaining);
    }

    function go(next, opts) {
      opts = opts || {};
      next = ((next % TOTAL) + TOTAL) % TOTAL;
      if (next === idx) {
        if (opts.user) return; // 点击当前已激活的标签：不重播、不重置
        return;
      }
      idx = next;
      tabs.forEach(function (t, i) {
        var on = i === idx;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panes.forEach(function (p, i) {
        var on = i === idx;
        p.classList.toggle('on', on);
        p.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      track.style.transform = 'translateX(-' + (idx * 100) + '%)';
      stage.setAttribute('aria-labelledby', tabs[idx].id);
      placeIndicator(true);
      syncCycle(true);
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        if (i === idx) return;
        go(i, { user: true });
      });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (idx + 1) % TOTAL;
        else if (e.key === 'ArrowLeft') n = (idx - 1 + TOTAL) % TOTAL;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = TOTAL - 1;
        if (n === null) return;
        e.preventDefault();
        go(n, { user: true });
        tabs[n].focus();
      });
    });

    quote.addEventListener('mouseenter', function () {
      hovered = true;
      syncCycle(false);
    });
    quote.addEventListener('mouseleave', function () {
      hovered = false;
      syncCycle(false);
    });
    quote.addEventListener('focusin', function () {
      focused = true;
      syncCycle(false);
    });
    quote.addEventListener('focusout', function (e) {
      if (e.relatedTarget && quote.contains(e.relatedTarget)) return;
      focused = false;
      syncCycle(false);
    });

    /* 触摸横滑（不拦截页面上下滚动） */
    var touchX = 0, touchY = 0, touching = false;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      touching = true;
      touchX = e.clientX;
      touchY = e.clientY;
    });
    stage.addEventListener('pointerup', function (e) {
      if (!touching) return;
      touching = false;
      var dx = e.clientX - touchX;
      var dy = e.clientY - touchY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        go(idx + (dx < 0 ? 1 : -1), { user: true });
      }
    });
    stage.addEventListener('pointercancel', function () { touching = false; });

    /* 进入视口才自动轮播，离开即停 */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var vis = en.isIntersecting && en.intersectionRatio >= 0.3;
          if (vis === inView) return;
          inView = vis;
          syncCycle(vis);
        });
      }, { threshold: [0, 0.3, 0.6] });
      io.observe(quote);
    } else {
      inView = true;
      syncCycle(true);
    }

    placeIndicator(false);
    window.addEventListener('resize', function () { placeIndicator(false); });
    if ('ResizeObserver' in window) {
      try { new ResizeObserver(function () { placeIndicator(false); }).observe(tabs[0].parentNode); } catch (err) {}
    }
  })();

  /* ---------------- 规矩03：待人工核实演示 ---------------- */
  (function initDecide() {
    var root = document.getElementById('hxDecide');
    if (!root) return;
    var stage = document.getElementById('hxDcStage');
    var card = document.getElementById('hxDcCard');
    var done = document.getElementById('hxDcDone');
    var leftEl = document.getElementById('hxDcLeft');
    var dotsEl = document.getElementById('hxDcDots');
    var hint = document.getElementById('hxDcHint');
    var summary = document.getElementById('hxDcSummary');
    if (!stage || !card || !done || !leftEl || !dotsEl || !hint || !summary) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dots = Array.prototype.slice.call(dotsEl.children);
    var HINT = '点一下，替这个示例做个决定';

    var items = [
      {
        name: '李*', sub: '大客户销售 · 匹配74', flag: '待确认',
        issue: '两段时间重叠',
        quote: '2022.04–2023.02 销售经理 · A公司<br>2023.01–2024.08 大客户销售 · B公司',
        why: '简历没说明重叠原因，需要你看一眼。'
      },
      {
        name: '陈*', sub: '销售主管 · 匹配68', flag: '待确认',
        issue: '学历信息不完整',
        quote: '教育经历：某大学 · 本科<br>起止时间：未填写',
        why: '缺毕业时间，无法确认“本科及以上”。'
      },
      {
        name: '周*', sub: '大客户销售 · 匹配71', flag: '待确认',
        issue: '空档18个月，无说明',
        quote: '2022.03–2023.09 经历未填写<br>空档18个月，无说明',
        why: '空档较长且无说明，可能影响判断。'
      }
    ];

    var idx = 0;
    var busy = false;
    var picks = [];

    function paintDots() {
      dots.forEach(function (d, i) {
        d.classList.toggle('on', idx < items.length && i === idx);
        d.classList.toggle('done', i < idx);
      });
    }

    function setLeft() {
      leftEl.textContent = String(Math.max(0, items.length - idx));
    }

    function renderCard(animateIn) {
      var it = items[idx];
      if (!it) return;
      card.innerHTML =
        '<div class="hx-dc-top"><span class="hx-dc-name">' + it.name + '</span><span class="hx-dc-sub">' + it.sub + '</span><span class="hx-dc-flag">' + it.flag + '</span></div>' +
        '<div class="hx-dc-issue"><i>!</i>' + it.issue + '</div>' +
        '<div class="hx-dc-quote">' + it.quote + '</div>' +
        '<p class="hx-dc-why">' + it.why + '</p>' +
        '<div class="hx-dc-actions">' +
          '<button type="button" class="hx-dc-btn ok" data-dc="pass">通过</button>' +
          '<button type="button" class="hx-dc-btn no" data-dc="reject">淘汰</button>' +
          '<span class="hx-dc-by">你来定</span>' +
        '</div>';
      card.classList.remove('pick-pass', 'pick-reject', 'leaving', 'enter');
      if (animateIn) {
        void card.offsetWidth;
        card.classList.add('enter');
      }
    }

    function nextStep() {
      idx += 1;
      setLeft();
      paintDots();
      if (idx >= items.length) {
        card.hidden = true;
        card.classList.remove('enter', 'leaving', 'pick-pass', 'pick-reject');
        var pass = picks.filter(function (p) { return p === 'pass'; }).length;
        var reject = picks.length - pass;
        summary.textContent = '本批示例：' + pass + '项通过 · ' + reject + '项淘汰，已写进本机台账';
        done.hidden = false;
        hint.textContent = '演示完成：真实程序会把每一次决定记入台账';
        busy = false;
        return;
      }
      card.hidden = false;
      done.hidden = true;
      renderCard(true);
      hint.textContent = HINT;
      busy = false;
    }

    function resetDemo() {
      idx = 0;
      picks = [];
      busy = false;
      done.hidden = true;
      card.hidden = false;
      renderCard(true);
      setLeft();
      paintDots();
      hint.textContent = HINT;
    }

    stage.addEventListener('click', function (e) {
      var reset = e.target.closest ? e.target.closest('[data-dc-reset]') : null;
      if (reset) {
        resetDemo();
        return;
      }
      var btn = e.target.closest ? e.target.closest('[data-dc]') : null;
      if (!btn || busy || idx >= items.length) return;
      var action = btn.getAttribute('data-dc');
      busy = true;
      picks.push(action);
      var picked = items[idx];
      if (reduce) {
        nextStep();
        return;
      }
      card.classList.add(action === 'pass' ? 'pick-pass' : 'pick-reject');
      hint.textContent = action === 'pass' ? picked.name + ' 已标为通过' : picked.name + ' 已标为淘汰';
      setTimeout(function () {
        card.classList.add('leaving');
        setTimeout(nextStep, 260);
      }, 500);
    });

    /* 初始化：用同一份数据渲染第一张卡，保证与后续卡片结构一致 */
    renderCard(false);
    setLeft();
    paintDots();
  })();
})();
