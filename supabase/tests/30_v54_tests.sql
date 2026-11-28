-- DR.UR v5.4 — اختبارات: مسار الطبيب قيد المراجعة، مراجعة الحالات، متابعة الحجز بالرقم، عزل الأدوار
\set ON_ERROR_STOP 1
set client_min_messages = warning;
truncate public._t;
\set A2 '''00000000-0000-0000-0000-0000000000a2'''
\set D1 '''00000000-0000-0000-0000-0000000000d1'''
\set P1 '''00000000-0000-0000-0000-0000000000b1'''
\set M1 '''00000000-0000-0000-0000-0000000000c1'''
\set N1 '''00000000-0000-0000-0000-0000000000e1'''
reset role;
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e1','newdoc@x.iq');
insert into public.profiles (id) values ('00000000-0000-0000-0000-0000000000e1') on conflict do nothing;
-- حالات موجودة قبل التحديث تبقى منشورة
select public._ok('كل الحجوزات القديمة أخذت رقم حجز', not exists (select 1 from public.bookings where ref_code is null));

set role authenticated;
-- ===== طبيب جديد (طلب انضمام) =====
select public._as(:N1);
select public._ok('قبل الطلب: الدور مريض', (select role='patient' from public.profiles where id=:N1));
select public._run('طبيب جديد يقدّم طلب انضمام', $q$insert into public.doctors(id,name,spec,area,phone,status) values ('00000000-0000-0000-0000-0000000000e1','د. جديد','طب أسنان عام','الناصرية','07801112233','approved')$q$);
select public._ok('الطلب ينحفظ قيد المراجعة رغم إرسال approved', (select status='pending' from public.doctors where id=:N1));
select public._err('طبيب قيد المراجعة لا ينشر حالة', $q$insert into public.cases(doctor_id,title,after_url,consent_confirmed) values ('00000000-0000-0000-0000-0000000000e1','حالة','https://abc.supabase.co/storage/v1/object/public/media/x.jpg',true)$q$);
select public._err('طبيب قيد المراجعة لا يغيّر دوره لمدير', $q$update public.profiles set role='admin' where id='00000000-0000-0000-0000-0000000000e1'$q$);
with u as (update public.doctors set status='approved', verified=true where id=:N1 returning status) select public._ok('لا يعتمد نفسه بالتعديل', (select status='pending' and not verified from public.doctors where id=:N1));
select public._as(null);
select public._ok('الضيف لا يرى طبيباً قيد المراجعة', not exists (select 1 from public.doctors where id=:N1));
-- ===== الإدارة تعتمد =====
select public._as(:A2);
select public._run('المدير يعتمد الطبيب', $q$update public.doctors set status='approved', booking_enabled=true, slot_minutes=30, days='{0,1,2,3,4,5,6}', open_from='00:00', open_to='23:59' where id='00000000-0000-0000-0000-0000000000e1'$q$);
select public._ok('الاعتماد محفوظ', (select status='approved' from public.doctors where id=:N1));
select public._ok('الاعتماد مسجّل في سجل العمليات', exists (select 1 from public.audit_logs where entity_id=:N1));

-- ===== مراجعة الحالات =====
select public._as(:N1);
select public._run('بعد الاعتماد: الطبيب يضيف حالة', $q$insert into public.cases(doctor_id,title,after_url,consent_confirmed,review_status) values ('00000000-0000-0000-0000-0000000000e1','تبييض','https://abc.supabase.co/storage/v1/object/public/media/y.jpg',true,'approved')$q$);
select public._ok('الحالة الجديدة بانتظار المراجعة رغم إرسال approved', (select review_status='pending' from public.cases where doctor_id=:N1));
select public._ok('الطبيب يرى حالته المعلّقة', exists (select 1 from public.cases where doctor_id=:N1));
update public.cases set review_status='approved' where doctor_id=:N1;
select public._ok('الطبيب لا يعتمد حالته بنفسه', (select review_status='pending' from public.cases where doctor_id=:N1));
select public._as(null);
select public._ok('الضيف لا يرى حالة غير معتمدة', not exists (select 1 from public.cases where doctor_id=:N1));
select public._as(:P1);
select public._ok('المريض لا يرى حالة غير معتمدة', not exists (select 1 from public.cases where doctor_id=:N1));
select public._as(:M1);
select public._ok('المشرف يرى الحالات المعلّقة', exists (select 1 from public.cases where doctor_id=:N1 and review_status='pending'));
select public._run('المشرف يعتمد الحالة', $q$update public.cases set review_status='approved' where doctor_id='00000000-0000-0000-0000-0000000000e1'$q$);
select public._as(:A2);
select public._ok('الاعتماد مسجّل (يراه المدير)', exists (select 1 from public.audit_logs where action='case.approved'));
select public._as(null);
select public._ok('الضيف يرى الحالة بعد الاعتماد', exists (select 1 from public.cases where doctor_id=:N1));
select public._as(:N1);
update public.cases set title='تبييض معدّل' where doctor_id=:N1;
select public._ok('تعديل المحتوى يعيدها للمراجعة', (select review_status='pending' from public.cases where doctor_id=:N1));
select public._as(null);
select public._ok('وتختفي عن العامة حتى تُعتمد', not exists (select 1 from public.cases where doctor_id=:N1));

