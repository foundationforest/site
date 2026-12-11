// POST /api/subscribe {"email": "..."}: adds the address to the "Forest updates" list in Resend.
// The email box in the last scene calls it. Needs RESEND_API_KEY in the project's environment variables on Vercel.
// It keeps nothing itself and logs no addresses.

const SEGMENT = process.env.RESEND_SEGMENT_ID || '534fec7f-4776-42be-9a60-9fa0c559fc73';
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

// Only this site's own pages may call it from a browser. No *.vercel.app address is allowed: anyone
// can name a Vercel project so that its address ends like ours. Test the form from localhost.
function allowed(origin) {
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname;
    return host === 'forest.foundation' || host.endsWith('.forest.foundation') || host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  if (!allowed(req.headers.origin)) return res.status(403).json({ ok: false });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const email = String((body && body.email) || '').trim();
  if (email.length > 254 || !EMAIL.test(email)) return res.status(400).json({ ok: false, error: 'email' });

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error('subscribe: RESEND_API_KEY is not set'); return res.status(500).json({ ok: false }); }

  try {
    const r = await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, unsubscribed: false, segments: [{ id: SEGMENT }] }),
    });
    if (r.ok) return res.status(200).json({ ok: true });
    const text = await r.text();
    // Already a contact (say, from writing to support): just add them to the list. Signing up twice is fine.
    if ((r.status === 409 || r.status === 422) && /already|exist/i.test(text)) {
      // Thanks only once the address is really on the list.
      const added = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${SEGMENT}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}` },
      });
      // Already on the list too: signing up twice is still fine.
      if (added.ok || ((added.status === 409 || added.status === 422) && /already|exist/i.test(await added.text()))) return res.status(200).json({ ok: true });
      console.error(`subscribe: Resend answered ${added.status} adding a contact to the list`);
      return res.status(502).json({ ok: false });
    }
    console.error(`subscribe: Resend answered ${r.status}`);
    return res.status(502).json({ ok: false });
  } catch (e) {
    console.error('subscribe: could not reach Resend');
    return res.status(502).json({ ok: false });
  }
};
