# Cree (ou supprime) la tache planifiee Windows qui lance script\scrape-local.ps1 les 1er et 15 de chaque mois.
#   Installer :   powershell -ExecutionPolicy Bypass -File script\install-scrape-task.ps1
#   Autre heure : powershell -ExecutionPolicy Bypass -File script\install-scrape-task.ps1 -Time 18:30
#   Supprimer :   powershell -ExecutionPolicy Bypass -File script\install-scrape-task.ps1 -Remove
# La tache tourne avec ton compte, quand tu es connecte. Si le PC etait eteint a l'heure prevue,
# elle se lance au demarrage suivant (StartWhenAvailable). Aucun droit administrateur requis.

param(
    [string]$Time = '10:00',
    [switch]$Remove
)

$ErrorActionPreference = 'Stop'
$name = 'FokalPress-Scrap-Matchs'

if ($Remove) {
    Unregister-ScheduledTask -TaskName $name -Confirm:$false
    Write-Host "Tache '$name' supprimee."
    exit 0
}

if ($Time -notmatch '^\d{2}:\d{2}$') { throw "Heure invalide : utiliser le format HH:mm (ex. 10:00)." }

$repo   = Split-Path -Parent $PSScriptRoot
$script = Join-Path $repo 'script\scrape-local.ps1'
if (-not (Test-Path $script)) { throw "Introuvable : $script" }

$start = (Get-Date).Date.AddDays(1).ToString('yyyy-MM-dd') + 'T' + $Time + ':00'
$argLine = [System.Security.SecurityElement]::Escape("-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`"")
$dir   = [System.Security.SecurityElement]::Escape($repo)

$xml = @"
<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.4" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>Scrap des matchs Fokal Press (1er et 15 du mois)</Description></RegistrationInfo>
  <Triggers>
    <CalendarTrigger>
      <StartBoundary>$start</StartBoundary>
      <Enabled>true</Enabled>
      <ScheduleByMonth>
        <DaysOfMonth><Day>1</Day><Day>15</Day></DaysOfMonth>
        <Months><January/><February/><March/><April/><May/><June/><July/><August/><September/><October/><November/><December/></Months>
      </ScheduleByMonth>
    </CalendarTrigger>
  </Triggers>
  <Principals>
    <Principal id="Author"><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <StartWhenAvailable>true</StartWhenAvailable>
    <ExecutionTimeLimit>PT2H</ExecutionTimeLimit>
    <Enabled>true</Enabled>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>powershell.exe</Command>
      <Arguments>$argLine</Arguments>
      <WorkingDirectory>$dir</WorkingDirectory>
    </Exec>
  </Actions>
</Task>
"@

Register-ScheduledTask -TaskName $name -Xml $xml -Force | Out-Null
$info = Get-ScheduledTaskInfo -TaskName $name
Write-Host "Tache '$name' creee : les 1er et 15 de chaque mois a $Time."
Write-Host "Prochaine execution : $($info.NextRunTime)"
Write-Host "Test immediat sans scrap :  powershell -File `"$script`" -DryRun"
