@echo off
if not exist out mkdir out
javac -cp "lib/*" -d out src\*.java
if %errorlevel% neq 0 (echo COMPILE FAILED & pause & exit /b 1)
java -cp "out;lib/*" Main db.properties
pause
