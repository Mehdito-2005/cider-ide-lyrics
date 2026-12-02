# scripts/sync-bundles.ps1
# Builds styles.css, index.js, and plugin.js from src/ via scripts/build.py
# and mirrors bundle files into cider-ide-lyrics-visualizer/ when present.
$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Definition)
$BuildScript = Join-Path $RootDir "scripts\build.py"
if (-not (Test-Path $BuildScript)) { throw "Missing $BuildScript" }

& python $BuildScript
if ($LASTEXITCODE -ne 0) {
    throw "scripts/build.py failed with exit code $LASTEXITCODE"
}

$StylesPath = Join-Path $RootDir "styles.css"
$IndexPath = Join-Path $RootDir "index.js"
$PluginConfigPath = Join-Path $RootDir "plugin.config.ts"

$LegacyMirror = Join-Path $RootDir "cider-ide-lyrics-visualizer"
if (Test-Path $LegacyMirror) {
    $Targets = @(
        @{ Src = $IndexPath; Dst = (Join-Path $LegacyMirror "index.js") },
        @{ Src = $IndexPath; Dst = (Join-Path $LegacyMirror "plugin.js") },
        @{ Src = $StylesPath; Dst = (Join-Path $LegacyMirror "styles.css") }
    )
    if (Test-Path $PluginConfigPath) {
        $Targets += @{ Src = $PluginConfigPath; Dst = (Join-Path $LegacyMirror "plugin.config.ts") }
    }
    foreach ($scriptName in @("install-windows.ps1", "uninstall-windows.ps1")) {
        $scriptSrc = Join-Path $RootDir $scriptName
        if (Test-Path $scriptSrc) {
            $Targets += @{ Src = $scriptSrc; Dst = (Join-Path $LegacyMirror $scriptName) }
        }
    }
    foreach ($t in $Targets) {
        $dstDir = Split-Path -Parent $t.Dst
        if (-not (Test-Path $dstDir)) {
            New-Item -ItemType Directory -Path $dstDir -Force | Out-Null
        }
        Copy-Item -Path $t.Src -Destination $t.Dst -Force
        Write-Host "Synced $($t.Src) -> $($t.Dst)" -ForegroundColor Green
    }
}
