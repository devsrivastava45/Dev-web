// Sends a hiring application to a form service endpoint (Formspree-style).
// The browser only holds the public form endpoint URL; no secret is needed.
// Success is reported only when the service answers HTTP 200. Never throws.

export async function submitApplication({ endpoint, fields, timeoutMs = 15000, fetchImpl = globalThis.fetch }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'strict-origin-when-cross-origin',
    });
    if (res.status === 200) {
      return { ok: true, message: 'Sent.' };
    }
    return { ok: false, message: `The form service returned an error (${res.status}). Please try again later.` };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return { ok: false, message: 'The request timed out. Check your connection and try again.' };
    }
    return { ok: false, message: 'Network error. Check your connection and try again.' };
  } finally {
    clearTimeout(timer);
  }
}
