#!/bin/sh
# Exporte le teaser en trois versions à partir des images rendues et de la musique.
# Usage : tools/export.sh <dossier d'images (f-00000.png ou .jpg)> <musique.wav> <dossier de sortie>
#   teaser-master.mov    H.264 sans perte + son PCM : la version non compressée, pour archiver ou remonter
#   teaser.mp4           H.264 CRF 18 en 1080p : la version de la vitrine et du dépôt
#   teaser-discord.mp4   720p en deux passes, toujours sous 8 Mo : pour partager sur Discord
set -eu
FRAMES=$1; MUSIC=$2; OUT=$3
mkdir -p "$OUT"
EXT=png; [ -e "$FRAMES/f-00000.png" ] || EXT=jpg
IN="$FRAMES/f-%05d.$EXT"
AF="volume=3dB"

ffmpeg -loglevel error -y -framerate 30 -i "$IN" -i "$MUSIC" -c:v libx264 -preset slow -qp 0 -pix_fmt yuv420p \
  -af "$AF" -c:a pcm_s16le -shortest "$OUT/teaser-master.mov"

ffmpeg -loglevel error -y -framerate 30 -i "$IN" -i "$MUSIC" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
  -movflags +faststart -af "$AF" -c:a aac -b:a 192k -shortest "$OUT/teaser.mp4"

# Discord : 8 Mo au plus, marge comprise (8 000 000 octets visés à 96 %)
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/teaser.mp4")
LIMIT=8000000
TARGET=$(awk -v d="$DUR" -v l="$LIMIT" 'BEGIN { printf "%d", (l * 0.96 * 8 / d - 64000) / 1000 }')
while :; do
  ( cd "$OUT" && ffmpeg -loglevel error -y -i teaser.mp4 -vf "scale=1280:720:flags=lanczos" -c:v libx264 -preset veryslow \
      -b:v "${TARGET}k" -pass 1 -passlogfile discord -an -f null /dev/null && \
    ffmpeg -loglevel error -y -i teaser.mp4 -vf "scale=1280:720:flags=lanczos" -c:v libx264 -preset veryslow \
      -b:v "${TARGET}k" -pass 2 -passlogfile discord -c:a aac -b:a 64k -movflags +faststart teaser-discord.mp4 )
  SIZE=$(stat -c %s "$OUT/teaser-discord.mp4")
  [ "$SIZE" -le "$LIMIT" ] && break
  TARGET=$((TARGET * 92 / 100))
done
rm -f "$OUT"/discord*.log "$OUT"/discord*.mbtree
ls -l "$OUT"/teaser-master.mov "$OUT"/teaser.mp4 "$OUT"/teaser-discord.mp4
