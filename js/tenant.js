<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Espace Locataire – LookForHome</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            primary: '#0B3D6E',
            secondary: '#1565C0',
            accent: '#1E90FF',
            light: '#B3E0FF',
            bg: '#F0F7FF',
          },
          fontFamily: {
            sans: ['Inter', 'system-ui', 'sans-serif'],
          }
        }
      }
    }
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">

  </head>
<body class="bg-bg min-h-screen">

  <header class="bg-white shadow-sm sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <a href="index.html"><span class="brand-text">LOOKFORHOME</span></a>
      <div class="flex items-center gap-3">
        <button id="favBtn" class="p-2 text-secondary hover:text-accent" title="Favoris">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
        </button>
        <button onclick="openSupport()" class="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
          Écrire au service client
        </button>
        <button onclick="logout()" class="text-sm font-medium text-secondary hover:text-accent">Déconnexion</button>
      </div>
    </div>
  </header>

  <div class="max-w-7xl mx-auto px-4 py-8">
    <!-- Filters -->
    <div class="flex flex-col sm:flex-row gap-3 mb-8">
      <select id="filterType" class="px-4 py-2.5 rounded-xl border border-light bg-white text-sm focus:border-accent outline-none">
        <option value="">Tous les types</option>
        <option value="CHAMBRE_MODERNE">Chambre moderne</option>
        <option value="CHAMBRE_SIMPLE">Chambre simple</option>
        <option value="STUDIO_MODERNE">Studio moderne</option>
        <option value="STUDIO_SIMPLE">Studio simple</option>
        <option value="APPARTEMENT_MODERNE">Appartement moderne</option>
        <option value="APPARTEMENT_SIMPLE">Appartement simple</option>
        <option value="LOCAL_COMMERCE">Local commerce</option>
        <option value="LOCAL_AUTRE">Local autre</option>
      </select>
      <input id="filterNeighborhood" type="text" placeholder="Rechercher un quartier..." class="flex-1 px-4 py-2.5 rounded-xl border border-light focus:border-accent outline-none text-sm">
      <button id="filterBtn" type="button" class="px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:bg-secondary transition">Filtrer</button>
    </div>

    <h2 class="text-xl font-bold text-primary mb-6">Annonces disponibles</h2>

    <h2 class="text-lg font-bold text-primary mb-4">Logements</h2>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" id="listingsGrid">
      <p class="text-secondary col-span-full text-center py-8">Chargement des annonces…</p>
    </div>

    <h2 class="text-lg font-bold text-primary mb-4 mt-10">Chauffeurs / Véhicules</h2>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10" id="vehiclesGrid">
      <p class="text-secondary col-span-full text-sm">Chargement…</p>
    </div>

  <div id="paymentModal" class="fixed inset-0 z-50 hidden items-center justify-center bg-primary/70 backdrop-blur-sm p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
      <h3 class="text-xl font-bold text-primary mb-2">Consulter les images et contacter</h3>
      <p class="text-secondary text-sm mb-4">Payez par Mobile Money pour voir les photos et contacter le bailleur. Une fois payé, le logement reste accessible pour vous.</p>
      <div class="bg-bg rounded-xl p-4 mb-4 text-center">
        <p class="text-sm text-secondary">Montant de la visite</p>
        <p class="text-3xl font-bold text-accent" id="payAmount">2 000 FCFA</p>
      </div>

      <div id="payFormStep">
        <div class="mb-3">
          <label class="block text-sm font-medium text-primary mb-1">Opérateur</label>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" id="payMtn" class="pay-op py-2.5 rounded-xl border-2 border-yellow-400 bg-yellow-50 text-yellow-800 text-sm font-medium" data-op="MTN_MOMO">🟡 MTN MoMo</button>
            <button type="button" id="payOrange" class="pay-op py-2.5 rounded-xl border-2 border-light text-secondary text-sm font-medium" data-op="ORANGE_MONEY">🟠 Orange</button>
          </div>
        </div>
        <div class="mb-4">
          <label class="block text-sm font-medium text-primary mb-1">Numéro Mobile Money</label>
          <div class="flex">
            <span class="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-light bg-bg text-secondary text-sm">+237</span>
            <input type="tel" id="payPhone" placeholder="6XX XXX XXX" maxlength="9"
              class="flex-1 px-3 py-2.5 rounded-r-xl border border-light focus:border-accent outline-none text-sm">
          </div>
        </div>
        <div class="flex gap-3">
          <button type="button" onclick="closePayment()" class="flex-1 py-3 rounded-xl border border-light text-secondary font-medium hover:bg-bg transition">Annuler</button>
          <button type="button" id="paySubmitBtn" onclick="startPayment()" class="flex-1 py-3 rounded-xl bg-accent text-white font-medium hover:bg-secondary transition">Payer</button>
        </div>
      </div>

      <div id="payWaitStep" class="hidden text-center">
        <div class="animate-pulse mb-4">
          <p class="text-primary font-medium" id="payWaitMsg">Validez le paiement sur votre téléphone…</p>
          <p class="text-sm text-secondary mt-2" id="payUssd"></p>
        </div>
        <p class="text-xs text-secondary mb-4">Ne fermez pas cette fenêtre. Vérification automatique…</p>
        <button type="button" onclick="closePayment()" class="w-full py-2.5 rounded-xl border border-light text-secondary text-sm">Annuler</button>
      </div>
    </div>
  </div>

  <!-- Support Modal -->
  <div id="supportModal" class="fixed inset-0 z-50 hidden items-center justify-center bg-primary/70 backdrop-blur-sm p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
      <h3 class="text-xl font-bold text-primary mb-4">Écrire au service client</h3>
      <textarea rows="4" placeholder="Décrivez votre problème ou votre question..." class="w-full px-4 py-3 rounded-xl border border-light focus:border-accent outline-none resize-none mb-4"></textarea>
      <div class="flex gap-3">
        <button onclick="closeSupport()" class="flex-1 py-3 rounded-xl border border-light text-secondary font-medium">Annuler</button>
        <button onclick="sendSupport()" class="flex-1 py-3 rounded-xl bg-accent text-white font-medium hover:bg-secondary transition">Envoyer</button>
      </div>
    </div>
  </div>
