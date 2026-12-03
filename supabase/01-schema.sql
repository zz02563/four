-- ============================================================
-- 智能报修小助手 · 数据表结构
-- 负责人：B（数据与 AI）
-- 运行位置：Supabase 控制台 → SQL Editor
-- 运行顺序：01-schema.sql → 02-rls.sql → 03-seed-test-users.sql
-- 运行前核对：是本组练习项目；占位文字已替换；不要删除已有数据
-- ============================================================

-- 1) 成员档案：一个登录账号一行，group_code 决定“能看到哪个小组的报修”
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  group_code   text not null default '第四组',
  created_at   timestamptz not null default now()
);

-- 2) 报修记录：页面上的编号、姓名、办公区、设备、故障、状态、时间、小组、AI 建议
--    id 直接使用页面显示的报修编号（BX-日期-序号），链接和详情页可以用同一个值
create table if not exists public.repairs (
  id            text primary key,
  reporter_name text not null check (length(btrim(reporter_name)) > 0),
  office_area   text not null check (length(btrim(office_area)) > 0),
  device        text not null check (length(btrim(device)) > 0),
  fault_desc    text not null check (length(btrim(fault_desc)) > 0),
  status        text not null default 'pending'
                check (status in ('pending', 'processing', 'done')),
  group_code    text not null default '第四组',
  created_by    uuid references auth.users (id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  ai_advice     jsonb,
  ai_advice_at  timestamptz
);

-- 3) 查询索引：列表按小组 + 时间倒序，筛选按小组 + 状态
create index if not exists repairs_group_created_idx on public.repairs (group_code, created_at desc);
create index if not exists repairs_group_status_idx  on public.repairs (group_code, status);

-- 4) 更新时自动刷新 updated_at，便于判断版本
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists repairs_touch_updated_at on public.repairs;
create trigger repairs_touch_updated_at
before update on public.repairs
for each row execute function public.touch_updated_at();

-- 5) 新账号注册时自动建档并归入本组
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, group_code)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    '第四组'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
