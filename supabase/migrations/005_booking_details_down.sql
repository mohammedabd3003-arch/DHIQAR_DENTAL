-- DR.UR — تراجع Migration 005: يحذف الدالة ويعيد get_booking كما في 004.
-- الأعمدة تبقى بقيمها حتى لا تضيع بيانات؛ لحذفها يدوياً (يمسح التفاصيل نهائياً):
--   alter table public.bookings drop constraint if exists bookings_details_chk;
--   alter table public.bookings drop column if exists patient_age, drop column if exists patient_gender,
--     drop column if exists patient_area, drop column if exists visit_reason, drop column if exists first_visit;
drop function if exists public.create_booking_ex(uuid, timestamptz, text, text, text, integer, text, text, text, boolean);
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
