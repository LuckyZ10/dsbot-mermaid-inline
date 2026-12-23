@echo off
chcp 65001 >nul
setlocal

REM One-click installer for mermaid-inline UI plugin (run by user in Explorer, not by sandboxed Bot).
set "SRC=%~dp0"
set "ROOT=%DSH_HOME%"
if "%ROOT%"=="" set "ROOT=%USERPROFILE%\.ds-bot"

if not "%~1"=="" (
  set "DST=%~1\mermaid-inline"
) else (
  set "DST=%ROOT%\ui-plugins\mermaid-inline"
)

echo ============================================
echo   Mermaid Inline 插件安装
echo   源目录: %SRC%
echo   目标:   %DST%
echo ============================================

if not exist "%DST%" mkdir "%DST%"
robocopy "%SRC%" "%DST%" /E /XD .git /R:1 /W:1 /NFL /NDL /NJH /NJS >nul

echo.
echo 已复制插件文件（已排除 .git）。请在 DS Bot 中完成最后两步：
echo   1. 打开 Settings -^> Plugins，在 Window plugins 里点 "Reload"
echo   2. 找到 "Mermaid 可视化（彩色走线）"，点 "Approve"
echo.
pause
