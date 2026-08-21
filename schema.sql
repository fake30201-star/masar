-- ============================================
-- مسار — سكيما قاعدة بيانات Supabase
-- الصق الكود ده كله في: Supabase Dashboard > SQL Editor > New query > Run
-- ============================================

-- تفعيل الإضافة اللازمة لتوليد UUID
create extension if not exists "pgcrypto";

-- ---------- جدول العربيات ----------
create table if not exists cars (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,           -- مثال: SUV فاخر / رياضية / اقتصادي
  price_per_day numeric not null,
  seats int not null default 5,
  transmission text not null default 'أتوماتيك',
  available boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- جدول الحجوزات ----------
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  car_id uuid references cars(id) on delete set null,
  start_date date not null,
  end_date date not null,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

-- ---------- تفعيل حماية الصفوف (RLS) ----------
alter table cars enable row level security;
alter table bookings enable row level security;

-- أي حد (حتى بدون تسجيل دخول) يقدر يشوف العربيات المتاحة على الموقع
create policy "public can read cars"
  on cars for select
  using (true);

-- أي زائر يقدر يبعت حجز جديد من فورم الموقع
create policy "public can insert booking"
  on bookings for insert
  with check (true);

-- بس الأدمن (اللي عامل تسجيل دخول) يقدر يشوف كل الحجوزات
create policy "admin can read bookings"
  on bookings for select
  using (auth.role() = 'authenticated');

-- بس الأدمن يقدر يعدّل حالة الحجز (تأكيد/إلغاء)
create policy "admin can update bookings"
  on bookings for update
  using (auth.role() = 'authenticated');

-- بس الأدمن يقدر يضيف/يعدّل العربيات
create policy "admin can manage cars"
  on cars for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ---------- بيانات تجريبية للأسطول ----------
insert into cars (name, category, price_per_day, seats, transmission) values
  ('رانج روفر سبورت', 'SUV فاخر', 2400, 5, 'أتوماتيك · دفع رباعي'),
  ('بورش 911 كاريرا', 'رياضية', 4800, 2, 'أتوماتيك · 450 حصان'),
  ('هيونداي إلنترا', 'اقتصادي', 750, 5, 'أتوماتيك')
on conflict do nothing;
