-- DR.UR — Migration 004 (v5.4.0): مراجعة الحالات قبل النشر، رقم حجز للمتابعة، حقول «دقيقة من صحتك»
-- آمنة: إضافات فقط، لا حذف ولا تعديل بيانات (الحالات الحالية تبقى منشورة كما هي).
-- التراجع: 004_moderation_tracking_down.sql
-- © 2026 DR.UR — جميع الحقوق محفوظة.
set check_function_bodies = off;

-- ================= 1) مراجعة الحالات السريرية قبل النشر =================
alter table public.cases add column if not exists review_status text not null default 'approved';
do $$ begin
  alter table public.cases add constraint cases_review_status_chk check (review_status in ('pending','approved','rejected'));
exception when duplicate_object then null; end $$;
-- الحالات الموجودة تبقى «approved»؛ الجديدة من الآن «pending»
alter table public.cases alter column review_status set default 'pending';
alter table public.cases add column if not exists review_note text;
alter table public.cases add column if not exists reviewed_at timestamptz;
alter table public.cases add column if not exists radiograph_url text;
do $$ begin
  alter table public.cases add constraint cases_radiograph_url_chk check (radiograph_url is null or radiograph_url ~ '^https://');
exception when duplicate_object then null; end $$;
create index if not exists cases_review_idx on public.cases (review_status) where review_status = 'pending';

-- يعمل بعد protect_case (ترتيب الأسماء): الطبيب لا يحدد حالة المراجعة بنفسه
create or replace function public.case_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_owner_session() or public.is_staff() then
    if tg_op = 'UPDATE' and new.review_status is distinct from old.review_status then new.reviewed_at := now(); end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    -- لا نشر قبل اعتماد الطبيب
    if not exists (select 1 from public.doctors d where d.id = new.doctor_id and d.status = 'approved') then
      raise exception 'لا يمكن إضافة حالات قبل اعتماد صفحتك من الإدارة';
    end if;
    new.review_status := 'pending'; new.review_note := null; new.reviewed_at := null;
  else
    new.review_status := old.review_status; new.review_note := old.review_note; new.reviewed_at := old.reviewed_at;
    new.radiograph_url := old.radiograph_url;
    -- أي تعديل على المحتوى يعيد الحالة للمراجعة
    if (new.title, coalesce(new.note,''), coalesce(new.cat,''), coalesce(new.sessions,''))
       is distinct from (old.title, coalesce(old.note,''), coalesce(old.cat,''), coalesce(old.sessions,'')) then
      new.review_status := 'pending'; new.review_note := null; new.reviewed_at := null;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists cases_zmoderation on public.cases;
create trigger cases_zmoderation before insert or update on public.cases for each row execute function public.case_moderation();

create or replace function public.case_moderation_after()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.review_status = 'pending' then
    perform public.notify_staff('case_review', 'حالة جديدة بانتظار المراجعة', new.title, '#/admin/cases');
  elsif tg_op = 'UPDATE' and new.review_status is distinct from old.review_status then
    if new.review_status = 'pending' then
      perform public.notify_staff('case_review', 'حالة معدّلة بانتظار المراجعة', new.title, '#/admin/cases');
    else
      perform public.log_audit('case.' || new.review_status, 'cases', new.id::text, jsonb_build_object('title', new.title, 'note', new.review_note));
      perform public.notify(new.doctor_id, 'case_review',
        case new.review_status when 'approved' then 'نُشرت حالتك ✓' else 'لم تُقبل حالتك' end,
        coalesce(new.title,'') || coalesce(' — ' || new.review_note, ''), '#/dash/cases');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists cases_zmoderation_after on public.cases;
create trigger cases_zmoderation_after after insert or update on public.cases for each row execute function public.case_moderation_after();

drop policy if exists p_case_sel on public.cases;
create policy p_case_sel on public.cases for select using (
  (not hidden and review_status = 'approved' and exists (select 1 from public.doctors d where d.id = doctor_id and d.status = 'approved'))
  or doctor_id = auth.uid() or public.is_staff());

