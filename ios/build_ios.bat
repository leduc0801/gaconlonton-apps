@echo off
chcp 65001 >nul
cd /d "%~dp0"
set EAS_NO_VCS=1
where node >nul 2>nul || (echo Can cai Node.js tu https://nodejs.org & pause & exit /b 1)
echo [1/3] Cai thu vien...
call npm install || goto err
call npx expo install --fix || goto err
echo [2/3] Dang nhap Expo (bo qua neu da dang nhap)...
call npx --yes eas-cli@latest whoami >nul 2>nul || call npx --yes eas-cli@latest login || goto err
echo [3/3] Build iOS tren may chu Expo va tu dong gui len App Store Connect...
echo      (Neu duoc hoi: dang nhap Apple ID, chon "Yes" de EAS tu tao chung chi va app tren App Store Connect)
call npx --yes eas-cli@latest build -p ios --profile production --auto-submit || goto err
echo.
echo Xong! Ban build se xuat hien trong App Store Connect ^> TestFlight sau 10-30 phut.
pause
exit /b 0
:err
echo Co loi. Chup man hinh loi gui lai cho Claude.
pause
