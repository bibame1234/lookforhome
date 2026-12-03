document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const errEl = document.getElementById('loginError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.classList.add('hidden');
    const email = form.querySelector('input[type="email"]').value.trim();
    const password = form.querySelector('input[type="password"]').value;

    try {
      const data = await AuthAPI.login({ email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('userRole', data.user.role);
      if (data.user.role === 'TENANT') location.href = 'tenant-dashboard.html';
      else if (data.user.role === 'LANDLORD') location.href = 'landlord-dashboard.html';
      else if (data.user.role === 'ADMIN') location.href = 'admin-dashboard.html';
      else location.href = 'index.html';
    } catch (err) {
      errEl.textContent = err.message || 'Échec de connexion';
      errEl.classList.remove('hidden');
    }
  });
});
