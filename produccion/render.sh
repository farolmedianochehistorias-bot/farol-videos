cd /home/claude/serie
for x in "cap2:La linea encendida capitulo 2" "cap3:La linea encendida capitulo 3" "faro1:El faro del desierto capitulo 1"; do p=${x%%:*}; n=${x#*:}
 (cd $p && node engine/render.js video >render.log 2>&1 && ffmpeg -v error -y -i out/video.mp4 -i out/music.wav -c:v libx264 -crf 21 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "../$n.mp4" && echo "OK $p")
done; echo FIN
