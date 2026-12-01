@echo off
rem Builds lib\Win64\quickjs.lib. Run from a "x64 Native Tools Command Prompt for VS 2022".
cd /d "%~dp0"
if not exist lib\Win64 mkdir lib\Win64
if not exist obj mkdir obj
for %%f in (quickjs libregexp libunicode cutils xsum) do cl /nologo /c /O2 /MD /std:c11 /experimental:c11atomics /w /Isrc src\%%f.c /Foobj\%%f.obj || exit /b 1
lib /nologo /OUT:lib\Win64\quickjs.lib obj\*.obj
rmdir /s /q obj
echo Built lib\Win64\quickjs.lib
