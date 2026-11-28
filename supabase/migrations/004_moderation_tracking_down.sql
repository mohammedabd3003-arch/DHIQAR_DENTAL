-- DR.UR — تراجع Migration 004: يعيد السلوك السابق (الأعمدة المضافة تبقى بقيمها حتى لا تضيع بيانات؛ احذفها يدوياً إن أردت)
drop trigger if exists cases_zmoderation on public.cases;
drop trigger if exists cases_zmoderation_after on public.cases;
drop function if exists public.case_moderation();
drop function if exists public.case_moderation_after();
drop policy if exists p_case_sel on public.cases;
create policy p_case_sel on public.cases for select using (
  (not hidden and exists (select 1 from public.doctors d where d.id = doctor_id and d.status = 'approved'))
  or doctor_id = auth.uid() or public.is_staff());
alter table public.cases alter column review_status set default 'approved';
drop function if exists public.find_booking(text,text);
alter table public.bookings alter column ref_code drop not null;
alter table public.bookings alter column ref_code drop default;
drop policy if exists p_tip_sel on public.tips;
create policy p_tip_sel on public.tips for select using (true);
drop trigger if exists doctors_zreapply on public.doctors;
drop function if exists public.doctor_reapply();
