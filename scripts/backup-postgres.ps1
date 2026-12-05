param(
  [string]$BackupDir = ".\backups",
  [int]$RetentionDays = 14
)

$ErrorActionPreference = "Stop"

if (-not $env:DATABASE_URL) {
  Write-Error "DATABASE_URL environment variable is required."
  exit 1
}

if (-not (Get-Command pg_dump -ErrorAction SilentlyContinue)) {
  Write-Error "pg_dump CLI not found in PATH. Install PostgreSQL client tools first."
  exit 1
}

New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
$timestamp = (Get-Date).ToUniversalTime().ToString("yyyyMMdd_HHmmss")
$outFile = Join-Path $BackupDir "vong_electronics_$timestamp.dump"

& pg_dump --format=custom --no-owner --no-privileges --dbname="$($env:DATABASE_URL)" --file="$outFile"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$hash = (Get-FileHash -Algorithm SHA256 -Path $outFile).Hash
"$hash  $(Split-Path -Leaf $outFile)" | Out-File -Encoding ascii "$outFile.sha256"

$cutoff = (Get-Date).AddDays(-$RetentionDays)
Get-ChildItem -Path $BackupDir -Filter "vong_electronics_*.dump*" |
  Where-Object { $_.LastWriteTime -lt $cutoff } |
  Remove-Item -Force

Write-Output "Backup created: $outFile"
