// Supabase Auth "Send Email" hook.
// Every auth email (sign-up confirmation, password reset, magic link, email change,
// reauthentication) is sent from the portal the request came from:
//   studyandworkingeorgia.com  -> Study and Work in Georgia <system@studyandworkingeorgia.com>
//   phsar.asia                 -> PHSAR.ASIA               <system@phsar.asia>
//   anything else              -> Study and Work Abroad    <system@studyandworkabroad.net>
// The portal is read from email_data.redirect_to (set by the site as origin + '/auth/...').
// Links point to https://<portal>/auth/verify, which forwards to Supabase, so the email
// never shows Supabase's name or domain.
//
// Sent through Resend (domains verified there; no mailbox needed).
// Secrets (Edge Functions -> Secrets):
//   SEND_EMAIL_HOOK_SECRET  "v1,whsec_..." from Authentication -> Hooks
//   RESEND_API_KEY          API key from resend.com
// Optional overrides: FROM_GE, FROM_ABROAD, FROM_PHSAR (sender address per portal)

import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';

type Brand = {
  key: 'ge' | 'abroad' | 'phsar';
  name: string;
  domain: string;
  color: string;
  colorDark: string;
  from: string;
};

const env = (k: string, d = '') => Deno.env.get(k) ?? d;

const BRANDS: Record<Brand['key'], Brand> = {
  ge: {
    key: 'ge',
    name: 'Study and Work in Georgia',
    domain: 'studyandworkingeorgia.com',
    color: '#C8102E',
    colorDark: '#A00C24',
    from: env('FROM_GE', 'system@studyandworkingeorgia.com'),
  },
  abroad: {
    key: 'abroad',
    name: 'Study and Work Abroad',
    domain: 'studyandworkabroad.net',
    color: '#0A4BD6',
    colorDark: '#083CB0',
    from: env('FROM_ABROAD', 'system@studyandworkabroad.net'),
  },
  phsar: {
    key: 'phsar',
    name: 'PHSAR.ASIA',
    domain: 'phsar.asia',
    color: '#E3201B',
    colorDark: '#B8150F',
    from: env('FROM_PHSAR', 'system@phsar.asia'),
  },
};

const hostOf = (u: string) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
const isUnder = (host: string, domain: string) => host === domain || host.endsWith('.' + domain);

function pickBrand(redirectTo: string, siteUrl: string): Brand {
  const host = hostOf(redirectTo) || hostOf(siteUrl);
  if (isUnder(host, BRANDS.phsar.domain)) return BRANDS.phsar;
  return isUnder(host, BRANDS.ge.domain) ? BRANDS.ge : BRANDS.abroad;
}

