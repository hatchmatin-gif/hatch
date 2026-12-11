(() => {
  const S = window.SITE, A = window.ART, O = S.org, I = A.icon;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = $('#app');
  const telHref = 'tel:' + O.tel.replace(/[^0-9]/g, '');

  /* ---------- 저장소 (게시글·회원은 브라우저 localStorage에 저장) ---------- */
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem('hc_' + k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem('hc_' + k, JSON.stringify(v)),
  };
  const user = () => store.get('user', null);

  const posts = (bo) => {
    const seed = (S.boards[bo] || []).map(([date, title], i) => ({
      id: 's' + i, date, title, author: '관리자', views: 30 + ((i * 37) % 90),
      body: `${title}에 대한 안내입니다.\n\n자세한 사항은 대표전화 ${O.tel}로 문의해 주시기 바랍니다.`,
    }));
    return [...store.get('posts_' + bo, []), ...seed].sort((a, b) => b.date.localeCompare(a.date));
  };

  const pageById = (id) => {
    for (const g of S.menu) { const it = g.items.find((x) => x.id === id); if (it) return { group: g, item: it }; }
    return null;
  };

  /* ---------- 공통 헤더 ---------- */
  document.title = O.name;
  $('.logo-mark').innerHTML = A.mark;
  $$('[data-org]').forEach((el) => { el.textContent = O[el.dataset.org]; });
  $('.m-toggle').innerHTML = I.menu + I.close;

  const gnb = $('.gnb-list');
  gnb.innerHTML = `<li class="gnb-home"><a href="#/" class="gnb-a">HOME</a></li>` + S.menu.map((g, gi) => `
    <li class="gnb-item">
      <a href="#/page/${g.items[0].id}" class="gnb-a" data-g="${gi}">${esc(g.title)}<span class="gnb-caret">${I.plus}</span></a>
      <ul class="gnb-sub">${g.items.map((it) => `<li><a href="#/page/${it.id}">${esc(it.title)}</a></li>`).join('')}</ul>
    </li>`).join('');

  const mobile = () => window.matchMedia('(max-width: 800px)').matches;
  gnb.addEventListener('click', (e) => {
    const a = e.target.closest('.gnb-a[data-g]');
    if (a && mobile()) {
      e.preventDefault();
      const li = a.parentElement, open = li.classList.contains('open');
      $$('.gnb-item.open').forEach((x) => x.classList.remove('open'));
      if (!open) li.classList.add('open');
    }
  });
  const toggle = $('.m-toggle');
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  });

  $('#bookmark').addEventListener('click', (e) => {
    e.preventDefault();
    alert(`${/Mac/.test(navigator.platform) ? 'Cmd' : 'Ctrl'} + D 키를 눌러 즐겨찾기에 추가하세요.`);
  });

  /* ---------- 푸터 ---------- */
  $('#ft-info').innerHTML = `
    <li>${esc(O.foundation)} ${esc(O.name)}</li><li>대표 ${esc(O.ceo)}</li><li class="end">개인정보 보호관리자 ${esc(O.privacyOfficer)}</li><li class="brk end" aria-hidden="true"></li>
    <li>대표전화 <a href="${telHref}">${esc(O.tel)}</a></li><li>이메일 <a href="mailto:${esc(O.email)}">${esc(O.email)}</a></li>
    <li>${esc(O.address)}</li>`;
  $('#ft-copy').textContent = `© ${new Date().getFullYear()} ${O.name}. All rights reserved.`;
  $('#go-top').innerHTML = I.up + '<span>맨 위로</span>';
  $('#go-top').addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* 모바일 하단 상담 바 */
  $('#m-call').innerHTML = `
    <a href="${telHref}" class="mc-tel">${I.phone}<span>입소상담 ${esc(O.tel)}</span></a>
    <a href="#/page/location" class="mc-map">${I.pin}<span>오시는길</span></a>`;

  const renderAuth = () => {
    const u = user();
    $('#tnb-auth').innerHTML = u
      ? `<li><span>${esc(u.name)}님</span></li><li><a href="#" id="logout">로그아웃</a></li>`
      : `<li><a href="#/login">로그인</a></li><li><a href="#/register">회원가입</a></li>`;
    const lo = $('#logout');
    if (lo) lo.onclick = (e) => { e.preventDefault(); store.set('user', null); renderAuth(); route(); };
  };

  /* ---------- 달력 ---------- */
  const calendar = (y, m, big) => {
    const first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
    const t = new Date(), today = t.getFullYear() === y && t.getMonth() === m ? t.getDate() : -1;
    let cells = '', d = 1;
    const list = [];
    for (let r = 0; r < 6 && d <= last; r++) {
      cells += '<tr>';
      for (let c = 0; c < 7; c++) {
        if ((r === 0 && c < first) || d > last) { cells += '<td></td>'; continue; }
        const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const ev = S.events[key];
        if (ev) list.push([d, ev]);
        const cls = [c === 0 ? 'sun' : c === 6 ? 'sat' : '', d === today ? 'today' : '', ev ? 'has-ev' : ''].join(' ').trim();
        cells += `<td class="${cls}"${ev ? ` title="${esc(ev)}"` : ''}><span>${d}</span>${big && ev ? `<em>${esc(ev)}</em>` : ''}</td>`;
        d++;
      }
      cells += '</tr>';
    }
    return `
      <div class="cal ${big ? 'cal-big' : ''}" data-y="${y}" data-m="${m}">
        <div class="cal-head">
          <button class="cal-nav prev" data-d="-1" aria-label="이전 달">${I.arrow}</button>
          <strong>${y}년 ${m + 1}월</strong>
          <button class="cal-nav" data-d="1" aria-label="다음 달">${I.arrow}</button>
        </div>
        <table><thead><tr>${['일', '월', '화', '수', '목', '금', '토'].map((w, i) => `<th class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</th>`).join('')}</tr></thead>
        <tbody>${cells}</tbody></table>
        ${!big ? `<ul class="cal-list">${list.length ? list.map(([dd, ev]) => `<li><b>${m + 1}.${dd}</b>${esc(ev)}</li>`).join('') : '<li class="none">이번 달 일정이 없습니다</li>'}</ul>` : ''}
      </div>`;
  };
  app.addEventListener('click', (e) => {
    const b = e.target.closest('.cal-nav');
    if (!b) return;
    const box = b.closest('.cal');
    const dt = new Date(+box.dataset.y, +box.dataset.m + +b.dataset.d, 1);
    box.outerHTML = calendar(dt.getFullYear(), dt.getMonth(), box.classList.contains('cal-big'));
  });

  /* ---------- 메인 배너 ---------- */
  const slide = (s) => `
    <div class="hero">
      <div class="hero-art">${A.sunroom(s.art)}</div>
      <div class="hero-txt">
        <h2>${s.title.map((l) => `<span>${esc(l)}</span>`).join('')}</h2>
        <p>${esc(s.desc)}</p>
        <a href="${s.href}" class="btn-pill">${esc(s.cta)}${I.arrow}</a>
      </div>
    </div>`;

  let sliderTimer;
  const initSlider = () => {
    const box = $('.slider'); if (!box) return;
    const slides = $$('.slide', box), dots = $$('.dot', box);
    let cur = 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = (n) => {
      n = (n + slides.length) % slides.length;
      if (n === cur) return;
      slides[cur].classList.remove('on'); slides[n].classList.add('on');
      slides.forEach((s, i) => s.setAttribute('aria-hidden', i !== n));
      dots.forEach((d, i) => d.setAttribute('aria-current', i === n));
      cur = n;
    };
    const restart = () => { clearInterval(sliderTimer); if (!reduce) sliderTimer = setInterval(() => go(cur + 1), 6000); };
    $('.sl-prev', box).onclick = () => { go(cur - 1); restart(); };
    $('.sl-next', box).onclick = () => { go(cur + 1); restart(); };
    dots.forEach((d, i) => (d.onclick = () => { go(i); restart(); }));
    box.addEventListener('mouseenter', () => clearInterval(sliderTimer));
    box.addEventListener('mouseleave', restart);
    restart();
  };

  /* ---------- 최근글 ---------- */
  const latest = (bo, title, ico) => `
    <div class="latest">
      <div class="latest-head"><h3><span class="ico">${I[ico]}</span>${esc(title)}</h3><a href="#/page/${bo}" class="more" aria-label="${esc(title)} 더보기">더보기${I.plus}</a></div>
      <ul>${posts(bo).slice(0, 5).map((p) => `<li><a href="#/page/${bo}/${p.id}"><span class="t">${esc(p.title)}</span><time>${p.date.slice(5).replace('-', '.')}</time></a></li>`).join('')}</ul>
    </div>`;

  /* ---------- 메인 ---------- */
  const home = () => {
    const now = new Date();
    app.innerHTML = `
      <div class="wrap home">
        <section class="slider" aria-label="메인 배너" aria-roledescription="carousel">
          ${O.slides.map((s, i) => `<div class="slide ${i ? '' : 'on'}" aria-hidden="${!!i}">${slide(s)}</div>`).join('')}
          <div class="sl-ctrl">
            <button class="sl-prev" aria-label="이전 배너">${I.arrow}</button>
            <div class="dots">${O.slides.map((_, i) => `<button class="dot" aria-label="${i + 1}번 배너" aria-current="${!i}"></button>`).join('')}</div>
            <button class="sl-next" aria-label="다음 배너">${I.arrow}</button>
          </div>
        </section>

        <section class="quick" aria-label="바로가기">
          <a href="#/page/greeting" class="q q1">
            <span class="q-ico">${I.home}</span>
            <span class="q-body"><strong><span class="hide-m">${esc(O.short)}</span>요양원 소개</strong><span class="q-desc">우리 집처럼 아늑한 곳에서<br>따뜻한 손길로 보살펴 드립니다</span></span>
            <span class="q-more">자세히 보기${I.arrow}</span>
          </a>
          <a href="#/page/overview" class="q q2"><span class="q-ico">${I.building}</span><span class="q-body"><strong>시설개요현황</strong><span class="q-desc">설립목적과 시설 규모</span></span></a>
          <a href="#/page/tour" class="q q3"><span class="q-ico">${I.gallery}</span><span class="q-body"><strong>시설둘러보기</strong><span class="q-desc">생활실과 정원 사진</span></span></a>
        </section>

        <section class="main-grid">
          <div class="tiles">
            <a href="#/page/guide" class="tile t1"><span class="t-ico">${I.home}</span><h3>요양원 안내</h3><p>시설 소개와<br>입소 안내</p><span class="t-go">${I.arrow}</span></a>
            <a href="#/page/photo" class="tile t2"><span class="t-ico">${I.gallery}</span><h3>활동사진</h3><p>어르신들의<br>즐거운 하루</p><span class="t-go">${I.arrow}</span></a>
            <div class="tile t3"><span class="t-ico">${I.phone}</span><h3>입소상담문의</h3>
              <a class="tel" href="${telHref}">${esc(O.tel)}</a><p>${esc(O.hours)}</p></div>
            <a href="#/page/location" class="tile t4"><span class="t-ico">${I.pin}</span><h3>오시는길</h3><p>지도와<br>교통 안내</p><span class="t-go">${I.arrow}</span></a>
          </div>

          <div class="news">
            <h2 class="sec-tit">새소식</h2>
            ${latest('notice', '공지사항', 'notice')}
            ${latest('news', '요양원 소식', 'news')}
          </div>

          <div class="side">
            <h2 class="sec-tit"><a href="#/page/schedule">행사일정</a></h2>
            ${calendar(now.getFullYear(), now.getMonth(), false)}
            <a href="#/page/meal" class="meal-bn"><span class="t-ico">${I.meal}</span>
              <span class="meal-txt"><strong>주간식단표</strong><span>제철 재료로 만든 건강한 식단</span></span>${I.arrow}</a>
            <ul class="partners" aria-label="관련 기관"><li>○○구청</li><li>국민건강보험</li><li>노인장기요양보험</li></ul>
          </div>
        </section>
      </div>`;
    initSlider();
  };

  /* ---------- 서브 페이지 컨텐츠 ---------- */
  const table = (rows, head) => `<table class="tbl">${head ? `<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : ''}
    <tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i === 0 && !head ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;

  const tabs = (labels, panels) => `
    <div class="tabs"><div class="tab-btns" role="tablist">${labels.map((l, i) => `<button role="tab" aria-selected="${!i}" data-i="${i}">${esc(l)}</button>`).join('')}</div>
    ${panels.map((p, i) => `<div class="tab-panel ${i ? '' : 'on'}" role="tabpanel">${p}</div>`).join('')}</div>`;
  app.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btns button'); if (!b) return;
    const t = b.closest('.tabs');
    $$('.tab-btns button', t).forEach((x) => x.setAttribute('aria-selected', x === b));
    $$('.tab-panel', t).forEach((p, i) => p.classList.toggle('on', i === +b.dataset.i));
  });

  const list = (arr) => `<ul class="dot-list">${arr.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const content = {
    greeting: () => {
      const g = S.greeting;
      return `<div class="greet"><p class="quote">${g.quote.map((l) => `<span>${esc(l)}</span>`).join('')}</p>
        <div class="greet-body">${g.body.map((b) => `<p>${esc(b)}</p>`).join('')}
        <ul class="check-list">${g.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
        <p>${esc(g.closing)}</p><p class="sign">${esc(g.sign)}</p></div></div>`;
    },
    overview: () => {
      const o = S.overview;
      return tabs(o.tabs, [`<p class="lead">${esc(o.purpose)}</p>`, table(o.facility), table(o.staff.map(([a, b]) => [a, b + '명']), ['직종', '인원'])]);
    },
    guide: () => {
      const g = S.guide;
      return `<h4 class="h4">입소대상</h4>${list(g.target)}
        <h4 class="h4">입소절차</h4><ol class="steps">${g.steps.map((s, i) => `<li><b>${i + 1}</b><span>${esc(s)}</span></li>`).join('')}</ol>
        <h4 class="h4">구비서류</h4>${list(g.docs)}
        <div class="callout"><span>입소상담</span><a href="${telHref}">${esc(O.tel)}</a><small>${esc(O.hours)}</small></div>`;
    },
    services: () => tabs(S.services.map((s) => s.tab), S.services.map((s) => list(s.items))),
    meal: () => {
      const m = S.meal;
      return `<p class="lead">${esc(m.week)} 식단입니다. 재료 수급에 따라 일부 바뀔 수 있습니다.</p>
        <div class="scroll-x">${table(m.rows, ['구분', ...m.days])}</div>
        <ul class="meal-m">${m.days.map((d, i) => `<li><h5>${d}요일</h5><dl>${m.rows.map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[i + 1])}</dd>`).join('')}</dl></li>`).join('')}</ul>`;
    },
    donate: () => {
      const d = S.donate;
      return `<p class="lead">${esc(d.intro)}</p><div class="cards">${d.kinds.map(([t, s]) => `<div class="card"><h5>${esc(t)}</h5><p>${esc(s)}</p></div>`).join('')}</div>
        <div class="callout"><span>후원계좌</span><b>${esc(d.account)}</b><small>후원문의 ${esc(O.tel)}</small></div>${applyForm('donate')}`;
    },
    volunteer: () => {
      const v = S.volunteer;
      return `<p class="lead">${esc(v.intro)}</p><h4 class="h4">봉사 분야</h4>${list(v.areas)}${applyForm('volunteer')}`;
    },
    location: () => `
      <div class="map"><span class="map-pin">${I.pin}</span><p>${esc(O.address)}</p>
        <a class="btn-pill" target="_blank" rel="noopener" href="https://map.kakao.com/?q=${encodeURIComponent(O.address)}">지도에서 보기${I.arrow}</a></div>
      ${table([['주소', O.address], ['대표전화', O.tel], ['이메일', O.email], ['상담시간', O.hours]])}`,
    schedule: () => { const n = new Date(); return calendar(n.getFullYear(), n.getMonth(), true); },
  };

  const applyForm = (kind) => `
    <form class="form apply" data-kind="${kind}">
      <h4 class="h4">${kind === 'donate' ? '후원' : '자원봉사'} 신청</h4>
      <label>이름<input name="name" required autocomplete="name"></label>
      <label>연락처<input name="tel" type="tel" required pattern="[0-9\\-]{9,13}" placeholder="010-0000-0000" autocomplete="tel"></label>
      <label>남기실 말씀<textarea name="msg" rows="3"></textarea></label>
      <label class="chk"><input type="checkbox" required> 개인정보 수집·이용에 동의합니다</label>
      <button class="btn btn-g">신청하기</button>
    </form>`;

  const gallery = (key) => `<ul class="gal">${S.gallery[key].map((t, i) => `
    <li><button class="gal-item" data-t="${esc(t)}" data-i="${i}"><span class="thumb">${A.thumb(i)}</span><span class="cap">${esc(t)}</span></button></li>`).join('')}</ul>`;
  app.addEventListener('click', (e) => {
    const g = e.target.closest('.gal-item'); if (!g) return;
    const lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', g.dataset.t);
    lb.innerHTML = `<div class="lb-in"><span class="thumb">${A.thumb(+g.dataset.i)}</span><p>${esc(g.dataset.t)}</p><button aria-label="닫기">${I.close}</button></div>`;
    const close = () => { lb.remove(); document.removeEventListener('keydown', onKey); g.focus(); };
    const onKey = (ev) => ev.key === 'Escape' && close();
    lb.onclick = (ev) => { if (ev.target === lb || ev.target.closest('button')) close(); };
    document.addEventListener('keydown', onKey);
    document.body.appendChild(lb);
    $('button', lb).focus();
  });

  /* ---------- 게시판 ---------- */
  const PER = 10;
  const board = (it, rest) => {
    const bo = it.id;
    if (it.memberOnly && !user()) return `<div class="empty">회원만 볼 수 있는 게시판입니다.<a class="btn btn-g" href="#/login">로그인하기</a></div>`;
    const [a] = rest;
    if (a === 'write') return writeForm(it);
    if (a) {
      const p = posts(bo).find((x) => x.id === a);
      if (!p) return `<div class="empty">삭제되었거나 없는 게시글입니다.<a class="btn" href="#/page/${bo}">목록으로</a></div>`;
      const seen = store.get('views', {}); if (!seen[bo + a]) { seen[bo + a] = 1; store.set('views', seen); p.views++; }
      return `<article class="view"><h4>${esc(p.title)}</h4><p class="meta"><span>${esc(p.author)}</span><span>${p.date}</span><span>조회 ${p.views}</span></p>
        <div class="view-body">${esc(p.body).replace(/\n/g, '<br>')}</div><a class="btn" href="#/page/${bo}">목록으로</a></article>`;
    }
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const kw = q.get('q') || '', pg = +q.get('p') || 1;
    const all = posts(bo).filter((p) => !kw || p.title.includes(kw));
    const pages = Math.max(1, Math.ceil(all.length / PER));
    const rows = all.slice((pg - 1) * PER, pg * PER);
    const canWrite = it.writable || (user() && user().admin);
    return `
      <div class="board-top"><p class="total">전체 <b>${all.length}</b>건</p>
        <form class="search" data-bo="${bo}" role="search"><input name="q" value="${esc(kw)}" placeholder="제목으로 검색" aria-label="제목 검색"><button class="btn">검색</button></form></div>
      <ul class="board">${rows.length ? rows.map((p, i) => `<li><a href="#/page/${bo}/${p.id}">
        <span class="n">${all.length - (pg - 1) * PER - i}</span><span class="t">${esc(p.title)}</span>
        <span class="meta"><span class="w">${esc(p.author)}</span><time>${p.date}</time><span class="v">조회 ${p.views}</span></span></a></li>`).join('')
        : `<li class="empty">${kw ? `‘${esc(kw)}’에 맞는 게시글이 없습니다.` : '아직 게시글이 없습니다.'}${canWrite ? '' : ''}</li>`}</ul>
      <div class="board-bottom"><div class="pager">${Array.from({ length: pages }, (_, i) => `<a href="#/page/${bo}?p=${i + 1}${kw ? '&q=' + encodeURIComponent(kw) : ''}"${i + 1 === pg ? ' aria-current="page"' : ''}>${i + 1}</a>`).join('')}</div>
        ${canWrite ? `<a class="btn btn-g" href="#/page/${bo}/write">글쓰기</a>` : ''}</div>`;
  };
  const writeForm = (it) => `
    <form class="form write" data-bo="${it.id}">
      <label>이름<input name="author" required value="${esc(user()?.name || '')}"></label>
      <label>제목<input name="title" required maxlength="80"></label>
      <label>내용<textarea name="body" rows="8" required></textarea></label>
      <div class="form-btns"><button class="btn btn-g">등록하기</button><a class="btn" href="#/page/${it.id}">취소</a></div>
    </form>`;

  app.addEventListener('submit', (e) => {
    const f = e.target; e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (f.classList.contains('search')) { location.hash = `#/page/${f.dataset.bo}?q=${encodeURIComponent(d.q)}`; return; }
    if (f.classList.contains('write')) {
      const k = 'posts_' + f.dataset.bo, l = store.get(k, []);
      l.unshift({ id: 'u' + Date.now(), date: new Date().toISOString().slice(0, 10), title: d.title, author: d.author, body: d.body, views: 0 });
      store.set(k, l); location.hash = `#/page/${f.dataset.bo}`; return;
    }
    if (f.classList.contains('apply')) {
      const l = store.get('apply', []); l.push({ ...d, kind: f.dataset.kind, at: Date.now() }); store.set('apply', l);
      alert('신청을 접수했습니다. 담당자가 연락드리겠습니다.'); f.reset(); return;
    }
    if (f.classList.contains('login')) {
      const m = store.get('members', []).find((x) => x.id === d.id && x.pw === d.pw);
      if (!m) { alert('아이디 또는 비밀번호를 다시 확인해 주세요.'); return; }
      store.set('user', { id: m.id, name: m.name }); renderAuth(); location.hash = '#/'; return;
    }
    if (f.classList.contains('register')) {
      const ms = store.get('members', []);
      if (ms.some((x) => x.id === d.id)) { alert('이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.'); return; }
      if (d.pw !== d.pw2) { alert('비밀번호 확인이 일치하지 않습니다.'); return; }
      ms.push({ id: d.id, pw: d.pw, name: d.name }); store.set('members', ms);
      alert('회원가입을 마쳤습니다. 로그인해 주세요.'); location.hash = '#/login';
    }
  });

  /* ---------- 서브 레이아웃 ---------- */
  const sub = (title, lnbTitle, lnb, crumbs, body) => {
    app.innerHTML = `
      <div class="wrap">
        <div class="sub-visual">
          <div class="sv-txt"><p class="sv-group">${esc(lnbTitle)}</p><h2>${esc(title)}</h2></div>
          <div class="sv-art">${A.sunroom('day')}</div>
        </div>
        <div class="sub-wrap">
          <aside class="lnb" aria-label="${esc(lnbTitle)} 메뉴"><h2>${esc(lnbTitle)}</h2><ul>${lnb}</ul></aside>
          <section class="sub-con">
            <nav class="crumb" aria-label="현재 위치"><a href="#/">${I.home}<span class="sr">홈</span></a>${crumbs.map((c) => `${I.arrow}<span>${esc(c)}</span>`).join('')}</nav>
            <div class="sub-body">${body}</div>
          </section>
        </div>
      </div>`;
  };

  const page = (id, rest) => {
    const f = pageById(id);
    if (!f) return notFound();
    const { group, item } = f;
    let body;
    if (item.type === 'board') body = board(item, rest);
    else if (item.type === 'gallery') body = gallery(item.gallery);
    else body = content[item.type]();
    const lnb = group.items.map((x) => `<li><a href="#/page/${x.id}"${x.id === id ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('');
    sub(item.title, group.title, lnb, [group.title, item.title], body);
  };

  const simple = (title, body) => sub(title, '회원서비스', `<li><a href="#/login">로그인</a></li><li><a href="#/register">회원가입</a></li>`, ['회원서비스', title], body);
  const policies = { terms: ['이용약관', '이 약관은 홈페이지 이용과 관련하여 이용자와 기관 사이의 권리·의무 및 책임사항을 정합니다.'],
    privacy: ['개인정보처리방침', '기관은 개인정보보호법에 따라 이용자의 개인정보를 보호하고, 관련 고충을 빠르게 처리하기 위해 다음과 같은 처리방침을 둡니다.'],
    email: ['이메일수집거부', '이 웹사이트에 게시된 이메일 주소가 전자우편 수집 프로그램이나 그 밖의 기술적 장치로 무단 수집되는 것을 거부합니다.'] };
  const notFound = () => { app.innerHTML = `<div class="wrap"><div class="empty big">찾으시는 페이지가 없습니다.<a class="btn btn-g" href="#/">홈으로 가기</a></div></div>`; };

  /* ---------- 라우터 ---------- */
  const route = () => {
    clearInterval(sliderTimer);
    document.body.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', false);
    const [path] = location.hash.replace(/^#/, '').split('?');
    const seg = path.split('/').filter(Boolean);
    if (!seg.length) home();
    else if (seg[0] === 'page') page(seg[1], seg.slice(2));
    else if (seg[0] === 'login') simple('로그인', `<form class="form login"><label>아이디<input name="id" required autocomplete="username"></label><label>비밀번호<input name="pw" type="password" required autocomplete="current-password"></label><div class="form-btns"><button class="btn btn-g">로그인</button><a class="btn" href="#/register">회원가입</a></div></form>`);
    else if (seg[0] === 'register') simple('회원가입', `<form class="form register"><label>아이디<input name="id" required pattern="[a-z0-9_]{3,20}" placeholder="영문 소문자·숫자 3~20자"></label><label>이름<input name="name" required autocomplete="name"></label><label>비밀번호<input name="pw" type="password" required minlength="4" autocomplete="new-password"></label><label>비밀번호 확인<input name="pw2" type="password" required autocomplete="new-password"></label><label class="chk"><input type="checkbox" required> 이용약관과 개인정보처리방침에 동의합니다</label><button class="btn btn-g">가입하기</button></form>`);
    else if (seg[0] === 'policy' && policies[seg[1]]) { const [t, b] = policies[seg[1]]; simple(t, `<p class="lead">${esc(b)}</p>`); }
    else notFound();
    const g = seg[0] === 'page' && pageById(seg[1]);
    $$('.gnb-item').forEach((li, i) => li.classList.toggle('cur', !!g && S.menu[i] === g.group));
    document.body.classList.toggle('is-home', !seg.length);
    if (!location.hash.includes('?')) window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', route);
  renderAuth();
  route();
})();
