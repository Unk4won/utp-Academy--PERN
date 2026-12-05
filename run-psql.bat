@echo off
set PGPASSWORD=12345
C:\PROGRA~1\PostgreSQL\18\bin\psql.exe -U postgres -c "SELECT 1 as test;"