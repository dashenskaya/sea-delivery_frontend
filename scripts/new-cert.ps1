#Requires -Version 7.2
using namespace System.Security.Cryptography
using namespace System.Security.Cryptography.X509Certificates

param(
    [Parameter(Mandatory)]
    [System.Net.IPAddress] $LanIp
)

$ErrorActionPreference = 'Stop'
if ($LanIp.AddressFamily -ne [System.Net.Sockets.AddressFamily]::InterNetwork) {
    throw 'Enter the IPv4 address of the laptop Wi-Fi adapter.'
}

$certDir = Join-Path (Split-Path $PSScriptRoot) 'certs'
New-Item -ItemType Directory -Path $certDir -Force | Out-Null
$caCertPath = Join-Path $certDir 'ca.crt'
$caKeyPath = Join-Path $certDir 'ca.key'
$publicCaPath = Join-Path $certDir 'lab7-ca.cer'
$now = [DateTimeOffset]::UtcNow
if (-not (Test-Path -LiteralPath $caCertPath) -and -not (Test-Path -LiteralPath $caKeyPath)) {
    $caKey = [RSA]::Create(2048)
    try {
        $caRequest = [CertificateRequest]::new('CN=Sea Routes Lab 7 Local CA', $caKey, [HashAlgorithmName]::SHA256, [RSASignaturePadding]::Pkcs1)
        $caRequest.CertificateExtensions.Add([X509BasicConstraintsExtension]::new($true, $true, 0, $true))
        $caRequest.CertificateExtensions.Add([X509KeyUsageExtension]::new('KeyCertSign, CrlSign', $true))
        $newCa = $caRequest.CreateSelfSigned($now.AddMinutes(-5), $now.AddYears(2))
        try {
            [IO.File]::WriteAllText($caCertPath, $newCa.ExportCertificatePem())
            [IO.File]::WriteAllText($caKeyPath, $caKey.ExportPkcs8PrivateKeyPem())
        } finally { $newCa.Dispose() }
    } finally { $caKey.Dispose() }
}

$ca = [X509Certificate2]::CreateFromPemFile($caCertPath, $caKeyPath)
$serverKey = [RSA]::Create(2048)
try {
    $expiresAt = $now.AddDays(90)
    $caExpiresAt = [DateTimeOffset]::new($ca.NotAfter).AddMinutes(-1)
    if ($caExpiresAt -lt $expiresAt) { $expiresAt = $caExpiresAt }
    if ($expiresAt -le $now) { throw 'The local CA has expired. Create a new CA and install it on the test devices.' }
    $request = [CertificateRequest]::new("CN=$LanIp", $serverKey, [HashAlgorithmName]::SHA256, [RSASignaturePadding]::Pkcs1)
    $request.CertificateExtensions.Add([X509BasicConstraintsExtension]::new($false, $false, 0, $true))
    $request.CertificateExtensions.Add([X509KeyUsageExtension]::new('DigitalSignature, KeyEncipherment', $true))
    $purposes = [OidCollection]::new()
    [void] $purposes.Add([Oid]::new('1.3.6.1.5.5.7.3.1'))
    $request.CertificateExtensions.Add([X509EnhancedKeyUsageExtension]::new($purposes, $false))
    $san = [SubjectAlternativeNameBuilder]::new()
    $san.AddDnsName('localhost')
    $san.AddIpAddress([System.Net.IPAddress]::Loopback)
    if ($LanIp -ne [System.Net.IPAddress]::Loopback) { $san.AddIpAddress($LanIp) }
    $request.CertificateExtensions.Add($san.Build())
    $certificate = $request.Create($ca, $now.AddMinutes(-5), $expiresAt, [RandomNumberGenerator]::GetBytes(16))
    try {
        [IO.File]::WriteAllText((Join-Path $certDir 'cert.crt'), $certificate.ExportCertificatePem())
        [IO.File]::WriteAllText((Join-Path $certDir 'cert.key'), $serverKey.ExportPkcs8PrivateKeyPem())
        [IO.File]::WriteAllBytes($publicCaPath, $ca.Export([X509ContentType]::Cert))
    } finally { $certificate.Dispose() }
} finally {
    $serverKey.Dispose()
    $ca.Dispose()
}

Write-Output "HTTPS: https://${LanIp}:3000/sea_routes/catalog"
Write-Output "Public CA certificate: $publicCaPath"
