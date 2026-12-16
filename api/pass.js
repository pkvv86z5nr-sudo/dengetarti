// DengeTartı üye kartını Apple Wallet kartı (.pkpass) olarak üretir.
// 1) POST /api/pass  (Authorization: Bearer <Supabase oturum anahtarı>)
//    Oturumu doğrular, kısa ömürlü (2 dk) imzalı bir indirme bağlantısı döndürür.
// 2) GET /api/pass?p=...&s=...
//    Bağlantıyı doğrular, kartı imzalayıp application/vnd.apple.pkpass olarak döndürür (iPhone "Ekle" ekranını açar).
// Kart yalnızca ad, üye kodu ve üyelik tarihini taşır; sağlık verisi konmaz.
// Gerekli Vercel ortam değişkenleri (README → Apple Wallet): PASS_TYPE_ID, APPLE_TEAM_ID, PASS_CERT_PEM, PASS_KEY_PEM, WWDR_CERT_PEM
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
const ready = c => !!(c.type && c.team && c.cert && c.key && c.wwdr);
const memberCode = id => 'DT-' + String(id).replace(/-/g, '').slice(0, 8).toUpperCase();
const hmac = (c, s) => crypto.createHmac('sha256', crypto.createHash('sha256').update('dt-pass|' + c.key).digest()).update(s).digest('base64url');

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

/* --- kart --- */
function buildPass(c, m) {
  const forge = require('node-forge');
  const kod = memberCode(m.u);
  const pass = {
    formatVersion: 1, passTypeIdentifier: c.type, teamIdentifier: c.team, serialNumber: m.u,
    organizationName: 'DengeTartı', description: 'DengeTartı üye kartı', logoText: 'DengeTartı',
    foregroundColor: 'rgb(255, 255, 255)', labelColor: 'rgb(214, 226, 255)', backgroundColor: 'rgb(59, 108, 246)',
    generic: {
      primaryFields: [{ key: 'ad', label: 'ÜYE', value: m.ad }],
      secondaryFields: [{ key: 'kod', label: 'ÜYE KODU', value: kod }, { key: 'uyelik', label: 'ÜYELİK', value: m.since }],
      backFields: [
        { key: 'nasil', label: 'Nasıl kullanılır', value: 'Kulüp koşularına ve etkinliklere gelirken bu kartı açıp kodu görevliye gösterin.' },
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
      const buf = buildPass(c, m);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
      res.setHeader('Content-Disposition', 'attachment; filename="dengetarti-uye-karti.pkpass"');
      res.setHeader('Cache-Control', 'no-store');
      return res.end(buf);
    }
    res.statusCode = 405; res.setHeader('Allow', 'GET, POST'); res.end();
  } catch (e) {
    return json(res, 500, { hata: 'Kart oluşturulamadı: ' + (e && e.message || e) });
  }
};
module.exports.memberCode = memberCode;
module.exports._buildPass = buildPass;
