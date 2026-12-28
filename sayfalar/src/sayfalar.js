// Ali Eren Yolcu · Portfolyo · akış ve proje sayfaları
// Adresler: #/akis valizin içi, tek uzun sayfa: Hakkımda → 01–05 bölümleri (her iş bir durak) → Varış.
// Derin bağlantılar: #/akis/01 bölüm başı, #/akis/1-4 işin durağı, #/akis/varis son durak.
// #/is/1-4 işin bütün görselleri ve videoları. Eski #/, #/konu/0N ve #/varis adresleri akışa yönlenir.
// İçerik src/veri.js'ten gelir (araclar/icerik.py → araclar/medya_hazirla.py).
import VERI from './veri.js';

const { konular, isler, hakkimda } = VERI;
const isBul = no => isler.find(i => i.no === no);
const konuBul = no => konular.find(k => k.no === no);
const STATIK = navigator.webdriver || new URLSearchParams(location.search).has('statik');
const AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kok = document.documentElement;
kok.classList.add(STATIK ? 'statik' : 'js');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// 3B valiz sitesi (portfolyo-web): geliştirmede 5180'de; yayında bu sayfalar /sayfalar/ altında, valiz kökte.
// Akış valizin içinde durduğu için dönüş "#ic"e gider, valiz kapağı açık başlar ("?gel=kapak" ile "#kapak").
// Valiz astarına dalıp "?gel=astar#/akis" açılınca sayfa astar perdesiyle başlar (ENTEGRASYON.md).
const ADRES_EKI = new URLSearchParams(location.search);
const VALIZ = (ADRES_EKI.get('valiz') || (location.port === '5190' ? 'http://localhost:5180/' : '../')) +
  (ADRES_EKI.get('gel') === 'kapak' ? '#kapak' : '#ic');

