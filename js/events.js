/* =====================================================================
   오늘의 이벤트 목록 (events.html) — data/landings.json 의 진행 중 랜딩을 카드로
   마감 임박 순 · 마감일 없는 이벤트는 뒤로. 카드마다 카운트다운, 0 이 되면 카드가 사라집니다.
   ===================================================================== */
(function () {
  'use strict';
  var FUND = { operating: '운전자금', facility: '시설자금', export: '수출자금', refinance: '대환대출', startup: '창업·기술자금' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lpHref(l) { return /^[a-z0-9-]{3,60}$/.test(l.path || '') ? './' + l.path + '.html' : './today.html?c=' + encodeURIComponent(l.code); }
  function endOf(l) { return l.deadline || l.expiresAt || null; }
  function kst(iso) {
    var d = new Date(Date.parse(iso) + 9 * 3600e3);
    return (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일(' + '일월화수목금토'.charAt(d.getUTCDay()) + ') ' + ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2);
  }
  function left(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400);
    return (d ? d + '일 ' : '') + ('0' + Math.floor(s % 86400 / 3600)).slice(-2) + ':' + ('0' + Math.floor(s % 3600 / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2);
  }
  var items = [];
  function card(l) {
    var p = l.program || {};
    var row = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
    return '<article class="ev-card" data-code="' + esc(l.code) + '">' +
      '<div class="ev-top"><div class="ev-badges"><span class="ev-fund">' + esc(FUND[l.fund] || '정책자금') + '</span>' + (l.badge ? '<span class="ev-badge">' + esc(l.badge) + '</span>' : '') + '</div>' +
      '<h3>' + esc(l.headline || l.title) + '</h3>' + (l.sub ? '<p class="ev-sub">' + esc(l.sub) + '</p>' : '') +
      (l.deadline ? '<div class="ev-cd"><small>마감까지</small><b data-left="' + esc(l.deadline) + '">' + left(Date.parse(l.deadline) - Date.now()) + '</b></div>' : '') + '</div>' +
      '<div class="ev-body"><dl class="ev-meta">' + row('공고', p.name) + row('기관', p.agency) + row('한도', p.amount) + row('혜택', l.benefit) + row('마감', l.deadline ? kst(l.deadline) : '상시 · 예산 소진 시') + '</dl>' +
      '<a class="ev-go" href="' + lpHref(l) + '">' + esc(l.cta || '자세히 보고 무료 확인') + '</a></div></article>';
  }
  function render() {
    var now = Date.now();
    var live = items.filter(function (l) { var e = endOf(l); return !l.hidden && (!e || Date.parse(e) > now); })
      .sort(function (a, b) { var x = a.deadline ? Date.parse(a.deadline) : Infinity, y = b.deadline ? Date.parse(b.deadline) : Infinity; return x - y || String(b.publishedAt).localeCompare(String(a.publishedAt)); });
    var box = document.querySelector('[data-events]');
    box.style.setProperty('--cols', live.length === 1 ? '1' : '2');
    box.innerHTML = live.length ? live.map(card).join('')
      : '<p class="el-empty">지금 진행 중인 이벤트가 없습니다.<br>새 숏폼 이벤트가 열리면 이곳에 바로 올라옵니다.<br><a href="./funds-open.html">진행 중인 정책자금 보기</a></p>';
    document.querySelectorAll('[data-events-count]').forEach(function (n) { n.textContent = String(live.length); });
  }
  function tick() {
    var gone = false;
    document.querySelectorAll('[data-left]').forEach(function (b) {
      var ms = Date.parse(b.getAttribute('data-left')) - Date.now();
      if (ms <= 0) gone = true; else b.textContent = left(ms);
    });
    if (gone) render();
  }
  function boot() {
    if (!document.querySelector('[data-events]')) return;
    fetch('./data/landings.json?v=' + Math.floor(Date.now() / 6e4), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (j) {
        var it = (j && j.items) || {};
        items = Object.keys(it).map(function (k) { return it[k]; }).filter(function (l) { return l && l.code; });
        render();
        setInterval(tick, 1000);
      });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
