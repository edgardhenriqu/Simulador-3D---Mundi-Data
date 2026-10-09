@echo off
rem Recompila o iniciador MundiData3D.exe a partir de Launcher.cs (compilador do .NET Framework incluido no Windows).
rem Feche o aplicativo antes de executar.
set "CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" set "CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe"
"%CSC%" /nologo /target:winexe /out:"%~dp0..\MundiData3D.exe" /reference:System.Windows.Forms.dll "%~dp0Launcher.cs"
if errorlevel 1 (echo Falha na compilacao.) else (echo MundiData3D.exe atualizado.)
pause
