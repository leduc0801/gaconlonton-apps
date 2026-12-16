@echo off
chcp 65001 >nul
cd /d "%~dp0"
set EAS_NO_VCS=1
set EAS_BUILD_NO_EXPO_GO_WARNING=true
rem Tim file khoa AuthKey_XXXX.p8 moi nhat trong Downloads
set KEYFILE=
for /f "delims=" %%F in ('dir /b /o-d "%USERPROFILE%\Downloads\AuthKey_*.p8" 2^>nul') do if not defined KEYFILE set KEYFILE=%%F
if not defined KEYFILE (echo Khong thay file AuthKey_*.p8 trong Downloads. Hay tai khoa API tu App Store Connect truoc. & pause & exit /b 1)
set EXPO_ASC_API_KEY_PATH=%USERPROFILE%\Downloads\%KEYFILE%
set EXPO_ASC_KEY_ID=%KEYFILE:AuthKey_=%
set EXPO_ASC_KEY_ID=%EXPO_ASC_KEY_ID:.p8=%
set EXPO_ASC_ISSUER_ID=9020d7ac-7a80-4487-b41d-255cfbf819ab
set EXPO_APPLE_TEAM_ID=6V38369259
set EXPO_APPLE_TEAM_TYPE=INDIVIDUAL
echo Dung khoa API: %EXPO_ASC_KEY_ID%
call npx --yes eas-cli@latest build -p ios --profile production --auto-submit || goto err
echo.
echo Xong! Ban build se len App Store Connect ^> TestFlight sau 10-30 phut.
pause
exit /b 0
:err
echo Co loi. Chup man hinh gui lai cho Claude.
pause
