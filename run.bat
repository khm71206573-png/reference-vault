@echo off
cd /d "%~dp0"
echo.
echo  ========================================
echo   참고자료 창고 서버 시작
echo  ========================================
echo.
echo  브라우저에서 열기: http://localhost:8000
echo  종료하려면 이 창을 닫으세요.
echo.
start "" "http://localhost:8000"
python server.py
pause
