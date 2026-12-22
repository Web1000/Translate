# Installs or removes a locally signed copy of the Store package for testing.
# The Store signs the real one, so the package itself is built unsigned.
# Run as administrator on a disposable machine: it trusts a temporary certificate.
param([Parameter(Mandatory)][ValidateSet('Install', 'Launch', 'Remove')][string]$Action, [string]$Package, [string]$Arguments = '')
$ErrorActionPreference = 'Stop'
$config = (Get-Content "$PSScriptRoot/../package.json" -Raw -Encoding UTF8 | ConvertFrom-Json).build.appx
$certificateName = 'Hanzi Lens local package test'
$installed = Get-AppxPackage -Name $config.identityName
if ($Action -eq 'Install') {
  $signed = Join-Path ([IO.Path]::GetTempPath()) 'hanzi-lens-store-test.appx'
  Copy-Item $Package $signed -Force
  $certificate = New-SelfSignedCertificate -Type Custom -Subject $config.publisher -KeyUsage DigitalSignature -FriendlyName $certificateName -CertStoreLocation Cert:\CurrentUser\My -TextExtension @('2.5.29.37={text}1.3.6.1.5.5.7.3.3', '2.5.29.19={text}')
  $public = Join-Path ([IO.Path]::GetTempPath()) 'hanzi-lens-store-test.cer'
  Export-Certificate -Cert $certificate -FilePath $public | Out-Null
  Import-Certificate -FilePath $public -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
  $signtool = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\*\x64\signtool.exe" | Sort-Object FullName | Select-Object -Last 1
  if (-not $signtool) { throw 'Install the Windows SDK to test the Store package.' }
  & $signtool.FullName sign /fd SHA256 /sha1 $certificate.Thumbprint $signed | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'Could not sign the test copy.' }
  Add-AppxPackage -Path $signed
  (Get-AppxPackage -Name $config.identityName).InstallLocation
} elseif ($Action -eq 'Launch') {
  # Activate the app the way the Start menu does, so it gets its package identity.
  Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
[ComImport, Guid("2e941141-7f97-4756-ba1d-9decde894a3d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IApplicationActivationManager {
  int ActivateApplication([MarshalAs(UnmanagedType.LPWStr)] string id, [MarshalAs(UnmanagedType.LPWStr)] string arguments, int options, out uint processId);
}
[ComImport, Guid("45BA127D-10A8-46EA-8AB7-56EA9078943C")] class ApplicationActivationManager { }
public static class StoreApp {
  public static uint Launch(string id, string arguments) {
    uint processId;
    int result = ((IApplicationActivationManager)new ApplicationActivationManager()).ActivateApplication(id, arguments, 0, out processId);
    if (result != 0) Marshal.ThrowExceptionForHR(result);
    return processId;
  }
}
'@
  [StoreApp]::Launch("$($installed.PackageFamilyName)!$($config.applicationId)", $Arguments)
} else {
  if ($installed) { $installed | Remove-AppxPackage }
  Get-ChildItem Cert:\CurrentUser\My | Where-Object FriendlyName -eq $certificateName | ForEach-Object {
    Remove-Item "Cert:\LocalMachine\TrustedPeople\$($_.Thumbprint)" -ErrorAction SilentlyContinue
    Remove-Item $_.PSPath
  }
}
