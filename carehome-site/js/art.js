/* 일러스트와 아이콘 (사진 대신 사용하는 SVG) */
window.ART = (() => {
  /* 메인 히어로: 아치형 창문 너머로 보이는 정원 — variant 'day' | 'eve' */
  const sunroom = (variant = 'day') => {
    const eve = variant === 'eve';
    const sky = eve ? ['#F6E3C4', '#FBF3E6'] : ['#DCEBDF', '#F3F7F1'];
    const light = eve ? '#F3D9A8' : '#FFFFFF';
    const win = (x) => `
      <g transform="translate(${x} 40)">
        <path d="M0 230 V70 A60 60 0 0 1 120 70 V230 Z" fill="url(#sky-${variant})"/>
        <g clip-path="url(#arch-${variant})">
          <circle cx="${30 + (x % 50)}" cy="150" r="46" fill="#9BC2A3"/>
          <circle cx="${90 - (x % 40)}" cy="170" r="40" fill="#7FAF8C"/>
          <circle cx="60" cy="200" r="52" fill="#5E9771"/>
          <rect x="0" y="206" width="120" height="30" fill="#C9DCC9"/>
        </g>
        <path d="M0 230 V70 A60 60 0 0 1 120 70 V230 Z" fill="none" stroke="#FFFFFF" stroke-width="8"/>
        <path d="M60 10 V230 M0 120 H120" stroke="#FFFFFF" stroke-width="4"/>
      </g>`;
    return `
    <svg class="sunroom" viewBox="0 0 560 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky-${variant}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
        <linearGradient id="beam-${variant}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}" stop-opacity=".9"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></linearGradient>
        <clipPath id="arch-${variant}"><path d="M0 230 V70 A60 60 0 0 1 120 70 V230 Z"/></clipPath>
      </defs>
      <rect width="560" height="320" fill="${eve ? '#F7EFE4' : '#F1F3EC'}"/>
      ${win(40)}${win(200)}${win(360)}
      <path d="M40 270 L560 270 L560 320 L0 320Z" fill="${eve ? '#EADBC6' : '#E3E8DD'}"/>
      <path d="M100 80 L330 320 L460 320 L210 80Z" fill="url(#beam-${variant})" opacity=".55"/>
      <g transform="translate(250 214)">
        <path d="M0 56 V20 Q0 0 20 0 H60 Q80 0 80 20 V56" fill="none" stroke="#2E6A4F" stroke-width="5" stroke-linecap="round"/>
        <rect x="-6" y="30" width="92" height="14" rx="7" fill="#2E6A4F"/>
      </g>
      <g transform="translate(470 196)">
        <path d="M10 74 H50 L44 40 H16Z" fill="#C98F5A"/>
        <path d="M30 40 C14 20 18 6 30 0 C42 6 46 20 30 40Z" fill="#5E9771"/>
        <path d="M30 40 C10 34 4 22 8 12 C22 14 30 24 30 40Z" fill="#7FAF8C"/>
        <path d="M30 40 C50 34 56 22 52 12 C38 14 30 24 30 40Z" fill="#7FAF8C"/>
      </g>
    </svg>`;
  };

  /* 로고 마크: 둥근 사각형 안에 잎사귀 두 장이 십자를 이루는 형태 */
  const mark = `
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#2E6A4F"/>
      <path d="M20 9 C26 13 26 19 20 23 C14 19 14 13 20 9Z" fill="#CFE3D3"/>
      <path d="M9 22 C13 16 19 16 20 23 C15 27 11 26 9 22Z" fill="#FFFFFF"/>
      <path d="M31 22 C27 16 21 16 20 23 C25 27 29 26 31 22Z" fill="#FFFFFF"/>
      <path d="M20 23 V32" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;

  /* 선 아이콘 (stroke = currentColor) */
  const ic = (d, vb = 24) => `<svg viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const icon = {
    home: ic('<path d="M3 11 L12 4 L21 11"/><path d="M5 10 V20 H19 V10"/><path d="M10 20 V14 H14 V20"/>'),
    building: ic('<rect x="4" y="3" width="10" height="18" rx="1"/><path d="M14 9 H20 V21 H14"/><path d="M7 7 H8 M10 7 H11 M7 11 H8 M10 11 H11 M7 15 H8 M10 15 H11 M17 13 H17.5 M17 17 H17.5"/>'),
    gallery: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16 L15 11 L6 19"/>'),
    phone: ic('<path d="M5 4 H9 L11 9 L8.5 10.5 A11 11 0 0 0 13.5 15.5 L15 13 L20 15 V19 A2 2 0 0 1 18 21 A16 16 0 0 1 3 6 A2 2 0 0 1 5 4Z"/>'),
    pin: ic('<path d="M12 21 C12 21 5 14.5 5 9.5 A7 7 0 0 1 19 9.5 C19 14.5 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    calendar: ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10 H21 M8 3 V7 M16 3 V7"/>'),
    notice: ic('<path d="M4 10 V14 H7 L14 18 V6 L7 10Z"/><path d="M17 9 A4 4 0 0 1 17 15"/>'),
    news: ic('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9 H16 M8 13 H16 M8 17 H12"/>'),
    meal: ic('<path d="M7 3 V10 A2 2 0 0 0 9 12 V21 M9 3 V8 M5 3 V8 A2 2 0 0 0 7 10"/><path d="M17 21 V3 C14 5 14 11 17 13"/>'),
    heart: ic('<path d="M12 20 C5 15 3 11.5 3 8.5 A4.5 4.5 0 0 1 12 6.5 A4.5 4.5 0 0 1 21 8.5 C21 11.5 19 15 12 20Z"/>'),
    arrow: ic('<path d="M9 6 L15 12 L9 18"/>'),
    plus: ic('<path d="M12 5 V19 M5 12 H19"/>'),
    up: ic('<path d="M6 14 L12 8 L18 14"/>'),
    menu: ic('<path d="M4 7 H20 M4 12 H20 M4 17 H20"/>'),
    close: ic('<path d="M6 6 L18 18 M18 6 L6 18"/>'),
  };

  /* 갤러리 썸네일: 장소마다 다른 톤의 간단한 실내 장면 */
  const thumb = (i) => {
    const tones = [['#E6EFE7', '#9BC2A3'], ['#F3EBDD', '#D2B48C'], ['#E3ECF0', '#96B4C2'], ['#EFE9F1', '#B9A5C2']];
    const [bg, fg] = tones[i % tones.length];
    return `<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="${bg}"/>
      <path d="M24 120 V44 A26 26 0 0 1 76 44 V120" fill="#fff" opacity=".7"/>
      <circle cx="50" cy="92" r="22" fill="${fg}"/><rect x="92" y="70" width="48" height="50" rx="4" fill="${fg}" opacity=".6"/>
      <rect x="0" y="108" width="160" height="12" fill="${fg}" opacity=".35"/></svg>`;
  };

  return { sunroom, mark, icon, thumb };
})();
