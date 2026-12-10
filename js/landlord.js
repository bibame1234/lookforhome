/* ========================================
   LookForHome – Dashboard Bailleur (backend)
   ======================================== */

const TYPE_MAP = {
  chambre_moderne: 'CHAMBRE_MODERNE',
  chambre_simple: 'CHAMBRE_SIMPLE',
  studio_moderne: 'STUDIO_MODERNE',
  studio_simple: 'STUDIO_SIMPLE',
  appartement_moderne: 'APPARTEMENT_MODERNE',
  appartement_simple: 'APPARTEMENT_SIMPLE',
  local_commerce: 'LOCAL_COMMERCE',
  local_autre: 'LOCAL_AUTRE',
};

const TYPE_LABELS = {
  CHAMBRE_MODERNE: 'Chambre moderne',
  CHAMBRE_SIMPLE: 'Chambre simple',
  STUDIO_MODERNE: 'Studio moderne',
  STUDIO_SIMPLE: 'Studio simple',
  APPARTEMENT_MODERNE: 'Appartement moderne',
  APPARTEMENT_SIMPLE: 'Appartement simple',
  LOCAL_COMMERCE: 'Local pour commerce',
  LOCAL_AUTRE: 'Local pour autre activité',
};


const CONTRACT_KEY = 'lfh_landlord_contract_v1';

function ensureToastStyles() {
  if (document.getElementById('lfh-toast-style')) return;
  const s = document.createElement('style');
  s.id = 'lfh-toast-style';
  s.textContent = `
    #lfh-toast-root{position:fixed;top:1rem;right:1rem;z-index:9999;display:flex;flex-direction:column;gap:.6rem;max-width:22rem}
    .lfh-toast{background:linear-gradient(135deg,#0A1931,#1A3D63);color:#F6FAFD;border:1px solid #4A7FA7;border-radius:1rem;padding:.9rem 1.1rem;box-shadow:0 12px 40px rgba(10,25,49,.35);font-size:.875rem;line-height:1.4;animation:lfhIn .25s ease}
    .lfh-toast.ok{border-color:#4A7FA7;background:linear-gradient(135deg,#1A3D63,#0A1931)}
    .lfh-toast.err{border-color:#f87171;background:linear-gradient(135deg,#1A3D63,#3f1d1d)}
    .lfh-toast .t-title{font-weight:600;color:#B3CFE5;margin-bottom:.2rem}
    @keyframes lfhIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
    #lfh-wait-overlay{position:fixed;inset:0;z-index:9998;background:rgba(10,25,49,.55);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:1rem}
    #lfh-wait-overlay .box{background:#F6FAFD;border-radius:1.25rem;padding:1.5rem 1.75rem;max-width:22rem;text-align:center;box-shadow:0 20px 50px rgba(10,25,49,.3);border:1px solid #B3CFE5}
    #lfh-wait-overlay .spin{width:2rem;height:2rem;border:3px solid #B3CFE5;border-top-color:#4A7FA7;border-radius:50%;margin:0 auto .9rem;animation:lfhSpin .8s linear infinite}
    @keyframes lfhSpin{to{transform:rotate(360deg)}}
    #lfh-contract-modal{position:fixed;inset:0;z-index:10000;background:rgba(10,25,49,.6);display:flex;align-items:center;justify-content:center;padding:1rem}
    #lfh-contract-modal .panel{background:#F6FAFD;border-radius:1.25rem;max-width:32rem;width:100%;max-height:90vh;overflow:auto;padding:1.5rem;border:1px solid #B3CFE5;box-shadow:0 25px 60px rgba(10,25,49,.35)}
    #lfh-contract-modal h2{color:#0A1931;font-size:1.15rem;font-weight:700;margin-bottom:.75rem}
    #lfh-contract-modal .body{color:#1A3D63;font-size:.875rem;line-height:1.55;white-space:pre-line}
    #lfh-contract-modal label{display:flex;align-items:flex-start;gap:.5rem;margin-top:1rem;font-size:.875rem;color:#0A1931}
    #lfh-contract-modal button{margin-top:1rem;width:100%;padding:.75rem;border-radius:.75rem;background:#4A7FA7;color:#fff;font-weight:600}
    #lfh-contract-modal button:disabled{opacity:.45;cursor:not-allowed}
  `;
  document.head.appendChild(s);
}

