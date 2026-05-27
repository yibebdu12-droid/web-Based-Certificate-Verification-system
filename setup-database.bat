@echo off
echo ========================================
echo Database Setup for Certificate System
echo ========================================
echo.

REM Check if MySQL is in PATH
where mysql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: MySQL not found in PATH
    echo Please add MySQL to your PATH or use Method 2
    echo Common MySQL location: C:\Program Files\MySQL\MySQL Server 8.0\bin
    pause
    exit /b 1
)

echo MySQL found!
echo.
echo Please enter your MySQL root password when prompted...
echo.

REM Run the SQL file
mysql -u root -p < mysql2.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo SUCCESS! Database setup complete!
    echo ========================================
    echo.
    echo Database 'certificate_system' created with:
    echo - 6 tables created
    echo - Sample data inserted
    echo.
    echo You can now start the backend server!
) else (
    echo.
    echo ========================================
    echo ERROR: Database setup failed!
    echo ========================================
    echo.
    echo Please check:
    echo 1. MySQL is running
    echo 2. Password is correct
    echo 3. You have admin privileges
)

echo.
pause
