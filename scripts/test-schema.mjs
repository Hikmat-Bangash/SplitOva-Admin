// Runs hisaab/supabase/schema.sql against PGlite with a stubbed Supabase environment,
// then exercises the admin console functions. Usage: node test-schema.mjs <schema.sql>
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const schema = readFileSync(process.argv[2], "utf8");
const db = new PGlite();

const STUB = `
create role anon; create role authenticated; create role service_role;
create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}',
  raw_app_meta_data jsonb default '{"provider":"google"}', last_sign_in_at timestamptz,
  created_at timestamptz default now(), banned_until timestamptz);
create table auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text, owner uuid);
create function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name,'/') $$;
create publication supabase_realtime;
grant usage on schema public to anon, authenticated, service_role;
`;

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const C = "00000000-0000-0000-0000-00000000000c";
const D = "00000000-0000-0000-0000-00000000000d";

const as = async (uid) => db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [uid ?? ""]);
const one = async (sql, params = []) => (await db.query(sql, params)).rows[0];
const val = async (sql, params = []) => Object.values(await one(sql, params))[0];
const throws = async (sql, params, re) => {
  try { await db.query(sql, params); } catch (e) { assert.match(e.message, re); return; }
  assert.fail(`expected error ${re} for: ${sql}`);
};

let step = "stub";
try {
  await db.exec(STUB);
  step = "schema run 1"; await db.exec(schema);
  step = "schema run 2"; await db.exec(schema);

  step = "seed";
  for (const [id, name, email] of [[A, "Ali Raza", "ali@x.com"], [B, "Bilal Ahmed", "bilal@x.com"], [C, "Usman Khan", "usman@x.com"], [D, "Ayesha Noor", "ayesha@x.com"]]) {
    await db.query(`insert into auth.users(id, email, raw_user_meta_data, last_sign_in_at) values ($1,$2,$3, now())`,
      [id, email, JSON.stringify({ full_name: name, avatar_url: "https://lh3.googleusercontent.com/x" })]);
    await db.query(`insert into auth.sessions(user_id) values ($1)`, [id]);
  }
  await as(A);
  const g = await one(`select * from create_group('Hostel 4B')`);
  await as(B); await db.query(`select join_group($1)`, [g.invite_code]);
  await as(C); await db.query(`select join_group($1)`, [g.invite_code]);
  await as(A);
  const splits = JSON.stringify([{ user_id: A, share: 10000 }, { user_id: B, share: 10000 }, { user_id: C, share: 10000 }]);
  await db.query(`select save_expense(null,$1,'Chai','', 'food', 30000, $2, now(), 'equal', $3::jsonb, null)`, [g.id, A, splits]);
  await as(B); await db.query(`select record_settlement($1,$2,$3,10000,null)`, [g.id, B, A]); // pending
  await as(A); await db.query(`select record_settlement($1,$2,$3,5000,null)`, [g.id, C, A]); // receiver records → confirmed
  await as(C);
  const fid = await val(`select submit_feedback('feature','Dark charts','Home','must',null,'Please add charts','{}'::jsonb)`);
  await as(B);
  await db.query(`select submit_feedback('feedback',null,'Design',null,5::smallint,'Love the app','{}'::jsonb)`);

  step = "touch_presence";
  await as(B); await db.query(`select touch_presence()`); await db.query(`select touch_presence()`);
  assert.equal(await val(`select count(*)::int from user_activity_days where user_id=$1`, [B]), 1);
  assert.ok(await val(`select last_seen_at is not null from profiles where id=$1`, [B]));
  await as(null);

  step = "admin_overview";
  const ov = await val(`select admin_overview(now() - interval '30 days', now())`);
  assert.equal(ov.kpis.users, 4);
  assert.equal(ov.kpis.groups, 1);
  assert.equal(ov.kpis.expenses, 1);
  assert.equal(Number(ov.kpis.money_tracked), 30000);
  assert.equal(ov.kpis.pending_count, 1);
  assert.equal(Number(ov.kpis.pending_amount), 10000);
  assert.equal(ov.kpis.open_requests, 1);
  assert.equal(ov.attention.no_group, 1); // Ayesha
  assert.ok(ov.daily.length >= 30);
  assert.equal(ov.categories[0].category, "food");
  assert.equal(ov.weekly.length, 12);
  assert.ok(ov.heat.length >= 1);
  assert.equal(ov.top_groups[0].name, "Hostel 4B");

  step = "admin_users";
  const us = await val(`select admin_users(null,'all','last_seen',20,0)`);
  assert.equal(us.total, 4);
  assert.equal(us.counts.no_group, 1);
  const ali = us.rows.find((r) => r.id === A);
  assert.equal(Number(ali.net), 30000 - 10000 - 5000); // paid 300, own share 100, received 50
  assert.equal(ali.provider, "google");
  const usman = us.rows.find((r) => r.id === C);
  assert.equal(Number(usman.net), -10000 + 5000);
  const s = await val(`select admin_users('bil','all','name',20,0)`);
  assert.equal(s.total, 1);

  step = "admin_user_detail";
  const det = await val(`select admin_user_detail($1)`, [A]);
  assert.equal(det.profile.full_name, "Ali Raza");
  assert.equal(det.groups.length, 1);
  assert.equal(det.expenses.length, 1);

  step = "groups & money & activity & feedback";
  const gs = await val(`select admin_groups()`);
  assert.equal(gs[0].members_active, 3);
  assert.equal(Number(gs[0].open_amount), 15000);
  const gd = await val(`select admin_group_detail($1)`, [g.id]);
  assert.equal(gd.members.length, 3);
  const mon = await val(`select admin_money('payments',null,null,'pending',null,null,20,0)`);
  assert.equal(mon.total, 1);
  const act = await val(`select admin_activity(20)`);
  assert.ok(act.length >= 5);
  const fb = await val(`select admin_feedback('feature')`);
  assert.equal(fb[0].requester.full_name, "Usman Khan");

  step = "block";
  await throws(`select admin_block_user($1,$1,null,'x')`, [A], /own account/);
  await db.query(`select admin_block_user($1,$2,null,'Spamming')`, [A, C]);
  assert.equal(await val(`select is_blocked($1)`, [C]), true);
  assert.equal(await val(`select count(*)::int from auth.sessions where user_id=$1`, [C]), 0);
  assert.equal(await val(`select count(*)::int from admin_audit_log where action='block' and target_user=$1`, [C]), 1);
  await as(C);
  await throws(`select submit_feedback('feedback',null,null,null,4::smallint,'hello there','{}'::jsonb)`, [], /blocked/);
  await throws(`select save_expense(null,$1,'X','', 'food', 100, $2, now(), 'equal', $3::jsonb, null)`,
    [g.id, C, JSON.stringify([{ user_id: C, share: 100 }])], /removed|blocked/);
  await as(null);
  const us2 = await val(`select admin_users(null,'blocked','name',20,0)`);
  assert.equal(us2.total, 1);
  assert.equal(us2.rows[0].block_reason, "Spamming");

  step = "timed block expiry";
  await db.query(`select admin_block_user($1,$2,now() - interval '1 minute','old')`, [A, C]);
  assert.equal(await val(`select is_blocked($1)`, [C]), false);
  step = "unblock";
  await db.query(`select admin_block_user($1,$2,now() + interval '7 days','again')`, [A, C]);
  assert.equal(await val(`select is_blocked($1)`, [C]), true);
  await db.query(`select admin_unblock_user($1,$2)`, [A, C]);
  assert.equal(await val(`select is_blocked($1)`, [C]), false);

  step = "admins can't be blocked";
  await db.query(`insert into app_admins(user_id, role) values ($1,'admin')`, [D]);
  await throws(`select admin_block_user($1,$2,null,'x')`, [A, D], /another admin/);
  await db.query(`delete from app_admins where user_id=$1`, [D]);

  step = "anonymise";
  await db.query(`select admin_anonymise_user($1,$2,'asked')`, [C, A]); // C (non-admin) acting on A: SQL trusts service role caller
  const pa = await one(`select full_name, email, avatar_url, deleted_at from profiles where id=$1`, [A]);
  assert.equal(pa.full_name, "Deleted user");
  assert.equal(pa.email, null);
  assert.equal(pa.avatar_url, null);
  assert.ok(pa.deleted_at);
  assert.equal(await val(`select is_blocked($1)`, [A]), true);
  assert.equal(await val(`select count(*)::int from expenses where paid_by=$1`, [A]), 1); // history kept
  assert.equal(await val(`select count(*)::int from group_members where user_id=$1 and removed_at is null`, [A]), 0);
  // group keeps an admin
  assert.equal(await val(`select count(*)::int from group_members where group_id=$1 and role='admin' and removed_at is null`, [g.id]), 1);
  const us3 = await val(`select admin_users(null,'deleted','name',20,0)`);
  assert.equal(us3.total, 1);

  step = "announcement & feedback status";
  const sent = await val(`select admin_send_announcement($1,'New: receipts','Try it',null)`, [B]);
  assert.equal(sent, 3); // everyone except the deleted user
  assert.equal(await val(`select count(*)::int from notifications where type='announcement'`), 3);
  const one1 = await val(`select admin_send_announcement($1,'Hi','Just you',$2)`, [B, C]);
  assert.equal(one1, 1);
  await db.query(`select admin_set_feedback_status($1,$2,'planned','Doing it next week',true)`, [B, fid]);
  const f = await one(`select status, admin_note from feedback where id=$1`, [fid]);
  assert.equal(f.status, "planned");
  assert.equal(f.admin_note, "Doing it next week");
  assert.equal(await val(`select count(*)::int from notifications where type='feature_update' and user_id=$1`, [C]), 1);

  step = "audit immutable";
  await throws(`update admin_audit_log set reason='x'`, [], /can't be changed/);
  const au = await val(`select admin_audit(null,50,0)`);
  assert.ok(au.total >= 5);

  step = "permissions";
  await db.exec(`set role authenticated`);
  await throws(`select admin_overview(now() - interval '1 day', now())`, [], /permission denied/);
  await throws(`select * from app_admins`, [], /permission denied/);
  await db.exec(`reset role`);

  console.log("ALL SCHEMA TESTS PASSED");
} catch (e) {
  console.error(`FAILED at step "${step}":`, e.message);
  process.exit(1);
}