function showToast(message, type) {
  ensureToastStyles();
  let root = document.getElementById('lfh-toast-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'lfh-toast-root';
    document.body.appendChild(root);
  }
  const el = document.createElement('div');
  el.className = 'lfh-toast ' + (type === 'err' ? 'err' : 'ok');
  el.innerHTML = '<div class="t-title">LookForHome</div><div></div>';
  el.lastChild.textContent = message;
  root.appendChild(el);
  setTimeout(() => { el.remove(); }, 4500);
}

function showWait(msg) {
  ensureToastStyles();
  let o = document.getElementById('lfh-wait-overlay');
  if (!o) {
    o = document.createElement('div');
    o.id = 'lfh-wait-overlay';
    o.innerHTML = '<div class="box"><div class="spin"></div><p class="msg text-sm" style="color:#0A1931;font-weight:600"></p></div>';
    document.body.appendChild(o);
  }
  o.querySelector('.msg').textContent = msg || 'Veuillez patienter, votre logement est en cours de soumission…';
  o.style.display = 'flex';
}
function hideWait() {
  const o = document.getElementById('lfh-wait-overlay');
  if (o) o.style.display = 'none';
}

function showLandlordContract() {
  if (localStorage.getItem(CONTRACT_KEY) === '1') return;
  ensureToastStyles();
  if (document.getElementById('lfh-contract-modal')) return;
  const m = document.createElement('div');
  m.id = 'lfh-contract-modal';
  m.innerHTML = `
    <div class="panel">
      <h2>Contrat avec les bailleurs – LookForHome</h2>
      <div class="body">Bienvenue sur LookForHome.

En publiant des annonces sur la plateforme, vous vous engagez à :
1. Fournir des informations exactes et à jour sur vos logements (type, quartier, équipements, photos).
2. Ne pas publier de contenus frauduleux, trompeurs ou illégaux.
3. Respecter les locataires et répondre de manière professionnelle via WhatsApp.
4. Accepter que LookForHome puisse valider, refuser ou retirer une annonce non conforme.
5. Reconnaître que les frais de mise en relation / visite éventuels sont définis par l’administration de la plateforme.
6. Ne pas contourner les règles de la plateforme pour contourner les frais légitimes.

LookForHome agit comme intermédiaire de mise en relation et n’est pas partie au contrat de location entre vous et le locataire.

En cliquant sur « Je signe et j’accepte le contrat », vous confirmez avoir lu et accepté ces conditions.</div>
      <label><input type="checkbox" id="lfh-contract-check"> J’ai lu le contrat et j’accepte ses termes</label>
      <button type="button" id="lfh-contract-btn" disabled>Je signe et j’accepte le contrat</button>
    </div>`;
  document.body.appendChild(m);
  const chk = document.getElementById('lfh-contract-check');
  const btn = document.getElementById('lfh-contract-btn');
  chk.addEventListener('change', () => { btn.disabled = !chk.checked; });
  btn.addEventListener('click', () => {
    localStorage.setItem(CONTRACT_KEY, '1');
    m.remove();
    showToast('Contrat accepté. Bienvenue parmi les bailleurs LookForHome.', 'ok');
  });
}


const STATUS_LABELS = {
  PENDING: { text: 'En attente', class: 'bg-yellow-100 text-yellow-800' },
  PUBLISHED: { text: 'Publié', class: 'bg-green-100 text-green-800' },
  REJECTED: { text: 'Rejeté', class: 'bg-red-100 text-red-800' },
  ARCHIVED: { text: 'Archivé', class: 'bg-gray-100 text-gray-800' },
};

