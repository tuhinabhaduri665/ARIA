// Password reset email through Brevo's HTTP API
const sendResetEmail = async (to, link) => {
  const { BREVO_API_KEY, EMAIL_FROM, NODE_ENV } = process.env;
  if (!BREVO_API_KEY || !EMAIL_FROM) {
    // Never print live reset links in production logs
    if (NODE_ENV !== 'production') console.log('Reset link (dev only):', link);
    else console.error('Email not configured: set BREVO_API_KEY and EMAIL_FROM');
    return;
  }
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'ARIA', email: EMAIL_FROM },
      to: [{ email: to }],
      subject: 'Reset your ARIA password',
      textContent: `Reset your ARIA password:\n${link}\n\nThe link works once and expires in 15 minutes. If you didn't ask for this, ignore this email.`,
    }),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
};

module.exports = { sendResetEmail };
