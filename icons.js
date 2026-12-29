'use strict';
const uiPaths = {
  search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16 16 5 5"/>',
  target:'<circle cx="12" cy="12" r="7.7"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/><circle fill="currentColor" cx="12" cy="12" r="2.3"/>',
  close:'<path d="M5 5 19 19M19 5 5 19"/>',
  pin:'<path fill="#ff655e" d="M20 10c0 5-5.8 10.2-8 12C9.8 20.2 4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.9" fill="#fffdf5" stroke-width="1.7"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  share:'<path d="M4 20c1.4-5.3 5.3-7.5 9.9-7.2V18L22 10 13.9 2v5C7 7.3 1.8 11 4 20Z" fill="#fff"/>',
  wind:'<path stroke-width="2.2" d="M2 8h11a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0-3-3M3 16h10a3 3 0 1 1-3 3"/>',
  drop:'<path d="M12 1.6C9 6.1 4.7 10.2 4.7 15a7.3 7.3 0 0 0 14.6 0C19.3 10.2 15 6.1 12 1.6Z" fill="#51baff"/><path d="M8.2 14a3 3 0 0 0 1.7 3.8" stroke="white"/>',
  umbrella:'<g transform="rotate(18 12 12)" stroke-width="1.8"><path d="M12 2v17a2.7 2.7 0 0 1-5.4 0"/><path d="M1.5 13a10.5 10 0 0 1 21 0q-3.5-2.8-7 0Q12 10 8.5 13q-3.5-2.8-7 0Z" fill="#ff776c"/><path d="M8.5 12q.4-6.1 3.5-9 3.1 2.9 3.5 9" stroke-width="1.3"/></g>',
  clock:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6.6V12l3.7 2.3"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M8 14h.1m3.9 0h.1m3.9 0h.1M8 17.5h.1m3.9 0h.1"/>',
  left:'<path stroke-width="2.7" d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  right:'<path stroke-width="2.7" d="M9.5 5.5 16 12l-6.5 6.5"/>',
  shuffle:'<path d="M3 6h2.5c5.2 0 7.2 12 12.6 12H21M18 15l3 3-3 3M3 18h2.5c1.8 0 3-1.6 4.1-3.2M14.4 9C15.6 7.5 16.8 6 18 6h3m-3-3 3 3-3 3"/>',
  reload:'<path d="M20.5 9a9 9 0 1 0-.8 8M21 3v6.5h-6.5"/>'
};
function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${uiPaths[name]}</svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el => {el.innerHTML = icon(el.dataset.icon)});

const codes = {
  0:['Ясно','sun'], 1:['Малооблачно','some'], 2:['Переменная облачность','some'], 3:['Пасмурно','cloud'],
  45:['Туман','mist'], 48:['Туман с инеем','mist'],
  51:['Слабая морось','drizzle'], 53:['Морось','drizzle'], 55:['Сильная морось','drizzle'],
  56:['Ледяная морось','mix'], 57:['Ледяная морось','mix'],
  61:['Небольшой дождь','rain'], 63:['Дождь','rain'], 65:['Сильный дождь','rain'],
  66:['Ледяной дождь','mix'], 67:['Ледяной дождь','mix'],
  71:['Небольшой снег','snow'], 73:['Снег','snow'], 75:['Сильный снег','snow'], 77:['Снежные зёрна','snow'],
  80:['Кратковременный дождь','rain'], 81:['Ливень','rain'], 82:['Сильный ливень','rain'],
  85:['Снегопад','snow'], 86:['Сильный снегопад','snow'],
  95:['Гроза','storm'], 96:['Гроза с градом','storm'], 99:['Гроза с градом','storm']
};
function describe(code) { return codes[code] || ['Нет данных','unknown'] }
function weatherArt(code, day, large=false) {
  const [label, kind] = describe(code);
  const sun = `<path d="M50 5V13M50 87V95M5 50H13M87 50H95M18 18L24 24M76 76L82 82M18 82L24 76M76 24L82 18"/>
    <circle cx="50" cy="50" r="28.5" fill="#ffda3b"/>
    <path d="M25 51A25 25 0 0 0 74 53Q47 75 25 51" fill="#ffab31" stroke="none"/>
    <path d="M34 42Q37 35 45 33" stroke="#fff9cd" stroke-width="5"/>`;
  const moon = `<path fill="#ffda3b" d="M67 13a40 40 0 1 0 23 54C50 76 37 34 67 13Z"/>
    <path d="M17 56Q38 86 82 71Q44 107 17 56Z" stroke="none" fill="#ffac32"/>
    <path fill="#fff" d="M80 21q1 11 11 13-10 2-11 13-2-11-12-13 10-2 12-13Z" stroke-width="4"/>`;
  const cloud = `<path fill="#fff" d="M23 70C-1 69 1 35 23 35 29 10 68 8 74 37 99 32 102 69 80 70Z"/>
    <path fill="#c3dffb" stroke="none" d="M9.5 52Q16 62 26 60H73Q86 61 91 51C93 60 87 67 79 67H24Q11 67 9.5 52Z"/>
    <path d="M25 36q4 0 7 2M74 37q-4 0-7 3"/>`;
  const flake = `<path d="M0-9V9M-7.8-4.5 7.8 4.5M-7.8 4.5 7.8-4.5" stroke-width="4.3"/>`;
  let art = '';
  if(kind === 'sun') art = day ? sun : moon;
  else if(kind === 'some' || kind === 'cloud') {
    art = kind==='some' ? `<g transform="translate(30 0) scale(.67)" stroke-width="7.5">${day?sun:moon}</g>`
      : `<g transform="translate(20 4) scale(.8)" stroke-width="6.3">${cloud.replace('#fff','#b7c8e8').replace('#c3dffb','#9db2db')}</g>`;
    art += `<g transform="translate(0 23) scale(.9)">${cloud}</g>`;
  } else {
    art = `<g transform="translate(0 -10)">${kind === 'storm' ? cloud.replace('#fff','#c8c3f4').replace('#c3dffb','#a1a0d4') : cloud}</g>`;
    if(kind==='snow'||kind==='mix') {
      art += `<g transform="translate(29 76)">${flake}</g><g transform="translate(72 75)">${flake}</g>`;
      art += kind==='snow' ? `<g transform="translate(50 84)">${flake}</g>` : '<path d="M54 72 46 89"/>';
    }
    if(kind==='rain'||kind==='drizzle') art += '<path d="M31 72 24 85M53 74 45 90M74 72 67 85"/>';
    if(kind==='rain') art += '<path d="M34 68 27 81M56 70 48 86M77 68 70 81" stroke="#2398ed"/>';
    if(kind==='mist') art += '<path d="M11 72H66M77 72H87M24 85H76"/>';
    if(kind==='storm') art += '<path fill="#ffce30" stroke-width="4.2" d="M48 49 32 74H49L43 95 71 63H55L65 49Z"/>';
  }
  return `<svg class="weather${large?' big':''}" role="img" aria-label="${label}" viewBox="0 0 100 100" fill="none" stroke="#181925" stroke-width="${large?3.9:5.1}" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
}
