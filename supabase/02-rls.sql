-- ============================================================
-- 智能报修小助手 · 访问规则（RLS 行级权限）
-- 负责人：B
-- 目标：同组两名测试用户可互看互改；未登录的人读不了也写不了
-- 运行位置：Supabase 控制台 → SQL Editor（在 01-schema.sql 之后）
-- 重要：不要关闭 RLS，不要给 anon 任何表权限，不要使用 service_role key
-- ============================================================

alter table public.profiles enable row level security;
alter table public.repairs  enable row level security;

-- 取当前登录账号所属小组；security definer 让它能在策略里查询 profiles
create or replace function public.my_group_code()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select group_code from public.profiles where id = auth.uid()),
    'no-group'
  );
$$;

-- ---------- profiles：只能看和改自己的档案 ----------
drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- ---------- repairs：同组可读、同组可写 ----------
drop policy if exists repairs_select_same_group on public.repairs;
create policy repairs_select_same_group
on public.repairs for select
to authenticated
using (group_code = public.my_group_code());

drop policy if exists repairs_insert_same_group on public.repairs;
create policy repairs_insert_same_group
on public.repairs for insert
to authenticated
with check (group_code = public.my_group_code() and created_by = auth.uid());

drop policy if exists repairs_update_same_group on public.repairs;
create policy repairs_update_same_group
on public.repairs for update
to authenticated
using (group_code = public.my_group_code())
with check (group_code = public.my_group_code());

-- ---------- 明确收口：未登录（anon）无任何表权限 ----------
revoke all on table public.profiles from anon;
revoke all on table public.repairs  from anon;

grant select, update on table public.profiles to authenticated;
grant select, insert, update on table public.repairs to authenticated;
