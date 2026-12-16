// DengeTartı üye kartını Apple Wallet kartı (.pkpass) olarak üretir.
// 1) POST /api/pass  (Authorization: Bearer <Supabase oturum anahtarı>)
//    Oturumu doğrular, kısa ömürlü (2 dk) imzalı bir indirme bağlantısı döndürür.
// 2) GET /api/pass?p=...&s=...
//    Bağlantıyı doğrular, kartı imzalayıp application/vnd.apple.pkpass olarak döndürür (iPhone "Ekle" ekranını açar).
// Kart yalnızca ad, üye kodu ve üyelik tarihini taşır; sağlık verisi konmaz.
// İki çalışma biçimi (README → Apple Wallet):
//  a) WalletWallet servisi: Vercel'de yalnızca WALLETWALLET_API_KEY (Apple Developer hesabı gerekmez; kartı servis imzalar)
//  b) Kendi Apple sertifikanız: PASS_TYPE_ID, APPLE_TEAM_ID, PASS_CERT_PEM, PASS_KEY_PEM, WWDR_CERT_PEM (ikisi de varsa bu kullanılır)
// İsteğe bağlı: PASS_KEY_PASSPHRASE, SUPABASE_URL, SUPABASE_ANON_KEY (yoksa config.js'teki herkese açık değerler kullanılır)
const crypto = require('crypto');
const ASSETS = require('./_pass-assets');

const SB_URL = process.env.SUPABASE_URL || 'https://kmyfdulvsevroenbnipv.supabase.co';
const SB_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_g5wirQ6udOqa0G8tdWRe8w_j6eDbnKi';

const pem = v => { if (!v) return ''; v = String(v).trim(); return v.includes('-----BEGIN') ? v.replace(/\\n/g, '\n') : Buffer.from(v, 'base64').toString('utf8'); };
function cfg() {
  return { type: process.env.PASS_TYPE_ID, team: process.env.APPLE_TEAM_ID, cert: pem(process.env.PASS_CERT_PEM), key: pem(process.env.PASS_KEY_PEM),
    pass: process.env.PASS_KEY_PASSPHRASE || '', wwdr: pem(process.env.WWDR_CERT_PEM) };
}
const own = c => !!(c.type && c.team && c.cert && c.key && c.wwdr);
const WW_KEY = () => String(process.env.WALLETWALLET_API_KEY || '').trim();
const ready = c => own(c) || !!WW_KEY();
const linkKey = c => own(c) ? c.key : WW_KEY();
const memberCode = id => 'DT-' + String(id).replace(/-/g, '').slice(0, 8).toUpperCase();
const hmac = (c, s) => crypto.createHmac('sha256', crypto.createHash('sha256').update('dt-pass|' + linkKey(c)).digest()).update(s).digest('base64url');

function json(res, code, obj) { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); }

