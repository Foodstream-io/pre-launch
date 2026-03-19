const form = document.getElementById('waitlist-form');
const emailInput = document.getElementById('email');
const message = document.getElementById('form-message');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const btn = form.querySelector('button[type="submit"]');
  const email = emailInput.value.trim();

  btn.disabled = true;
  message.className = 'form-message';
  message.textContent = '';

  try {
    const res = await fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();

    if (res.ok) {
      message.className = 'form-message success';
      message.textContent = "You're on the list, we'll be in touch soon!";
      emailInput.value = '';
    } else {
      message.className = res.status === 409 ? 'form-message info' : 'form-message error';
      message.textContent = data.error;
    }
  } catch {
    message.className = 'form-message error';
    message.textContent = 'Connection error. Please try again.';
  } finally {
    btn.disabled = false;
  }
});
