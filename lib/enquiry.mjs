// Project enquiries from the contact form. Every accepted enquiry is saved to your storage (admin > Enquiries).
// If RESEND_API_KEY is set, it is also emailed to you.
import crypto from 'node:crypto';

export const TYPES = ['Custom thumbnail design', 'Long-term thumbnail support', 'YouTube agency collaboration', 'Something else'];
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const line = (v, n) => (typeof v === 'string' ? v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, n) : '');

export function validate(b) {
  const e = {
    name: line(b.name, 100), email: line(b.email, 120), channel: line(b.channel, 200), type: line(b.type, 60),
    budget: line(b.budget, 60), details: typeof b.details === 'string' ? b.details.replace(/\r/g, '').trim().slice(0, 3000) : '',
  };
  const errors = {};
  if (e.name.length < 2) errors.name = 'Please enter your full name.';
  if (!EMAIL.test(e.email)) errors.email = 'Please enter a valid email address.';
  if (e.channel.length < 3) errors.channel = 'Please add your channel link or handle.';
  if (!TYPES.includes(e.type)) errors.type = 'Please choose a type of project.';
  if (e.details.length < 10) errors.details = 'Please tell me a little more (at least 10 characters).';
  return { e, errors };
}

async function sendMail(e, to, env) {
  if (!env.RESEND_API_KEY || !to) return false;
  const text = `Name: ${e.name}\nEmail: ${e.email}\nChannel: ${e.channel}\nProject: ${e.type}\nBudget: ${e.budget || '-'}\n\n${e.details}\n`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.ENQUIRY_FROM || 'Portfolio enquiry <onboarding@resend.dev>', to: [to], reply_to: e.email, subject: `New enquiry from ${e.name}: ${e.type}`, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error('Enquiry email failed:', r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (err) { console.error('Enquiry email failed:', err.message); return false; }
}

// Returns { status, body }.
export async function submit(req, store, env = process.env) {
  let b;
  try { const t = await req.text(); if (t.length > 8000) return { status: 413, body: { error: 'That message is too long.' } }; b = JSON.parse(t); } catch { return { status: 400, body: { error: 'Bad request.' } }; }
  if (!b || typeof b !== 'object') return { status: 400, body: { error: 'Bad request.' } };
  // Hidden field people never see. Bots fill it in; tell them nothing was sent.
  if (b.website) return { status: 400, body: { error: 'Your message could not be sent.' } };
  const { e, errors } = validate(b);
  if (Object.keys(errors).length) return { status: 422, body: { error: 'Please check the highlighted fields.', fields: errors } };

  const ip = (req.headers.get('x-nf-client-connection-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0] || req.headers.get('x-real-ip') || 'unknown').trim();
  const key = 'enq-rl-' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
  let rl = {}; try { rl = JSON.parse((await store.get(key)) || '{}'); } catch {}
  const now = Date.now();
  if (!rl.t || now - rl.t > 36e5) rl = { t: now, n: 0 };
  if (rl.n >= 5) return { status: 429, body: { error: 'Too many messages from this connection. Please try again later or email me directly.' } };

  let to = env.ENQUIRY_EMAIL || '';
  if (!to) { try { const f = (JSON.parse((await store.get('data')) || '{}').site || {}).footer || {}; to = f.em || ((f.links || []).map((l) => l.u).find((u) => /^mailto:/i.test(u || '')) || '').slice(7).split('?')[0]; } catch {} }

  const record = { id: crypto.randomBytes(8).toString('hex'), at: new Date(now).toISOString(), ...e, emailed: false };
  record.emailed = await sendMail(e, to, env);
  let saved = false;
  try { await store.addEnquiry(JSON.stringify(record)); saved = true; } catch (err) { console.error('Enquiry save failed:', err.message); }
  if (!saved && !record.emailed) return { status: 502, body: { error: 'Your message could not be delivered. Please email me directly.' } };
  await store.set(key, JSON.stringify({ t: rl.t, n: rl.n + 1 }));
  return { status: 200, body: { ok: true } };
}
