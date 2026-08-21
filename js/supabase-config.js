// ============================================
// إعدادات الاتصال بـ Supabase
// هتلاقي القيمتين دول في: Supabase Dashboard > Settings > API
// SUPABASE_URL      -> "Project URL"
// SUPABASE_ANON_KEY -> "anon public" key
// ============================================

const SUPABASE_URL = 'https://hszdgfultrktrbotyvex.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhzemRnZnVsdHJrdHJib3R5dmV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcyNzI0MTUsImV4cCI6MjEwMjg0ODQxNX0.6ixmip6vcKeUdVZZEBqTssOqoHGQO_rh0JAXG_2fum0';

// بيتشك تلقائي إذا كنت لسه محطش القيم الحقيقية
const SUPABASE_CONFIGURED =
  SUPABASE_URL.startsWith('https://') && SUPABASE_ANON_KEY.length > 20;

let supabaseClient = null;
if (SUPABASE_CONFIGURED && window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