-- ================= 2) رقم حجز قصير للمتابعة =================
create or replace function public.gen_booking_ref()
returns text language plpgsql volatile set search_path = public as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; r text; i int;
begin
  loop
    r := 'UR-';
    for i in 1..6 loop r := r || substr(a, 1 + floor(random() * length(a))::int, 1); end loop;
    exit when not exists (select 1 from public.bookings where ref_code = r);
  end loop;
  return r;
end $$;
alter table public.bookings add column if not exists ref_code text;
update public.bookings set ref_code = public.gen_booking_ref() where ref_code is null;
alter table public.bookings alter column ref_code set default public.gen_booking_ref();
alter table public.bookings alter column ref_code set not null;
create unique index if not exists bookings_ref_code_uidx on public.bookings (ref_code);

-- متابعة الحجز بالرقم + آخر 4 أرقام من الهاتف: يُرجع الرمز السري للحجز فقط عند التطابق
create or replace function public.find_booking(p_ref text, p_phone_last4 text)
returns uuid language sql stable security definer set search_path = public as $$
  select b.token from public.bookings b
  where b.ref_code = upper(trim(p_ref)) and length(trim(p_phone_last4)) = 4
    and right(b.patient_phone, 4) = trim(p_phone_last4)
  limit 1;
$$;
revoke all on function public.find_booking(text,text) from public;
grant execute on function public.find_booking(text,text) to anon, authenticated;

-- get_booking يُرجع رقم الحجز أيضاً
create or replace function public.get_booking(p_token uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', b.id, 'ref_code', b.ref_code, 'status', b.status, 'start_at', b.start_at, 'end_at', b.end_at, 'proposed_start_at', b.proposed_start_at,
    'doctor_note', b.doctor_note, 'patient_name', b.patient_name, 'note', b.note, 'created_at', b.created_at,
    'doctor', jsonb_build_object('id', d.id, 'slug', d.slug, 'name', d.name, 'spec', d.spec, 'clinic', d.clinic, 'area', d.area,
                                 'address', d.address, 'phone', d.phone, 'whatsapp', d.whatsapp, 'lat', d.lat, 'lng', d.lng, 'photo_url', d.photo_url),
    'review', (select jsonb_build_object('rating', r.rating, 'comment', r.comment) from public.reviews r where r.booking_id = b.id))
  from public.bookings b join public.doctors d on d.id = b.doctor_id where b.token = p_token;
$$;

-- ================= 3) «دقيقة من صحتك»: حقول تحريرية للنصائح =================
alter table public.tips add column if not exists category text;
alter table public.tips add column if not exists source_title text;
alter table public.tips add column if not exists source_url text;
alter table public.tips add column if not exists reviewer_name text;
alter table public.tips add column if not exists image_url text;
alter table public.tips add column if not exists published boolean not null default true;
do $$ begin
  alter table public.tips add constraint tips_urls_chk check ((source_url is null or source_url ~ '^https?://') and (image_url is null or image_url ~ '^https://'));
exception when duplicate_object then null; end $$;
drop policy if exists p_tip_sel on public.tips;
create policy p_tip_sel on public.tips for select using (published or public.is_admin());

-- ================= 4) سبب الرفض وإعادة تقديم طلب الانضمام =================
alter table public.doctors add column if not exists status_note text;
-- يعمل بعد protect_doctor: الطبيب لا يكتب سبب الرفض بنفسه، وتعديله لطلب مرفوض يعيده «قيد المراجعة»
create or replace function public.doctor_reapply()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_owner_session() or public.is_admin() then return new; end if;
  if tg_op = 'INSERT' then new.status_note := null; return new; end if;
  new.status_note := old.status_note;
  if old.status = 'rejected' then
    new.status := 'pending'; new.status_note := null;
    perform public.notify_staff('doctor_request', 'إعادة تقديم طلب: ' || new.name, coalesce(new.spec,'') || ' · ' || coalesce(new.area,''), '#/admin/req');
    perform public.log_audit('doctor.reapply', 'doctors', new.id::text, jsonb_build_object('name', new.name));
  end if;
  return new;
end $$;
drop trigger if exists doctors_zreapply on public.doctors;
create trigger doctors_zreapply before insert or update on public.doctors for each row execute function public.doctor_reapply();
