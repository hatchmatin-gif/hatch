/* 원본 사진 대신 쓰는 SVG 일러스트 모음 */
window.ART = (() => {
  const tree = (w = 260) => `
  <svg viewBox="0 0 260 260" width="${w}" aria-hidden="true">
    <rect x="118" y="150" width="22" height="100" rx="6" fill="#6b4a2b"/>
    <path d="M129 190 L95 160 M129 175 L165 145" stroke="#6b4a2b" stroke-width="8" stroke-linecap="round"/>
    <g fill="#3f8f1f">
      <circle cx="130" cy="95" r="70"/><circle cx="70" cy="125" r="48"/><circle cx="190" cy="125" r="48"/>
      <circle cx="100" cy="60" r="40"/><circle cx="165" cy="60" r="40"/>
    </g>
    <g fill="#5fb22e" opacity=".85">
      <circle cx="110" cy="80" r="34"/><circle cx="170" cy="105" r="30"/><circle cx="75" cy="120" r="26"/>
    </g>
    <g fill="#8fd14f" opacity=".6"><circle cx="100" cy="66" r="14"/><circle cx="160" cy="84" r="12"/><circle cx="68" cy="110" r="10"/></g>
    <ellipse cx="130" cy="252" rx="110" ry="10" fill="#7cc242" opacity=".6"/>
  </svg>`;

  const balloon = (c1, c2, s = 1) => `
  <svg viewBox="0 0 40 64" width="${40 * s}" aria-hidden="true">
    <path d="M20 2 C34 2 39 14 37 24 C35 34 26 40 22 44 L18 44 C14 40 5 34 3 24 C1 14 6 2 20 2Z" fill="${c1}"/>
    <path d="M20 2 C26 8 27 30 22 44 L18 44 C13 30 14 8 20 2Z" fill="${c2}"/>
    <path d="M18 44 L15 52 M22 44 L25 52" stroke="#a07040" stroke-width="1"/>
    <rect x="14" y="52" width="12" height="9" rx="2" fill="#a0703f"/>
  </svg>`;

  const city = (w = 520) => `
  <svg viewBox="0 0 520 120" width="${w}" aria-hidden="true" fill="#c9c9c9" opacity=".75">
    <rect x="0" y="60" width="30" height="60"/><rect x="34" y="30" width="26" height="90"/><rect x="64" y="70" width="40" height="50"/>
    <rect x="110" y="20" width="22" height="100"/><path d="M110 20 L121 6 L132 20Z"/><rect x="138" y="55" width="34" height="65"/>
    <rect x="180" y="40" width="28" height="80"/><rect x="214" y="75" width="44" height="45"/><rect x="380" y="35" width="30" height="85"/>
    <path d="M380 35 L395 18 L410 35Z"/><rect x="416" y="60" width="36" height="60"/><rect x="458" y="25" width="24" height="95"/><rect x="488" y="70" width="32" height="50"/>
    <g fill="#fff" opacity=".6"><rect x="40" y="40" width="4" height="6"/><rect x="50" y="40" width="4" height="6"/><rect x="40" y="56" width="4" height="6"/><rect x="50" y="56" width="4" height="6"/>
    <rect x="115" y="34" width="4" height="6"/><rect x="124" y="34" width="4" height="6"/><rect x="115" y="50" width="4" height="6"/><rect x="124" y="50" width="4" height="6"/>
    <rect x="386" y="50" width="4" height="6"/><rect x="398" y="50" width="4" height="6"/><rect x="462" y="40" width="4" height="6"/><rect x="472" y="40" width="4" height="6"/></g>
  </svg>`;

  const grass = () => `
  <svg viewBox="0 0 400 140" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 140 C60 120 120 30 150 0 C140 50 120 110 110 140Z" fill="#4caf1e"/>
    <path d="M90 140 C150 110 230 60 290 50 C240 80 200 120 190 140Z" fill="#6cc030"/>
    <path d="M180 140 C230 100 300 80 400 70 C330 100 290 120 280 140Z" fill="#3a9a14"/>
  </svg>`;

  const butterfly = (c = '#f3c623') => `
  <svg viewBox="0 0 60 50" width="56" aria-hidden="true">
    <ellipse cx="18" cy="18" rx="16" ry="14" fill="${c}" stroke="#222" stroke-width="2"/>
    <ellipse cx="42" cy="18" rx="16" ry="14" fill="${c}" stroke="#222" stroke-width="2"/>
    <ellipse cx="20" cy="37" rx="10" ry="9" fill="${c}" stroke="#222" stroke-width="2"/>
    <ellipse cx="40" cy="37" rx="10" ry="9" fill="${c}" stroke="#222" stroke-width="2"/>
    <rect x="28" y="8" width="4" height="38" rx="2" fill="#222"/>
  </svg>`;

  const person = (shirt, hair, wheel) => `
  <svg viewBox="0 0 120 200" aria-hidden="true">
    ${wheel ? '<circle cx="60" cy="160" r="34" fill="none" stroke="#777" stroke-width="5"/><circle cx="60" cy="160" r="4" fill="#777"/>' : ''}
    <circle cx="60" cy="36" r="22" fill="#f4d3b5"/>
    <path d="M38 34 C38 10 82 10 82 34 C78 22 44 22 38 34Z" fill="${hair}"/>
    <path d="M30 70 C30 58 90 58 90 70 L94 ${wheel ? 140 : 190} L26 ${wheel ? 140 : 190}Z" fill="${shirt}"/>
    ${wheel ? '<rect x="40" y="130" width="50" height="16" rx="6" fill="#d9c7b0"/>' : ''}
  </svg>`;

  const icon = {
    house: '<svg viewBox="0 0 80 70"><path d="M8 36 L40 8 L72 36" fill="none" stroke="#999" stroke-width="5" stroke-linejoin="round"/><rect x="18" y="34" width="44" height="30" fill="#fff" stroke="#999" stroke-width="3"/><path d="M4 66 Q40 52 76 66" fill="none" stroke="#9bbf6a" stroke-width="4"/></svg>',
    building: '<svg viewBox="0 0 80 80"><path d="M10 60 L40 72 L72 56 L72 20 L42 8 L10 22Z" fill="#eee" stroke="#aaa" stroke-width="2"/><path d="M40 72 L42 8" stroke="#bbb" stroke-width="2"/><g fill="#bcd"><rect x="18" y="28" width="8" height="8"/><rect x="18" y="44" width="8" height="8"/><rect x="50" y="26" width="8" height="8"/><rect x="50" y="42" width="8" height="8"/></g></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="8" y="2" width="8" height="13" rx="4" fill="#2a8fd6"/><path d="M5 11 a7 7 0 0 0 14 0" fill="none" stroke="#2a8fd6" stroke-width="2"/><rect x="11" y="18" width="2" height="4" fill="#2a8fd6"/></svg>',
    bldg: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="10" height="16" fill="#3d9a2c"/><rect x="13" y="11" width="8" height="11" fill="#6abf3b"/><g fill="#fff"><rect x="5" y="9" width="2" height="2"/><rect x="9" y="9" width="2" height="2"/><rect x="5" y="13" width="2" height="2"/><rect x="9" y="13" width="2" height="2"/><rect x="15" y="14" width="2" height="2"/></g></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="18" rx="3" fill="#e0567a"/><rect x="2" y="4" width="20" height="6" rx="3" fill="#c23a60"/><text x="12" y="19" font-size="7" text-anchor="middle" fill="#fff" font-weight="700">DATE</text></svg>',
    phone: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#2b7fc7"/><path d="M17 13 C14 15 13 20 17 27 C21 34 27 37 31 35 L33 31 L28 28 L25 30 C22 28 20 25 19 22 L21 19 L18 14Z" fill="#fff"/></svg>',
    plate: '<svg viewBox="0 0 70 70"><circle cx="35" cy="35" r="33" fill="#f7c600"/><circle cx="35" cy="35" r="25" fill="#fff"/><circle cx="35" cy="35" r="18" fill="#f3f3f3" stroke="#ddd"/><path d="M28 20 L28 50 M42 20 C46 26 46 34 42 36 L42 50" stroke="#666" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
  };

  return { tree, balloon, city, grass, butterfly, person, icon };
})();
