param([string]$Blender="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe")
Set-Location (Split-Path $PSScriptRoot)
foreach ($era in 1990,2025,2000,2010) {
  & $Blender -b --factory-startup -t 6 --python-exit-code 1 --python source/main.py -- mesh hour=night "year=$era" "out=mesh-$era" *> "work/model-$era.log"
  if ($LASTEXITCODE -ne 0) {Get-Content "work/model-$era.log" -Tail 12;throw $era}
}
