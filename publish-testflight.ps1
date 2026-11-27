# Bird Up → TestFlight từ Windows, một lệnh (giống "eas build + submit" của Hissa).
# Chạy trong PowerShell tại thư mục bird_up:
#     powershell -ExecutionPolicy Bypass -File .\publish-testflight.ps1
# Lần đầu: tự cài Git + GitHub CLI, đăng nhập GitHub, tạo repo private, hỏi 4 thông tin Apple.
# Các lần sau: chỉ đẩy code mới và kích build → TestFlight, rồi chờ kết quả.
param(
    [string]$Repo = "bird-up-ios",
    [switch]$NoUpload   # chỉ build + test, không đẩy TestFlight
)
# PowerShell 5.1 coi stderr của git/gh là lỗi khi dùng "Stop" → để Continue, kiểm tra $LASTEXITCODE thủ công
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

function Step($m) { Write-Host "`n==> $m" -ForegroundColor Cyan }
function RefreshPath {
    $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
}
function Need($cmd, $id) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        Step "Cài $id"
        winget install --id $id -e --silent --accept-source-agreements --accept-package-agreements
        RefreshPath
        if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "Chưa cài được $cmd. Mở PowerShell mới rồi chạy lại." }
    }
}

# 1. Công cụ
Need git "Git.Git"
Need gh "GitHub.cli"

# 2. Đăng nhập GitHub (cần quyền 'workflow' để đẩy file .github/workflows)
cmd /c "gh auth status >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
    Step "Đăng nhập GitHub (trình duyệt sẽ mở)"
    gh auth login -h github.com -p https -w -s workflow
    if ($LASTEXITCODE -ne 0) { Write-Host "Đăng nhập GitHub chưa xong, chạy lại script." -ForegroundColor Red; exit 1 }
}
cmd /c "gh auth setup-git >nul 2>&1"

# 3. Workflow vào đúng chỗ
New-Item -ItemType Directory -Force ".github\workflows" | Out-Null
Copy-Item "ci\ios.yml" ".github\workflows\ios.yml" -Force

# 4. Repo + push
if (-not (Test-Path ".git")) {
    Step "Tạo repo private $Repo"
    git init -b main | Out-Null
    $login = gh api user -q .login
    if (-not (git config user.name))  { git config user.name $login }
    if (-not (git config user.email)) { git config user.email "$login@users.noreply.github.com" }
    git add -A
    git commit -m "Bird Up iOS" | Out-Null
    gh repo create $Repo --private --source . --remote origin --push
    if ($LASTEXITCODE -ne 0) { Write-Host "Tạo repo/push lỗi (xem dòng đỏ phía trên)." -ForegroundColor Red; exit 1 }
} else {
    Step "Đẩy code mới"
    git add -A
    cmd /c "git diff --cached --quiet"
    if ($LASTEXITCODE -ne 0) { git commit -m ("Update " + (Get-Date -Format "yyyy-MM-dd HH:mm")) | Out-Null }
    git push -u origin main
    if ($LASTEXITCODE -ne 0) { Write-Host "Push lỗi (xem dòng đỏ phía trên)." -ForegroundColor Red; exit 1 }
}

# 5. Secrets Apple (chỉ hỏi những cái chưa có)
$have = (gh secret list --json name -q ".[].name") -split "`n"
$ask = @(
    @{ n = "APPLE_TEAM_ID"; v = "6V38369259" },                            # Team "Le Duc"
    @{ n = "ASC_KEY_ID";    v = "RRQ654K7PT" },                            # key "Aurum GitHub CI" (Admin)
    @{ n = "ASC_ISSUER_ID"; v = "9020d7ac-7a80-4487-b41d-255cfbf819ab" }
)
foreach ($s in $ask) {
    if ($have -notcontains $s.n) { $s.v | gh secret set $s.n }
}
if ($have -notcontains "ASC_KEY_P8") {
    $p8 = Join-Path $env:USERPROFILE "Downloads\AuthKey_RRQ654K7PT.p8"
    if (-not (Test-Path $p8)) {
        $p8 = (Read-Host "Không thấy $p8. Kéo thả file AuthKey_RRQ654K7PT.p8 vào đây").Trim('"', ' ')
    }
    Get-Content $p8 -Raw | gh secret set ASC_KEY_P8
    Write-Host "Đã cất key vào GitHub Secrets. Nên chép file .p8 sang chỗ an toàn (chỉ tải được 1 lần)." -ForegroundColor Yellow
}

# 6. Kích build
Step ($(if ($NoUpload) { "Build + test (không upload)" } else { "Build, ký, upload lên TestFlight" }))
Start-Sleep -Seconds 5
$up = $(if ($NoUpload) { "false" } else { "true" })
gh workflow run ios.yml --ref main -f upload=$up
Start-Sleep -Seconds 8
$runId = gh run list --workflow ios.yml --event workflow_dispatch --limit 1 --json databaseId -q ".[0].databaseId"
Write-Host "Theo dõi trên web: " (gh run view $runId --json url -q .url)
gh run watch $runId --exit-status
if ($LASTEXITCODE -eq 0) {
    Write-Host "`nXONG. Build sẽ hiện trong App Store Connect > TestFlight sau 10-30 phút." -ForegroundColor Green
} else {
    gh run view $runId --log-failed | Out-File -Encoding utf8 "ci\last-error.log"
    Write-Host "`nLỖI. Đã lưu log vào ci\last-error.log, gửi file này cho Claude để sửa." -ForegroundColor Red
    exit 1
}
