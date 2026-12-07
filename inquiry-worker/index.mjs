const maxFiles = 5;
const maxFileBytes = 2 * 1024 * 1024;
const maxTotalBytes = 4 * 1024 * 1024;
const maxRequestBytes = maxTotalBytes + 65536;
const format = {
  pdf: ['application/pdf', (b) => b.startsWith('%PDF-')],
  jpg: ['image/jpeg', (b) => b.startsWith('\xff\xd8\xff')],
  png: ['image/png', (b) => b.startsWith('\x89PNG\r\n\x1a\n')],
  webp: ['image/webp', (b) => b.startsWith('RIFF') && b.slice(8, 12) === 'WEBP'],
};

function attachmentBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  // Keep each chunk divisible by three so only the last chunk needs Base64 padding.
  const chunkSize = 24 * 1024;
  let encoded = '';
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    encoded += btoa(String.fromCharCode(...bytes.subarray(offset, offset + chunkSize)));
  }
  return encoded;
}

async function sendEmail(env, message) {
  if (env.MAIL_PROVIDER !== 'resend') {
    await env.EMAIL.send(message);
    return;
  }
  const {replyTo, attachments, ...fields} = message;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json'},
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      ...fields,
      to: [fields.to],
      reply_to: replyTo,
      attachments: attachments.map(({filename, content}) => ({
        filename,
        content: attachmentBase64(content),
      })),
    }),
  });
  if (!response.ok || !(await response.json()).id) {
    throw new Error('Resend did not accept the email');
  }
}

async function readForm(request) {
  const size = Number(request.headers.get('Content-Length'));
  if (!Number.isSafeInteger(size) || size < 0 || size > maxRequestBytes) {
    return {error: 413};
  }
  const reader = request.body.getReader();
  let total = 0;
  const pieces = [];
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxRequestBytes) {
      await reader.cancel();
      return {error: 413};
    }
    pieces.push(value);
  }
  try {
    const response = new Response(new Blob(pieces), {headers: {'Content-Type': request.headers.get('Content-Type')}});
    return {form: await response.formData()};
  } catch {
    return {error: 400};
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowedOrigins = (env.ALLOWED_ORIGINS || '').split(',').map((entry) => entry.trim());
    const headers = {'Cache-Control': 'no-store', 'Vary': 'Origin'};
    const reply = (status, error) => Response.json(
      error ? {ok: false, error} : {ok: true}, {status, headers},
    );
    if (new URL(request.url).pathname !== '/anfrage') return reply(404, 'not_found');
    if (!origin || !allowedOrigins.includes(origin)) return reply(403, 'origin');
    headers['Access-Control-Allow-Origin'] = origin;
    if (request.method === 'OPTIONS') {
      return new Response(null, {status: 204, headers: {
        ...headers,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }});
    }
    if (request.method !== 'POST') return reply(405, 'method');
    if (!request.body || !request.headers.get('Content-Type')?.startsWith('multipart/form-data;')) {
      return reply(415, 'content_type');
    }
    const deliveryAvailable = env.MAIL_PROVIDER === 'resend' ? env.RESEND_API_KEY : env.EMAIL;
    if (!env.TURNSTILE_SECRET || !deliveryAvailable || !env.RATE_LIMITER || !env.MAIL_FROM || !env.MAIL_TO) {
      return reply(503, 'unconfigured');
    }
    try {
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip) return reply(403, 'client');
      if (!(await env.RATE_LIMITER.limit({key: ip})).success) return reply(429, 'rate_limited');
      const {form, error} = await readForm(request);
      if (error) return reply(error, error === 413 ? 'size' : 'form');
      const field = (name) => {
        const value = form.get(name);
        return typeof value === 'string' ? value.trim() : '';
      };
      const token = field('cf-turnstile-response');
      const name = field('name');
      const email = field('email');
      const message = field('message') || field('nachricht');
      const extras = ['telefon', 'auftraggeber', 'ort', 'leistung', 'konfiguracija'].map((key) => [key, field(key)]);
      if (!token || token.length > 2048 || !name || name.length > 120 || email.length > 254 ||
          !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
          !message || message.length > 6000 || extras.some(([, value]) => value.length > 2500)) {
        return reply(400, 'fields');
      }
      const files = form.getAll('attachments').filter((file) => file instanceof File && file.name);
      if (files.length > maxFiles || files.some((file) => file.size === 0 || file.size > maxFileBytes) ||
          files.reduce((total, file) => total + file.size, 0) > maxTotalBytes) {
        return reply(413, 'size');
      }
      const verified = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({secret: env.TURNSTILE_SECRET, response: token, remoteip: ip}),
      });
      if (!verified.ok) return reply(503, 'challenge_unavailable');
      const challenge = await verified.json();
      if (!challenge.success || challenge.hostname !== new URL(origin).hostname || challenge.action !== env.CHALLENGE_ACTION) {
        return reply(403, 'challenge');
      }
      const attachments = [];
      for (const file of files) {
        const extension = file.name.split('.').at(-1)?.toLowerCase().replace(/^jpeg$/, 'jpg');
        if (!Object.hasOwn(format, extension)) return reply(415, 'file_type');
        const [type, matches] = format[extension];
        const header = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()));
        if (!matches(header)) return reply(415, 'file_type');
        const filename = file.name.replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(-100);
        attachments.push({filename, type, disposition: 'attachment', content: await file.arrayBuffer()});
      }
      const details = extras.filter(([, value]) => value).map(([key, value]) => key + ': ' + value);
      await sendEmail(env, {
        from: env.MAIL_FROM,
        to: env.MAIL_TO,
        replyTo: email,
        subject: env.MAIL_SUBJECT || 'Website-Anfrage',
        text: [name, email, ...details, '', message].join('\n'),
        attachments,
      });
      return reply(200);
    } catch {
      return reply(503, 'delivery_unavailable');
    }
  },
};
