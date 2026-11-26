param(
  [int]$Port = 4173
)

$ErrorActionPreference = 'Stop'
$Root = [System.IO.Path]::GetFullPath((Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) '..'))

$MimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.mjs'  = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.png'  = 'image/png'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
}

$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()
Write-Host "SOLE THEORY preview server running at http://localhost:$Port/"

try {
  while ($true) {
    $Client = $Listener.AcceptTcpClient()
    try {
      $Stream = $Client.GetStream()
      $Stream.ReadTimeout = 3000
      $Reader = [System.IO.StreamReader]::new($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $RequestLine = $Reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($RequestLine)) {
        $Client.Close()
        continue
      }

      # Drain headers
      while ($true) {
        $HeaderLine = $Reader.ReadLine()
        if ($null -eq $HeaderLine -or $HeaderLine -eq '') { break }
      }

      $Parts = $RequestLine.Split(' ')
      $RawUrl = if ($Parts.Length -ge 2) { $Parts[1] } else { '/' }
      $PathOnly = ($RawUrl -split '\?')[0]
      $DecodedPath = [System.Uri]::UnescapeDataString($PathOnly)
      $SafeRel = $DecodedPath.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)

      $Candidate = if ([string]::IsNullOrWhiteSpace($SafeRel)) {
        Join-Path $Root 'index.html'
      } else {
        Join-Path $Root $SafeRel
      }

      if (Test-Path -LiteralPath $Candidate -PathType Container) {
        $Candidate = Join-Path $Candidate 'index.html'
      } elseif (-not (Test-Path -LiteralPath $Candidate -PathType Leaf)) {
        $DirIndex = Join-Path (Join-Path $Root $SafeRel) 'index.html'
        if (Test-Path -LiteralPath $DirIndex -PathType Leaf) {
          $Candidate = $DirIndex
        } else {
          $Candidate = Join-Path $Root 'index.html'
        }
      }

      $FullPath = [System.IO.Path]::GetFullPath($Candidate)
      if (-not $FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
        $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 403 Forbidden`r`nContent-Length: 0`r`nConnection: close`r`n`r`n")
        $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
        $Client.Close()
        continue
      }

      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
      $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
      $BodyBytes = [System.IO.File]::ReadAllBytes($FullPath)

      $HeadersText = "HTTP/1.1 200 OK`r`nContent-Type: $ContentType`r`nContent-Length: $($BodyBytes.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
      $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($HeadersText)
      $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
      $Stream.Write($BodyBytes, 0, $BodyBytes.Length)
      $Stream.Flush()
    } catch {
      # Keep server alive on transient client disconnects
    } finally {
      $Client.Close()
    }
  }
} finally {
  $Listener.Stop()
}
