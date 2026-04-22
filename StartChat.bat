@echo off
cd /d C:\Users\konter854\x2
:: السطر ده بيفتح المتصفح في شاشة جديدة ومبيوقفش الكود
start "" "http://localhost:3000"

:: السطر ده بيشغل السيرفر
npm run dev -- --host --port 3000

pause