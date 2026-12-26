// Сборка index.html из данных: node tools/build.mjs
import fs from 'node:fs'; import crypto from 'node:crypto'; import * as D from '../src/data.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), js = f => fs.existsSync(f) ? JSON.parse(rd(f)) : {}, S = js('src/sizes.json'), W = js('src/wall.json'), F = js('src/flight.json'), N = '\u00a0';
const hash = f => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8), h = f => f + '?v=' + hash(f);
// короткие слова не остаются в конце строки, цена не отрывается от рубля
const ty = s => { const r = /(^|[\s(«>\u00a0])(а|в|во|и|к|ко|на|не|ни|но|о|об|от|по|с|со|у|за|из|до|для|без|как|или|мы|вы|их|то|же|что|это|где|вся|тут)\s+/gi; return s.replace(/(\d)(\d{3})(?=\s₽)/g, `$1${N}$2`).replace(/\s(\S{1,7})$/, N + '$1').replace(r, (m, a, b) => a + b + N).replace(r, (m, a, b) => a + b + N).replace(/(\d) (₽|минут|мин|человек|м|лет|года|час|часа)/g, `$1${N}$2`); };
const sh = s => s.replace(/с понедельника по субботу/, 'пн–сб').replace(/понедельник/g, 'пн').replace(/вторник/g, 'вт').replace(/среда/g, 'ср').replace(/четверг/g, 'чт').replace(/пятница/g, 'пт');
const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, N) + N + '₽';
const img = (n, alt, sizes = '100vw', o = '') => { const s = S[n]; if (!s) throw new Error('нет размера ' + n); const m = S[n + '-m']; return `<img src="assets/img/${n}.webp"${m ? ` srcset="assets/img/${n}-m.webp ${m[0]}w, assets/img/${n}.webp ${s[0]}w" sizes="${sizes}"` : ''} width="${s[0]}" height="${s[1]}" alt="${alt}" loading="lazy" decoding="async" ${o}>`; };
const spr = (k, o = '') => { const s = S['spr/' + k]; return `<img src="assets/spr/${k}.webp" width="${s[0]}" height="${s[1]}" alt="" loading="lazy" decoding="async" ${o}>`; };
const wall = (k, cls) => `<svg class="wl ${cls}" viewBox="0 0 ${W[k].w} ${W[k].h}" aria-hidden="true"><path fill-rule="evenodd" d="${W[k].d}"/></svg>`;
const url = 'https://purich755.github.io/Vselennaya/', title = 'Детский клуб «Вселенная возможностей» в Казани, Карбышева, 15', desc = 'Подготовка к школе, танцы, шахматы, английский, робототехника, театр, логопед и нейропсихолог в одном клубе. Расписание, цены и люди, которые занимаются с детьми.';
const call = (c = '') => `<a class="btn ${c}" href="tel:${D.TEL}">Позвонить</a>`, wa = (c = '', t = 'Написать в WhatsApp') => `<a class="btn ${c}" href="${D.WA}" target="_blank" rel="noopener">${t}</a>`;
const tel = D.tel.replace(/ /g, N).replace(/-/g, '\u2011');
const wave = i => { const p = ['M0 40C180 8 340 6 520 26S900 62 1100 34 1420 6 1600 30V80H0Z', 'M0 24C220 58 420 60 640 36S1040 4 1240 26 1500 52 1600 38V80H0Z', 'M0 34C140 14 300 12 470 32S820 58 1020 44 1380 10 1600 26V80H0Z'][i % 3]; return `<svg class="wave" viewBox="0 0 1600 80" preserveAspectRatio="none" aria-hidden="true"><path d="${p}"/></svg>`; };

