// ============================================
// تسجيل دخول الأدمن (Supabase Auth) + وضع تجريبي بدون قاعدة بيانات
// ============================================

function showLoginMsg(text, kind){
  const msg = document.getElementById('loginMsg');
  if(!msg) return;
  msg.textContent = text;
  msg.className = 'booking-msg ' + (kind || '');
}

function unlockDashboard(){
  document.getElementById('loginOverlay').style.display = 'none';
  document.getElementById('dashApp').classList.remove('dash-app-hidden');
  document.dispatchEvent(new CustomEvent('dashboard-unlocked'));
}

async function handleLoginSubmit(e){
  e.preventDefault();
  const btn = document.getElementById('loginBtn');
  const formData = new FormData(e.target);
  const email = formData.get('email');
  const password = formData.get('password');

  if (!(typeof SUPABASE_CONFIGURED !== 'undefined' && SUPABASE_CONFIGURED && supabaseClient)) {
    showLoginMsg('الموقع لسه مش متوصل بقاعدة البيانات. استخدم "الوضع التجريبي" تحت.', 'err');
    return;
  }

  btn.disabled = true;
  showLoginMsg('جاري تسجيل الدخول...', '');

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  btn.disabled = false;

  if (error) {
    showLoginMsg('بيانات الدخول غلط: ' + error.message, 'err');
  } else {
    unlockDashboard();
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const loginForm = document.getElementById('loginForm');
  const demoBtn = document.getElementById('demoModeBtn');

  if (loginForm) loginForm.addEventListener('submit', handleLoginSubmit);
  if (demoBtn) demoBtn.addEventListener('click', unlockDashboard);

  // لو الأدمن مسجل دخول بالفعل (سيشن محفوظة) نتخطى شاشة الدخول
  if (typeof SUPABASE_CONFIGURED !== 'undefined' && SUPABASE_CONFIGURED && supabaseClient) {
    const { data } = await supabaseClient.auth.getSession();
    if (data && data.session) unlockDashboard();
  }
});
