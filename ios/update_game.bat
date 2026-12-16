@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Cap nhat ban game moi nhat (www\index.html) vao app iOS
set SRC=..\game_web\www\index.html
if not exist "%SRC%" (echo Khong thay %SRC% - hay chay build.bat cua game truoc & pause & exit /b 1)
node -e "const fs=require('fs');const h=fs.readFileSync(process.argv[1],'utf8');fs.writeFileSync('game/gameHtml.js','// Tu sinh tu www/index.html cua game - khong sua tay.\nexport default '+JSON.stringify(h)+';\n')" "%SRC%"
echo Da cap nhat game/gameHtml.js. Nho tang "version" (vd 1.0.1) va "buildNumber" trong app.json truoc khi build lai.
pause