const body = `
<a class="skip" href="#week">К расписанию и ценам</a>
<header class="top" data-top>
  <a class="brand" href="#top" aria-label="Вселенная возможностей, в начало"><img src="assets/img/logo.webp" width="${S.logo[0]}" height="${S.logo[1]}" alt=""><span>Вселенная<br>возможностей</span></a>
  <nav id="nav" aria-label="Разделы"><a href="#fly">Занятия</a><a href="#knot">Специалисты</a><a href="#week">Расписание и цены</a><a href="#rooms">Комнаты</a><a href="#team">Команда</a><a href="#door">Как найти</a></nav>
  <a class="top-tel" href="tel:${D.TEL}">${tel}</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav">Меню</button>
</header>
<main>

<section class="sky" id="top" data-sky>
  <div class="stage">
    <picture class="poster"><source media="(max-aspect-ratio:9/10)" type="image/avif" srcset="assets/img/hero-p.avif"><source media="(max-aspect-ratio:9/10)" srcset="assets/img/hero-p.webp"><source type="image/avif" srcset="assets/img/hero-l.avif"><img src="assets/img/hero-l.webp" width="1920" height="1080" alt="Подвесной мобиль из самодельных планет перед синей стеной с нарисованными облаками и звёздами: грифельный шар с кольцом-линейкой, зеркальный шар, шахматный, фетровый глобус, шар из кирпичиков, театральный занавес и клубок пряжи" fetchpriority="high"></picture>
    <video class="loop" muted loop playsinline disablepictureinpicture preload="none" aria-hidden="true" tabindex="-1"></video>
    <canvas class="film" aria-hidden="true"></canvas>
    <div class="hero">
      <h1>Целая вселенная <span>во${N}дворе на${N}Карбышева</span></h1>
      <p>${ty('Детский клуб в Казани для ребят от 1,5 до 12 лет. Школа, танцы, шахматы, английский, логопед и нейропсихолог за одной дверью.')}</p>
      <div class="row">${call()}${wa('ghost')}</div>
    </div>
    <div class="fly" id="fly">
      <h2 class="sr">Семь планет, семь занятий</h2>
      ${D.planets.map((p, i) => `<article class="pl ${/globe|velvet/.test(p.k) ? 'r' : ''}" data-i="${i}" id="p-${p.k}">
        <div class="pl-s">${spr(p.k)}</div>
        <h3>${p.t.replace(/ (к|и) /g, ' $1' + N).split(' ').map(w => `<span class="ln"><span>${w}</span></span>`).join(' ')}</h3>
        <p>${ty(p.d)}</p>
        <dl><div><dt>Возраст</dt><dd>${ty(p.a)}</dd></div><div><dt>Когда</dt><dd><span class="l">${ty(p.w)}</span><span class="s" aria-hidden="true">${ty(sh(p.w))}</span></dd></div><div><dt>Цена</dt><dd>${rub(p.p)} за${N}раз, ${rub(p.p10)} за${N}10${p.n ? ' ' + ty(p.n) : ''}</dd></div>${p.who ? `<div><dt>Кто ведёт</dt><dd>${ty(p.who)}</dd></div>` : ''}</dl>
      </article>`).join('')}
      <div class="beads" role="group" aria-label="Перейти к занятию">${D.planets.map((p, i) => `<button type="button" data-go="${i}" aria-label="${p.t}" style="--c:${['#2F6B53', '#C9CDD3', '#8A5A35', '#9CC42B', '#F6B818', '#B3142A', '#F09A5B'][i]}"></button>`).join('')}</div>
    </div>
  </div>
</section>

<section class="knot peach" id="knot">${wave(2)}
  <div class="wrap">
    <div class="kn-h"><h2>Если что-то запуталось, распутаем</h2><p>${ty('Не выговаривает «р», путает буквы, быстро устаёт, не может усидеть. С этого обычно начинается знакомство с логопедом или нейропсихологом, и ничего страшного в нём нет.')}</p></div>
  </div>
  <canvas class="yarn" aria-hidden="true"></canvas>
  <div class="wrap">
    <ol class="steps">${D.steps.map(([t, d]) => `<li><h3>${ty(t)}</h3><p>${ty(d)}</p></li>`).join('')}</ol>
    <div class="kn-b">
      <figure>${img('logoped', D.rooms[0].ph[0][1], '(max-width:760px) 88vw, 34vw')}</figure>
      <ul class="help">${D.help.map(x => `<li><div><h3>${ty(x.t)}</h3><p>${ty(x.d)}</p></div><b>${rub(x.p)}${x.m ? `<small>${x.m}</small>` : ''}</b></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="week sun" id="week">${wave(0)}
  <div class="wrap">
    <div class="wk-h"><h2>Соберите свою неделю</h2><p>${ty('Поставьте возраст и выберите занятия. Они повиснут на своих днях, а мы посчитаем, сколько это стоит.')}</p></div>
    <div class="wk-c">
      <div class="age"><label for="age">Ребёнку <output for="age">6${N}лет</output></label><input id="age" type="range" min="2" max="14" step="1" value="6"></div>
      <div class="pick" role="group" aria-label="Занятия">${D.plan.map(p => `<button type="button" aria-pressed="false" data-id="${p.id}">${spr(p.k)}<span>${p.t}<small>${ty(p.s)}</small></span></button>`).join('')}</div>
      <p class="young" hidden>${ty('До четырёх лет групп в сетке нет. Позвоните, подскажем, с чего начать малышу.')}</p>
    </div>
  </div>
  <div class="mob" aria-live="off">
    <img class="bar" src="assets/spr/bar.webp" width="${S['spr/bar'][0]}" height="${S['spr/bar'][1]}" alt="" loading="lazy" decoding="async">
    <ol>${D.days.map(d => `<li><h3>${d}</h3><div class="hang"></div></li>`).join('')}</ol>
  </div>
  <div class="wrap">
    <div class="sum"><p data-sum aria-live="polite"></p><a class="btn dark" data-send href="${D.WA}" target="_blank" rel="noopener">Отправить в WhatsApp</a></div>
    <details class="all"><summary>Весь прайс на 2026–2027 год</summary><div class="tabs">${D.price.map(([t, r]) => `<table><caption>${t}</caption><thead><tr><th scope="col"><span class="sr">Занятие</span></th><th scope="col">один раз</th><th scope="col">5 занятий</th><th scope="col">10 занятий</th></tr></thead><tbody>${r.map(x => `<tr><th scope="row">${ty(x[0])}</th>${x.slice(1).map(v => `<td>${rub(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`).join('')}</div><p>${ty('К десяти занятиям шахматами добавляют одиннадцатое в подарок.')}</p></details>
  </div>
</section>

<section class="rooms paper" id="rooms">${wave(1)}
  <div class="wrap">
    <h2>Три комнаты, у${N}каждой свой характер</h2>
    <div class="rm" data-rooms>
      <div class="rm-v"><div class="rm-i">${D.rooms.map((r, i) => `<div class="${i ? '' : 'on'}">${img(r.k, r.a, '(max-width:900px) 92vw, 62vw')}</div>`).join('')}</div><canvas aria-hidden="true"></canvas></div>
      <div class="rm-t">
        <div class="rm-b" role="tablist" aria-label="Комнаты">${D.rooms.map((r, i) => `<button type="button" role="tab" id="rt-${r.k}" aria-controls="rp-${r.k}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" class="${r.k}">${r.t}</button>`).join('')}</div>
        ${D.rooms.map((r, i) => `<div class="rm-p${i ? '' : ' on'}" role="tabpanel" id="rp-${r.k}" aria-labelledby="rt-${r.k}"><p>${ty(r.d)}</p><div class="ph">${r.ph.map(([n, a]) => `<figure>${img(n, a, '(max-width:900px) 44vw, 15vw')}</figure>`).join('')}</div></div>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="team green" id="team">${wave(2)}
  <div class="wrap tm-h"><h2>Кого ребёнок увидит за${N}дверью</h2><div class="arr"><button type="button" data-prev aria-label="Назад"></button><button type="button" data-next aria-label="Вперёд"></button></div></div>
  <ul class="tm" tabindex="0" aria-label="Команда клуба">${D.team.map(([i, n, r, d], j) => `<li><figure class="c${j % 4}">${img('p' + i, `${n}, ${r.toLowerCase()}`)}</figure><h3>${n.replace(' ', '<br>')}</h3><p>${ty(r)}</p>${d ? `<p class="dy">${ty(d)}</p>` : ''}</li>`).join('')}</ul>
</section>

<section class="holes violet" id="inside">${wave(0)}${wall('a', 'w1')}${wall('s1', 'w3 y')}${wall('s3', 'w4 y')}${wall('s5', 'w5 y')}
  <div class="wrap">
    <h2>Загляните внутрь</h2>
    <div class="hl">${D.holes.map(([v, t, a], i) => `<figure class="h${i}"><div class="hole"><video data-v="${v}" muted loop playsinline disablepictureinpicture preload="none" poster="assets/img/v-${v}.webp" aria-label="${a}"></video><img src="assets/spr/port.webp" width="800" height="800" alt="" loading="lazy" decoding="async"></div><figcaption>${ty(t)}</figcaption></figure>`).join('')}</div>
    <div class="q-t"><h2 class="q-h">Что говорят родители</h2>${wall('moon', 'w6 y')}</div>
    <div class="qs">${D.reviews.map(([t, n]) => `<blockquote><p>${ty(t)}</p><footer>${n}</footer></blockquote>`).join('')}</div>
  </div>
</section>

<section class="door blue" id="door">${wave(1)}
  <div class="wrap dr">
    <figure>${img('door', 'Вход в клуб со двора: козырёк, баннер с Вселенышем и панно с космонавтом на стене', '(max-width:900px) 92vw, 46vw')}</figure>
    <div class="dr-t">
      <h2>Вход со${N}стороны двора</h2>
      <p class="ad">Казань, улица Карбышева,${N}15</p>
      <p>${ty('Ищите козырёк и космонавта на стене. От остановки «Улица Карбышева» пять минут пешком, от метро «Горки» десять.')}</p>
      <a class="big" href="tel:${D.TEL}">${tel}</a>
      <p>${ty('Каждый день с 8:00 до 21:00. Группы занимаются с понедельника по субботу.')}</p>
      <div class="row">${wa()}<a class="btn ghost" href="${D.YA}" target="_blank" rel="noopener">Построить маршрут</a></div>
    </div>
  </div>
  <div class="map"><img src="assets/img/map.webp" width="1700" height="1100" alt="Карта: клуб на улице Карбышева, 15, рядом с метро «Горки»" loading="lazy" decoding="async"><div class="pin">${spr('slate')}<span>Карбышева, 15</span></div><small>© участники OpenStreetMap</small></div>
</section>
</main>
<footer class="ft"><div class="wrap">
  <a class="brand" href="#top" aria-label="Вселенная возможностей, в начало"><img src="assets/img/logo.webp" width="${S.logo[0]}" height="${S.logo[1]}" alt="" loading="lazy"><span>Вселенная<br>возможностей</span></a>
  <ul><li><a href="${D.VK}" target="_blank" rel="noopener">ВКонтакте</a></li><li><a href="${D.TG}" target="_blank" rel="noopener">Telegram</a></li><li><a href="${D.MAX}" target="_blank" rel="noopener">MAX</a></li></ul>
  <p>${ty('Демонстрационный макет сайта. Цены и расписание из группы клуба ВКонтакте, декабрь 2026 года.')}</p>
</div></footer>`;

const film = fs.existsSync('assets/fl/000.avif') ? hash('assets/fl/000.avif').slice(0, 5) : '1', vs = ['yarn', 'rooms'].map(n => `${n}:'${hash(`js/${n}.js`)}'`).join(',') + `,film:'${film}'`;
const html = `<!doctype html>
<html lang="ru" class="static"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="noindex"><meta name="theme-color" content="#1673B4">
<link rel="canonical" href="${url}"><link rel="icon" href="assets/img/favicon.png" type="image/png"><link rel="apple-touch-icon" href="assets/img/touch.png">
<meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${url}assets/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="assets/fonts/ma.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/fonts/golos.woff2" as="font" type="font/woff2" crossorigin>
<script>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.remove('static')</script>
<link rel="stylesheet" href="${h('css/site.css')}">
</head><body>${body}
<script>window.VER={${vs}};window.FLY=${JSON.stringify(F)};window.PLAN=${JSON.stringify(D.plan)};window.WA='${D.WA}'</script>
${['gsap.min', 'ScrollTrigger.min', 'lenis.min'].map(n => `<script defer src="${h(`js/vendor/${n}.js`)}"></script>`).join('')}
<script defer src="${h('js/gl.js')}"></script><script defer src="${h('js/site.js')}"></script>
</body></html>`;
fs.writeFileSync('index.html', html); console.log('index.html', Math.round(html.length / 1024), 'КБ');