/* --- zip (sıkıştırmasız) --- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const loc = [], cen = []; let off = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name, 'utf8'), crc = crc32(data);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(0, 8);
    h.writeUInt32LE(0, 10); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26); h.writeUInt16LE(0, 28);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(0, 10);
    c.writeUInt32LE(0, 12); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28);
    c.writeUInt32LE(off, 42);
    loc.push(h, n, data); cen.push(c, n); off += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(cen), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...loc, cd, e]);
}

/* --- WalletWallet servisiyle kart --- */
// Pro (ya da 30 günlük deneme) planında logo, renk ve hologram şeridi eklenir; plan izin vermezse otomatik olarak düz koyu karta dönülür.
async function wwPass(m, site, ua) {
  const kod = memberCode(m.u), img = n => site + '/icons/wallet/' + n;
  // Poster düzeni (tam ekran arka plan) yalnızca iOS 27 ve sonrasında çizilir; eski iOS'ta aynı kart düz siyah görünür.
  // Bu yüzden kartı indiren telefonun sürümüne bakılır: iOS 27+ poster, daha eskisi aynı tasarımın şeritli hâli.
  const ios = +((String(ua || '').match(/(?:iPhone|iPad|CPU) OS (\d+)_/) || [])[1] || 0);
  const base = { color: '#08080B', logoURL: img('logo.png'), iconURL: img('icon.png'), wideLogoURL: img('wide-logo.png'),
    featuredActions: [{ identifier: 'avantajlar', type: 'membershipBenefits', url: site + '/avantajlar' }] };
  const pro = ios >= 27
    ? { ...base, backgroundURL: img('obsidyen/background.png'), headerFields: [{ label: 'ÜYE NO', value: kod }], footerFields: [{ value: 'Koşu Kulübü' }] }
    : { ...base, stripURL: img('obsidyen/strip.png') };
  const tries = [pro, {}];
  let r;
  for (const extra of tries) { r = await wwCall(m, kod, extra); if (r.ok || ![400, 402, 403].includes(r.status)) break; }
  return wwRead(r);
}
function wwCall(m, kod, extra) {
  return fetch('https://api.walletwallet.dev/api/passes?format=binary', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + WW_KEY() },
    body: JSON.stringify({
      ...extra,
      logoText: 'DengeTartı', organizationName: 'DengeTartı', description: 'DengeTartı üye kartı', colorPreset: 'dark', sharingProhibited: true,
      ...(extra.backgroundURL
        ? { primaryFields: [{ label: 'Üye', value: m.ad }, { label: 'Üyelik', value: m.since }] }
        : extra.stripURL
          ? { secondaryFields: [{ label: 'ÜYE', value: m.ad }, { label: 'ÜYE NO', value: kod }, { label: 'ÜYELİK', value: m.since }] }
          : { primaryFields: [{ label: 'ÜYE', value: m.ad }], secondaryFields: [{ label: 'ÜYE KODU', value: kod }, { label: 'ÜYELİK', value: m.since }] }),
      backFields: [
        { label: 'Nasıl kullanılır', value: 'Kulüp koşularına ve etkinliklere gelirken bu kartı açıp kodu görevliye gösterin.' },
        { label: 'Üyelik avantajları', value: 'Anlaşmalı yerlerde indirim: https://dengetarti.vercel.app/avantajlar' },
        { label: 'Uygulama', value: 'https://dengetarti.vercel.app' },
        { label: 'Hakkında', value: 'DengeTartı bir öğrenci araştırma projesidir.' }],
      barcodeValue: kod, barcodeFormat: 'QR', barcodeAltText: kod
    })
  });
}
async function wwRead(r) {
  const ct = r.headers.get('content-type') || '';
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    if (r.status === 429) throw new Error('Bu ayki kart hakkı doldu' + (j.resetDate ? ' (' + j.resetDate + ' tarihinde yenilenir)' : ''));
    if (r.status === 401) throw new Error('WalletWallet anahtarı geçersiz; Vercel\'deki WALLETWALLET_API_KEY değerini kontrol edin');
    throw new Error(j.error || j.message || ('WalletWallet hatası ' + r.status));
  }
  if (/json/i.test(ct)) {
    const j = await r.json();
    if (typeof j.applePass === 'string' && /^https:\/\//.test(j.applePass)) return { url: j.applePass };
    if (typeof j.applePass === 'string' && j.applePass.length > 100) return { buf: Buffer.from(j.applePass.replace(/^data:[^,]+,/, ''), 'base64') };
    if (typeof j.shareUrl === 'string' && /^https:\/\//.test(j.shareUrl)) return { url: j.shareUrl };
    throw new Error('WalletWallet beklenmeyen yanıt verdi');
  }
  return { buf: Buffer.from(await r.arrayBuffer()) };
}

/* --- kart (kendi sertifikamızla) --- */
function buildPass(c, m) {
  const forge = require('node-forge');
  const kod = memberCode(m.u);
  const pass = {
    formatVersion: 1, passTypeIdentifier: c.type, teamIdentifier: c.team, serialNumber: m.u,
    organizationName: 'DengeTartı', description: 'DengeTartı üye kartı', logoText: 'DengeTartı',
    foregroundColor: 'rgb(255, 255, 255)', labelColor: 'rgb(185, 196, 255)', backgroundColor: 'rgb(16, 23, 65)',
    generic: {
      primaryFields: [{ key: 'ad', label: 'ÜYE', value: m.ad }],
      secondaryFields: [{ key: 'kod', label: 'ÜYE KODU', value: kod }, { key: 'uyelik', label: 'ÜYELİK', value: m.since }],
      backFields: [
        { key: 'nasil', label: 'Nasıl kullanılır', value: 'Kulüp koşularına ve etkinliklere gelirken bu kartı açıp kodu görevliye gösterin.' },
        { key: 'avantaj', label: 'Üyelik avantajları', value: 'Anlaşmalı yerlerde indirim: https://dengetarti.vercel.app/avantajlar' },
        { key: 'site', label: 'Uygulama', value: 'https://dengetarti.vercel.app' },
        { key: 'proje', label: 'Hakkında', value: 'DengeTartı bir öğrenci araştırma projesidir.' }]
    },
    barcodes: [{ format: 'PKBarcodeFormatQR', message: kod, messageEncoding: 'iso-8859-1', altText: kod }],
    barcode: { format: 'PKBarcodeFormatQR', message: kod, messageEncoding: 'iso-8859-1', altText: kod }
  };
  const files = [['pass.json', Buffer.from(JSON.stringify(pass), 'utf8')], ...Object.entries(ASSETS).map(([n, b64]) => [n, Buffer.from(b64, 'base64')])];
  const manifest = {}; files.forEach(([n, d]) => { manifest[n] = crypto.createHash('sha1').update(d).digest('hex'); });
  const mbuf = Buffer.from(JSON.stringify(manifest), 'utf8');

  const cert = forge.pki.certificateFromPem(c.cert), wwdr = forge.pki.certificateFromPem(c.wwdr);
  const key = c.pass ? forge.pki.decryptRsaPrivateKey(c.key, c.pass) : forge.pki.privateKeyFromPem(c.key);
  if (!key) throw new Error('Özel anahtar okunamadı (parola?)');
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(mbuf.toString('binary'));
  p7.addCertificate(cert); p7.addCertificate(wwdr);
  p7.addSigner({ key, certificate: cert, digestAlgorithm: forge.pki.oids.sha256,
    authenticatedAttributes: [{ type: forge.pki.oids.contentType, value: forge.pki.oids.data }, { type: forge.pki.oids.messageDigest }, { type: forge.pki.oids.signingTime, value: new Date() }] });
  p7.sign({ detached: true });
  const sig = Buffer.from(forge.asn1.toDer(p7.toAsn1()).getBytes(), 'binary');
  return zip([...files, ['manifest.json', mbuf], ['signature', sig]]);
}

module.exports = async (req, res) => {
  const c = cfg();
  try {
    if (req.method === 'POST') {
      if (!ready(c)) return json(res, 501, { kurulum: true });
      const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (!tok) return json(res, 401, { hata: 'Oturum yok' });
      const ur = await fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok } });
      if (!ur.ok) return json(res, 401, { hata: 'Oturum doğrulanamadı' });
      const user = await ur.json();
      const pr = await fetch(SB_URL + '/rest/v1/profiles?select=ad,created_at&id=eq.' + encodeURIComponent(user.id), { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok } });
      const row = pr.ok ? (await pr.json())[0] || {} : {};
      const ad = String(row.ad || (user.user_metadata && user.user_metadata.ad) || user.email || 'Üye').slice(0, 40);
      const since = new Date(row.created_at || user.created_at || Date.now()).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
      const p = Buffer.from(JSON.stringify({ u: user.id, ad, since, exp: Date.now() + 120000 }), 'utf8').toString('base64url');
      return json(res, 200, { url: '/api/pass?p=' + p + '&s=' + hmac(c, p) });
    }
    if (req.method === 'GET') {
      if (!ready(c)) { res.statusCode = 501; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); return res.end('Apple Wallet kartı henüz kurulmadı.'); }
      const q = new URL(req.url, 'http://x').searchParams, p = q.get('p') || '', s = q.get('s') || '', want = hmac(c, p);
      let m = null;
      if (s.length === want.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want))) { try { m = JSON.parse(Buffer.from(p, 'base64url').toString('utf8')); } catch (e) { m = null; } }
      if (!m || !m.u || !(m.exp > Date.now())) { res.statusCode = 403; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); return res.end('Bağlantının süresi doldu. Uygulamadan tekrar "Apple Wallet\'a Ekle"ye dokunun.'); }
      let buf;
      if (own(c)) buf = buildPass(c, m);
      else { const o = await wwPass(m, process.env.SITE_URL || ('https://' + (req.headers['x-forwarded-host'] || req.headers.host)), req.headers['user-agent']); if (o.url) { res.statusCode = 302; res.setHeader('Location', o.url); res.setHeader('Cache-Control', 'no-store'); return res.end(); } buf = o.buf; }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
      res.setHeader('Content-Disposition', 'attachment; filename="dengetarti-uye-karti.pkpass"');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(buf);
    }
    res.statusCode = 405; res.setHeader('Allow', 'GET, POST'); res.end();
  } catch (e) {
    if (req.method === 'GET') { res.statusCode = 502; res.setHeader('Content-Type', 'text/html; charset=utf-8'); const t = String(e && e.message || e).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
      return res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;padding:24px"><h2>Kart oluşturulamadı</h2><p>' + t + '</p><p><a href="/">Uygulamaya dön</a></p>'); }
    return json(res, 500, { hata: 'Kart oluşturulamadı: ' + (e && e.message || e) });
  }
};
module.exports.memberCode = memberCode;
module.exports._buildPass = buildPass;
