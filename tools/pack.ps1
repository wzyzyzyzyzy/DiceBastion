param([Parameter(Mandatory)][string]$Python, [Parameter(Mandatory)][string]$FrameRonin, [Parameter(Mandatory)][string]$Frames)
$ErrorActionPreference="Stop"
$atlas=Join-Path (Split-Path $PSScriptRoot) "atlas"
New-Item -Type Directory -Force $atlas | Out-Null
foreach($i in 1..37){
    $out=Join-Path $Frames ("packed-"+$i+"-"+[guid]::NewGuid().ToString("N"))
    & $Python $FrameRonin pack (Join-Path $Frames $i) $out --cols 8 --ms 80
    if($LASTEXITCODE){throw "Failed to pack character $i"}
    Copy-Item "$out/sheet.png" "$atlas/$i.png" -Force
}