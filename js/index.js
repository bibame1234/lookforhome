const TYPE_LABELS = {
  CHAMBRE_MODERNE: 'Chambre moderne', CHAMBRE_SIMPLE: 'Chambre simple',
  STUDIO_MODERNE: 'Studio moderne', STUDIO_SIMPLE: 'Studio simple',
  APPARTEMENT_MODERNE: 'Appartement moderne', APPARTEMENT_SIMPLE: 'Appartement simple',
  LOCAL_COMMERCE: 'Local commerce', LOCAL_AUTRE: 'Local autre',
};
const PRIVACY_KEY = 'privacyAccepted_v2';
const LOCK_SVG =
  '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0A1931" stroke-width="2">' +
  '<rect x="5" y="11" width="14" height="10" rx="2"></rect>' +
  '<path d="M8 11V8a4 4 0 0 1 8 0v3"></path>' +
  '<circle cx="12" cy="16" r="1" fill="#0A1931"></circle></svg>';

function mediaUrl(u) {
  if (!u) return '';
  if (/^https?:\/\//i.test(u) || String(u).indexOf('data:') === 0) return u;
  const base = (typeof API_BASE !== 'undefined' ? API_BASE : 'https://lookforhome-backend-production.up.railway.app/api').replace(/\/api\/?$/, '');
  return base + (String(u).charAt(0) === '/' ? u : '/uploads/' + u);
}
function parseImgs(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v.filter(Boolean);
  if (typeof v === 'string') {
    try { const p = JSON.parse(v); return Array.isArray(p) ? p.filter(Boolean) : []; } catch (e) { return []; }
  }
  return [];
}

document.addEventListener('DOMContentLoaded', function () {
  const modal = document.getElementById('privacyModal');
  const checkbox = document.getElementById('acceptPrivacy');
  const btn = document.getElementById('acceptBtn');
  function syncPrivacyBtn() {
    if (!checkbox || !btn) return;
    btn.disabled = !checkbox.checked;
    if (checkbox.checked) btn.removeAttribute('disabled');
    else btn.setAttribute('disabled', 'disabled');
  }
  if (localStorage.getItem(PRIVACY_KEY) === 'true') {
    if (modal) { modal.classList.add('hidden'); modal.style.display = 'none'; }
  } else if (modal) {
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }
  if (checkbox && btn) {
    syncPrivacyBtn();
    checkbox.addEventListener('change', syncPrivacyBtn);
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (!checkbox.checked) return;
      localStorage.setItem(PRIVACY_KEY, 'true');
      modal.classList.add('hidden');
      modal.style.display = 'none';
    });
  }
  const menuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuBtn && mobileMenu) menuBtn.addEventListener('click', function () {
    mobileMenu.classList.toggle('hidden');
  });
  loadHomeListings();

  // Animations au scroll (style marketplace pro)
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }
  const topBtn = document.getElementById('scrollTopBtn');
  if (topBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 420) topBtn.classList.add('show');
      else topBtn.classList.remove('show');
    }, { passive: true });
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});