// ---------------------------------------------------------------- yardımcılar
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const parca = no => no.replace('.', '-');
const isAdres = no => `#/is/${parca(no)}`;
// no: '01' bölüm başı, '1.4' iş durağı, 'varis' son durak
const akisAdres = no => `#/akis/${parca(no)}`;
const sure = s => { const t = Math.round(s); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const tarayiciAdresi = i => (i.link ? i.link[0] : `${i.kisa} · prototip`);
// CSS değişkenindeki url() stil dosyasına göre çözülür; tam adres ver
const tamAdres = yol => new URL(yol, location.href).href;

const cizgi = d => `<svg class="ikon" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const IKON = {
  ok: cizgi('M3 10h13M11 5l5 5-5 5'),
  geri: cizgi('M17 10H4M9 5l-5 5 5 5'),
  yukari: cizgi('M10 17V4M5 9l5-5 5 5'),
  asagi: cizgi('M10 3v13M5 11l5 5 5-5'),
  dis: cizgi('M6 14 14 6M7.5 6H14v6.5'),
  kapat: cizgi('M5 5l10 10M15 5 5 15'),
  oynat: '<svg class="ikon" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.6v12.8L16.4 10z" fill="currentColor"/></svg>',
  valiz: '<svg class="ikon" viewBox="0 0 24 22" aria-hidden="true"><path d="M8.6 5V3.4A1.4 1.4 0 0 1 10 2h4a1.4 1.4 0 0 1 1.4 1.4V5" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="2" y="5" width="20" height="15.5" rx="2.6" fill="currentColor"/><path d="M7.6 5v15.5M16.4 5v15.5" stroke="#ede4d3" stroke-opacity=".6" stroke-width="1.3"/></svg>',
  menu: cizgi('M3 5.5h14M3 10h14M3 14.5h14'),
  izgara: '<svg class="ikon" viewBox="0 0 20 20" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/></g></svg>',
  buyut: cizgi('M8.5 3.2a5.3 5.3 0 1 1 0 10.6 5.3 5.3 0 0 1 0-10.6zM12.4 12.4l4.3 4.3M8.5 6.3v4.4M6.3 8.5h4.4'),
};

// Rota çubuğunda ve kısa yerlerde bölüm kodu yerine kelime; tam adı (k.ad) üstüne gelince ve bölüm başında
const KISA_AD = { '01': 'Marka', '02': 'Web', '03': 'Yayın', '04': 'Reklam', '05': 'Video' };
const kisaAd = k => KISA_AD[k.no] || k.kod;
const BUYUK = s => s.toLocaleUpperCase('tr');
// Akışta büyük durak olan işler; bölümün diğer işleri bölüm sonunda "Bu bölümde ayrıca" kartlarında durur
const ONE_CIKAN = new Set(['1.1', '1.2', '1.4', '2.1', '2.2', '3.1', '3.2', '3.6', '4.1', '4.2', '5.1', '5.3', '5.4', '5.6']);
// Video bölümünde filmin afişi üstünde oynayan kısa, sessiz döngü (medya/dongu, ffmpeg ile 6 sn; medya/video dışında, çünkü web yayını medya/video/ altını ayrıca sıkıştırıp yalnız üst düzey mp4leri kopyalar)
// Tüm işler küçük resminde üstten kırpılan kapaklar: Tola'nın mozaiğinde logo üstte, ortadan kırpınca yarım kalıyor
const USTTEN_KIRP = new Set(['3.6']);
const DONGULU = new Set(['fabrika_tanitim_filmi', 'sanse_reklam', 'burger_king_reklam', 'loser_sarki_animasyonu', 'odev_film']);
const filmMi = i => Boolean(i.video || i.parcalar?.some(p => p.video));

// Etiket koçanındaki barkod: koddan türeyen, hep aynı çizgiler
function barkod(kod) {
  let h = 7;
  for (const c of kod) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296;
  let y = 0, s = '';
  while (y < 116) {
    const k = 1 + Math.floor(rnd() * 3.4);
    s += `<rect x="0" y="${y}" width="64" height="${k}"/>`;
    y += k + 1 + Math.floor(rnd() * 2.6);
  }
  return `<svg class="barkod" viewBox="0 0 64 120" fill="currentColor" aria-hidden="true">${s}</svg>`;
}

// Pasaport damgası: akışın başında GİRİŞ, sonunda VARIŞ
function damga(orta, ad) {
  return `<svg class="damga" viewBox="0 0 160 160" aria-hidden="true">
    <defs><path id="damga-yay-${ad}" d="M80 80m-57 0a57 57 0 1 1 114 0a57 57 0 1 1-114 0"/></defs>
    <g fill="none" stroke="currentColor"><circle cx="80" cy="80" r="75" stroke-width="3"/><circle cx="80" cy="80" r="69" stroke-width="1"/><circle cx="80" cy="80" r="44" stroke-width="1.5"/></g>
    <text font-family="Avenir Next, Nunito Sans, sans-serif" font-size="10.5" font-weight="600" letter-spacing="3.1" fill="currentColor"><textPath href="#damga-yay-${ad}">YOLCU • BURSA • GRAFİK TASARIM •</textPath></text>
    <text x="80" y="74" text-anchor="middle" font-family="Avenir Next, Nunito Sans, sans-serif" font-size="10" font-weight="600" letter-spacing="3" fill="currentColor">${orta}</text>
    <text x="80" y="100" text-anchor="middle" font-family="Avenir Next, Nunito Sans, sans-serif" font-weight="800" font-size="25" fill="currentColor">2026</text>
  </svg>`;
}

// ---------------------------------------------------------------- görseller
function resim(m, { boy = '100vw', sinif = '', yukle = 'lazy', alt } = {}) {
  const a = esc(alt ?? m.yazi ?? '');
  const ortak = `width="${m.w}" height="${m.h}" alt="${a}" loading="${yukle}" decoding="async"${sinif ? ` class="${sinif}"` : ''}`;
  if (m.svg) return `<img src="${m.b}" ${ortak}>`;
  return `<img src="${m.k}" srcset="${m.k} ${m.kw}w, ${m.b} ${m.w}w" sizes="${boy}" ${ortak}>`;
}

function videoFigur(v) {
  const yazi = v.yazi ? `<figcaption>${esc(v.yazi)}</figcaption>` : '';
  if (v.dongu) {
    return `<figure class="g g-video"><span class="g-cerceve" style="aspect-ratio:${v.w} / ${v.h}">` +
      `<video src="${v.src}" poster="${v.afis}" muted loop playsinline preload="none" data-dongu aria-label="${esc(v.yazi)}"></video></span>${yazi}</figure>`;
  }
  return `<figure class="g g-video"><div class="perde" style="--oran:${v.w} / ${v.h}"><img src="${v.afis}" alt="" loading="lazy">` +
    `<button type="button" class="oynat" data-oynat="${v.src}" aria-label="Videoyu oynat">${IKON.oynat}<span>OYNAT</span></button>` +
    `<span class="perde-sure">${sure(v.sure)}</span></div>${yazi}</figure>`;
}

function figur(m, o = {}) {
  if (m.tur === 'video') return videoFigur(m);
  const tur = m.tur || 'foto';
  const altyazi = o.altyazi ?? (m.yazi ? esc(m.yazi) : '');
  const ic = resim(m, o);
  const ust = tur === 'ekran'
    ? `<span class="tarayici-ust" aria-hidden="true"><i></i><i></i><i></i><span class="tarayici-adres" data-adres="${esc(o.adres || '')}"></span></span>` : '';
  const etiket = m.yazi || o.ad || 'Görsel';
  return `<figure class="g g-${tur}"${o.attr ? ' ' + o.attr : ''}>` +
    `<button type="button" class="g-cerceve" data-buyut="${m.b}" data-yazi="${esc(etiket)}" aria-label="Büyüt: ${esc(etiket)}">${ust}${ic}</button>` +
    `${altyazi ? `<figcaption>${altyazi}</figcaption>` : ''}</figure>`;
}

// ---------------------------------------------------------------- üst şerit ve rota
const izHtml = iz => iz.map((p, n) => (n ? '<span class="ayrac" aria-hidden="true">/</span>' : '') +
  (p.adres ? `<a href="${p.adres}">${esc(p.ad)}</a>` : `<span class="son">${esc(p.ad)}</span>`)).join('');

// Solda valiz simgeli ad: logo gibi ana sayfaya, 3B valize döner. Sağda Tüm işler, Hakkımda, İletişim; dar ekranda Menü.
// İş sayfasında "Geri" gelinen yere döner (akıştaki durak ya da Tüm işler).
function ustSerit(iz, geri) {
  const simdi = location.hash.split('/')[1] || '';
  const menu = [['#/isler', 'Tüm işler', simdi === 'isler'], ['#/akis', 'Hakkımda', false], [akisAdres('varis'), 'İletişim', false]];
  document.getElementById('ust').innerHTML =
    `<a class="ust-ad" href="${VALIZ}" data-valiz title="Valize dön: 3B ana sayfa">${IKON.valiz}<b>ALİ EREN YOLCU</b><span>PORTFOLYO · 2026</span><span class="gorunmez"> · valize, ana sayfaya dön</span></a>` +
    `<nav class="ust-iz" aria-label="Bulunduğunuz yer">${izHtml(iz)}</nav>` +
    `<div class="ust-sag">${geri ? `<a class="ust-geri" href="${geri.adres}" aria-label="${esc(geri.ad)}">${IKON.geri}<span>Geri</span></a>` : ''}` +
    `<nav class="ust-menu" aria-label="Ana menü">${menu.map(([a, ad, ak]) => `<a href="${a}"${ak ? ' aria-current="page"' : ''}>${ad}</a>`).join('')}</nav>` +
    `<button type="button" class="ust-menu-dugme" aria-expanded="false" aria-controls="menu">${IKON.menu}<span>Menü</span></button></div>`;
}

const DURAKLAR = [{ etiket: 'Hakkımda', ad: 'Kalkış · Hakkımda', adres: '#/akis' },
  ...konular.map(k => ({ etiket: kisaAd(k), ad: `${k.no} · ${k.ad}`, adres: akisAdres(k.no) })),
  { etiket: 'İletişim', ad: 'Varış · İletişim', adres: akisAdres('varis') }];
let oncekiKonum = -1;
// konum: 0 Hakkımda, 1–5 bölümler, 6 İletişim; -1 hiçbiri (Tüm işler)
function rota(konum, sayfa) {
  const nav = document.getElementById('rota');
  if (!nav.firstChild) {
    nav.innerHTML = `<div class="rota-kap"><ol class="rota-hat">${DURAKLAR.map(d =>
      `<li class="durak"><a href="${d.adres}" aria-label="${esc(d.ad)}" data-ad="${esc(d.ad)}"><i></i><span>${esc(d.etiket)}</span></a></li>`).join('')}</ol>` +
      `<span class="rota-valiz" aria-hidden="true">${IKON.valiz}</span></div><span class="rota-sayfa"></span>`;
  }
  nav.querySelector('.rota-kap').style.setProperty('--konum', konum);
  nav.querySelector('.rota-valiz').hidden = konum < 0;
  nav.querySelectorAll('.durak').forEach((li, n) => {
    li.classList.toggle('gecildi', n < konum);
    li.classList.toggle('aktif', n === konum);
    const a = li.querySelector('a');
    if (n === konum) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
  });
  nav.querySelector('.rota-sayfa').textContent = sayfa;
  if (oncekiKonum !== -1 && oncekiKonum !== konum) {
    const v = nav.querySelector('.rota-valiz');
    v.classList.remove('zipla'); void v.offsetWidth; v.classList.add('zipla');
  }
  oncekiKonum = konum;
}

// ---------------------------------------------------------------- akış: valizin içi
// Her durak bir .akis-durak: data-konum rota çubuğundaki yeri, data-adres kaydırınca adres çubuğuna yazılan adres.
// durakta künyenin tek satırı: ders (yoksa tür), ekip, yıl; bagaj fişinin tamamı iş sayfasında
function durakKunye(i) {
  const al = a => i.kunye.find(([b]) => b === a)?.[1];
  return [al('DERS') ?? al('TÜR'), al('EKİP'), al('YIL')].filter(Boolean).join(' · ');
}
const veIle = d => (d.length > 1 ? `${d.slice(0, -1).join(', ')} ve ${d[d.length - 1]}` : d.join(''));
// ilk paragrafın en çok iki cümlesi
const kisaMetin = i => (i.metin[0].match(/[^.!?…]+[.!?…]+[”"’)]*\s*/g) || [i.metin[0]]).slice(0, 2).join('').trim();

function akisGiris() {
  const h = hakkimda;
  return `<section class="akis-durak akis-giris" id="akis-kalkis" tabindex="-1" data-konum="0" data-adres="#/akis" data-sayfa="Hakkımda" aria-labelledby="giris-baslik">
    <p class="akis-yukari kap"><a href="${VALIZ}" data-valiz>${IKON.yukari}<span>VALİZE DÖNMEK İÇİN YUKARI KAYDIRIN</span></a></p>
    <div class="varis kap">
      <div class="varis-metin">
        <p class="ufak">PORTFOLYO 2026 · HAKKIMDA</p>
        <h1 class="dev-serif" id="giris-baslik">${esc(h.baslik)}</h1>
        ${h.metin.map(p => `<p>${esc(p)}</p>`).join('')}
        <dl class="bilgi">${h.bilgi.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
      </div>
      <div><figure class="portre">${resim(h.portre, { boy: '(max-width: 960px) 90vw, 480px', yukle: 'eager', alt: 'Ali Eren Yolcu' })}<figcaption>Ali Eren Yolcu · Bursa</figcaption>${damga('GİRİŞ', 'giris')}</figure></div>
    </div>
    <div class="kimlik kap">
      <div class="kimlik-kart">
        <div><p class="ufak">KİMLİK KARTI · PORTFOLYO 2026</p><p class="kimlik-ad">ALİ EREN YOLCU</p><p class="kimlik-metin">${esc(h.kimlik)}</p></div>
        <a class="kimlik-link" href="${h.behance}" target="_blank" rel="noopener">behance.net/alierenyolcu ${IKON.dis}</a>
      </div>
    </div>
    <div class="nasil kap"><div class="nasil-kutu">
      <p class="ufak">NASIL GEZİLİR</p>
      <p class="nasil-metin">Burada ${konular.length} bölümde ${isler.length} iş var: ${veIle(konular.map(k => `<b>${esc(k.ad)}</b>`))}. Her bölümde öne çıkan işler büyük, diğerleri bölümün sonunda küçük kartlarla duruyor. Bir işin bütün görselleri için “İncele”ye, hepsini tek ekranda görmek için “Tüm işler”e basın. Alttaki çubuk bölümler arasında atlatır, üstündeki valiz bulunduğunuz yeri gösterir; iletişim en sonda.</p>
      <div class="nasil-dugmeler"><a class="nasil-asagi" href="${akisAdres(konular[0].no)}">Aşağı kaydırın ${IKON.asagi}</a><a class="nasil-dizin" href="#/isler">${IKON.izgara} Tüm işler</a></div>
    </div></div>
  </section>`;
}

function bolumAcilis(k) {
  const liste = k.isler.map(no => `<li><a href="${akisAdres(no)}"><span>${no}</span>${esc(isBul(no).kisa)}</a></li>`).join('');
  return `<header class="akis-durak akis-acilis kap" id="akis-${k.no}" tabindex="-1" data-konum="${konular.indexOf(k) + 1}" data-adres="${akisAdres(k.no)}" data-sayfa="Bölüm ${k.no}" data-gor>
    <div class="bagaj">
      <div class="bagaj-kocan" aria-hidden="true">
        <span class="ufak">BÖLÜM</span><b class="kocan-no">${k.no}</b><span class="ufak">/ 0${konular.length}</span>
        <span class="delik"></span>${barkod(k.kod + k.no)}<span class="kocan-kod">${k.kod}-${k.no}</span>
      </div>
      <div class="bagaj-govde">
        <p class="bagaj-serit">BAGAJ ETİKETİ<span class="serit-ad"> · ALİ EREN YOLCU</span></p>
        <div class="bagaj-ic">
          <p class="bagaj-italik">${esc(k.italik)}</p>
          <p class="bagaj-slogan">${esc(k.slogan)}</p>
          <h2 class="bagaj-kod" id="bolum-${k.no}"><span aria-hidden="true">${k.kod}</span><span class="gorunmez">Bölüm ${k.no}: ${esc(k.ad)}</span></h2>
          <div class="bagaj-alt"><span class="ufak">BU BÖLÜMDE · ${k.isler.length} İŞ</span><ol class="bagaj-liste">${liste}</ol></div>
        </div>
      </div>
      <img class="cikartma" src="medya/cikartma/${k.cikartma}.webp" alt="" aria-hidden="true">
    </div>
  </header>`;
}

// Birleşik durak (iki iş, tek sayfa): iki kartpostal yan yana; filmlerde iki perde; ikisi de yataysa alt alta
function durakCift(i) {
  const oranlar = i.parcalar.map(p => (p.video ? p.video.w / p.video.h : p.kapak.w / p.kapak.h));
  const altAlta = oranlar.every(o => o >= 1.2);
  const boy = altAlta ? '(max-width: 960px) 92vw, 640px' : '(max-width: 960px) 46vw, 420px';
  const pul = `<span class="pul" aria-hidden="true"><small>İŞ</small><b>${i.no}</b></span>`;
  const ogeler = i.parcalar.map((p, n) => {
    const stil = `style="--oran:${oranlar[n].toFixed(4)}"`;
    const ad = `<span class="cift-ad">${'AB'[n]} · ${esc(p.ad)}</span>`;
    const ilkPul = n === 0 ? pul : '';
    if (p.video) {
      return `<div class="cift-oge cift-film" ${stil}><div class="perde">${resim(p.kapak, { boy, alt: '' })}${dongu(p.video.src)}` +
        `<button type="button" class="oynat" data-oynat="${p.video.src}" aria-label="${esc(p.ad)}: filmi oynat">${IKON.oynat}<span>OYNAT</span></button>` +
        `<span class="perde-sure">${sure(p.video.sure)}</span></div>${ad}${ilkPul}</div>`;
    }
    return `<a class="cift-oge cift-kart" href="${isAdres(i.no)}" tabindex="-1" aria-hidden="true" ${stil}>${resim(p.kapak, { boy, alt: '' })}${ad}${ilkPul}</a>`;
  }).join('');
  return `<div class="durak-medya durak-cift${altAlta ? ' alt-alta' : ''}">${ogeler}</div>`;
}

// Öne çıkan iş: durağın altında ikinci bir ekran; büyük film (ya da görsel), yanında iki kartpostal
function durakVitrin(i) {
  const k = konuBul(i.konu);
  const [ana, ...yan] = i.vitrin;
  const anaHtml = ana.tur === 'video'
    ? `<div class="perde" style="--oran:${ana.w} / ${ana.h}"><img src="${ana.afis}" alt="" loading="lazy">` +
      `<button type="button" class="oynat" data-oynat="${ana.src}" aria-label="${esc(i.kisa)}: filmi oynat">${IKON.oynat}<span>OYNAT</span></button>` +
      `<span class="perde-sure">${sure(ana.sure)}</span></div>`
    : resim(ana, { boy: '(max-width: 960px) 92vw, 860px', alt: '' });
  const yanHtml = yan.map(m => `<a class="vitrin-kart" href="${isAdres(i.no)}" tabindex="-1" aria-hidden="true">` +
    `${resim(m, { boy: '(max-width: 960px) 46vw, 420px', alt: '' })}<span>${esc(m.yazi)}</span></a>`).join('');
  // "İncele" bir üstteki durakta; vitrinde ikinci bir düğme olmasın
  return `<section class="akis-durak durak-vitrin" id="akis-${parca(i.no)}-vitrin" tabindex="-1" data-konum="${konular.indexOf(k) + 1}" data-adres="${akisAdres(i.no)}" data-sayfa="İş ${i.no}" aria-labelledby="vitrin-${parca(i.no)}" data-gor>
    <div class="vitrin-ic kap">
      <header class="vitrin-bas">
        <div><p class="ufak">${i.no} · ${esc(i.kisa)} · VİTRİN</p><h3 class="vitrin-baslik" id="vitrin-${parca(i.no)}">${esc(i.vitrin_baslik || i.ad)}</h3></div>
      </header>
      <div class="vitrin-izgara"><figure class="vitrin-ana">${anaHtml}${ana.yazi ? `<figcaption>${esc(ana.yazi)}</figcaption>` : ''}</figure>${yanHtml}</div>
    </div>
  </section>`;
}

// Filmin afişi üstünde kısa, sessiz döngü (yalnız DONGULU filmler); "Oynat" tam filmi sesli açar
function dongu(src) {
  const ad = src.split('/').pop().replace(/\.mp4$/, '');
  return DONGULU.has(ad) ? `<video class="perde-dongu" src="medya/dongu/${ad}.mp4" muted loop playsinline preload="none" data-dongu aria-hidden="true" tabindex="-1"></video>` : '';
}

// Durağın görseli: kartpostal; site işlerinde tarayıcı penceresi; filmlerde afiş ve oynat düğmesi
function durakMedya(i) {
  if (i.parcalar) return durakCift(i);
  const m = i.kapak;
  const boy = '(max-width: 960px) 92vw, 800px';
  const pul = `<span class="pul" aria-hidden="true"><small>İŞ</small><b>${i.no}</b></span>`;
  if (i.video) {
    const v = i.video;
    return `<div class="durak-medya durak-film" style="--oran:${(v.w / v.h).toFixed(4)}"><div class="perde">${resim(m, { boy, alt: '' })}${dongu(v.src)}` +
      `<button type="button" class="oynat" data-oynat="${v.src}" aria-label="${esc(i.ad)}: filmi oynat">${IKON.oynat}<span>OYNAT</span></button>` +
      `<span class="perde-sure">${sure(v.sure)}</span></div>${pul}</div>`;
  }
  // görsel de işin sayfasını açar; klavyede aynı bağlantı "İncele" düğmesinde
  const bag = `href="${isAdres(i.no)}" tabindex="-1" aria-hidden="true"`;
  if (m.tur === 'ekran') {
    return `<a class="durak-medya durak-ekran" ${bag}><span class="durak-pencere"><span class="tarayici-ust"><i></i><i></i><i></i>` +
      `<span class="tarayici-adres" data-adres="${esc(tarayiciAdresi(i))}"></span></span>${resim(m, { boy, alt: '' })}</span>${pul}</a>`;
  }
  return `<a class="durak-medya durak-kartpostal" ${bag} style="--oran:${(m.w / m.h).toFixed(4)}">${resim(m, { boy, alt: '' })}${pul}</a>`;
}

function durak(i, n, k) {
  const id = parca(i.no);
  return `<article class="akis-durak durak-is${n % 2 ? ' ters' : ''}" id="akis-${id}" tabindex="-1" data-konum="${konular.indexOf(k) + 1}" data-adres="${akisAdres(i.no)}" data-sayfa="İş ${i.no}" aria-labelledby="durak-${id}" data-gor>
    <div class="durak-ic kap">
      <p class="durak-ust" aria-hidden="true"><span>${k.no} · <span class="durak-ust-ad">${esc(k.ad)}</span><span class="durak-ust-kisa">${esc(kisaAd(k))}</span></span><span>İŞ ${i.no}</span></p>
      ${durakMedya(i)}
      <div class="durak-bilgi">
        <p class="ufak">${esc(i.etiket)}</p>
        <h3 class="durak-baslik" id="durak-${id}">${esc(i.ad)}</h3>
        <p class="durak-slogan">${esc(i.slogan)}</p>
        <p class="durak-metin">${esc(kisaMetin(i))}</p>
        <p class="durak-kunye">${esc(durakKunye(i))}</p>
        <a class="durak-incele" href="${isAdres(i.no)}">İncele<span class="gorunmez">: ${esc(i.ad)}</span> ${IKON.ok}</a>
      </div>
    </div>
  </article>`;
}

// Bölümün öne çıkmayan işleri: bölüm sonunda küçük kartlar. Kartların kimliği durakla aynı (#/akis/1-3 buraya iner).
function durakAyrica(k, ii) {
  const kartlar = ii.map(i => `<li class="ayrica-oge" id="akis-${parca(i.no)}" tabindex="-1"><a class="ayrica-kart" href="${isAdres(i.no)}">` +
    `<span class="ayrica-gorsel${i.kapak.tur === 'ekran' ? ' ekran' : ''}">${resim(i.kapak, { boy: '(max-width: 560px) 46vw, (max-width: 1100px) 30vw, 300px', alt: '' })}` +
    `${filmMi(i) ? `<span class="ayrica-film">${IKON.oynat}</span>` : ''}</span>` +
    `<span class="ufak">${i.no} · ${esc(i.etiket.split(' · ')[0])}</span><b>${esc(i.ad)}</b><span class="ayrica-incele">İncele ${IKON.ok}</span></a></li>`).join('');
  return `<section class="akis-durak durak-ayrica" id="akis-${k.no}-ayrica" tabindex="-1" data-konum="${konular.indexOf(k) + 1}" data-adres="${akisAdres(ii[0].no)}" data-sayfa="Bölüm ${k.no}" aria-labelledby="ayrica-${k.no}" data-gor>
    <div class="ayrica-ic kap">
      <header class="ayrica-bas"><p class="ufak">${k.no} · ${esc(BUYUK(k.ad))}</p><h3 class="ayrica-baslik" id="ayrica-${k.no}">Bu bölümde ayrıca</h3></header>
      <ol class="ayrica-liste">${kartlar}</ol>
    </div>
  </section>`;
}

function akisVaris() {
  const h = hakkimda;
  return `<section class="akis-durak akis-varis" id="akis-varis" tabindex="-1" data-konum="${konular.length + 1}" data-adres="${akisAdres('varis')}" data-sayfa="İletişim" aria-labelledby="varis-baslik" data-gor>
    <div class="varis-son kap">
      <div class="varis-son-metin">
        <p class="ufak">İLETİŞİM</p>
        <h2 class="dev-serif" id="varis-baslik">Sizin masanız.</h2>
        <p class="varis-son-alt">İşlerin tamamı Behance’te.</p>
        <a class="varis-behance" href="${h.behance}" target="_blank" rel="noopener">behance.net/alierenyolcu ${IKON.dis}</a>
        <p class="varis-son-baglar"><a href="#/akis">${IKON.yukari} Başa dön</a><a href="${VALIZ}" data-valiz>${IKON.valiz} Valize dön</a></p>
      </div>
      <div class="varis-etiket">
        <div class="kraft-sar"><span class="ip" aria-hidden="true"></span>
          <div class="kraft"><span class="delik" aria-hidden="true"></span>
            <p class="ufak">YOLCU</p>
            <p class="kraft-ad">Ali Eren Yolcu</p>
            <dl><dt>KALKIŞ</dt><dd>Bursa</dd><dt>VARIŞ</dt><dd>Sizin masanız</dd><dt>BAGAJ</dt><dd>${konular.length} bölüm · ${isler.length} iş</dd></dl>
          </div>
          ${damga('VARIŞ', 'varis')}
        </div>
      </div>
    </div>
  </section>`;
}

// Her bölüm: bagaj etiketi, öne çıkan işler (durak), kalanlar "Bu bölümde ayrıca". Bütün işleri film olan bölüm koyu sinema zemininde.
function sayfaAkis() {
  const bolumler = konular.map(k => {
    const ii = k.isler.map(isBul);
    const one = ii.filter(i => ONE_CIKAN.has(i.no));
    const diger = ii.filter(i => !ONE_CIKAN.has(i.no));
    const duraklar = one.map((i, n) => durak(i, n, k) + (i.vitrin ? durakVitrin(i) : '')).join('');
    const sinemali = ii.every(filmMi);
    return `<section class="akis-bolum${sinemali ? ' sinema-bolum' : ''}" aria-labelledby="bolum-${k.no}">${bolumAcilis(k)}${duraklar}${diger.length ? durakAyrica(k, diger) : ''}</section>`;
  }).join('');
  return `${akisGiris()}${bolumler}${akisVaris()}`;
}

// ---------------------------------------------------------------- tüm işler
function sayfaIsler() {
  const kart = i => `<li><a class="dizin-kart" href="${isAdres(i.no)}"><span class="dizin-gorsel${i.kapak.tur === 'ekran' ? ' ekran' : ''}${USTTEN_KIRP.has(i.no) ? ' ustten' : ''}">` +
    `${resim(i.kapak, { boy: '(max-width: 560px) 84px, (max-width: 960px) 24vw, 200px', alt: '' })}${filmMi(i) ? `<span class="dizin-film">${IKON.oynat}</span>` : ''}</span>` +
    `<span class="dizin-no">${i.no}</span><b>${esc(i.ad)}</b></a></li>`;
  const bolumler = konular.map(k => `<section class="dizin-bolum" aria-labelledby="dizin-${k.no}">
      <header class="dizin-bas"><p class="ufak">BÖLÜM ${k.no} · ${k.isler.length} İŞ</p><h2 class="dizin-ad" id="dizin-${k.no}">${esc(k.ad)}</h2>
        <a class="dizin-akis" href="${akisAdres(k.no)}">Bölümü gez ${IKON.ok}</a></header>
      <ol class="dizin-liste">${k.isler.map(no => kart(isBul(no))).join('')}</ol>
    </section>`).join('');
  return `<div class="dizin kap">
    <header class="dizin-ust"><p class="ufak">TÜM İŞLER</p><h1 class="dizin-baslik">${isler.length} iş, ${konular.length} bölüm.</h1>
      <p class="dizin-alt">Bir işe tıklayın; bütün görselleri ve videolarıyla sayfası açılır. Hepsini sırayla, büyük görsellerle gezmek için <a href="#/akis">baştan başlayın</a>.</p></header>
    ${bolumler}
  </div>`;
}

// ---------------------------------------------------------------- iş sayfası
function kapakAlani(i) {
  const m = i.kapak;
  // yatay fotoğraf kenardan kenara; dik ya da kareye yakın olanlar kırpılmasın diye duvarda
  if ((m.tur === 'foto' || m.tur === 'kare') && m.w / m.h >= 1.3) {
    return `<figure class="kapak-tasan"><button type="button" class="g-cerceve" data-buyut="${m.b}" data-yazi="${esc(m.yazi || i.ad)}" aria-label="Büyüt: ${esc(m.yazi || i.ad)}" style="height:100%">` +
      `${resim(m, { boy: '100vw', yukle: 'eager', alt: m.yazi || i.ad })}</button>${m.yazi ? `<figcaption>${esc(m.yazi)}</figcaption>` : ''}</figure>`;
  }
  return `<div class="kapak-duvar">${figur(m, { boy: '(max-width: 1320px) 100vw, 1320px', yukle: 'eager', adres: tarayiciAdresi(i), ad: i.ad })}</div>`;
}

function sinema(i) {
  const v = i.video;
  const k = konuBul(i.konu);
  const dik = v.w / v.h < 1.2;
  return `<section class="sinema${dik ? ' dik' : ''}" style="--afis:url('${tamAdres(i.kapak.k)}')">
    <div class="sinema-ic kap">
      <div>
        <p class="sinema-ust"><span>#${i.no}</span><span><a href="${akisAdres(k.no)}">${k.no} · ${esc(BUYUK(k.ad))}</a> · ${esc(i.etiket)}</span><span>${sure(v.sure)}</span></p>
        <h1 class="sinema-baslik">${esc(i.ad)}</h1>
        <p class="sinema-slogan">${esc(i.slogan)}</p>
      </div>
      <div class="perde" style="--oran:${v.w} / ${v.h}">${resim(i.kapak, { boy: '(max-width: 1320px) 100vw, 1320px', yukle: 'eager', alt: '' })}
        <button type="button" class="oynat" data-oynat="${v.src}" aria-label="${esc(i.ad)}: filmi oynat">${IKON.oynat}<span>OYNAT</span></button>
        <span class="perde-sure">${sure(v.sure)}</span>
      </div>
    </div>
  </section>`;
}

// Birleşik sayfanın film başlığı: iki film yan yana, aynı yükseklikte
function sinemaCift(i) {
  const k = konuBul(i.konu);
  const toplam = i.parcalar.reduce((t, p) => t + p.video.w / p.video.h, 0);
  const perdeler = i.parcalar.map((p, n) => `<figure class="cift-perde" style="--oran:${(p.video.w / p.video.h).toFixed(4)}">` +
    `<div class="perde">${resim(p.kapak, { boy: '(max-width: 960px) 100vw, 660px', yukle: 'eager', alt: '' })}` +
    `<button type="button" class="oynat" data-oynat="${p.video.src}" aria-label="${esc(p.ad)}: filmi oynat">${IKON.oynat}<span>OYNAT</span></button>` +
    `<span class="perde-sure">${sure(p.video.sure)}</span></div>` +
    `<figcaption><span class="parca-harf">${'AB'[n]}</span>${esc(p.ad)}</figcaption></figure>`).join('');
  return `<section class="sinema sinema-cift" style="--afis:url('${tamAdres(i.parcalar[0].kapak.k)}')">
    <div class="sinema-ic kap">
      <div>
        <p class="sinema-ust"><span>#${i.no}</span><span><a href="${akisAdres(k.no)}">${k.no} · ${esc(BUYUK(k.ad))}</a> · ${esc(i.etiket)}</span><span>${i.parcalar.length} FİLM</span></p>
        <h1 class="sinema-baslik">${esc(i.ad)}</h1>
        <p class="sinema-slogan">${esc(i.slogan)}</p>
      </div>
      <div class="cift-perdeler" style="--toplam:${toplam.toFixed(4)}">${perdeler}</div>
    </div>
  </section>`;
}

// Birleşik sayfanın bir parçası: harf, ad, slogan, metin, kısa künye; kapak (filmlerde başlıkta) ve kendi blokları
function parcaHtml(i, p, n, filmli) {
  const harf = 'ABCD'[n];
  const kunye = (p.kunye || []).length
    ? `<p class="parca-kunye">${p.kunye.map(([a, b]) => `<span><b>${esc(a)}</b>${esc(b)}</span>`).join('')}</p>` : '';
  const yazi = `<div class="parca-yazi">
      <p class="ufak"><span class="parca-harf" aria-hidden="true">${harf}</span>${esc(p.etiket)}</p>
      <h2 class="parca-ad">${esc(p.ad)}</h2>
      <p class="parca-slogan">${esc(p.slogan)}</p>
      ${p.metin.map(x => `<p class="parca-metin">${esc(x)}</p>`).join('')}
      ${kunye}
      ${p.uretim ? `<aside class="uretim-notu"><span class="ufak">ÜRETİM NOTU</span><p>${esc(p.uretim)}</p></aside>` : ''}
    </div>`;
  const gorsel = filmli ? '' : `<div class="parca-gorsel">${figur(p.kapak, { boy: '(max-width: 960px) 100vw, 760px', ad: p.ad, altyazi: '' })}</div>`;
  return `<section class="parca kap${n % 2 ? ' ters' : ''}${filmli ? ' filmli' : ''}" id="parca-${harf.toLowerCase()}" data-belir>${gorsel}${yazi}</section>` +
    p.bloklar.map((b, m) => blok(b, i, `parca-${harf.toLowerCase()}-${m}`)).join('');
}

// Başlıktaki "Bu sayfada" düğmeleri bloklara kaydırır (adres çubuğu değişmez; # adresleri sayfa yönlendirmesine ait)
const basHarf = s => s.toLocaleLowerCase('tr').replace(/^./, c => c.toLocaleUpperCase('tr'));
function sayfaHaritasi(i) {
  const hedefler = i.parcalar
    ? i.parcalar.map((p, n) => [`parca-${'ab'[n]}`, `${'AB'[n]} · ${p.ad}`])
    : i.bloklar.map((b, n) => [`blok-${n}`, b.ust && basHarf(b.ust)]).filter(([, ad]) => ad);
  const dugmeler = hedefler.length > 1
    ? `<span class="ufak">BU SAYFADA</span><span class="harita-liste">${hedefler.map(([id, ad]) => `<button type="button" data-hedef="${id}">${esc(ad)}</button>`).join('')}</span>` : '';
  return `<nav class="sayfa-harita kap" aria-label="Bu sayfada">${dugmeler}` +
    `<span class="harita-ipucu">${IKON.buyut}<span class="dokun">Görsele dokunun, büyüsün</span><span class="tikla">Büyütmek için görsele tıklayın</span></span></nav>`;
}

function blok(b, i, id) {
  const bas = (b.ust || b.baslik || b.metin)
    ? `<header class="blok-bas">${b.ust ? `<p class="ufak">${esc(b.ust)}</p>` : ''}${b.baslik ? `<h2 class="blok-baslik">${esc(b.baslik)}</h2>` : ''}${b.metin ? `<p class="blok-metin">${esc(b.metin)}</p>` : ''}</header>` : '';
  const yazi = b.yazi ? `<p class="blok-yazi">${esc(b.yazi)}</p>` : '';
  const f = (m, o = {}) => figur(m, { adres: tarayiciAdresi(i), ad: i.ad, ...o });
  const sutunlu = (s, boy) => `<div class="izgara" style="--sutun:${s}">${b.medya.map(m => f(m, { boy })).join('')}</div>`;
  let govde = '';
  switch (b.duzen) {
    case 'tam': govde = sutunlu(1, '(max-width: 1320px) 100vw, 1320px'); break;
    case 'iki': govde = sutunlu(2, '(max-width: 720px) 100vw, 660px'); break;
    case 'uc': govde = sutunlu(3, '(max-width: 720px) 50vw, 440px'); break;
    case 'dort': govde = sutunlu(4, '(max-width: 720px) 50vw, 330px'); break;
    case 'ekranlar': govde = sutunlu(2, '(max-width: 720px) 100vw, 660px'); break;
    case 'video': govde = `<div class="izgara" style="--sutun:1">${b.medya.map(m => figur(m)).join('')}</div>`; break;
    case 'filmler':
      govde = `<div class="filmler">${b.medya.map(m => `<div class="film-oge" style="--oran:${(m.w / m.h).toFixed(4)}">${videoFigur(m)}</div>`).join('')}</div>`; break;
    case 'instagram':
      govde = `<div class="izgara ig-izgara" style="--sutun:3">${b.medya.map(m => f(m, { boy: '(max-width: 720px) 33vw, 300px', altyazi: '' })).join('')}</div>`; break;
    case 'telefonlar':
      govde = `<div class="telefon-dizi" style="--adet:${b.medya.length}">${b.medya.map(m => f(m, { boy: '280px' })).join('')}</div>`; break;
    case 'akis':
      govde = `<div class="serit">${b.medya.map((m, n) => f(m, { boy: '(max-width: 720px) 50vw, 320px', attr: `data-no="${String(n + 1).padStart(2, '0')}"` })).join('')}</div>`; break;
    case 'surec': {
      const adet = b.medya.length;
      const noktalar = b.medya.map((m, n) => `<span class="surec-nokta${n === adet - 1 ? ' son' : ''}" style="grid-column:${n + 1}">${n === adet - 1 ? IKON.valiz : ''}</span>`).join('');
      const adimlar = b.medya.map((m, n) => {
        const [no, ...ad] = (m.yazi || '').split(' · ');
        return `<div class="adim" style="grid-column:${n + 1}">${f(m, { boy: '(max-width: 720px) 100vw, 330px', altyazi: `<span>${esc(no)}</span>${esc(ad.join(' · '))}` })}</div>`;
      }).join('');
      govde = `<div class="surec" style="--adet:${adet}"><span class="surec-hat" aria-hidden="true"></span>${noktalar}${adimlar}</div>`;
      break;
    }
    case 'metin-sol':
    case 'metin-sag': {
      const s = b.medya.length > 1 && b.medya[0].tur !== 'ekran' ? 2 : 1;
      return `<section class="blok blok-${b.duzen} kap" id="${id}" data-belir><div class="blok-ic">${bas}<div>${sutunlu(s, '(max-width: 960px) 100vw, 860px')}${yazi}</div></div></section>`;
    }
  }
  return `<section class="blok blok-${b.duzen} kap" id="${id}" data-belir>${bas}${govde}${yazi}</section>`;
}

function sayfaIs(no) {
  const i = isBul(no);
  if (!i) return null;
  const k = konuBul(i.konu);
  // birleşik sayfa: kapak yerine parçalar gelir; parçaların hepsi filmse başlık iki perdeli sinema
  const cift = Boolean(i.parcalar);
  const filmli = cift && i.parcalar.every(p => p.video);
  const bas = filmli ? sinemaCift(i) : i.video ? sinema(i)
    : `<header class="is-bas kap"><p class="ufak"><a href="${akisAdres(k.no)}">${k.no} · ${esc(BUYUK(k.ad))}</a> · ${esc(i.etiket)}</p>
        <h1 class="is-baslik">${esc(i.ad)}</h1><p class="is-slogan">${esc(i.slogan)}</p>
        ${i.link ? `<a class="is-link" href="${i.link[1]}" target="_blank" rel="noopener">${esc(i.link[0])} ${IKON.dis}</a>` : ''}
      </header>${cift ? '' : kapakAlani(i)}`;
  const parcalar = cift ? i.parcalar.map((p, n) => parcaHtml(i, p, n, filmli)).join('') : '';
  const fis = `<div class="fis-sar"><aside class="fis" aria-label="Künye"><span class="delik" aria-hidden="true"></span>
      <p class="fis-ust"><span class="ufak">BAGAJ FİŞİ</span><b>${i.no}</b></p>
      <dl class="fis-liste">${i.kunye.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      ${i.link ? `<a class="fis-link" href="${i.link[1]}" target="_blank" rel="noopener">${esc(i.link[0])} ${IKON.dis}</a>` : ''}
    </aside></div>`;
  const govde = `<div class="is-govde">${i.metin.map((p, n) => `<p${n === 0 ? ' class="giris"' : ''}>${esc(p)}</p>`).join('')}` +
    `${i.uretim ? `<aside class="uretim-notu"><span class="ufak">ÜRETİM NOTU</span><p>${esc(i.uretim)}</p></aside>` : ''}</div>`;
  // Bağlı işler birbirini gösteriyorsa aynı projenin parçalarıdır (ATAK, Fikir Atölyesi); göstermiyorsa yalnız benzer işlerdir (Tola, ÖDEV)
  const projeParcasi = (i.baglar || []).every(n => (isBul(n)?.baglar || []).includes(i.no));
  const baglar = (i.baglar || []).length
    ? `<section class="baglar kap" data-belir><p class="ufak">${projeParcasi ? 'BU PROJENİN DİĞER PARÇALARI' : 'BENZER İŞLER'}</p><div class="bag-liste">${i.baglar.map(n => {
        const b = isBul(n);
        return `<a class="bag" href="${isAdres(n)}">${resim(b.kapak, { boy: '112px', alt: '' })}<span><span class="ufak">${n} · ${esc(BUYUK(kisaAd(konuBul(b.konu))))}</span><b>${esc(b.ad)}</b></span>${IKON.ok}</a>`;
      }).join('')}</div></section>` : '';
  const once = isler[i.sira - 1];
  const sonra = isler[i.sira + 1];
  const kodEk = j => (j.konu !== i.konu ? ` · ${esc(BUYUK(kisaAd(konuBul(j.konu))))}` : '');
  const gecis = `<nav class="gecis kap" aria-label="İşler arasında geçiş">
      ${once ? `<a class="once" href="${isAdres(once.no)}"><span class="ufak">${IKON.geri} ÖNCEKİ · ${once.no}${kodEk(once)}</span><span class="gecis-ad">${esc(once.ad)}</span></a>`
             : `<a class="once" href="#/akis"><span class="ufak">${IKON.geri} ÖNCEKİ</span><span class="gecis-ad">Hakkımda</span></a>`}
      ${sonra ? `<a class="sonra" href="${isAdres(sonra.no)}"><span class="ufak">SONRAKİ · ${sonra.no}${kodEk(sonra)} ${IKON.ok}</span><span class="gecis-ad">${esc(sonra.ad)}</span></a>`
              : `<a class="sonra" href="${akisAdres('varis')}"><span class="ufak">SONRAKİ ${IKON.ok}</span><span class="gecis-ad">İletişim</span></a>`}
    </nav>
    <div class="gecis-bolum kap"><a href="${akisAdres(i.no)}">${IKON.ok} Bölüme dön · ${esc(kisaAd(k))}</a><a href="#/isler">${IKON.izgara} Tüm işler</a></div>`;
  return `${bas}<section class="is-metin kap" data-belir>${fis}${govde}</section>${sayfaHaritasi(i)}${parcalar}` +
    `${i.bloklar.map((b, n) => blok(b, i, `blok-${n}`)).join('')}${baglar}${gecis}`;
}

// ---------------------------------------------------------------- yönlendirme
const main = document.getElementById('icerik');
let ilkCizim = true;
let akisCizili = false;   // main'de şu an akış mı var
let aktifDurak = null;
let etkilesim = 0;        // kullanıcı kaydırdı ya da bir tuşa bastı mı (yazılar yüklenince hedefe yeniden oturmak için)

function sayfaCiz({ html, baslik, konum, sayfa, iz, geri }) {
  document.title = baslik;
  ustSerit(iz, geri);
  rota(konum, sayfa);
  main.innerHTML = html;
  main.classList.remove('sayfa-gir'); void main.offsetWidth; main.classList.add('sayfa-gir');
  if (!ilkCizim) main.focus({ preventScroll: true });
  ilkCizim = false;
  gozle();
}

// İş sayfasındaki "Geri" nereye döner: Tüm işler'den gelindiyse oraya, yoksa akışta işin yerine (iş → iş geçişte korunur)
let geriKaynak = 'akis';
function yonlendir() {
  const [tur, arg = ''] = location.hash.replace(/^#\/?/, '').split('/');
  menuKapat();
  if (tur === 'akis') { geriKaynak = 'akis'; akisAc(arg); return; }
  if (tur === 'isler') {
    geriKaynak = 'isler';
    akisKapat();
    sayfaCiz({ html: sayfaIsler(), baslik: 'Tüm işler · Ali Eren Yolcu', konum: -1, sayfa: 'Tüm işler', iz: [{ ad: 'PORTFOLYO' }, { ad: 'TÜM İŞLER' }] });
    window.scrollTo(0, 0);
    return;
  }
  const i = tur === 'is' && isBul(arg.replace('-', '.'));
  if (i) {
    akisKapat();
    const k = konuBul(i.konu);
    const geri = geriKaynak === 'isler' ? { adres: '#/isler', ad: 'Geri: tüm işler' } : { adres: akisAdres(i.no), ad: 'Geri: bölümde bu iş' };
    sayfaCiz({
      html: sayfaIs(i.no), baslik: `${i.ad} · Ali Eren Yolcu`, konum: konular.indexOf(k) + 1, sayfa: `İş ${i.no}`,
      iz: [{ ad: k.ad, adres: akisAdres(k.no) }, { ad: `${i.no} ${i.kisa}` }], geri,
    });
    window.scrollTo(0, 0);
    return;
  }
  // eski adresler (#/, #/konu/0N, #/varis) ve bilinmeyenler akışa
  location.replace(tur === 'konu' && konuBul(arg) ? akisAdres(arg) : tur === 'varis' ? akisAdres('varis') : '#/akis');
}

const izAkis = konum => konum === 0 ? [{ ad: 'PORTFOLYO' }, { ad: 'HAKKIMDA' }]
  : konum > konular.length ? [{ ad: 'PORTFOLYO' }, { ad: 'İLETİŞİM' }]
  : [{ ad: `BÖLÜM ${konular[konum - 1].no}` }, { ad: konular[konum - 1].ad }];

function akisAc(arg) {
  if (akisCizili) { hedefeGit(arg, true); return; }
  aktifDurak = null;
  sayfaCiz({ html: sayfaAkis(), baslik: 'Ali Eren Yolcu · Portfolyo', konum: 0, sayfa: 'HAKKIMDA', iz: izAkis(0) });
  kok.classList.add('akis-sayfa');
  akisCizili = true;
  akisGozle();
  hedefeGit(arg, false);
  // yazılar yüklenince satırlar kayabilir; kullanıcı o arada kaydırmadıysa hedefe yeniden otur
  const once = etkilesim;
  document.fonts?.ready.then(() => { if (akisCizili && etkilesim === once && arg) hedefeGit(arg, false); });
}

function akisKapat() {
  if (!akisCizili) return;
  akisCizili = false;
  aktifDurak = null;
  kok.classList.remove('akis-sayfa');
  akisGozcu?.disconnect();
}

function hedefeGit(arg, yumusak) {
  const el = arg ? document.getElementById(`akis-${parca(arg)}`) : null;
  // "Bu bölümde ayrıca" kartına gelen adres kartların bulunduğu durağa kaydırır
  const durakEl = el?.closest('.akis-durak') || el;
  const behavior = yumusak && !STATIK && !AZ_HAREKET ? 'smooth' : 'auto';
  if (durakEl && durakEl.id !== 'akis-kalkis') durakEl.scrollIntoView({ block: 'start', behavior });
  else window.scrollTo({ top: 0, behavior });
  const hedef = durakEl || main.querySelector('.akis-giris');
  if (yumusak) (el || hedef)?.focus({ preventScroll: true });
  // yumuşak kaydırmada etkin durağı gözcü günceller; anlık atlamada hemen güncelle
  if (behavior === 'auto') durakSec(hedef);
}

// Ekranın ortasından geçen durak etkin durak: rota çubuğu, üst şerit ve adres çubuğu ona göre
function durakSec(el) {
  if (!el || el === aktifDurak) return;
  aktifDurak = el;
  const konum = +el.dataset.konum;
  rota(konum, el.dataset.sayfa);
  const iz = document.querySelector('#ust .ust-iz');
  if (iz) iz.innerHTML = izHtml(izAkis(konum));
  if (location.hash !== el.dataset.adres) {
    try { history.replaceState(history.state, '', el.dataset.adres); } catch { /* Safari'nin sık değişim sınırı */ }
  }
}

let akisGozcu = null;
function akisGozle() {
  akisGozcu?.disconnect();
  // üst şerit ile rota çubuğu arasındaki alanın ortası
  akisGozcu = new IntersectionObserver(es => {
    const giren = es.filter(e => e.isIntersecting).pop();
    if (giren) durakSec(giren.target);
  }, { rootMargin: '-46% 0px -54% 0px' });
  main.querySelectorAll('.akis-durak').forEach(el => akisGozcu.observe(el));
}

// ---------------------------------------------------------------- belirme ve dönen videolar
let belirGozcu = null, gorGozcu = null;
const videoGozcu = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { threshold: 0.3 });
// elle oynatılan film ekrandan çıkınca dursun
const durGozcu = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) e.target.pause(); }), { threshold: 0.15 });

// sessiz döngüler: hareketi azalt ya da veri tasarrufu açıksa oynamaz, afiş kalır
const DONGU_OYNAR = !AZ_HAREKET && !navigator.connection?.saveData;
function gozle() {
  if (DONGU_OYNAR) main.querySelectorAll('video[data-dongu]').forEach(v => videoGozcu.observe(v));
  if (STATIK) { main.querySelectorAll('[data-gor]').forEach(el => el.classList.add('gorundu')); return; }
  belirGozcu?.disconnect();
  belirGozcu = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('gorundu'); belirGozcu.unobserve(e.target); }
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  main.querySelectorAll('[data-belir]').forEach(el => belirGozcu.observe(el));
  // akış durakları ekranın beşte biri görününce yerine oturur
  gorGozcu?.disconnect();
  gorGozcu = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('gorundu'); gorGozcu.unobserve(e.target); }
  }), { rootMargin: '0px 0px -20% 0px' });
  main.querySelectorAll('[data-gor]').forEach(el => gorGozcu.observe(el));
}

// ---------------------------------------------------------------- valize dönüş
function valizeDon() {
  kok.classList.add('cikis');
  setTimeout(() => location.assign(VALIZ), STATIK || AZ_HAREKET ? 0 : 260);
}
// geri tuşuyla önbellekten dönülürse sayfa solgun kalmasın
addEventListener('pageshow', e => { if (e.persisted) { kok.classList.remove('cikis'); cekSifirla(); } });

// Akışın tepesindeyken yukarı kaydırmak (dokunmatikte aşağı çekmek) valize döndürür. Tepeye çarpan
// kaydırma ataleti saymasın diye, tepede durduktan sonra başlayan yeni bir hareket gerekir.
const cek = document.createElement('div');
cek.className = 'valiz-cek';
cek.setAttribute('aria-hidden', 'true');
cek.innerHTML = `${IKON.valiz}<span></span>`;
document.body.appendChild(cek);
const ESIK_TEKER = 260, ESIK_DOKUN = 110;
let cekMiktar = 0, sonTeker = 0, cekHazir = false, cekSaat = null, dokunY = null;
const tepede = () => akisCizili && window.scrollY <= 0 && document.getElementById('buyutec').hidden && !kok.classList.contains('cikis');
function cekGoster(oran) {
  cek.style.setProperty('--cek', Math.min(1, oran).toFixed(3));
  cek.classList.toggle('gorunur', oran > 0.05);
  cek.lastChild.textContent = oran >= 1 ? 'Valize dönülüyor' : 'Valize dönmek için devam edin';
}
function cekSifirla() { cekMiktar = 0; cekHazir = false; clearTimeout(cekSaat); cekGoster(0); }

addEventListener('wheel', e => {
  const simdi = performance.now();
  const ara = simdi - sonTeker;
  sonTeker = simdi;
  if (e.deltaY > 0 || !tepede()) { if (cekMiktar) cekSifirla(); cekHazir = false; return; }
  if (e.deltaY === 0 || e.ctrlKey) return;
  if (!cekHazir) { if (ara < 180) return; cekHazir = true; }
  cekMiktar += -e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
  cekGoster(cekMiktar / ESIK_TEKER);
  clearTimeout(cekSaat);
  if (cekMiktar >= ESIK_TEKER) { valizeDon(); return; }
  cekSaat = setTimeout(cekSifirla, 650);
}, { passive: true });

addEventListener('touchstart', e => { dokunY = tepede() && e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
addEventListener('touchmove', e => {
  if (dokunY === null) return;
  const dy = e.touches[0].clientY - dokunY;
  if (dy <= 0 || window.scrollY > 0) { dokunY = null; cekGoster(0); return; }
  cekGoster(dy / ESIK_DOKUN);
}, { passive: true });
addEventListener('touchend', e => {
  if (dokunY === null) return;
  const dy = (e.changedTouches[0]?.clientY ?? dokunY) - dokunY;
  dokunY = null;
  if (dy >= ESIK_DOKUN && tepede()) { cekGoster(1); valizeDon(); } else cekGoster(0);
}, { passive: true });

// uzun sayfalarda sağ altta "Başa dön": bir buçuk ekran aşağı inince görünür
const basa = document.createElement('button');
basa.type = 'button';
basa.className = 'basa';
basa.setAttribute('aria-label', 'Sayfanın başına dön');
basa.innerHTML = `${IKON.yukari}<span>Başa dön</span>`;
document.body.appendChild(basa);
basa.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: STATIK || AZ_HAREKET ? 'auto' : 'smooth' });
  main.focus({ preventScroll: true });
});

let kaydirIstek = 0;
addEventListener('scroll', () => {
  if (kaydirIstek) return;
  kaydirIstek = requestAnimationFrame(() => {
    kaydirIstek = 0;
    if (window.scrollY > 0 && cekMiktar) cekSifirla();
    basa.classList.toggle('gorunur', window.scrollY > innerHeight * 1.5);
  });
}, { passive: true });
['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => addEventListener(t, () => { etkilesim++; }, { passive: true }));

// ---------------------------------------------------------------- bağlantılar: akış içinde kaydır, valize dön
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (akisCizili && href.startsWith('#/akis')) {
    e.preventDefault();
    hedefeGit(href.split('/')[2] || '', true);
  } else if (a.hasAttribute('data-valiz')) {
    e.preventDefault();
    valizeDon();
  }
});

// ---------------------------------------------------------------- tıklamalar: film oynat, büyüteç
const buyutec = document.getElementById('buyutec');
let liste = [], sira = 0;

// Büyüteçte görsele dokununca 2,5 kat yakınlaşır, dokunulan yer ortaya gelir; parmakla ya da tekerle gezilir
const sahne = buyutec.querySelector('.buyutec-sahne');
buyutec.querySelector('.buyutec-alt').insertAdjacentHTML('beforeend', '<p class="buyutec-ipucu" aria-live="polite"></p>');
const ipucu = buyutec.querySelector('.buyutec-ipucu');
function yakinlik(acik, e) {
  const img = sahne.querySelector('img');
  if (acik) {
    const r = img.getBoundingClientRect();
    const ox = e ? (e.clientX - r.left) / r.width : 0.5, oy = e ? (e.clientY - r.top) / r.height : 0.5;
    img.style.width = `${Math.round(r.width * 2.5)}px`;
    buyutec.classList.add('yakin');
    sahne.scrollLeft = ox * sahne.scrollWidth - sahne.clientWidth / 2;
    sahne.scrollTop = oy * sahne.scrollHeight - sahne.clientHeight / 2;
  } else {
    img.style.width = '';
    buyutec.classList.remove('yakin');
  }
  ipucu.textContent = acik ? 'Uzaklaştırmak için görsele dokunun' : 'Yakınlaştırmak için görsele dokunun';
}
sahne.addEventListener('click', e => { if (e.target.tagName === 'IMG') yakinlik(!buyutec.classList.contains('yakin'), e); });

function buyutecGoster() {
  yakinlik(false);
  const b = liste[sira];
  const img = buyutec.querySelector('img');
  img.src = b.dataset.buyut;
  img.alt = b.dataset.yazi || '';
  // saydam logolar koyu perdede kaybolmasın: görsel sayfadaki çerçevesinin zemininde açılır
  const zemin = [b.querySelector('img'), b].map(el => el && getComputedStyle(el).backgroundColor).find(c => c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent');
  img.style.backgroundColor = zemin || '';
  buyutec.querySelector('.buyutec-yazi').textContent = b.dataset.yazi || '';
  buyutec.querySelector('.buyutec-sayac').textContent = `${sira + 1} / ${liste.length}`;
}
function buyutecAc(dugme) {
  liste = [...main.querySelectorAll('[data-buyut]')];
  sira = Math.max(0, liste.indexOf(dugme));
  buyutecGoster();
  buyutec.hidden = false;
  kok.classList.add('kilitli');
  buyutec.querySelector('.kapat').focus();
}
function buyutecKapat() {
  buyutec.hidden = true;
  kok.classList.remove('kilitli');
  liste[sira]?.focus({ preventScroll: true });
}
const kaydir = d => { sira = (sira + d + liste.length) % liste.length; buyutecGoster(); };

main.addEventListener('click', e => {
  const hedef = e.target.closest('[data-hedef]');
  if (hedef) {
    document.getElementById(hedef.dataset.hedef)?.scrollIntoView({ block: 'start', behavior: STATIK || AZ_HAREKET ? 'auto' : 'smooth' });
    return;
  }
  const oynat = e.target.closest('[data-oynat]');
  if (oynat) {
    const perde = oynat.closest('.perde');
    const v = document.createElement('video');
    Object.assign(v, { src: oynat.dataset.oynat, controls: true, autoplay: true, playsInline: true });
    perde.querySelectorAll('img, video, .oynat, .perde-sure').forEach(x => x.remove());
    perde.appendChild(v);
    v.play().catch(() => {});
    v.focus();
    durGozcu.observe(v);
    return;
  }
  const b = e.target.closest('[data-buyut]');
  if (b) buyutecAc(b);
});

buyutec.addEventListener('click', e => {
  if (e.target.closest('.kapat') || e.target === buyutec || e.target.classList.contains('buyutec-sahne')) buyutecKapat();
  else if (e.target.closest('.onceki')) kaydir(-1);
  else if (e.target.closest('.sonraki')) kaydir(1);
});
document.addEventListener('keydown', e => {
  if (buyutec.hidden) return;
  if (e.key === 'Escape') buyutecKapat();
  else if (e.key === 'ArrowRight') kaydir(1);
  else if (e.key === 'ArrowLeft') kaydir(-1);
});
buyutec.querySelector('.kapat').insertAdjacentHTML('beforeend', IKON.kapat);
buyutec.querySelector('.onceki').insertAdjacentHTML('afterbegin', IKON.geri);
buyutec.querySelector('.sonraki').insertAdjacentHTML('beforeend', IKON.ok);
document.querySelector('.atla').addEventListener('click', () => main.focus());

// ---------------------------------------------------------------- menü: dar ekranda üst şeritteki "Menü" sağdan açılır
const menu = document.createElement('div');
menu.id = 'menu';
menu.className = 'menu';
menu.hidden = true;
menu.setAttribute('role', 'dialog');
menu.setAttribute('aria-modal', 'true');
menu.setAttribute('aria-label', 'Menü');
menu.innerHTML = `<div class="menu-ic">
    <div class="menu-ust"><span class="ufak">MENÜ</span><button type="button" class="menu-kapat">Kapat ${IKON.kapat}</button></div>
    <nav class="menu-liste" aria-label="Sayfalar">
      <a class="menu-buyuk" href="#/isler">${IKON.izgara}<span>Tüm işler</span><small>${isler.length} iş</small></a>
      <a class="menu-buyuk" href="#/akis"><span>Hakkımda</span></a>
      <p class="ufak">BÖLÜMLER</p>
      <ol>${konular.map(k => `<li><a href="${akisAdres(k.no)}"><b>${k.no}</b><span>${esc(k.ad)}</span><small>${k.isler.length} iş</small></a></li>`).join('')}</ol>
      <a class="menu-buyuk" href="${akisAdres('varis')}"><span>İletişim</span></a>
      <a class="menu-valiz" href="${VALIZ}" data-valiz>${IKON.valiz}<span>Valize dön</span><small>3B ana sayfa</small></a>
    </nav>
  </div>`;
document.body.appendChild(menu);
const menuDugmesi = () => document.querySelector('.ust-menu-dugme');
function menuAc() {
  menu.hidden = false;
  kok.classList.add('kilitli');
  menuDugmesi()?.setAttribute('aria-expanded', 'true');
  menu.querySelector('.menu-kapat').focus();
}
function menuKapat(odakla) {
  if (menu.hidden) return;
  menu.hidden = true;
  if (buyutec.hidden) kok.classList.remove('kilitli');
  menuDugmesi()?.setAttribute('aria-expanded', 'false');
  if (odakla) menuDugmesi()?.focus();
}
document.getElementById('ust').addEventListener('click', e => { if (e.target.closest('.ust-menu-dugme')) menuAc(); });
menu.addEventListener('click', e => {
  if (e.target === menu || e.target.closest('.menu-kapat')) menuKapat(true);
  else if (e.target.closest('a')) menuKapat();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) menuKapat(true); });

window.addEventListener('hashchange', yonlendir);
yonlendir();

// Valiz astarından dalınca (?gel=astar) sayfa astarla örtülü açılır (index.html), içerik çizilince perde kalkar
if (kok.classList.contains('astar-gelis')) {
  const kaldir = () => {
    kok.classList.add('astar-kalk');
    setTimeout(() => kok.classList.remove('astar-gelis', 'astar-kalk'), 950);
  };
  Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 700))]).then(() => setTimeout(kaldir, 60));
}
