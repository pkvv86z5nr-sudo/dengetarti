// Telefon bildirimi (web push) gönderir.
// POST /api/push  (Authorization: Bearer <Supabase oturum anahtarı>)
//   Yönetici: { uids: [...] | all: true, title, body, url }  → seçilen üyelerin (ya da herkesin) telefonlarına
//   Üye:      { test: true }                                → yalnızca kendi telefonlarına deneme bildirimi
// Gerekli Vercel ortam değişkenleri: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY (isteğe bağlı VAPID_SUBJECT)
// Abonelikler Supabase'den, isteği yapanın kendi yetkisiyle okunur (RLS); geçersiz olanlar silinir.
const webpush = require('web-push');

const SB_URL = process.env.SUPABASE_URL || 'https://kmyfdulvsevroenbnipv.supabase.co';
const SB_KEY = process.env.SUPABASE_ANON_KEY || 'sb_publishable_g5wirQ6udOqa0G8tdWRe8w_j6eDbnKi';
const json = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); };
const clip = (s, n) => String(s || '').trim().slice(0, n);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  const chunks = []; for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch (e) { return {}; }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.statusCode = 405; res.setHeader('Allow', 'POST'); return res.end(); }
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return json(res, 501, { kurulum: true });
  const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!tok) return json(res, 401, { hata: 'Oturum yok' });
  const H = { apikey: SB_KEY, Authorization: 'Bearer ' + tok };
  try {
    const ur = await fetch(SB_URL + '/auth/v1/user', { headers: H });
    if (!ur.ok) return json(res, 401, { hata: 'Oturum doğrulanamadı' });
    const me = await ur.json();
    const b = await body(req);
    // yönetim panelindeki ana anahtar: kapalıyken hiçbir telefona gönderilmez
    const st = await fetch(SB_URL + '/rest/v1/app_settings?select=value&key=eq.push', { headers: H }).then(r => r.ok ? r.json() : []).catch(() => []);
    if (st[0] && st[0].value && st[0].value.genel === false) return json(res, 200, { kapali: true, gonderildi: 0, cihaz: 0, silinen: 0 });
    let q, payload;
    if (b.test) {
      q = 'user_id=eq.' + me.id;
      payload = { title: 'DengeTartı', body: 'Bildirimler açık. Duyurular, yetkili yanıtları ve yeni koşular buraya gelecek.', url: '/' };
    } else {
      const ar = await fetch(SB_URL + '/rest/v1/rpc/is_admin', { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: '{}' });
      if (!ar.ok || (await ar.json()) !== true) return json(res, 403, { hata: 'Yetkiniz yok' });
      const title = clip(b.title, 80), text = clip(b.body, 300);
      if (!title || !text) return json(res, 400, { hata: 'Başlık ve mesaj gerekli' });
      if (b.all) q = 'id=gt.0';
      else {
        const ids = (Array.isArray(b.uids) ? b.uids : []).filter(x => UUID.test(x)).slice(0, 500);
        if (!ids.length) return json(res, 400, { hata: 'Alıcı yok' });
        q = 'user_id=in.(' + ids.join(',') + ')';
      }
      const url = typeof b.url === 'string' && /^\/[\w\-/?=&#.]*$/.test(b.url) ? b.url : '/';
      payload = { title, body: text, url, tag: clip(b.tag, 40) || undefined };
    }
    const sr = await fetch(SB_URL + '/rest/v1/push_subs?select=id,endpoint,p256dh,auth&' + q, { headers: H });
    if (!sr.ok) {
      const t = await sr.text();
      return json(res, /push_subs|relation|schema cache/i.test(t) ? 501 : 500, { hata: /push_subs|relation|schema cache/i.test(t) ? 'Veritabanı güncellemesi (010_push.sql) gerekli' : 'Abonelikler okunamadı', kurulum: /push_subs/i.test(t) });
    }
    const subs = await sr.json();
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:dengetarti@users.noreply.github.com', pub, priv);
    const data = JSON.stringify(payload);
    let sent = 0, gone = [];
    await Promise.all(subs.map(async s => {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, data, { TTL: 86400, urgency: 'normal' }); sent++; }
      catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) gone.push(s.id); }
    }));
    if (gone.length) await fetch(SB_URL + '/rest/v1/push_subs?id=in.(' + gone.join(',') + ')', { method: 'DELETE', headers: H }).catch(() => {});
    return json(res, 200, { gonderildi: sent, cihaz: subs.length, silinen: gone.length });
  } catch (e) {
    return json(res, 500, { hata: 'Gönderilemedi: ' + (e && e.message || e) });
  }
};
