param(
    [int]$DebounceSeconds = 5
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root

function Test-IgnoredPath {
    param([string]$Path)

    $relative = $Path.Substring($root.Length).TrimStart('\', '/')
    if ($relative -match '^(\.git|node_modules|target|dist|build)(\\|/|$)') {
        return $true
    }
    if ($relative -match '(^|[\\/])\.env($|\.)') {
        return $true
    }
    if ($relative -match '(^|[\\/])[^.]+\.log$') {
        return $true
    }
    return $false
}

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $root
$watcher.IncludeSubdirectories = $true
$watcher.EnableRaisingEvents = $true
$watcher.NotifyFilter = [System.IO.NotifyFilters]'FileName, LastWrite, DirectoryName'

$eventNames = @('Changed', 'Created', 'Deleted', 'Renamed')
foreach ($eventName in $eventNames) {
    Register-ObjectEvent -InputObject $watcher -EventName $eventName -SourceIdentifier "EstimateGit$eventName" | Out-Null
}

Write-Host "자동 Git 업로드 감시 시작: $root"
Write-Host "변경 후 $DebounceSeconds초 동안 추가 변경이 없으면 commit/push 합니다. 종료: Ctrl+C"

try {
    while ($true) {
        $event = Wait-Event -Timeout 2
        if ($null -eq $event) {
            continue
        }

        $paths = New-Object System.Collections.Generic.HashSet[string]
        do {
            $change = $event
            Remove-Event -EventIdentifier $change.EventIdentifier -ErrorAction SilentlyContinue
            if ($null -ne $change.SourceEventArgs) {
                $path = $change.SourceEventArgs.FullPath
                if (-not (Test-IgnoredPath -Path $path)) {
                    [void]$paths.Add($path)
                }
            }
            $event = Get-Event | Where-Object { $_.SourceIdentifier -in $eventNames.ForEach({ "Estimate$_" }) } | Select-Object -First 1
        } while ($null -ne $event)

        if ($paths.Count -eq 0) {
            continue
        }

        Start-Sleep -Seconds $DebounceSeconds
        while ($null -ne (Get-Event | Where-Object { $_.SourceIdentifier -in $eventNames.ForEach({ "Estimate$_" }) } | Select-Object -First 1)) {
            $queued = Get-Event | Where-Object { $_.SourceIdentifier -in $eventNames.ForEach({ "Estimate$_" }) } | Select-Object -First 1
            Remove-Event -EventIdentifier $queued.EventIdentifier -ErrorAction SilentlyContinue
        }

        $status = git status --porcelain
        if ([string]::IsNullOrWhiteSpace(($status -join "`n"))) {
            continue
        }

        git add -A
        $message = "자동 저장: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
        git commit -m $message
        git push origin main
        Write-Host "업로드 완료: $message"
    }
}
finally {
    foreach ($eventName in $eventNames) {
        Unregister-Event -SourceIdentifier "EstimateGit$eventName" -ErrorAction SilentlyContinue
    }
    $watcher.Dispose()
}
