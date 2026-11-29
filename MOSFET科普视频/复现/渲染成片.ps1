param([string]$FFmpeg = 'ffmpeg')

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$ffmpegCommand = (Get-Command $FFmpeg -CommandType Application -ErrorAction Stop).Source
$dist = Join-Path $project 'dist'
$clean = Join-Path $dist '硅上心跳_底片.mp4'
$final = Join-Path $dist '硅上心跳.mp4'
$narration = Join-Path $project 'out/硅上心跳_器件收尾版_转场留白版_配音修订.wav'
[System.IO.Directory]::CreateDirectory($dist) | Out-Null

Push-Location $project
try {
    & .\node_modules\.bin\remotion.cmd render MOSFET-Bench-Coda-Clean $clean --scale=1.5 --codec=h264 --crf=15 --muted --overwrite
    if ($LASTEXITCODE -ne 0) { throw 'Remotion 底片渲染失败' }
} finally { Pop-Location }

Push-Location $PSScriptRoot
try {
    & $ffmpegCommand -nostdin -n -i $clean -ss 243.50 -i $clean -ss 228.16 -i $clean -i $narration -filter_complex_script '时间轴.txt' -map '[out]' -map 3:a:0 -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -c:a aac -ar 48000 -b:a 192k -movflags +faststart $final
    if ($LASTEXITCODE -ne 0) { throw 'FFmpeg 成片导出失败' }
} finally { Pop-Location }
