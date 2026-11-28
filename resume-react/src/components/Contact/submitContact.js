const ENDPOINT = '/contact.php'; // public/contact.php
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns { field: 'required' | 'email' } for each invalid field; {} when valid.
export function validateContact({ name, email, message }) {
  const errors = {};
  if (!name.trim()) errors.name = 'required';
  if (!email.trim()) errors.email = 'required';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'email';
  if (!message.trim()) errors.message = 'required';
  return errors;
}

// Never throws: every failure (network, no PHP, refusal by the script) resolves to { ok: false }.
export async function submitContact({ name, email, message, botcheck }, { fetchImpl = fetch } = {}) {
  const body = new URLSearchParams({
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    // contact.php treats any botcheck value as spam, so only a ticked honeypot is sent
    ...(botcheck && { botcheck: '1' }),
  });

  try {
    const response = await fetchImpl(ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body,
    });
    if (!response.ok) return { ok: false };
    const data = await response.json();
    return { ok: data.ok === true };
  } catch {
    return { ok: false };
  }
}
