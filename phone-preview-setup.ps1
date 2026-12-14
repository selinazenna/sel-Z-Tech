# One-time setup so your phone (on the same Wi-Fi) can open the local preview.
# RIGHT-CLICK this file -> "Run with PowerShell", or run it from an Administrator PowerShell.
# It does two things, both limited to port 5173:
#   1. lets the preview server listen on your network (URL reservation)
#   2. allows incoming connections to port 5173 from devices on your own local network only
# To undo later:  netsh http delete urlacl url=http://+:5173/   and   Remove-NetFirewallRule -DisplayName "Sel-Z-Tech phone preview"
$ErrorActionPreference = "Stop"
if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Write-Host "Please run this as Administrator (right-click -> Run as administrator)." -ForegroundColor Yellow; Read-Host "Press Enter to close"; exit 1
}
netsh http delete urlacl url=http://+:5173/ 2>$null | Out-Null
netsh http add urlacl url=http://+:5173/ user=Everyone | Out-Null
Get-NetFirewallRule -DisplayName "Sel-Z-Tech phone preview" -ErrorAction SilentlyContinue | Remove-NetFirewallRule
New-NetFirewallRule -DisplayName "Sel-Z-Tech phone preview" -Direction Inbound -Protocol TCP -LocalPort 5173 -RemoteAddress LocalSubnet -Action Allow -Profile Any | Out-Null
Write-Host "Done. Phone preview is enabled for devices on your local network." -ForegroundColor Green
Read-Host "Press Enter to close"