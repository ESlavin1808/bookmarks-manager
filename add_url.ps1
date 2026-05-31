param([string]$url = "")

if (-not $url) {
    # Пытаемся получить из буфера обмена
    try {
        $url = Get-Clipboard -Format Text
    } catch {
        Write-Host "URL не указан"
        exit 1
    }
}

if (-not $url) {
    Write-Host "URL не указан"
    exit 1
}

# Кодируем URL
$encoded = [System.Uri]::EscapeDataString($url)
$target = "http://localhost:5173/?mini=1&add=1&url=$encoded"

Write-Host "Открываю: $target"
Start-Process $target
