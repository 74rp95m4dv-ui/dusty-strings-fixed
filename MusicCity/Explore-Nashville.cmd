@echo off
setlocal
set "ue=%USERPROFILE%\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe"
if exist "%ue%" (
 start "" "%ue%" "%~dp0MusicCity.uproject" /Game/NashvilleCity2025 -NoRestoreOpenAssetTabs
) else (
 start "" "%~dp0MusicCity.uproject"
)
