param([int]$Width=4096,[int]$Samples=36,[string]$Blender="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe")
Set-Location (Split-Path $PSScriptRoot)
$ErrorActionPreference="Stop"
foreach ($season in "summer","winter","fall","spring") {
  foreach ($era in 1990,2025,2000,2010) {
    foreach ($hour in "sun","night","dusk") {
      $id="$era-$season-$hour"
      if (Test-Path "art/$id.webp") {continue}
      $extras=@("web")
      if ($season -eq "summer" -and (($era -eq 1990 -and $hour -eq "sun") -or ($era -eq 2025 -and $hour -eq "night"))) { $extras+="save" }
      if ($season -eq "spring") {$extras+="rain"}
      Write-Output "$(Get-Date -Format T) $id"
      & $Blender -b --factory-startup -t 8 --python-exit-code 1 --python source/main.py -- "width=$Width" "samples=$Samples" "out=$id" "year=$era" "hour=$hour" $season @extras *> "work/$id.log"
      if ($LASTEXITCODE -ne 0) { Get-Content "work/$id.log" -Tail 15;throw $id }
    }
  }
}