-- ===== متابعة الحجز بالرقم =====
select public._as(null);
create temp table _s2 as select slot_start from public.available_slots(:N1, ((now() at time zone 'Asia/Baghdad')::date + 2)) order by 1 limit 1;
select public._run('ضيف يحجز موعداً', format($q$select * from public.create_booking('00000000-0000-0000-0000-0000000000e1', %L, 'ضيف', '07809998877', null)$q$, (select slot_start from _s2)));
reset role;
create temp table _bk as select ref_code, token from public.bookings where patient_phone='07809998877' limit 1;
grant select on _bk to anon, authenticated;
set role authenticated;
select public._as(null);
select public._ok('الحجز أخذ رقماً بصيغة UR-XXXXXX', (select ref_code ~ '^UR-[A-Z0-9]{6}$' from _bk));
select public._ok('الرقم + آخر 4 أرقام يرجع الحجز', (select public.find_booking((select ref_code from _bk), '8877') = (select token from _bk)));
select public._ok('الرقم بأحرف صغيرة يعمل', (select public.find_booking(lower((select ref_code from _bk)), '8877') is not null));
select public._ok('أرقام هاتف خاطئة لا ترجع شيئاً', (select public.find_booking((select ref_code from _bk), '0000') is null));
select public._ok('رقم حجز خاطئ لا يرجع شيئاً', (select public.find_booking('UR-AAAAAA', '8877') is null));
select public._ok('لا يقبل أقل من 4 أرقام', (select public.find_booking((select ref_code from _bk), '77') is null));
select public._ok('get_booking يعرض رقم الحجز', (select (public.get_booking((select token from _bk))->>'ref_code') = (select ref_code from _bk)));
select public._ok('الضيف لا يقرأ جدول الحجوزات مباشرة', not exists (select 1 from public.bookings));
select public._as(:P1);
select public._ok('مريض لا يرى حجز غيره', not exists (select 1 from public.bookings where patient_phone='07809998877'));

-- ===== النصائح =====
select public._as(:A2);
select public._run('المدير ينشر نصيحة بمصدر', $q$insert into public.tips(title,body,category,source_title,source_url,reviewer_name,published) values ('تنظيف اللسان','نص قصير','وقاية','مصدر','https://example.org/a','د. مراجع',true)$q$);
select public._run('المدير يحفظ مسودة', $q$insert into public.tips(title,body,published) values ('مسودة','نص',false)$q$);
select public._as(null);
select public._ok('الضيف يرى المنشور فقط', (select count(*) from public.tips where title in ('تنظيف اللسان','مسودة'))=1);
select public._err('الضيف لا ينشر نصيحة', $q$insert into public.tips(title,body) values ('x','y')$q$);
select public._as(:D1);
select public._err('الطبيب لا ينشر نصيحة', $q$insert into public.tips(title,body) values ('xx','yy')$q$);

-- ===== الرفض وإعادة التقديم =====
reset role;
insert into auth.users (id, email) values ('00000000-0000-0000-0000-0000000000e2','rej@x.iq');
insert into public.profiles (id) values ('00000000-0000-0000-0000-0000000000e2') on conflict do nothing;
set role authenticated;
select public._as('00000000-0000-0000-0000-0000000000e2');
select public._run('طبيب ثانٍ يقدّم طلباً', $q$insert into public.doctors(id,name,spec,area,status_note) values ('00000000-0000-0000-0000-0000000000e2','د. مرفوض','عام','الشطرة','مقبول مسبقاً')$q$);
select public._ok('لا يكتب ملاحظة الإدارة بنفسه', (select status_note is null from public.doctors where id='00000000-0000-0000-0000-0000000000e2'));
select public._as(:A2);
select public._run('المدير يرفض مع السبب', $q$update public.doctors set status='rejected', status_note='صورة الإجازة غير واضحة' where id='00000000-0000-0000-0000-0000000000e2'$q$);
select public._as('00000000-0000-0000-0000-0000000000e2');
select public._ok('الطبيب يرى سبب الرفض', (select status='rejected' and status_note='صورة الإجازة غير واضحة' from public.doctors where id='00000000-0000-0000-0000-0000000000e2'));
select public._run('الطبيب يعدّل طلبه', $q$update public.doctors set clinic='عيادة جديدة' where id='00000000-0000-0000-0000-0000000000e2'$q$);
select public._ok('التعديل يعيد الطلب قيد المراجعة', (select status='pending' and status_note is null from public.doctors where id='00000000-0000-0000-0000-0000000000e2'));
select public._as(:A2);
select public._ok('إعادة التقديم مسجّلة', exists (select 1 from public.audit_logs where action='doctor.reapply'));

-- ===== عزل الأدوار =====
select public._as(:P1);
select public._err('المريض لا يفتح نظرة الإدارة', $q$select public.admin_overview()$q$);
select public._err('المريض لا يغيّر دوره', $q$update public.profiles set role='doctor' where id='00000000-0000-0000-0000-0000000000b1'$q$);
select public._as(null);
select public._err('الضيف لا ينفّذ عمليات إدارية', $q$select * from public.admin_list_users()$q$);

reset role;
select label, ok, left(coalesce(info,''),70) info from public._t order by n;
select count(*) filter (where ok) passed, count(*) filter (where not ok) failed from public._t;
