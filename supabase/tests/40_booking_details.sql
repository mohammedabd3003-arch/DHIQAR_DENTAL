-- DR.UR v5.4.1 — اختبارات التفاصيل الاختيارية للحجز (يعتمد على الطبيب E1 المعتمد في 30_v54_tests)
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate public._t;
\set N1 '''00000000-0000-0000-0000-0000000000e1'''
\set P1 '''00000000-0000-0000-0000-0000000000b1'''
\set D1 '''00000000-0000-0000-0000-0000000000d1'''
reset role;
create temp table _s5 as select slot_start from public.available_slots(:N1, ((now() at time zone 'Asia/Baghdad')::date + 3)) order by 1 limit 4;
grant select on _s5 to anon, authenticated;
set role anon;
select public._as(null);
select public._run('ضيف يحجز مع التفاصيل', format($q$create temp table _bx as select * from public.create_booking_ex('00000000-0000-0000-0000-0000000000e1', %L, 'زينب', '07801234500', null, 27, 'female', 'الشطرة', 'cleaning', true)$q$, (select slot_start from _s5 order by 1 limit 1)));
select public._ok('الحجز رجّع رمز متابعة', (select token is not null from _bx));
select public._ok('get_booking يرجّع التفاصيل', (select (b->>'patient_age')::int = 27 and b->>'patient_gender'='female' and b->>'patient_area'='الشطرة' and b->>'visit_reason'='cleaning' and (b->>'first_visit')::boolean from (select public.get_booking((select token from _bx)) b) x));
select public._run('الحجز بدون تفاصيل يبقى يشتغل', format($q$select * from public.create_booking_ex('00000000-0000-0000-0000-0000000000e1', %L, 'حسين', '07801234501')$q$, (select slot_start from _s5 order by 1 offset 1 limit 1)));
select public._run('create_booking القديمة ما زالت تعمل', format($q$select * from public.create_booking('00000000-0000-0000-0000-0000000000e1', %L, 'كرار', '07801234502', null)$q$, (select slot_start from _s5 order by 1 offset 2 limit 1)));
select public._err('عمر غير منطقي مرفوض', format($q$select * from public.create_booking_ex('00000000-0000-0000-0000-0000000000e1', %L, 'سجاد', '07801234503', null, 200)$q$, (select slot_start from _s5 order by 1 offset 3 limit 1)));
select public._err('جنس بقيمة غير معروفة مرفوض', format($q$select * from public.create_booking_ex('00000000-0000-0000-0000-0000000000e1', %L, 'سجاد', '07801234503', null, null, 'x')$q$, (select slot_start from _s5 order by 1 offset 3 limit 1)));
select public._err('سبب زيارة غير معروف مرفوض', format($q$select * from public.create_booking_ex('00000000-0000-0000-0000-0000000000e1', %L, 'سجاد', '07801234503', null, null, null, null, 'hack')$q$, (select slot_start from _s5 order by 1 offset 3 limit 1)));
select public._err('منطقة أطول من 60 حرف مرفوضة', format($q$select * from public.create_booking_ex('00000000-0000-0000-0000-0000000000e1', %L, 'سجاد', '07801234503', null, null, null, repeat('أ',61))$q$, (select slot_start from _s5 order by 1 offset 3 limit 1)));
select public._ok('الرفض ما ترك حجزاً ناقصاً', not exists (select 1 from public.bookings where patient_phone='07801234503'));
select public._ok('الضيف لا يقرأ جدول الحجوزات مباشرة', not exists (select 1 from public.bookings where patient_phone='07801234500'));
do $$ begin update public.bookings set patient_age=5 where patient_phone='07801234500'; exception when others then null; end $$;

set role authenticated;
select public._as(:N1);
select public._ok('الطبيب يشوف تفاصيل حجزه', exists (select 1 from public.bookings where doctor_id=:N1 and patient_age=27 and visit_reason='cleaning'));
select public._as(:D1);
select public._ok('طبيب آخر لا يشوف التفاصيل', not exists (select 1 from public.bookings where patient_phone='07801234500'));
select public._as(:P1);
select public._ok('مريض آخر لا يشوف التفاصيل', not exists (select 1 from public.bookings where patient_phone='07801234500'));

reset role;
select public._ok('الضيف لا يعدّل التفاصيل مباشرة', (select patient_age=27 from public.bookings where patient_phone='07801234500'));
select public._err('قيد الجدول يمنع عمراً خاطئاً حتى للمالك', $q$update public.bookings set patient_age=0 where patient_phone='07801234500'$q$);
select label, ok, left(coalesce(info,''),70) info from public._t order by n;
select count(*) filter (where ok) passed, count(*) filter (where not ok) failed from public._t;
