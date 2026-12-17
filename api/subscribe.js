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

// A spam guard: one connection may sign up at most 5 addresses in 10 minutes and 20 in a day. It counts in this
// function's memory, which lasts while the function stays running: enough for a script hammering the box, which keeps it
// running. It forgets on a restart, and someone switching connections gets past it; the list itself (unsubscribe in
// every email, Resend dropping addresses that bounce or complain) is the backstop. Holds connection addresses, never emails.
// The privacy notice promises the count is forgotten within a day, so every call first drops whatever is older than that.
const SHORT = 10 * 60 * 1000, LONG = 24 * 60 * 60 * 1000;
const seen = new Map();
function tooMany(ip, now = Date.now()) {
  for (const [k, v] of seen) {
    const kept = v.filter((t) => now - t < LONG);
    if (kept.length) seen.set(k, kept); else seen.delete(k);
  }
  const times = seen.get(ip) || [];
  if (times.filter((t) => now - t < SHORT).length >= 5 || times.length >= 20) return true;
  times.push(now);
  seen.set(ip, times);
  return false;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  if (!allowed(req.headers.origin)) return res.status(403).json({ ok: false });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const email = String((body && body.email) || '').trim();
  if (email.length > 254 || !EMAIL.test(email)) return res.status(400).json({ ok: false, error: 'email' });
  // counted only once the address looks right, so a few typos never lock anyone out
  // Vercel sets this header to the caller's real address; a caller cannot fake it
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (ip && tooMany(ip)) { res.setHeader('Retry-After', '600'); return res.status(429).json({ ok: false, error: 'slow' }); }

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error('subscribe: RESEND_API_KEY is not set'); return res.status(500).json({ ok: false }); }

  // Resend's own reason for a refusal, with any address blanked out: the log never holds an email
  const why = async (r) => { let t = ''; try { t = await r.text(); } catch {} return t.replace(/[^\s"'<>]+@[^\s"'<>]+/g, '[email]').slice(0, 300); };
  const already = (t) => /already|exists/i.test(t) && !/not exist|n't exist|no such/i.test(t);
  const auth = { Authorization: `Bearer ${key}` };
  // Puts an existing contact on the list. Already on it is fine: signing up twice is still a signup.
  const toList = async () => {
    const a = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${SEGMENT}`, { method: 'POST', headers: auth });
    if (a.ok) return true;
    const t = await why(a);
    if ((a.status === 409 || a.status === 422) && already(t)) return true;
    console.error(`subscribe: Resend answered ${a.status} adding a contact to the list: ${t}`);
    return false;
  };

  try {
    // First the contact, then the list: two plain steps, so a change in how Resend takes a list on creation cannot break it.
    const r = await fetch('https://api.resend.com/contacts', {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, unsubscribed: false }),
    });
    if (!r.ok) {
      const t = await why(r);
      // Already a contact (say, from writing to support): just add them to the list.
      if (!((r.status === 409 || r.status === 422 || r.status === 400) && already(t))) {
        console.error(`subscribe: Resend answered ${r.status} creating a contact: ${t}`);
        return res.status(502).json({ ok: false });
      }
    }
    // Thanks only once the address is really on the list.
    return (await toList()) ? res.status(200).json({ ok: true }) : res.status(502).json({ ok: false });
  } catch (e) {
    console.error('subscribe: could not reach Resend');
    return res.status(502).json({ ok: false });
  }
};

