// ===== عداد الأرقام لبطاقات الإحصائيات =====
function animateValue(el){
  const target = parseInt(el.getAttribute('data-count'), 10) || 0;
  const prefix = el.getAttribute('data-prefix') || '';
  const duration = 1200;
  const start = performance.now();

  function tick(now){
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = prefix + Math.round(eased * target).toLocaleString('en-US');
    if(progress < 1){ requestAnimationFrame(tick); }
  }
  requestAnimationFrame(tick);
}
document.querySelectorAll('.dstat-card .value').forEach(animateValue);

// ===== رسم sparkline بسيط داخل كل كارت =====
function drawSparkline(canvas){
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const values = canvas.getAttribute('data-spark').split(',').map(Number);
  const color = canvas.getAttribute('data-color') || '#D8A853';
  const w = rect.width, h = rect.height;
  const max = Math.max(...values), min = Math.min(...values);
  const pad = 4;

  ctx.beginPath();
  values.forEach((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2);
    if(i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // تعبئة خفيفة تحت الخط
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = 1;
}
document.querySelectorAll('.sparkline').forEach(drawSparkline);

// ===== الرسم البياني الأساسي لحجوزات آخر 7 أيام =====
function drawBookingsChart(){
  const canvas = document.getElementById('bookingsChart');
  if(!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const days = ['سبت','جمعة','خميس','أربع','تلات','اتنين','حد'];
  const confirmed = [40, 55, 48, 62, 58, 70, 66];
  const completed  = [28, 38, 33, 45, 41, 52, 49];
  const w = rect.width, h = rect.height;
  const padBottom = 26, padTop = 10;
  const max = Math.max(...confirmed, ...completed) * 1.15;
  const barGroupW = w / days.length;
  const barW = barGroupW * 0.28;

  ctx.clearRect(0, 0, w, h);
  ctx.font = '11px Tajawal, sans-serif';
  ctx.fillStyle = '#8A919C';
  ctx.textAlign = 'center';

  days.forEach((day, i) => {
    // ملاحظة: الترتيب البصري من اليمين للشمال بسبب RTL، فبنعكس الفهرسة بصريًا
    const groupCenter = w - (i + 0.5) * barGroupW;

    const hConf = ((confirmed[i] / max) * (h - padTop - padBottom));
    const hComp = ((completed[i] / max) * (h - padTop - padBottom));

    const yBase = h - padBottom;

    // عمود الحجوزات المؤكدة
    ctx.fillStyle = '#D8A853';
    roundRect(ctx, groupCenter - barW - 3, yBase - hConf, barW, hConf, 3);
    ctx.fill();

    // عمود الحجوزات المكتملة
    ctx.fillStyle = '#3FB68B';
    roundRect(ctx, groupCenter + 3, yBase - hComp, barW, hComp, 3);
    ctx.fill();

    // تسمية اليوم
    ctx.fillStyle = '#8A919C';
    ctx.fillText(day, groupCenter, h - 6);
  });
}

function roundRect(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

drawBookingsChart();
window.addEventListener('resize', () => {
  drawBookingsChart();
  document.querySelectorAll('.sparkline').forEach(drawSparkline);
});

// ===== تحميل بيانات حقيقية من Supabase بعد فتح اللوحة =====
function statusLabel(status){
  if (status === 'confirmed') return 'مؤكد';
  if (status === 'cancelled') return 'ملغي';
  return 'قيد المراجعة';
}

function initials(name){
  return (name || '؟؟').trim().slice(0, 2);
}

async function loadLiveBookings(){
  const tbody = document.querySelector('.bookings-table tbody');
  if (!tbody) return;
  if (!(typeof SUPABASE_CONFIGURED !== 'undefined' && SUPABASE_CONFIGURED && supabaseClient)) return; // يفضل يعرض الداتا التجريبية

  const { data, error } = await supabaseClient
    .from('bookings')
    .select('customer_name, phone, start_date, end_date, status, cars(name, price_per_day)')
    .order('created_at', { ascending: false })
    .limit(8);

  if (error || !data) return;

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--chrome-dim); padding:24px;">لسه مفيش حجوزات مسجّلة</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map(b => {
    const days = Math.max(1, Math.round((new Date(b.end_date) - new Date(b.start_date)) / 86400000));
    const carName = b.cars ? b.cars.name : '—';
    const total = b.cars ? (b.cars.price_per_day * days).toLocaleString('en-US') + ' ج' : '—';
    return `
      <tr>
        <td><div class="cust-cell"><span class="cust-avatar">${initials(b.customer_name)}</span> ${b.customer_name}</div></td>
        <td>${carName}</td>
        <td>${days} يوم</td>
        <td class="amount-cell">${total}</td>
        <td><span class="status-badge ${b.status}">${statusLabel(b.status)}</span></td>
      </tr>`;
  }).join('');
}

document.addEventListener('dashboard-unlocked', loadLiveBookings);
// لو الصفحة اتفتحت وهي مفتوحة فعلاً (سيشن محفوظة) نحاول التحميل على طول كمان
loadLiveBookings();
