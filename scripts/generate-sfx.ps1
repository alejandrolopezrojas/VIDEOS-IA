$ErrorActionPreference = "Stop"
$outputDir = Join-Path $PSScriptRoot "..\assets\sfx"
New-Item -ItemType Directory -Force -Path $outputDir | Out-Null
$sounds = @(
  @{ Name = "paper"; Frequency = 420; Duration = 0.24; Gain = 0.12 },
  @{ Name = "pop"; Frequency = 760; Duration = 0.16; Gain = 0.18 },
  @{ Name = "thud"; Frequency = 95; Duration = 0.32; Gain = 0.22 },
  @{ Name = "whoosh"; Frequency = 300; Duration = 0.42; Gain = 0.08 }
)

foreach ($sound in $sounds) {
  $path = Join-Path $outputDir ($sound.Name + ".wav")
  $fadeStart = [Math]::Max(0, $sound.Duration - 0.08)
  & ffmpeg -hide_banner -loglevel error -y -f lavfi -i "sine=frequency=$($sound.Frequency):duration=$($sound.Duration)" -af "volume=$($sound.Gain),afade=t=out:st=$fadeStart:d=0.08" -c:a pcm_s16le $path
  if ($LASTEXITCODE -ne 0) { throw "FFmpeg failed while generating $($sound.Name)." }
}
Write-Output "Generated test WAV effects in $outputDir"
