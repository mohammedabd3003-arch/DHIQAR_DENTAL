set -e
DB=up_test; psql -q -c "drop database if exists $DB" -c "create database $DB"
for f in tests/00_supabase_stub.sql migrations/001_initial.sql migrations/002_location_license.sql migrations/003_platform.sql; do psql -q -v ON_ERROR_STOP=1 -d $DB -f $f >/dev/null; done
psql -q -d $DB <<'SQL'
insert into auth.users(id,email) values ('00000000-0000-0000-0000-0000000000d9','old@x.iq');
insert into public.profiles(id) values ('00000000-0000-0000-0000-0000000000d9') on conflict do nothing;
insert into public.doctors(id,name,spec,area,status,booking_enabled,slot_minutes,days,open_from,open_to) values ('00000000-0000-0000-0000-0000000000d9','قديم','عام','الناصرية','approved',true,30,'{0,1,2,3,4,5,6}','00:00','23:59');
insert into public.cases(doctor_id,title,after_url,consent_confirmed) values ('00000000-0000-0000-0000-0000000000d9','حالة قديمة','https://abc.supabase.co/storage/v1/object/public/media/o.jpg',true);
insert into public.bookings(doctor_id,patient_name,patient_phone,start_at,end_at,status) values ('00000000-0000-0000-0000-0000000000d9','قديم','07801231231',now()+interval '1 day',now()+interval '1 day 30 min','confirmed');
SQL
psql -q -v ON_ERROR_STOP=1 -d $DB -f migrations/004_moderation_tracking.sql >/dev/null
psql -q -At -d $DB -c "select 'old case review_status='||review_status from public.cases" -c "select 'old booking ref='||ref_code from public.bookings"
psql -q -v ON_ERROR_STOP=1 -d $DB -f migrations/004_moderation_tracking_down.sql >/dev/null && echo "down migration OK"
psql -q -v ON_ERROR_STOP=1 -d $DB -f migrations/004_moderation_tracking.sql >/dev/null && echo "re-apply 004 OK (idempotent)"
