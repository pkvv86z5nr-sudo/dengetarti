// Takvim dosyasını iPhone/Android'in takvim ekranında açılacak şekilde geri döndürür.
// Veri saklanmaz; gelen .ics metni doğrulanıp aynen yanıtlanır.
module.exports = (req, res) => {
  if (req.method !== 'POST') { res.statusCode = 405; res.setHeader('Allow', 'POST'); return res.end('Yalnızca POST'); }
  let ics = null;
  if (req.body && typeof req.body === 'object') ics = req.body.ics;
  else if (typeof req.body === 'string') ics = new URLSearchParams(req.body).get('ics');
  if (typeof ics !== 'string' || ics.length > 300000 || !/^BEGIN:VCALENDAR\r?\n/.test(ics) || !/END:VCALENDAR\s*$/.test(ics) || /<\s*script/i.test(ics)) {
    res.statusCode = 400; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); return res.end('Geçersiz takvim dosyası');
  }
  ics = ics.replace(/\r?\n/g, '\r\n');
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline; filename="dengetarti-plan.ics"');
  res.setHeader('Cache-Control', 'no-store');
  res.end(ics);
};
