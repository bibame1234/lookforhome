function validPassword(p) {
  if (!p || p.length !== 6) return false;
  const digits = (p.match(/\d/g) || []).length;
  const letters = (p.match(/[a-zA-Z]/g) || []).length;
  return digits === 4 && letters === 2;
}

document.addEventListener('DOMContentLoaded', () => {
  // Déjà connecté → tableau de bord (pas la page d'inscription)
  try {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (token && user && user.role) {
      if (user.role === 'LANDLORD') {
        window.location.replace('landlord-dashboard.html');
        return;
      }
      if (user.role === 'ADMIN') {
        window.location.replace('admin-dashboard.html');
        return;
      }
      if (user.role === 'TENANT') {
        window.location.replace('tenant-dashboard.html');
        return;
      }
    }
  } catch (e) {}

  const urlParams = new URLSearchParams(window.location.search);
  const preRole = urlParams.get('role');
  const roleTabs = document.querySelectorAll('.role-tab');
  const roleInput = document.getElementById('role');
  const form = document.getElementById('registerForm');
  const errEl = document.getElementById('formError');
  const whatsapp = document.getElementById('whatsapp');

  function setRole(role) {
    roleTabs.forEach((t) => {
      t.classList.remove('bg-accent', 'text-white');
      t.classList.add('text-secondary');
      if (t.dataset.role === role) {
        t.classList.add('bg-accent', 'text-white');
        t.classList.remove('text-secondary');
      }
    });
    if (roleInput) roleInput.value = role;
  }

  if (preRole === 'landlord' || preRole === 'tenant') setRole(preRole);
  roleTabs.forEach((tab) => {
    if (tab.dataset.role === 'driver') {
      tab.style.display = 'none';
      return;
    }
    tab.addEventListener('click', () => setRole(tab.dataset.role));
  });

  if (whatsapp) {
    whatsapp.addEventListener('input', () => {
      whatsapp.value = whatsapp.value.replace(/\D/g, '').slice(0, 9);
    });
  }

  const togglePw = document.getElementById('togglePassword');
  const pwInput = document.getElementById('password');
  if (togglePw && pwInput) {
    togglePw.addEventListener('click', () => {
      const show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      togglePw.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.classList.add('hidden');
    const name = form.querySelector('input[type="text"]').value.trim();
    const email = form.querySelector('input[type="email"]').value.trim();
    const genderRaw = document.getElementById('gender').value;
    const tel = whatsapp.value.replace(/\D/g, '');
    const password = document.getElementById('password').value;

    const privacy = document.getElementById('acceptPrivacyReg');
    if (privacy && !privacy.checked) {
      errEl.textContent = 'Vous devez accepter la politique de confidentialité.';
      errEl.classList.remove('hidden');
      return;
    }
    if (tel.length !== 9) {
      errEl.textContent = 'Le numéro WhatsApp doit contenir exactement 9 chiffres.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!validPassword(password)) {
      errEl.textContent = 'Mot de passe : exactement 4 chiffres et 2 lettres (6 caractères).';
      errEl.classList.remove('hidden');
      return;
    }

    const roleMap = { tenant: 'TENANT', landlord: 'LANDLORD' };
    const role = roleMap[roleInput.value] || 'TENANT';
    const gender = genderRaw === 'femme' ? 'FEMME' : 'HOMME';

    try {
      const data = await AuthAPI.register({
        name,
        email,
        gender,
        whatsapp: '+237' + tel,
        password,
        role,
      });

      if (data.token) localStorage.setItem('token', data.token);
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('userRole', data.user.role);
      }

      // Après création du compte → espace correspondant (connecté automatiquement)
      const r = (data.user && data.user.role) || role;
      if (r === 'LANDLORD') {
        window.location.replace('landlord-dashboard.html');
      } else if (r === 'ADMIN') {
        window.location.replace('admin-dashboard.html');
      } else {
        window.location.replace('tenant-dashboard.html');
      }
    } catch (err) {
      errEl.textContent = err.message || 'Erreur inscription';
      errEl.classList.remove('hidden');
    }
  });
});
