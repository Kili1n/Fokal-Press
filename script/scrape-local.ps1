# Scrap automatique des matchs, a lancer depuis ce PC (le site refuse les IP de GitHub).
#   - lance script/update_matchs.js
#   - si data/matchs.json a change : commit + push (ce fichier uniquement)
#   - journal dans logs/ ; notification Windows en cas de probleme
#
# Usage manuel :   powershell -File script\scrape-local.ps1            (respecte l'intervalle minimal)
#                  powershell -File script\scrape-local.ps1 -Force     (ignore l'intervalle minimal)
#                  powershell -File script\scrape-local.ps1 -DryRun    (verifie l'installation, ne scrape rien)
# Installation de la tache planifiee : script\install-scrape-task.ps1

param(
    [switch]$Force,
    [switch]$DryRun,
    [int]$MinDays = 12      # ne relance pas un scrap si le dernier a moins de 12 jours (evite les doubles passages)
)

# 'Continue' : sous Windows PowerShell 5.1, les messages d'erreur de git/node (stderr) feraient sinon planter le script ;
# les echecs sont detectes explicitement (codes de sortie) et traites par Fail().
$ErrorActionPreference = 'Continue'
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$logDir = Join-Path $repo 'logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log   = Join-Path $logDir ('scrape-{0:yyyy-MM-dd_HHmm}.log' -f (Get-Date))
$stamp = Join-Path $logDir 'derniere-reussite.txt'
$lock  = Join-Path $logDir 'scrape.lock'

function Log([string]$m) {
    $line = '[{0:HH:mm:ss}] {1}' -f (Get-Date), $m
    Write-Host $line
    Add-Content -Path $log -Value $line
}

function Notify([string]$title, [string]$text) {
    try {
        Add-Type -AssemblyName System.Windows.Forms
        Add-Type -AssemblyName System.Drawing
        $n = New-Object System.Windows.Forms.NotifyIcon
        $n.Icon = [System.Drawing.SystemIcons]::Information
        $n.Visible = $true
        $n.ShowBalloonTip(15000, $title, $text, [System.Windows.Forms.ToolTipIcon]::Info)
        Start-Sleep -Seconds 16
        $n.Dispose()
    } catch { }
}

function Fail([string]$msg) {
    Log "ECHEC : $msg"
    Set-Content -Path (Join-Path $logDir 'DERNIER_ECHEC.txt') -Value ("{0:yyyy-MM-dd HH:mm} - {1}`r`nJournal : {2}" -f (Get-Date), $msg, $log)
    Notify 'Fokal Press : scrap des matchs' $msg
    if (Test-Path $lock) { Remove-Item $lock -Force -ErrorAction SilentlyContinue }
    exit 1
}

Log "Depart du scrap automatique (dossier : $repo)"

# --- Verifications -------------------------------------------------------------------------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Fail "Node.js introuvable dans le PATH." }
if (-not (Get-Command git  -ErrorAction SilentlyContinue)) { Fail "Git introuvable dans le PATH." }
if (-not (Test-Path (Join-Path $repo 'node_modules\puppeteer'))) { Fail "Dependances manquantes : lancer 'npm install' dans $repo." }

if ((Test-Path $lock) -and ((Get-Date) - (Get-Item $lock).LastWriteTime).TotalHours -lt 3) {
    Log "Un scrap est deja en cours (verrou recent) : arret."
    exit 0
}

if ((Test-Path $stamp) -and -not $Force) {
    $age = ((Get-Date) - (Get-Item $stamp).LastWriteTime).TotalDays
    if ($age -lt $MinDays) {
        Log ("Dernier scrap reussi il y a {0:N1} jours (< {1}) : rien a faire. (-Force pour passer outre)" -f $age, $MinDays)
        exit 0
    }
}

if ($DryRun) {
    Log "Mode essai : node et git sont disponibles, aucun scrap lance, rien de commite."
    exit 0
}

New-Item -ItemType File -Force -Path $lock | Out-Null

# --- Mise a jour du depot ------------------------------------------------------------------
& git fetch origin 2>&1 | ForEach-Object { Log "git: $_" }
& git pull --ff-only 2>&1 | ForEach-Object { Log "git: $_" }
if ($LASTEXITCODE -ne 0) { Fail "git pull impossible (modifications locales en conflit ?). Rien n'a ete scrape." }

# --- Scrap ---------------------------------------------------------------------------------
$out = Join-Path $logDir 'scrape-stdout.tmp'
$err = Join-Path $logDir 'scrape-stderr.tmp'
Log "Lancement de node script/update_matchs.js ..."
$p = Start-Process -FilePath 'node' -ArgumentList 'script/update_matchs.js' -WorkingDirectory $repo `
        -RedirectStandardOutput $out -RedirectStandardError $err -Wait -NoNewWindow -PassThru
Get-Content $out -ErrorAction SilentlyContinue | Add-Content -Path $log
Get-Content $err -ErrorAction SilentlyContinue | Add-Content -Path $log
$refused = @(Select-String -Path $out -Pattern '403' -ErrorAction SilentlyContinue).Count
Remove-Item $out, $err -Force -ErrorAction SilentlyContinue

if ($p.ExitCode -ne 0) { Fail "Le scrap a echoue (code $($p.ExitCode)). matchs.json n'a pas ete modifie. Voir le journal." }

# --- Commit + push -------------------------------------------------------------------------
& git diff --quiet -- data/matchs.json
if ($LASTEXITCODE -eq 0) {
    Log "data/matchs.json est inchange : rien a commiter."
} else {
    & git add data/matchs.json
    & git commit -m 'chore(data): mise a jour automatique des matchs' -- data/matchs.json 2>&1 | ForEach-Object { Log "git: $_" }
    & git push origin main 2>&1 | ForEach-Object { Log "git: $_" }
    if ($LASTEXITCODE -ne 0) { Fail "git push a echoue : matchs.json est commite en local mais pas publie." }
    Log "matchs.json publie sur GitHub."
}

Set-Content -Path $stamp -Value (Get-Date -Format 'o')
Remove-Item $lock -Force -ErrorAction SilentlyContinue

if ($refused -gt 0) {
    Log "ATTENTION : $refused ligne(s) d'acces refuse (403) dans le journal. Les matchs des equipes refusees ont ete conserves."
    Notify 'Fokal Press : scrap des matchs' "Termine, mais $refused acces refuse(s) (403). Anciens matchs conserves pour ces equipes."
} else {
    Log "Scrap termine sans refus."
}
exit 0
