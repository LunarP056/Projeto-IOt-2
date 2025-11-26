@echo off
start "" python backend\app.py
timeout /t 2 >nul
start http://127.0.0.1:5000
