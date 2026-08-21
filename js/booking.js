// ============================================
// تحميل العربيات في قايمة الحجز + إرسال الحجز لـ Supabase
// لو الاتصال لسه مش متظبط (js/supabase-config.js) هيشتغل بوضع تجريبي محلي
// ============================================

const FALLBACK_CARS = [
  { id: 'demo-1', name: 'رانج روفر سبورت', price_per_day: 2400 },
  { id: 'demo-2', name: 'بورش 911 كاريرا', price_per_day: 4800 },
  { id: 'demo-3', name: 'هيونداي إلنترا', price_per_day: 750 },
];

async function loadCarsIntoSelect(){
  const select = document.getElementById('carSelect');
  if(!select) return;

  let cars = FALLBACK_CARS;

  if (typeof SUPABASE_CONFIGURED !== 'undefined' && SUPABASE_CONFIGURED && supabaseClient) {
    const { data, error } = await supabaseClient
      .from('cars')
      .select('id, name, price_per_day')
      .eq('available', true)
      .order('created_at', { ascending: true });
    if (!error && data && data.length) {
      cars = data;
    }
  }

  select.innerHTML = cars
    .map(c => `<option value="${c.id}">${c.name} — ${c.price_per_day} ج/يوم</option>`)
    .join('');
}

function showBookingMsg(text, kind){
  const msg = document.getElementById('bookingMsg');
  if(!msg) return;
  msg.textContent = text;
  msg.className = 'booking-msg ' + (kind || '');
}

async function handleBookingSubmit(e){
  e.preventDefault();
  const form = e.target;
  const btn = document.getElementById('bookingSubmit');
  const formData = new FormData(form);

  const payload = {
    customer_name: formData.get('customer_name'),
    phone: formData.get('phone'),
    car_id: formData.get('car_id'),
    start_date: formData.get('start_date'),
    end_date: formData.get('end_date'),
  };

  if (new Date(payload.end_date) < new Date(payload.start_date)) {
    showBookingMsg('تاريخ التسليم لازم يكون بعد تاريخ الاستلام.', 'err');
    return;
  }

  btn.disabled = true;
  showBookingMsg('جاري إرسال الحجز...', '');

  if (typeof SUPABASE_CONFIGURED !== 'undefined' && SUPABASE_CONFIGURED && supabaseClient) {
    // car_id ممكن يكون فارغ لو حصل fallback على عربية تجريبية (demo-x)
    if (payload.car_id.startsWith('demo-')) payload.car_id = null;
    const { error } = await supabaseClient.from('bookings').insert([payload]);
    btn.disabled = false;
    if (error) {
      showBookingMsg('حصل خطأ أثناء الحجز: ' + error.message, 'err');
    } else {
      showBookingMsg('تم استلام حجزك! هنتواصل معاك للتأكيد قريب.', 'ok');
      form.reset();
      loadCarsIntoSelect();
    }
  } else {
    // وضع تجريبي: مفيش قاعدة بيانات متوصلة لسه
    setTimeout(() => {
      btn.disabled = false;
      showBookingMsg('الموقع لسه مش متوصل بقاعدة البيانات (Supabase). حط بياناتك في js/supabase-config.js.', 'err');
    }, 400);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCarsIntoSelect();
  const form = document.getElementById('bookingForm');
  if (form) form.addEventListener('submit', handleBookingSubmit);
});