// Link shown in the email: the portal's own /auth/verify when the request came from a live
// portal domain; otherwise (localhost, previews) Supabase's verify endpoint directly.
function actionLink(brand: Brand, tokenHash: string, type: string, redirectTo: string): string {
  const params = new URLSearchParams({ token: tokenHash, type, redirect_to: redirectTo });
  const host = hostOf(redirectTo);
  const live = isUnder(host, BRANDS.ge.domain) || isUnder(host, BRANDS.abroad.domain) || isUnder(host, BRANDS.phsar.domain);
  const base = live ? `https://${host}/auth/verify` : `${env('SUPABASE_URL')}/auth/v1/verify`;
  return `${base}?${params.toString()}`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

type Content = { subject: string; heading: string; intro: string; button?: string; code?: string; outro: string };

function content(type: string, brand: Brand, opts: { newEmail?: string; code?: string }): Content | null {
  const ignore = 'If you did not request this, you can safely ignore this email.';
  switch (type) {
    case 'signup':
      return { subject: `Confirm your email – ${brand.name}`, heading: 'Confirm your email address', intro: `Thank you for registering with ${brand.name}. Please confirm your email address to activate your account.${brand.key === 'phsar' ? '' : ' Your account works on all our portals with the same email and password.'}`, button: 'Confirm email address', outro: ignore };
    case 'recovery':
      return { subject: `Reset your password – ${brand.name}`, heading: 'Reset your password', intro: `We received a request to reset the password of your ${brand.name} account. Click the button below to choose a new password.`, button: 'Choose a new password', outro: ignore };
    case 'magiclink':
      return { subject: `Your sign-in link – ${brand.name}`, heading: 'Sign in to your account', intro: `Click the button below to sign in to ${brand.name}. The link can be used once and expires shortly.`, button: 'Sign in', outro: ignore };
    case 'invite':
      return { subject: `You have been invited – ${brand.name}`, heading: 'You have been invited', intro: `You have been invited to create an account on ${brand.name}.`, button: 'Accept invitation', outro: ignore };
    case 'email_change':
      return { subject: `Confirm your email change – ${brand.name}`, heading: 'Confirm your email change', intro: `Please confirm that you want to change the email address of your ${brand.name} account${opts.newEmail ? ` to ${opts.newEmail}` : ''}.`, button: 'Confirm email change', outro: ignore };
    case 'reauthentication':
      return { subject: `Your verification code – ${brand.name}`, heading: 'Your verification code', intro: 'Enter this code to confirm it is you:', code: opts.code, outro: ignore };
    case 'password_changed_notification':
      return { subject: `Your password was changed – ${brand.name}`, heading: 'Your password was changed', intro: `The password of your ${brand.name} account has just been changed.`, outro: 'If you did not do this, reset your password straight away and contact us.' };
    case 'email_changed_notification':
      return { subject: `Your email address was changed – ${brand.name}`, heading: 'Your email address was changed', intro: `The email address of your ${brand.name} account has been changed.`, outro: 'If you did not do this, contact us straight away.' };
    default:
      return null;
  }
}

// PHSAR.ASIA (owner, 2026-12-21): Khmer is the site's default language – its emails show Khmer big and English small.
type KmText = { subject: string; heading: string; intro: string; button?: string; outro: string };
const KM_IGNORE = 'ប្រសិនបើអ្នកមិនបានស្នើសុំនេះទេ អ្នកអាចមិនអើពើនឹងអ៊ីមែលនេះបាន។';
function kmContent(type: string): KmText | null {
  switch (type) {
    case 'signup': return { subject: 'បញ្ជាក់អ៊ីមែលរបស់អ្នក', heading: 'បញ្ជាក់អាសយដ្ឋានអ៊ីមែលរបស់អ្នក', intro: 'សូមអរគុណសម្រាប់ការចុះឈ្មោះជាមួយ PHSAR.ASIA។ សូមបញ្ជាក់អាសយដ្ឋានអ៊ីមែលរបស់អ្នក ដើម្បីបើកដំណើរការគណនីរបស់អ្នក។', button: 'បញ្ជាក់អ៊ីមែល', outro: KM_IGNORE };
    case 'recovery': return { subject: 'កំណត់ពាក្យសម្ងាត់ឡើងវិញ', heading: 'កំណត់ពាក្យសម្ងាត់របស់អ្នកឡើងវិញ', intro: 'យើងបានទទួលសំណើកំណត់ពាក្យសម្ងាត់នៃគណនី PHSAR.ASIA របស់អ្នកឡើងវិញ។ ចុចប៊ូតុងខាងក្រោម ដើម្បីជ្រើសរើសពាក្យសម្ងាត់ថ្មី។', button: 'ជ្រើសរើសពាក្យសម្ងាត់ថ្មី', outro: KM_IGNORE };
    case 'magiclink': return { subject: 'តំណចូលគណនីរបស់អ្នក', heading: 'ចូលគណនីរបស់អ្នក', intro: 'ចុចប៊ូតុងខាងក្រោម ដើម្បីចូល PHSAR.ASIA។ តំណនេះអាចប្រើបានតែម្តង ហើយនឹងផុតកំណត់ក្នុងពេលឆាប់ៗ។', button: 'ចូលគណនី', outro: KM_IGNORE };
    case 'invite': return { subject: 'អ្នកត្រូវបានអញ្ជើញ', heading: 'អ្នកត្រូវបានអញ្ជើញ', intro: 'អ្នកត្រូវបានអញ្ជើញឱ្យបង្កើតគណនីនៅលើ PHSAR.ASIA។', button: 'ទទួលយកការអញ្ជើញ', outro: KM_IGNORE };
    case 'email_change': return { subject: 'បញ្ជាក់ការប្តូរអ៊ីមែល', heading: 'បញ្ជាក់ការប្តូរអ៊ីមែលរបស់អ្នក', intro: 'សូមបញ្ជាក់ថាអ្នកចង់ប្តូរអាសយដ្ឋានអ៊ីមែលនៃគណនី PHSAR.ASIA របស់អ្នក។', button: 'បញ្ជាក់ការប្តូរអ៊ីមែល', outro: KM_IGNORE };
    case 'reauthentication': return { subject: 'លេខកូដផ្ទៀងផ្ទាត់របស់អ្នក', heading: 'លេខកូដផ្ទៀងផ្ទាត់របស់អ្នក', intro: 'បញ្ចូលលេខកូដនេះ ដើម្បីបញ្ជាក់ថាជាអ្នក៖', outro: KM_IGNORE };
    case 'password_changed_notification': return { subject: 'ពាក្យសម្ងាត់របស់អ្នកត្រូវបានប្តូរ', heading: 'ពាក្យសម្ងាត់របស់អ្នកត្រូវបានប្តូរ', intro: 'ពាក្យសម្ងាត់នៃគណនី PHSAR.ASIA របស់អ្នកទើបតែត្រូវបានប្តូរ។', outro: 'ប្រសិនបើមិនមែនអ្នកធ្វើទេ សូមកំណត់ពាក្យសម្ងាត់ឡើងវិញភ្លាមៗ ហើយទាក់ទងមកយើង។' };
    case 'email_changed_notification': return { subject: 'អាសយដ្ឋានអ៊ីមែលរបស់អ្នកត្រូវបានប្តូរ', heading: 'អាសយដ្ឋានអ៊ីមែលរបស់អ្នកត្រូវបានប្តូរ', intro: 'អាសយដ្ឋានអ៊ីមែលនៃគណនី PHSAR.ASIA របស់អ្នកត្រូវបានប្តូរ។', outro: 'ប្រសិនបើមិនមែនអ្នកធ្វើទេ សូមទាក់ទងមកយើងភ្លាមៗ។' };
    default: return null;
  }
}

function render(brand: Brand, c: Content, link?: string, type = ''): { html: string; text: string } {
  const year = new Date().getFullYear();
  const k = brand.key === 'phsar' ? kmContent(type) : null;
  const button = c.button && link
    ? `<tr><td style="padding:8px 32px 24px"><a href="${esc(link)}" style="display:inline-block;background:${brand.color};color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 28px;border-radius:8px">${esc(k && k.button ? `${k.button} · ${c.button}` : c.button)}</a></td></tr>
       <tr><td style="padding:0 32px 24px;font-size:13px;color:#667085;line-height:1.5">${k ? 'ប្រសិនបើប៊ូតុងមិនដំណើរការ សូមចម្លងតំណនេះទៅក្នុងកម្មវិធីរុករករបស់អ្នក៖<br>' : ''}If the button does not work, copy this link into your browser:<br><a href="${esc(link)}" style="color:${brand.colorDark};word-break:break-all">${esc(link)}</a></td></tr>`
    : '';
  const code = c.code
    ? `<tr><td style="padding:8px 32px 24px"><div style="display:inline-block;font-size:28px;letter-spacing:6px;font-weight:800;color:${brand.colorDark};background:#f4f5f7;padding:14px 24px;border-radius:8px">${esc(c.code)}</div></td></tr>`
    : '';
  const html = `<!doctype html><html lang="${k ? 'km' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.subject)}</title></head>
<body style="margin:0;padding:0;background:#f2f4f7;font-family:Arial,Helvetica,sans-serif;color:#1d2939">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f2f4f7;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:${brand.color};padding:20px 32px;color:#ffffff;font-size:20px;font-weight:800">${esc(brand.name)}</td></tr>
${k ? `<tr><td style="padding:28px 32px 6px;font-size:24px;font-weight:700;line-height:1.5">${esc(k.heading)}</td></tr>
<tr><td style="padding:4px 32px 8px;font-size:17px;line-height:1.8">${esc(k.intro)}</td></tr>
<tr><td style="padding:0 32px 4px;font-size:14px;font-weight:700;color:#667085">${esc(c.heading)}</td></tr>
<tr><td style="padding:0 32px 16px;font-size:13px;line-height:1.5;color:#667085">${esc(c.intro)}</td></tr>` : `<tr><td style="padding:28px 32px 8px;font-size:22px;font-weight:700">${esc(c.heading)}</td></tr>
<tr><td style="padding:8px 32px 16px;font-size:16px;line-height:1.6">${esc(c.intro)}</td></tr>`}
${button}${code}
<tr><td style="padding:0 32px 28px;font-size:14px;color:#667085;line-height:1.5">${k ? `${esc(k.outro)}<br><span style="font-size:12px">${esc(c.outro)}</span>` : esc(c.outro)}</td></tr>
<tr><td style="padding:16px 32px;background:#f9fafb;font-size:12px;color:#98a2b3">© ${year} ${esc(brand.name)} · <a href="https://${brand.domain}" style="color:#98a2b3">${brand.domain}</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = [brand.name, '', ...(k ? [k.heading, '', k.intro, ''] : []), c.heading, '', c.intro, c.code ? `\n${c.code}\n` : '', c.button && link ? `${k && k.button ? k.button + ' · ' : ''}${c.button}: ${link}` : '', '', ...(k ? [k.outro] : []), c.outro, '', `https://${brand.domain}`].join('\n');
  return { html, text };
}

async function send(brand: Brand, to: string, c: Content, link?: string, type = '') {
  const key = env('RESEND_API_KEY');
  if (!key) throw new Error('Missing RESEND_API_KEY');
  const { html, text } = render(brand, c, link, type);
  const km = brand.key === 'phsar' ? kmContent(type) : null;
  const subject = km ? `${km.subject} · ${c.subject}` : c.subject;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: `${brand.name} <${brand.from}>`, to: [to], subject, html, text }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`Resend ${res.status}: ${body.slice(0, 300)}`);
  console.log(`send-email sent: ${subject} from ${brand.from} (${body.slice(0, 120)})`);
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: { http_code: 405, message: 'Method not allowed' } }, 405);
  const payload = await req.text();
  const headers = Object.fromEntries(req.headers);
  let event: any;
  try {
    const secret = env('SEND_EMAIL_HOOK_SECRET').replace('v1,whsec_', '');
    event = new Webhook(secret).verify(payload, headers);
  } catch {
    return json({ error: { http_code: 401, message: 'Invalid hook signature' } }, 401);
  }

  // Supabase waits at most 5 seconds for the hook.
  // Answer straight away and finish sending in the background.
  const work = (async () => {
    const { user, email_data: d } = event;
    const type: string = d.email_action_type;
    const brand = pickBrand(d.redirect_to || '', d.site_url || '');

    if (type === 'email_change') {
      // Secure email change: token/token_hash_new -> current address, token_new/token_hash -> new address.
      const jobs: Promise<void>[] = [];
      const c = content(type, brand, { newEmail: user.new_email })!;
      if (d.token_hash_new && user.email) jobs.push(send(brand, user.email, c, actionLink(brand, d.token_hash_new, type, d.redirect_to), type));
      if (d.token_hash && user.new_email) jobs.push(send(brand, user.new_email, c, actionLink(brand, d.token_hash, type, d.redirect_to), type));
      await Promise.all(jobs);
    } else {
      const c = content(type, brand, { code: d.token });
      if (c) {
        const link = c.button && d.token_hash ? actionLink(brand, d.token_hash, type, d.redirect_to) : undefined;
        await send(brand, user.email, c, link, type);
      }
    }
  })().catch((e) => console.error('send-email failed:', e instanceof Error ? e.message : e));

  // deno-lint-ignore no-explicit-any
  const rt = (globalThis as any).EdgeRuntime;
  if (rt?.waitUntil) rt.waitUntil(work); else await work;
  return json({});
});

