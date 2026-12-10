/* ========================================
   LookForHome – Dashboard Admin (backend)
   ======================================== */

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

const TYPE_MAP = {
  'Chambre moderne': 'CHAMBRE_MODERNE',
  'Chambre simple': 'CHAMBRE_SIMPLE',
  'Studio moderne': 'STUDIO_MODERNE',
  'Studio simple': 'STUDIO_SIMPLE',
  'Appartement moderne': 'APPARTEMENT_MODERNE',
  'Appartement simple': 'APPARTEMENT_SIMPLE',
  'Local pour commerce': 'LOCAL_COMMERCE',
  'Local pour autre activité': 'LOCAL_AUTRE',
};

document.addEventListener('DOMContentLoaded', () => {
  if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
    return;
  }

  // Afficher le nom
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const el = document.querySelector('header .text-sm.text-light');
    if (el && user.name) el.textContent = 'Admin · ' + user.name;
  } catch (e) {}

  // Onglets
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('bg-accent', 'text-white');
        b.classList.add('text-secondary');
      });
      btn.classList.add('bg-accent', 'text-white');
      btn.classList.remove('text-secondary');

      document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
      const target = document.getElementById('tab-' + btn.dataset.tab);
      if (target) target.classList.remove('hidden');

      // Charger les données selon l'onglet
      if (btn.dataset.tab === 'submissions') loadSubmissions();
      if (btn.dataset.tab === 'listings') loadPublished();
      if (btn.dataset.tab === 'landlords') loadLandlords();
      if (btn.dataset.tab === 'tenants') loadTenants();
      if (btn.dataset.tab === 'visits') loadVisits();
      if (btn.dataset.tab === 'settings') loadSettings();
      if (btn.dataset.tab === 'vehicles') loadVehiclesAdmin();
    });
  });



  // ---------- Photos admin (max 10) – même système que bailleur ----------
  let selectedAdminFiles = [];

  const adminPhotosInput = document.getElementById('adminPhotos');
  if (adminPhotosInput) {
    adminPhotosInput.addEventListener('change', () => {
      const news = Array.from(adminPhotosInput.files || []);
      selectedAdminFiles = selectedAdminFiles.concat(news).slice(0, 10);
      renderAdminPreview();
      adminPhotosInput.value = '';
    });
  }

  function renderAdminPreview() {
    const box = document.getElementById('adminPhotoPreview');
    const count = document.getElementById('adminPhotoCount');
    const num = document.getElementById('adminPhotoCountNum');
    if (!box) return;
    box.innerHTML = selectedAdminFiles.map((f, i) => {
      const url = URL.createObjectURL(f);
      return '<div class="relative aspect-square rounded-lg overflow-hidden border border-light">' +
        '<img src="' + url + '" class="w-full h-full object-cover" alt="">' +
        '<button type="button" data-idx="' + i + '" class="admin-remove-photo absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">×</button>' +
        '</div>';
    }).join('');
    if (num) num.textContent = selectedAdminFiles.length;
    if (count) count.classList.toggle('hidden', selectedAdminFiles.length === 0);
    box.querySelectorAll('.admin-remove-photo').forEach(btn => {
      btn.onclick = () => {
        selectedAdminFiles.splice(Number(btn.dataset.idx), 1);
        renderAdminPreview();
      };
    });
  }

  // ---------- Formulaire publier (comme bailleur) ----------
  const publishForm = document.getElementById('adminListingForm') || document.querySelector('#tab-publish form');
  if (publishForm) {
    publishForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const type = (document.getElementById('adminHousingType') || {}).value;
      if (!type) {
        alert('Sélectionnez un type de logement.');
        return;
      }

      const neighborhood = (document.getElementById('adminNeighborhood') || {}).value.trim();
      const description = (document.getElementById('adminDescription') || {}).value.trim();
      if (!neighborhood || !description) {
        alert('Quartier et description obligatoires.');
        return;
      }

      const bed = (document.getElementById('adminBedrooms') || {}).value;
      const bath = (document.getElementById('adminBathrooms') || {}).value;
      const liv = (document.getElementById('adminLivingRooms') || {}).value;
      const water = (document.getElementById('adminWater') || {}).value;
      const elec = (document.getElementById('adminElectricity') || {}).value;
      const freeEl = document.getElementById('adminVisitFree');
      const rawPrice = (document.getElementById('adminVisitPrice') || {}).value;
      const visitPrice = (freeEl && freeEl.checked) ? 0 : (rawPrice === '' || rawPrice === undefined ? 2000 : Number(rawPrice));

      const btn = publishForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Envoi...';

      try {
        let imageUrls = [];
        if (selectedAdminFiles.length > 0) {
          btn.textContent = 'Upload photos...';
          const up = await UploadAPI.images(selectedAdminFiles);
          imageUrls = up.images || [];
        }

        btn.textContent = 'Publication...';
        const pm = document.getElementById('adminPriceMonth');
        const pd = document.getElementById('adminPriceDay');
        const pn = document.getElementById('adminPriceNight');
        await AdminAPI.publish({
          type: type,
          bedrooms: bed ? Number(bed) : null,
          bathrooms: bath ? Number(bath) : null,
          livingRooms: liv ? Number(liv) : null,
          hasWater: water !== 'non',
          hasElectricity: elec !== 'non',
          neighborhood: neighborhood,
          description: description,
          visitPrice: visitPrice,
          paymentLink: ((document.getElementById('adminPaymentLink') || {}).value || '').trim() || null,
          city: (document.getElementById('adminCity') || {}).value || 'SANGMELIMA',
          priceMonth: pm && pm.value !== '' ? Number(pm.value) : null,
          priceDay: pd && pd.value !== '' ? Number(pd.value) : null,
          priceNight: pn && pn.value !== '' ? Number(pn.value) : null,
          images: imageUrls,
        });

        alert('Logement publié avec succès !');
        publishForm.reset();
        selectedAdminFiles = [];
        renderAdminPreview();
        loadStats();
      } catch (err) {
        alert('Erreur : ' + (err.message || 'Publication impossible'));
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  }

  // Stats au démarrage
  loadStats();
});

