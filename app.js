/* ============================================================================
 * app.js — Centralized engine for all 11 localized Top10 pages
 * Reads globals (carThemes, cursorBrands, cars, angleNames, angleLabels)
 * declared inline in each index.html file.
 * ============================================================================ */

    const IMAGEKIT_CDN = 'https://ik.imagekit.io/toptenpicker';
    const HERO_TRANSFORM = typeof window !== 'undefined' && window.innerWidth <= 768 ? '?tr=w-900,q-80' : '?tr=w-1920,q-85';
    const THUMB_TRANSFORM = '?tr=w-240,q-80';

    // Region detection & unit conversion — multi-signal approach
    const tzMap = {
      'Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Karachi':'PK','Asia/Dhaka':'BD','Asia/Kathmandu':'NP',
      'Asia/Colombo':'LK','Asia/Shanghai':'CN','Asia/Tokyo':'JP','Asia/Seoul':'KR',
      'Asia/Dubai':'AE','Asia/Singapore':'SG','Asia/Hong_Kong':'HK','Asia/Bangkok':'TH',
      'Asia/Kuala_Lumpur':'MY','Asia/Jakarta':'ID','Asia/Manila':'PH','Asia/Taipei':'TW',
      'Asia/Riyadh':'SA','Asia/Tehran':'IR','Asia/Ho_Chi_Minh':'VN',
      'America/New_York':'US','America/Chicago':'US','America/Denver':'US','America/Los_Angeles':'US',
      'America/Anchorage':'US','America/Phoenix':'US','America/Detroit':'US','America/Indianapolis':'US',
      'America/Toronto':'CA','America/Vancouver':'CA','America/Montreal':'CA','America/Mexico_City':'MX',
      'America/Sao_Paulo':'BR','America/Argentina/Buenos_Aires':'AR',
      'Europe/London':'GB','Europe/Paris':'FR','Europe/Berlin':'DE','Europe/Madrid':'ES',
      'Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/Brussels':'BE','Europe/Stockholm':'SE',
      'Europe/Oslo':'NO','Europe/Copenhagen':'DK','Europe/Helsinki':'FI','Europe/Dublin':'IE',
      'Europe/Zurich':'CH','Europe/Vienna':'AT','Europe/Moscow':'RU','Europe/Istanbul':'TR',
      'Europe/Athens':'GR','Europe/Lisbon':'PT','Europe/Warsaw':'PL','Europe/Prague':'CZ','Europe/Budapest':'HU',
      'Australia/Sydney':'AU','Australia/Melbourne':'AU','Australia/Perth':'AU',
      'Pacific/Auckland':'NZ','Africa/Cairo':'EG','Africa/Johannesburg':'ZA','Africa/Lagos':'NG','Africa/Nairobi':'KE'
    };
    const lang = (navigator.language || '').toLowerCase();
    const inLocales = ['en-in','hi-in','bn-in','ta-in','te-in','mr-in','gu-in','kn-in','ml-in','pa-in','or-in'];
    let detectedCode = null;
    // Signal 1: timezone
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tzMap[tz]) detectedCode = tzMap[tz];
    } catch(e) { console.warn('TZ detection failed:', e); }
    // Signal 2: navigator.languages array
    if (!detectedCode) {
      try {
        const langs = navigator.languages || [navigator.language];
        for (const l of langs) {
          const lc = l.toLowerCase();
          if (inLocales.includes(lc)) { detectedCode = 'IN'; break; }
          if (lc.startsWith('en-gb')) { detectedCode = 'GB'; break; }
        }
      } catch(e) {}
    }
    // Signal 3: navigator.language
    if (!detectedCode && lang.includes('-')) {
      const parts = lang.split('-');
      if (parts.length > 1) detectedCode = parts[1].toUpperCase();
    }
    const region = detectedCode === 'US' ? 'US' : 'INTL';
    try {
      const uiLang = document.documentElement.lang || 'en';
      const countryName = detectedCode ? new Intl.DisplayNames([uiLang], { type:'region' }).of(detectedCode) : null;
      const badge = document.getElementById('regionBadge');
      if (badge) badge.textContent = countryName || '🌐';
    } catch(e) { const badge = document.getElementById('regionBadge'); if (badge) badge.textContent = '🌐'; }
    function escapeHtml(str) {
      if (!str) return '';
      return String(str).replace(/[&<>"']/g, function(m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
      });
    }

    // Localized UI strings for dynamically rendered widgets across all 10 locales
    const UI_STRINGS = {
      en: { readMore:'Read More', showLess:'Show Less', estPrice:'Est. Price', specs:'Specs', like:'Like', liked:'Liked', likeList:'Like this List', enjoyedList:'Enjoyed this Top 10?', share:'Share', top:'Top', copyLink:'Copy Link', likedToast:'Thanks for liking!', support:'Support', readList:'Read List', ranked:'10 Ranked', compare:'Compare', compareTitle:'Side-by-Side Compare', editorial:'Editorial', mostLiked:'Most Liked', community:'Community Ranked', winner:'Best', tie:'Tie', origRank:'Editorial' },
      es: { readMore:'Leer más', showLess:'Ver menos', estPrice:'Precio Est.', specs:'Specs', like:'Me gusta', liked:'Gustado', likeList:'Me gusta esta lista', enjoyedList:'¿Te gustó este Top 10?', share:'Compartir', top:'Arriba', copyLink:'Copiar enlace', likedToast:'¡Gracias por tu voto!', support:'Apoyar', readList:'Ver lista', ranked:'10 Clasificados', compare:'Comparar', compareTitle:'Comparación lado a lado', editorial:'Editorial', mostLiked:'Más votados', community:'Ranking comunidad', winner:'Mejor', tie:'Empate', origRank:'Editorial' },
      de: { readMore:'Mehr lesen', showLess:'Weniger', estPrice:'Ca. Preis', specs:'Daten', like:'Gefällt mir', liked:'Geliked', likeList:'Liste liken', enjoyedList:'Gefiel dir diese Top 10?', share:'Teilen', top:'Oben', copyLink:'Link kopieren', likedToast:'Danke für dein Like!', support:'Support', readList:'Liste öffnen', ranked:'10 Rankings', compare:'Vergleichen', compareTitle:'Direktvergleich', editorial:'Redaktion', mostLiked:'Beliebteste', community:'Community-Ranking', winner:'Bester', tie:'Gleich', origRank:'Redaktion' },
      fr: { readMore:'Lire plus', showLess:'Réduire', estPrice:'Prix est.', specs:'Fiche', like:'J’aime', liked:'Aimé', likeList:'Aimer cette liste', enjoyedList:'Vous avez aimé ce Top 10 ?', share:'Partager', top:'Haut', copyLink:'Copier le lien', likedToast:'Merci pour votre j’aime !', support:'Soutenir', readList:'Voir la liste', ranked:'10 Classés', compare:'Comparer', compareTitle:'Comparatif côte à côte', editorial:'Éditorial', mostLiked:'Les plus aimés', community:'Classement communauté', winner:'Meilleur', tie:'Égalité', origRank:'Éditorial' },
      ja: { readMore:'続きを読む', showLess:'閉じる', estPrice:'推定価格', specs:'スペック', like:'いいね', liked:'いいね済', likeList:'このリストにいいね', enjoyedList:'このTop10はいかがでしたか？', share:'共有', top:'トップ', copyLink:'リンクをコピー', likedToast:'いいねありがとうございます！', support:'応援する', readList:'リストを見る', ranked:'トップ10', compare:'比較', compareTitle:'スペック比較', editorial:'編集部', mostLiked:'人気順', community:'コミュニティ順位', winner:'優位', tie:'同値', origRank:'編集部' },
      pt: { readMore:'Ler mais', showLess:'Mostrar menos', estPrice:'Preço est.', specs:'Specs', like:'Curtir', liked:'Curtido', likeList:'Curtir esta lista', enjoyedList:'Curtiu este Top 10?', share:'Compartilhar', top:'Topo', copyLink:'Copiar link', likedToast:'Obrigado pela curtida!', support:'Apoiar', readList:'Ver lista', ranked:'10 Ranqueados', compare:'Comparar', compareTitle:'Comparação lado a lado', editorial:'Editorial', mostLiked:'Mais curtidos', community:'Ranking comunidade', winner:'Melhor', tie:'Empate', origRank:'Editorial' },
      hi: { readMore:'और पढ़ें', showLess:'कम दिखाएं', estPrice:'अनुमानित कीमत', specs:'स्पेक्स', like:'पसंद', liked:'पसंद किया', likeList:'इस सूची को लाइक करें', enjoyedList:'क्या यह टॉप 10 पसंद आया?', share:'शेयर', top:'ऊपर', copyLink:'लिंक कॉपी करें', likedToast:'लाइक करने के लिए धन्यवाद!', support:'सहायता', readList:'सूची देखें', ranked:'10 रैंक किए गए', compare:'तुलना करें', compareTitle:'सीधी तुलना', editorial:'संपादकीय', mostLiked:'सबसे पसंदीदा', community:'समुदाय रैंकिंग', winner:'सर्वश्रेष्ठ', tie:'बराबर', origRank:'संपादकीय' },
      ar: { readMore:'اقرأ المزيد', showLess:'إخفاء', estPrice:'السعر التقديري', specs:'المواصفات', like:'أعجبني', liked:'تم الإعجاب', likeList:'أعجبني هذه القائمة', enjoyedList:'هل أعجبتك قائمة التوب 10؟', share:'مشاركة', top:'أعلى', copyLink:'نسخ الرابط', likedToast:'شكراً لإعجابك!', support:'دعم', readList:'عرض القائمة', ranked:'10 مصنفة', compare:'قارن', compareTitle:'مقارنة جنباً إلى جنب', editorial:'التحريري', mostLiked:'الأكثر إعجاباً', community:'تصنيف المجتمع', winner:'الأفضل', tie:'تعادل', origRank:'التحريري' },
      ko: { readMore:'더 보기', showLess:'접기', estPrice:'예상 가격', specs:'스펙', like:'좋아요', liked:'좋아요 완료', likeList:'이 목록 좋아요', enjoyedList:'이 Top 10 어떠셨나요?', share:'공유', top:'위로', copyLink:'링크 복사', likedToast:'좋아요 감사합니다!', support:'후원', readList:'목록 보기', ranked:'10개 순위', compare:'비교', compareTitle:'스펙 비교', editorial:'에디토리얼', mostLiked:'인기순', community:'커뮤니티 순위', winner:'우세', tie:'동일', origRank:'에디토리얼' },
      it: { readMore:'Leggi di più', showLess:'Mostra meno', estPrice:'Prezzo st.', specs:'Scheda', like:'Mi piace', liked:'Piaciuto', likeList:'Metti Mi piace', enjoyedList:'Ti è piaciuta questa Top 10?', share:'Condividi', top:'Su', copyLink:'Copia link', likedToast:'Grazie per il Mi piace!', support:'Supporta', readList:'Apri lista', ranked:'10 Classificati', compare:'Confronta', compareTitle:'Confronto fianco a fianco', editorial:'Editoriale', mostLiked:'Più votati', community:'Classifica community', winner:'Migliore', tie:'Parità', origRank:'Editoriale' }
    };
    function t(key) {
      const lc = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
      return (UI_STRINGS[lc] && UI_STRINGS[lc][key]) || UI_STRINGS.en[key] || key;
    }

    // Metric horsepower goes by a different name in some languages
    const METRIC_HP_UNIT = { fr: 'ch', es: 'CV', it: 'CV', pt: 'cv' }[(document.documentElement.lang || 'en').slice(0, 2).toLowerCase()] || 'PS';
    function convertUnit(str) {
      if (region === 'US' || !str) return str;
      // Keep a trailing note, e.g. "330 mph (est.)" → "530 km/h (est.)"
      const m = str.match(/^([\d,.+]+)\s*([\w/°-]+)(\s*\([^)]*\))?$/);
      if (m) {
        const num = parseFloat(m[1].replace(/,/g,''));
        const unit = m[2];
        const note = m[3] || '';
        // Top speeds are quoted in round km/h, so 273 mph is 440 km/h, not 439
        if (unit === 'mph') return Math.round(num * 1.609 / 5) * 5 + ' km/h' + note;
        if (unit === 'hp') return Math.round(num * 1.014) + ' ' + METRIC_HP_UNIT + note;
        if (unit === 'lb-ft') return Math.round(num * 1.356) + ' Nm' + note;
        if (unit === 'lbs') return Math.round(num / 2.205) + ' kg' + note;
        if (unit === 'miles') return Math.round(num * 1.609) + ' km' + note;
        if (unit.endsWith('MPG')) return (235.21 / num).toFixed(1) + ' L/100km' + note;
      }
      // Handle ranges like "9/14 MPG"
      const m2 = str.match(/^([\d,.+]+)\/([\d,.+]+)\s+(.+)$/);
      if (m2) {
        const unit = m2[3];
        if (unit === 'MPG') {
          return (235.21/parseFloat(m2[1])).toFixed(1) + '/' + (235.21/parseFloat(m2[2])).toFixed(1) + ' L/100km';
        }
      }
      // Handle "$3.9M" → local currency based on detected country
      if (str.startsWith('$')) {
        const m3 = str.match(/^\$([\d.]+)([MK]?)$/);
        if (m3) {
          const val = parseFloat(m3[1]) * (m3[2] === 'M' ? 1e6 : m3[2] === 'K' ? 1e3 : 1);
          const currencyMap = {
            'IN': { code:'INR', rate:83 }, 'GB': { code:'GBP', rate:0.79 },
            'EU': { code:'EUR', rate:0.92 }, 'CA': { code:'CAD', rate:1.36 },
            'AU': { code:'AUD', rate:1.52 }, 'JP': { code:'JPY', rate:150 },
            'CH': { code:'CHF', rate:0.88 }, 'SE': { code:'SEK', rate:10.5 },
            'NO': { code:'NOK', rate:10.7 }, 'DK': { code:'DKK', rate:6.9 },
            'PL': { code:'PLN', rate:4.0 }, 'CZ': { code:'CZK', rate:23 },
            'BR': { code:'BRL', rate:4.95 }, 'ZA': { code:'ZAR', rate:18.5 },
            'RU': { code:'RUB', rate:91 }, 'TR': { code:'TRY', rate:30 },
            'MX': { code:'MXN', rate:17 }, 'SG': { code:'SGD', rate:1.34 },
            'HK': { code:'HKD', rate:7.82 }, 'AE': { code:'AED', rate:3.67 },
            'SA': { code:'SAR', rate:3.75 }, 'MY': { code:'MYR', rate:4.7 },
            'TH': { code:'THB', rate:35 }, 'ID': { code:'IDR', rate:15600 }
          };
          const cc = detectedCode && currencyMap[detectedCode] ? detectedCode : 'EU';
          const cur = currencyMap[cc];
          const converted = val * cur.rate;
          try {
            return new Intl.NumberFormat(navigator.language, {
              style:'currency', currency:cur.code,
              maximumFractionDigits:0, notation:'compact', compactDisplay:'short'
            }).format(converted);
          } catch(e) {
            // Fallback if locale doesn't support the currency
            if (converted >= 1e7) return '₹' + (converted/1e7).toFixed(1) + 'Cr';
            if (converted >= 1e5) return '₹' + Math.round(converted/1e5) + 'L';
            if (converted >= 1e3) return '₹' + Math.round(converted/1e3) + 'K';
            return '₹' + Math.round(converted);
          }
        }
      }
      return str;
    }
    function convertLabel(label) {
      if (region === 'US' || !label) return label;
      return label
        .replace('0-60 mph', '0-100 km/h')
        .replace('0-124 mph', '0-200 km/h')
        .replace('0-186 mph', '0-300 km/h')
        .replace('miles', 'km')
        .replace('MPG', 'L/100km');
    }

    if (typeof cars !== 'undefined') {
    // Reset scroll to top (Car #1) on fresh load/refresh, but preserve position on back/forward navigation
    const navEntries = (window.performance && performance.getEntriesByType) ? performance.getEntriesByType('navigation') : [];
    const isBackForward = navEntries.length > 0 && navEntries[0].type === 'back_forward';
    if ('scrollRestoration' in history) {
      history.scrollRestoration = isBackForward ? 'auto' : 'manual';
    }
    const scrollContainer = document.getElementById('scrollContainer');
    if (scrollContainer && !window.location.hash && !isBackForward) {
      scrollContainer.scrollTop = 0;
    }
    if (!window.location.hash && !isBackForward) {
      window.scrollTo(0, 0);
    }

    const loadOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const container = document.getElementById('container');
    const sideNav = document.getElementById('sideNav');
    const navCounter = document.getElementById('navCounter');
    const scrollHint = document.getElementById('scrollHint');
    const cursor = document.getElementById('cursor');
    const cursorLogo = document.getElementById('cursorLogo');
    const preloader = document.getElementById('preloader');
    const preloaderCounter = document.getElementById('preloaderCounter');
    const preloaderBar = document.getElementById('preloaderBar');

    let mx = 0, my = 0, cx = 0, cy = 0;
    const isPointerFine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPointerFine && cursor && !prefersReducedMotion) {
      const vw = window.innerWidth, vh = window.innerHeight;
      cx = vw / 2;
      cy = vh / 2;
      mx = cx; my = cy;
      let cursorActivated = false;
      let cachedTrailColor = getComputedStyle(document.documentElement).getPropertyValue('--trail-color').trim() || '#fff';
      window.__refreshTrailColor = () => {
        cachedTrailColor = getComputedStyle(document.documentElement).getPropertyValue('--trail-color').trim() || '#fff';
      };

      // Light trail initialization with Canvas (Performance Optimization)
      const canvas = document.createElement('canvas');
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '200000'; 
      document.body.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      
      function resizeCanvas() {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
      }
      window.addEventListener('resize', resizeCanvas);
      resizeCanvas();

      const trailCount = 8;
      const trailCoords = Array(trailCount).fill().map(() => ({ x: cx, y: cy }));

      let mouseOnScreen = false;
      document.addEventListener('mouseleave', () => { mouseOnScreen = false; });
      document.addEventListener('mouseenter', () => { if (cursorActivated) mouseOnScreen = true; });
      document.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
        mouseOnScreen = true;
        if (!cursorActivated) {
          cursorActivated = true;
          cx = mx;
          cy = my;
          trailCoords.forEach(pt => { pt.x = mx; pt.y = my; });
          cursor.classList.add('is-active');
        }
      });

      // Cursor trail loop with GPU transform + idle/visibility pause
      let cursorLoopId = null;
      let lastMoveTime = 0;
      let cursorPaused = true;
      document.addEventListener('mousemove', () => {
        lastMoveTime = Date.now();
        resumeCursorLoop();
      });

      function cursorLoop() {
        cx += (mx - cx) * 0.35;
        cy += (my - cy) * 0.35;
        cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (mouseOnScreen && cursorActivated) {
          let tx = cx, ty = cy;
          trailCoords.forEach((coords, i) => {
            coords.x += (tx - coords.x) * 0.45;
            coords.y += (ty - coords.y) * 0.45;
            const ratio = 1 - (i / trailCount);
            
            ctx.beginPath();
            ctx.arc(coords.x, coords.y, 4 * ratio, 0, Math.PI * 2);
            ctx.fillStyle = cachedTrailColor;
            ctx.globalAlpha = ratio * 0.55;
            ctx.fill();
            
            tx = coords.x;
            ty = coords.y;
          });
          ctx.globalAlpha = 1.0;
        }

        cursorLoopId = requestAnimationFrame(cursorLoop);
      }

      function pauseCursorLoop() {
        if (cursorPaused) return;
        cursorPaused = true;
        if (cursorLoopId !== null) {
          cancelAnimationFrame(cursorLoopId);
          cursorLoopId = null;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      function resumeCursorLoop() {
        if (!cursorPaused || document.hidden) return;
        cursorPaused = false;
        cursorLoopId = requestAnimationFrame(cursorLoop);
      }

      setInterval(() => {
        if (!mouseOnScreen || document.hidden || (Date.now() - lastMoveTime > 2000)) {
          pauseCursorLoop();
        }
      }, 500);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) pauseCursorLoop();
        else if (cursorActivated && Date.now() - lastMoveTime <= 2000) resumeCursorLoop();
      });
    } else if (cursor) {
      cursor.style.display = 'none';
    }

    // Global Event Delegation (DOM Performance Optimization)
    container.addEventListener('click', function(e) {
      const angleBtn = e.target.closest('.angle-btn');
      if (angleBtn) {
        e.stopPropagation();
        const section = angleBtn.closest('.car-section');
        const idx = parseInt(angleBtn.dataset.angle);
        setAngle(section, idx, true);
        return;
      }

      const arrow = e.target.closest('.car-arrow');
      if (arrow) {
        e.stopPropagation();
        const section = arrow.closest('.car-section');
        const dir = parseInt(arrow.dataset.dir);
        const cur = section._currentAngle;
        const next = (cur + dir + angleNames.length) % angleNames.length;
        setAngle(section, next, true);
        return;
      }

      const expandBtn = e.target.closest('.expand-btn');
      if (expandBtn) {
        e.stopPropagation();
        const overlay = expandBtn.closest('.overlay');
        overlay.classList.toggle('expanded');
        const textSpan = expandBtn.querySelector('.expand-text');
        if (overlay.classList.contains('expanded')) {
          textSpan.textContent = t('showLess');
        } else {
          textSpan.textContent = t('readMore');
        }
        return;
      }
    });

    // Build page immediately so DOM is fully constructed
    buildPage();

    // Dismiss preloader promptly without blocking rendering
    if (preloaderBar) preloaderBar.style.width = '100%';
    if (preloaderCounter) preloaderCounter.textContent = '100';
    if (preloader) {
      preloader.classList.add('done');
    }

    let currentCarRank = 1;

    function buildPage() {
      loadOrder.forEach((rank, i) => {
        const c = cars.find(x => x.rank === rank);
        const theme = carThemes[rank];
        const brand = (typeof cursorBrands !== 'undefined' && cursorBrands[rank]) ? cursorBrands[rank] : null;

        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.dataset.index = i;
        dot.setAttribute('role', 'button');
        dot.setAttribute('tabindex', '0');
        dot.setAttribute('aria-label', 'Go to ' + c.name);
        dot.innerHTML = '<div class="dot-left"><span class="dot-label">' + escapeHtml(c.name) + '</span><span class="dot-line"></span></div><span class="dot-num">' + c.rank + '</span>';
        dot.addEventListener('click', () => {
          const section = document.getElementById('car-' + c.rank);
          if (section) section.scrollIntoView({ behavior: 'smooth' });
        });
        dot.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const section = document.getElementById('car-' + c.rank);
            if (section) section.scrollIntoView({ behavior: 'smooth' });
          }
        });
        sideNav.appendChild(dot);

        const s = document.createElement('section');
        s.className = 'car-section' + (i === 0 ? ' revealed' : '') + (c.rank <= 3 ? ' top-rank' : '');
        s.id = 'car-' + c.rank;
        s.dataset.index = i;
        s.style.setProperty('--car-accent', theme.accent);
        s.style.setProperty('--car-accent2', theme.accent2);
        s.style.setProperty('--car-glow', theme.glow);
        s.style.setProperty('--car-glow-border', theme.glowBorder);
        if (brand && brand.color) {
          s.style.setProperty('--brand-color', brand.color);
        }

        let angleBtnsHtml = '';
        angleNames.forEach((an, ai) => {
          const activeClass = ai === 0 ? ' active' : '';
          angleBtnsHtml += `<button class="angle-btn${activeClass}" data-angle="${ai}">
            <img src="${IMAGEKIT_CDN}/cars/${c.folder}/${an}.webp${THUMB_TRANSFORM}" alt="${escapeHtml(c.name)} - ${angleLabels[ai]} view" width="120" height="80" loading="lazy" decoding="async">
            <span class="angle-label">${angleLabels[ai]}</span>
          </button>`;
        });

        const storySegmentsHtml = Array.from({ length: loadOrder.length }, (_, si) => {
          const segClass = si < i ? ' is-done' : (si === i ? ' is-active' : '');
          return `<button type="button" class="story-seg${segClass}" data-target-rank="${loadOrder[si]}" aria-label="Go to #${si + 1}"></button>`;
        }).join('');

        s.innerHTML = `
          <div class="bg" ${i === 0 ? `style="background-image: url('${IMAGEKIT_CDN}/cars/${c.folder}/front.webp${HERO_TRANSFORM}');"` : `data-bg="${IMAGEKIT_CDN}/cars/${c.folder}/front.webp${HERO_TRANSFORM}"`}></div>
          <div class="mobile-hero-fade" aria-hidden="true"></div>
          <div class="mobile-story-bar" aria-label="Ranking progress">${storySegmentsHtml}</div>
          <div class="noise"></div>
          <div class="vignette"></div>
          <div class="grid-lines"></div>
          <div class="glow-ring"></div>
          <div class="mobile-nav-row">
            <button class="car-arrow prev" data-dir="-1" aria-label="Previous angle"><i class="fas fa-chevron-left"></i></button>
            <button class="car-arrow next" data-dir="1" aria-label="Next angle"><i class="fas fa-chevron-right"></i></button>
          </div>
          ${brand ? `
          <div class="brand-watermark" aria-label="${escapeHtml(c.maker)} official crest">
            <div class="brand-watermark-glow"></div>
            <div class="brand-watermark-inner">
              <div class="brand-logo-wrap">
                <img src="${brand.img}" alt="${escapeHtml(c.maker)} logo" class="brand-logo-img" width="60" height="34" loading="lazy" decoding="async">
              </div>
              <div class="brand-text-wrap">
                <span class="brand-watermark-maker">${escapeHtml(c.maker)}</span>
                <span class="brand-watermark-sub">Official Crest</span>
              </div>
              <span class="brand-watermark-dot"></span>
            </div>
          </div>` : ''}
          <div class="overlay">
            <div class="hero-dock-card">
              <div class="top-row">
                <div class="top-row-left">
                  <span class="rank-badge">#${c.rank}</span>
                  <span class="maker-tag">${escapeHtml(c.maker)}</span>
                  <span class="hero-dock-counter">${String(c.rank).padStart(2, '0')} / 10</span>
                </div>
                <div class="top-row-actions">
                  <button class="vote-btn car-top-vote-btn" data-category="cars" data-item="${c.folder}" aria-label="Like ${escapeHtml(c.name)}">
                    <i class="fa-regular fa-heart vote-heart"></i>
                    <span class="vote-text">${escapeHtml(t('like'))}</span>
                    <span class="vote-count" data-zero="true">0</span>
                  </button>
                  <button class="inline-specs-btn" data-rank="${c.rank}" aria-label="View Full Specs">
                    <i class="fas fa-list"></i> <span>Specs</span>
                  </button>
                </div>
              </div>
              <div class="name-row">
                <h2>${(() => {
                  const words = String(c.name || '').trim().split(/\s+/);
                  if (words.length < 2) return escapeHtml(c.name);
                  const splitIdx = words.length >= 4 ? words.length - 2 : words.length - 1;
                  return escapeHtml(words.slice(0, splitIdx).join(' ')) + ' <span class="hero-title-accent">' + escapeHtml(words.slice(splitIdx).join(' ')) + '</span>';
                })()}</h2>
              </div>
              <div class="specs">
                <span><i class="fa-solid fa-gear"></i><span class="spec-chip-lbl">Engine</span><em class="spec-chip-val">${escapeHtml(c.engine)}</em></span>
                <span><i class="fas fa-horse-head"></i><span class="spec-chip-lbl">Power</span><em class="spec-chip-val">${convertUnit(c.hp)}</em></span>
                <span><i class="fas fa-tachometer-alt"></i><span class="spec-chip-lbl">Top Speed</span><em class="spec-chip-val">${convertUnit(c.speed)}</em></span>
              </div>
              <div class="expandable-content">
                <p class="desc">${escapeHtml(c.desc)}</p>
                <div class="price-row">
                  <div class="price">${convertUnit(c.price)}</div>
                  <div class="price-divider"></div>
                  <div class="price-label">${escapeHtml(t('estPrice'))}</div>
                </div>
              </div>
              <div class="card-action-row">
                <button class="expand-btn" aria-label="Toggle details">
                  <span class="expand-text">${escapeHtml(t('readMore'))}</span>
                  <i class="fas fa-chevron-down"></i>
                </button>
                <button class="compare-trigger-btn" data-compare-idx="${c.rank - 1}" aria-label="${escapeHtml(t('compare'))} ${escapeHtml(c.name)}">
                  <i class="fa-solid fa-code-compare"></i>
                  <span>${escapeHtml(t('compare'))}</span>
                </button>
              </div>
            </div>
            <div class="angle-selector">${angleBtnsHtml}</div>
          </div>`;

        container.appendChild(s);


      });

      container.addEventListener('click', (e) => {
        const seg = e.target.closest('.story-seg');
        if (!seg) return;
        const targetEl = document.getElementById('car-' + seg.dataset.targetRank);
        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
      });

      const sections = document.querySelectorAll('.car-section');
      const dots = document.querySelectorAll('.side-nav .dot');

      let compactTimer;

      function updateTrayReduction() {
        const tray = document.getElementById('trendingPreviewTray');
        if (!tray) return;
        const isNavHovered = sideNav && (sideNav.matches(':hover') || sideNav.matches(':active'));
        const activeExpandedDot = document.querySelector('.side-nav .dot.active:not(.compact)');
        const hoveredDot = document.querySelector('.side-nav .dot:hover');
        const shouldReduce = Boolean(isNavHovered || activeExpandedDot || hoveredDot);
        tray.classList.toggle('reduced', shouldReduce);
      }

      sideNav.addEventListener('mouseenter', () => {
        clearTimeout(compactTimer);
        document.querySelectorAll('.dot.active').forEach(d => d.classList.remove('compact'));
        updateTrayReduction();
      });

      sideNav.addEventListener('mouseleave', () => {
        const ad = document.querySelector('.dot.active');
        if (ad) {
          clearTimeout(compactTimer);
          compactTimer = setTimeout(() => {
            ad.classList.add('compact');
            updateTrayReduction();
          }, 3000);
        }
        setTimeout(updateTrayReduction, 80);
      });

      // Mobile touch interactions on rank menu
      sideNav.addEventListener('touchstart', () => {
        clearTimeout(compactTimer);
        document.querySelectorAll('.dot.active').forEach(d => d.classList.remove('compact'));
        updateTrayReduction();
      }, { passive: true });

      sideNav.addEventListener('touchend', () => {
        const ad = document.querySelector('.dot.active');
        if (ad) {
          clearTimeout(compactTimer);
          compactTimer = setTimeout(() => {
            ad.classList.add('compact');
            updateTrayReduction();
          }, 3000);
        }
        setTimeout(updateTrayReduction, 80);
      }, { passive: true });

      // Hook hover listeners on all dots
      dots.forEach((d) => {
        d.addEventListener('mouseenter', updateTrayReduction);
        d.addEventListener('mouseleave', () => setTimeout(updateTrayReduction, 80));
      });

      // Allow tapping the reduced pill on mobile/desktop to expand it
      const trayContainer = document.getElementById('trendingPreviewTray');
      if (trayContainer) {
        trayContainer.addEventListener('click', (e) => {
          if (e.target.closest('#trayCloseBtn') || e.target.closest('.tray-view-all') || e.target.closest('.tray-card')) {
            return;
          }
          if (trayContainer.classList.contains('reduced')) {
            trayContainer.classList.remove('reduced');
          }
        });
      }

    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            // Lazy-load background image only when section becomes visible
            if (!e.target.dataset.bgLoaded) {
              const bgEl = e.target.querySelector('.bg');
              if (bgEl && bgEl.dataset.bg) {
                bgEl.style.backgroundImage = `url('${bgEl.dataset.bg}')`;
                bgEl.removeAttribute('data-bg');
              }
              e.target.dataset.bgLoaded = "true";
            }
            const idx = parseInt(e.target.dataset.index);
            const c = cars.find(x => x.rank === loadOrder[idx]);
            currentCarRank = c.rank;
            if (c && !e.target._viewTracked && typeof gtag === 'function') {
              e.target._viewTracked = true;
              setTimeout(() => {
                gtag('event', 'car_section_view', { 'car_name': c.name, 'rank_position': c.rank });
              }, 800);
            }
            const theme = carThemes[c.rank];
            const brand = cursorBrands[c.rank];
            navCounter.innerHTML = '<span>' + String(idx + 1).padStart(2, '0') + '</span> / 10';
            dots.forEach((d, di) => {
              d.classList.toggle('active', di === idx);
              if (di === idx) {
                d.classList.remove('compact');
                d.style.setProperty('--car-accent', theme.accent);
                d.style.setProperty('--car-accent2', theme.accent2);
                d.style.setProperty('--car-glow', theme.glow);
              }
            });
            if (idx > 0) scrollHint.classList.add('hidden');

            // Update cursor brand
            cursor.style.borderColor = brand.border || brand.color;
            document.documentElement.style.setProperty('--trail-color', brand.color);
            if (typeof window.__refreshTrailColor === 'function') window.__refreshTrailColor();
            cursorLogo.innerHTML = '<img src="' + brand.img + '" alt="' + c.name + ' logo">';
            cursor.classList.add('has-brand');

            // Auto-hide side nav label after 3s
            clearTimeout(compactTimer);
            updateTrayReduction();
            compactTimer = setTimeout(() => {
              const ad = document.querySelector('.dot.active');
              if (ad) ad.classList.add('compact');
              updateTrayReduction();
            }, 3000);

            // Start auto-rotation for visible section
            startAutoRotate(e.target);
          } else {
            stopAutoRotate(e.target);
          }
        });
      }, { threshold: 0.45 });

      sections.forEach(s => {
        s._autoTimer = null;
        s._currentAngle = 0;
        obs.observe(s);
      });
      // Observe recent posts + footer to hide side-nav, cursor logo, scroll-hint, and promo banner
      const recentPosts = document.getElementById('recentPosts');
      const siteFooter = document.querySelector('.site-footer');
      const recentObs = new IntersectionObserver(entries => {
        const anyVisible = entries.some(e => e.isIntersecting);
        document.body.classList.toggle('recent-visible', anyVisible);
        if (anyVisible && scrollHint) scrollHint.classList.add('hidden');
      }, { threshold: 0.05 });
      if (recentPosts) recentObs.observe(recentPosts);
      if (siteFooter) {
        recentObs.observe(siteFooter);
        const footerObs = new IntersectionObserver(entries => {
          document.body.classList.toggle('footer-visible', entries.some(e => e.isIntersecting));
        }, { threshold: 0.05 });
        footerObs.observe(siteFooter);
      }
      // Initialize first car as loaded
      const firstCarEl = document.getElementById('car-1');
      if (firstCarEl) {
        firstCarEl.dataset.bgLoaded = "true";
      }

      // Ensure scroll container starts at top (Car #1) on fresh load & refresh, not back/forward
      function ensureTopCar(evt) {
        if (window.location.hash || isBackForward || (evt && evt.persisted)) return;
        if (scrollContainer) scrollContainer.scrollTop = 0;
        window.scrollTo(0, 0);
      }
      ensureTopCar();
      updateTrayReduction();
      window.addEventListener('pageshow', (evt) => { ensureTopCar(evt); updateTrayReduction(); });
      window.addEventListener('load', () => { ensureTopCar(); updateTrayReduction(); });
    }

    // Site search — instant client-side filter
    const searchInput = document.getElementById('searchInput');
    let _searchTrackTimer = null;
    if (searchInput) {
      searchInput.addEventListener('input', function() {
        const q = searchInput.value.trim().toLowerCase();
        // Debounced search tracking (fires 800ms after user stops typing, only for 2+ char queries)
        clearTimeout(_searchTrackTimer);
        if (q.length >= 2 && typeof gtag === 'function') {
          const query = q;
          _searchTrackTimer = setTimeout(() => {
            gtag('event', 'instant_search_query', { 'search_term': query });
          }, 800);
        }
        // Query DOM fresh on each keystroke (sections/dots are built later by buildPage)
        const carSections = document.querySelectorAll('.car-section');
        const articleCards = document.querySelectorAll('.recent-posts .card');
        // Filter cars + dots
        carSections.forEach(section => {
          const idx = parseInt(section.dataset.index, 10);
          const rank = loadOrder[idx];
          const car = cars.find(x => x.rank === rank);
          const text = car ? (car.name + ' ' + car.maker).toLowerCase() : '';
          const match = !q || text.includes(q);
          section.style.display = match ? '' : 'none';
          const dot = document.querySelector('.side-nav .dot[data-index="' + idx + '"]');
          if (dot) dot.style.display = match ? '' : 'none';
        });
        // Filter article cards
        articleCards.forEach(card => {
          const text = card.textContent.toLowerCase();
          const match = !q || text.includes(q);
          card.style.display = match ? '' : 'none';
        });
      });
    }

    // Specs overlay
    const specOverlay = document.getElementById('specOverlay');
    const specPanel = document.getElementById('specPanel');

    function getSpecIcon(label) {
      const l = (label || '').toLowerCase();
      if (/^0-\d/.test(l)) return 'fa-stopwatch';
      if (l.includes('speed')) return 'fa-gauge-high';
      if (l.includes('horse') || l.includes('hp') || l.includes('power')) return 'fa-bolt';
      if (l.includes('engine') || l.includes('motor')) return 'fa-microchip';
      if (l.includes('torque')) return 'fa-rotate';
      if (l.includes('transmission') || l.includes('gear')) return 'fa-sliders';
      if (l.includes('drivetrain') || l.includes('drive')) return 'fa-arrows-up-down-left-right';
      if (l.includes('weight')) return 'fa-weight-hanging';
      if (l.includes('production')) return 'fa-calendar-check';
      if (l.includes('quarter') || l.includes('nurburgring')) return 'fa-flag-checkered';
      if (l.includes('battery')) return 'fa-battery-full';
      if (l.includes('charg')) return 'fa-charging-station';
      if (l.includes('range')) return 'fa-road';
      if (l.includes('fuel') || l.includes('mpg')) return 'fa-gas-pump';
      return 'fa-circle-info';
    }

    function openSpecOverlay() {
      const rank = currentCarRank;
      const c = cars.find(x => x.rank === rank);
      if (!c) return;
      const theme = carThemes[rank] || {};
      const brand = (typeof cursorBrands !== 'undefined' && cursorBrands[rank]) ? cursorBrands[rank] : null;

      // The first four rows are the headline specs in every language
      const heroSpecs = c.details.slice(0, 4);
      const remainingSpecs = c.details.slice(4);

      const heroImgSrc = (typeof IMAGEKIT_CDN !== 'undefined' && c.folder)
        ? `${IMAGEKIT_CDN}/cars/${c.folder}/front.webp${HERO_TRANSFORM}`
        : '/covers/default-thumb.svg';
      const brandPillHtml = brand
        ? `<div class="spec-brand-pill"><img src="${brand.img}" alt="${escapeHtml(c.maker)} logo" class="spec-brand-logo"><span>${escapeHtml(c.maker)}</span></div>`
        : '';

      specPanel.classList.add('has-cinema-hero');
      const _heroHtml = (typeof window.buildCinemaHeroHtml === 'function')
        ? window.buildCinemaHeroHtml({
            theme: 'cars',
            img: heroImgSrc,
            title: `${c.name} Telemetry`,
            rank: `#${c.rank}`,
            brandHtml: brandPillHtml,
            showClose: true
          })
        : `<div class="spec-header"><div class="spec-header-left"><h3 class="spec-car-title">${escapeHtml(c.name)} Telemetry</h3></div><button class="spec-close" id="specClose" aria-label="Close specifications"><i class="fa-solid fa-xmark"></i></button></div>`;
      specPanel.innerHTML = `
        ${_heroHtml}

        <div class="spec-spotlight-bar">
          ${heroSpecs.map((d, i) => `
            <div class="spec-spotlight-card cinema-stat-anim" style="--stat-delay:${120 + i * 70}ms;">
              <div class="spec-spotlight-head">
                <i class="fa-solid ${getSpecIcon(d.label)}"></i>
                <span class="spec-spotlight-label">${convertLabel(d.label)}</span>
              </div>
              <div class="spec-spotlight-val cinema-stat-count" data-raw-val="${escapeHtml(convertUnit(d.val))}">${convertUnit(d.val)}</div>
            </div>
          `).join('')}
        </div>

        <div class="spec-section-divider">
          <span><i class="fa-solid fa-sliders"></i> Complete Engineering Telemetry</span>
        </div>

        <div class="spec-grid">
          ${remainingSpecs.map(d => `
            <div class="spec-item">
              <div class="spec-icon-box">
                <i class="fa-solid ${getSpecIcon(d.label)}"></i>
              </div>
              <div class="spec-meta">
                <span class="spec-label">${convertLabel(d.label)}</span>
                <span class="spec-val">${convertUnit(d.val)}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="spec-panel-footer">
          <div class="spec-footer-badge">
            <i class="fa-solid fa-shield-halved"></i>
            <span>Manufacturer, EPA &amp; Press Data</span>
          </div>
          <button type="button" class="compare-trigger-btn spec-compare-btn" data-compare-idx="${c.rank - 1}">
            <i class="fa-solid fa-code-compare"></i>
            <span>${escapeHtml(t('compare'))}</span>
          </button>
          <div class="spec-footer-price">
            <span class="spec-footer-price-label">${escapeHtml(t('estPrice').toUpperCase())}</span>
            <span class="spec-footer-price-val">${convertUnit(c.price)}</span>
          </div>
        </div>`;

      specPanel.style.setProperty('--car-accent', theme.accent || 'var(--accent)');
      specPanel.style.setProperty('--car-accent2', theme.accent2 || 'var(--accent2)');
      specPanel.style.setProperty('--car-glow', theme.glow || 'rgba(255,77,77,0.15)');
      if (brand && brand.color) {
        specPanel.style.setProperty('--brand-color', brand.color);
      }
      specPanel.scrollTop = 0;
      specOverlay.classList.add('open');
      document.body.classList.add('spec-open');
      if (typeof window.animateCinemaStats === 'function') window.animateCinemaStats(specPanel);
    }

    document.addEventListener('click', function(e) {
      if (e.target.closest('.inline-specs-btn') || e.target.closest('#specsFabBtn')) {
        const clickedBtn = e.target.closest('.inline-specs-btn');
        if (clickedBtn) {
          currentCarRank = parseInt(clickedBtn.dataset.rank);
        }
        const c = cars.find(x => x.rank === currentCarRank);
        if (c && typeof gtag === 'function') {
          gtag('event', 'specs_overlay_open', { 'car_name': c.name, 'car_rank': currentCarRank });
        }
        openSpecOverlay();
      }
    });

    function closeSpecOverlay() {
      specOverlay.classList.remove('open');
      document.body.classList.remove('spec-open');
      if (typeof window.cancelCinemaStats === 'function') window.cancelCinemaStats();
    }
    specOverlay.addEventListener('click', function(e) {
      if (e.target === specOverlay || e.target.closest('#specClose, .sheet-handle')) closeSpecOverlay();
    });
    enableSheetDrag(specOverlay, '.spec-panel', closeSpecOverlay, 768);

    // Keyboard navigation: Escape closes specs overlay; Arrow keys browse cars & angles
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && specOverlay && specOverlay.classList.contains('open')) {
        closeSpecOverlay();
        return;
      }
      if (document.body.classList.contains('mobile-menu-open') || (specOverlay && specOverlay.classList.contains('open'))) {
        return;
      }
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (document.body.classList.contains('recent-visible')) return;
        const visibleSections = Array.from(document.querySelectorAll('.car-section')).filter(sec => sec.style.display !== 'none');
        if (!visibleSections.length) return;
        const currentIdx = visibleSections.findIndex(sec => parseInt(sec.id.replace('car-', ''), 10) === currentCarRank);
        const baseIdx = currentIdx >= 0 ? currentIdx : 0;
        const targetIdx = e.key === 'ArrowDown' ? baseIdx + 1 : baseIdx - 1;
        if (targetIdx >= 0 && targetIdx < visibleSections.length) {
          e.preventDefault();
          visibleSections[targetIdx].scrollIntoView({ behavior: 'smooth' });
        } else if (e.key === 'ArrowDown' && baseIdx === visibleSections.length - 1) {
          const recent = document.getElementById('recentPosts');
          if (recent) {
            e.preventDefault();
            recent.scrollIntoView({ behavior: 'smooth' });
          }
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (document.body.classList.contains('recent-visible')) return;
        const currentSection = document.getElementById('car-' + currentCarRank);
        if (!currentSection || typeof angleNames === 'undefined') return;
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const cur = currentSection._currentAngle || 0;
        const next = (cur + dir + angleNames.length) % angleNames.length;
        setAngle(currentSection, next, true);
      }
    });

    function setAngle(section, idx, userInitiated) {
      const cRank = parseInt(section.id.replace('car-', ''));
      const c = cars.find(x => x.rank === cRank);
      const bg = section.querySelector('.bg');
      const btns = section.querySelectorAll('.angle-btn');

      if (userInitiated) {
        section._userInteracted = true;
        clearTimeout(section._autoTimer);
        setTimeout(() => { section._userInteracted = false; startAutoRotate(section); }, 6000);
        if (c && typeof gtag === 'function') {
          gtag('event', 'angle_tab_click', { 'car_name': c.name, 'angle_view': angleLabels[idx] });
        }
      }

      bg.classList.add('fading');
      setTimeout(() => {
        bg.style.backgroundImage = `url('${IMAGEKIT_CDN}/cars/${c.folder}/${angleNames[idx]}.webp${HERO_TRANSFORM}')`;
        bg.classList.remove('fading');
      }, 200);

      btns.forEach(b => b.classList.remove('active'));
      btns[idx].classList.add('active');
      section._currentAngle = idx;
    }

    function startAutoRotate(section) {
      stopAutoRotate(section);
      if (section._userInteracted) return;
      section._autoTimer = setInterval(() => {
        if (section._userInteracted) return;
        const next = (section._currentAngle + 1) % angleNames.length;
        setAngle(section, next, false);
      }, 4000);
    }

    function stopAutoRotate(section) {
      if (section._autoTimer) {
        clearInterval(section._autoTimer);
        section._autoTimer = null;
      }
    }

    document.querySelectorAll('a, button').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });

    // Fix cursor for angle buttons
    document.addEventListener('mouseover', function(e) {
      if (e.target.closest('.angle-btn')) {
        cursor.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', function(e) {
      if (e.target.closest('.angle-btn')) {
        cursor.classList.remove('hovering');
      }
    });

    // Cursor breathing effect on repeated clicks at same spot
    let _lastClickX = 0, _lastClickY = 0, _lastClickTime = 0;
    document.addEventListener('click', function(e) {
      const now = Date.now();
      const dx = e.clientX - _lastClickX;
      const dy = e.clientY - _lastClickY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 25 && now - _lastClickTime < 600) {
        cursor.classList.remove('breathing');
        void cursor.offsetWidth;
        cursor.classList.add('breathing');
      }
      _lastClickX = e.clientX;
      _lastClickY = e.clientY;
      _lastClickTime = now;
    });
    cursor.addEventListener('animationend', () => cursor.classList.remove('breathing'));

    // Disable cursor animation on touch devices
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      document.querySelectorAll('a, button, .dot, .angle-btn, .car-arrow').forEach(el => {
        el.addEventListener('touchstart', function() {
          this.style.transform = 'scale(0.95)';
        }, { passive: true });
        el.addEventListener('touchend', function() {
          this.style.transform = '';
        }, { passive: true });
      });
    }
    }

    // Language selector dropdown toggle (runs on all pages, incl. articles)
    const langBtn = document.getElementById('langBtn');
    const langDropdown = document.getElementById('langDropdown');
    if (langBtn && langDropdown) {
      // On article pages, point each language link at the same article
      // (instead of that language's homepage) so switching language
      // keeps the reader on the current article.
      const articleMatch = window.location.pathname.match(/^(?:\/(ar|de|es|fr|hi|it|ja|ko|pt))?\/articles\/([^\/]+\.html)$/);
      if (articleMatch) {
        const articleFile = articleMatch[2];
        langDropdown.querySelectorAll('a').forEach(function(link) {
          const href = link.getAttribute('href');
          const langMatch = href && href.match(/^\/(ar|de|es|fr|hi|it|ja|ko|pt)?\/?$/);
          // Articles without a translation link to that language's homepage instead
          const isTranslated = !langMatch || document.querySelector('link[rel="alternate"][hreflang="' + (langMatch[1] || 'en') + '"]');
          if (langMatch && isTranslated) {
            const prefix = langMatch[1] ? '/' + langMatch[1] : '';
            link.setAttribute('href', prefix + '/articles/' + articleFile);
          }
        });
      }
      langBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        const willShow = !langDropdown.classList.contains('show');
        langDropdown.classList.toggle('show');
        langBtn.setAttribute('aria-expanded', willShow);
      });
      document.addEventListener('click', function(e) {
        if (!langDropdown.contains(e.target) && e.target !== langBtn && !langBtn.contains(e.target)) {
          langDropdown.classList.remove('show');
          langBtn.setAttribute('aria-expanded', 'false');
        }
      });
      // Close on Escape
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && langDropdown.classList.contains('show')) {
          langDropdown.classList.remove('show');
          langBtn.setAttribute('aria-expanded', 'false');
          langBtn.focus();
        }
      });
    }

    // Hamburger menu toggle
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    function openMobileMenu() {
      document.body.classList.add('mobile-menu-open');
      hamburgerBtn.setAttribute('aria-expanded', 'true');
      mobileMenu.setAttribute('aria-hidden', 'false');
    }
    function closeMobileMenu() {
      document.body.classList.remove('mobile-menu-open');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    }
    if (hamburgerBtn) {
      hamburgerBtn.addEventListener('click', openMobileMenu);
    }
    if (mobileMenuClose) {
      mobileMenuClose.addEventListener('click', closeMobileMenu);
    }
    document.querySelectorAll('.mobile-menu-link').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && document.body.classList.contains('mobile-menu-open')) {
        closeMobileMenu();
        if (hamburgerBtn) hamburgerBtn.focus();
      }
    });

    // Mobile search expand on tap
    const searchFormEl = document.getElementById('siteSearchForm');
    const searchInputEl = document.getElementById('searchInput');
    function openMobileSearch() {
      if (!searchFormEl) return;
      searchFormEl.classList.add('expanded');
      document.body.classList.add('search-expanded');
      setTimeout(function() { if (searchInputEl) searchInputEl.focus(); }, 150);
    }
    function closeMobileSearch() {
      if (!searchFormEl) return;
      searchFormEl.classList.remove('expanded');
      document.body.classList.remove('search-expanded');
    }
    if (searchFormEl && searchInputEl) {
      searchFormEl.addEventListener('click', function(e) {
        if (window.innerWidth <= 768 && !searchFormEl.classList.contains('expanded')) {
          openMobileSearch();
        }
      });
      searchInputEl.addEventListener('blur', function() {
        if (window.innerWidth <= 768 && !searchInputEl.value.trim()) {
          closeMobileSearch();
        }
      });
    }

    // Auto-Categorization & Filtering Logic
    const filterBtns = document.querySelectorAll('.filter-btn');
    const articleCards = document.querySelectorAll('.recent-posts .card');

    const filterLabels = {
      en: ['All','Vehicles & Transport','Tech & Gaming','Entertainment'],
      es: ['Todos','Vehículos y Transporte','Tecnología y Juegos','Entretenimiento'],
      de: ['Alle','Fahrzeuge & Transport','Tech & Gaming','Unterhaltung'],
      fr: ['Tous','Véhicules & Transport','Tech & Gaming','Divertissement'],
      ja: ['すべて','車両と交通','テック＆ゲーム','エンターテイメント'],
      pt: ['Todos','Veículos e Transporte','Tecnologia e Jogos','Entretenimento'],
      hi: ['सभी','वाहन और परिवहन','टेक और गेमिंग','मनोरंजन'],
      ar: ['الكل','المركبات والنقل','التقنية والألعاب','الترفيه'],
      ko: ['모두','차량 및 교통','테크 & 게이밍','엔터테인먼트'],
      it: ['Tutti','Veicoli e Trasporti','Tech & Gaming','Intrattenimento'],
    };
    (function applyFilterLabels() {
      var lang = document.documentElement.lang || 'en';
      var labels = filterLabels[lang] || filterLabels.en;
      filterBtns.forEach(function(btn, i) { if (labels[i]) btn.textContent = labels[i]; });
    })();

    const categoryMapping = {
      // English
      'Sports Bikes':'vehicles','Luxury Yachts':'vehicles','Aviation':'vehicles',
      'Formula 1':'vehicles','Electric Motorcycles':'vehicles','High-Speed Rail':'vehicles',
      'Offshore Powerboats':'vehicles','EV Performance':'vehicles',
      'Tech Gadgets':'tech','Mobile Tech':'tech','Gaming Hardware':'tech',
      'PC Gaming':'tech','Mobile Gaming':'tech','Gaming Industry':'tech','Internet Culture':'tech',
      'Photography & Cinema':'tech','Cinema':'entertainment','Television':'entertainment','Music History':'entertainment',
      // Spanish
      'Motos Deportivas':'vehicles','Yates de Lujo':'vehicles','Aviación':'vehicles',
      'Fórmula 1':'vehicles','Motos Eléctricas':'vehicles','Trenes de Alta Velocidad':'vehicles',
      'Lanchas Rápidas':'vehicles','Rendimiento EV':'vehicles',
      'Gadgets Tecnológicos':'tech','Tecnología Móvil':'tech','Hardware de Gaming':'tech',
      'Gaming PC':'tech','Gaming Móvil':'tech','Industria del Gaming':'tech','Cultura de Internet':'tech',
      'Fotografía y Cine':'tech','Cine':'entertainment','Televisión':'entertainment','Historia de la Música':'entertainment',
      // German
      'Sportmotorräder':'vehicles','Luxusyachten':'vehicles','Luftfahrt':'vehicles',
      'Formel 1':'vehicles','Elektromotorräder':'vehicles','Hochgeschwindigkeitszüge':'vehicles',
      'Offshore-Schnellboote':'vehicles','EV-Leistung':'vehicles',
      'Technik-Gadgets':'tech','Mobile Tech':'tech','Gaming-Hardware':'tech',
      'PC-Gaming':'tech','Mobile Gaming':'tech','Gaming-Industrie':'tech','Internetkultur':'tech',
      'Fotografie & Kino':'tech','Kino':'entertainment','Fernsehen':'entertainment','Musikgeschichte':'entertainment',
      // French
      'Motos Sportives':'vehicles','Yachts de Luxe':'vehicles','Aviation':'vehicles',
      'Formule 1':'vehicles','Motos Électriques':'vehicles','Train à Grande Vitesse':'vehicles',
      'Hors-Bord Performants':'vehicles','Performance EV':'vehicles',
      'Gadgets Tech':'tech','Tech Mobile':'tech','Matériel de Jeu':'tech',
      'PC Gaming':'tech','Jeux Mobile':'tech','Industrie du Jeu Vidéo':'tech','Culture Internet':'tech',
      'Photographie & Cinéma':'tech','Cinéma':'entertainment','Télévision':'entertainment','Histoire de la Musique':'entertainment',
      // Japanese
      'スポーツバイク':'vehicles','高級ヨット':'vehicles','航空':'vehicles',
      'フォーミュラ1':'vehicles','電動バイク':'vehicles','高速鉄道':'vehicles',
      'オフショアパワーボート':'vehicles','EVパフォーマンス':'vehicles',
      'テックガジェット':'tech','モバイルテック':'tech','ゲームハードウェア':'tech',
      'PCゲーム':'tech','モバイルゲーム':'tech','ゲーム業界':'tech','インターネット文化':'tech',
      '写真 & シネマ':'tech','シネマ':'entertainment','テレビ':'entertainment','音楽史':'entertainment',
      // Portuguese
      'Motos Esportivas':'vehicles','Iates de Luxo':'vehicles','Aviação':'vehicles',
      'Fórmula 1':'vehicles','Motas Elétricas':'vehicles','Comboios de Alta Velocidade':'vehicles',
      'Lanchas de Alta Velocidade':'vehicles','Desempenho EV':'vehicles',
      'Gadgets Tech':'tech','Tecnologia Móvel':'tech','Hardware de Jogos':'tech',
      'PC Gaming':'tech','Jogos Mobile':'tech','Indústria de Jogos':'tech','Cultura da Internet':'tech',
      'Fotografia & Cinema':'tech','Cinema':'entertainment','Televisão':'entertainment','História da Música':'entertainment',
      // Hindi
      'स्पोर्ट्स बाइक':'vehicles','लक्ज़री यॉट':'vehicles','विमानन':'vehicles',
      'फ़ॉर्मूला 1':'vehicles','इलेक्ट्रिक मोटरसाइकिल':'vehicles','हाई-स्पीड रेल':'vehicles',
      'ऑफशोर पावरबोट':'vehicles','EV प्रदर्शन':'vehicles',
      'टेक गैजेट':'tech','मोबाइल टेक':'tech','गेमिंग हार्डवेयर':'tech',
      'पीसी गेमिंग':'tech','मोबाइल गेमिंग':'tech','गेमिंग उद्योग':'tech','इंटरनेट संस्कृति':'tech',
      'फ़ोटोग्राफ़ी और सिनेमा':'tech','सिनेमा':'entertainment','टेलीविज़न':'entertainment','संगीत इतिहास':'entertainment',
      // Arabic
      'دراجات رياضية':'vehicles','يخوت فاخرة':'vehicles','طيران':'vehicles',
      'فورمولا 1':'vehicles','دراجات كهربائية':'vehicles','سكك حديدية عالية السرعة':'vehicles',
      'قوارب سريعة':'vehicles','أداء كهربائي':'vehicles',
      'أدوات تقنية':'tech','تقنية محمولة':'tech','أجهزة ألعاب':'tech',
      'ألعاب كمبيوتر':'tech','ألعاب محمولة':'tech','صناعة الألعاب':'tech','ثقافة الإنترنت':'tech',
      'تصوير وسينما':'tech','سينما':'entertainment','تلفزيون':'entertainment','تاريخ الموسيقى':'entertainment',
      // Korean
      '스포츠 바이크':'vehicles','럭셔리 요트':'vehicles','항공':'vehicles',
      '포뮬러 1':'vehicles','전기 모터사이클':'vehicles','고속 철도':'vehicles',
      '고속 모터보트':'vehicles','EV 퍼포먼스':'vehicles',
      '테크 가젯':'tech','모바일 기술':'tech','게임 하드웨어':'tech',
      'PC 게이밍':'tech','모바일 게이밍':'tech','게임 산업':'tech','인터넷 문화':'tech',
      '사진 &amp; 시네마':'tech','시네마':'entertainment','텔레비전':'entertainment','음악 역사':'entertainment',
      // Italian
      'Moto Sportive':'vehicles','Yacht di Lusso':'vehicles','Aviazione':'vehicles',
      'Formula 1':'vehicles','Moto Elettriche':'vehicles','Treni Alta Velocità':'vehicles',
      'Motoscafi Offshore':'vehicles','Prestazioni EV':'vehicles',
      'Gadget Tech':'tech','Tecnologia Mobile':'tech','Hardware Gaming':'tech',
      'PC Gaming':'tech','Gaming Mobile':'tech','Industria Videoludica':'tech','Cultura Internet':'tech',
      'Fotografia & Cinema':'tech','Cinema':'entertainment','Televisione':'entertainment','Storia della Musica':'entertainment'
    };

    const articleMetadata = {
      'top-10-sports-bikes-2026': { img: '/covers/sports-bikes.svg', categoryKey: 'vehicles', badge: 'Sports Bikes', icon: 'fa-motorcycle', title: 'Top 10 Sports Bikes of 2027' },
      'top-10-luxury-yachts': { img: '/covers/luxury-yachts.svg', categoryKey: 'vehicles', badge: 'Luxury Yachts', icon: 'fa-ship', title: 'Top 10 Luxury Yachts of 2027' },
      'top-10-airplanes': { img: '/covers/airplanes.svg', categoryKey: 'vehicles', badge: 'Aviation', icon: 'fa-plane', title: 'Top 10 Airplanes & Private Jets' },
      'top-10-hypercars': { img: '/covers/hypercars.svg', categoryKey: 'vehicles', badge: 'Hypercars', icon: 'fa-car', title: 'Top 10 Hypercars of 2027', englishOnly: true },
      'top-10-f1-cars-all-time': { img: '/covers/f1-cars.svg', categoryKey: 'vehicles', badge: 'Formula 1', icon: 'fa-flag-checkered', title: 'Top 10 Formula 1 Cars of All Time' },
      'top-10-must-have-tech-gadgets': { img: '/covers/tech-gadgets.svg', categoryKey: 'tech', badge: 'Tech Gadgets', icon: 'fa-microchip', title: 'Top 10 Must-Have Tech Gadgets of 2027' },
      'top-10-electric-sports-bikes': { img: '/covers/electric-sports-bikes.svg', categoryKey: 'vehicles', badge: 'Electric Bikes', icon: 'fa-bolt', title: 'Top 10 Electric Sports Bikes of 2027' },
      'top-10-high-speed-trains': { img: '/covers/high-speed-trains.svg', categoryKey: 'vehicles', badge: 'High-Speed Rail', icon: 'fa-train', title: 'Top 10 Fastest Trains in the World' },
      'top-10-professional-cameras': { img: '/covers/professional-cameras.svg', categoryKey: 'tech', badge: 'Photography', icon: 'fa-camera', title: 'Top 10 Professional Cameras of 2027' },
      'top-10-powerboats': { img: '/covers/powerboats.svg', categoryKey: 'vehicles', badge: 'Speedboats', icon: 'fa-water', title: 'Top 10 Powerboats & Speedboats' },
      'top-10-gta-6-records': { img: '/covers/gta-6-records.svg', categoryKey: 'tech', badge: 'GTA 6', icon: 'fa-trophy', title: 'Top 10 GTA 6 Records', englishOnly: true },
      'top-10-gaming-consoles': { img: '/covers/gaming-consoles.svg', categoryKey: 'tech', badge: 'Gaming Hardware', icon: 'fa-gamepad', title: 'Top 10 Gaming Consoles & Handhelds' },
      'top-10-electric-sports-cars': { img: '/covers/electric-sports-cars.svg', categoryKey: 'vehicles', badge: 'EV Performance', icon: 'fa-bolt-lightning', title: 'Top 10 Electric Sports Cars of 2027' },
      'top-10-smartphones': { img: '/covers/smartphones.svg', categoryKey: 'tech', badge: 'Smartphones', icon: 'fa-mobile-screen', title: 'Top 10 Flagship Smartphones of 2027' },
      'top-10-gaming-laptops': { img: '/covers/gaming-laptops.svg', categoryKey: 'tech', badge: 'Gaming Laptops', icon: 'fa-laptop', title: 'Top 10 Gaming Laptops of 2027' },
      'top-10-pc-games': { img: '/covers/pc-games.svg', categoryKey: 'tech', badge: 'PC Gaming', icon: 'fa-desktop', title: 'Top 10 Graphically Demanding PC Games' },
      'top-10-mobile-games': { img: '/covers/mobile-games.svg', categoryKey: 'tech', badge: 'Mobile Games', icon: 'fa-mobile', title: 'Top 10 High-Fidelity Mobile Games' },
      'top-10-most-interesting-websites': { img: '/covers/interesting-websites.svg', categoryKey: 'tech', badge: 'Web Culture', icon: 'fa-globe', title: 'Top 10 Most Fascinating Websites' },
      'top-10-gaming-companies': { img: '/covers/gaming-companies.svg', categoryKey: 'tech', badge: 'Gaming Industry', icon: 'fa-building', title: 'Top 10 Influential Video Game Companies' },
      'top-10-greatest-movies': { img: '/covers/greatest-movies.svg', categoryKey: 'entertainment', badge: 'Cinema', icon: 'fa-film', title: 'Top 10 Greatest Movies Ever Made' },
      'top-10-bingeworthy-series': { img: '/covers/bingeworthy-series.svg', categoryKey: 'entertainment', badge: 'Television', icon: 'fa-tv', title: 'Top 10 Most Gripping TV Series' },
      'top-10-greatest-albums': { img: '/covers/greatest-albums.svg', categoryKey: 'entertainment', badge: 'Music History', icon: 'fa-record-vinyl', title: 'Top 10 Groundbreaking Music Albums' }
    };

    function getArticleSlug(href) {
      if (!href) return '';
      const match = href.match(/\/([^\/]+)\.html(?:[?#]|$)/);
      return match ? match[1] : '';
    }

    // Enhance all article cards (including across all localized versions)
    articleCards.forEach(card => {
      const href = card.getAttribute('href') || '';
      const slug = getArticleSlug(href);
      const meta = articleMetadata[slug];
      const metaEl = card.querySelector('.meta');
      const metaText = metaEl ? metaEl.textContent.trim() : '';

      card.dataset.category = (meta && meta.categoryKey) || categoryMapping[metaText] || 'other';

      // If card does not have thumbnail wrapper yet, inject it
      if (!card.querySelector('.card-thumb-wrap') && meta) {
        const titleEl = card.querySelector('h3');
        const descEl = card.querySelector('p');
        const title = titleEl ? titleEl.textContent : '';
        const desc = descEl ? descEl.textContent : '';
        const badgeText = metaText || meta.badge;
        const thumbSrc = (meta && meta.img) ? meta.img : '/covers/default-thumb.svg';

        card.innerHTML = `
          <div class="card-thumb-wrap">
            <img src="${thumbSrc}" alt="${escapeHtml(title)}" class="card-thumb" loading="lazy" decoding="async" onerror="this.onerror=null; this.src='/covers/default-thumb.svg';">
            <div class="card-thumb-overlay"></div>
            <span class="card-badge"><i class="fa-solid ${meta.icon}"></i> ${escapeHtml(badgeText)}</span>
            <span class="card-count-badge"><i class="fa-solid fa-list-ol"></i> ${escapeHtml(t('ranked'))}</span>
          </div>
          <div class="card-body">
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(desc)}</p>
            <div class="card-action-bar">
              <span class="card-read-more">${escapeHtml(t('readList'))} <i class="fa-solid fa-arrow-right"></i></span>
              <button class="vote-btn card-vote-btn" data-category="articles" data-item="${slug}" aria-label="${escapeHtml(t('like'))}">
                <i class="fa-regular fa-heart vote-heart"></i>
                <span class="vote-text">${escapeHtml(t('like'))}</span>
                <span class="vote-count" data-zero="true">0</span>
              </button>
            </div>
          </div>
        `;
      }

      // Promote card Like button to bottom-right floating pill over thumbnail (keeps top-right "10 Ranked" badge visible)
      const thumbWrap = card.querySelector('.card-thumb-wrap');
      const cardVoteBtn = card.querySelector('.card-vote-btn');
      if (thumbWrap && cardVoteBtn) {
        if (!cardVoteBtn.querySelector('.vote-text')) {
          const heart = cardVoteBtn.querySelector('.vote-heart');
          const txtSpan = document.createElement('span');
          txtSpan.className = 'vote-text';
          txtSpan.textContent = t('like');
          if (heart && heart.nextSibling) {
            cardVoteBtn.insertBefore(txtSpan, heart.nextSibling);
          } else {
            cardVoteBtn.appendChild(txtSpan);
          }
        }
        thumbWrap.appendChild(cardVoteBtn);
      }
    });

    // Global defensive image fallback: if any card thumbnail or preview image fails to load, swap to default logo cover
    document.addEventListener('error', (e) => {
      const target = e.target;
      if (target && target.tagName === 'IMG' && (target.classList.contains('card-thumb') || target.closest('.tray-card') || target.closest('.card-thumb-wrap'))) {
        if (!target.dataset.hasFallback) {
          target.dataset.hasFallback = 'true';
          target.src = '/covers/default-thumb.svg';
        }
      }
    }, true);

    // Category Filter Buttons
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.dataset.filter;
        if (typeof gtag === 'function') {
          gtag('event', 'category_filter_click', { 'filter_value': filterValue });
        }

        const visibleCards = [];
        articleCards.forEach(card => {
          if (filterValue === 'all' || card.dataset.category === filterValue) {
            card.style.display = 'flex';
            card.classList.remove('filtering-out');
            card.style.position = 'relative';
            visibleCards.push(card);
          } else {
            card.classList.add('filtering-out');
            setTimeout(() => {
              if (card.classList.contains('filtering-out')) {
                card.style.display = 'none';
              }
            }, 400);
          }
        });
        if (typeof window.replayRecentCardsWave === 'function' && visibleCards.length) {
          window.replayRecentCardsWave(visibleCards, 35, 240);
        }
      });
    });

    // Smooth scroll to articles grid
    function smoothScrollToArticles() {
      const recentPosts = document.getElementById('recentPosts');
      const sc = document.getElementById('scrollContainer') || window;
      if (recentPosts && sc !== window) {
        sc.scrollTo({
          top: recentPosts.offsetTop,
          behavior: 'smooth'
        });
      } else if (recentPosts) {
        recentPosts.scrollIntoView({ behavior: 'smooth' });
      }
    }

    // Explore Dock Button & Jump Pill Click Delegation
    document.addEventListener('click', function(e) {
      const quickPill = e.target.closest('.quick-pill');
      if (quickPill && typeof gtag === 'function') {
        gtag('event', 'quick_pill_click', {
          'pill_category': quickPill.dataset.pillCategory || 'all',
          'destination': quickPill.getAttribute('href') || ''
        });
      }

      const trayCard = e.target.closest('.tray-card');
      if (trayCard && typeof gtag === 'function') {
        const trayTitle = trayCard.querySelector('h4');
        gtag('event', 'tray_card_click', {
          'destination': trayCard.getAttribute('href') || '',
          'label': trayTitle ? trayTitle.textContent.trim() : ''
        });
      }

      const promoBanner = e.target.closest('.floating-promo-banner');
      if (promoBanner && typeof gtag === 'function') {
        gtag('event', 'promo_banner_click', {
          'destination': promoBanner.getAttribute('href') || ''
        });
      }

      const heroLightboxImg = e.target.closest('.bento-item.hero img');
      if (heroLightboxImg && typeof gtag === 'function') {
        const dock = document.getElementById('bikeRankDock');
        gtag('event', 'lightbox_open', {
          'showcase_type': (dock && dock.dataset.showcase) || 'showcase',
          'image_alt': heroLightboxImg.alt || ''
        });
      }

      const jumpTrigger = e.target.closest('#jumpToArticlesPill, #exploreDockBtn, .tray-view-all, [data-jump="articles"]');
      if (jumpTrigger) {
        if (typeof gtag === 'function') {
          gtag('event', 'explore_dock_click', {
            'source': jumpTrigger.id || jumpTrigger.className || 'jump_trigger'
          });
        }
        e.preventDefault();
        smoothScrollToArticles();
      }

      // If user clicks "Best Cars" pill in quick bar, scroll to top
      const carPill = e.target.closest('.quick-pill[data-pill-category="cars"]');
      if (carPill) {
        e.preventDefault();
        const sc = document.getElementById('scrollContainer') || window;
        if (sc !== window) sc.scrollTo({ top: 0, behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // If user dismisses trending recommendations tray
      const trayClose = e.target.closest('#trayCloseBtn');
      if (trayClose) {
        e.preventDefault();
        const tray = document.getElementById('trendingPreviewTray');
        if (tray) {
          tray.style.opacity = '0';
          tray.style.transform = 'translateX(20px)';
          setTimeout(() => { tray.style.display = 'none'; }, 250);
        }
      }
    });

    // Scroll Observer: Hide explore-dock-btn when user enters #recentPosts
    const mainScrollContainer = document.getElementById('scrollContainer');
    const dockBtn = document.getElementById('exploreDockBtn');
    const recentPostsTarget = document.getElementById('recentPosts');
    if (mainScrollContainer && dockBtn && recentPostsTarget) {
      mainScrollContainer.addEventListener('scroll', function() {
        const threshold = recentPostsTarget.offsetTop - 350;
        if (mainScrollContainer.scrollTop >= threshold) {
          dockBtn.classList.add('hidden');
        } else {
          dockBtn.classList.remove('hidden');
        }
      }, { passive: true });
    }

// Theme Toggle Logic
/* Mobile bottom sheets close by sliding down, like in native apps.
 * Drag the grab handle or header at any time, or pull down from anywhere once the
 * content is scrolled to its top. maxWidth is the width up to which it is a sheet. */
function enableSheetDrag(overlay, panelSelector, closeSheet, maxWidth) {
  const panel = overlay && overlay.querySelector(panelSelector);
  if (!panel) return;
  const isSheet = window.matchMedia('(max-width: ' + maxWidth + 'px)');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Inline !important, because the sheets' own mobile rules use !important too
  const set = (el, prop, value) => el.style.setProperty(prop, value, 'important');
  const BARS = '.sheet-grip, .sheet-handle, .compare-ribbon';
  let drag = null;
  let cleanupTimer = 0;
  let ignoreClick = false;

  function cleanup() {
    clearTimeout(cleanupTimer);
    cleanupTimer = 0;
    overlay.classList.remove('sheet-dragging');
    ['transform', 'transition'].forEach(prop => panel.style.removeProperty(prop));
    ['background-color', 'transition'].forEach(prop => overlay.style.removeProperty(prop));
  }

  function start(target, x, y, time) {
    drag = null;
    if (!isSheet.matches || !overlay.classList.contains('open')) return;
    if (!panel.contains(target) || target.closest('.compare-dd-menu')) return;
    drag = { target, x, y, lastY: y, lastTime: time, speed: 0, offset: 0, active: false, onBar: !!target.closest(BARS) };
  }

  // False while something between the finger and the sheet is scrolled down: then the finger scrolls
  function contentAtTop() {
    for (let el = drag.target; el; el = el.parentElement) {
      if (el.scrollTop > 0) return false;
      if (el === panel) break;
    }
    return true;
  }

  function move(e, x, y, time) {
    if (!drag) return;
    const dx = Math.abs(x - drag.x);
    const dy = y - drag.y;
    if (!drag.active) {
      if (!drag.onBar && (dy < 0 || !contentAtTop())) { drag = null; return; }
      if (e.cancelable === false) { drag = null; return; }
      e.preventDefault();
      if (Math.max(dx, Math.abs(dy)) < 4) return;
      if (dx > Math.abs(dy)) { drag = null; return; }
      if (dy < 0) return;
      cleanup();
      drag.active = true;
      drag.since = time;
      const rgba = (getComputedStyle(overlay).backgroundColor.match(/[\d.]+/g) || [0, 0, 0, 0.6]).map(Number);
      drag.dim = rgba.slice(0, 3).join(', ');
      drag.alpha = rgba.length > 3 ? rgba[3] : 1;
      drag.height = panel.offsetHeight || 1;
      overlay.classList.add('sheet-dragging');
      set(panel, 'transition', 'none');
    }
    if (e.cancelable !== false) e.preventDefault();
    const elapsed = time - drag.lastTime;
    if (elapsed > 0) drag.speed = 0.7 * ((y - drag.lastY) / elapsed) + 0.3 * drag.speed;
    drag.lastY = y;
    drag.lastTime = time;
    drag.offset = Math.max(0, dy);
    set(panel, 'transform', 'translateY(' + drag.offset + 'px)');
    set(overlay, 'background-color', 'rgba(' + drag.dim + ', ' + (drag.alpha * (1 - 0.75 * Math.min(1, drag.offset / drag.height))).toFixed(3) + ')');
  }

  function end(time, cancelled) {
    const d = drag;
    drag = null;
    if (!d || !d.active) return;
    // px per ms: the faster of the last movement and the whole gesture, 0 if the finger rested before lifting
    const rested = time - d.lastTime > 120;
    const speed = rested ? 0 : d.speed < 0 ? d.speed : Math.max(d.speed, d.offset / Math.max(1, time - d.since));
    const far = d.offset > Math.min(160, d.height * 0.28);
    const flick = speed > 0.4 && d.offset > 24;
    const shouldClose = !cancelled && speed > -0.3 && (far || flick);
    const ms = calm.matches ? 0 : 280;
    ignoreClick = true; // a mouse drag ends with a click, which must not hit the handle or backdrop
    setTimeout(() => { ignoreClick = false; }, 60);
    void panel.offsetHeight;
    set(panel, 'transition', ms ? 'transform ' + ms + 'ms cubic-bezier(0.32, 0.72, 0, 1)' : 'none');
    set(overlay, 'transition', ms ? 'opacity ' + ms + 'ms ease, background-color ' + ms + 'ms ease' : 'none');
    set(panel, 'transform', shouldClose ? 'translateY(100%)' : 'translateY(0)');
    if (shouldClose) closeSheet();
    else set(overlay, 'background-color', 'rgba(' + d.dim + ', ' + d.alpha + ')');
    cleanupTimer = setTimeout(cleanup, ms + 40);
  }

  overlay.addEventListener('touchstart', e => {
    if (e.touches.length > 1) { end(e.timeStamp, true); return; }
    start(e.target, e.touches[0].clientX, e.touches[0].clientY, e.timeStamp);
  }, { passive: true });
  overlay.addEventListener('touchmove', e => move(e, e.touches[0].clientX, e.touches[0].clientY, e.timeStamp), { passive: false });
  overlay.addEventListener('touchend', e => end(e.timeStamp, false));
  overlay.addEventListener('touchcancel', e => end(e.timeStamp, true));

  // Mouse: drag by the handle or header only, so text in the sheet stays selectable
  const onMouseMove = e => move(e, e.clientX, e.clientY, e.timeStamp);
  const onMouseUp = e => {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    end(e.timeStamp, false);
  };
  overlay.addEventListener('mousedown', e => {
    if (e.button !== 0 || !e.target.closest(BARS + ', .cinema-hero')) return;
    start(e.target, e.clientX, e.clientY, e.timeStamp);
    if (!drag) return;
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });
  overlay.addEventListener('click', e => {
    if (!ignoreClick) return;
    ignoreClick = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  // The handle stays in view while the content scrolls; give it a backdrop once it leaves the header image
  panel.addEventListener('scroll', () => {
    panel.classList.toggle('sheet-scrolled', panel.scrollTop > 180);
  }, { passive: true });
}

function syncColorSchemeMeta(isLight) {
  let meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', isLight ? 'light' : 'dark');
}
document.addEventListener('click', e => {
  const toggleBtn = e.target.closest('.theme-toggle');
  if (toggleBtn) {
    const isLight = document.documentElement.classList.toggle('light-theme');
    const newTheme = isLight ? 'light' : 'dark';
    localStorage.setItem('theme', newTheme);
    syncColorSchemeMeta(isLight);
    document.querySelectorAll('.theme-toggle i').forEach(icon => {
      icon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    });
    // Track theme toggle action in Google Analytics
    if (typeof gtag === 'function') {
      gtag('event', 'theme_toggle', {
        'theme_mode': newTheme,
        'event_category': 'user_preference',
        'event_label': newTheme
      });
      gtag('set', 'user_properties', {
        'theme_mode': newTheme
      });
    }
  }
});
setTimeout(() => {
  const isLight = document.documentElement.classList.contains('light-theme');
  syncColorSchemeMeta(isLight);
  document.querySelectorAll('.theme-toggle i').forEach(icon => {
    icon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
  });
}, 0);

// --- Top 10 API Integration (Cloudflare Worker + D1 Backend) ---
(function() {
  const API_BASE = 'https://toptenpicker-api.nareshhp777.workers.dev';
  const API_KEY = 'top10-client-sec-2026';
  const VOTE_CACHE_TTL = 60 * 1000; // 60 seconds

  function getCachedVotes(category) {
    try {
      const raw = sessionStorage.getItem('votes_cache_' + category);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.ts < VOTE_CACHE_TTL) {
        return parsed.votes;
      }
    } catch (e) {}
    return null;
  }

  function setCachedVotes(category, votes) {
    try {
      sessionStorage.setItem('votes_cache_' + category, JSON.stringify({
        votes,
        ts: Date.now()
      }));
    } catch (e) {}
  }

  // 1. Community Voting Engine (with smart zero-state, multi-button sync & +1 burst)
  function syncVoteButtonVisual(btn, count, isVoted) {
    const liked = Boolean(isVoted);
    const safeCount = Math.max(0, parseInt(count, 10) || 0);
    const countEl = btn.querySelector('.vote-count');
    if (countEl) {
      countEl.textContent = safeCount;
      countEl.dataset.zero = safeCount === 0 ? 'true' : 'false';
    }
    btn.classList.toggle('voted', liked);
    btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    const txt = btn.querySelector('.vote-text');
    if (txt) {
      const defaultLbl = txt.dataset.defaultLabel || t('like');
      txt.textContent = liked ? t('liked') : defaultLbl;
    }
    const icon = btn.querySelector('.vote-heart');
    if (icon) {
      icon.className = (liked ? 'fa-solid' : 'fa-regular') + ' fa-heart vote-heart';
    }
    // Sync caption label on Left Vertical Social Rail
    const railItem = btn.closest('.social-rail-item');
    if (railItem) {
      railItem.classList.toggle('is-liked', liked);
      const railLabel = railItem.querySelector('.social-rail-label');
      if (railLabel) railLabel.textContent = liked ? t('liked') : t('like');
    }
  }

  function spawnHeartBurst(btn) {
    const plus = document.createElement('span');
    plus.className = 'vote-plus-one';
    plus.textContent = '+1';
    btn.appendChild(plus);
    setTimeout(() => plus.remove(), 750);
  }

  function syncAllMatchingVoteButtons(cat, item, count, isVoted) {
    document.querySelectorAll('.vote-btn').forEach(b => {
      if (b.dataset.category === cat && b.dataset.item === item) {
        syncVoteButtonVisual(b, count, isVoted);
      }
    });
  }

  function applyVotesToButtons(cat, votes) {
    const voteButtons = document.querySelectorAll('.vote-btn');
    voteButtons.forEach(btn => {
      if (btn.dataset.category === cat) {
        const count = votes[btn.dataset.item] || 0;
        const isVoted = Boolean(localStorage.getItem('voted_' + cat + '_' + btn.dataset.item));
        syncVoteButtonVisual(btn, count, isVoted);
      }
    });
    if (typeof window.refreshActiveSort === 'function') {
      window.refreshActiveSort();
    }
  }

  function initVoting() {
    const voteButtons = document.querySelectorAll('.vote-btn');
    if (!voteButtons.length) return;

    // Collect all unique categories on page & apply initial zero-state / saved state
    const categories = new Set();
    voteButtons.forEach(btn => {
      const cat = btn.dataset.category;
      const item = btn.dataset.item;
      if (cat) categories.add(cat);
      const countEl = btn.querySelector('.vote-count');
      const curCount = countEl ? (parseInt(countEl.textContent, 10) || 0) : 0;
      const isVoted = Boolean(cat && item && localStorage.getItem('voted_' + cat + '_' + item));
      syncVoteButtonVisual(btn, curCount, isVoted);
    });

    // Fetch live votes for each category with cache-first + in-flight deduplication
    if (!window.__inFlightVoteFetches) window.__inFlightVoteFetches = new Map();
    categories.forEach(cat => {
      const cached = getCachedVotes(cat);
      if (cached) {
        applyVotesToButtons(cat, cached);
        return;
      }
      if (!window.__inFlightVoteFetches.has(cat)) {
        const p = fetch(`${API_BASE}/api/votes?category=${encodeURIComponent(cat)}`)
          .then(res => res.json())
          .then(data => {
            if (data && data.votes) {
              setCachedVotes(cat, data.votes);
              return data.votes;
            }
            return null;
          })
          .catch(() => null)
          .finally(() => {
            window.__inFlightVoteFetches.delete(cat);
          });
        window.__inFlightVoteFetches.set(cat, p);
      }
      window.__inFlightVoteFetches.get(cat).then(votes => {
        if (votes) applyVotesToButtons(cat, votes);
      });
    });
  }

  // Expose globally so dynamic layouts (like showcase.njk) can trigger vote sync
  window.initVoting = initVoting;

  // Handle vote click (event delegation ALWAYS active globally on document)
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('.vote-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();

    const cat = btn.dataset.category;
    const item = btn.dataset.item;
    if (!cat || !item) return;

    // Provide visual feedback if user already voted
    if (localStorage.getItem('voted_' + cat + '_' + item)) {
      btn.classList.add('voted');
      const icon = btn.querySelector('.vote-heart');
      if (icon) {
        icon.style.animation = 'none';
        void icon.offsetWidth; // trigger reflow
        icon.style.animation = 'heartPop 0.4s ease-out';
      }
      return;
    }

    // Optimistic UI update synced across ALL matching buttons on page
    const countEl = btn.querySelector('.vote-count');
    const current = parseInt(countEl ? countEl.textContent : '0', 10) || 0;
    const newCount = current + 1;
    localStorage.setItem('voted_' + cat + '_' + item, '1');
    syncAllMatchingVoteButtons(cat, item, newCount, true);
    spawnHeartBurst(btn);
    if (cat === 'articles' && typeof showToast === 'function') {
      showToast(t('likedToast'));
    }
    if (typeof gtag === 'function') {
      gtag('event', 'vote_cast', { 'category': cat, 'item_id': item });
    }

    // Update local cache immediately
    const cachedVotes = getCachedVotes(cat) || {};
    cachedVotes[item] = newCount;
    setCachedVotes(cat, cachedVotes);

    // Send to Cloudflare Worker
    fetch(`${API_BASE}/api/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client-Key': API_KEY
      },
      body: JSON.stringify({ category: cat, item_id: item })
    })
    .then(res => res.json())
    .then(resData => {
      if (resData && typeof resData.votes === 'number') {
        syncAllMatchingVoteButtons(cat, item, resData.votes, true);
        cachedVotes[item] = resData.votes;
        setCachedVotes(cat, cachedVotes);
      }
    })
    .catch(() => {});
  });

  // 2. Newsletter Subscription Engine
  function initNewsletter() {
    document.addEventListener('submit', function(e) {
      const form = e.target.closest('.newsletter-form');
      if (!form) return;
      e.preventDefault();

      const input = form.querySelector('.newsletter-input');
      const btn = form.querySelector('.newsletter-submit-btn');
      const feedback = form.querySelector('.newsletter-feedback');
      if (!input || !btn) return;

      const email = input.value.trim();
      if (!email || !email.includes('@')) return;

      const originalBtnHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

      fetch(`${API_BASE}/api/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Key': API_KEY
        },
        body: JSON.stringify({ email })
      })
      .then(res => res.json())
      .then(data => {
        btn.disabled = false;
        btn.innerHTML = originalBtnHtml;
        if (feedback) {
          feedback.style.display = 'flex';
          if (data.success) {
            feedback.className = 'newsletter-feedback success';
            feedback.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + (data.message || 'Subscribed successfully!');
            input.value = '';
            if (typeof gtag === 'function') {
              gtag('event', 'newsletter_subscribe', { 'status': 'success' });
            }
          } else {
            feedback.className = 'newsletter-feedback error';
            feedback.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> ' + (data.error || 'Failed to subscribe.');
            if (typeof gtag === 'function') {
              gtag('event', 'newsletter_subscribe', { 'status': 'error' });
            }
          }
        }
      })
      .catch(() => {
        btn.disabled = false;
        btn.innerHTML = originalBtnHtml;
        if (feedback) {
          feedback.style.display = 'flex';
          feedback.className = 'newsletter-feedback error';
          feedback.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Connection error. Please try again.';
        }
        if (typeof gtag === 'function') {
          gtag('event', 'newsletter_subscribe', { 'status': 'network_error' });
        }
      });
    });
  }

  // 3. Instant Page Prefetcher (Speculative & Hover Prefetching)
  function initInstantPrefetch() {
    // Respect user's data-saver preference or ultra-slow connections
    if (navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType))) {
      return;
    }

    const prefetchedUrls = new Set();

    function prefetchUrl(url) {
      if (!url) return;
      try {
        const parsed = new URL(url, window.location.href);
        // Only prefetch internal links on the same origin
        if (parsed.origin !== window.location.origin) return;
        // Don't prefetch current page or anchor jumps
        if (parsed.pathname === window.location.pathname) return;
        // Ignore static assets or file downloads
        if (parsed.pathname.match(/\.(png|jpg|jpeg|webp|svg|css|js|xml|txt|json|pdf)$/i)) return;
        if (prefetchedUrls.has(parsed.href)) return;

        prefetchedUrls.add(parsed.href);

        // Native Speculation Rules API (Chrome / Edge / Chromium)
        if (HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
          const specScript = document.createElement('script');
          specScript.type = 'speculationrules';
          specScript.textContent = JSON.stringify({
            prefetch: [{ source: 'list', urls: [parsed.href] }]
          });
          document.head.appendChild(specScript);
          return;
        }

        // Standard prefetch fallback
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.href = parsed.href;
        document.head.appendChild(link);
      } catch (e) {}
    }

    // Prefetch on hover with a 65ms intent debounce to avoid accidental quick swipes
    let hoverTimer = null;
    document.addEventListener('pointerover', function(e) {
      const anchor = e.target.closest('a[href]');
      if (!anchor || !anchor.href) return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        prefetchUrl(anchor.href);
      }, 65);
    }, { passive: true });

    document.addEventListener('pointerout', function() {
      clearTimeout(hoverTimer);
    }, { passive: true });

    // Touchstart prefetch on mobile (immediate intent)
    document.addEventListener('touchstart', function(e) {
      const anchor = e.target.closest('a[href]');
      if (anchor && anchor.href) {
        prefetchUrl(anchor.href);
      }
    }, { passive: true });
  }

  // 4. Service Worker Registration
  function initServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' })
          .catch(() => {});
      });
    }
  }

  // 5. Batch 2 Engagement Suite: Toast, Reading Progress, Article Tools, Related Rankings, Global Search, Lightbox Arrows
  function getLocalePrefix() {
    const m = window.location.pathname.match(/^\/(ar|de|es|fr|hi|it|ja|ko|pt)(?:\/|$)/);
    return m ? '/' + m[1] : '';
  }

  function slugify(str) {
    return String(str || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'item';
  }

  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById('top10Toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'top10Toast';
      toast.className = 'top10-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + escapeHtml(message);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function copyOrShare(url, title, source) {
    if (navigator.share && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      navigator.share({ title: title || document.title, url }).catch(() => {});
      if (typeof gtag === 'function') gtag('event', 'share_click', { 'method': 'native', 'source': source });
      return;
    }
    const done = () => {
      showToast('Link copied!');
      if (typeof gtag === 'function') gtag('event', 'share_click', { 'method': 'copy', 'source': source });
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => fallbackCopy(url, done));
    } else {
      fallbackCopy(url, done);
    }
  }

  function fallbackCopy(text, cb) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      if (cb) cb();
    } catch (e) {}
  }

  function initReadingProgress() {
    const hasLongContent = document.querySelector('.rank-list, .showcase-feed');
    if (!hasLongContent || document.getElementById('readingProgressBar')) return;
    const bar = document.createElement('div');
    bar.id = 'readingProgressBar';
    bar.className = 'reading-progress-bar';
    document.body.appendChild(bar);

    let ticking = false;
    function updateBar() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      bar.style.width = pct + '%';
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateBar);
        ticking = true;
      }
    }, { passive: true });
    updateBar();
  }

  function initArticleEnhancements() {
    const articleSlug = getArticleSlug(window.location.pathname);
    const rankList = document.querySelector('.rank-list');
    const showcaseCards = document.querySelectorAll('.showcase-card');
    const isRankingArticle = Boolean(rankList || showcaseCards.length);
    if (!isRankingArticle) return;

    const hero = document.querySelector('.article-hero');
    if (hero && !hero.querySelector('.author-trust-bar')) {
      const trustBar = document.createElement('div');
      trustBar.className = 'author-trust-bar';
      // Only pages with real dates (English articles) carry this tag
      const updatedTag = document.querySelector('meta[property="article:modified_time"]');
      const updatedLabel = updatedTag && new Date(updatedTag.content + 'T00:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      trustBar.innerHTML = `
        <span><i class="fa-solid fa-pen-nib"></i> By <a href="/about.html">Naresh Pawar</a></span>
        <span class="trust-dot">&middot;</span>
        <span><i class="fa-solid fa-circle-check"></i> Fact-checked Specs</span>
        <span class="trust-dot">&middot;</span>
        <span><i class="fa-solid fa-scale-balanced"></i> <a href="/disclaimer.html">Editorial Standards</a></span>
        ${updatedLabel ? `<span class="trust-dot">&middot;</span>
        <span><i class="fa-regular fa-calendar"></i> Updated ${escapeHtml(updatedLabel)}</span>` : ''}
      `;
      hero.appendChild(trustBar);
    }
    if (hero && !hero.querySelector('.article-share-bar')) {
      const shareBar = document.createElement('div');
      shareBar.className = 'article-share-bar';
      const firstTarget = rankList ? '#rank-1' : (showcaseCards[0] && showcaseCards[0].id ? '#' + showcaseCards[0].id : '#');
      shareBar.innerHTML = `
        ${articleSlug ? `
        <button type="button" class="vote-btn hero-like-btn" data-category="articles" data-item="${escapeHtml(articleSlug)}" aria-label="${escapeHtml(t('likeList'))}">
          <i class="fa-regular fa-heart vote-heart"></i>
          <span class="vote-text" data-default-label="${escapeHtml(t('likeList'))}">${escapeHtml(t('likeList'))}</span>
          <span class="vote-count" data-zero="true">0</span>
        </button>` : ''}
        <button type="button" class="share-pill-btn" data-action="share-article">
          <i class="fa-solid fa-share-nodes"></i> <span>${escapeHtml(t('share'))}</span>
        </button>
        <button type="button" class="share-pill-btn" data-action="copy-article">
          <i class="fa-solid fa-link"></i> <span>${escapeHtml(t('copyLink'))}</span>
        </button>
        <a href="${firstTarget}" class="share-pill-btn jump-pill-btn" data-action="jump-first">
          <i class="fa-solid fa-arrow-down"></i> <span>Start at #1</span>
        </a>
      `;
      hero.appendChild(shareBar);

      shareBar.addEventListener('click', (e) => {
        const shareBtn = e.target.closest('[data-action="share-article"]');
        const copyBtn = e.target.closest('[data-action="copy-article"]');
        const jumpBtn = e.target.closest('[data-action="jump-first"]');
        if (shareBtn) {
          copyOrShare(window.location.href.split('#')[0], document.title, 'article_hero_share');
        } else if (copyBtn) {
          const url = window.location.href.split('#')[0];
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => showToast('Link copied!')).catch(() => fallbackCopy(url, () => showToast('Link copied!')));
          } else {
            fallbackCopy(url, () => showToast('Link copied!'));
          }
          if (typeof gtag === 'function') gtag('event', 'share_click', { 'method': 'copy_explicit', 'source': 'article_hero' });
        } else if (jumpBtn) {
          const first = document.querySelector('.rank-list > li, .showcase-card');
          if (first) {
            e.preventDefault();
            first.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    }

    // Option B — Fixed Left Vertical Social Rail (desktop) / Bottom Pill Bar (mobile)
    if (articleSlug && !document.getElementById('articleSocialRail')) {
      const rail = document.createElement('aside');
      rail.id = 'articleSocialRail';
      rail.className = 'article-social-rail';
      rail.setAttribute('aria-label', 'Article actions');
      rail.innerHTML = `
        <div class="social-rail-item">
          <button type="button" class="vote-btn rail-like-btn" data-category="articles" data-item="${escapeHtml(articleSlug)}" aria-label="${escapeHtml(t('likeList'))}">
            <i class="fa-regular fa-heart vote-heart"></i>
            <span class="vote-text">${escapeHtml(t('like'))}</span>
            <span class="vote-count" data-zero="true">0</span>
          </button>
          <span class="social-rail-label">${escapeHtml(t('like'))}</span>
        </div>
        <div class="social-rail-item">
          <button type="button" class="rail-action-btn" data-rail-action="share" aria-label="${escapeHtml(t('share'))}">
            <i class="fa-solid fa-share-nodes"></i>
            <span class="rail-btn-text">${escapeHtml(t('share'))}</span>
          </button>
          <span class="social-rail-label">${escapeHtml(t('share'))}</span>
        </div>
        <div class="social-rail-item">
          <button type="button" class="rail-action-btn" data-rail-action="top" aria-label="${escapeHtml(t('top'))}">
            <i class="fa-solid fa-arrow-up"></i>
            <span class="rail-btn-text">${escapeHtml(t('top'))}</span>
          </button>
          <span class="social-rail-label">${escapeHtml(t('top'))}</span>
        </div>
      `;
      document.body.appendChild(rail);
      document.body.classList.add('has-social-rail');

      rail.addEventListener('click', (e) => {
        if (e.target.closest('[data-rail-action="share"]')) {
          copyOrShare(window.location.href.split('#')[0], document.title, 'social_rail');
        } else if (e.target.closest('[data-rail-action="top"]')) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    // End-of-Article Like & Share prompt card right before Related Rankings
    if (articleSlug && !document.querySelector('.end-like-card')) {
      const endCard = document.createElement('section');
      endCard.className = 'end-like-card';
      endCard.setAttribute('aria-label', t('enjoyedList'));
      endCard.innerHTML = `
        <h3>${escapeHtml(t('enjoyedList'))}</h3>
        <div class="end-like-actions">
          <button type="button" class="vote-btn hero-like-btn" data-category="articles" data-item="${escapeHtml(articleSlug)}" aria-label="${escapeHtml(t('likeList'))}">
            <i class="fa-regular fa-heart vote-heart"></i>
            <span class="vote-text" data-default-label="${escapeHtml(t('likeList'))}">${escapeHtml(t('likeList'))}</span>
            <span class="vote-count" data-zero="true">0</span>
          </button>
          <button type="button" class="share-pill-btn" data-action="end-copy">
            <i class="fa-solid fa-link"></i> <span>${escapeHtml(t('copyLink'))}</span>
          </button>
        </div>
      `;
      const contentEl = document.querySelector('.page-wrap .content');
      if (contentEl) {
        contentEl.appendChild(endCard);
        endCard.addEventListener('click', (e) => {
          if (e.target.closest('[data-action="end-copy"]')) {
            copyOrShare(window.location.href.split('#')[0], document.title, 'end_like_card');
          }
        });
      }
    }

    // Standard article .rank-list enhancements: sticky #1-#10 jump bar, per-item Like & Share
    if (rankList) {
      const items = Array.from(rankList.querySelectorAll(':scope > li'));
      if (items.length) {
        const jumpBar = document.createElement('nav');
        jumpBar.className = 'rank-jump-bar';
        jumpBar.setAttribute('aria-label', 'Jump to ranked item');
        const pillMap = [];

        items.forEach((li, idx) => {
          const rankNum = idx + 1;
          li.id = 'rank-' + rankNum;
          const heading = li.querySelector('h2, h3');
          const itemTitle = heading ? heading.textContent.trim() : ('Item #' + rankNum);
          const itemSlug = slugify(itemTitle);

          const pill = document.createElement('a');
          pill.className = 'rank-jump-pill' + (rankNum === 1 ? ' active' : '');
          pill.href = '#rank-' + rankNum;
          pill.textContent = '#' + rankNum;
          pill.title = '#' + rankNum + ' ' + itemTitle;
          pill.setAttribute('aria-label', 'Jump to rank ' + rankNum + ': ' + itemTitle);
          pill.addEventListener('click', (e) => {
            e.preventDefault();
            li.scrollIntoView({ behavior: 'smooth', block: 'start' });
            if (typeof gtag === 'function') {
              gtag('event', 'rank_jump_click', { 'article': articleSlug, 'rank_position': rankNum });
            }
          });
          jumpBar.appendChild(pill);
          pillMap.push({ li, pill, rankNum });

          if (!li.querySelector('.item-action-row')) {
            const actionRow = document.createElement('div');
            actionRow.className = 'item-action-row';
            actionRow.innerHTML = `
              <button type="button" class="vote-btn item-vote-btn" data-category="${escapeHtml(articleSlug || 'articles')}" data-item="${escapeHtml(itemSlug)}" aria-label="${escapeHtml(t('like'))} #${rankNum} ${escapeHtml(itemTitle)}">
                <i class="fa-regular fa-heart vote-heart"></i>
                <span class="vote-text" data-default-label="${escapeHtml(t('like'))} #${rankNum}">${escapeHtml(t('like'))} #${rankNum}</span>
                <span class="vote-count" data-zero="true">0</span>
              </button>
              <button type="button" class="item-share-btn" data-rank-id="rank-${rankNum}" data-item-title="${escapeHtml(itemTitle)}" aria-label="Copy link to #${rankNum}">
                <i class="fa-solid fa-link"></i>
                <span>Link</span>
              </button>
            `;
            li.appendChild(actionRow);
          }
        });

        rankList.parentNode.insertBefore(jumpBar, rankList);

        if ('IntersectionObserver' in window) {
          const rankObs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                const match = pillMap.find(p => p.li === entry.target);
                if (match) {
                  pillMap.forEach(p => p.pill.classList.toggle('active', p === match));
                  if (match.pill.scrollIntoView) {
                    const barRect = jumpBar.getBoundingClientRect();
                    const pillRect = match.pill.getBoundingClientRect();
                    if (pillRect.left < barRect.left || pillRect.right > barRect.right) {
                      jumpBar.scrollTo({ left: match.pill.offsetLeft - jumpBar.clientWidth / 2 + match.pill.clientWidth / 2, behavior: 'smooth' });
                    }
                  }
                }
              }
            });
          }, { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 });
          items.forEach(li => rankObs.observe(li));
        }
      }
    }

    // Showcase cards: add compact copy-link button next to vote button
    if (showcaseCards.length) {
      showcaseCards.forEach((card, idx) => {
        const cardTop = card.querySelector('.card-top');
        if (cardTop && !cardTop.querySelector('.item-share-btn')) {
          const h2 = card.querySelector('h2');
          const title = h2 ? h2.textContent.trim() : ('Item #' + (idx + 1));
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'item-share-btn showcase-share-btn';
          btn.dataset.rankId = card.id || '';
          btn.dataset.itemTitle = title;
          btn.setAttribute('aria-label', 'Copy link to ' + title);
          btn.innerHTML = '<i class="fa-solid fa-link"></i>';
          cardTop.appendChild(btn);
        }
      });
    }

    // Delegated handler for per-item share/copy buttons
    document.addEventListener('click', (e) => {
      const shareBtn = e.target.closest('.item-share-btn');
      if (!shareBtn) return;
      e.preventDefault();
      e.stopPropagation();
      const card = shareBtn.closest('.showcase-card');
      const rankId = shareBtn.dataset.rankId || (card ? card.id : '');
      const url = window.location.href.split('#')[0] + (rankId ? '#' + rankId : '');
      copyOrShare(url, shareBtn.dataset.itemTitle || document.title, 'item_link');
    });

    // Track clicks on the related lists rendered by src/_includes/related.njk
    const relatedSection = document.querySelector('.related-rankings-section');
    if (relatedSection) {
      relatedSection.addEventListener('click', (e) => {
        const card = e.target.closest('.related-card');
        if (card && typeof gtag === 'function') {
          gtag('event', 'related_card_click', {
            'from_article': articleSlug,
            'to_article': card.dataset.relatedSlug || ''
          });
        }
      });
    }
  }

  function buildSearchItems() {
    const prefix = getLocalePrefix();
    const items = [];
    if (typeof cars !== 'undefined' && Array.isArray(cars)) {
      cars.forEach(c => {
        items.push({
          type: 'car',
          rank: c.rank,
          title: '#' + c.rank + ' ' + c.name,
          sub: c.maker + ' · ' + c.hp,
          badge: 'Best Cars',
          icon: 'fa-car',
          href: '#car-' + c.rank,
          searchText: (c.name + ' ' + c.maker + ' ' + c.engine + ' hypercar car').toLowerCase()
        });
      });
    }
    if (typeof articleMetadata === 'object') {
      Object.keys(articleMetadata).forEach(slug => {
        const m = articleMetadata[slug];
        if (m.englishOnly && prefix) return;
        items.push({
          type: 'article',
          title: m.title,
          sub: m.badge + ' · 10 Ranked',
          badge: m.badge,
          icon: m.icon,
          img: m.img,
          href: prefix + '/articles/' + slug + '.html',
          searchText: (m.title + ' ' + m.badge + ' ' + m.categoryKey + ' ' + slug.replace(/-/g, ' ')).toLowerCase()
        });
      });
    }
    return items;
  }

  function renderSearchResults(containerEl, query, items) {
    const q = (query || '').trim().toLowerCase();
    const matches = q
      ? items.filter(it => it.searchText.includes(q))
      : items.filter(it => it.type === 'article').slice(0, 6);

    if (!matches.length) {
      containerEl.innerHTML = '<div class="search-empty"><i class="fa-solid fa-magnifying-glass"></i> No rankings found for "<strong>' + escapeHtml(query) + '</strong>"</div>';
      return [];
    }

    containerEl.innerHTML = matches.slice(0, 8).map((it, idx) => `
      <a href="${escapeHtml(it.href)}" class="search-result-item${idx === 0 ? ' active' : ''}" data-result-type="${it.type}" data-result-rank="${it.rank || ''}">
        ${it.img
          ? `<img src="${it.img}" alt="" class="search-result-thumb" loading="lazy" onerror="this.onerror=null;this.src='/covers/default-thumb.svg';">`
          : `<span class="search-result-icon"><i class="fa-solid ${it.icon}"></i></span>`}
        <div class="search-result-info">
          <div class="search-result-title">${escapeHtml(it.title)}</div>
          <div class="search-result-sub">${escapeHtml(it.sub)}</div>
        </div>
        <i class="fa-solid fa-arrow-right search-result-arrow"></i>
      </a>
    `).join('');
    return matches.slice(0, 8);
  }

  function initGlobalSearch() {
    const allItems = buildSearchItems();
    const navRight = document.querySelector('.nav .nav-right');
    const inlineForm = document.getElementById('siteSearchForm');
    const inlineInput = document.getElementById('searchInput');

    // Quick Search Modal (used on article/showcase/static pages & via '/' shortcut)
    let modal = null;
    let modalInput = null;
    let modalResults = null;

    function ensureQuickModal() {
      if (modal) return modal;
      modal = document.createElement('div');
      modal.id = 'quickSearchModal';
      modal.className = 'quick-search-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'Search Top 10 rankings');
      modal.innerHTML = `
        <div class="quick-search-dialog">
          <div class="quick-search-header">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="text" id="quickSearchInput" placeholder="Search Top 10 lists, cars, tech, movies..." autocomplete="off" aria-label="Search rankings">
            <button type="button" id="quickSearchClose" aria-label="Close search"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="quick-search-hint">Popular rankings &middot; Use ↑↓ and Enter &middot; Esc to close</div>
          <div class="quick-search-results" id="quickSearchResults"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modalInput = modal.querySelector('#quickSearchInput');
      modalResults = modal.querySelector('#quickSearchResults');

      let searchTrackTimer = null;
      modalInput.addEventListener('input', () => {
        const q = modalInput.value;
        renderSearchResults(modalResults, q, allItems);
        clearTimeout(searchTrackTimer);
        if (q.trim().length >= 2 && typeof gtag === 'function') {
          searchTrackTimer = setTimeout(() => {
            gtag('event', 'instant_search_query', { 'search_term': q.trim(), 'source': 'modal' });
          }, 800);
        }
      });

      modalInput.addEventListener('keydown', (e) => handleSearchKeyNav(e, modalResults, closeQuickModal));

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('#quickSearchClose')) {
          closeQuickModal();
          return;
        }
        const item = e.target.closest('.search-result-item');
        if (item) {
          handleResultSelect(item, closeQuickModal);
        }
      });
      return modal;
    }

    function openQuickModal() {
      ensureQuickModal();
      renderSearchResults(modalResults, modalInput.value, allItems);
      modal.classList.add('open');
      setTimeout(() => modalInput.focus(), 40);
    }

    function closeQuickModal() {
      if (modal) modal.classList.remove('open');
    }

    function handleResultSelect(itemEl, closeFn) {
      if (itemEl.dataset.resultType === 'car' && itemEl.dataset.resultRank) {
        const sec = document.getElementById('car-' + itemEl.dataset.resultRank);
        if (sec) {
          sec.style.display = '';
          sec.scrollIntoView({ behavior: 'smooth' });
        }
        if (closeFn) closeFn();
      }
    }

    function handleSearchKeyNav(e, resultsEl, closeFn) {
      const links = Array.from(resultsEl.querySelectorAll('.search-result-item'));
      if (!links.length) return;
      const activeIdx = links.findIndex(el => el.classList.contains('active'));
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = activeIdx < links.length - 1 ? activeIdx + 1 : 0;
        links.forEach((el, i) => el.classList.toggle('active', i === next));
        links[next].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = activeIdx > 0 ? activeIdx - 1 : links.length - 1;
        links.forEach((el, i) => el.classList.toggle('active', i === prev));
        links[prev].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        const target = links[activeIdx >= 0 ? activeIdx : 0];
        if (target) {
          e.preventDefault();
          if (target.dataset.resultType === 'car') {
            handleResultSelect(target, closeFn);
          } else {
            window.location.href = target.href;
          }
        }
      }
    }

    // Add live dropdown under homepage inline search input
    if (inlineForm && inlineInput) {
      const dropdown = document.createElement('div');
      dropdown.id = 'searchDropdown';
      dropdown.className = 'search-dropdown';
      inlineForm.appendChild(dropdown);

      function updateInlineDropdown() {
        const q = inlineInput.value;
        if (!q.trim()) {
          dropdown.classList.remove('open');
          return;
        }
        renderSearchResults(dropdown, q, allItems);
        dropdown.classList.add('open');
      }

      inlineInput.addEventListener('input', updateInlineDropdown);
      inlineInput.addEventListener('focus', () => {
        if (inlineInput.value.trim()) updateInlineDropdown();
      });
      inlineInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          dropdown.classList.remove('open');
          inlineInput.blur();
          return;
        }
        handleSearchKeyNav(e, dropdown, () => dropdown.classList.remove('open'));
      });
      dropdown.addEventListener('click', (e) => {
        const item = e.target.closest('.search-result-item');
        if (item && item.dataset.resultType === 'car') {
          e.preventDefault();
          handleResultSelect(item, () => dropdown.classList.remove('open'));
        }
      });
      document.addEventListener('click', (e) => {
        if (!inlineForm.contains(e.target)) dropdown.classList.remove('open');
      });
    } else if (navRight && !document.getElementById('navSearchTrigger')) {
      // Inject compact search trigger button on article/showcase/static pages
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = 'navSearchTrigger';
      trigger.className = 'nav-search-trigger';
      trigger.setAttribute('aria-label', 'Search Top 10 rankings (/)');
      trigger.title = 'Search rankings (/)';
      trigger.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i>';
      trigger.addEventListener('click', openQuickModal);
      navRight.insertBefore(trigger, navRight.firstChild);
    }

    // Global '/' shortcut to open/focus search, and Escape to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
        closeQuickModal();
        return;
      }
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
      if (document.body.classList.contains('mobile-menu-open')) return;
      e.preventDefault();
      if (inlineInput && window.innerWidth > 768) {
        inlineInput.focus();
      } else {
        openQuickModal();
      }
    });
  }

  function initLightboxNav() {
    const lightbox = document.getElementById('imageLightbox');
    if (!lightbox || lightbox.querySelector('#lightboxPrev')) return;
    const lightboxImg = lightbox.querySelector('.lightbox-img');
    if (!lightboxImg) return;

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.id = 'lightboxPrev';
    prevBtn.className = 'lightbox-nav prev';
    prevBtn.setAttribute('aria-label', 'Previous image');
    prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.id = 'lightboxNext';
    nextBtn.className = 'lightbox-nav next';
    nextBtn.setAttribute('aria-label', 'Next image');
    nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';

    const counter = document.createElement('div');
    counter.id = 'lightboxCounter';
    counter.className = 'lightbox-counter';

    lightbox.appendChild(prevBtn);
    lightbox.appendChild(nextBtn);
    lightbox.appendChild(counter);

    let activeImages = [];
    let activeIdx = 0;

    function syncActiveSet() {
      const currentSrc = lightboxImg.currentSrc || lightboxImg.src;
      const galleries = Array.from(document.querySelectorAll('.bento-gallery'));
      for (const g of galleries) {
        const imgs = Array.from(g.querySelectorAll('img'));
        const idx = imgs.findIndex(im => im.src === currentSrc || im.currentSrc === currentSrc);
        if (idx >= 0) {
          activeImages = imgs;
          activeIdx = idx;
          counter.textContent = (activeIdx + 1) + ' / ' + activeImages.length;
          return;
        }
      }
    }

    function step(dir) {
      if (!activeImages.length) syncActiveSet();
      if (!activeImages.length) return;
      activeIdx = (activeIdx + dir + activeImages.length) % activeImages.length;
      const target = activeImages[activeIdx];
      lightboxImg.src = target.src;
      lightboxImg.alt = target.alt;
      counter.textContent = (activeIdx + 1) + ' / ' + activeImages.length;
    }

    document.addEventListener('click', (e) => {
      if (e.target.closest('.bento-item.hero img')) {
        setTimeout(syncActiveSet, 20);
      }
    });
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); step(1); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
  }

  // 6. Batch 3 Differentiators: Side-by-Side Compare Modal & Editorial vs Community Sort Toggle
  function parseMetricNumber(raw) {
    if (!raw) return null;
    const s = String(raw).replace(/,/g, '');
    const dollarMatch = s.match(/^\$\s*([\d.]+)\s*([MK]?)/i);
    if (dollarMatch) {
      const n = parseFloat(dollarMatch[1]);
      const mult = dollarMatch[2].toUpperCase() === 'M' ? 1e6 : dollarMatch[2].toUpperCase() === 'K' ? 1e3 : 1;
      return isNaN(n) ? null : n * mult;
    }
    const numMatch = s.match(/([\d.]+)/);
    return numMatch ? parseFloat(numMatch[1]) : null;
  }

  function metricDirection(label) {
    const l = (label || '').toLowerCase();
    if (l.includes('0-60') || l.includes('0-100') || l.includes('0-124') || l.includes('0-200') ||
        l.includes('quarter') || l.includes('weight') || l.includes('gewicht') || l.includes('poids') ||
        l.includes('peso') || l.includes('price') || l.includes('prix') || l.includes('preis') ||
        l.includes('precio') || l.includes('prezzo')) {
      return 'lower';
    }
    if (l.includes('horse') || l.includes('power') || l.includes('leistung') || l.includes('puissance') ||
        l.includes('potencia') || l.includes('potenza') || l.includes('speed') || l.includes('vmax') ||
        l.includes('vitesse') || l.includes('velocidad') || l.includes('velocità') ||
        l.includes('torque') || l.includes('range') || l.includes('reichweite') || l.includes('rayon') ||
        l.includes('alcance') || l.includes('autonomia') || l.includes('length') || l.includes('länge') ||
        l.includes('longueur') || l.includes('eslora') || l.includes('lunghezza') || l.includes('guests') ||
        l.includes('battery') || l.includes('range') || l.includes('passengers') || l.includes('seats')) {
      return 'higher';
    }
    return null;
  }

  function buildCompareItems() {
    if (typeof cars !== 'undefined' && Array.isArray(cars) && cars.length) {
      return cars.map(c => {
        const specs = [
          { label: t('estPrice'), display: convertUnit(c.price), raw: c.price }
        ];
        (c.details || []).forEach(d => {
          specs.push({ label: convertLabel(d.label), display: convertUnit(d.val), raw: d.val });
        });
        return {
          name: c.name,
          rank: c.rank,
          img: IMAGEKIT_CDN + '/cars/' + c.folder + '/front.webp' + THUMB_TRANSFORM,
          specs
        };
      });
    }
    const showcaseCards = Array.from(document.querySelectorAll('.showcase-card'));
    if (showcaseCards.length) {
      return showcaseCards.map((card, idx) => {
        const h2 = card.querySelector('h2');
        const heroImg = card.querySelector('.bento-item.hero img, img');
        const specs = Array.from(card.querySelectorAll('.spec-pill')).map(pill => {
          const lbl = pill.querySelector('.label');
          const val = pill.querySelector('.val');
          return {
            label: lbl ? lbl.textContent.trim() : '',
            display: val ? val.textContent.trim() : '',
            raw: val ? val.textContent.trim() : ''
          };
        }).filter(s => s.label && s.display);
        return {
          name: h2 ? h2.textContent.trim() : ('#' + (idx + 1)),
          rank: idx + 1,
          img: heroImg ? (heroImg.getAttribute('src') || heroImg.src) : '/covers/default-thumb.svg',
          specs
        };
      });
    }
    return [];
  }

  function initCompareFeature() {
    const showcaseCards = document.querySelectorAll('.showcase-card');
    if (showcaseCards.length) {
      showcaseCards.forEach((card, idx) => {
        const cardTop = card.querySelector('.card-top');
        if (cardTop && !cardTop.querySelector('.compare-trigger-btn')) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'compare-trigger-btn showcase-compare-btn';
          btn.dataset.compareIdx = String(idx);
          btn.setAttribute('aria-label', t('compare'));
          btn.title = t('compare');
          btn.innerHTML = '<i class="fa-solid fa-code-compare"></i>';
          cardTop.appendChild(btn);
        }
      });
    }

    let modal = null;
    let compareFilterMode = 'all'; // 'all' | 'winners'
    function buildCompareRibbonSvg(theme) {
      if (theme === 'bikes') {
        return `<svg viewBox="0 0 320 90" aria-hidden="true">
          <circle cx="118" cy="60" r="14" fill="#0f172a" stroke="#ef4444" stroke-width="3.5"/>
          <circle cx="222" cy="60" r="14" fill="#0f172a" stroke="#ef4444" stroke-width="3.5"/>
          <path d="M118 60 L150 38 L194 34 L222 60 M150 38 L138 28 L120 34 M194 34 L210 26 L224 44" fill="none" stroke="#fda4af" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      }
      if (theme === 'yachts') {
        return `<svg viewBox="0 0 300 68" aria-hidden="true">
          <path d="M22 46 L252 46 L278 31 L202 31 L188 18 L112 18 L94 31 L36 31 Z" fill="rgba(255,255,255,0.12)" stroke="#7dd3fc" stroke-width="3" stroke-linejoin="round"/>
          <rect x="116" y="10" width="52" height="8" rx="3" fill="rgba(255,255,255,0.18)" stroke="#bae6fd" stroke-width="2"/>
        </svg>`;
      }
      if (theme === 'airplanes') {
        return `<svg viewBox="0 0 120 50" aria-hidden="true">
          <path d="M8 28 L96 22 Q112 21 114 24 Q112 27 96 28 L8 32 Z" fill="#e0e7ff"/>
          <path d="M52 24 L28 6 L40 6 L72 23 Z" fill="#c7d2fe"/>
          <path d="M52 29 L34 44 L44 44 L68 29 Z" fill="#a5b4fc"/>
          <path d="M10 26 L4 14 L14 14 L22 26 Z" fill="#818cf8"/>
        </svg>`;
      }
      return `<svg viewBox="0 0 360 90" aria-hidden="true">
        <path d="M25 60 L58 46 L112 24 L208 22 L278 40 L330 48 L335 60 L292 60 A18 18 0 0 0 256 60 L114 60 A18 18 0 0 0 78 60 Z" fill="none" stroke="#fb923c" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="96" cy="60" r="13" fill="#0f172a" stroke="#fbbf24" stroke-width="3.5"/>
        <circle cx="274" cy="60" r="13" fill="#0f172a" stroke="#fbbf24" stroke-width="3.5"/>
      </svg>`;
    }
    function ensureCompareModal(items) {
      if (modal) return modal;
      const theme = detectCinemaTheme();
      modal = document.createElement('div');
      modal.id = 'compareModal';
      modal.className = 'compare-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', t('compareTitle'));

      const optsHtml = items.map((it, idx) => `<option value="${idx}">#${it.rank} ${escapeHtml(it.name)}</option>`).join('');
      function buildMergedCardDropdownHtml(id, ariaLabel) {
        const listHtml = items.map((it, idx) => `
          <button type="button" class="compare-dd-option" role="option" data-idx="${idx}" aria-selected="false">
            <img src="${it.img}" alt="" class="compare-dd-thumb" loading="lazy" onerror="this.onerror=null;this.src='/covers/default-thumb.svg';">
            <span class="compare-dd-rank">#${it.rank}</span>
            <span class="compare-dd-name">${escapeHtml(it.name)}</span>
            <i class="fa-solid fa-check compare-dd-check" aria-hidden="true"></i>
          </button>`).join('');
        return `
          <div class="compare-dd compare-merged-card" data-select-id="${id}">
            <select id="${id}" class="compare-native-select" aria-hidden="true" tabindex="-1">${optsHtml}</select>
            <button type="button" class="compare-dd-trigger compare-merged-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="${ariaLabel}">
              <div class="compare-merged-media">
                <img src="${items[0].img}" alt="" class="compare-merged-img" onerror="this.onerror=null;this.src='/covers/default-thumb.svg';">
                <span class="compare-merged-rank">#${items[0].rank}</span>
              </div>
              <div class="compare-merged-foot">
                <span class="compare-dd-label">${escapeHtml(items[0].name)}</span>
                <i class="fa-solid fa-chevron-down compare-dd-chevron" aria-hidden="true"></i>
              </div>
            </button>
            <div class="compare-dd-menu" role="listbox">${listHtml}</div>
          </div>`;
      }
      modal.innerHTML = `
        <div class="compare-dialog compare-v2">
          <div class="compare-ribbon theme-${theme}">
            <button type="button" class="sheet-handle compare-ribbon-handle" aria-label="Close"></button>
            <div class="compare-ribbon-left">
              <h3><i class="fa-solid fa-code-compare"></i> <span>${escapeHtml(t('compare'))}</span></h3>
              <span class="compare-score-pill" id="compareScorePill">0 – 0</span>
            </div>
            <div class="compare-ribbon-art" id="compareRibbonArt">${buildCompareRibbonSvg(theme)}</div>
            <button type="button" class="compare-close" id="compareClose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
            <div class="compare-ribbon-bar" aria-hidden="true"></div>
          </div>
          <div class="compare-body">
            <div class="compare-cards-row">
              ${buildMergedCardDropdownHtml('compareSelectA', 'First item')}
              <span class="compare-vs-badge" aria-hidden="true">VS</span>
              ${buildMergedCardDropdownHtml('compareSelectB', 'Second item')}
            </div>
            <div class="compare-meta-bar">
              <span class="compare-lead-text" id="compareLeadText"></span>
              <div class="compare-filter-pills" role="tablist" aria-label="Spec filter">
                <button type="button" class="compare-filter-btn active" data-cfilter="all" role="tab" aria-selected="true">All</button>
                <button type="button" class="compare-filter-btn" data-cfilter="winners" role="tab" aria-selected="false">Winners</button>
              </div>
            </div>
            <div class="compare-table compare-table-v2" id="compareTable"></div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      const selA = modal.querySelector('#compareSelectA');
      const selB = modal.querySelector('#compareSelectB');
      function closeCompare() {
        closeAllDropdowns();
        modal.classList.remove('open');
        document.body.classList.remove('compare-open');
      }

      function closeAllDropdowns() {
        modal.querySelectorAll('.compare-dd.open').forEach(dd => {
          dd.classList.remove('open');
          const tr = dd.querySelector('.compare-dd-trigger');
          if (tr) tr.setAttribute('aria-expanded', 'false');
        });
      }
      function syncDropdownVisual(selectEl, excludeIdx) {
        const dd = selectEl.closest('.compare-dd');
        if (!dd) return;
        const idx = Math.max(0, Math.min(items.length - 1, parseInt(selectEl.value, 10) || 0));
        const it = items[idx];
        const trigger = dd.querySelector('.compare-dd-trigger');
        if (trigger && it) {
          const img = trigger.querySelector('.compare-merged-img');
          const rank = trigger.querySelector('.compare-merged-rank');
          const lbl = trigger.querySelector('.compare-dd-label');
          if (img) { img.src = it.img; img.alt = it.name; }
          if (rank) rank.textContent = '#' + it.rank;
          if (lbl) lbl.textContent = it.name;
        }
        // Hide the item currently selected in the opposite dropdown
        Array.from(selectEl.options).forEach(opt => {
          const isExcluded = parseInt(opt.value, 10) === excludeIdx;
          opt.hidden = isExcluded;
          opt.disabled = isExcluded;
        });
        dd.querySelectorAll('.compare-dd-option').forEach(opt => {
          const optIdx = parseInt(opt.dataset.idx, 10);
          const selected = optIdx === idx;
          const isExcluded = optIdx === excludeIdx;
          opt.classList.toggle('selected', selected);
          opt.setAttribute('aria-selected', selected ? 'true' : 'false');
          opt.hidden = isExcluded;
          opt.style.display = isExcluded ? 'none' : '';
        });
      }
      function ensureDistinctPair(changedSelect) {
        let aIdx = Math.max(0, Math.min(items.length - 1, parseInt(selA.value, 10) || 0));
        let bIdx = Math.max(0, Math.min(items.length - 1, parseInt(selB.value, 10) || 0));
        if (aIdx === bIdx && items.length > 1) {
          if (changedSelect === selA) bIdx = (aIdx + 1) % items.length;
          else aIdx = (bIdx + 1) % items.length;
          selA.value = String(aIdx);
          selB.value = String(bIdx);
        }
        syncDropdownVisual(selA, bIdx);
        syncDropdownVisual(selB, aIdx);
        return [aIdx, bIdx];
      }
      modal.__syncCompareDropdowns = () => {
        ensureDistinctPair(selA);
        closeAllDropdowns();
      };

      modal.querySelectorAll('.compare-dd').forEach(dd => {
        const trigger = dd.querySelector('.compare-dd-trigger');
        const sel = dd.querySelector('select');
        const otherSel = sel === selA ? selB : selA;
        trigger.addEventListener('click', (e) => {
          e.stopPropagation();
          const wasOpen = dd.classList.contains('open');
          closeAllDropdowns();
          if (!wasOpen) {
            dd.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
            const activeOpt = dd.querySelector('.compare-dd-option.selected:not([hidden])');
            if (activeOpt) activeOpt.scrollIntoView({ block: 'nearest' });
          }
        });
        dd.querySelectorAll('.compare-dd-option').forEach(opt => {
          opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const chosen = parseInt(opt.dataset.idx, 10);
            const otherIdx = parseInt(otherSel.value, 10);
            if (chosen === otherIdx) return;
            sel.value = String(chosen);
            const [aIdx, bIdx] = ensureDistinctPair(sel);
            closeAllDropdowns();
            renderCompare(items, aIdx, bIdx);
          });
        });
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const dir = e.key === 'ArrowDown' ? 1 : -1;
            const otherIdx = parseInt(otherSel.value, 10);
            let next = (parseInt(sel.value, 10) || 0);
            for (let step = 0; step < items.length; step++) {
              next = (next + dir + items.length) % items.length;
              if (next !== otherIdx) break;
            }
            sel.value = String(next);
            const [aIdx, bIdx] = ensureDistinctPair(sel);
            renderCompare(items, aIdx, bIdx);
          }
        });
      });

      modal.querySelectorAll('.compare-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          compareFilterMode = btn.dataset.cfilter || 'all';
          modal.querySelectorAll('.compare-filter-btn').forEach(b => {
            const act = b === btn;
            b.classList.toggle('active', act);
            b.setAttribute('aria-selected', act ? 'true' : 'false');
          });
          renderCompare(items, parseInt(selA.value, 10), parseInt(selB.value, 10));
        });
      });

      selA.addEventListener('change', () => {
        const [aIdx, bIdx] = ensureDistinctPair(selA);
        renderCompare(items, aIdx, bIdx);
      });
      selB.addEventListener('change', () => {
        const [aIdx, bIdx] = ensureDistinctPair(selB);
        renderCompare(items, aIdx, bIdx);
      });
      modal.addEventListener('click', (e) => {
        if (!e.target.closest('.compare-dd')) closeAllDropdowns();
        if (e.target === modal || e.target.closest('#compareClose, .sheet-handle')) closeCompare();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
          if (modal.querySelector('.compare-dd.open')) {
            closeAllDropdowns();
            return;
          }
          closeCompare();
        }
      });
      enableSheetDrag(modal, '.compare-dialog', closeCompare, 640);
      return modal;
    }

    function renderCompare(items, idxA, idxB) {
      if (!modal) return;
      const a = items[idxA];
      const b = items[idxB];
      if (!a || !b) return;

      // Restart subtle ribbon art animation
      const ribbonArt = modal.querySelector('#compareRibbonArt');
      if (ribbonArt) {
        ribbonArt.classList.remove('is-animating');
        void ribbonArt.offsetWidth;
        ribbonArt.classList.add('is-animating');
      }

      const labels = [];
      const seen = new Set();
      a.specs.concat(b.specs).forEach(s => {
        if (s.label && !seen.has(s.label)) {
          seen.add(s.label);
          labels.push(s.label);
        }
      });

      let winsA = 0, winsB = 0;
      const rows = labels.map(lbl => {
        const sa = a.specs.find(s => s.label === lbl);
        const sb = b.specs.find(s => s.label === lbl);
        const va = sa ? sa.display : '—';
        const vb = sb ? sb.display : '—';
        let winA = false, winB = false;
        let pctA = 0, pctB = 0;
        const dir = metricDirection(lbl);
        if (dir && sa && sb) {
          const na = parseMetricNumber(sa.raw);
          const nb = parseMetricNumber(sb.raw);
          if (na !== null && nb !== null && na > 0 && nb > 0) {
            if (dir === 'higher') {
              const mx = Math.max(na, nb);
              pctA = Math.round((na / mx) * 100);
              pctB = Math.round((nb / mx) * 100);
              if (na !== nb) { winA = na > nb; winB = nb > na; }
            } else {
              // Lower is better (0-100, price, weight): better value gets full 100% bar
              const mn = Math.min(na, nb);
              pctA = Math.round((mn / na) * 100);
              pctB = Math.round((mn / nb) * 100);
              if (na !== nb) { winA = na < nb; winB = nb < na; }
            }
          }
        }
        if (winA) winsA++;
        if (winB) winsB++;
        return { lbl, va, vb, winA, winB, pctA, pctB };
      });

      const scorePill = modal.querySelector('#compareScorePill');
      if (scorePill) scorePill.textContent = `${winsA} – ${winsB}`;

      const leadEl = modal.querySelector('#compareLeadText');
      if (leadEl) {
        if (winsA > winsB) {
          const shortA = a.name.split(' ')[0];
          leadEl.innerHTML = `${escapeHtml(shortA)} leads <strong>${winsA}–${winsB}</strong>`;
        } else if (winsB > winsA) {
          const shortB = b.name.split(' ')[0];
          leadEl.innerHTML = `${escapeHtml(shortB)} leads <strong>${winsB}–${winsA}</strong>`;
        } else {
          leadEl.innerHTML = `Evenly matched <strong>${winsA}–${winsB}</strong>`;
        }
      }

      const filteredRows = compareFilterMode === 'winners'
        ? rows.filter(r => r.winA || r.winB)
        : rows;

      const table = modal.querySelector('#compareTable');
      table.innerHTML = filteredRows.map(r => `
        <div class="compare-row-v2">
          <div class="compare-row-label">${escapeHtml(r.lbl)}</div>
          <div class="compare-row-vals">
            <div class="compare-val a${r.winA ? ' win' : ''}">
              ${r.winA ? '<span class="compare-win-dot" aria-hidden="true"></span>' : ''}${escapeHtml(r.va)}
            </div>
            <div class="compare-val b${r.winB ? ' win' : ''}">
              ${escapeHtml(r.vb)}${r.winB ? '<span class="compare-win-dot" aria-hidden="true"></span>' : ''}
            </div>
          </div>
          ${(r.pctA || r.pctB) ? `
          <div class="compare-row-bars" aria-hidden="true">
            <div class="compare-bar-track a"><div class="compare-bar-fill a${r.winA ? ' win' : ''}" style="width:${r.pctA}%"></div></div>
            <div class="compare-bar-track b"><div class="compare-bar-fill b${r.winB ? ' win' : ''}" style="width:${r.pctB}%"></div></div>
          </div>` : ''}
        </div>
      `).join('');
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.compare-trigger-btn');
      if (!trigger) return;
      e.preventDefault();
      e.stopPropagation();
      const items = buildCompareItems();
      if (items.length < 2) return;
      const specOverlayEl = document.getElementById('specOverlay');
      if (specOverlayEl && specOverlayEl.classList.contains('open')) {
        specOverlayEl.classList.remove('open');
        document.body.classList.remove('spec-open');
      }
      const idxA = Math.max(0, Math.min(items.length - 1, parseInt(trigger.dataset.compareIdx || '0', 10) || 0));
      const idxB = idxA === 0 ? 1 : 0;
      ensureCompareModal(items);
      modal.querySelector('#compareSelectA').value = String(idxA);
      modal.querySelector('#compareSelectB').value = String(idxB);
      if (typeof modal.__syncCompareDropdowns === 'function') modal.__syncCompareDropdowns();
      renderCompare(items, idxA, idxB);
      modal.querySelector('.compare-body').scrollTop = 0;
      modal.classList.add('open');
      document.body.classList.add('compare-open');
      if (typeof gtag === 'function') {
        gtag('event', 'compare_open', { 'item_a': items[idxA].name, 'item_b': items[idxB].name });
      }
    });
  }

  function initRankingSortToggle() {
    let activeSorter = null;
    window.refreshActiveSort = function() {
      if (typeof activeSorter === 'function') activeSorter();
    };

    function getVotesFromEl(el) {
      const countEl = el.querySelector('.vote-count');
      return countEl ? (parseInt(countEl.textContent, 10) || 0) : 0;
    }

    // A) Homepage .recent-posts card grid sort toggle
    const filterBar = document.getElementById('categoryFilterBar');
    const cardGrid = document.querySelector('.recent-posts .card-grid');
    if (filterBar && cardGrid && !filterBar.querySelector('.sort-toggle')) {
      const cards = Array.from(cardGrid.querySelectorAll('.card'));
      cards.forEach((c, i) => { c.dataset.origOrder = String(i); });

      const toggleWrap = document.createElement('div');
      toggleWrap.className = 'sort-toggle';
      toggleWrap.innerHTML = `
        <button type="button" class="sort-pill active" data-sort="editorial"><i class="fa-solid fa-list-ol"></i> ${escapeHtml(t('editorial'))}</button>
        <button type="button" class="sort-pill" data-sort="votes"><i class="fa-solid fa-fire"></i> ${escapeHtml(t('mostLiked'))}</button>
      `;
      filterBar.appendChild(toggleWrap);

      let mode = 'editorial';
      function applyCardSort() {
        const list = Array.from(cardGrid.querySelectorAll('.card'));
        list.sort((a, b) => {
          if (mode === 'votes') {
            const diff = getVotesFromEl(b) - getVotesFromEl(a);
            if (diff !== 0) return diff;
          }
          return (parseInt(a.dataset.origOrder, 10) || 0) - (parseInt(b.dataset.origOrder, 10) || 0);
        });
        list.forEach(el => cardGrid.appendChild(el));
      }
      activeSorter = applyCardSort;

      toggleWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('.sort-pill');
        if (!btn) return;
        mode = btn.dataset.sort;
        toggleWrap.querySelectorAll('.sort-pill').forEach(p => p.classList.toggle('active', p === btn));
        applyCardSort();
        if (typeof window.replayRecentCardsWave === 'function') {
          const visible = Array.from(cardGrid.querySelectorAll('.card')).filter(c => c.style.display !== 'none' && !c.classList.contains('filtering-out'));
          window.replayRecentCardsWave(visible, 35, 210);
        }
        if (typeof gtag === 'function') gtag('event', 'ranking_sort_toggle', { 'scope': 'homepage_grid', 'mode': mode });
      });
    }

    // B) Showcase (.showcase-feed) or Standard Article (.rank-list) sort toggle
    const feed = document.querySelector('.showcase-feed') || document.querySelector('.rank-list');
    if (feed && !document.querySelector('.rank-sort-bar')) {
      const isShowcase = feed.classList.contains('showcase-feed');
      const items = Array.from(feed.querySelectorAll(isShowcase ? ':scope > .showcase-card' : ':scope > li'));
      if (items.length < 2) return;
      items.forEach((el, i) => { el.dataset.origOrder = String(i); });

      const sortBar = document.createElement('div');
      sortBar.className = 'rank-sort-bar';
      sortBar.innerHTML = `
        <div class="sort-toggle">
          <button type="button" class="sort-pill active" data-sort="editorial"><i class="fa-solid fa-list-ol"></i> ${escapeHtml(t('editorial'))}</button>
          <button type="button" class="sort-pill" data-sort="votes"><i class="fa-solid fa-fire"></i> ${escapeHtml(t('community'))}</button>
        </div>
      `;
      const jumpBar = document.querySelector('.rank-jump-bar');
      const anchor = (!isShowcase && jumpBar) ? jumpBar : feed;
      anchor.parentNode.insertBefore(sortBar, anchor);

      let mode = 'editorial';
      function applyItemSort() {
        const list = Array.from(feed.querySelectorAll(isShowcase ? ':scope > .showcase-card' : ':scope > li'));
        list.sort((a, b) => {
          if (mode === 'votes') {
            const diff = getVotesFromEl(b) - getVotesFromEl(a);
            if (diff !== 0) return diff;
          }
          return (parseInt(a.dataset.origOrder, 10) || 0) - (parseInt(b.dataset.origOrder, 10) || 0);
        });
        list.forEach((el, newIdx) => {
          feed.appendChild(el);
          let badge = el.querySelector('.community-rank-badge');
          if (mode === 'votes') {
            const origRank = (parseInt(el.dataset.origOrder, 10) || 0) + 1;
            if (!badge) {
              badge = document.createElement('span');
              badge.className = 'community-rank-badge';
              const cardTop = el.querySelector('.card-top');
              if (cardTop && cardTop.parentNode === el) {
                el.insertBefore(badge, cardTop);
              } else {
                el.insertBefore(badge, el.firstChild);
              }
            }
            badge.innerHTML = `<i class="fa-solid fa-fire"></i> #${newIdx + 1} · ${escapeHtml(t('origRank'))} #${origRank}`;
          } else if (badge) {
            badge.remove();
          }
        });
      }
      activeSorter = applyItemSort;

      sortBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.sort-pill');
        if (!btn) return;
        mode = btn.dataset.sort;
        sortBar.querySelectorAll('.sort-pill').forEach(p => p.classList.toggle('active', p === btn));
        applyItemSort();
        if (typeof gtag === 'function') gtag('event', 'ranking_sort_toggle', { 'scope': isShowcase ? 'showcase' : 'article', 'mode': mode });
      });
    }
  }

  // 7. Config-Driven Region-Aware Affiliate CTA Engine (dormant until real approved URLs are added to /data/affiliates.json)
  function initAffiliateCTAs() {
    const rankList = document.querySelector('.rank-list');
    const showcaseCards = document.querySelectorAll('.showcase-card');
    if (!rankList && !showcaseCards.length) return;

    const articleSlug = getArticleSlug(window.location.pathname);
    if (!articleSlug) return;

    function resolveAffiliateUrl(urls) {
      if (!urls || typeof urls !== 'object') return null;
      const candidate = (detectedCode && urls[detectedCode]) || urls.default || null;
      return (typeof candidate === 'string' && candidate.startsWith('https://')) ? candidate : null;
    }

    function applyAffiliateData(data) {
      const linksMap = data && data.links && data.links[articleSlug];
      if (!linksMap || typeof linksMap !== 'object') return;
      let addedCount = 0;

      const items = rankList
        ? Array.from(rankList.querySelectorAll(':scope > li'))
        : Array.from(showcaseCards);

      items.forEach((el) => {
        const heading = el.querySelector('h2, h3');
        if (!heading) return;
        const itemKey = slugify(heading.textContent.trim());
        const cfg = linksMap[itemKey];
        if (!cfg) return;
        const url = resolveAffiliateUrl(cfg.urls);
        if (!url) return;
        if (el.querySelector('.affiliate-cta-btn')) return;

        const cta = document.createElement('a');
        cta.className = 'affiliate-cta-btn';
        cta.href = url;
        cta.target = '_blank';
        cta.rel = 'sponsored nofollow noopener noreferrer';
        cta.innerHTML = `<i class="fa-solid fa-tag"></i> <span>${escapeHtml(cfg.label || 'Check Price')}</span>${cfg.merchant ? `<small>at ${escapeHtml(cfg.merchant)}</small>` : ''} <i class="fa-solid fa-arrow-up-right-from-square"></i>`;
        cta.addEventListener('click', () => {
          if (typeof gtag === 'function') {
            gtag('event', 'affiliate_click', {
              'article': articleSlug,
              'item_id': itemKey,
              'merchant': cfg.merchant || 'partner',
              'region': detectedCode || 'INTL'
            });
          }
        });

        const row = el.querySelector('.item-action-row');
        if (row) {
          row.appendChild(cta);
        } else {
          const wrap = document.createElement('div');
          wrap.className = 'affiliate-cta-wrap';
          wrap.appendChild(cta);
          el.appendChild(wrap);
        }
        addedCount++;
      });

      if (addedCount > 0 && !document.querySelector('.affiliate-disclosure-note')) {
        const note = document.createElement('p');
        note.className = 'affiliate-disclosure-note';
        note.innerHTML = '<i class="fa-solid fa-circle-info"></i> Disclosure: Some links below are affiliate links. We may earn a commission at no extra cost to you. <a href="/disclaimer.html">Learn more</a>.';
        const target = rankList || showcaseCards[0].parentNode;
        if (target && target.parentNode) {
          target.parentNode.insertBefore(note, target);
        }
      }
    }

    try {
      const cached = sessionStorage.getItem('top10_affiliates_v1');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.ts < 5 * 60 * 1000) {
          applyAffiliateData(parsed.data);
          return;
        }
      }
    } catch (e) {}

    fetch('/data/affiliates.json')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!data) return;
        try {
          sessionStorage.setItem('top10_affiliates_v1', JSON.stringify({ data, ts: Date.now() }));
        } catch (e) {}
        applyAffiliateData(data);
      })
      .catch(() => {});
  }

  // 8. Support / Buy Me a Coffee Header Button (loaded from /data/monetization.json)
  function initMonetizationLinks() {
    const navRight = document.querySelector('.nav .nav-right');
    if (!navRight) return;

    function isSafeUrl(u) {
      return typeof u === 'string' && u.startsWith('https://');
    }

    function applyMonetization(cfg) {
      if (!cfg || typeof cfg !== 'object') return;
      if (isSafeUrl(cfg.supportUrl) && !document.getElementById('supportTop10Btn')) {
        const sup = document.createElement('a');
        sup.id = 'supportTop10Btn';
        sup.className = 'nav-support-btn';
        sup.href = cfg.supportUrl;
        sup.target = '_blank';
        sup.rel = 'noopener noreferrer';
        sup.setAttribute('aria-label', 'Support Top10');
        sup.title = 'Support Top10';
        sup.innerHTML = '<i class="fa-solid fa-mug-hot"></i> <span>' + escapeHtml(t('support')) + '</span>';
        sup.addEventListener('click', () => {
          if (typeof gtag === 'function') gtag('event', 'support_btn_click', { 'destination': cfg.supportUrl });
        });
        navRight.insertBefore(sup, navRight.firstChild);
      }
      // Also mirror Support link inside mobile menu drawer so mobile header stays decluttered
      const mobileMenu = document.getElementById('mobileMenu');
      if (isSafeUrl(cfg.supportUrl) && mobileMenu && !document.getElementById('mobileSupportLink')) {
        const mSup = document.createElement('a');
        mSup.id = 'mobileSupportLink';
        mSup.className = 'mobile-menu-link mobile-support-link';
        mSup.href = cfg.supportUrl;
        mSup.target = '_blank';
        mSup.rel = 'noopener noreferrer';
        mSup.innerHTML = '<i class="fa-solid fa-mug-hot"></i> ' + escapeHtml(t('support'));
        mSup.addEventListener('click', () => {
          if (typeof gtag === 'function') gtag('event', 'support_btn_click', { 'destination': cfg.supportUrl, 'placement': 'mobile_menu' });
        });
        mobileMenu.appendChild(mSup);
      }
    }

    try {
      const cached = sessionStorage.getItem('top10_monetization_v1');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.ts < 5 * 60 * 1000) {
          applyMonetization(parsed.data);
          return;
        }
      }
    } catch (e) {}

    fetch('/data/monetization.json')
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!data) return;
        try {
          sessionStorage.setItem('top10_monetization_v1', JSON.stringify({ data, ts: Date.now() }));
        } catch (e) {}
        applyMonetization(data);
      })
      .catch(() => {});
  }

  // 9. Visual Polish: Sliding sort-toggle thumb, card hover spotlight, staggered scroll reveals
  function initVisualEnhancements() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // A) Sliding active pill indicator inside every .sort-toggle
    function updateSortIndicator(toggle) {
      const active = toggle.querySelector('.sort-pill.active');
      const indicator = toggle.querySelector('.sort-pill-indicator');
      if (!active || !indicator) return;
      const tRect = toggle.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      if (!aRect.width) return;
      const offsetX = aRect.left - tRect.left;
      indicator.style.width = aRect.width + 'px';
      indicator.style.transform = `translateX(${offsetX}px)`;
    }
    document.querySelectorAll('.sort-toggle').forEach(toggle => {
      if (toggle.dataset.indicatorReady) return;
      toggle.dataset.indicatorReady = 'true';
      const ind = document.createElement('span');
      ind.className = 'sort-pill-indicator';
      ind.setAttribute('aria-hidden', 'true');
      toggle.insertBefore(ind, toggle.firstChild);
      toggle.classList.add('has-indicator');
      requestAnimationFrame(() => updateSortIndicator(toggle));
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => updateSortIndicator(toggle));
      }
      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(() => updateSortIndicator(toggle));
        ro.observe(toggle);
        toggle.querySelectorAll('.sort-pill').forEach(p => ro.observe(p));
      }
      toggle.addEventListener('click', (e) => {
        if (e.target.closest('.sort-pill')) {
          requestAnimationFrame(() => updateSortIndicator(toggle));
        }
      });
    });
    window.addEventListener('resize', () => {
      document.querySelectorAll('.sort-toggle.has-indicator').forEach(updateSortIndicator);
    }, { passive: true });

    // B) Cursor-following spotlight glow on Recent Posts cards
    if (!reduced) {
      document.querySelectorAll('.recent-posts .card').forEach(card => {
        if (card.dataset.spotlightReady) return;
        card.dataset.spotlightReady = 'true';
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
          card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        }, { passive: true });
      });
    }

    // C) Wave-load animation for Recent Posts section (heading, filter bar & cards) + staggered reveals
    const scrollRoot = document.getElementById('scrollContainer') || null;
    function playCardWave(card, delayMs) {
      if (reduced || !card) return;
      card.classList.remove('card-wave-pending', 'card-wave-in');
      card.style.setProperty('--reveal-delay', delayMs + 'ms');
      void card.offsetWidth; // restart keyframe cleanly
      card.classList.add('card-wave-in');
      const cleanup = () => {
        card.classList.remove('card-wave-in');
        card.style.removeProperty('--reveal-delay');
        card.removeEventListener('animationend', cleanup);
        clearTimeout(card._waveTimer);
      };
      card.addEventListener('animationend', cleanup, { once: true });
      clearTimeout(card._waveTimer);
      card._waveTimer = setTimeout(cleanup, delayMs + 700);
    }
    window.replayRecentCardsWave = function(cards, stepMs = 45, maxDelayMs = 270) {
      if (reduced) return;
      cards.forEach((card, i) => playCardWave(card, Math.min(i * stepMs, maxDelayMs)));
    };

    if (reduced || !('IntersectionObserver' in window)) return;

    const recentSection = document.getElementById('recentPosts');
    if (recentSection && !recentSection.dataset.animReady) {
      recentSection.dataset.animReady = 'true';
      const rRect = recentSection.getBoundingClientRect();
      if (rRect.top < window.innerHeight * 0.92) {
        recentSection.classList.add('section-entered');
      } else {
        recentSection.classList.add('anim-ready');
        const secObs = new IntersectionObserver((entries, obs) => {
          if (!entries.some(e => e.isIntersecting)) return;
          recentSection.classList.add('section-entered');
          obs.disconnect();
        }, { root: scrollRoot, threshold: 0.04 });
        secObs.observe(recentSection);
      }

      const recentCards = Array.from(recentSection.querySelectorAll('.card'));
      if (recentCards.length) {
        const cardWaveObs = new IntersectionObserver((entries, obs) => {
          const entering = entries.filter(e => e.isIntersecting).map(e => e.target);
          if (!entering.length) return;
          // Sort top-to-bottom, left-to-right for crisp reading-order wave
          entering.sort((a, b) => {
            const ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
            return Math.abs(ar.top - br.top) > 12 ? ar.top - br.top : ar.left - br.left;
          });
          entering.forEach((card, idx) => {
            obs.unobserve(card);
            playCardWave(card, Math.min(idx * 65, 390));
          });
        }, { root: scrollRoot, threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

        recentCards.forEach((card, idx) => {
          if (card.dataset.revealReady) return;
          card.dataset.revealReady = 'true';
          const rect = card.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
            playCardWave(card, Math.min(idx * 65, 390));
          } else {
            card.classList.add('card-wave-pending');
            cardWaveObs.observe(card);
          }
        });
      }
    }

    // D) Mobile menu language switcher (mirrors #langDropdown so mobile users can switch all 10 locales)
    const mobileMenuEl = document.getElementById('mobileMenu');
    const langDropdownEl = document.getElementById('langDropdown');
    if (mobileMenuEl && langDropdownEl && !document.getElementById('mobileLangSection')) {
      const links = Array.from(langDropdownEl.querySelectorAll('a[href]'));
      if (links.length) {
        const sec = document.createElement('div');
        sec.id = 'mobileLangSection';
        sec.className = 'mobile-lang-section';
        const label = document.createElement('div');
        label.className = 'mobile-lang-title';
        label.innerHTML = '<i class="fa-solid fa-globe"></i> Language';
        const grid = document.createElement('div');
        grid.className = 'mobile-lang-grid';
        links.forEach(a => {
          const item = document.createElement('a');
          item.href = a.getAttribute('href');
          item.className = 'mobile-lang-pill' + (a.classList.contains('active') ? ' active' : '');
          item.textContent = a.textContent.trim();
          grid.appendChild(item);
        });
        sec.appendChild(label);
        sec.appendChild(grid);
        mobileMenuEl.appendChild(sec);
      }
    }

    // E) Staggered scroll-reveal on article/showcase item cards
    const revealTargets = document.querySelectorAll('.item-card, .vehicle-card, .article-item, .showcase-card');
    if (!revealTargets.length) return;
    const revObs = new IntersectionObserver((entries, obs) => {
      let batch = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.style.setProperty('--reveal-delay', Math.min(batch * 50, 250) + 'ms');
        el.classList.add('is-revealed');
        obs.unobserve(el);
        batch++;
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach(el => {
      if (el.dataset.revealReady) return;
      el.dataset.revealReady = 'true';
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('scroll-reveal-item', 'is-revealed');
      } else {
        el.classList.add('scroll-reveal-item');
        revObs.observe(el);
      }
    });
  }

  // Recent Posts Showroom v2: Spotlight Carousel + Indexed Editorial Directory
  function initRecentPostsDirectory() {
    const section = document.getElementById('recentPosts');
    const cardGrid = section ? section.querySelector('.card-grid') : null;
    const filterBar = document.getElementById('categoryFilterBar');
    if (!section || !cardGrid || !filterBar || section.dataset.rpV2) return;
    section.dataset.rpV2 = 'true';
    section.classList.add('rp-v2');

    const lang = (document.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
    const uiMap = {
      en: { lists: 'Curated Lists', icons: 'Ranked Icons', langs: 'Languages', updated: 'Updated 2027', featured: 'Featured', open: 'Open Full Ranking', more: 'More Rankings · Click any row to read', heat: 'Community Heat', searchPh: 'Filter rankings...', showing: (n, tot) => `Showing ${n} of ${tot} lists`, empty: (q) => `No rankings matched "${q}".`, specs: 'Full Specs', readMin: 'min' },
      es: { lists: 'Listas Curadas', icons: 'Íconos Rankeados', langs: 'Idiomas', updated: 'Actualizado 2027', featured: 'Destacado', open: 'Ver Ranking Completo', more: 'Más Rankings · Haz clic para leer', heat: 'Popularidad', searchPh: 'Filtrar rankings...', showing: (n, tot) => `Mostrando ${n} de ${tot} listas`, empty: (q) => `Sin resultados para "${q}".`, specs: 'Ficha Completa', readMin: 'min' },
      de: { lists: 'Kuratierte Listen', icons: 'Gelistete Ikonen', langs: 'Sprachen', updated: 'Stand 2027', featured: 'Highlight', open: 'Vollständiges Ranking', more: 'Weitere Rankings · Zum Lesen klicken', heat: 'Beliebtheit', searchPh: 'Rankings filtern...', showing: (n, tot) => `${n} von ${tot} Listen`, empty: (q) => `Keine Treffer für „${q}“.`, specs: 'Volle Daten', readMin: 'Min.' },
      fr: { lists: 'Listes Sélectionnées', icons: 'Icônes Classées', langs: 'Langues', updated: 'Édition 2027', featured: 'À la une', open: 'Voir le Classement', more: 'Autres Classements · Cliquer pour lire', heat: 'Popularité', searchPh: 'Filtrer...', showing: (n, tot) => `${n} sur ${tot} listes`, empty: (q) => `Aucun résultat pour « ${q} ».`, specs: 'Fiche Complète', readMin: 'min' },
      ja: { lists: '厳選リスト', icons: '掲載アイコン', langs: '言語対応', updated: '2027年更新', featured: '注目', open: 'ランキングを見る', more: 'その他のランキング', heat: '人気度', searchPh: 'ランキングを検索...', showing: (n, tot) => `${tot}件中 ${n}件表示`, empty: (q) => `「${q}」に一致する結果はありません。`, specs: '詳細スペック', readMin: '分' },
      pt: { lists: 'Listas Curadas', icons: 'Ícones Ranqueados', langs: 'Idiomas', updated: 'Atualizado 2027', featured: 'Destaque', open: 'Ver Ranking Completo', more: 'Mais Rankings · Clique para ler', heat: 'Popularidade', searchPh: 'Filtrar rankings...', showing: (n, tot) => `Mostrando ${n} de ${tot} listas`, empty: (q) => `Nenhum resultado para "${q}".`, specs: 'Ficha Completa', readMin: 'min' },
      hi: { lists: 'चुनिंदा सूचियाँ', icons: 'रैंक किए गए', langs: 'भाषाएँ', updated: '2027 अपडेट', featured: 'फ़ीचर्ड', open: 'पूरी रैंकिंग देखें', more: 'और रैंकिंग · पढ़ने के लिए क्लिक करें', heat: 'लोकप्रियता', searchPh: 'रैंकिंग खोजें...', showing: (n, tot) => `${tot} में से ${n} सूचियाँ`, empty: (q) => `"${q}" से कोई परिणाम नहीं मिला।`, specs: 'पूरे स्पेक्स', readMin: 'मिनट' },
      ar: { lists: 'قوائم مختارة', icons: 'أيقونات مصنفة', langs: 'لغات', updated: 'تحديث 2027', featured: 'مميز', open: 'عرض التصنيف الكامل', more: 'المزيد من التصنيفات · انقر للقراءة', heat: 'الشعبية', searchPh: 'تصفية القوائم...', showing: (n, tot) => `عرض ${n} من ${tot} قائمة`, empty: (q) => `لا توجد نتائج لـ "${q}".`, specs: 'مواصفات كاملة', readMin: 'د' },
      ko: { lists: '큐레이션 목록', icons: '순위 아이콘', langs: '언어 지원', updated: '2027 업데이트', featured: '추천', open: '전체 순위 보기', more: '더 많은 순위 · 클릭하여 보기', heat: '인기도', searchPh: '순위 필터...', showing: (n, tot) => `${tot}개 중 ${n}개 표시`, empty: (q) => `"${q}" 결과가 없습니다.`, specs: '전체 스펙', readMin: '분' },
      it: { lists: 'Liste Selezionate', icons: 'Icone Classificate', langs: 'Lingue', updated: 'Aggiornato 2027', featured: 'In Evidenza', open: 'Apri Classifica', more: 'Altre Classifiche · Clicca per leggere', heat: 'Popolarità', searchPh: 'Filtra classifiche...', showing: (n, tot) => `${n} di ${tot} liste`, empty: (q) => `Nessun risultato per "${q}".`, specs: 'Scheda Completa', readMin: 'min' }
    };
    const L = uiMap[lang] || uiMap.en;

    // `newUntil` marks an article as new (badge and glow) until that date, then it turns itself off
    const isNew = (meta) => Boolean(meta.newUntil) && Date.now() < Date.parse(meta.newUntil);
    document.querySelectorAll('.quick-pill [data-new-until]').forEach(tag => {
      if (!isNew(tag.dataset)) tag.remove();
    });
    const metaBySlug = {
      'top-10-gta-6-records':        { accent: '#f472b6', accentL: '#db2777', winner: 'Biggest Launch Ever', peak: '$3.79B Day One', read: '10', chip: 'Sources Listed', newUntil: '2027-02-15' },
      'top-10-sports-bikes-2026':    { accent: '#f87171', accentL: '#dc2626', winner: 'Ducati Panigale V4 R', peak: '249+ mph Peak', read: '4', img: 'https://ik.imagekit.io/toptenpicker/bikes/ducati-panigale-v4-r/angle1.webp' },
      'top-10-luxury-yachts':        { accent: '#38bdf8', accentL: '#0284c7', winner: 'REV Ocean (183m)', peak: '21,000 NM Peak', read: '5', img: 'https://ik.imagekit.io/toptenpicker/yachts/rev-ocean/angle1.webp' },
      'top-10-airplanes':            { accent: '#fbbf24', accentL: '#d97706', winner: 'Bombardier Global 8000', peak: 'Mach 0.94 Peak', read: '5', img: 'https://ik.imagekit.io/toptenpicker/airplanes/bombardier-global-8000/angle1.webp' },
      'top-10-hypercars':            { accent: '#fbbf24', accentL: '#d97706', winner: 'Yangwang U9 Xtreme', read: '8' },
      'top-10-f1-cars-all-time':     { accent: '#fb7185', accentL: '#e11d48', winner: 'McLaren MP4/4', read: '6' },
      'top-10-must-have-tech-gadgets': { accent: '#a78bfa', accentL: '#7c3aed', winner: 'Vision Pro 2', read: '4' },
      'top-10-electric-sports-bikes': { accent: '#34d399', accentL: '#059669', winner: 'Zero SR/S', read: '9', chip: 'Sources Listed' },
      'top-10-high-speed-trains':    { accent: '#60a5fa', accentL: '#2563eb', winner: 'L0 Series Maglev', read: '5' },
      'top-10-professional-cameras': { accent: '#c084fc', accentL: '#9333ea', winner: 'Sony α1 II', read: '5' },
      'top-10-powerboats':           { accent: '#22d3ee', accentL: '#0891b2', winner: 'Mystic C5000', read: '4' },
      'top-10-gaming-consoles':      { accent: '#818cf8', accentL: '#4f46e5', winner: 'PlayStation 2', read: '5' },
      'top-10-electric-sports-cars': { accent: '#34d399', accentL: '#059669', winner: 'Rimac Nevera R', read: '5' },
      'top-10-smartphones':          { accent: '#60a5fa', accentL: '#2563eb', winner: 'Flagship Pro', read: '5' },
      'top-10-gaming-laptops':       { accent: '#a78bfa', accentL: '#7c3aed', winner: 'ROG Strix Scar', read: '5' },
      'top-10-pc-games':             { accent: '#f472b6', accentL: '#db2777', winner: 'The Witcher 3', read: '6' },
      'top-10-mobile-games':         { accent: '#38bdf8', accentL: '#0284c7', winner: 'Genshin Impact', read: '4' },
      'top-10-gaming-companies':     { accent: '#fb923c', accentL: '#ea580c', winner: 'Sony Interactive', read: '5' },
      'top-10-most-interesting-websites': { accent: '#2dd4bf', accentL: '#0d9488', winner: 'Wikipedia', read: '4' },
      'top-10-greatest-movies':      { accent: '#fb923c', accentL: '#ea580c', winner: 'The Godfather', read: '6' },
      'top-10-bingeworthy-series':   { accent: '#22d3ee', accentL: '#0891b2', winner: 'Breaking Bad', read: '5' },
      'top-10-greatest-albums':      { accent: '#f59e0b', accentL: '#d97706', winner: 'Dark Side of the Moon', read: '5' }
    };

    const cards = Array.from(cardGrid.querySelectorAll('.card'));
    if (!cards.length) return;
    const totalCount = cards.length;

    // 1. Two-tone header upgrade + quiet 3-stat editorial pulse bar
    const header = section.querySelector('.recent-header');
    if (header) {
      const h2 = header.querySelector('h2');
      if (h2 && !h2.querySelector('.rp-title-accent')) {
        const words = h2.textContent.trim().split(/\s+/);
        if (words.length >= 2) {
          h2.innerHTML = escapeHtml(words.slice(0, -1).join(' ')) + ' <span class="rp-title-accent">' + escapeHtml(words[words.length - 1]) + '</span>';
        }
      }
      const pulse = document.createElement('div');
      pulse.className = 'rp-pulse-bar';
      pulse.innerHTML =
        `<span class="rp-pulse-item"><span class="rp-pulse-dot"></span>${totalCount} ${escapeHtml(L.lists)}</span>` +
        `<span class="rp-pulse-sep">•</span>` +
        `<span class="rp-pulse-item">${totalCount * 10} ${escapeHtml(L.icons)}</span>` +
        `<span class="rp-pulse-sep">•</span>` +
        `<span class="rp-pulse-item">10 ${escapeHtml(L.langs)}</span>` +
        `<span class="rp-pulse-updated">${escapeHtml(L.updated)}</span>`;
      header.appendChild(pulse);
    }

    // 2. Quick Search pill inside filter bar
    const searchWrap = document.createElement('div');
    searchWrap.className = 'rp-search-wrap';
    searchWrap.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i><input type="search" id="rpQuickSearch" placeholder="${escapeHtml(L.searchPh)}" aria-label="${escapeHtml(L.searchPh)}" autocomplete="off">`;
    const sortToggle = filterBar.querySelector('.sort-toggle');
    if (sortToggle) filterBar.insertBefore(searchWrap, sortToggle);
    else filterBar.appendChild(searchWrap);

    // 3. Build Live Spotlight Carousel above directory
    const featuredSlugs = ['top-10-gta-6-records', 'top-10-sports-bikes-2026', 'top-10-luxury-yachts', 'top-10-airplanes'];
    const featuredCards = featuredSlugs.map(slug =>
      cards.find(c => (c.querySelector('.card-vote-btn')?.dataset.item || '') === slug)
    ).filter(Boolean);

    const spotlight = document.createElement('div');
    spotlight.id = 'rpSpotlight';
    spotlight.className = 'rp-spotlight';
    cardGrid.parentNode.insertBefore(spotlight, cardGrid);

    let spotIdx = 0;
    function renderSpotlight() {
      if (!featuredCards.length) { spotlight.style.display = 'none'; return; }
      const safe = spotIdx % featuredCards.length;
      const card = featuredCards[safe];
      const slug = card.querySelector('.card-vote-btn')?.dataset.item || '';
      const meta = metaBySlug[slug] || { accent: '#fb923c', accentL: '#ea580c', winner: '', peak: '10 Ranked', read: '5' };
      const href = card.getAttribute('href') || '#';
      const badgeEl = card.querySelector('.card-badge');
      const badgeText = badgeEl ? badgeEl.textContent.trim() : '';
      const titleText = card.querySelector('h3')?.textContent.trim() || '';
      const descText = card.querySelector('p')?.textContent.trim() || '';
      const fallbackImg = card.querySelector('.card-thumb')?.getAttribute('src') || '/covers/default-thumb.svg';
      const imgUrl = meta.img || fallbackImg;
      const voteBtn = card.querySelector('.card-vote-btn');
      const isVoted = voteBtn ? voteBtn.classList.contains('voted') : false;
      const voteCount = voteBtn ? (voteBtn.querySelector('.vote-count')?.textContent || '0') : '0';

      spotlight.style.setProperty('--rp-spot-accent', meta.accent);
      spotlight.style.setProperty('--rp-spot-accent-l', meta.accentL);
      spotlight.classList.toggle('is-new', isNew(meta));

      const dotsHtml = featuredCards.length > 1
        ? `<div class="rp-spot-dots">${featuredCards.map((fc, si) => `<button type="button" class="rp-spot-dot${si === safe ? ' active' : ''}" data-spot-idx="${si}" aria-label="Featured ${si + 1}"></button>`).join('')}</div>`
        : '';

      spotlight.innerHTML = `
        <a href="${escapeHtml(href)}" class="rp-spot-media">
          <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(titleText)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${escapeHtml(fallbackImg)}';">
          <div class="rp-spot-fade"></div>
          <div class="rp-spot-badges">
            ${isNew(meta) ? '<span class="rp-new-tag">New</span>' : ''}
            <span class="rp-spot-feat">${escapeHtml(L.featured)} 0${safe + 1}/0${featuredCards.length}</span>
            ${meta.peak ? `<span class="rp-spot-peak">${escapeHtml(meta.peak)}</span>` : ''}
          </div>
          ${meta.winner ? `<div class="rp-spot-winner"><span class="rp-spot-rank">#1</span><span>${escapeHtml(meta.winner)}</span></div>` : ''}
        </a>
        <div class="rp-spot-body">
          <div class="rp-spot-meta-row">
            <div class="rp-spot-cat">
              <span class="rp-cat-dot"></span>
              <span>${escapeHtml(badgeText)}</span>
              <span class="rp-pulse-sep">•</span>
              <span class="rp-read-time">${escapeHtml(meta.read)} ${escapeHtml(L.readMin)}</span>
            </div>
            ${dotsHtml}
          </div>
          <h3 class="rp-spot-title">${escapeHtml(titleText)}</h3>
          <p class="rp-spot-desc">${escapeHtml(descText)}</p>
          <div class="rp-spot-chips">
            <span>10 Ranked</span>
            ${meta.peak ? `<span>${escapeHtml(meta.peak)}</span>` : ''}
            <span>${escapeHtml(meta.chip || L.specs)}</span>
          </div>
          <div class="rp-spot-actions">
            <a href="${escapeHtml(href)}" class="rp-spot-cta"><span>${escapeHtml(L.open)}</span> <i class="fa-solid fa-arrow-right"></i></a>
            <button type="button" class="rp-spot-like${isVoted ? ' voted' : ''}" data-spot-slug="${escapeHtml(slug)}" aria-label="${escapeHtml(t('like'))}">
              <i class="fa-${isVoted ? 'solid' : 'regular'} fa-heart"></i> <span>${escapeHtml(voteCount)}</span>
            </button>
          </div>
        </div>
      `;
    }

    spotlight.addEventListener('click', (e) => {
      const dot = e.target.closest('.rp-spot-dot');
      if (dot) {
        e.preventDefault();
        spotIdx = parseInt(dot.dataset.spotIdx, 10) || 0;
        renderSpotlight();
        return;
      }
      const likeProxy = e.target.closest('.rp-spot-like');
      if (likeProxy) {
        e.preventDefault();
        const slug = likeProxy.dataset.spotSlug;
        const targetBtn = cards.map(c => c.querySelector('.card-vote-btn')).find(b => b && b.dataset.item === slug);
        if (targetBtn) {
          targetBtn.click();
          setTimeout(() => { renderSpotlight(); refreshDirectoryMeta(); }, 80);
        }
      }
    });

    // 4. Enrich each .card row inside indexed directory container
    const dirHeader = document.createElement('div');
    dirHeader.className = 'rp-dir-header';
    dirHeader.innerHTML = `<span>${escapeHtml(L.more)}</span><span>${escapeHtml(L.heat)}</span>`;
    cardGrid.insertBefore(dirHeader, cardGrid.firstChild);

    const dirFooter = document.createElement('div');
    dirFooter.className = 'rp-dir-footer';
    dirFooter.innerHTML = `<span id="rpShowingCount">${escapeHtml(L.showing(totalCount, totalCount))}</span>`;
    cardGrid.appendChild(dirFooter);

    const emptyEl = document.createElement('div');
    emptyEl.className = 'rp-dir-empty';
    emptyEl.style.display = 'none';
    cardGrid.appendChild(emptyEl);

    cards.forEach((card, idx) => {
      const voteBtn = card.querySelector('.card-vote-btn');
      const slug = voteBtn ? (voteBtn.dataset.item || '') : '';
      const meta = metaBySlug[slug] || { accent: '#fb923c', accentL: '#ea580c', winner: '', read: '5' };
      card.style.setProperty('--rp-accent', meta.accent);
      card.style.setProperty('--rp-accent-l', meta.accentL);
      card.classList.toggle('rp-is-new', isNew(meta));

      // Upgrade thumbnail for top 3 flagship rows with real ImageKit photo (with local SVG fallback)
      const thumbImg = card.querySelector('.card-thumb');
      if (thumbImg && meta.img) {
        const localFallback = thumbImg.getAttribute('src');
        thumbImg.setAttribute('onerror', `this.onerror=null;this.src='${localFallback}';`);
        thumbImg.src = meta.img;
      }

      // Left category hover rail + tabular index number
      if (!card.querySelector('.rp-row-rail')) {
        const rail = document.createElement('span');
        rail.className = 'rp-row-rail';
        rail.setAttribute('aria-hidden', 'true');
        card.insertBefore(rail, card.firstChild);
      }
      if (!card.querySelector('.rp-row-idx')) {
        const idxEl = document.createElement('span');
        idxEl.className = 'rp-row-idx';
        idxEl.textContent = String(idx + 1).padStart(2, '0');
        card.insertBefore(idxEl, card.children[1] || null);
      }

      const body = card.querySelector('.card-body');
      const badge = card.querySelector('.card-badge');
      if (body && !body.querySelector('.rp-row-meta')) {
        const metaRow = document.createElement('div');
        metaRow.className = 'rp-row-meta';
        const badgeTxt = badge ? badge.textContent.trim() : '';
        metaRow.innerHTML =
          `<span class="rp-cat-dot"></span>` +
          `<span class="rp-row-cat">${escapeHtml(badgeTxt)}</span>` +
          `<span class="rp-pulse-sep">•</span>` +
          `<span class="rp-read-time">${escapeHtml(meta.read)} ${escapeHtml(L.readMin)}</span>` +
          (isNew(meta) ? `<span class="rp-new-tag">New</span>` : '');
        body.insertBefore(metaRow, body.firstChild);
      }

      const pEl = body ? body.querySelector('p') : null;
      if (pEl && meta.winner && !body.querySelector('.rp-row-winner')) {
        const wSpan = document.createElement('span');
        wSpan.className = 'rp-row-winner';
        wSpan.textContent = '#1 ' + meta.winner;
        const subRow = document.createElement('div');
        subRow.className = 'rp-row-sub';
        subRow.appendChild(wSpan);
        const dash = document.createElement('span');
        dash.className = 'rp-row-dash';
        dash.textContent = '—';
        subRow.appendChild(dash);
        pEl.parentNode.insertBefore(subRow, pEl);
        subRow.appendChild(pEl);
      }

      // Add relative community heat mini-bar + circular arrow inside action bar
      const actionBar = card.querySelector('.card-action-bar');
      if (actionBar && !actionBar.querySelector('.rp-heat-track')) {
        const heatWrap = document.createElement('div');
        heatWrap.className = 'rp-vote-stack';
        if (voteBtn) heatWrap.appendChild(voteBtn);
        const track = document.createElement('div');
        track.className = 'rp-heat-track';
        track.innerHTML = '<div class="rp-heat-fill" style="width:20%"></div>';
        heatWrap.appendChild(track);
        actionBar.appendChild(heatWrap);

        const arrow = document.createElement('span');
        arrow.className = 'rp-row-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = '<i class="fa-solid fa-arrow-right"></i>';
        actionBar.appendChild(arrow);
      }
    });

    function refreshDirectoryMeta() {
      const currentCards = Array.from(cardGrid.querySelectorAll('.card'));
      const visible = currentCards.filter(c => c.style.display !== 'none' && !c.classList.contains('filtering-out'));
      const maxVotes = Math.max(...currentCards.map(c => parseInt(c.querySelector('.vote-count')?.textContent || '0', 10) || 0), 1);

      visible.forEach((c, vi) => {
        const idxEl = c.querySelector('.rp-row-idx');
        if (idxEl) idxEl.textContent = String(vi + 1).padStart(2, '0');
      });

      currentCards.forEach(c => {
        const v = parseInt(c.querySelector('.vote-count')?.textContent || '0', 10) || 0;
        const pct = v > 0 ? Math.max(18, Math.round((v / maxVotes) * 100)) : 12;
        const fill = c.querySelector('.rp-heat-fill');
        if (fill) fill.style.width = pct + '%';
      });

      // Keep dirHeader at top and dirFooter/emptyEl at bottom after sorting appends
      cardGrid.insertBefore(dirHeader, cardGrid.firstChild);
      cardGrid.appendChild(emptyEl);
      cardGrid.appendChild(dirFooter);

      const countEl = document.getElementById('rpShowingCount');
      if (countEl) countEl.textContent = L.showing(visible.length, totalCount);

      const qInput = document.getElementById('rpQuickSearch');
      const q = qInput ? qInput.value.trim() : '';
      if (visible.length === 0) {
        emptyEl.textContent = L.empty(q);
        emptyEl.style.display = 'block';
      } else {
        emptyEl.style.display = 'none';
      }
    }

    // Live Quick Search (works harmoniously alongside category filter buttons)
    const searchInput = document.getElementById('rpQuickSearch');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        const activeFilterBtn = filterBar.querySelector('.filter-btn.active');
        const activeCat = activeFilterBtn ? activeFilterBtn.dataset.filter : 'all';
        cards.forEach(c => {
          const catMatch = activeCat === 'all' || c.dataset.category === activeCat;
          const textMatch = !q || (c.textContent || '').toLowerCase().includes(q);
          const show = catMatch && textMatch;
          c.style.display = show ? '' : 'none';
          c.classList.toggle('filtering-out', !show);
        });
        refreshDirectoryMeta();
      });
    }

    // Re-index + update bars whenever filters, sorts, or async Worker votes arrive
    filterBar.addEventListener('click', (e) => {
      if (e.target.closest('.filter-btn')) {
        if (searchInput) searchInput.value = '';
        refreshDirectoryMeta();
      } else if (e.target.closest('.sort-pill')) {
        setTimeout(() => { refreshDirectoryMeta(); renderSpotlight(); }, 50);
      }
    });

    if ('MutationObserver' in window) {
      let timer = null;
      const voteMo = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          renderSpotlight();
          refreshDirectoryMeta();
        }, 120);
      });
      cards.forEach(c => {
        const vc = c.querySelector('.vote-count');
        if (vc) voteMo.observe(vc, { childList: true, characterData: true, subtree: true });
      });
    }

    renderSpotlight();
    refreshDirectoryMeta();
  }

  // Shared Option B Helpers: Real Photo Cinema FX + Stat Count-Up + Showcase Specs Pop-Up
  let __cinemaRafIds = [];
  function cancelCinemaStats() {
    __cinemaRafIds.forEach(id => cancelAnimationFrame(id));
    __cinemaRafIds = [];
  }
  function detectCinemaTheme() {
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('sports-bikes') || p.includes('electric-sports-bikes')) return 'bikes';
    if (p.includes('luxury-yachts') || p.includes('powerboats')) return 'yachts';
    if (p.includes('airplanes')) return 'airplanes';
    return 'cars';
  }
  function buildCinemaHeroHtml({ theme, title, rank, brandHtml = '', showClose = false, compact = false }) {
    const labels = {
      cars: 'RACE TELEMETRY',
      bikes: 'SHIFT TELEMETRY',
      yachts: 'MARINE DOSSIER',
      airplanes: 'FLIGHT TELEMETRY'
    };
    const tagText = labels[theme] || 'TELEMETRY';
    let sceneHtml = '';
    if (theme === 'cars') {
      sceneHtml = `
        <div class="svg-speed-line l1"></div>
        <div class="svg-speed-line l2"></div>
        <div class="svg-speed-line l3"></div>
        <div class="svg-car-streak">
          <svg viewBox="0 0 360 90" aria-hidden="true">
            <defs>
              <linearGradient id="cinemaCarGrad" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%" stop-color="#f97316" stop-opacity="0.18"/>
                <stop offset="50%" stop-color="#f97316"/>
                <stop offset="100%" stop-color="#fbbf24"/>
              </linearGradient>
            </defs>
            <path d="M25 60 L58 46 L112 24 L208 22 L278 40 L330 48 L335 60 L292 60 A18 18 0 0 0 256 60 L114 60 A18 18 0 0 0 78 60 Z" fill="none" stroke="url(#cinemaCarGrad)" stroke-width="3" stroke-linejoin="round"/>
            <path d="M118 28 L195 27 L240 41 L98 41 Z" fill="rgba(255,255,255,0.08)" stroke="#fb923c" stroke-width="1.5"/>
            <circle cx="96" cy="60" r="14" fill="#0f172a" stroke="#fbbf24" stroke-width="3"/>
            <circle cx="274" cy="60" r="14" fill="#0f172a" stroke="#fbbf24" stroke-width="3"/>
            <line x1="0" y1="60" x2="55" y2="60" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="cinema-rpm-track"><div class="cinema-rpm-fill"></div></div>`;
    } else if (theme === 'bikes') {
      sceneHtml = `
        <div class="svg-shift-leds">
          <span class="cinema-led l1"></span><span class="cinema-led l2"></span>
          <span class="cinema-led l3"></span><span class="cinema-led l4"></span>
          <span class="cinema-led l5"></span>
        </div>
        <div class="svg-bike-trail">
          <svg viewBox="0 0 320 90" aria-hidden="true">
            <line x1="10" y1="62" x2="108" y2="62" stroke="#f43f5e" stroke-width="2.5" stroke-opacity="0.72" stroke-linecap="round"/>
            <line x1="30" y1="54" x2="112" y2="54" stroke="#fb923c" stroke-width="1.5" stroke-opacity="0.62" stroke-linecap="round"/>
            <circle cx="118" cy="60" r="15" fill="#0f172a" stroke="#ef4444" stroke-width="3"/>
            <circle cx="222" cy="60" r="15" fill="#0f172a" stroke="#ef4444" stroke-width="3"/>
            <path d="M118 60 L150 38 L194 34 L222 60 M150 38 L138 28 L120 34 M194 34 L210 26 L224 44" fill="none" stroke="#fda4af" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="cinema-rpm-track"><div class="cinema-rpm-fill"></div></div>`;
    } else if (theme === 'yachts') {
      sceneHtml = `
        <div class="svg-yacht-horizon"></div>
        <div class="svg-yacht-glide">
          <div class="svg-yacht-bob">
            <svg viewBox="0 0 300 68" aria-hidden="true">
              <path d="M22 46 L252 46 L278 31 L202 31 L188 18 L112 18 L94 31 L36 31 Z" fill="rgba(255,255,255,0.14)" stroke="#e0f2fe" stroke-width="2.2" stroke-linejoin="round"/>
              <rect x="116" y="10" width="52" height="8" rx="3" fill="rgba(255,255,255,0.22)" stroke="#bae6fd" stroke-width="1.5"/>
              <line x1="65" y1="38" x2="230" y2="38" stroke="#38bdf8" stroke-width="1.8" stroke-opacity="0.78"/>
            </svg>
          </div>
        </div>
        <div class="cinema-wave w2"><svg viewBox="0 0 800 32" preserveAspectRatio="none"><path d="M0 16 Q50 4 100 16 T200 16 T300 16 T400 16 T500 16 T600 16 T700 16 T800 16 V32 H0 Z" fill="#38bdf8"/></svg></div>
        <div class="cinema-wave w1"><svg viewBox="0 0 800 32" preserveAspectRatio="none"><path d="M0 18 Q50 28 100 18 T200 18 T300 18 T400 18 T500 18 T600 18 T700 18 T800 18 V32 H0 Z" fill="#0284c7"/></svg></div>`;
    } else if (theme === 'airplanes') {
      sceneHtml = `
        <div class="cinema-radar"><div class="cinema-radar-sweep"></div></div>
        <svg viewBox="0 0 420 112" class="cinema-contrail-svg" preserveAspectRatio="none" aria-hidden="true">
          <path class="cinema-contrail-path" d="M-10 96 Q120 72 260 40" fill="none" stroke="rgba(224,231,255,0.75)" stroke-width="3" stroke-linecap="round"/>
          <path class="cinema-contrail-path" d="M-10 102 Q125 78 262 46" fill="none" stroke="rgba(165,180,252,0.36)" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <div class="svg-jet-fly">
          <svg viewBox="0 0 120 50" aria-hidden="true">
            <path d="M8 28 L96 22 Q112 21 114 24 Q112 27 96 28 L8 32 Z" fill="#e0e7ff"/>
            <path d="M52 24 L28 6 L40 6 L72 23 Z" fill="#c7d2fe"/>
            <path d="M52 29 L34 44 L44 44 L68 29 Z" fill="#a5b4fc"/>
            <path d="M10 26 L4 14 L14 14 L22 26 Z" fill="#818cf8"/>
          </svg>
        </div>`;
    }
    return `
      ${showClose ? '<div class="sheet-grip"><button class="sheet-handle" type="button" aria-label="Close specifications"></button></div>' : ''}
      <div class="cinema-hero svg-scene-hero theme-${theme}${compact ? ' cinema-hero-compact' : ''}">
        <div class="cinema-fx-layer">${sceneHtml}</div>
        <div class="cinema-hero-top">
          <span class="cinema-tag-pill">${tagText}</span>
          ${showClose ? '<button class="spec-close" id="specClose" type="button" aria-label="Close specifications"><i class="fa-solid fa-xmark"></i></button>' : ''}
        </div>
        <div class="cinema-hero-bottom">
          <div>
            ${brandHtml ? `<div class="cinema-hero-meta">${brandHtml}</div>` : ''}
            <h3 class="cinema-hero-title">${escapeHtml(title)}</h3>
          </div>
          <span class="cinema-hero-rank">${escapeHtml(rank)}</span>
        </div>
      </div>`;
  }
  function animateCinemaStats(root) {
    cancelCinemaStats();
    if (!root) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('.cinema-stat-count[data-raw-val]').forEach(el => {
      const raw = el.dataset.rawVal || '';
      // Match first standalone number (skip specs that are pure descriptive codes like 8.0L W16)
      const m = raw.match(/^([^0-9\-]*)([\d,]+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      const prefix = m[1];
      const numStr = m[2];
      const suffix = m[3];
      // Don't animate multi-number engine strings like "6.5L V12" where unit is attached to code
      if (/^[Ll]\b/.test(suffix.trim())) return;
      const target = parseFloat(numStr.replace(/,/g, ''));
      if (!isFinite(target) || target === 0) return;
      const decimals = (numStr.split('.')[1] || '').length;
      const hasComma = numStr.includes(',');
      const start = performance.now();
      const duration = 780;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = target * eased;
        const formatted = decimals > 0
          ? cur.toFixed(decimals)
          : (hasComma ? Math.round(cur).toLocaleString() : String(Math.round(cur)));
        el.textContent = prefix + formatted + suffix;
        if (p < 1) __cinemaRafIds.push(requestAnimationFrame(tick));
      };
      __cinemaRafIds.push(requestAnimationFrame(tick));
    });
  }
  window.buildCinemaHeroHtml = buildCinemaHeroHtml;
  window.animateCinemaStats = animateCinemaStats;
  window.cancelCinemaStats = cancelCinemaStats;

  function initShowcaseSpecsModal() {
    const cards = Array.from(document.querySelectorAll('.showcase-card'));
    if (!cards.length) return;
    const theme = detectCinemaTheme();

    cards.forEach((card, idx) => {
      const cardTop = card.querySelector('.card-top');
      if (!cardTop || cardTop.querySelector('.showcase-specs-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'showcase-specs-btn';
      btn.dataset.showcaseSpecIdx = String(idx);
      btn.setAttribute('aria-label', t('specs'));
      btn.innerHTML = `<i class="fa-solid fa-gauge-high"></i><span>${escapeHtml(t('specs'))}</span>`;
      const compareBtn = cardTop.querySelector('.compare-trigger-btn');
      if (compareBtn) cardTop.insertBefore(btn, compareBtn);
      else cardTop.appendChild(btn);
    });

    let overlay = null;
    function ensureOverlay() {
      if (overlay) return overlay;
      overlay = document.createElement('div');
      overlay.id = 'showcaseSpecOverlay';
      overlay.className = 'spec-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML = '<div class="spec-panel has-cinema-hero" id="showcaseSpecPanel"></div>';
      document.body.appendChild(overlay);
      const closeOverlay = () => {
        overlay.classList.remove('open');
        document.body.classList.remove('spec-open');
        cancelCinemaStats();
      };
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('#specClose, .sheet-handle')) closeOverlay();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay && overlay.classList.contains('open')) closeOverlay();
      });
      enableSheetDrag(overlay, '.spec-panel', closeOverlay, 768);
      return overlay;
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.showcase-specs-btn');
      if (!trigger) return;
      e.preventDefault();
      e.stopPropagation();
      const idx = parseInt(trigger.dataset.showcaseSpecIdx || '0', 10) || 0;
      const card = cards[idx];
      if (!card) return;
      const h2 = card.querySelector('h2');
      const title = h2 ? h2.textContent.trim() : `#${idx + 1}`;
      const rankEl = card.querySelector('.giant-rank');
      const rank = rankEl ? rankEl.textContent.trim() : `#${idx + 1}`;
      const heroImg = card.querySelector('.bento-item.hero img, img');
      const imgSrc = heroImg ? (heroImg.getAttribute('src') || heroImg.src) : '/covers/default-thumb.svg';
      const specs = Array.from(card.querySelectorAll('.spec-pill')).map(pill => {
        const lbl = pill.querySelector('.label');
        const val = pill.querySelector('.val');
        return { label: lbl ? lbl.textContent.trim() : '', val: val ? val.textContent.trim() : '' };
      }).filter(s => s.label && s.val);
      const descEl = card.querySelector('p');
      const desc = descEl ? descEl.textContent.trim() : '';

      const ov = ensureOverlay();
      const panel = ov.querySelector('#showcaseSpecPanel');
      panel.innerHTML = `
        ${buildCinemaHeroHtml({ theme, img: imgSrc, title, rank, showClose: true })}
        <div class="spec-spotlight-bar">
          ${specs.map((s, i) => `
            <div class="spec-spotlight-card cinema-stat-anim" style="--stat-delay:${120 + i * 70}ms;">
              <div class="spec-spotlight-head">
                <i class="fa-solid fa-bolt"></i>
                <span class="spec-spotlight-label">${escapeHtml(s.label)}</span>
              </div>
              <div class="spec-spotlight-val cinema-stat-count" data-raw-val="${escapeHtml(s.val)}">${escapeHtml(s.val)}</div>
            </div>
          `).join('')}
        </div>
        ${desc ? `<p class="showcase-modal-desc">${escapeHtml(desc)}</p>` : ''}
        <div class="spec-panel-footer">
          <div class="spec-footer-badge">
            <i class="fa-solid fa-shield-halved"></i>
            <span>Editorial Verified Specs</span>
          </div>
          <button type="button" class="compare-trigger-btn spec-compare-btn" data-compare-idx="${idx}">
            <i class="fa-solid fa-code-compare"></i>
            <span>${escapeHtml(t('compare'))}</span>
          </button>
        </div>
      `;
      panel.scrollTop = 0;
      ov.classList.add('open');
      document.body.classList.add('spec-open');
      animateCinemaStats(panel);
      if (typeof gtag === 'function') {
        gtag('event', 'showcase_specs_open', { 'item_name': title, 'theme': theme });
      }
    });

    // Also close showcaseSpecOverlay when switching into Compare modal
    document.addEventListener('click', (e) => {
      if (e.target.closest('.spec-compare-btn') && overlay && overlay.classList.contains('open')) {
        overlay.classList.remove('open');
        document.body.classList.remove('spec-open');
        cancelCinemaStats();
      }
    });
  }

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initReadingProgress();
      initArticleEnhancements();
      initCompareFeature();
      initShowcaseSpecsModal();
      initRankingSortToggle();
      initAffiliateCTAs();
      initMonetizationLinks();
      initGlobalSearch();
      initLightboxNav();
      initVoting();
      initNewsletter();
      initInstantPrefetch();
      initServiceWorker();
      initVisualEnhancements();
      initRecentPostsDirectory();
    });
  } else {
    initReadingProgress();
    initArticleEnhancements();
    initCompareFeature();
    initShowcaseSpecsModal();
    initRankingSortToggle();
    initAffiliateCTAs();
    initMonetizationLinks();
    initGlobalSearch();
    initLightboxNav();
    initVoting();
    initNewsletter();
    initInstantPrefetch();
    initServiceWorker();
    initVisualEnhancements();
    initRecentPostsDirectory();
  }
})();

