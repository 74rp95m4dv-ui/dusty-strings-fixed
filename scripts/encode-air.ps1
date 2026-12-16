param([string]$ff="ffmpeg")
$ErrorActionPreference="Stop"
function Invoke-Encoder {
  & $ff -loglevel error -y @args
  if ($LASTEXITCODE) { throw "Encoding failed" }
}
if (!(Test-Path frames/storyH0432.jpg) -or !(Test-Path frames/storyV0432.jpg)) { throw "Render all 432 Blender frames first." }
Invoke-Encoder -i frames/storyH0001.jpg -quality 94 public/air/cab.webp
Invoke-Encoder -i frames/storyH0432.jpg -quality 94 public/air/dial.webp
Invoke-Encoder -framerate 24 -i frames/storyH%04d.jpg -pix_fmt yuv420p -vcodec libx264 -preset medium -crf 16 -movflags +faststart public/air/cab.mp4
Invoke-Encoder -framerate 24 -i frames/storyH%04d.jpg -vf scale=1296:864 -pix_fmt yuv420p -vcodec libvpx-vp9 -threads 8 -tile-columns 2 -row-mt 1 -speed 4 -crf 24 '-b:v' 0 public/air/cab.webm
node scripts/broadcast.mjs
Invoke-Encoder -f s16le -ar 44100 -ac 2 -i frames/radio.pcm '-b:a' 160k public/air/radio.mp3
Invoke-Encoder -i frames/storyV0001.jpg -quality 94 public/air/portrait.webp
Invoke-Encoder -i frames/storyV0432.jpg -quality 94 public/air/portrait-dial.webp
Invoke-Encoder -framerate 24 -i frames/storyV%04d.jpg -pix_fmt yuv420p -vcodec libx264 -preset medium -crf 16 -movflags +faststart public/air/portrait.mp4