async function loadStats() {
  try {
    const stats = await AdminAPI.stats();
    const cards = document.querySelectorAll('.grid.grid-cols-2.md\\:grid-cols-4 > div, .grid.grid-cols-2 > div');
    // Les 4 cartes stats
    const values = [stats.landlords, stats.tenants, stats.published, stats.visits];
    const valueEls = document.querySelectorAll('.text-2xl.font-bold');
    if (valueEls.length >= 4) {
      valueEls[0].textContent = stats.landlords;
      valueEls[1].textContent = stats.tenants;
      valueEls[2].textContent = stats.published;
      valueEls[3].textContent = stats.visits;
    }
  } catch (err) {
    console.error('Stats error:', err);
  }
}

async function loadSubmissions() {
  const tab = document.getElementById('tab-submissions');
  if (!tab) return;

  tab.innerHTML = `
    <h2 class="text-lg font-bold text-primary mb-4">Soumissions des bailleurs en attente</h2>
    <div id="subsContainer" class="space-y-4"><p class="text-sm text-secondary">Chargement...</p></div>
  `;

  try {
    const data = await AdminAPI.submissions();
    const list = data.submissions || [];
    const container = document.getElementById('subsContainer');

    if (list.length === 0) {
      container.innerHTML = '<p class="text-sm text-secondary">Aucune soumission en attente.</p>';
      return;
    }

    container.innerHTML = list.map(s => {
      const imgs = Array.isArray(s.images) ? s.images : [];
      const thumbs = imgs.length
        ? '<div class="flex gap-2 flex-wrap mt-3">' + imgs.map((src, i) =>
            '<label class="relative cursor-pointer">' +
            '<input type="radio" name="cover-' + s.id + '" value="' + i + '" ' + (i===0?'checked':'') + ' class="sr-only peer">' +
            '<img src="' + src + '" class="w-20 h-20 object-cover rounded-lg border-2 border-transparent peer-checked:border-accent" alt="">' +
            '<span class="absolute bottom-0 left-0 right-0 text-[10px] text-center bg-black/50 text-white peer-checked:bg-accent">Couverture</span>' +
            '</label>'
          ).join('') + '</div><p class="text-xs text-secondary mt-1">Cliquez une image pour la définir comme couverture</p>'
        : '<p class="text-xs text-secondary mt-2">Aucune photo</p>';
      return '<div class="bg-white rounded-xl border border-light/50 p-4" data-sub-id="' + s.id + '">' +
        '<p class="font-medium text-primary">' + (TYPE_LABELS[s.type] || s.type) + ' – ' + s.neighborhood + '</p>' +
        '<p class="text-sm text-secondary">Par ' + (s.submittedBy?.name || '—') + ' · ' + (s.submittedBy?.whatsapp || '—') + '</p>' +
        '<p class="text-xs text-secondary mt-1 whitespace-pre-wrap">' + (s.description || '') + '</p>' +
        thumbs +
        '<div class="flex flex-wrap gap-2 mt-3 items-center">' +
        '<div class="flex flex-wrap items-center gap-3 text-sm">' +
        '<label class="inline-flex items-center gap-1"><input type="radio" name="paymode-' + s.id + '" value="paid" class="sub-paymode" checked> Payant</label>' +
        '<label class="inline-flex items-center gap-1"><input type="radio" name="paymode-' + s.id + '" value="free" class="sub-paymode"> Gratuit</label>' +
        '<input type="number" class="sub-price w-28 px-2 py-1.5 border rounded-lg text-sm" placeholder="Prix FCFA" value="' + (s.visitPrice||2000) + '">' +
        '<input type="url" class="sub-paylink flex-1 min-w-[200px] px-2 py-1.5 border rounded-lg text-sm" placeholder="Lien paiement CamerPay (si payant)" value="">' +
        '<label class="text-xs text-secondary">Ville</label>' +
        '<select class="sub-city border rounded-lg px-2 py-1.5 text-sm">' +
        '<option value="SANGMELIMA">Sangmélima</option>' +
        '<option value="EBOLOWA">Ebolowa</option>' +
        '<option value="KRIBI">Kribi</option>' +
        '</select>' +
        '</div>' +
        '<button type="button" class="approve-sub px-3 py-1.5 text-sm rounded-lg bg-green-100 text-green-700" data-id="' + s.id + '">Approuver & Publier</button>' +
        '<button type="button" class="reject-sub px-3 py-1.5 text-sm rounded-lg bg-red-100 text-red-700" data-id="' + s.id + '">Rejeter</button>' +
        '</div></div>';
    }).join('');

    container.querySelectorAll('.approve-sub').forEach(btn => {
      btn.onclick = async () => {
        const card = btn.closest('[data-sub-id]');
        const payFree = card.querySelector('input.sub-paymode[value=free]:checked');
        const price = payFree ? 0 : Number(card.querySelector('.sub-price')?.value || 0);
        const cover = card.querySelector('input[name^=cover-]:checked');
        const coverIndex = cover ? Number(cover.value) : 0;
        try {
          const city = (card.querySelector('.sub-city') || {}).value || 'SANGMELIMA';
          const payLink = (card.querySelector('.sub-paylink') || {}).value || '';
          await AdminAPI.approve(btn.dataset.id, {
            visitPrice: payFree ? 0 : price,
            coverIndex,
            city: city,
            paymentLink: payFree ? '' : payLink.trim()
          });
          alert('Logement publié !');
          loadSubmissions();
          if (typeof loadStats === 'function') loadStats();
        } catch (err) { alert('Erreur : ' + err.message); }
      };
    });
    container.querySelectorAll('.reject-sub').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm('Rejeter ?')) return;
        try {
          await AdminAPI.reject(btn.dataset.id);
          loadSubmissions();
        } catch (err) { alert(err.message); }
      };
    });
  } catch (err) {
    document.getElementById('subsContainer').innerHTML = '<p class="text-red-600 text-sm">' + err.message + '</p>';
  }
}

