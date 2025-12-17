/* global WEBHOOK_URL */

function setStatus(message) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
}

function setSubmitting(isSubmitting) {
  const button = document.getElementById('submitBtn');
  button.disabled = isSubmitting;
  button.textContent = isSubmitting ? 'Submitting…' : 'Submit';
}

function valueOf(id) {
  return String(document.getElementById(id).value || '').trim();
}

async function submitIssue(payload) {
  if (!WEBHOOK_URL || typeof WEBHOOK_URL !== 'string') {
    throw new Error('Missing WEBHOOK_URL. Create website/config.js from config.example.js.');
  }

  const response = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const maybeText = await response.text().catch(() => '');
    const details = maybeText ? ` — ${maybeText}` : '';
    throw new Error(`Webhook error: ${response.status} ${response.statusText}${details}`);
  }
}

document.getElementById('issueForm').addEventListener('submit', async (event) => {
  event.preventDefault();

  const issueName = valueOf('issueName');
  const issueOn = valueOf('issueOn');
  const about = valueOf('about');
  const priority = valueOf('priority');

  if (!issueName || !issueOn || !about || !priority) {
    setStatus('Please fill in: issue name, issue on, about issue, and priority.');
    return;
  }

  const payload = {
    issueName,
    issueOn,
    about,
    priority,
    createdAt: new Date().toISOString(),
    pageUrl: window.location.href,
    userAgent: navigator.userAgent,
  };

  try {
    setSubmitting(true);
    setStatus('Sending…');
    await submitIssue(payload);
    setStatus('Submitted. Thank you.');
    event.target.reset();
  } catch (err) {
    setStatus(err instanceof Error ? err.message : String(err));
  } finally {
    setSubmitting(false);
  }
});
