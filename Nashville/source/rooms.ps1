param([string]$Names='home90 home00 home10 home25 dottie smoke ridge10 ridge25 cafe press guitars agents radio rose stag blue pawn vinyl palace hard wheel depot green queen freight lease',[int]$Width=1540,[int]$Samples=30,[string]$Blender="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe")
Set-Location (Split-Path $PSScriptRoot)
$ErrorActionPreference="Stop"
foreach ($id in $Names.Split(' ')) {
    if (Test-Path "art/$id.webp") {continue}
    Write-Output "$(Get-Date -Format T) $id"
    & $Blender -b --factory-startup -t 6 --python-exit-code 1 --python source/main.py -- "width=$Width" "samples=$Samples" "room=$id" web save *> "work/$id.log"
    if ($LASTEXITCODE -ne 0 -or !(Test-Path "art/$id.webp")) { Get-Content "work/$id.log" -Tail 15;throw $id }
}
foreach ($id in 'blue','rose','palace','stag','radio','queen') {
    if (Test-Path "art/$id-after.webp") {continue}
    & $Blender -b --factory-startup -t 6 --python-exit-code 1 --python source/main.py -- "width=$Width" samples=42 "room=$id" "out=$id-after" after web save *> "work/$id-after.log"
    if ($LASTEXITCODE -ne 0) {throw $id}
}
