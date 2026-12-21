#!/usr/bin/env bash
# From the website root, after exporting the SVG title plates to PNG at 1:1.
# Replay excerpts are aligned by action. The edit is not a timing comparison.
set -eu
out=${1:?supply an output directory}
lid=assets/paired/lid/follow.mp4
plate=assets/paired/plate/follow.mp4
encode_segment(){
  local n=$1 filter=$2
  shift 2
  ffmpeg -hide_banner -loglevel error -y -loop 1 -framerate 25 -i "$out/en-film$n.png" "$@" \
    -filter_complex_threads 3 -filter_complex "$filter,drawbox=x=$((72+(n-1)*598)):y=1035:w=580:h=8:color=0x066b62:t=fill,format=yuv420p[base];color=c=0xf0bc50:size=580x8:r=25[bar];[bar]format=yuva420p,geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*lt(X,W*T/8)'[fill];[base][fill]overlay=$((72+(n-1)*598)):1035,setsar=1,format=yuv420p[v]" \
    -map '[v]' -frames:v 200 -an -c:v libx264 -crf 16 -preset veryfast -threads 6 -g 50 "$out/chapter$n.mp4"
}
encode_segment 1 "[1:v]setpts=PTS-STARTPTS,fps=25,scale=864:486:flags=lanczos[left];[2:v]setpts=(PTS-STARTPTS)*2.48,fps=25,scale=864:486:flags=lanczos[right];[0:v][left]overlay=72:334[a];[a][right]overlay=984:334" \
  -ss 12.65 -t 8.1 -i "$lid" -ss 164.62 -t 3.24 -i "$plate"
encode_segment 2 "[1:v]setpts=(PTS-STARTPTS)/2,fps=25,scale=1024:576:flags=lanczos[clip];[0:v][clip]overlay=824:384" \
  -ss 252.93 -t 16 -i "$plate"
encode_segment 3 "[1:v]setpts=(PTS-STARTPTS)*1.35,fps=25,scale=960:540[clip];[0:v][clip]overlay=72:388" \
  -ss 268.93 -t 5.04 -i "$plate"
printf 'file chapter%d.mp4\n' 1 2 3 > "$out/chapters.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$out/chapters.txt" -c copy -movflags +faststart "$out/STELLA-method.mp4"

# Four matched-duration windows, encoded as one stream for the website.
ffmpeg -v error -y -loop 1 -framerate 25 -i "$out/en-film-loop.png" \
  -ss 12.65 -t 8.1 -i "$lid" -ss 164.62 -t 3.24 -i "$plate" \
  -ss 252.93 -t 16 -i "$plate" -ss 268.93 -t 5.1 -i "$plate" \
  -filter_complex_threads 4 -filter_complex "
    [1:v]setpts=PTS-STARTPTS,fps=25,scale=660:372,crop=660:276:0:80[lid];
    [2:v]setpts=2.48*(PTS-STARTPTS),fps=25,scale=660:372,crop=660:276:0:96[plate];
    [3:v]setpts=0.5*(PTS-STARTPTS),fps=25,scale=712:400,crop=660:276:36:112[recover];
    [4:v]setpts=1.5*(PTS-STARTPTS),fps=25,scale=810:456,crop=660:276:105:153[cover];
    [0:v][lid]overlay=x=48:y=298[a];
    [a][plate]overlay=x=48:y=668[b];
    [b][recover]overlay=x=750:y=668[c];
    [c][cover]overlay=x=1452:y=298[d];
    color=c=0xf0bc50:s=44x6:r=25[marker];
    [d][marker]overlay=x='2008-1905*t/8':y=1223,scale=1920:1132:flags=lanczos,setsar=1,format=yuv420p[v]" \
  -map '[v]' -frames:v 200 -an -c:v libx264 -crf 15 -threads 6 -preset fast \
  -movflags +faststart -g 50 "$out/STELLA-loop.mp4"