document.addEventListener('DOMContentLoaded', () => {
  // Vérifier la connexion
  if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
    return;
  }

  displayUserName();
  showLandlordContract();

  // ---------- Onglets ----------
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('bg-accent', 'text-white');
        b.classList.add('text-secondary');
      });
      btn.classList.add('bg-accent', 'text-white');
      btn.classList.remove('text-secondary');

      document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
      document.getElementById('tab-' + btn.dataset.tab).classList.remove('hidden');

      if (btn.dataset.tab === 'mysubs') loadMySubmissions();
      if (btn.dataset.tab === 'profile') loadProfile();
    });
  });

  // ---------- Champs conditionnels ----------
  const housingType = document.getElementById('housingType');
  const roomsFields = document.getElementById('roomsFields');

  if (housingType && roomsFields) {
    housingType.addEventListener('change', () => {
      const val = housingType.value;
      const show = ['studio_moderne', 'studio_simple', 'appartement_moderne', 'appartement_simple'].includes(val);
      roomsFields.classList.toggle('hidden', !show);
    });
  }


  // ---------- Prévisualisation photos (max 10) ----------
  let selectedFiles = [];
  const photosInput = document.getElementById('photos');
  const photoPreview = document.getElementById('photoPreview');
  const photoCount = document.getElementById('photoCount');
  const photoCountNum = document.getElementById('photoCountNum');

  if (photosInput) {
    photosInput.addEventListener('change', () => {
      const newFiles = Array.from(photosInput.files || []);
      selectedFiles = [...selectedFiles, ...newFiles].slice(0, 10);
      renderPhotoPreview();
      // Reset input pour pouvoir re-sélectionner les mêmes fichiers
      photosInput.value = '';
    });
  }

  function renderPhotoPreview() {
    if (!photoPreview) return;
    photoPreview.innerHTML = selectedFiles.map((file, i) => {
      const url = URL.createObjectURL(file);
      return `
        <div class="relative aspect-square rounded-lg overflow-hidden border border-light group">
          <img src="${url}" class="w-full h-full object-cover" alt="">
          <button type="button" data-idx="${i}" class="remove-photo absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-90 hover:opacity-100">×</button>
        </div>
      `;
    }).join('');

    if (photoCount && photoCountNum) {
      photoCountNum.textContent = selectedFiles.length;
      photoCount.classList.toggle('hidden', selectedFiles.length === 0);
    }

    photoPreview.querySelectorAll('.remove-photo').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedFiles.splice(Number(btn.dataset.idx), 1);
        renderPhotoPreview();
      });
    });
  }

  // ---------- Compteur de mots ----------
  const desc = document.getElementById('description');
  const wordCount = document.getElementById('wordCount');
  if (desc && wordCount) {
    desc.addEventListener('input', () => {
      const words = desc.value.trim().split(/\s+/).filter(w => w).length;
      wordCount.textContent = words;
      wordCount.classList.toggle('text-red-600', words > 250);
    });
  }

  // ---------- Soumission ----------
  const listingForm = document.getElementById('listingForm');
  if (listingForm) {
    listingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const typeUI = housingType.value;
      const type = TYPE_MAP[typeUI];
      if (!type) {
        alert('Veuillez sélectionner un type de logement.');
        return;
      }

      const selects = roomsFields.querySelectorAll('select');
      const bedrooms = selects[0]?.value ? Number(selects[0].value) : null;
      const bathrooms = selects[1]?.value ? Number(selects[1].value) : null;
      const livingRooms = selects[2]?.value ? Number(selects[2].value) : null;

      const waterSelect = listingForm.querySelectorAll('.grid.sm\\:grid-cols-2 select')[0]
        || listingForm.querySelectorAll('select')[1];
      // Plus fiable : trouver par label parent
      const allSelects = listingForm.querySelectorAll('select');
      // housingType = 0, then rooms 1-3 if visible, then water, electricity
      let waterVal = 'oui';
      let elecVal = 'oui';
      const formSelects = Array.from(listingForm.querySelectorAll('select'));
      // Derniers selects avant description : eau et électricité
      const eauElec = formSelects.filter(s => s.id !== 'housingType' && !roomsFields.contains(s));
      if (eauElec.length >= 2) {
        waterVal = eauElec[0].value;
        elecVal = eauElec[1].value;
      }

      const neighborhood = listingForm.querySelector('input[placeholder*="Akwa"]')?.value?.trim()
        || listingForm.querySelector('input[type="text"]')?.value?.trim();
      const description = desc?.value?.trim() || '';

      if (!neighborhood || !description) {
        alert('Quartier et description sont obligatoires.');
        return;
      }

      const btn = listingForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Envoi...';
      showWait('Veuillez patienter, votre logement est en cours de soumission…');

      try {
        // Upload des photos d'abord (max 10)
        let imageUrls = [];
        if (selectedFiles.length > 0) {
          btn.textContent = 'Upload photos...';
          const uploadResult = await UploadAPI.images(selectedFiles);
          imageUrls = uploadResult.images || [];
        }

        btn.textContent = 'Envoi...';
        await ListingsAPI.submit({
          type,
          bedrooms,
          bathrooms,
          livingRooms,
          hasWater: waterVal === 'oui',
          hasElectricity: elecVal === 'oui',
          neighborhood,
          description,
          images: imageUrls,
          priceMonth: document.getElementById('priceMonth')?.value || null,
          priceDay: document.getElementById('priceDay')?.value || null,
          priceNight: document.getElementById('priceNight')?.value || null,
        });

        hideWait();
        showToast('Soumission envoyée avec succès ! Elle sera examinée par l’équipe admin.', 'ok');
        listingForm.reset();
        roomsFields.classList.add('hidden');
        selectedFiles = [];
        renderPhotoPreview();
        if (wordCount) wordCount.textContent = '0';
      } catch (err) {
        hideWait();
        showToast('Erreur : ' + (err.message || 'Impossible d’envoyer la soumission'), 'err');
      } finally {
        hideWait();
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  }
});

