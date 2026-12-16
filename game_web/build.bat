@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Can cai Node.js tu https://nodejs.org truoc & pause & exit /b 1)
node tools\build.mjs || goto err
node tools\build.mjs --embed || goto err
node tools\build.mjs --app || goto err
echo.
echo Xong! Mo dist\PhiCongToanHoc_1file.html bang Chrome de choi.
pause
exit /b 0
:err
echo Co loi khi dung ban choi.
pause
