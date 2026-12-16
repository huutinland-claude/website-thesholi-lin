@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang mo trang dang nhap Vercel tren trinh duyet. Hay dang nhap va xac nhan, sau do quay lai cua so nay.
call npx --yes vercel login
if errorlevel 1 (
  echo Dang nhap chua thanh cong. Nhan phim bat ky de dong.
  pause >nul
  exit /b 1
)
call "%~dp0trien-khai-vercel.bat"
