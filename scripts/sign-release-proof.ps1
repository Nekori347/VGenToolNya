
param(
 [Parameter(Mandatory=$true)][string]$Version,
 [string]$ReleaseDirectory='release-build'
)
$ErrorActionPreference='Stop'
if($Version -notmatch '^(?:0|[1-9][0-9]{0,4})\.(?:0|[1-9][0-9]{0,4})\.(?:0|[1-9][0-9]{0,4})(?:-beta\.[1-9][0-9]{0,4})?$'){throw 'Invalid release version'}
$trust=Get-Content -LiteralPath 'src/release-install-trust-root.ts' -Raw
$match=[regex]::Match($trust,"publicSpkiBase64\s*:\s*'([A-Za-z0-9+/=]+)'")
if(!$match.Success -or $trust -notmatch "keyId\s*:\s*'vgt-release-p256-v1'"){throw 'Audited production public root not pinned; do not sign'}
Add-Type -Path (Join-Path $PSScriptRoot 'release-key-material.cs')
Add-Type -AssemblyName System.Security.Cryptography.ProtectedData
$local=Join-Path $env:LOCALAPPDATA 'VGenToolNya\ReleaseSigning\VGenToolNya-P256-v1.dpapi'
if(!(Test-Path -LiteralPath $local)){throw 'The current Windows release signing key is unavailable'}
$directory=(Resolve-Path -LiteralPath $ReleaseDirectory).Path
$manifest=Join-Path $directory ("VGenToolNya-"+$Version+".update.json")
$destination=Join-Path $directory ("VGenToolNya-"+$Version+".update.sig")
if(Test-Path -LiteralPath $destination){throw 'Refusing to replace an existing signature'}
$raw=[IO.File]::ReadAllBytes($manifest);$d=[Text.Encoding]::UTF8.GetString($raw)|ConvertFrom-Json
if($d.schema -ne 1 -or $d.keyId -cne 'vgt-release-p256-v1' -or $d.version -cne $Version -or $d.tag -cne "v$Version" -or $d.repository -cne 'Nekori347/VGenToolNya' -or $d.zip.name -cne "VGenToolNya-$Version.zip"){throw 'Not an approved release manifest'}
$sha=(Get-FileHash -LiteralPath (Join-Path $directory $d.zip.name) -Algorithm SHA256).Hash.ToLowerInvariant()
$head=(git rev-parse HEAD).Trim()
if($LASTEXITCODE -or (git status --porcelain) -or $head -cne $d.commit -or $d.zip.sha256 -cne $sha){throw 'Release manifest is not from the current audited checkout and ZIP'}
$entropy=[Text.Encoding]::UTF8.GetBytes('VGenToolNya Windows release signer/v1')
$protected=[IO.File]::ReadAllBytes($local)
if($protected.Length -gt 16KB){throw 'Invalid Windows signing record'}
$rawKey=$null;$ec=$null
try{
 $rawKey=[System.Security.Cryptography.ProtectedData]::Unprotect($protected,$entropy,[System.Security.Cryptography.DataProtectionScope]::CurrentUser)
 $ec=[VGenReleaseKeyMaterial]::RestoreLocal($rawKey)
 if([Convert]::ToBase64String($ec.ExportSubjectPublicKeyInfo()) -cne $match.Groups[1].Value){throw 'Windows signing record does not match pinned public authority'}
 $prefix=[Text.Encoding]::UTF8.GetBytes('VGenToolNya signed update manifest v1'+[char]10)
 [byte[]]$payload=$prefix+$raw
 $signature=$ec.SignData($payload,[System.Security.Cryptography.HashAlgorithmName]::SHA256,[System.Security.Cryptography.DSASignatureFormat]::IeeeP1363FixedFieldConcatenation)
 if($signature.Length -ne 64){throw 'Invalid signature representation'}
 $out=[IO.File]::Open($destination,[IO.FileMode]::CreateNew,[IO.FileAccess]::Write,[IO.FileShare]::None)
 try{$out.Write($signature,0,$signature.Length)}finally{$out.Dispose()}
}finally{
 if($rawKey){[Array]::Clear($rawKey,0,$rawKey.Length)}
 if($ec){$ec.Dispose()}
}
Write-Output ("Signed and retained: VGenToolNya-"+$Version+".update.sig")
