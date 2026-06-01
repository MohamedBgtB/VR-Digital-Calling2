-- ─── Run this entire file in Supabase SQL Editor ─────────────────────────────
-- Go to: supabase.com → your project → SQL Editor → New query → paste → Run

-- ── 1. Businesses ─────────────────────────────────────────────────────────────
create table if not exists businesses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  name          text not null,
  phone         text unique,
  greeting_ar   text default 'مرحباً، كيف يمكنني مساعدتكم؟',
  greeting_en   text default 'Hello! How can I help you today?',
  language      text default 'both',
  ai_context    text default '',
  status        text default 'active',
  created_at    timestamptz default now()
);
alter table businesses enable row level security;
create policy "users manage own businesses"
  on businesses for all using (auth.uid() = user_id);

-- ── 2. AI Agents ───────────────────────────────────────────────────────────────
create table if not exists agents (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  business_id   uuid references businesses(id) on delete cascade,
  name          text not null,
  voice         text default 'Polly.Zeina',
  languages     text[] default array['AR','EN'],
  greeting      text default 'مرحباً، كيف يمكنني مساعدتكم؟',
  status        text default 'active',
  calls_total   integer default 0,
  calls_resolved integer default 0,
  created_at    timestamptz default now()
);
alter table agents enable row level security;
create policy "users manage own agents"
  on agents for all using (auth.uid() = user_id);

-- ── 3. Call Logs ───────────────────────────────────────────────────────────────
create table if not exists call_logs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  business_id   uuid references businesses(id) on delete set null,
  agent_id      uuid references agents(id) on delete set null,
  call_sid      text unique,
  caller        text,
  language      text default 'Arabic',
  duration_sec  integer default 0,
  status        text default 'Resolved',
  transcript    jsonb default '[]',
  recording_url text,
  created_at    timestamptz default now()
);
alter table call_logs enable row level security;
create policy "users see own call logs"
  on call_logs for all using (auth.uid() = user_id);

-- ── 4. Knowledge Base Documents ───────────────────────────────────────────────
create table if not exists knowledge_docs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  business_id   uuid references businesses(id) on delete cascade,
  file_name     text not null,
  file_size_kb  integer default 0,
  content       text default '',
  status        text default 'trained',
  created_at    timestamptz default now()
);
alter table knowledge_docs enable row level security;
create policy "users manage own docs"
  on knowledge_docs for all using (auth.uid() = user_id);

-- ── 5. FAQ Entries ─────────────────────────────────────────────────────────────
create table if not exists faqs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  business_id   uuid references businesses(id) on delete cascade,
  question      text not null,
  answer        text not null,
  created_at    timestamptz default now()
);
alter table faqs enable row level security;
create policy "users manage own faqs"
  on faqs for all using (auth.uid() = user_id);

-- ── 6. Phone Numbers ──────────────────────────────────────────────────────────
create table if not exists phone_numbers (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  business_id   uuid references businesses(id) on delete set null,
  agent_id      uuid references agents(id) on delete set null,
  number        text not null,
  carrier       text default 'Twilio',
  status        text default 'active',
  created_at    timestamptz default now()
);
alter table phone_numbers enable row level security;
create policy "users manage own numbers"
  on phone_numbers for all using (auth.uid() = user_id);

-- ── 7. Analytics (daily rollup) ───────────────────────────────────────────────
create table if not exists analytics_daily (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  date          date not null,
  total_calls   integer default 0,
  resolved      integer default 0,
  transferred   integer default 0,
  missed        integer default 0,
  unique (user_id, date)
);
alter table analytics_daily enable row level security;
create policy "users see own analytics"
  on analytics_daily for all using (auth.uid() = user_id);

-- ── 8. Billing / Subscriptions ────────────────────────────────────────────────
create table if not exists subscriptions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade not null unique,
  plan          text default 'starter',
  status        text default 'trialing',
  minutes_used  integer default 0,
  minutes_limit integer default 500,
  trial_ends_at timestamptz default (now() + interval '14 days'),
  renews_at     timestamptz,
  created_at    timestamptz default now()
);
alter table subscriptions enable row level security;
create policy "users see own subscription"
  on subscriptions for all using (auth.uid() = user_id);

-- ── Auto-create subscription on signup ────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.subscriptions (user_id, plan, status)
  values (new.id, 'starter', 'trialing');
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Helper: increment agent call counter ──────────────────────────────────────
create or replace function increment_agent_calls(agent_uuid uuid, resolved boolean)
returns void language plpgsql security definer as $$
begin
  update agents
  set calls_total    = calls_total + 1,
      calls_resolved = calls_resolved + (case when resolved then 1 else 0 end)
  where id = agent_uuid;
end;
$$;


-- ── Add columns to phone_numbers (run if table already exists) ─────────────
alter table phone_numbers add column if not exists forward_to text;
alter table phone_numbers add column if not exists mode text default 'forward';

-- ── Index for fast number lookup (used on every incoming call) ─────────────
create index if not exists phone_numbers_number_idx on phone_numbers(number);
create index if not exists businesses_phone_idx on businesses(phone);


-- ── Add provisioning columns to phone_numbers ──────────────────────────────
alter table phone_numbers add column if not exists telnyx_app_id    text;
alter table phone_numbers add column if not exists provision_status text default 'manual';
