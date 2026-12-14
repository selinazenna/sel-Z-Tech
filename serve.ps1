# Local preview server for the Sel-Z-Tech static site (no Node.js required).
# Usage:  powershell -ExecutionPolicy Bypass -File .\serve.ps1  [-Port 5173] [-Lan]
#   -Lan  also listens on your home network so a phone on the same Wi-Fi can open the site.
#         Needs the one-time setup in phone-preview-setup.ps1 (run once as Administrator).
#         If that setup has not been done, the server quietly falls back to this computer only.
# Mirrors Netlify "pretty URLs": /about -> about.html, unknown paths -> 404.html
param([int]$Port = 5173, [switch]$Lan)
$root = Join-Path $PSScriptRoot "public"
$devRoot = Join-Path $PSScriptRoot "dev"   # local-only helpers (e.g. the phone QR page); never deployed
$listener = New-Object System.Net.HttpListener
$lanOn = $false
if ($Lan) {
  try {
    $listener.Prefixes.Add("http://+:$Port/"); $listener.Start(); $lanOn = $true
  } catch {
    Write-Host "LAN mode unavailable (run phone-preview-setup.ps1 once as Administrator). Using this computer only." -ForegroundColor Yellow
    $listener = New-Object System.Net.HttpListener
  }
}
if (-not $lanOn) { $listener.Prefixes.Add("http://localhost:$Port/"); $listener.Start() }
Write-Host "Sel-Z-Tech preview running at http://localhost:$Port/  (Ctrl+C to stop)"
if ($lanOn) {
  $ips = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notmatch '^(127|169\.254)' -and $_.PrefixOrigin -ne 'WellKnown' }
  foreach ($ip in $ips) {
    Write-Host "On your phone (same Wi-Fi):  http://$($ip.IPAddress):$Port/"
    Write-Host "QR code to scan:             http://localhost:$Port/__dev/phone-qr.html?u=http://$($ip.IPAddress):$Port/"
  }
}
$types = @{ ".html"="text/html; charset=utf-8"; ".css"="text/css; charset=utf-8"; ".js"="text/javascript; charset=utf-8";
  ".json"="application/json"; ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".svg"="image/svg+xml";
  ".webp"="image/webp"; ".ico"="image/x-icon"; ".xml"="application/xml"; ".txt"="text/plain; charset=utf-8"; ".woff2"="font/woff2" }
while ($listener.IsListening) {
  $ctx = $listener.GetContext(); $req = $ctx.Request; $res = $ctx.Response
  try {
    if ($req.HttpMethod -eq "POST") {
      # Netlify Forms only exist on Netlify. Locally we answer 501 so the form shows its error state.
      $res.StatusCode = 501; $b = [Text.Encoding]::UTF8.GetBytes("Form submissions are handled by Netlify Forms after deployment.")
      $res.OutputStream.Write($b, 0, $b.Length); $res.Close(); continue
    }
    $path = [Uri]::UnescapeDataString($req.Url.AbsolutePath).TrimStart("/")
    if ($path -eq "") { $path = "index.html" }
    $base = $root
    if ($path.StartsWith("__dev/")) { $base = $devRoot; $path = $path.Substring(6) }
    $file = Join-Path $base $path
    if ((Test-Path $file -PathType Container)) { $file = Join-Path $file "index.html" }
    if (-not (Test-Path $file -PathType Leaf) -and (Test-Path "$file.html" -PathType Leaf)) { $file = "$file.html" }
    $full = [IO.Path]::GetFullPath($file)
    if (-not $full.StartsWith([IO.Path]::GetFullPath($base)) -or -not (Test-Path $full -PathType Leaf)) {
      $res.StatusCode = 404; $full = Join-Path $root "404.html"
    }
    $ext = [IO.Path]::GetExtension($full).ToLower()
    $res.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { "application/octet-stream" }
    $res.Headers.Add("Cache-Control", "no-store")
    if ($base -eq $devRoot -and -not $req.IsLocal) { $res.StatusCode = 404; $res.Close(); continue }  # dev helpers: this computer only
    $bytes = [IO.File]::ReadAllBytes($full)
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
  } catch { $res.StatusCode = 500 } finally { $res.Close() }
}
