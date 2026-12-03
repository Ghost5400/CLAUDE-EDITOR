#!/bin/sh
# usage: sh preview.sh "0.6,2.4,..." [cols]  -> stills/sheet.png  (cut2 frame + back + front, no matte)
T="$1"; FF=$(python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
node render.mjs front --stills "$T" || exit 1
node render.mjs back --stills "$T" || exit 1
i=0; rm -f stills/c_*.png
SRC=${SRC:-cut2.mov}
for t in $(echo "$T" | tr ',' '\n' | sort -g); do
  tt=$(printf "%.2f" $t)
  "$FF" -hide_banner -loglevel error -y -ss $t -i $SRC -i stills/back_$tt.png -i stills/front_$tt.png -frames:v 1 \
   -filter_complex "[0:v]scale=1080:1920[v];[v][1:v]overlay[a];[a][2:v]overlay,scale=360:640,drawtext=text='$tt':fontcolor=cyan:fontsize=26:x=6:y=6:fontfile='C\:/Windows/Fonts/arialbd.ttf'" stills/c_$(printf %02d $i).png
  i=$((i+1))
done
C=${2:-6}
"$FF" -hide_banner -loglevel error -y -i stills/c_%02d.png -vf "tile=${C}x$(( (i+C-1)/C ))" stills/sheet.png && echo sheet ok
