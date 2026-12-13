# Windows mağaza paketi (MSIX). Ortak dosya: alpaybora-cekirdek/cekirdek/masaustu; oyunda elle değiştirilmez.
# Önce: node masaustu/hazirla.js (AppxManifest.xml) ve tauri build (src-tauri/target/release/<oyun>.exe), tauri icon (src-tauri/icons).
# Paket imzasızdır: Microsoft Store yüklenen MSIX'i kendisi imzalar. Kendi bilgisayarında kurmak için NSIS kurulum dosyasını kullan.
param([string]$Cikti = "masaustu/cikti")
$ErrorActionPreference = "Stop"
$bura = Split-Path -Parent $MyInvocation.MyCommand.Path
$man = Join-Path $bura "msix/AppxManifest.xml"
[xml]$x = Get-Content $man
if ($x.Package.Identity.Name -like "BEKLIYOR*") { Write-Error "Windows kimliği yok: oyun ayarında masaustu.windows.kimlik ve yayinci (Partner Center) doldurulmalı."; exit 1 }
$exe = $x.Package.Applications.Application.Executable
$kaynakExe = Join-Path $bura "src-tauri/target/release/$exe"
if (-not (Test-Path $kaynakExe)) { Write-Error "$kaynakExe yok (önce tauri build)"; exit 1 }
$dizin = Join-Path $bura "msix/paket"
Remove-Item -Recurse -Force $dizin -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force (Join-Path $dizin "Assets") | Out-Null
Copy-Item $kaynakExe $dizin
Copy-Item $man $dizin
foreach ($s in "StoreLogo.png", "Square44x44Logo.png", "Square150x150Logo.png", "Square310x310Logo.png") { Copy-Item (Join-Path $bura "src-tauri/icons/$s") (Join-Path $dizin "Assets/$s") }
$sdk = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin" -Directory | Where-Object { $_.Name -match '^\d+\.' } | Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1
$makeappx = Join-Path $sdk.FullName "x64\makeappx.exe"
New-Item -ItemType Directory -Force $Cikti | Out-Null
$ad = $x.Package.Identity.Name + "_" + $x.Package.Identity.Version + "_x64.msix"
& $makeappx pack /d $dizin /p (Join-Path $Cikti $ad) /o
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host "MSIX: $Cikti/$ad (Partner Center > Gönderim > Paketler'e yüklenir)"
