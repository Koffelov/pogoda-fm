'use strict';
const $ = id => document.getElementById(id);
const popular = [
  ['Москва',55.752,37.618],['Санкт-Петербург',59.939,30.315],['Казань',55.79,49.12],
  ['Новосибирск',55.041,82.935],['Екатеринбург',56.851,60.613],['Владивосток',43.106,131.873],
  ['Минск',53.9,27.567],['Алматы',43.25,76.95],['Астана',51.18,71.446],
  ['Краснодар',45.045,38.976],['Сочи',43.6,39.73],['Красноярск',56.018,92.868],
  ['Хабаровск',48.483,135.083],['Самара',53.2,50.15],['Уфа',54.743,55.968]
].map(([name,lat,lon])=>({name,lat,lon}));
function read(key) {
  try {return JSON.parse(localStorage.getItem('pogoda-fm:'+key))} catch {return null}
}
function save(key, val) {
  try {localStorage.setItem('pogoda-fm:'+key,JSON.stringify(val))} catch {}
}
function valid(p) {
  return p && typeof p.name==='string' && p.name.trim().length && p.name.length<=100 &&
    Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat)<=90 && Math.abs(p.lon)<=180;
}
function sharedPlace() {
  const params=new URLSearchParams(location.search);
  const p={name:params.get('city'),lat:parseFloat(params.get('lat')),lon:parseFloat(params.get('lon'))};
  return valid(p) ? p : null;
}
const stored=read('recent');
let recent=Array.isArray(stored)?stored.filter(valid).slice(0,5):[];
let place=sharedPlace()||recent[0]||popular[0], units=read('units')==='F'?'F':'C';
let data, index=0, weekly=false, offset=0, updated=0, stale=false, retryPlace=place;
let controller, inProgress=false, toastTimer, lastQuery=0, matchIndex=-1, matches=[], searchTimer, searchRequest;
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
const fmt=n=>String(n).padStart(2,'0');
function degrees(value) {
  if(!Number.isFinite(value)) return '—';
  return String(Math.round(units==='F'?value*1.8+32:value)).replace('-','−')+'°';
}
const wind=v=>Number.isFinite(v)?v.toFixed(1).replace('.',',').replace(',0','')+' м/с':'—';
const pct=v=>Number.isFinite(v)?Math.round(v)+'%':'—';
const cap=t=>t[0].toUpperCase()+t.slice(1);
function dateText(date,short=false) {
  return cap(new Date(date.slice(0,10)+'T12:00Z').toLocaleDateString('ru-RU',{
    timeZone:'UTC',weekday:short?'short':'long',day:'numeric',month:short?'short':'long'
  })).replace(/\.$/,'');
}
function clock(ms=Date.now()) {
  const local=new Date(ms+data.utc_offset_seconds*1000);
  return fmt(local.getUTCHours())+':'+fmt(local.getUTCMinutes());
}
function dateLine() {
  if(!data) return;
  const stamp=stale?data.current.time.slice(11,16):clock();
  $('when').textContent=dateText(data.current.time)+' · '+stamp;
  $('stamp').textContent=(stale?'Сохранено в ':'Обновлено в ')+clock(updated);
}
const quips={
  snow:['Чат, кто снег заказывал?!','Мир прогрузился в зимнем биоме.','Снежки или катка дома?','Лепим босса из снега!'],
  mist:['Кто убрал дальность обзора?','Город ещё грузится…','За окном 144p.'],
  storm:['Чат, у неба включён микрофон!','Гром на всю громкость!','Молния зашла в чат.'],
  rain:['Чат, зонт в инвентаре?','Дождь пошёл. Я тоже… за чаем.','Кто оставил кран открытым?','Лужи сегодня в топе!'],
  mix:['Только без дрифта на тротуаре!','На улице каток без коньков.','Ступай как пингвин!'],
  cloud:['Чат, солнце ушло в АФК.','Кто поставил серый фильтр?','Облака заняли весь экран.','Где кнопка «вернуть солнце»?'],
  some:['Солнце играет в прятки.','Чат, кто в команде облаков?','Солнечно, но с перерывами.'],
  sun:['Чат, го гулять!','Очки надели? Тогда погнали!','Солнце вышло. Твой ход!'],
  night:['Луна вышла в эфир!','Пора считать звёзды, чат.','Ночное небо в 4K.'],
  heat:['Чат, мы в духовке?!','Срочно ищем тень и мороженое!','Загружаю летний скин.'],
  frost:['Чат, надеваем всё и сразу!','Мороз на максималках!','Пора влезать в пуховик.'],
  any:['Чат, как у вас за окном?','Глянул в окно. Докладываю!','Ставлю чайник, кто со мной?']
};
function say(next=false) {
  if(!data) return;
  const now=data.current;
  let kind=describe(now.weather_code)[1];
  if(kind==='drizzle') kind='rain';
  if(['sun','some','cloud'].includes(kind)) {
    if(now.apparent_temperature<=-12) kind='frost';
    else if(now.apparent_temperature>=30) kind='heat';
    else if(!now.is_day && kind!=='cloud') kind='night';
  }
  const lines=quips[kind]||quips.any;
  if(next) offset=(offset+1)%lines.length;
  const phrase=lines[offset%lines.length];
  $('quote').textContent=phrase;
  $('quip').classList.toggle('long-quote',phrase.length>25);
  if(next&&!lessMotion.matches) $('quote').animate([{opacity:0,transform:'scale(.84)'},{opacity:1,transform:'scale(1)'}],{duration:190});
}
$('quip').onclick=()=>say(true);
function toast(message, duration=3500) {
  clearTimeout(toastTimer);
  $('toast').textContent=message;
  $('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,duration);
}
function report() {
  $('city').textContent=place.name;
  $('place').title=place.name+' — выбрать город';
  $('c').setAttribute('aria-pressed',String(units==='C'));
  $('f').setAttribute('aria-pressed',String(units==='F'));
  if(!data) return;
  const now=data.current, temp=degrees(now.temperature_2m);
  const label=describe(now.weather_code)[0];
  document.title=place.name+' '+temp+units+' · '+label+' — Погода FM';
  $('temp').textContent=temp.slice(0,-1);
  const degree=document.createElement('span');
  degree.textContent='°';
  $('temp').append(degree);
  $('temp').className=temp.length>4?'xlong':temp.length>3?'long':temp.length===3?'medium':'';
  $('condition').textContent=label;
  $('condition').classList.toggle('wide',label.length>18);
  $('symbol').innerHTML=weatherArt(now.weather_code,now.is_day,true);
  $('feels').textContent='Ощущается как '+degrees(now.apparent_temperature);
  $('humidity').textContent=pct(now.relative_humidity_2m);
  $('wind').textContent=wind(now.wind_speed_10m);
  $('rain').textContent=pct(data.hourly.precipitation_probability[index]);
  $('live').classList.toggle('off',stale);
  $('live').querySelector('span').textContent=stale?'Из кэша':'В эфире';
  $('city').classList.toggle('long-name',place.name.length>11);
  dateLine();
  say();
}
function arrows() {
  const strip=$('strip'), limit=strip.scrollWidth-strip.clientWidth;
  $('prev').disabled=strip.scrollLeft<2;
  $('next').disabled=strip.scrollLeft>=limit-2;
  document.querySelector('.arrows').hidden=weekly && limit<3;
}
function move(dir) {
  const strip=$('strip'),step=strip.children[1]?.offsetLeft-strip.children[0]?.offsetLeft;
  if(step) strip.scrollBy({left:step*Math.max(1,Math.floor(strip.clientWidth/step))*dir,behavior:lessMotion.matches?'instant':'smooth'});
}
$('prev').onclick=()=>move(-1);
$('next').onclick=()=>move(1);
$('strip').onscroll=arrows;
new ResizeObserver(arrows).observe($('strip'));
function forecast(reset=true) {
  $('days').setAttribute('aria-pressed',String(weekly));
  $('hours').setAttribute('aria-pressed',String(!weekly));
  const strip=$('strip');
  strip.classList.toggle('daily',weekly);
  strip.setAttribute('aria-label',weekly?'Прогноз на 7 дней':'Следующие 24 часа');
  if(!data) return;
  const source=weekly?data.daily:data.hourly;
  const count=weekly?7:24;
  let html='';
  for(let n=0;n<count;n++) {
    const i=weekly?n:index+n, time=source.time[i];
    if(!time) break;
    const dayLabel=n===0?'Сегодня':n===1?'Завтра':dateText(time,true);
    const heading=weekly?dayLabel:n===0?'Сейчас':time.slice(11);
    const exact=weekly?dateText(time):dateText(time)+', '+heading;
    const code=weekly||n?source.weather_code[i]:data.current.weather_code;
    const day=weekly?true:n?source.is_day[i]:data.current.is_day;
    const temp=weekly?degrees(source.temperature_2m_max[i])+' <small>'+degrees(source.temperature_2m_min[i])+'</small>':
      degrees(n?source.temperature_2m[i]:data.current.temperature_2m);
    const prob=pct(weekly?source.precipitation_probability_max[i]:source.precipitation_probability[i]);
    html+=`<button class="slot" data-index="${i}" aria-haspopup="dialog" title="${exact} · ${describe(code)[0]}">
      <span>${heading}</span>${weatherArt(code,day)}<strong>${temp}</strong>
      <span class="precip" aria-label="Вероятность осадков ${prob}">${icon('drop')}${prob}</span></button>`;
  }
  const old=strip.scrollLeft;
  strip.innerHTML=html;
  strip.scrollLeft=reset?0:old;
  arrows();
}
$('hours').onclick=()=>{weekly=false;forecast()};
$('days').onclick=()=>{weekly=true;forecast()};
$('strip').onclick=e=>{
  const button=e.target.closest('.slot');
  if(!button||!data) return;
  details(Number(button.dataset.index));
};
for(const u of ['C','F']) $(u.toLowerCase()).onclick=()=>{
  units=u;
  save('units',u);
  report();
  forecast(false);
};
function details(i) {
  const d=data.daily,h=data.hourly,now=data.current, cur=i===index;
  const time=weekly?d.time[i]:h.time[i];
  $('detailTitle').textContent=dateText(time)+(weekly?'':cur?' · Сейчас':' · '+time.slice(11));
  function line(label,value) {return '<div class="line"><span>'+label+'</span><b>'+value+'</b></div>'}
  const code=weekly?d.weather_code[i]:cur?now.weather_code:h.weather_code[i];
  const day=weekly?1:cur?now.is_day:h.is_day[i];
  const val=(key)=>cur?now[key]:h[key][i];
  const temp=weekly?degrees(d.temperature_2m_max[i])+' / '+degrees(d.temperature_2m_min[i]):degrees(val('temperature_2m'));
  let html='<div class="peek">'+weatherArt(code,day)+'<div><strong>'+temp+'</strong><small>'+describe(code)[0]+'</small></div></div>';
  if(weekly) {
    html+=line('Вероятность осадков',pct(d.precipitation_probability_max[i]))+line('Ветер до',wind(d.wind_speed_10m_max[i]));
    if(d.sunrise[i]&&d.sunset[i]) html+=line('Восход / закат',d.sunrise[i].slice(11)+' / '+d.sunset[i].slice(11));
    h.time.forEach((t,k)=>{
      if(t.startsWith(time)&&Number(t.slice(11,13))%3===0) {
        html+='<div class="line hour"><span>'+t.slice(11)+'</span>'+weatherArt(h.weather_code[k],h.is_day[k])+
          '<span class="precip">'+icon('drop')+pct(h.precipitation_probability[k])+'</span><b>'+degrees(h.temperature_2m[k])+'</b></div>';
      }
    });
  } else {
    html+=line('Ощущается как',degrees(val('apparent_temperature')))+line('Вероятность осадков',pct(h.precipitation_probability[i]))+
      line('Ветер',wind(val('wind_speed_10m')))+line('Влажность',pct(val('relative_humidity_2m')))+
      line('Давление',Number.isFinite(val('surface_pressure'))?Math.round(val('surface_pressure')*.750062)+' мм рт. ст.':'—');
  }
  $('breakdown').innerHTML=html;
  $('detail').showModal();
  $('detail').scrollTop=0;
}
$('detail').querySelector('.close').onclick=()=>$('detail').close();
$('detail').onclick=e=>{
  const r=$('detail').getBoundingClientRect();
  if(e.target===$('detail')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) $('detail').close();
};
const currentFields='temperature_2m,weather_code,apparent_temperature,is_day,relative_humidity_2m,wind_speed_10m,surface_pressure';
const dailyFields='weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset';
async function fetchJSON(url, request, timeout=10000) {
  const timer=setTimeout(()=>request.abort(),timeout);
  try {
    const response=await fetch(url,{signal:request.signal,referrerPolicy:'no-referrer'});
    if(!response.ok) throw Error(response.status);
    return await response.json();
  } finally {clearTimeout(timer)}
}
function same(a,b) {return a&&b&&a.lat===b.lat&&a.lon===b.lon}
function usable(d) {
  return Number.isFinite(d?.current?.temperature_2m) && d?.daily?.time?.length>=7 &&
    d?.hourly?.time?.length>=48 && Number.isFinite(d.utc_offset_seconds) &&
    d.hourly.time.includes(d.current.time.slice(0,13)+':00');
}
function showForecast(locationData,result,time,cached) {
  place=locationData;
  data=result;
  updated=time;
  stale=cached;
  index=data.hourly.time.indexOf(data.current.time.slice(0,13)+':00');
  $('quip').disabled=false;
  report();
  forecast();
}
async function loadWeather(p, change=false) {
  if(!valid(p)) return;
  controller?.abort();
  const request=controller=new AbortController();
  inProgress=true;
  $('refresh').disabled=true;
  $('alert').hidden=true;
  $('poster').setAttribute('aria-busy','true');
  $('stamp').textContent='Обновляем…';
  if(change) {
    offset=0;
    toast('Ищем прогноз · '+p.name,10500);
  }
  const params=new URLSearchParams({latitude:p.lat,longitude:p.lon,
    current:currentFields,hourly:currentFields+',precipitation_probability',
    daily:dailyFields,timezone:'auto',wind_speed_unit:'ms',forecast_days:7});
  try {
    const result=await fetchJSON('https://api.open-meteo.com/v1/forecast?'+params,request);
    if(request!==controller) return;
    if(!usable(result)) throw Error('Нет прогноза');
    if(change) {
      if(!p.geo) {
        recent=[p,...recent.filter(item=>!same(item,p))].slice(0,5);
        save('recent',recent);
      }
      if(location.search) history.replaceState(null,'',location.pathname);
      $('toast').hidden=true;
    }
    const now=Date.now();
    showForecast(p,result,now,false);
    if(!p.geo) save('latest',{p,result,now});
  } catch {
    if(request!==controller) return;
    $('toast').hidden=true;
    retryPlace=p;
    const cache=read('latest');
    if(!data&&same(cache?.p,p)&&usable(cache.result)&&Date.now()-cache.now<6*3600000) {
      showForecast(p,cache.result,cache.now,true);
    }
    if(!data) {
      $('when').textContent='Прогноз недоступен';
      $('stamp').textContent='Обновить';
      $('quote').textContent='Чат, связь пропала…';
      $('live').classList.add('off');
      $('live').querySelector('span').textContent='Пауза';
    } else {
      if(same(p,place)) stale=true;
      report();
    }
    $('alert').firstElementChild.textContent='Не удалось обновить прогноз для города «'+p.name+'».'+(data?' Показаны последние данные.':' Проверьте подключение.');
    $('alert').hidden=false;
  } finally {
    if(request===controller) {
      $('poster').setAttribute('aria-busy','false');
      $('refresh').disabled=false;
      inProgress=false;
    }
  }
}
$('refresh').onclick=()=>loadWeather(place);
$('retry').onclick=()=>loadWeather(retryPlace,!same(place,retryPlace));
function sync() {
  if(document.hidden||inProgress) return;
  if(!data || Date.now()-updated>15*60000 || clock().slice(0,2)!==data.current.time.slice(11,13)) loadWeather(place);
  else dateLine();
}
setInterval(sync,60000);
document.addEventListener('visibilitychange',sync);
window.addEventListener('online',()=>{if(!$('alert').hidden) $('retry').click()});
const q=$('query');
function renderChoices(list,title) {
  matches=list;
  matchIndex=-1;
  q.removeAttribute('aria-activedescendant');
  $('caption').textContent=title;
  $('choices').replaceChildren();
  list.forEach((p,i)=>{
    const row=document.createElement('button');
    row.type='button';
    row.id='city-'+i;
    row.tabIndex=-1;
    row.setAttribute('role','option');
    row.setAttribute('aria-selected','false');
    row.innerHTML=icon('pin');
    const text=document.createElement('span');
    text.textContent=p.name;
    if(p.note) {
      const note=document.createElement('small');
      note.textContent=p.note;
      text.append(note);
    }
    row.append(text);
    row.onclick=()=>choose(p);
    $('choices').append(row);
  });
  $('results').hidden=false;
  q.setAttribute('aria-expanded','true');
}
function hideSearch() {
  clearTimeout(searchTimer);
  lastQuery++;
  searchRequest?.abort();
  $('results').hidden=true;
  q.setAttribute('aria-expanded','false');
  q.removeAttribute('aria-activedescendant');
}
function clearSearch() {
  q.value='';
  $('clear').hidden=true;
  hideSearch();
  q.blur();
}
let geoToken=0;
function choose(p) {
  if(!p) return;
  geoToken++;
  clearSearch();
  loadWeather(p,true);
}
function getChoices(immediate=false) {
  const name=q.value.trim();
  const id=++lastQuery;
  clearTimeout(searchTimer);
  searchRequest?.abort();
  $('clear').hidden=!q.value;
  const local=[...recent,...popular.filter(p=>!recent.some(r=>same(p,r)))];
  if(!name) return renderChoices(local.slice(0,6),recent.length?'Недавние и популярные':'Популярные города');
  const fallback=local.filter(p=>p.name.toLowerCase().startsWith(name.toLowerCase())).slice(0,6);
  if(name.length<2) return renderChoices(fallback,'Введите ещё хотя бы одну букву');
  renderChoices(fallback,'Ищем города…');
  searchTimer=setTimeout(async()=>{
    try {
      const params=new URLSearchParams({name,language:'ru',count:8,format:'json'});
      const json=await fetchJSON('https://geocoding-api.open-meteo.com/v1/search?'+params,searchRequest=new AbortController(),6000);
      if(id!==lastQuery) return;
      const all=(json.results||[]).map(r=>({name:r.name,lat:r.latitude,lon:r.longitude,
        note:[r.admin1===r.name?null:r.admin1,r.country].filter(Boolean).join(', ')})).filter(valid);
      const cities=all.length?all:fallback;
      if(immediate&&cities.length) return choose(cities[0]);
      renderChoices(cities,cities.length?'Выберите город':'Такого города не нашли. Проверьте название.');
    } catch {
      if(id===lastQuery) renderChoices(fallback,'Поиск недоступен. Попробуйте ещё раз.');
    }
  },immediate?0:280);
}
q.onfocus=()=>getChoices();
q.onclick=()=>{if($('results').hidden) getChoices()};
q.oninput=()=>getChoices();
q.onkeydown=e=>{
  if(e.key==='Escape') clearSearch();
  if(!['ArrowDown','ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  if($('results').hidden) getChoices();
  if(!matches.length) return;
  const n=matches.length;
  matchIndex=(matchIndex+(e.key==='ArrowDown'?1:matchIndex===-1?0:-1)+n)%n;
  const selected=$('city-'+matchIndex);
  q.setAttribute('aria-activedescendant',selected.id);
  for(const row of $('choices').children) row.setAttribute('aria-selected',String(row===selected));
  selected.scrollIntoView({block:'nearest'});
};
$('searchForm').onsubmit=e=>{
  e.preventDefault();
  if(matches.length&& !$('results').hidden) choose(matches[Math.max(0,matchIndex)]);
  else getChoices(true);
};
$('clear').onclick=()=>{q.value='';q.focus();getChoices()};
$('place').onclick=()=>{q.focus();q.select();getChoices()};
for(const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
  if(!$('searchBox').contains(e.target)&&!$('results').hidden) hideSearch();
});
$('locate').onclick=()=>{
  clearSearch();
  if(!navigator.geolocation) return toast('Геолокация недоступна. Найдите город вручную.');
  const id=++geoToken;
  toast('Определяем местоположение…',12000);
  navigator.geolocation.getCurrentPosition(pos=>{
    if(id!==geoToken) return;
    const round=n=>Math.round(n*100)/100;
    choose({name:'Моё место',lat:round(pos.coords.latitude),lon:round(pos.coords.longitude),geo:true});
  },error=>{
    if(id===geoToken) toast(error.code===1?'Доступ к геопозиции закрыт. Введите город вручную.':'Не удалось определить место. Введите город вручную.');
  },{maximumAge:300000,timeout:10000});
};
$('share').onclick=async()=>{
  const link=new URL(location.href);
  link.search='';
  link.hash='';
  if(!place.geo) link.search=new URLSearchParams({city:place.name,lat:place.lat,lon:place.lon});
  const payload={title:'Погода FM',url:link.href};
  try {
    if(navigator.share) await navigator.share(payload);
    else {
      await navigator.clipboard.writeText(link.href);
      toast(place.geo?'Ссылка на сайт скопирована без геопозиции':'Ссылка на прогноз скопирована');
    }
  } catch(e) {
    if(e.name!=='AbortError') prompt('Скопируйте ссылку',link.href);
  }
};
$('quip').disabled=true;
report();
loadWeather(place);
