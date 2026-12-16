@echo off
chcp 65001 >nul
cd /d "%~dp0"
set LOG=%~dp0trien-khai-log.txt
echo ==== %date% %time% ==== > "%LOG%"
echo Trien khai len Vercel (project moi: web-thesholi-lin)...
set "VC="
for %%P in ("%APPDATA%\npm\vercel.cmd" "%ProgramFiles%\nodejs\vercel.cmd" "%LOCALAPPDATA%\pnpm\vercel.cmd") do if exist %%P if not defined VC set "VC=%%~P"
set "NPX="
for %%P in ("%ProgramFiles%\nodejs\npx.cmd" "%ProgramFiles(x86)%\nodejs\npx.cmd" "%LOCALAPPDATA%\Programs\nodejs\npx.cmd" "%APPDATA%\nvm\current\npx.cmd" "%NVM_SYMLINK%\npx.cmd" "%LOCALAPPDATA%\Volta\bin\npx.cmd") do if exist %%P if not defined NPX set "NPX=%%~P"
if defined VC (
  call "%VC%" --prod --yes >> "%LOG%" 2>&1
) else if defined NPX (
  call "%NPX%" --yes vercel --prod --yes >> "%LOG%" 2>&1
) else (
  echo KHONG TIM THAY Node.js / Vercel CLI tren may. >> "%LOG%"
)
echo EXIT=%errorlevel% >> "%LOG%"
type "%LOG%" | findstr /i "vercel.app Production Error EXIT KHONG"
echo.
echo Xong. Nhan phim bat ky de dong.
pause >nul
