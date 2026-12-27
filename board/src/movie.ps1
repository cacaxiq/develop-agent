$ErrorActionPreference='Stop'
function Check-Result {if($LASTEXITCODE -ne 0){throw "Video stage failed ($LASTEXITCODE)"}}
node capture.mjs
Check-Result
New-Item -ItemType Directory -Force shots/film | Out-Null
ffmpeg -loglevel error -y -framerate 24 -i shots/frames/%d.jpg -frames:v 576 -vf scale=1280:570 -pix_fmt yuv420p -c:v libx264 -crf 15 shots/film/mine.mp4
Check-Result
Copy-Item film.html shots/film/index.html
Copy-Item node_modules/gsap/dist/gsap.min.js shots/film
node_modules/.bin/hyperframes.cmd render shots/film --output ../../docs/mine.mp4 --fps 24 --workers 2 *> shots/render.log
Check-Result