/**
 * Charge les soumissions du bailleur connecté
 */
async function loadMySubmissions() {
  const container = document.querySelector('#tab-mysubs .space-y-4')
    || document.querySelector('#tab-mysubs');

  if (!container) return;

  // Garder le titre h2
  const title = container.querySelector('h2');
  container.innerHTML = '';
  if (title) container.appendChild(title);
  else {
    const h2 = document.createElement('h2');
    h2.className = 'text-xl font-bold text-primary mb-6';
    h2.textContent = 'Mes soumissions';
    container.appendChild(h2);
  }

  const listDiv = document.createElement('div');
  listDiv.className = 'space-y-4';
  listDiv.innerHTML = '<p class="text-secondary text-sm">Chargement...</p>';
  container.appendChild(listDiv);

  try {
    const data = await ListingsAPI.mySubmissions();
    const listings = data.listings || [];

    if (listings.length === 0) {
      listDiv.innerHTML = '<p class="text-secondary text-sm">Aucune soumission pour le moment.</p>';
      return;
    }

    listDiv.innerHTML = listings.map(l => {
      const status = STATUS_LABELS[l.status] || { text: l.status, class: 'bg-gray-100 text-gray-800' };
      const date = new Date(l.createdAt).toLocaleDateString('fr-FR');
      return `
        <div class="bg-white rounded-2xl border border-light/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs font-medium ${status.class} px-2 py-0.5 rounded-full">${status.text}</span>
              <span class="text-sm text-secondary">${TYPE_LABELS[l.type] || l.type} · ${l.neighborhood}</span>
            </div>
            <p class="text-sm text-secondary">Soumis le ${date}</p>
          </div>
          <div class="flex gap-2">
            <button onclick="deleteSubmission('${l.id}')" class="px-4 py-2 text-sm font-medium rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition">
              Supprimer
            </button>
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    listDiv.innerHTML = `<p class="text-red-600 text-sm">Erreur : ${err.message}</p>`;
  }
}

/**
 * Supprime une soumission
 */
async function deleteSubmission(id) {
  if (!confirm('Supprimer cette soumission ?')) return;
  try {
    await ListingsAPI.remove(id);
    alert('Soumission supprimée.');
    loadMySubmissions();
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
}

/**
 * Affiche le profil
 */
function loadProfile() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const tab = document.getElementById('tab-profile');
    if (!tab) return;

    const rows = tab.querySelectorAll('.flex.justify-between');
    // On remplit dynamiquement si possible
    const container = tab.querySelector('.space-y-4');
    if (container) {
      container.innerHTML = `
        <div class="flex justify-between py-2 border-b border-light"><span class="text-secondary">Nom</span><span class="font-medium">${user.name || '—'}</span></div>
        <div class="flex justify-between py-2 border-b border-light"><span class="text-secondary">Email</span><span class="font-medium">${user.email || '—'}</span></div>
        <div class="flex justify-between py-2 border-b border-light"><span class="text-secondary">Sexe</span><span class="font-medium">${user.gender || '—'}</span></div>
        <div class="flex justify-between py-2 border-b border-light"><span class="text-secondary">WhatsApp</span><span class="font-medium">${user.whatsapp || '—'}</span></div>
      `;
    }
  } catch (e) {}
}
