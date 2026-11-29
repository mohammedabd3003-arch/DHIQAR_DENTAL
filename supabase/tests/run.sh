#!/usr/bin/env bash
# يشغّل كل الهجرات والاختبارات على قاعدة محلية نظيفة (PostgreSQL 15+)
set -e
DB=${DB:-basma_test}
psql -q -c "drop database if exists $DB" -c "create database $DB"
for f in tests/00_supabase_stub.sql migrations/001_initial.sql migrations/002_location_license.sql migrations/003_platform.sql migrations/004_moderation_tracking.sql migrations/005_booking_details.sql; do
  psql -q -v ON_ERROR_STOP=1 -d $DB -f "$(dirname "$0")/../$f" > /dev/null
done
psql -q -d $DB -f "$(dirname "$0")/10_security_tests.sql"
# v5.4: مراجعة الحالات، متابعة الحجز بالرقم، مسارات الأدوار
psql -q -d $DB -f "$(dirname "$0")/30_v54_tests.sql"
# v5.4.1: تفاصيل الحجز الاختيارية
psql -q -d $DB -f "$(dirname "$0")/40_booking_details.sql"
# حذف الحساب: يحاكي ما تفعله دالة delete-account (بعد اختبارات الأمان لأنه يحذف مستخدمين)
psql -q -d $DB -f "$(dirname "$0")/20_account_delete.sql"
