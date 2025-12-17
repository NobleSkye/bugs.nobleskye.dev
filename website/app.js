/* global WEBHOOK_URL, TURNSTILE_SITE_KEY */

let turnstileToken = '';
let turnstileWidgetId = null;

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

function ensureTurnstileConfigured() {
  if (!TURNSTILE_SITE_KEY || typeof TURNSTILE_SITE_KEY !== 'string') {
    throw new Error('Missing TURNSTILE_SITE_KEY. Create website/config.js from config.example.js.');
  }
}

window.onTurnstileLoad = () => {
  try {
    ensureTurnstileConfigured();

    if (!window.turnstile) {
      throw new Error('Turnstile failed to load.');
    }

    turnstileWidgetId = window.turnstile.render('#turnstile', {
      sitekey: TURNSTILE_SITE_KEY,
      callback: (token) => {
        turnstileToken = String(token || '');
        if (turnstileToken) {
          setStatus('');
        }
      },
      'expired-callback': () => {
        turnstileToken = '';
      },
      'error-callback': () => {
        turnstileToken = '';
        setStatus('Anti-bot check failed to load. Please refresh.');
      },
    });
  } catch (err) {
    setStatus(err instanceof Error ? err.message : String(err));
  }
};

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

  const reporterName = valueOf('reporterName');
  const reporterContact = valueOf('reporterContact');
  const issueName = valueOf('issueName');
  const issueOn = valueOf('issueOn');
  const about = valueOf('about');
  const reproSteps = valueOf('reproSteps');
  const expected = valueOf('expected');
  const actual = valueOf('actual');
  const whatITried = valueOf('whatITried');
  const environment = valueOf('environment');
  const priority = valueOf('priority');

  if (!issueName || !issueOn || !about || !priority) {
    setStatus('Please fill in: issue name, issue on, about issue, and priority.');
    return;
  }

  if (!turnstileToken) {
    setStatus('Please complete the anti-bot check.');
    return;
  }

  const payload = {
    reporterName,
    reporterContact,
    issueName,
    issueOn,
    about,
    reproSteps,
    expected,
    actual,
    whatITried,
    environment,
    priority,
    turnstileToken,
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

    turnstileToken = '';
    if (window.turnstile && turnstileWidgetId != null) {
      window.turnstile.reset(turnstileWidgetId);
    }
  } catch (err) {
    setStatus(err instanceof Error ? err.message : String(err));
  } finally {
    setSubmitting(false);
  }
});
