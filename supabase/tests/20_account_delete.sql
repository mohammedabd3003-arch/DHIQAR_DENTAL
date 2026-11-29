-- يحاكي بالضبط ما تفعله دالة delete-account بصلاحية service_role، ويتحقق أن القيود والمشغّلات لا تمنعه
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate public._t;
-- مريض مرتبط بحجوزات وتقييمات
select count(*) as patient_bookings from public.bookings where patient_id='00000000-0000-0000-0000-0000000000b1';
select count(*) as patient_reviews from public.reviews where patient_id='00000000-0000-0000-0000-0000000000b1';
-- حجز قادم مؤكد للمريض لاختبار الإلغاء
select public._as(null);
reset role;
insert into public.bookings (doctor_id, patient_id, patient_name, patient_phone, start_at, end_at, status)
select '00000000-0000-0000-0000-0000000000d2','00000000-0000-0000-0000-0000000000b1','مريض تجربة','07801234567', now()+interval '3 days', now()+interval '3 days 30 minutes','confirmed'
where exists (select 1 from public.doctors where id='00000000-0000-0000-0000-0000000000d2');
-- صلاحية service_role كما في Edge Function
set role service_role;
select set_config('request.jwt.claims','{"role":"service_role"}',false), set_config('request.jwt.claim.sub','',false);
select public._run('مريض: إلغاء المواعيد القادمة', $q$update public.bookings set status='cancelled', cancelled_by='patient', updated_at=now() where patient_id='00000000-0000-0000-0000-0000000000b1' and status in ('pending','confirmed') and start_at>now()$q$);
select public._run('مريض: حذف تقييماته', $q$delete from public.reviews where patient_id='00000000-0000-0000-0000-0000000000b1'$q$);
select public._run('مريض: محو الاسم والرقم من حجوزاته', $q$update public.bookings set patient_name='مستخدم محذوف', patient_phone='07000000000', note=null, patient_age=null, patient_gender=null, patient_area=null, visit_reason=null, first_visit=null, updated_at=now() where patient_id='00000000-0000-0000-0000-0000000000b1'$q$);
select public._ok('مريض: لا موعد قادم فعّال', not exists (select 1 from public.bookings where patient_id='00000000-0000-0000-0000-0000000000b1' and status in ('pending','confirmed') and start_at>now()));
select public._ok('مريض: لا اسم أو رقم باقٍ', not exists (select 1 from public.bookings where patient_id='00000000-0000-0000-0000-0000000000b1' and (patient_name<>'مستخدم محذوف' or patient_phone<>'07000000000' or patient_age is not null or patient_area is not null)));
reset role; select set_config('request.jwt.claims','',false);
-- auth.admin.deleteUser ينفّذه خادم المصادقة بدوره الخاص (لا service_role عبر REST)
select public._run('مريض: حذف الحساب', $q$delete from auth.users where id='00000000-0000-0000-0000-0000000000b1'$q$);
set role service_role; select set_config('request.jwt.claims','{"role":"service_role"}',false);
select public._ok('مريض: الملف الشخصي محذوف', not exists (select 1 from public.profiles where id='00000000-0000-0000-0000-0000000000b1'));
select public._ok('مريض: الحجوزات باقية للعيادة بلا ربط', not exists (select 1 from public.bookings where patient_id='00000000-0000-0000-0000-0000000000b1'));
-- طبيب
select count(*) as doctor_cases from public.cases where doctor_id='00000000-0000-0000-0000-0000000000d1';
select public._ok('طبيب: لا سجلات دفع تمنع الحذف', not exists (select 1 from public.payments p join public.subscriptions s on s.id=p.subscription_id where s.doctor_id='00000000-0000-0000-0000-0000000000d1'));
reset role; select set_config('request.jwt.claims','',false);
-- auth.admin.deleteUser ينفّذه خادم المصادقة بدوره الخاص (لا service_role عبر REST)
select public._run('طبيب: حذف الحساب', $q$delete from auth.users where id='00000000-0000-0000-0000-0000000000d1'$q$);
set role service_role; select set_config('request.jwt.claims','{"role":"service_role"}',false);
select public._ok('طبيب: الصفحة محذوفة', not exists (select 1 from public.doctors where id='00000000-0000-0000-0000-0000000000d1'));
select public._ok('طبيب: الحالات محذوفة', not exists (select 1 from public.cases where doctor_id='00000000-0000-0000-0000-0000000000d1'));
select public._ok('طبيب: حجوزات عيادته محذوفة', not exists (select 1 from public.bookings where doctor_id='00000000-0000-0000-0000-0000000000d1'));
select public._ok('طبيب: إشعاراته محذوفة', not exists (select 1 from public.notifications where user_id='00000000-0000-0000-0000-0000000000d1'));
select public._ok('طبيب: سُجّل الحذف بسجل التدقيق', exists (select 1 from public.audit_logs where action='doctor.delete' and entity_id='00000000-0000-0000-0000-0000000000d1'));
select public._run('سجل تدقيق بلا بيانات شخصية', $q$insert into public.audit_logs (actor_id, actor_role, action, entity, entity_id, details) values (null,'doctor','account.self_delete','auth.users','00000000-0000-0000-0000-0000000000d1','{"files":0}')$q$);
-- مستخدم عادي لا يستطيع حذف غيره مباشرة
reset role;
set role authenticated;
select public._as('00000000-0000-0000-0000-0000000000d2');
select public._err('مستخدم عادي لا يحذف من auth.users', $q$delete from auth.users where id='00000000-0000-0000-0000-0000000000a2'$q$);
reset role;
select label, ok, left(coalesce(info,''),80) info from public._t order by n;
select count(*) filter (where ok) passed, count(*) filter (where not ok) failed from public._t;
