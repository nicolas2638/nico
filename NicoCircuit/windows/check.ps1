$ErrorActionPreference='Stop'
$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS='--enable-unsafe-swiftshader --use-angle=swiftshader --ignore-gpu-blocklist'
function Test-CircuitApplication {
    $game = Start-Process -FilePath (Resolve-Path 'out/Nico-Circuit-1.1.0-Windows-x64.exe').Path -ArgumentList '--autotest' -PassThru
    if(!$game.WaitForExit(90000)){ $game.Kill(); throw 'Temps de validation dépassé' }
    if(Test-Path 'native-check.log'){ Get-Content 'native-check.log' | Write-Host }
    Write-Host "Code de sortie du jeu " $game.ExitCode
    return $game.ExitCode
}
$status=Test-CircuitApplication
if($status -eq 14) {
    $setup=Join-Path $env:RUNNER_TEMP 'MicrosoftEdgeWebview2Setup.exe'
    Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $setup
    $signature=Get-AuthenticodeSignature $setup
    if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft Corporation') {throw 'Signature WebView2 invalide'}
    $setupResult=Start-Process -FilePath $setup -ArgumentList '/silent','/install' -Wait -PassThru
    Write-Host "Code d’installation WebView2" $setupResult.ExitCode
    $status=Test-CircuitApplication
}
if($status -ne 0){throw "Échec du test du jeu sous Windows ($status)"}
Write-Host "Windows x64, WebView2, démarrage et accélération validés."
