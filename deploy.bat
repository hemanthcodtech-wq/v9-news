@echo off
echo === Balagam TV Deploy Script ===
echo.

echo [1/4] Building production bundle...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo BUILD FAILED! Aborting deploy.
    exit /b 1
)

echo.
echo [2/4] Clearing old files on server...
ssh root@72.60.223.168 "rm -rf /var/www/balagamtv/*"

echo.
echo [3/4] Uploading new files...
scp -r dist/* root@72.60.223.168:/var/www/balagamtv/
scp server/index.js root@72.60.223.168:/root/balagamtv-server/server/

echo.
echo [4/4] Setting permissions and reloading server...
ssh root@72.60.223.168 "chmod -R 755 /var/www/balagamtv && nginx -t && systemctl reload nginx && pm2 restart balagam-api"

echo.
echo === Deploy Complete! Website is live. ===
pause
