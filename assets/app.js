(function () {
  'use strict';
  var KEY = 'gamealarm.settings.v1';
  var data = null;
  var state = load();
  var tab = 'all';
  var gameTab = (new URLSearchParams(location.search)).get('game') || 'all';

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.games && s.types) return s;
    } catch (e) {}
    return { games: {}, types: { update: true, maint: true, coupon: true, pickup: true }, saved: false };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'style') n.setAttribute('style', attrs[k]);
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var TYPE_LABEL = { update: '업데이트', maint: '점검', coupon: '쿠폰', pickup: '픽업·이벤트' };

  function fmtDate(iso) {
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var label = (+p[1]) + '월 ' + (+p[2]) + '일';
    if (d > today) label += ' 예정';
    if (+p[0] !== today.getFullYear()) label = p[0] + '년 ' + label;
    return label;
  }
  function gameById(id) {
    for (var i = 0; i < data.games.length; i++) if (data.games[i].id === id) return data.games[i];
  }
  function pickedCount() {
    return Object.keys(state.games).filter(function (k) { return state.games[k]; }).length;
  }

  function renderGames() {
    var box = document.getElementById('games');
    box.innerHTML = '';
    data.games.forEach(function (g) {
      box.appendChild(el('button', {
        type: 'button', class: 'game', 'aria-pressed': state.games[g.id] ? 'true' : 'false',
        onclick: function () { state.games[g.id] = !state.games[g.id]; save(); renderAll(); }
      }, [
        el('img', { class: 'gimg', src: g.image, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' }),
        el('span', { class: 'gbody' }, [
          el('span', { class: 'gname', text: g.name }),
          el('span', { class: 'gsub', text: g.sub })
        ]),
        el('span', { class: 'gcheck', 'aria-hidden': 'true', text: '✓' })
      ]));
    });
    document.getElementById('count').textContent = pickedCount() + '개';
  }
  function renderTypes() {
    var box = document.getElementById('types');
    box.innerHTML = '';
    data.types.forEach(function (t) {
      box.appendChild(el('button', {
        type: 'button', class: 'chip', 'aria-pressed': state.types[t.id] ? 'true' : 'false', text: t.label,
        onclick: function () { state.types[t.id] = !state.types[t.id]; save(); renderAll(); }
      }));
    });
  }
  function renderCta() {
    var n = pickedCount();
    var b = document.getElementById('cta');
    b.disabled = n === 0;
    b.querySelector('span').textContent = n ? n + '개 게임 알림 받기' : '게임을 골라주세요';
  }
  function renderTabs() {
    var box = document.getElementById('tabs');
    box.innerHTML = '';
    [['all', '전체'], ['update', '업데이트'], ['maint', '점검'], ['coupon', '쿠폰'], ['pickup', '픽업·이벤트']].forEach(function (t) {
      box.appendChild(el('button', {
        type: 'button', class: 'tab', 'aria-pressed': tab === t[0] ? 'true' : 'false', text: t[1],
        onclick: function () { tab = t[0]; renderFeed(); renderTabs(); }
      }));
    });
  }
  function feedGames() {
    var n = pickedCount();
    return data.games.filter(function (g) { return !n || state.games[g.id] || g.id === gameTab; });
  }
  function renderGameTabs() {
    var box = document.getElementById('gametabs');
    box.innerHTML = '';
    var gs = feedGames();
    if (gameTab !== 'all' && !gs.some(function (g) { return g.id === gameTab; })) gameTab = 'all';
    var opts = [{ id: 'all', name: pickedCount() ? '내 게임 전체' : '모든 게임' }].concat(gs);
    opts.forEach(function (g) {
      var on = gameTab === g.id;
      box.appendChild(el('button', {
        type: 'button', class: 'gtab', 'aria-pressed': on ? 'true' : 'false',
        onclick: function () {
          gameTab = g.id;
          var u = new URL(location.href);
          if (g.id === 'all') u.searchParams.delete('game'); else u.searchParams.set('game', g.id);
          history.replaceState(null, '', u);
          renderGameTabs(); renderFeed();
        }
      }, [
        g.color ? el('span', { class: 'dot', style: 'background:' + g.color, 'aria-hidden': 'true' }) : null,
        el('span', { text: g.name })
      ]));
    });
  }
  function renderFeed() {
    var box = document.getElementById('feed');
    box.innerHTML = '';
    var n = pickedCount();
    var one = gameTab !== 'all' ? gameById(gameTab) : null;
    document.getElementById('feedtitle').textContent = one ? one.name + ' 소식' : (n ? '내 소식' : '전체 소식');
    var banner = document.getElementById('banner');
    banner.innerHTML = '';
    banner.hidden = !one;
    if (one) {
      banner.appendChild(el('img', { src: one.image, alt: one.name + ' 대표 이미지', referrerpolicy: 'no-referrer' }));
      banner.appendChild(el('a', { class: 'credit', href: one.video, rel: 'noopener', target: '_blank', text: '이미지: ' + one.credit + ' 영상' }));
    }
    var list = data.news.filter(function (it) {
      if (one && it.game !== one.id) return false;
      if (!one && n && !state.games[it.game]) return false;
      if (tab !== 'all' && it.type !== tab) return false;
      return true;
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!list.length) {
      box.appendChild(el('p', { class: 'empty', text: '아직 새 소식이 없어요. 새 소식이 나오면 여기에 올라와요.' }));
      return;
    }
    list.forEach(function (it) {
      var g = gameById(it.game);
      var copyBtn;
      box.appendChild(el('article', { class: 'item' }, [
        el('div', { class: 'meta' }, [
          el('span', { class: 'dot', style: 'background:' + g.color, 'aria-hidden': 'true' }),
          el('span', { class: 'gtag', text: g.name }),
          el('span', { class: 'badge b-' + it.type, text: TYPE_LABEL[it.type] }),
          el('span', { class: 'date', text: fmtDate(it.date) })
        ]),
        el('h3', { text: it.title }),
        el('p', { text: it.summary }),
        it.code ? el('div', { class: 'coupon' }, [
          el('code', { text: it.code }),
          (copyBtn = el('button', {
            type: 'button', class: 'copy', text: '복사',
            onclick: function () {
              var done = function () { copyBtn.textContent = '복사됨'; };
              if (navigator.clipboard) navigator.clipboard.writeText(it.code).then(done, done); else done();
            }
          }))
        ]) : null,
        el('a', { class: 'more', href: 'news/' + it.id + '.html', text: '3줄 요약 보기 ›' })
      ]));
    });
  }
  function renderAll() { renderGames(); renderTypes(); renderCta(); renderGameTabs(); renderFeed(); }

  document.getElementById('cta').addEventListener('click', function () {
    state.saved = true; save();
    var t = document.getElementById('toast');
    t.hidden = false;
    t.textContent = '고른 게임을 저장했어요. 이제 아래 "내 소식"에 이 게임들 소식만 보여요. 휴대폰 알림 기능은 곧 열려요.';
    document.getElementById('feedtitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  fetch('data/news.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    data = d; renderAll(); renderTabs();
  }).catch(function () {
    document.getElementById('feed').innerHTML = '<p class="empty">소식을 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p>';
  });
})();
