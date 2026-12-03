-- ============================================================
-- 智能报修小助手 · 测试账号归组
-- 负责人：B
-- 作用：把两个测试账号放进同一小组（第四组），两人才能互看报修
-- 运行位置：Supabase 控制台 → SQL Editor（在 01、02 之后）
-- 注意：必须把 REPLACE_A_EMAIL / REPLACE_B_EMAIL 换成真实测试邮箱后再运行
-- ============================================================

-- 前置：Authentication → Users 里已有两个账号（没有就先 Add user，勾选 Auto Confirm）
-- 本练习不预置报修数据，验收用的“共享验收01”由两人自己提交。

update public.profiles
set group_code = '第四组', display_name = 'A测试账号'
where id = (select id from auth.users where email = 'REPLACE_A_EMAIL');

update public.profiles
set group_code = '第四组', display_name = 'B测试账号'
where id = (select id from auth.users where email = 'REPLACE_B_EMAIL');

-- 检查：应返回两行，group_code 都是“第四组”
select p.id, u.email, p.display_name, p.group_code
from public.profiles p
join auth.users u on u.id = p.id
order by u.email;

-- 若只返回一行，说明有账号缺档案（注册触发器晚于账号创建时会发生）。
-- 用下面这段补建后，重跑上面的 update：
-- insert into public.profiles (id, display_name, group_code)
-- select u.id, split_part(u.email, '@', 1), '第四组'
-- from auth.users u
-- where u.email in ('REPLACE_A_EMAIL', 'REPLACE_B_EMAIL')
-- on conflict (id) do nothing;
