$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
$vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
if (!$vs) { throw 'MSVC introuvable' }
Import-Module "$vs\Common7\Tools\Microsoft.VisualStudio.DevShell.dll"
Enter-VsDevShell -VsInstallPath $vs -SkipAutomaticLocation -DevCmdArguments '-arch=x64 -host_arch=x64'
$ver = '1.0.3537.50'
nuget install Microsoft.Web.WebView2 -Version $ver -Source https://api.nuget.org/v3/index.json -OutputDirectory sdk -NonInteractive -DirectDownload
if ($LASTEXITCODE) {throw 'NuGet WebView2'}
$lib = "sdk\Microsoft.Web.WebView2.$ver\build\native"
New-Item -ItemType Directory -Force ..\out | Out-Null
rc.exe /nologo app.rc
if ($LASTEXITCODE) {throw 'Ressources'}
$exe='..\out\Nico-Circuit-1.2.0-Windows-x64.exe'
cl.exe /nologo /std:c++17 /EHsc /O2 /MT /utf-8 /DUNICODE /D_UNICODE /I "$lib\include" app.cpp app.res /link /SUBSYSTEM:WINDOWS /MACHINE:X64 /OUT:$exe "$lib\x64\WebView2LoaderStatic.lib" user32.lib shell32.lib shlwapi.lib gdi32.lib ole32.lib oleaut32.lib advapi32.lib version.lib uuid.lib winmm.lib
if ($LASTEXITCODE) {throw 'Compilation Windows'}
dumpbin /dependents $exe
Get-FileHash $exe, ..\build\index.html
Pop-Location
