-- DR.UR — Migration 005 (v5.4.1): معلومات اختيارية بسيطة عن المراجع عند الحجز
-- (العمر، الجنس، المنطقة، سبب الزيارة، أول زيارة). لا تاريخ مرضي ولا موقع GPS.
-- آمنة: إضافة أعمدة قابلة للفراغ + دالة جديدة. create_booking الحالية لم تتغيّر.
-- التراجع: 005_booking_details_down.sql
-- © 2026 DR.UR — جميع الحقوق محفوظة.
set check_function_bodies = off;

alter table public.bookings add column if not exists patient_age smallint;
alter table public.bookings add column if not exists patient_gender text;
alter table public.bookings add column if not exists patient_area text;
alter table public.bookings add column if not exists visit_reason text;
alter table public.bookings add column if not exists first_visit boolean;
do $$ begin
  alter table public.bookings add constraint bookings_details_chk check (
    (patient_age is null or patient_age between 1 and 120)
    and (patient_gender is null or patient_gender in ('male','female'))
    and (patient_area is null or char_length(patient_area) between 1 and 60)
    and (visit_reason is null or visit_reason in ('checkup','pain','cleaning','filling','extraction','ortho','cosmetic','kids','emergency','other')));
exception when duplicate_object then null; end $$;

-- حجز مع التفاصيل الاختيارية في استدعاء واحد (ذرّي): يستدعي create_booking كما هي ثم يحفظ التفاصيل
create or replace function public.create_booking_ex(
  p_doctor uuid, p_start timestamptz, p_name text, p_phone text, p_note text default null,
  p_age integer default null, p_gender text default null, p_area text default null,
  p_reason text default null, p_first boolean default null)
returns table (token uuid, booking_id uuid, start_at timestamptz, status text)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare r record; ar text := nullif(btrim(coalesce(p_area,'')),''); g text := nullif(btrim(coalesce(p_gender,'')),''); rs text := nullif(btrim(coalesce(p_reason,'')),'');
begin
  if p_age is not null and (p_age < 1 or p_age > 120) then raise exception 'العمر غير صحيح'; end if;
  if g is not null and g not in ('male','female') then raise exception 'قيمة الجنس غير صحيحة'; end if;
  if ar is not null and char_length(ar) > 60 then raise exception 'اسم المنطقة طويل'; end if;
  if rs is not null and rs not in ('checkup','pain','cleaning','filling','extraction','ortho','cosmetic','kids','emergency','other') then
    raise exception 'سبب الزيارة غير صحيح'; end if;
  select * into r from public.create_booking(p_doctor, p_start, p_name, p_phone, p_note);
  update public.bookings set patient_age = p_age::smallint, patient_gender = g, patient_area = ar, visit_reason = rs, first_visit = p_first
   where id = r.booking_id;
  return query select r.token, r.booking_id, r.start_at, r.status;
end $$;
revoke all on function public.create_booking_ex(uuid, timestamptz, text, text, text, integer, text, text, text, boolean) from public;
grant execute on function public.create_booking_ex(uuid, timestamptz, text, text, text, integer, text, text, text, boolean) to anon, authenticated;

-- get_booking يُرجع التفاصيل أيضاً (للمراجع صاحب الرمز فقط)
create or replace function public.get_booking(p_token uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', b.id, 'ref_code', b.ref_code, 'status', b.status, 'start_at', b.start_at, 'end_at', b.end_at, 'proposed_start_at', b.proposed_start_at,
    'doctor_note', b.doctor_note, 'patient_name', b.patient_name, 'note', b.note, 'created_at', b.created_at,
    'patient_age', b.patient_age, 'patient_gender', b.patient_gender, 'patient_area', b.patient_area,
    'visit_reason', b.visit_reason, 'first_visit', b.first_visit,
    'doctor', jsonb_build_object('id', d.id, 'slug', d.slug, 'name', d.name, 'spec', d.spec, 'clinic', d.clinic, 'area', d.area,
                                 'address', d.address, 'phone', d.phone, 'whatsapp', d.whatsapp, 'lat', d.lat, 'lng', d.lng, 'photo_url', d.photo_url),
    'review', (select jsonb_build_object('rating', r.rating, 'comment', r.comment) from public.reviews r where r.booking_id = b.id))
  from public.bookings b join public.doctors d on d.id = b.doctor_id where b.token = p_token;
$$;