function buildCard(l) {
  const typeLabel = l.typeLabel || TYPE_LABELS[l.type] || l.type || 'Logement';
  const isFree = Number(l.visitPrice) <= 0;
  const price = isFree ? 'Gratuit' : (Number(l.visitPrice) || 2000).toLocaleString('fr-FR') + ' FCFA';
  const cover = mediaUrl(l.coverImage || parseImgs(l.images)[0] || '');
  const city = l.city || 'SANGMELIMA';
  const ph = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect fill="#B3CFE5" width="100%" height="100%"/></svg>');

  const tags = [];
  if (l.bedrooms) tags.push(l.bedrooms + ' ch.');
  if (l.bathrooms) tags.push(l.bathrooms + ' douche(s)');
  if (l.livingRooms) tags.push(l.livingRooms + ' salon(s)');
  if (l.hasWater) tags.push('Eau');
  if (l.hasElectricity) tags.push('Électricité');

  const rents = [];
  if (l.priceMonth) rents.push(Number(l.priceMonth).toLocaleString('fr-FR') + ' FCFA/mois');
  if (l.priceDay) rents.push(Number(l.priceDay).toLocaleString('fr-FR') + ' FCFA/jour');
  if (l.priceNight) rents.push(Number(l.priceNight).toLocaleString('fr-FR') + ' FCFA/nuit');

  return (
    '<article class="home-card bg-white rounded-2xl overflow-hidden border border-light/50 shadow-sm">' +
      '<div class="relative h-48 bg-slate-100 overflow-hidden">' +
        '<img src="' + (cover || ph) + '" class="w-full h-full object-cover" style="' + (isFree ? '' : 'filter:blur(7px);transform:scale(1.06)') + '" alt="">' +
        (isFree ? '' :
          '<div class="absolute inset-0 bg-primary/25 flex items-center justify-center">' +
            '<div class="w-12 h-12 rounded-xl bg-white shadow-md flex items-center justify-center">' + LOCK_SVG + '</div></div>') +
        '<span class="absolute top-3 left-3 bg-accent text-white text-xs font-medium px-2.5 py-1 rounded-lg">' + typeLabel + '</span>' +
        (isFree ? '<span class="absolute top-3 right-3 bg-green-600 text-white text-xs px-2.5 py-1 rounded-lg">Gratuit</span>' : '') +
        '<span class="absolute bottom-3 right-3 bg-primary/80 text-white text-xs px-2 py-1 rounded-lg">' + city + '</span>' +
      '</div>' +
      '<div class="p-4">' +
        '<h3 class="font-semibold text-primary text-sm">' + typeLabel + ' – ' + (l.neighborhood || '') + '</h3>' +
        '<p class="text-xs text-secondary mb-2">Quartier ' + (l.neighborhood || '—') + ' · ' + city + '</p>' +
        (tags.length ? '<div class="flex flex-wrap gap-1 mb-2">' + tags.map(function (tg) {
          return '<span class="text-[11px] bg-bg text-secondary px-2 py-0.5 rounded">' + tg + '</span>';
        }).join('') + '</div>' : '') +
        (rents.length ? '<p class="text-xs font-medium text-primary mb-1">' + rents.join(' · ') + '</p>' : '') +
        (l.description ? '<p class="text-xs text-secondary line-clamp-2 mb-2">' + String(l.description).replace(/</g, '&lt;') + '</p>' : '') +
        '<div class="flex justify-between items-center pt-2 border-t border-light/50">' +
          '<span class="text-accent font-semibold text-sm">' + price + '</span>' +
          (isFree
            ? '<a href="login.html" class="text-xs font-semibold text-accent">Se connecter →</a>'
            : '<a href="register.html?role=tenant" class="text-xs font-semibold text-accent">S\'inscrire →</a>') +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

async function loadHomeListings() {
  const track = document.getElementById('homeListings');
  if (!track) return;
  track.innerHTML = '<p class="text-secondary text-center py-8 col-span-full">Chargement des annonces…</p>';
  try {
    const apiRoot = (typeof API_BASE !== 'undefined' ? API_BASE : 'https://lookforhome-backend-production.up.railway.app/api');
    const res = await fetch(apiRoot + '/listings?limit=30');
    const data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.error || 'API');
    const list = data.listings || [];
    if (!list.length) {
      track.innerHTML = '<p class="text-secondary text-center py-8 col-span-full">Aucune annonce publiée.</p>';
      return;
    }
    track.className = 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5 px-2 sm:px-0';
    track.innerHTML = list.map(buildCard).join('');
  } catch (err) {
    track.innerHTML = '<p class="text-secondary text-center py-8 col-span-full">Impossible de charger les annonces. Vérifiez que le backend est en ligne.</p>';
  }
}