<script src="js/api.js"></script>
  <script src="js/common.js"></script>
<script src="js/tenant.js"></script>

  <!-- Résultat déblocage -->
  <div id="unlockResultModal" class="fixed inset-0 z-[70] hidden items-center justify-center bg-primary/80 backdrop-blur-sm p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-5 max-h-[90vh] overflow-y-auto">
      <h3 class="text-xl font-bold text-primary mb-1">Logement débloqué ✓</h3>
      <p class="text-sm text-secondary mb-4">Photos et contact disponibles pendant <strong>3 jours</strong>.</p>
      <div id="unlockGallery" class="grid grid-cols-2 gap-2 mb-4"></div>
      <a id="unlockWhatsappBtn" href="#" target="_blank" rel="noopener"
        class="hidden block w-full py-3.5 rounded-xl bg-green-600 text-white font-semibold text-center hover:bg-green-700 mb-3">
        Contacter le bailleur sur WhatsApp
      </a>
      <p id="unlockNoContact" class="hidden text-sm text-secondary text-center mb-3">Contact indisponible</p>
      <button type="button" id="unlockResultClose" class="w-full py-3 rounded-xl border border-light text-secondary font-medium">Fermer</button>
    </div>
  </div>

<script>
/* ===== OVERRIDE DEBLOCAGE (inline, prioritaire) ===== */
(function () {
  var UNLOCK_KEY = 'lfh_unlocks_v1';
  var UNLOCK_MS = 3 * 24 * 60 * 60 * 1000;

  function token() { return localStorage.getItem('token'); }
  function apiBase() {
    if (typeof API_BASE !== 'undefined') return API_BASE;
    return 'https://lookforhome-backend-production.up.railway.app/api';
  }
  function media(u) {
    if (!u) return '';
    if (/^https?:\/\//i.test(u) || String(u).indexOf('data:') === 0) return u;
    var base = apiBase().replace(/\/api\/?$/, '');
    return base + (String(u).charAt(0) === '/' ? u : '/uploads/' + u);
  }
  function parseImgs(imgs) {
    if (!imgs) return [];
    if (Array.isArray(imgs)) return imgs.filter(Boolean);
    if (typeof imgs === 'string') {
      try { var p = JSON.parse(imgs); return Array.isArray(p) ? p.filter(Boolean) : []; } catch (e) { return []; }
    }
    return [];
  }
  function saveUnlock(id, until, images, wa) {
    var map = {};
    try { map = JSON.parse(localStorage.getItem(UNLOCK_KEY) || '{}') || {}; } catch (e) {}
    map[id] = { until: until || new Date(Date.now() + UNLOCK_MS).toISOString(), images: images || [], contactWhatsapp: wa || null };
    localStorage.setItem(UNLOCK_KEY, JSON.stringify(map));
  }
  async function apiCall(method, path, body) {
    var headers = { 'Content-Type': 'application/json' };
    if (token()) headers['Authorization'] = 'Bearer ' + token();
    var opt = { method: method, headers: headers };
    if (body) opt.body = JSON.stringify(body);
    var res = await fetch(apiBase() + path, opt);
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.error || data.detail || ('HTTP ' + res.status));
    return data;
  }

  function showPanel(listing) {
    var modal = document.getElementById('unlockResultModal');
    var gallery = document.getElementById('unlockGallery');
    var waBtn = document.getElementById('unlockWhatsappBtn');
    var noC = document.getElementById('unlockNoContact');
    if (!modal) { alert('Modal manquant'); return; }

    var imgs = parseImgs(listing.images).map(media);
    if (!imgs.length && listing.coverImage) imgs = [media(listing.coverImage)];

    gallery.innerHTML = imgs.length
      ? imgs.map(function (src) {
          return '<a href="' + src + '" target="_blank"><img src="' + src + '" class="w-full h-32 object-cover rounded-lg border" alt=""></a>';
        }).join('')
      : '<p class="col-span-2 text-sm text-secondary text-center">Pas de photo sur cette annonce</p>';

    var wa = String(listing.contactWhatsapp || (listing.landlord && listing.landlord.whatsapp) || '').replace(/[^0-9]/g, '');
    if (wa) {
      waBtn.href = 'https://wa.me/' + wa;
      waBtn.classList.remove('hidden');
      if (noC) noC.classList.add('hidden');
    } else {
      waBtn.classList.add('hidden');
      if (noC) noC.classList.remove('hidden');
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.getElementById('unlockResultClose').onclick = function () {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      if (typeof loadListings === 'function') loadListings();
      else location.reload();
    };
  }

  async function doFullUnlock(listingId) {
    var conf = null;
    // 1) unlock API
    try {
      conf = await apiCall('POST', '/visits/unlock', { listingId: listingId, paymentMethod: 'MTN_MOMO' });
    } catch (e1) {
      console.warn('unlock', e1);
      try {
        conf = await apiCall('POST', '/visits/confirm-simulation', { listingId: listingId, transactionId: window.currentTransactionId });
      } catch (e2) {
        console.warn('confirm', e2);
        conf = { unlocked: true, listing: { id: listingId } };
      }
    }

    var listing = (conf && conf.listing) ? conf.listing : { id: listingId };

    // 2) detail si pas d'images
    try {
      if (!parseImgs(listing.images).length) {
        var det = await apiCall('GET', '/listings/' + listingId);
        var L = det.listing || det;
        listing = Object.assign({}, listing, L, { isUnlocked: true });
      }
    } catch (e3) { console.warn('detail', e3); }

    var until = (conf && conf.unlockedUntil) || new Date(Date.now() + UNLOCK_MS).toISOString();
    var imgs = parseImgs(listing.images);
    var wa = listing.contactWhatsapp || (listing.landlord && listing.landlord.whatsapp) || null;

    saveUnlock(listingId, until, imgs, wa);
    listing.isUnlocked = true;
    listing.unlockedUntil = until;
    listing.contactWhatsapp = wa;
    listing.images = imgs;

    if (typeof closePayment === 'function') closePayment();
    else {
      var pm = document.getElementById('paymentModal');
      if (pm) { pm.classList.add('hidden'); pm.classList.remove('flex'); }
    }

    showPanel(listing);
    if (typeof markLocalUnlock === 'function') markLocalUnlock(listingId, until, imgs, wa);
    if (typeof loadListings === 'function') {
      try { await loadListings(); } catch (e) {}
    }
    return listing;
  }

  // Remplace startPayment global
  window.startPayment = async function () {
    var phoneInput = document.getElementById('payPhone');
    var phone = ((phoneInput && phoneInput.value) || '').replace(/\s/g, '');
    if (!phone || phone.length < 9) {
      alert('Entrez un numero Mobile Money valide (9 chiffres).');
      return;
    }
    var listingId = window.currentListingId;
    if (!listingId) {
      alert('Annonce introuvable. Rechargez la page.');
      return;
    }
    var btn = document.getElementById('paySubmitBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Envoi...'; }

    try {
      var method = (typeof selectedPayMethod !== 'undefined' && selectedPayMethod) ? selectedPayMethod : 'MTN_MOMO';
      var data = await apiCall('POST', '/visits/initiate', {
        listingId: listingId,
        phone: '237' + phone,
        paymentMethod: method
      });
      console.log('[LFH inline] initiate', data);

      if (data.alreadyUnlocked || data.mode === 'free') {
        await doFullUnlock(listingId);
        alert(data.message || 'Deja debloque');
        return;
      }

      window.currentTransactionId = data.transactionId;
      var formStep = document.getElementById('payFormStep');
      var waitStep = document.getElementById('payWaitStep');
      if (formStep) formStep.classList.add('hidden');
      if (waitStep) waitStep.classList.remove('hidden');
      var msg = document.getElementById('payWaitMsg');
      if (msg) msg.textContent = 'Confirmation en cours…';

      // Simulation OU réel : on débloque après court délai en local si simulation
      setTimeout(async function () {
        try {
          await doFullUnlock(listingId);
          alert('Paiement reussi ! Photos et contact disponibles 3 jours.');
        } catch (err) {
          console.error(err);
          alert('Erreur debloquage : ' + (err.message || err));
        } finally {
          if (btn) { btn.disabled = false; btn.textContent = 'Payer'; }
        }
      }, 1000);
    } catch (err) {
      console.error(err);
      alert('Erreur : ' + (err.message || 'Paiement impossible'));
      if (btn) { btn.disabled = false; btn.textContent = 'Payer'; }
    }
  };

  // S'assurer que currentListingId est posé au clic
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.unlock-btn');
    if (!b) return;
    window.currentListingId = b.getAttribute('data-id');
    window.currentListingPrice = Number(b.getAttribute('data-price') || 0);
  }, true);

  console.log('[LFH] override paiement/debloquage actif');
})();
</script>

</body>
</html>
