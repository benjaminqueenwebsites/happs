(function () {
  'use strict';

  const alertBox = document.getElementById('auth-alert');
  const successBox = document.getElementById('auth-success');

  function showError(msg) {
    if (successBox) successBox.classList.add('hidden');
    if (alertBox) {
      alertBox.textContent = msg;
      alertBox.classList.remove('hidden');
    }
  }

  function showSuccess(msg) {
    if (alertBox) alertBox.classList.add('hidden');
    if (successBox) {
      successBox.textContent = msg;
      successBox.classList.remove('hidden');
    }
  }

  fetch('/api/auth/me', { cache: 'no-store' })
    .then((r) => {
      if (r.ok) window.location.replace('/admin/dashboard.html');
    })
    .catch(() => {});

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('login-submit');
      btn.disabled = true;
      btn.textContent = 'Signing in...';

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: document.getElementById('login-email').value.trim(),
            password: document.getElementById('login-password').value
          })
        });
        const data = await res.json();
        if (!res.ok) {
          showError(data.error || 'Sign in failed.');
          return;
        }
        window.location.replace('/admin/dashboard.html');
      } catch {
        showError('Network error while signing in.');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In to CMS';
      }
    });
  }

  const bootForm = document.getElementById('bootstrap-form');
  if (bootForm) {
    bootForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await fetch('/api/auth/bootstrap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            setup_secret: document.getElementById('boot-secret').value,
            name: document.getElementById('boot-name').value.trim(),
            email: document.getElementById('boot-email').value.trim(),
            password: document.getElementById('boot-password').value,
            business_slug: 'happs'
          })
        });
        const data = await res.json();
        if (!res.ok) {
          showError(data.error || 'Setup failed.');
          return;
        }
        showSuccess(data.message || 'Owner account created. Sign in above.');
        bootForm.reset();
      } catch {
        showError('Network error during setup.');
      }
    });
  }
})();
