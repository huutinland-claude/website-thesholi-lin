# Bản sao website The Sholi – liên hệ Lin

Tạo ngày 16/12/2026 từ `..\web-thesholi`. Bản gốc không bị thay đổi.

- Hotline / Zalo: 0909 126 821 (zalo.me/0909126821)
- Email: lin.nhaviet@gmail.com (footer, Chính sách bảo mật, Điều khoản)
- Nút Messenger của bản gốc đã ẩn.
- Không có thư mục `.vercel` → khi chạy `trien-khai-vercel.bat` Vercel tạo project MỚI `web-thesholi-lin`, không đè lên `website-thesholi`.
- Form đăng ký: project mới chưa có biến môi trường. Muốn nhận lead cần thêm trên Vercel (Settings → Environment Variables):
  `SHEETS_WEBHOOK_URL`, `SHEETS_SECRET` (Sheet riêng của Lin) và `ALLOWED_ORIGINS` = tên miền .vercel.app của bản này; rồi triển khai lại.
