/*
  DengeTartı — Supabase bağlantı ayarları
  Supabase panelinde: Project Settings → API (veya "Connect") bölümünden
  "Project URL" ve "Publishable key" (eski adıyla "anon public" key) değerlerini kopyalayın.
  Bu iki değer tarayıcıda görünmek üzere tasarlanmıştır; verileri koruyan şey
  veritabanındaki satır düzeyi güvenlik (RLS) kurallarıdır (supabase/schema.sql).
  ASLA "service_role" / "secret" anahtarını buraya yazmayın.
*/
window.DT_CONFIG = {
  SUPABASE_URL: "https://kmyfdulvsevroenbnipv.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_g5wirQ6udOqa0G8tdWRe8w_j6eDbnKi"
};