async function approveSub(id) {
  try {
    await AdminAPI.approve(id);
    alert('Logement approuvé et publié !');
    loadSubmissions();
    loadStats();
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
}

async function rejectSub(id) {
  if (!confirm('Rejeter cette soumission ?')) return;
  try {
    await AdminAPI.reject(id);
    alert('Soumission rejetée.');
    loadSubmissions();
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
}

async function loadPublished() {
  const tab = document.getElementById('tab-listings');
  if (!tab) return;

  tab.innerHTML = `
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-lg font-bold text-primary">Annonces publiées</h2>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-sm bg-white rounded-xl overflow-hidden border border-light/50">
        <thead class="bg-bg text-secondary">
          <tr>
            <th class="text-left px-4 py-3 font-medium">Type</th>
            <th class="text-left px-4 py-3 font-medium">Quartier</th>
            <th class="text-left px-4 py-3 font-medium">Prix visite</th>
            <th class="text-left px-4 py-3 font-medium">Date</th>
            <th class="text-right px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody id="listingsBody" class="divide-y divide-light">
          <tr><td colspan="5" class="px-4 py-3 text-secondary">Chargement...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  try {
    const data = await AdminAPI.listings();
    const list = data.listings || [];
    const body = document.getElementById('listingsBody');

    if (list.length === 0) {
      body.innerHTML = '<tr><td colspan="5" class="px-4 py-3 text-secondary">Aucune annonce publiée.</td></tr>';
      return;
    }

    body.innerHTML = list.map(l => `
      <tr>
        <td class="px-4 py-3">${TYPE_LABELS[l.type] || l.type}</td>
        <td class="px-4 py-3">${l.neighborhood}</td>
        <td class="px-4 py-3">${l.visitPrice} FCFA</td>
        <td class="px-4 py-3">${l.publishedAt ? new Date(l.publishedAt).toLocaleDateString('fr-FR') : '—'}</td>
        <td class="px-4 py-3 text-right">
          <button onclick="deleteListing('${l.id}')" class="text-red-600 hover:underline text-xs">Supprimer</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    document.getElementById('listingsBody').innerHTML = `<tr><td colspan="5" class="px-4 py-3 text-red-600">${err.message}</td></tr>`;
  }
}

async function deleteListing(id) {
  if (!confirm('Supprimer cette annonce ?')) return;
  try {
    await AdminAPI.deleteListing(id);
    alert('Annonce supprimée.');
    loadPublished();
    loadStats();
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
}

async function loadLandlords() {
  const tab = document.getElementById('tab-landlords');
  if (!tab) return;

  tab.innerHTML = `
    <h2 class="text-lg font-bold text-primary mb-4">Liste des bailleurs</h2>
    <div class="overflow-x-auto">
      <table class="w-full text-sm bg-white rounded-xl overflow-hidden border border-light/50">
        <thead class="bg-bg text-secondary">
          <tr>
            <th class="text-left px-4 py-3 font-medium">Nom</th>
            <th class="text-left px-4 py-3 font-medium">Email</th>
            <th class="text-left px-4 py-3 font-medium">Sexe</th>
            <th class="text-left px-4 py-3 font-medium">WhatsApp</th>
            <th class="text-left px-4 py-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody id="landlordsBody" class="divide-y divide-light">
          <tr><td colspan="4" class="px-4 py-3 text-secondary">Chargement...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  try {
    const data = await AdminAPI.landlords();
    const list = data.landlords || [];
    const body = document.getElementById('landlordsBody');
    if (list.length === 0) {
      body.innerHTML = '<tr><td colspan="4" class="px-4 py-3 text-secondary">Aucun bailleur.</td></tr>';
      return;
    }
    body.innerHTML = list.map(u => `
      <tr>
        <td class="px-4 py-3">${u.name}</td>
        <td class="px-4 py-3">${u.email}</td>
        <td class="px-4 py-3">${u.gender || '—'}</td>
        <td class="px-4 py-3">${u.whatsapp}</td>
        <td class="px-4 py-3"><button type="button" class="text-red-600 text-xs hover:underline" onclick="deleteLandlord('${u.id}')">Supprimer</button></td>
      </tr>
    `).join('');
  } catch (err) {
    document.getElementById('landlordsBody').innerHTML = `<tr><td colspan="4" class="px-4 py-3 text-red-600">${err.message}</td></tr>`;
  }
}

async function deleteTenant(id) {
  if (!confirm('Supprimer ce locataire ?')) return;
  try {
    await api('DELETE', '/admin/tenants/' + id);
    loadTenants();
  } catch (e) { alert(e.message || 'Erreur'); }
}

async function deleteLandlord(id) {
  if (!confirm('Supprimer ce bailleur et ses donnees associees ?')) return;
  try {
    await api('DELETE', '/admin/landlords/' + id);
    loadLandlords();
  } catch (e) { alert(e.message || 'Erreur'); }
}

async function loadTenants() {
  const tab = document.getElementById('tab-tenants');
  if (!tab) return;

  tab.innerHTML = `
    <h2 class="text-lg font-bold text-primary mb-4">Liste des locataires</h2>
    <div class="overflow-x-auto">
      <table class="w-full text-sm bg-white rounded-xl overflow-hidden border border-light/50">
        <thead class="bg-bg text-secondary">
          <tr>
            <th class="text-left px-4 py-3 font-medium">Nom</th>
            <th class="text-left px-4 py-3 font-medium">Email</th>
            <th class="text-left px-4 py-3 font-medium">Sexe</th>
            <th class="text-left px-4 py-3 font-medium">WhatsApp</th>
            <th class="text-left px-4 py-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody id="tenantsBody" class="divide-y divide-light">
          <tr><td colspan="5" class="px-4 py-3 text-secondary">Chargement...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  try {
    const data = await AdminAPI.tenants();
    const list = data.tenants || [];
    const body = document.getElementById('tenantsBody');
    if (list.length === 0) {
      body.innerHTML = '<tr><td colspan="5" class="px-4 py-3 text-secondary">Aucun locataire.</td></tr>';
      return;
    }
    body.innerHTML = list.map(u => `
      <tr>
        <td class="px-4 py-3">${u.name}</td>
        <td class="px-4 py-3">${u.email}</td>
        <td class="px-4 py-3">${u.gender || '—'}</td>
        <td class="px-4 py-3">${u.whatsapp}</td>
        <td class="px-4 py-3"><button type="button" class="text-red-600 text-xs hover:underline" onclick="deleteTenant('${u.id}')">Supprimer</button></td>
      </tr>
    `).join('');
  } catch (err) {
    document.getElementById('tenantsBody').innerHTML = `<tr><td colspan="5" class="px-4 py-3 text-red-600">${err.message}</td></tr>`;
  }
}

async function loadVisits() {
  const tab = document.getElementById('tab-visits');
  if (!tab) return;

  tab.innerHTML = `
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-lg font-bold text-primary">Historique des visites</h2>
      <button onclick="clearAllVisits()" class="px-3 py-1.5 text-sm rounded-lg bg-red-100 text-red-700 hover:bg-red-200">Supprimer tout l'historique</button>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-sm bg-white rounded-xl overflow-hidden border border-light/50">
        <thead class="bg-bg text-secondary">
          <tr>
            <th class="text-left px-4 py-3 font-medium">Locataire</th>
            <th class="text-left px-4 py-3 font-medium">Logement</th>
            <th class="text-left px-4 py-3 font-medium">Montant</th>
            <th class="text-left px-4 py-3 font-medium">Date</th>
            <th class="text-right px-4 py-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody id="visitsBody" class="divide-y divide-light">
          <tr><td colspan="5" class="px-4 py-3 text-secondary">Chargement...</td></tr>
        </tbody>
      </table>
    </div>
  `;

  try {
    const data = await AdminAPI.visits();
    const list = data.visits || [];
    const body = document.getElementById('visitsBody');
    if (list.length === 0) {
      body.innerHTML = '<tr><td colspan="5" class="px-4 py-3 text-secondary">Aucune visite.</td></tr>';
      return;
    }
    body.innerHTML = list.map(v => `
      <tr>
        <td class="px-4 py-3">${v.user?.name || '—'}</td>
        <td class="px-4 py-3">${TYPE_LABELS[v.listing?.type] || ''} – ${v.listing?.neighborhood || ''}</td>
        <td class="px-4 py-3">${v.amount} FCFA</td>
        <td class="px-4 py-3">${new Date(v.createdAt).toLocaleString('fr-FR')}</td>
        <td class="px-4 py-3 text-right">
          <button onclick="deleteVisit('${v.id}')" class="text-red-600 text-xs hover:underline">Supprimer</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    document.getElementById('visitsBody').innerHTML = `<tr><td colspan="5" class="px-4 py-3 text-red-600">${err.message}</td></tr>`;
  }
}

async function deleteVisit(id) {
  if (!confirm('Supprimer cette visite ?')) return;
  try {
    await AdminAPI.deleteVisit(id);
    loadVisits();
    loadStats();
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
}

async function clearAllVisits() {
  if (!confirm('Supprimer TOUT l\'historique des visites ?')) return;
  try {
    await AdminAPI.clearVisits();
    alert('Historique vidé.');
    loadVisits();
    loadStats();
  } catch (err) {
    alert('Erreur : ' + err.message);
  }
}

async function loadSettings() {
  try {
    const data = await AdminAPI.settings();
    const s = data.settings;
    const tab = document.getElementById('tab-settings');
    if (!tab || !s) return;

    const numberInput = tab.querySelector('input[type="number"]');
    if (numberInput) numberInput.value = s.defaultVisitPrice;

    const telInputs = tab.querySelectorAll('input[type="tel"]');
    if (telInputs[0] && s.supportWhatsapp) {
      telInputs[0].value = s.supportWhatsapp.replace('+237', '');
    }
    if (telInputs[1] && s.supportSms) {
      telInputs[1].value = s.supportSms.replace('+237', '');
    }

    const textInputs = tab.querySelectorAll('input[type="text"]');
    const adminCodeInput = Array.from(textInputs).find(i => i.value?.includes('ADMIN') || i.closest('div')?.textContent?.includes('Code'));
    // Plus simple : dernier input text
    if (textInputs.length) {
      const last = textInputs[textInputs.length - 1];
      if (s.adminCode) last.value = s.adminCode;
    }

    // Bouton sauvegarder
    const saveBtn = tab.querySelector('button');
    if (saveBtn) {
      saveBtn.onclick = async () => {
        try {
          const price = Number(tab.querySelector('input[type="number"]')?.value) || 2000;
          const tels = tab.querySelectorAll('input[type="tel"]');
          const texts = tab.querySelectorAll('input[type="text"]');
          await AdminAPI.updateSettings({
            defaultVisitPrice: price,
            supportWhatsapp: tels[0] ? '+237' + tels[0].value.replace(/\s/g, '') : undefined,
            supportSms: tels[1] ? '+237' + tels[1].value.replace(/\s/g, '') : undefined,
            adminCode: texts[texts.length - 1]?.value,
          });
          alert('Paramètres sauvegardés !');
        } catch (err) {
          alert('Erreur : ' + err.message);
        }
      };
    }
  } catch (err) {
    console.error(err);
  }
}

// Notifications
document.addEventListener('DOMContentLoaded', () => {
  const notifTab = document.getElementById('tab-notifications');
  if (!notifTab) return;
  const sendBtn = notifTab.querySelector('button');
  if (sendBtn && sendBtn.textContent.includes('Envoyer')) {
    sendBtn.onclick = async () => {
      const message = notifTab.querySelector('textarea')?.value?.trim();
      if (!message) {
        alert('Écrivez un message.');
        return;
      }
      const checks = notifTab.querySelectorAll('input[type="checkbox"]');
      const targets = [];
      if (checks[0]?.checked) targets.push('LANDLORD');
      if (checks[1]?.checked) targets.push('TENANT');
      const channels = [];
      // Les checkboxes canal sont plus bas
      const allChecks = Array.from(notifTab.querySelectorAll('input[type="checkbox"]'));
      // Simplification
      try {
        await AdminAPI.notify({
          targets: targets.length ? targets : ['ALL'],
          channels: ['SMS', 'WHATSAPP'],
          message,
        });
        alert('Notifications envoyées (simulation) !');
      } catch (err) {
        alert('Erreur : ' + err.message);
      }
    };
  }
});



async function loadVehiclesAdmin() {
  const tab = document.getElementById('tab-vehicles');
  if (!tab) return;
  tab.innerHTML = `
    <h2 class="text-lg font-bold text-primary mb-4">Publier un véhicule (admin)</h2>
    <form id="adminVehicleForm" class="bg-white border rounded-xl p-4 mb-8 grid sm:grid-cols-2 gap-3 text-sm">
      <select name="type" class="border rounded-lg px-3 py-2">
        <option value="VOITURE_SIMPLE">Voiture simple</option>
        <option value="TAXI">Taxi</option>
        <option value="VTC">VTC</option>
        <option value="PICKUP">Pickup</option>
        <option value="MOTO">Moto</option>
        <option value="BUS">Bus</option>
        <option value="CAMION">Camion</option>
        <option value="AUTRE">Autre</option>
      </select>
      <input name="city" required placeholder="Quartier" class="border rounded-lg px-3 py-2">
      <input name="brand" placeholder="Marque" class="border rounded-lg px-3 py-2">
      <input name="model" placeholder="Modèle" class="border rounded-lg px-3 py-2">
      <input name="contactPrice" type="number" value="1000" placeholder="Prix contact" class="border rounded-lg px-3 py-2">
      <input type="file" id="adminVehPhotos" accept="image/*" multiple class="text-xs">
      <textarea name="description" required placeholder="Description" class="border rounded-lg px-3 py-2 sm:col-span-2" rows="2"></textarea>
      <button type="submit" class="sm:col-span-2 py-2.5 rounded-lg bg-accent text-white font-medium">Publier le véhicule</button>
    </form>
    <h2 class="text-lg font-bold text-primary mb-4">Soumissions chauffeurs</h2>
    <div id="vehAdminBox" class="space-y-4">Chargement…</div>`;
    const avf = document.getElementById('adminVehicleForm');
    if (avf && !avf.dataset.bound) {
      avf.dataset.bound = '1';
      avf.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(avf);
        let images = [];
        const files = document.getElementById('adminVehPhotos')?.files;
        if (files && files.length) {
          const up = await UploadAPI.images(files);
          images = up.images || [];
        }
        try {
          await api('POST', '/admin/vehicles', {
            type: fd.get('type'), city: fd.get('city'), brand: fd.get('brand'), model: fd.get('model'),
            description: fd.get('description'), contactPrice: Number(fd.get('contactPrice')||0), images,
          });
          alert('Véhicule publié');
          loadVehiclesAdmin();
        } catch (err) { alert(err.message || 'Erreur'); }
      });
    }

  try {
    const res = await api('GET', '/admin/vehicles');
    const list = res.vehicles || [];
    const box = document.getElementById('vehAdminBox');
    if (!list.length) { box.innerHTML = '<p class="text-secondary">Aucune soumission.</p>'; return; }
    box.innerHTML = list.map(v => {
      const imgs = Array.isArray(v.images) ? v.images : [];
      const thumbs = imgs.map((src,i) =>
        '<label class="relative cursor-pointer inline-block">' +
        '<input type="radio" name="vcover-' + v.id + '" value="' + i + '" ' + (i===0?'checked':'') + ' class="sr-only peer">' +
        '<img src="' + src + '" class="w-20 h-20 object-cover rounded-lg border-2 peer-checked:border-accent">' +
        '</label>'
      ).join('');
      return '<div class="bg-white border rounded-xl p-4" data-vid="' + v.id + '">' +
        '<p class="font-semibold">' + (v.type||'') + ' – ' + (v.city||'') + ' <span class="text-xs text-secondary">(' + v.status + ')</span></p>' +
        '<p class="text-xs text-secondary">' + (v.brand||'') + ' ' + (v.model||'') + ' · ' + (v.submittedBy?.name||'') + '</p>' +
        '<div class="flex flex-wrap gap-2 mt-2">' + thumbs + '</div>' +
        (v.status === 'PENDING' ?
          '<div class="flex gap-2 mt-3 items-center">' +
          '<label class="text-xs"><input type="radio" name="vpay-' + v.id + '" value="paid" checked> Payant</label> ' +'<label class="text-xs"><input type="radio" name="vpay-' + v.id + '" value="free"> Gratuit</label> ' +'<input type="number" class="v-price w-28 border rounded-lg px-2 py-1 text-sm" value="' + (v.contactPrice||1000) + '">' +
          '<button type="button" class="veh-approve px-3 py-1.5 rounded-lg bg-green-600 text-white text-sm" data-id="' + v.id + '">Approuver</button>' +
          '<button type="button" class="veh-reject px-3 py-1.5 rounded-lg bg-red-500 text-white text-sm" data-id="' + v.id + '">Refuser</button></div>' : '') +
        '</div>';
    }).join('');
    box.querySelectorAll('.veh-approve').forEach(btn => {
      btn.onclick = async () => {
        const card = btn.closest('[data-vid]');
        const free = card.querySelector('input[name^=vpay-][value=free]:checked');
        const price = free ? 0 : Number(card.querySelector('.v-price')?.value || 0);
        const cover = card.querySelector('input[name^=vcover-]:checked');
        await api('PATCH', '/admin/vehicles/' + btn.dataset.id + '/approve', {
          contactPrice: price,
          coverIndex: cover ? Number(cover.value) : 0,
        });
        loadVehiclesAdmin();
      };
    });
    box.querySelectorAll('.veh-reject').forEach(btn => {
      btn.onclick = async () => {
        const reason = prompt('Motif', 'Non conforme') || 'Non conforme';
        await api('PATCH', '/admin/vehicles/' + btn.dataset.id + '/reject', { reason });
        loadVehiclesAdmin();
      };
    });
  } catch (e) {
    document.getElementById('vehAdminBox').innerHTML = '<p class="text-red-600">' + (e.message||'') + '</p>';
  }
}
