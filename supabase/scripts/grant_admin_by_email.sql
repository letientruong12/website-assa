-- Đặt ADMIN (unlimited) cho user theo email đăng nhập.
-- Thay YOUR_EMAIL@example.com rồi chạy trong SQL Editor (không qua API client).
--
-- Để tạo user admin@gmail.com + mật khẩu: trong thư mục project chạy
--   npm run create-admin
-- (cần SUPABASE_SERVICE_ROLE_KEY trong .env.local)

update public.profiles p
set
  is_admin = true,
  updated_at = now()
from auth.users u
where p.id = u.id
  and lower(u.email) = lower('YOUR_EMAIL@example.com');

-- Kiểm tra:
-- select id, is_admin from public.profiles p join auth.users u on u.id = p.id where u.email = 'YOUR_EMAIL@example.com';
