<#
  デモの 6 プロセス (MCP サーバー 3 つ・エージェント・gateway・画面) を、それぞれ別ウィンドウで起動する。
  問い合わせ (helpdesk) は起動だけしておき、gateway/mcp-servers.json には入れない (発表中に 1 行足して挿すため)。
  使い方: リポジトリ直下で  powershell -ExecutionPolicy Bypass -File scripts/start-demo.ps1
#>
$root = Split-Path -Parent $PSScriptRoot

$procs = @(
  @{ Title = "mcp: 申請 (3101)";        Dir = "mcp-servers"; Cmd = "npm run approval" },
  @{ Title = "mcp: 会議室予約 (3102)";  Dir = "mcp-servers"; Cmd = "npm run rooms" },
  @{ Title = "mcp: 問い合わせ (3103)";  Dir = "mcp-servers"; Cmd = "npm run helpdesk" },
  @{ Title = "agent: MAF (8888)";       Dir = "agent";       Cmd = "uv run python -m plug_demo_agent.app" },
  @{ Title = "gateway: AG-UI (3000)";   Dir = "gateway";     Cmd = "npx tsx server.ts" },
  @{ Title = "web: 画面 (5173)";        Dir = "web";         Cmd = "npx vite --host 127.0.0.1 --port 5173" }
)

foreach ($p in $procs) {
  $dir = Join-Path $root $p.Dir
  $cmd = "`$Host.UI.RawUI.WindowTitle = '$($p.Title)'; Set-Location '$dir'; $($p.Cmd)"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd | Out-Null
  Write-Host "起動: $($p.Title)"
}

Write-Host ""
Write-Host "社内アシスタント: http://127.0.0.1:5173/"
Write-Host "業務ポータル:     http://127.0.0.1:5173/portal.html"
Write-Host "止めるときは各ウィンドウを閉じてください。"
