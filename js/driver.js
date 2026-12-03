document.addEventListener('DOMContentLoaded', async () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user || user.role !== 'DRIVER') {
    location.href = 'login.html';
    return;
  }
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.clear();
    location.href = 'index.html';
  });

  let selectedFiles = [];
  const input = document.getElementById('vehicleImages');
  const preview = document.getElementById('vehiclePhotoPreview');

  if (input) {
    input.addEventListener('change', () => {
      selectedFiles = selectedFiles.concat(Array.from(input.files || [])).slice(0, 10);
      renderPreview();
      input.value = '';
    });
  }

  function renderPreview() {
    if (!preview) return;
    preview.innerHTML = selectedFiles.map((f, i) => {
      const url = URL.createObjectURL(f);
      return '<div class="relative aspect-square rounded-lg overflow-hidden border">' +
        '<img src="' + url + '" class="w-full h-full object-cover">' +
        '<button type="button" data-i="' + i + '" class="rm absolute top-1 right-1 w-6 h-6 rounded-full bg-red-500 text-white text-xs">×</button></div>';
    }).join('');
    preview.querySelectorAll('.rm').forEach(btn => {
      btn.onclick = () => { selectedFiles.splice(+btn.dataset.i, 1); renderPreview(); };
    });
  }

  async function loadMine() {
    const box = document.getElementById('myVehicles');
    try {
      const res = await api('GET', '/vehicles/my/submissions');
      const list = res.vehicles || [];
      if (!list.length) { box.textContent = 'Aucune soumission.'; return; }
      box.innerHTML = list.map(v =>
        '<div class="bg-white border rounded-xl p-4 flex justify-between gap-2">' +
        '<div><strong>' + v.type + '</strong> – ' + v.city + '<br><span class="text-xs">' + v.status + '</span></div>' +
        '<span class="text-xs">' + new Date(v.createdAt).toLocaleDateString('fr-FR') + '</span></div>'
      ).join('');
    } catch (e) { box.textContent = e.message || 'Erreur'; }
  }

  document.getElementById('vehicleForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const msg = document.getElementById('vehMsg');
    let images = [];
    if (selectedFiles.length && typeof UploadAPI !== 'undefined') {
      try {
        const up = await UploadAPI.images(selectedFiles);
        images = up.images || up.urls || [];
      } catch (err) { console.warn(err); }
    }
    try {
      await api('POST', '/vehicles/submit', {
        type: fd.get('type'),
        brand: fd.get('brand'),
        model: fd.get('model'),
        plate: fd.get('plate'),
        city: fd.get('city'),
        description: fd.get('description'),
        images,
      });
      msg.textContent = 'Soumis pour validation admin.';
      msg.className = 'text-sm text-green-600';
      e.target.reset();
      selectedFiles = [];
      renderPreview();
      loadMine();
    } catch (err) {
      msg.textContent = err.message || 'Erreur';
      msg.className = 'text-sm text-red-600';
    }
  });

  loadMine();
});
