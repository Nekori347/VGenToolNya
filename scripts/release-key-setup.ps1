
[CmdletBinding()]
param([ValidateSet('Create','Restore')][string]$Mode='Create',[string]$Backup)
$ErrorActionPreference='Stop'
$Host.UI.RawUI.WindowTitle='VGenToolNya Release Signing - Local'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
Add-Type -Path (Join-Path $PSScriptRoot 'release-key-material.cs')
Add-Type -AssemblyName System.Security.Cryptography.ProtectedData
$homeVault=Join-Path $env:LOCALAPPDATA 'VGenToolNya\ReleaseSigning'
$local=Join-Path $homeVault 'VGenToolNya-P256-v1.dpapi'
$marker=Join-Path $homeVault 'VGenToolNya-P256-v1.public.json'
if(!$Backup){$Backup=Join-Path $HOME 'VGenToolNya-release-key-backup\VGenToolNya-P256-v1.encrypted.pkcs8'}
$Backup=[IO.Path]::GetFullPath($Backup)
if((Test-Path -LiteralPath $local) -or (Test-Path -LiteralPath $marker)){throw '已有维护密钥。此工具不会覆盖它。'}
function NewProtectedFile([string]$path,[byte[]]$bytes) {
 $file=[IO.File]::Open($path,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
 try{$file.Write($bytes,0,$bytes.Length);$file.Flush($true)}finally{$file.Dispose()}
}
Write-Host 'VGenToolNya 发行签名'
Write-Host '请只在这里输入口令。不要发到聊天中。建议使用 12 位以上的长口令，另行保管。'
Write-Host '本机会保留 Windows 加密的签名副本；单独的加密备份可以移到离线介质。'
$one=$null;$two=$null;$key=$null;$recovered=$null;$localKey=$null;$plain=$null;$clear=$null
try {
 if($Mode -eq 'Create'){
  if(Test-Path -LiteralPath $Backup){throw '备份文件已存在，未覆盖。'}
  $one=Read-Host '输入备份口令' -AsSecureString
  $two=Read-Host '再次输入同一口令' -AsSecureString
  $key=[VGenReleaseKeyMaterial]::Create()
  $encoded=[VGenReleaseKeyMaterial]::EncryptedBackup($key,$one,$two)
  New-Item -ItemType Directory -Path ([IO.Path]::GetDirectoryName($Backup)) -Force|Out-Null
  NewProtectedFile $Backup $encoded
  $recovered=[VGenReleaseKeyMaterial]::RestoreEncrypted([IO.File]::ReadAllBytes($Backup),$one)
  [VGenReleaseKeyMaterial]::CheckRecovery($key,$recovered)
 }else{
  $one=Read-Host '输入离线备份口令' -AsSecureString
  $recovered=[VGenReleaseKeyMaterial]::RestoreEncrypted([IO.File]::ReadAllBytes($Backup),$one)
 }
 $public=$recovered.ExportSubjectPublicKeyInfo()
 $fingerprint=[Convert]::ToHexString([System.Security.Cryptography.SHA256]::HashData($public)).ToLowerInvariant()
 if($Mode -eq 'Restore'){
  Write-Host ('恢复的公钥指纹：'+$fingerprint)
  $expect=(Read-Host '粘贴之前保留的公开指纹（不是口令）').Trim().ToLowerInvariant()
  if($expect -cne $fingerprint){throw '公钥指纹不一致，未安装本机签名副本。'}
 }
 $entropy=[Text.Encoding]::UTF8.GetBytes('VGenToolNya Windows release signer/v1')
 $plain=$recovered.ExportPkcs8PrivateKey()
 $encrypted=[System.Security.Cryptography.ProtectedData]::Protect($plain,$entropy,[System.Security.Cryptography.DataProtectionScope]::CurrentUser)
 $clear=[System.Security.Cryptography.ProtectedData]::Unprotect($encrypted,$entropy,[System.Security.Cryptography.DataProtectionScope]::CurrentUser)
 $localKey=[VGenReleaseKeyMaterial]::RestoreLocal($clear)
 [VGenReleaseKeyMaterial]::CheckRecovery($recovered,$localKey)
 New-Item -ItemType Directory -Path $homeVault -Force|Out-Null
 NewProtectedFile $local $encrypted
 $receipt=[ordered]@{keyId='vgt-release-p256-v1';publicSpkiBase64=[Convert]::ToBase64String($public);fingerprint=$fingerprint;portableRecoveryVerified=$true;windowsCopyVerified=$true}
 NewProtectedFile $marker ([Text.Encoding]::UTF8.GetBytes(($receipt|ConvertTo-Json -Compress)+[char]10))
 Write-Host '已验证从离线加密文件恢复、签名及校验。'
 Write-Host ('加密备份：'+$Backup)
 Write-Host '请将该加密文件备份到离线介质，口令单独保管。'
 Write-Host ('公开指纹：'+$fingerprint)
}finally{
 if($plain){[Array]::Clear($plain,0,$plain.Length)}
 if($clear){[Array]::Clear($clear,0,$clear.Length)}
 foreach($v in @($one,$two,$key,$recovered,$localKey)){if($null -ne $v){$v.Dispose()}}
}
