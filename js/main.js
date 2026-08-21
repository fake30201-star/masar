// ===== شريط الطريق العلوي: يتحرك مؤشر السيارة مع نسبة السكرول =====
const roadProgress = document.getElementById('road-progress');
const carMarker = document.getElementById('car-marker');
const pctLabel = document.getElementById('pct-label');

function updateRoadProgress(){
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

  if(scrollTop > 80){ roadProgress.classList.add('visible'); }
  else{ roadProgress.classList.remove('visible'); }

  // بما إن الصفحة RTL، السيارة تبدأ من اليمين وتتحرك ناحية الشمال مع تقدم القراءة
  carMarker.style.right = pct + '%';
  pctLabel.textContent = Math.round(pct).toString().padStart(2,'0') + '%';
}
window.addEventListener('scroll', updateRoadProgress, { passive:true });
updateRoadProgress();

// ===== عداد الأرقام عند الظهور في الشاشة =====
function animateCount(el){
  const target = parseInt(el.getAttribute('data-count'), 10) || 0;
  const duration = 1400;
  const start = performance.now();

  function tick(now){
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString('en-US');
    if(progress < 1){ requestAnimationFrame(tick); }
  }
  requestAnimationFrame(tick);
}

// ===== IntersectionObserver: ظهور العناصر + تشغيل العدادات =====
const revealEls = document.querySelectorAll('.reveal');
const countEls = document.querySelectorAll('[data-count]');
const countedAlready = new WeakSet();

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('in');
    }
  });
}, { threshold: 0.15 });

revealEls.forEach(el => io.observe(el));

const countIo = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting && !countedAlready.has(entry.target)){
      countedAlready.add(entry.target);
      animateCount(entry.target);
    }
  });
}, { threshold: 0.5 });

countEls.forEach(el => countIo.observe(el));
