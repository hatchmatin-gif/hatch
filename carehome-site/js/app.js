(() => {
  const S = window.SITE, A = window.ART, O = S.org;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = $('#app');

  /* ---------- 저장소 (게시글·회원은 브라우저 localStorage에 저장) ---------- */
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem('hm_' + k)) ?? d; } catch { return d; } },
    set: (k, v) => localStorage.setItem('hm_' + k, JSON.stringify(v)),
  };
  const user = () => store.get('user', null);

  const posts = (bo) => {
    const seed = (S.boards[bo] || []).map(([date, title], i) => ({
      id: 's' + i, date, title, author: '관리자', views: 30 + ((i * 37) % 90),
      body: `${title}에 대한 안내입니다.\n\n자세한 사항은 대표전화 ${O.tel}로 문의해 주시기 바랍니다.`,
    }));
    return [...store.get('posts_' + bo, []), ...seed].sort((a, b) => b.date.localeCompare(a.date));
  };

  /* ---------- 메뉴 헬퍼 ---------- */
  const pageById = (id) => {
    for (const g of S.menu) { const it = g.items.find((x) => x.id === id); if (it) return { group: g, item: it }; }
    return null;
  };

  /* ---------- 공통 헤더/푸터 ---------- */
  $$('[data-org]').forEach((el) => { el.textContent = O[el.dataset.org]; });
  document.title = O.name;
  $('#ft-info').innerHTML =
    `${esc(O.foundation)} ${esc(O.name)} | 대표 : ${esc(O.ceo)} | 개인정보 보호관리자 : ${esc(O.privacyOfficer)} | E-mail : <a href="mailto:${esc(O.email)}">${esc(O.email)}</a><br>
     대표전화 : ${esc(O.tel)} | 주소 : ${esc(O.address)}<br>Copyright(c) ${esc(O.name)} All Rights Reserved.`;

  const gnb = $('.gnb-list');
  gnb.innerHTML = `<li class="gnb-home"><a href="#/" class="gnb-a">HOME</a></li>` + S.menu.map((g, gi) => `
    <li class="gnb-item">
      <a href="#/page/${g.items[0].id}" class="gnb-a" data-g="${gi}">${esc(g.title)}</a>
      <ul class="gnb-sub">${g.items.map((it) => `<li><a href="#/page/${it.id}">${esc(it.title)}</a></li>`).join('')}</ul>
    </li>`).join('');

  // 모바일: 대메뉴 탭 → 소메뉴 아코디언
  gnb.addEventListener('click', (e) => {
    const a = e.target.closest('.gnb-a[data-g]');
    if (a && window.matchMedia('(max-width: 800px)').matches) {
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
  });

  $('#bookmark').addEventListener('click', (e) => {
    e.preventDefault();
    alert(`${/Mac/.test(navigator.platform) ? 'Cmd' : 'Ctrl'} + D 키를 눌러 즐겨찾기에 추가하세요.`);
  });
  $('#go-top').addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  const renderAuth = () => {
    const u = user();
    $('#tnb-auth').innerHTML = u
      ? `<span>${esc(u.name)}님</span> | <a href="#" id="logout">로그아웃</a>`
      : `<a href="#/login">로그인</a> | <a href="#/register">회원가입</a>`;
    const lo = $('#logout');
    if (lo) lo.onclick = (e) => { e.preventDefault(); store.set('user', null); renderAuth(); route(); };
  };

  /* ---------- 달력 ---------- */
  const calendar = (y, m, big) => {
    const first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
    const t = new Date(), today = t.getFullYear() === y && t.getMonth() === m ? t.getDate() : -1;
    let cells = '', d = 1;
    for (let r = 0; r < 6 && d <= last; r++) {
      cells += '<tr>';
      for (let c = 0; c < 7; c++) {
        if ((r === 0 && c < first) || d > last) { cells += '<td></td>'; continue; }
        const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const ev = S.events[key];
        const cls = [c === 0 ? 'sun' : c === 6 ? 'sat' : '', d === today ? 'today' : '', ev ? 'has-ev' : ''].join(' ');
        cells += `<td class="${cls}" ${ev ? `title="${esc(ev)}"` : ''}><span>${d}</span>${big && ev ? `<em>${esc(ev)}</em>` : ''}</td>`;
        d++;
      }
      cells += '</tr>';
    }
    return `
      <div class="cal ${big ? 'cal-big' : ''}" data-y="${y}" data-m="${m}">
        <div class="cal-head">
          <button class="cal-nav" data-d="-1" aria-label="이전 달">◀</button>
          <strong>${y} 년 ${m + 1} 월</strong>
          <button class="cal-nav" data-d="1" aria-label="다음 달">▶</button>
        </div>
        <table><thead><tr>${['일', '월', '화', '수', '목', '금', '토'].map((w, i) => `<th class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</th>`).join('')}</tr></thead>
        <tbody>${cells}</tbody></table>
      </div>`;
  };
  app.addEventListener('click', (e) => {
    const b = e.target.closest('.cal-nav');
    if (!b) return;
    const box = b.closest('.cal');
    const dt = new Date(+box.dataset.y, +box.dataset.m + +b.dataset.d, 1);
    box.outerHTML = calendar(dt.getFullYear(), dt.getMonth(), box.classList.contains('cal-big'));
  });

  /* ---------- 히어로 장면 ---------- */
  const scene = (variant) => {
    const sl = variant === 'sub' ? O.subSlogan : O.heroSlogan;
    const line = (l) => Array.isArray(l)
      ? l.map((w, i) => (i % 2 === 0 && i < l.length - 1 ? `<b class="${i === 0 ? 'c-or' : 'c-gr'}">${esc(w)}</b>` : esc(w))).join('')
      : esc(l);
    return `
      <div class="scene scene-${variant}">
        <div class="bokeh"></div>
        <div class="sc-tree">${A.tree()}</div>
        <div class="sc-people"><div class="p-elder">${A.person('#f3c9b6', '#555', true)}</div><div class="p-care">${A.person('#f6dbe2', '#3b2a20', false)}</div></div>
        <div class="sc-city">${A.city()}</div>
        <div class="sc-grass">${A.grass()}</div>
        <div class="sc-bf">${A.butterfly(variant === 'b' ? '#f27b9b' : '#f3c623')}</div>
        <div class="sc-bal b1">${A.balloon('#f15a3a', '#ffd24a', .9)}</div>
        <div class="sc-bal b2">${A.balloon('#3a9ad9', '#ffcf3a', 1.3)}</div>
        <p class="sc-copy">${line(sl[0])}<br>${line(sl[1])}</p>
      </div>`;
  };

  /* ---------- 메인 슬라이더 (블라인드 전환) ---------- */
  let sliderTimer;
  const initSlider = () => {
    const box = $('.slider'); if (!box) return;
    const slides = $$('.slide', box), dots = $$('.dot', box), N = 12;
    let cur = 0, busy = false;
    const go = (n) => {
      if (busy || n === cur) return;
      busy = true;
      n = (n + slides.length) % slides.length;
      const blinds = document.createElement('div');
      blinds.className = 'blinds';
      for (let i = 0; i < N; i++) {
        const s = document.createElement('div');
        s.className = 'blind';
        s.style.clipPath = `inset(0 ${100 - ((i + 1) * 100) / N}% 0 ${(i * 100) / N}%)`;
        s.style.animationDelay = `${i * 60}ms`;
        s.appendChild(slides[n].firstElementChild.cloneNode(true));
        blinds.appendChild(s);
      }
      box.appendChild(blinds);
      setTimeout(() => {
        slides[cur].classList.remove('on'); slides[n].classList.add('on');
        dots.forEach((d, i) => d.classList.toggle('on', i === n));
        cur = n; blinds.remove(); busy = false;
      }, N * 60 + 600);
    };
    const restart = () => { clearInterval(sliderTimer); sliderTimer = setInterval(() => go(cur + 1), 5000); };
    $('.sl-prev', box).onclick = () => { go(cur - 1); restart(); };
    $('.sl-next', box).onclick = () => { go(cur + 1); restart(); };
    dots.forEach((d, i) => (d.onclick = () => { go(i); restart(); }));
    restart();
  };

  /* ---------- 최근글 박스 ---------- */
  const latest = (bo, title, ico) => `
    <div class="latest">
      <h3><a href="#/page/${bo}">${A.icon[ico]}${esc(title)}</a></h3>
      <ul>${posts(bo).slice(0, 5).map((p) => `<li><span class="d">• ${p.date}</span><a href="#/page/${bo}/${p.id}">${esc(p.title)}</a></li>`).join('')}</ul>
    </div>`;

  /* ---------- 메인 ---------- */
  const home = () => {
    const now = new Date();
    app.innerHTML = `
      <div class="wrap">
        <section class="slider" aria-label="메인 배너">
          <div class="slide on"><a href="#/page/greeting">${scene('a')}</a></div>
          <div class="slide"><a href="#/page/tour">${scene('b')}</a></div>
          <button class="sl-prev" aria-label="이전">‹</button><button class="sl-next" aria-label="다음">›</button>
          <div class="dots"><button class="dot on" aria-label="1번 배너"></button><button class="dot" aria-label="2번 배너"></button></div>
        </section>

        <section class="quick">
          <a href="#/page/greeting" class="q q1">
            <div class="q1-art"><span class="rainbow"></span>${A.tree(90)}<div class="q1-p">${A.person('#7fb0d9', '#ddd', true)}</div></div>
            <div class="q1-txt"><h3><b class="c-or">마을</b> <b class="c-gr">소개</b></h3>
              <p>우리 집처럼 아늑한 분위기에서 어르신을 따뜻하고 포근한 손길로 보살펴 드립니다.</p>
              <span class="pill-y">자세히보기 ▸</span></div>
          </a>
          <a href="#/page/overview" class="q q2"><h3>시설개요현황</h3><span class="arrow"></span><i>${A.icon.house}</i></a>
          <a href="#/page/tour" class="q q3"><h3>시설둘러보기</h3><span class="arrow"></span><i>${A.icon.building}</i></a>
        </section>

        <section class="main-grid">
          <div class="tiles">
            <a href="#/page/guide" class="tile t1"><h3>요양원 안내</h3><p>${esc(O.nameParts[0])} 요양원<br>소개 및 입소안내</p><span class="go">GO!</span><div class="t1-house">${A.icon.house}</div></a>
            <a href="#/page/photo" class="tile t2"><h3>활동사진 게시판</h3><p>${esc(O.name)}<br>활동사진 게시판입니다.</p><ul class="floors"><li>03F</li><li>02F</li><li>01F</li><li class="b1">B1F ▸</li></ul></a>
            <div class="tile t3"><h3>입소상담문의</h3><p>입소에 대해 전화 주시면<br>친절하게 상담해 드립니다.</p><i>${A.icon.phone}</i>
              <a class="tel" href="tel:${esc(O.tel)}">${esc(O.tel)}</a><strong>상담문의시간</strong><span>${esc(O.hours)}</span></div>
            <a href="#/page/location" class="tile t4"><h3>오시는길 안내</h3><span class="pill-g">바로가기 ▸</span><div class="road"><svg viewBox="0 0 164 108" preserveAspectRatio="none"><path d="M-10 70 C40 60 60 20 110 30 C150 38 160 70 120 80 C90 88 60 100 40 120" fill="none" stroke="#4a4a4a" stroke-width="26"/><path d="M-10 70 C40 60 60 20 110 30 C150 38 160 70 120 80 C90 88 60 100 40 120" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="8 8"/></svg><span class="pin p3"><b>3</b></span><span class="pin p5"><b>5</b></span></div></a>
          </div>

          <div class="news">
            <h2 class="sec-tit">새소식 <span>${esc(O.nameParts[0])} 새소식입니다.</span></h2>
            ${latest('notice', '공지사항', 'mic')}
            ${latest('news', '요양원 소식', 'bldg')}
          </div>

          <div class="side">
            <h2 class="sec-tit"><a href="#/page/schedule">${A.icon.cal} 행사일정</a></h2>
            ${calendar(now.getFullYear(), now.getMonth(), false)}
            <a href="#/page/meal" class="meal-bn"><h3>주간식단표</h3><span class="plus">+</span>
              <p>${esc(O.nameParts[0])}은 친환경 재료로 만드는<br>건강한 식단을 제공합니다.</p><span class="pill-b">바로가기</span><i>${A.icon.plate}</i></a>
            <div class="partners"><span class="pt pt1">○○구청</span><span class="pt pt2"><small>h-well</small>국민건강보험</span><span class="pt pt3">노인장기요양보험</span></div>
          </div>
        </section>
      </div>`;
    initSlider();
  };

  /* ---------- 서브 페이지 컨텐츠 ---------- */
  const table = (rows, head) => `<table class="tbl">${head ? `<thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : ''}
    <tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i === 0 && !head ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('')}</tbody></table>`;

  const tabs = (labels, panels) => `
    <div class="tabs"><div class="tab-btns" role="tablist">${labels.map((l, i) => `<button role="tab" class="${i ? '' : 'on'}" data-i="${i}">${esc(l)}</button>`).join('')}</div>
    ${panels.map((p, i) => `<div class="tab-panel ${i ? '' : 'on'}">${p}</div>`).join('')}</div>`;
  app.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-btns button'); if (!b) return;
    const t = b.closest('.tabs');
    $$('.tab-btns button', t).forEach((x, i) => x.classList.toggle('on', x === b));
    $$('.tab-panel', t).forEach((p, i) => p.classList.toggle('on', i === +b.dataset.i));
  });

  const content = {
    greeting: () => {
      const g = S.greeting;
      return `<div class="greet"><p class="quote">“${g.quote.map(([t, c]) => `<span class="c-${c || 'dk'}">${esc(t)}</span>`).join('')}”</p>
        ${g.body.map((b) => `<p>${esc(b)}</p>`).join('')}
        <ul class="clover">${g.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
        <p>${esc(g.closing)}</p><p class="sign">${esc(g.sign)}</p>
        <div class="greet-art">${A.tree(220)}</div></div>`;
    },
    overview: () => {
      const o = S.overview;
      return tabs(o.tabs, [`<p class="lead">${esc(o.purpose)}</p>`, table(o.facility), table(o.staff.map(([a, b]) => [a, b + '명']), ['직종', '인원'])]);
    },
    guide: () => {
      const g = S.guide;
      return `<h4 class="h4">입소대상</h4><ul class="dot-list">${g.target.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <h4 class="h4">입소절차</h4><ol class="steps">${g.steps.map((s, i) => `<li><b>STEP ${i + 1}</b>${esc(s)}</li>`).join('')}</ol>
        <h4 class="h4">구비서류</h4><ul class="dot-list">${g.docs.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="callout">입소상담 : <a href="tel:${esc(O.tel)}">${esc(O.tel)}</a> (${esc(O.hours)})</div>`;
    },
    services: () => tabs(S.services.map((s) => s.tab), S.services.map((s) => `<ul class="dot-list">${s.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`)),
    meal: () => {
      const m = S.meal;
      return `<p class="lead">${esc(m.week)} 식단입니다. 재료 수급에 따라 일부 변경될 수 있습니다.</p>
        <div class="scroll-x">${table(m.rows, ['구분', ...m.days])}</div>`;
    },
    donate: () => {
      const d = S.donate;
      return `<p class="lead">${esc(d.intro)}</p><div class="cards">${d.kinds.map(([t, s]) => `<div class="card"><h5>${esc(t)}</h5><p>${esc(s)}</p></div>`).join('')}</div>
        <div class="callout">후원계좌 : ${esc(d.account)}<br>후원문의 : ${esc(O.tel)}</div>${applyForm('donate')}`;
    },
    volunteer: () => {
      const v = S.volunteer;
      return `<p class="lead">${esc(v.intro)}</p><h4 class="h4">봉사 분야</h4><ul class="dot-list">${v.areas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>${applyForm('volunteer')}`;
    },
    location: () => `
      <div class="map"><div class="map-pin">📍</div><p>${esc(O.address)}</p>
        <a class="pill-g" target="_blank" rel="noopener" href="https://map.kakao.com/?q=${encodeURIComponent(O.address)}">지도에서 보기 ▸</a></div>
      ${table([['주소', O.address], ['대표전화', O.tel], ['이메일', O.email], ['상담시간', O.hours]])}`,
    schedule: () => { const n = new Date(); return calendar(n.getFullYear(), n.getMonth(), true); },
  };

  const applyForm = (kind) => `
    <form class="form apply" data-kind="${kind}">
      <h4 class="h4">${kind === 'donate' ? '후원' : '자원봉사'} 신청</h4>
      <label>이름<input name="name" required></label>
      <label>연락처<input name="tel" type="tel" required pattern="[0-9\\-]{9,13}" placeholder="010-0000-0000"></label>
      <label>내용<textarea name="msg" rows="3"></textarea></label>
      <label class="chk"><input type="checkbox" required> 개인정보 수집·이용에 동의합니다.</label>
      <button class="btn">신청하기</button>
    </form>`;

  const gallery = (key) => `<ul class="gal">${S.gallery[key].map((t, i) => `
    <li><button class="gal-item" data-t="${esc(t)}" data-h="${(i * 47) % 360}"><span class="thumb" style="--h:${(i * 47 + 90) % 360}">${A.tree(80)}</span><span>${esc(t)}</span></button></li>`).join('')}</ul>`;
  app.addEventListener('click', (e) => {
    const g = e.target.closest('.gal-item'); if (!g) return;
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = `<div class="lb-in"><span class="thumb big">${A.tree(220)}</span><p>${esc(g.dataset.t)}</p><button aria-label="닫기">×</button></div>`;
    lb.onclick = (ev) => { if (ev.target === lb || ev.target.tagName === 'BUTTON') lb.remove(); };
    document.body.appendChild(lb);
  });

  /* ---------- 게시판 ---------- */
  const PER = 10;
  const board = (it, rest) => {
    const bo = it.id;
    if (it.memberOnly && !user()) return `<div class="empty">회원만 이용할 수 있는 게시판입니다. <a href="#/login">로그인</a></div>`;
    const [a, b] = rest;
    if (a === 'write') return writeForm(it);
    if (a) {
      const p = posts(bo).find((x) => x.id === a);
      if (!p) return '<div class="empty">게시글이 없습니다.</div>';
      const seen = store.get('views', {}); if (!seen[bo + a]) { seen[bo + a] = 1; store.set('views', seen); p.views++; }
      return `<div class="view"><h4>${esc(p.title)}</h4><p class="meta">작성자 ${esc(p.author)} · ${p.date} · 조회 ${p.views}</p>
        <div class="view-body">${esc(p.body).replace(/\n/g, '<br>')}</div><a class="btn" href="#/page/${bo}">목록</a></div>`;
    }
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const kw = q.get('q') || '', pg = +q.get('p') || 1;
    const list = posts(bo).filter((p) => !kw || p.title.includes(kw));
    const pages = Math.max(1, Math.ceil(list.length / PER));
    const rows = list.slice((pg - 1) * PER, pg * PER);
    return `
      <p class="total">Total ${list.length}건 ${pg} 페이지</p>
      <table class="tbl board"><thead><tr><th class="n">번호</th><th>제목</th><th class="w">글쓴이</th><th class="d">날짜</th><th class="v">조회</th></tr></thead>
      <tbody>${rows.length ? rows.map((p, i) => `<tr><td class="n">${list.length - (pg - 1) * PER - i}</td>
        <td class="t"><a href="#/page/${bo}/${p.id}">${esc(p.title)}</a></td><td class="w">${esc(p.author)}</td><td class="d">${p.date}</td><td class="v">${p.views}</td></tr>`).join('')
        : '<tr><td colspan="5" class="empty">게시물이 없습니다.</td></tr>'}</tbody></table>
      <div class="pager">${Array.from({ length: pages }, (_, i) => `<a href="#/page/${bo}?p=${i + 1}${kw ? '&q=' + encodeURIComponent(kw) : ''}" class="${i + 1 === pg ? 'on' : ''}">${i + 1}</a>`).join('')}</div>
      <form class="search" data-bo="${bo}"><input name="q" value="${esc(kw)}" placeholder="제목 검색"><button class="btn">검색</button>
        ${it.writable || (user() && user().admin) ? `<a class="btn btn-g" href="#/page/${bo}/write">글쓰기</a>` : ''}</form>`;
  };
  const writeForm = (it) => `
    <form class="form write" data-bo="${it.id}">
      <label>이름<input name="author" required value="${esc(user()?.name || '')}"></label>
      <label>제목<input name="title" required maxlength="80"></label>
      <label>내용<textarea name="body" rows="8" required></textarea></label>
      <button class="btn btn-g">작성완료</button> <a class="btn" href="#/page/${it.id}">취소</a>
    </form>`;

  app.addEventListener('submit', (e) => {
    const f = e.target; e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (f.classList.contains('search')) { location.hash = `#/page/${f.dataset.bo}?q=${encodeURIComponent(d.q)}`; return; }
    if (f.classList.contains('write')) {
      const k = 'posts_' + f.dataset.bo, list = store.get(k, []);
      list.unshift({ id: 'u' + Date.now(), date: new Date().toISOString().slice(0, 10), title: d.title, author: d.author, body: d.body, views: 0 });
      store.set(k, list); location.hash = `#/page/${f.dataset.bo}`; return;
    }
    if (f.classList.contains('apply')) {
      const list = store.get('apply', []); list.push({ ...d, kind: f.dataset.kind, at: Date.now() }); store.set('apply', list);
      alert('신청이 접수되었습니다. 담당자가 연락드리겠습니다.'); f.reset(); return;
    }
    if (f.classList.contains('login')) {
      const m = store.get('members', []).find((x) => x.id === d.id && x.pw === d.pw);
      if (!m) { alert('아이디 또는 비밀번호가 맞지 않습니다.'); return; }
      store.set('user', { id: m.id, name: m.name }); renderAuth(); location.hash = '#/'; return;
    }
    if (f.classList.contains('register')) {
      const ms = store.get('members', []);
      if (ms.some((x) => x.id === d.id)) { alert('이미 사용 중인 아이디입니다.'); return; }
      if (d.pw !== d.pw2) { alert('비밀번호가 일치하지 않습니다.'); return; }
      ms.push({ id: d.id, pw: d.pw, name: d.name }); store.set('members', ms);
      alert('회원가입이 완료되었습니다.'); location.hash = '#/login';
    }
  });

  /* ---------- 서브 레이아웃 ---------- */
  const sub = (title, lnbTitle, lnb, crumb, body) => {
    app.innerHTML = `
      <div class="wrap">
        <div class="sub-visual">${scene('sub')}</div>
        <div class="sub-wrap">
          <aside class="lnb"><h2>${esc(lnbTitle)}</h2><ul>${lnb}</ul></aside>
          <section class="sub-con">
            <div class="crumb"><span class="crumb-ico"></span>${crumb}</div>
            <h3 class="sub-tit">${esc(title)}</h3>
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
    const lnb = group.items.map((x) => `<li class="${x.id === id ? 'on' : ''}"><a href="#/page/${x.id}">${esc(x.title)}</a></li>`).join('');
    sub(item.title, group.title, lnb, `${esc(group.title)} &gt; <b>${esc(item.title)}</b>`, body);
  };

  const simple = (title, body) => sub(title, '회원서비스', `<li><a href="#/login">로그인</a></li><li><a href="#/register">회원가입</a></li>`, esc(title), body);
  const policies = { terms: ['이용약관', '본 약관은 홈페이지 이용과 관련하여 이용자와 기관 간의 권리·의무 및 책임사항을 규정합니다.'],
    privacy: ['개인정보처리방침', '기관은 개인정보보호법에 따라 이용자의 개인정보를 보호하고 관련 고충을 신속하게 처리하기 위하여 다음과 같은 처리방침을 둡니다.'],
    email: ['이메일수집거부', '본 웹사이트에 게시된 이메일 주소가 전자우편 수집 프로그램이나 그 밖의 기술적 장치를 이용하여 무단으로 수집되는 것을 거부합니다.'] };
  const notFound = () => { app.innerHTML = '<div class="wrap"><div class="empty big">페이지를 찾을 수 없습니다. <a href="#/">홈으로</a></div></div>'; };

  /* ---------- 라우터 ---------- */
  const route = () => {
    clearInterval(sliderTimer);
    document.body.classList.remove('menu-open');
    const [path] = location.hash.replace(/^#/, '').split('?');
    const seg = path.split('/').filter(Boolean);
    if (!seg.length) home();
    else if (seg[0] === 'page') page(seg[1], seg.slice(2));
    else if (seg[0] === 'login') simple('로그인', `<form class="form login"><label>아이디<input name="id" required></label><label>비밀번호<input name="pw" type="password" required></label><button class="btn btn-g">로그인</button> <a class="btn" href="#/register">회원가입</a></form>`);
    else if (seg[0] === 'register') simple('회원가입', `<form class="form register"><label>아이디<input name="id" required pattern="[a-z0-9_]{3,20}"></label><label>이름<input name="name" required></label><label>비밀번호<input name="pw" type="password" required minlength="4"></label><label>비밀번호 확인<input name="pw2" type="password" required></label><label class="chk"><input type="checkbox" required> 이용약관 및 개인정보처리방침에 동의합니다.</label><button class="btn btn-g">가입하기</button></form>`);
    else if (seg[0] === 'policy' && policies[seg[1]]) { const [t, b] = policies[seg[1]]; simple(t, `<p class="lead">${esc(b)}</p>`); }
    else notFound();
    const g = seg[0] === 'page' && pageById(seg[1]);
    $$('.gnb-item').forEach((li, i) => li.classList.toggle('cur', !!g && S.menu[i] === g.group));
    if (!location.hash.includes('?')) window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', route);
  renderAuth();
  route();
})();
