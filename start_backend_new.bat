@echo off
cd /d e:\PDF项目\backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
