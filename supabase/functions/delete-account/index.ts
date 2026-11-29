// Supabase Edge Function: delete-account
// يحذف حساب المستخدم الحالي نفسه فقط، مع ملفاته وبياناته — شرط Google Play وApple.
// لا يحتاج أي تعديل على قاعدة البيانات. المفتاح السري SUPABASE_SERVICE_ROLE_KEY موجود تلقائياً داخل Supabase
// ولا يظهر أبداً في الموقع أو التطبيق.
//
// ما يحدث بالترتيب:
//  1) التحقق من هوية المتصل من رمز جلسته (لا يمكن حذف حساب شخص آخر)
//  2) رفض حذف المدير الأعلى (حتى لا تُقفل المنصة بلا مدير) — يُنقل الدور أولاً
//  3) مواعيد المريض القادمة تُلغى، وكل حجوزاته المرتبطة بحسابه يُمحى منها اسمه ورقمه، وتقييماته تُحذف
//  4) حذف ملفاته من المخزنين media وlicenses
//  5) حذف الحساب: تُحذف معه تلقائياً صفحة الطبيب وحالاته وحجوزات عيادته وإشعاراته (on delete cascade)
//  6) تسجيل العملية في سجل التدقيق دون أي بيانات شخصية
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function removeFolder(admin: ReturnType<typeof createClient>, bucket: string, folder: string) {
  let removed = 0;
  for (let round = 0; round < 50; round++) {
    const { data, error } = await admin.storage.from(bucket).list(folder, { limit: 100 });
    if (error || !data?.length) break;
    const paths = data.filter(f => f.id).map(f => `${folder}/${f.name}`);
    // مجلدات فرعية (بلا id): نفرغها أولاً
    for (const sub of data.filter(f => !f.id)) removed += await removeFolder(admin, bucket, `${folder}/${sub.name}`);
    if (!paths.length) break;
    const r = await admin.storage.from(bucket).remove(paths);
    if (r.error) throw new Error('storage: ' + r.error.message);
    removed += paths.length;
  }
  return removed;
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'POST فقط' });

  const url = Deno.env.get('SUPABASE_URL')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const auth = req.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return json(401, { error: 'سجّل الدخول أولاً' });

  let body: { confirm?: string } = {};
  try { body = await req.json(); } catch { /* بلا جسم */ }
  if (body.confirm !== 'DELETE') return json(400, { error: 'تأكيد الحذف مفقود' });

  // 1) من المتصل؟ (من رمز جلسته فقط)
  const asUser = createClient(url, anon, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u, error: ue } = await asUser.auth.getUser();
  if (ue || !u?.user) return json(401, { error: 'انتهت الجلسة، سجّل الدخول من جديد' });
  const uid = u.user.id;

  const admin = createClient(url, service, { auth: { persistSession: false } });
  try {
    // 2) المدير الأعلى لا يحذف نفسه
    const { data: prof } = await admin.from('profiles').select('role').eq('id', uid).maybeSingle();
    const role = prof?.role || 'patient';
    if (role === 'super_admin') return json(409, { error: 'أنت المدير الأعلى. انقل الدور لحساب آخر أولاً من لوحة الإدارة، ثم احذف حسابك.' });

    // سجلات الدفع تُحفظ قانونياً وتمنع الحذف التلقائي: نفحصها قبل أي تغيير
    const { data: subs } = await admin.from('subscriptions').select('id').eq('doctor_id', uid);
    if (subs?.length) {
      const { count } = await admin.from('payments').select('id', { count: 'exact', head: true }).in('subscription_id', subs.map(s => s.id));
      if (count) return json(409, { error: 'يوجد على حسابك سجل دفع محفوظ. راسل الإدارة لإكمال الحذف.' });
    }

    // 3) بيانات المريض في حجوزات عيادات أخرى
    const nowIso = new Date().toISOString();
    let r = await admin.from('bookings').update({ status: 'cancelled', cancelled_by: 'patient', updated_at: nowIso })
      .eq('patient_id', uid).in('status', ['pending', 'confirmed']).gt('start_at', nowIso);
    if (r.error) throw new Error('bookings.cancel: ' + r.error.message);
    r = await admin.from('reviews').delete().eq('patient_id', uid);
    if (r.error) throw new Error('reviews: ' + r.error.message);
    r = await admin.from('bookings').update({ patient_name: 'مستخدم محذوف', patient_phone: '07000000000', note: null, patient_age: null, patient_gender: null, patient_area: null, visit_reason: null, first_visit: null, updated_at: nowIso })
      .eq('patient_id', uid);
    if (r.error) throw new Error('bookings.anonymize: ' + r.error.message);

    // 4) الملفات
    const files = (await removeFolder(admin, 'media', uid)) + (await removeFolder(admin, 'licenses', uid));

    // 5) الحساب (يحذف معه الصفحة والحالات والإشعارات تلقائياً)
    const del = await admin.auth.admin.deleteUser(uid);
    if (del.error) {
      // سجلات دفع مرتبطة تمنع الحذف (تُحفظ قانونياً) — يتولاها المدير
      if (/foreign key|violates/i.test(del.error.message)) return json(409, { error: 'يوجد على حسابك سجل دفع محفوظ. راسل الإدارة لإكمال الحذف.' });
      throw new Error('auth: ' + del.error.message);
    }

    // 6) سجل التدقيق (بلا اسم أو بريد)
    await admin.from('audit_logs').insert({ actor_id: null, actor_role: role, action: 'account.self_delete', entity: 'auth.users', entity_id: uid, details: { files } });
    return json(200, { ok: true });
  } catch (e) {
    console.error('delete-account', uid, e);
    return json(500, { error: 'تعذّر إكمال الحذف. حاول مجدداً أو راسل الإدارة.' });
  }
});
